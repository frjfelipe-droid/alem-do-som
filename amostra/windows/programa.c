// NEBULON para Windows: um arquivo só. O jogo vai colado no fim do próprio .exe e é entregue por um servidor que só este
// computador enxerga, numa janela própria do programa (WebView2, que já vem no Windows 10 e 11): sem navegador e sem internet.
// Na primeira vez ele se instala: cópia em AppData, ícone na área de trabalho e no menu Iniciar, e entrada em Aplicativos para desinstalar.
// zig cc -target x86_64-windows-gnu. "--so-servidor" não abre janela, "--depura" deixa o teste conversar com ela e
// "--instala-calado" / "--desinstala-calado" não perguntam nada (testes).
#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <shellapi.h>
#define COBJMACROS
#include <shlobj.h>
#include <commctrl.h>
#include <dwmapi.h>
#include "WebView2.h"
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char *nome; uint64_t de, tam; } Arq;
static Arq *L; static uint32_t nL; static wchar_t eu[32768]; static int porta;

// fim do .exe: [arquivos][índice: nome\0 início(8) tamanho(8)][início do índice(8)][quantos(4)]["NEBULON1"]
static int le(HANDLE f, uint64_t de, void *b, DWORD n) { OVERLAPPED o = {0}; o.Offset = (DWORD)de; o.OffsetHigh = (DWORD)(de >> 32); DWORD k; return ReadFile(f, b, n, &k, &o) && k == n; }
static HANDLE abre(void) { return CreateFileW(eu, GENERIC_READ, FILE_SHARE_READ, 0, OPEN_EXISTING, 0, 0); }
static int indice(void) {
  HANDLE f = abre(); LARGE_INTEGER t; if (f == INVALID_HANDLE_VALUE || !GetFileSizeEx(f, &t) || t.QuadPart < 20) return 0;
  char r[20]; uint64_t de; int ok = 0; char *b = 0;
  if (le(f, t.QuadPart - 20, r, 20) && !memcmp(r + 12, "NEBULON1", 8)) {
    memcpy(&de, r, 8); memcpy(&nL, r + 8, 4); uint64_t n = t.QuadPart - 20 - de;
    if (de < (uint64_t)t.QuadPart && n < 1 << 22 && nL < 10000 && (b = malloc(n + 1)) && (L = calloc(nL, sizeof *L)) && le(f, de, b, (DWORD)n)) {
      char *p = b, *z = b + n; uint32_t i = 0; *z = 0;
      for (; i < nL; i++) { size_t k = strlen(p); if (p + k + 17 > z) break; L[i].nome = p; memcpy(&L[i].de, p + k + 1, 8); memcpy(&L[i].tam, p + k + 9, 8); p += k + 17; }
      ok = i == nL; } }
  CloseHandle(f); return ok;
}
static int manda(SOCKET s, const char *b, int n) { while (n > 0) { int k = send(s, b, n, 0); if (k <= 0) return -1; b += k; n -= k; } return 0; }
static const char *tipo(const char *p) {
  static const char *T[][2] = {{".html", "text/html; charset=utf-8"}, {".js", "text/javascript"}, {".json", "application/json"}, {".webp", "image/webp"}, {".png", "image/png"}, {".webmanifest", "application/manifest+json"}, {".txt", "text/plain; charset=utf-8"}, {".glb", "model/gltf-binary"}};
  const char *e = strrchr(p, '.'); if (e) for (size_t i = 0; i < sizeof T / sizeof *T; i++) if (!_stricmp(e, T[i][0])) return T[i][1];
  return "application/octet-stream";
}
static void erro(SOCKET s, const char *c) { char h[160]; int n = snprintf(h, sizeof h, "HTTP/1.1 %s\r\nContent-Length: 0\r\nConnection: close\r\n\r\n", c); manda(s, h, n); }
static int hex(int c) { return c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : c >= 'A' && c <= 'F' ? c - 'A' + 10 : -1; }
static void responde(SOCKET s) {
  char r[16384]; int n = 0;
  while (n < (int)sizeof r - 1) { int k = recv(s, r + n, (int)sizeof r - 1 - n, 0); if (k <= 0) return; n += k; r[n] = 0; if (strstr(r, "\r\n\r\n")) break; }
  if (n >= (int)sizeof r - 1) { erro(s, "431 Request Header Fields Too Large"); return; }
  int so = !strncmp(r, "HEAD ", 5); if (!so && strncmp(r, "GET ", 4)) { erro(s, "405 Method Not Allowed"); return; }
  // só atende a própria janela: outro site não consegue ler por aqui
  char quer[64]; snprintf(quer, sizeof quer, "\r\nhost: localhost:%d\r\n", porta); { static __thread char m[16384]; memcpy(m, r, n + 1); _strlwr(m); if (!strstr(m, quer)) { erro(s, "403 Forbidden"); return; } }
  char c[1024]; size_t m = 0;
  for (char *p = r + (so ? 5 : 4); *p && *p != ' ' && *p != '?' && *p != '\r' && m < sizeof c - 16; p++) {
    if (*p == '%') { int a = hex(p[1]), b = a < 0 ? -1 : hex(p[2]); if (b < 0 || !(a | b)) { erro(s, "400 Bad Request"); return; } c[m++] = (char)(a * 16 + b); p += 2; } else c[m++] = *p; }
  c[m] = 0; if (c[0] != '/') { erro(s, "404 Not Found"); return; } if (c[m - 1] == '/') strcpy(c + m, "index.html");
  Arq *q = 0; for (uint32_t i = 0; i < nL; i++) if (!strcmp(L[i].nome, c + 1)) { q = L + i; break; }
  HANDLE f = q ? abre() : INVALID_HANDLE_VALUE; if (f == INVALID_HANDLE_VALUE) { erro(s, "404 Not Found"); return; }
  char h[320]; int k = snprintf(h, sizeof h, "HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %llu\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n", tipo(c), (unsigned long long)q->tam);
  if (!manda(s, h, k) && !so) { static __thread char b[131072]; for (uint64_t i = 0; i < q->tam;) { DWORD t = q->tam - i > sizeof b ? sizeof b : (DWORD)(q->tam - i); if (!le(f, q->de + i, b, t) || manda(s, b, (int)t)) break; i += t; } }
  CloseHandle(f);
}
static DWORD WINAPI linha(void *p) {
  SOCKET s = (SOCKET)(uintptr_t)p; DWORD t = 20000; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, (char *)&t, sizeof t); responde(s); shutdown(s, SD_SEND);
  t = 1000; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, (char *)&t, sizeof t); char x[256]; while (recv(s, x, sizeof x, 0) > 0) {} closesocket(s); return 0;
}
static DWORD WINAPI atende(void *p) {
  SOCKET e = (SOCKET)(uintptr_t)p; for (;;) { SOCKET s = accept(e, 0, 0); if (s == INVALID_SOCKET) { Sleep(20); continue; } HANDLE t = CreateThread(0, 1 << 20, linha, (void *)(uintptr_t)s, 0, 0); if (t) CloseHandle(t); else closesocket(s); }
}
// a porta é sempre a mesma: o jogo salvo pertence ao endereço, e mudar de porta esconderia o progresso
static int serve(int de) {
  WSADATA w; if (WSAStartup(MAKEWORD(2, 2), &w)) return 0;
  for (int p = de; p < de + 20; p++) { SOCKET e = socket(AF_INET, SOCK_STREAM, 0); BOOL um = 1; setsockopt(e, SOL_SOCKET, SO_EXCLUSIVEADDRUSE, (char *)&um, sizeof um);
    struct sockaddr_in a = {0}; a.sin_family = AF_INET; a.sin_port = htons((u_short)p); a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (!bind(e, (struct sockaddr *)&a, sizeof a) && !listen(e, 64)) { porta = p; CloseHandle(CreateThread(0, 0, atende, (void *)(uintptr_t)e, 0, 0)); return p; }
    closesocket(e); }
  return 0;
}
static int depura; static wchar_t casa[4096], dados[4096];
static void diz(const wchar_t *t) { MessageBoxW(0, t, L"NEBULON", MB_OK | MB_ICONINFORMATION); }
// só no teste: conta em registro.txt em que ponto a janela parou
static void reg(const char *t, HRESULT h) { if (!depura) return; wchar_t p[4200]; swprintf(p, 4200, L"%ls\\registro.txt", dados); HANDLE f = CreateFileW(p, FILE_APPEND_DATA, 3, 0, OPEN_ALWAYS, 0, 0); char b[200]; DWORD k; int n = snprintf(b, sizeof b, "%s 0x%08lx erro %lu\r\n", t, (unsigned long)h, GetLastError()); if (f != INVALID_HANDLE_VALUE) { WriteFile(f, b, n, &k, 0); CloseHandle(f); } }
static int existe(const wchar_t *p) { return GetFileAttributesW(p) != INVALID_FILE_ATTRIBUTES; }
static int pastas(void) {
  wchar_t *l = 0; if (SHGetKnownFolderPath(&FOLDERID_LocalAppData, 0, 0, &l)) return 0; wchar_t p[4096];
  swprintf(dados, 4096, L"%ls\\NEBULON", l); CreateDirectoryW(dados, 0); swprintf(p, 4096, L"%ls\\Programs", l); CreateDirectoryW(p, 0);
  swprintf(casa, 4096, L"%ls\\NEBULON", p); CoTaskMemFree(l); return 1;
}

// ---------- instalar e desinstalar
#define CHAVE L"Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\NEBULON"
static int atalho(const GUID *onde, const wchar_t *exe, int tira) {
  wchar_t *d = 0, p[4096]; if (SHGetKnownFolderPath(onde, 0, 0, &d)) return 0; swprintf(p, 4096, L"%ls\\NEBULON.lnk", d); CoTaskMemFree(d); if (tira) return DeleteFileW(p);
  IShellLinkW *s = 0; IPersistFile *f = 0; int ok = 0; if (CoCreateInstance(&CLSID_ShellLink, 0, CLSCTX_INPROC_SERVER, &IID_IShellLinkW, (void **)&s)) return 0;
  s->lpVtbl->SetPath(s, exe); s->lpVtbl->SetWorkingDirectory(s, casa); s->lpVtbl->SetDescription(s, L"NEBULON"); s->lpVtbl->SetIconLocation(s, exe, 0);
  if (!s->lpVtbl->QueryInterface(s, &IID_IPersistFile, (void **)&f)) { ok = !f->lpVtbl->Save(f, p, TRUE); f->lpVtbl->Release(f); }
  s->lpVtbl->Release(s); return ok;
}
static void anota(HKEY k, const wchar_t *n, const wchar_t *v) { RegSetValueExW(k, n, 0, REG_SZ, (const BYTE *)v, (DWORD)(wcslen(v) + 1) * 2); }
static HWND barra; static DWORD CALLBACK anda(LARGE_INTEGER t, LARGE_INTEGER f, LARGE_INTEGER a, LARGE_INTEGER b, DWORD c, DWORD d, HANDLE e, HANDLE g, LPVOID h) {
  if (barra && t.QuadPart) SendMessageW(barra, WM_USER + 2, (WPARAM)(f.QuadPart * 100 / t.QuadPart), 0); MSG m; while (PeekMessageW(&m, 0, 0, 0, PM_REMOVE)) { TranslateMessage(&m); DispatchMessageW(&m); } return PROGRESS_CONTINUE; }
static int instala(wchar_t *exe) {
  CreateDirectoryW(casa, 0); swprintf(exe, 4096, L"%ls\\NEBULON.exe", casa); wchar_t novo[4200]; swprintf(novo, 4200, L"%ls.novo", exe);
  // copia com outro nome e só depois troca: se faltar espaço no meio, o jogo que já estava instalado continua inteiro
  if (!CopyFileExW(eu, novo, anda, 0, 0, 0)) { DeleteFileW(novo); return 0; }
  int ok = 0; for (int i = 0; i < 20 && !ok; i++) { ok = MoveFileExW(novo, exe, MOVEFILE_REPLACE_EXISTING); if (!ok) Sleep(250); } if (!ok) { DeleteFileW(novo); return 0; }
  wchar_t z[4300]; swprintf(z, 4300, L"%ls:Zone.Identifier", exe); DeleteFileW(z);
  atalho(&FOLDERID_Desktop, exe, 0); atalho(&FOLDERID_Programs, exe, 0);
  HKEY k; if (!RegCreateKeyExW(HKEY_CURRENT_USER, CHAVE, 0, 0, 0, KEY_WRITE, 0, &k, 0)) {
    anota(k, L"DisplayName", L"NEBULON"); anota(k, L"DisplayIcon", exe); anota(k, L"InstallLocation", casa); anota(k, L"DisplayVersion", VERSAO_);
    swprintf(z, 4300, L"\"%ls\" --desinstala", exe); anota(k, L"UninstallString", z); swprintf(z, 4300, L"\"%ls\" --desinstala-calado", exe); anota(k, L"QuietUninstallString", z);
    DWORD um = 1, kb = 0; WIN32_FILE_ATTRIBUTE_DATA a; if (GetFileAttributesExW(exe, GetFileExInfoStandard, &a)) kb = a.nFileSizeLow >> 10;
    RegSetValueExW(k, L"NoModify", 0, REG_DWORD, (BYTE *)&um, 4); RegSetValueExW(k, L"NoRepair", 0, REG_DWORD, (BYTE *)&um, 4); RegSetValueExW(k, L"EstimatedSize", 0, REG_DWORD, (BYTE *)&kb, 4); RegCloseKey(k); }
  SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, 0, 0); return 1;
}
static int corre(const wchar_t *exe, const wchar_t *arg) {
  wchar_t c[8192]; swprintf(c, 8192, L"\"%ls\" %ls", exe, arg); STARTUPINFOW s = {sizeof s}; PROCESS_INFORMATION i;
  if (!CreateProcessW(exe, c, 0, 0, 0, 0, 0, casa, &s, &i)) return 0; CloseHandle(i.hThread); CloseHandle(i.hProcess); return 1;
}
static void desinstala(void) {
  atalho(&FOLDERID_Desktop, 0, 1); atalho(&FOLDERID_Programs, 0, 1); RegDeleteKeyW(HKEY_CURRENT_USER, CHAVE);
  // o programa não apaga a si mesmo enquanto roda: quem termina é o Windows, dois segundos depois. Só saem os arquivos do jogo; o progresso fica.
  wchar_t sis[MAX_PATH], c[12000]; GetSystemDirectoryW(sis, MAX_PATH); swprintf(c, 12000, L"\"%ls\\cmd.exe\" /d /c ping -n 3 127.0.0.1 >nul & del /q \"%ls\\NEBULON.exe\" & rd \"%ls\"", sis, casa, casa);
  STARTUPINFOW s = {sizeof s}; s.dwFlags = STARTF_USESHOWWINDOW; s.wShowWindow = SW_HIDE; PROCESS_INFORMATION i;
  if (CreateProcessW(0, c, 0, 0, 0, CREATE_NO_WINDOW, 0, sis, &s, &i)) { CloseHandle(i.hThread); CloseHandle(i.hProcess); }
}
// janelinha com a barra enquanto copia
static HWND avisoInstala(void) {
  INITCOMMONCONTROLSEX x = {sizeof x, ICC_PROGRESS_CLASS}; InitCommonControlsEx(&x); int l = GetSystemMetrics(SM_CXSCREEN), a = GetSystemMetrics(SM_CYSCREEN);
  HWND h = CreateWindowExW(WS_EX_DLGMODALFRAME, L"STATIC", L"NEBULON", WS_POPUP | WS_CAPTION | WS_VISIBLE, l / 2 - 210, a / 2 - 70, 420, 140, 0, 0, GetModuleHandleW(0), 0);
  HWND t = CreateWindowExW(0, L"STATIC", L"Instalando o NEBULON...", WS_CHILD | WS_VISIBLE, 24, 20, 360, 24, h, 0, 0, 0); SendMessageW(t, WM_SETFONT, (WPARAM)GetStockObject(DEFAULT_GUI_FONT), 1);
  barra = CreateWindowExW(0, PROGRESS_CLASSW, 0, WS_CHILD | WS_VISIBLE, 24, 54, 360, 20, h, 0, 0, 0); return h;
}

// ---------- a janela do jogo
static HWND J; static ICoreWebView2Controller *ctl; static ICoreWebView2 *wv; static int falhou, cheia, saindo; static WINDOWPLACEMENT antes_ = {sizeof antes_}; static wchar_t url[80];
// todo aviso do WebView2 tem a mesma forma: quem fala e o que aconteceu
typedef struct Ouve { const void *const *v; HRESULT (*f)(void *, void *); const IID *q; } Ouve;
static HRESULT STDMETHODCALLTYPE oQ(Ouve *o, REFIID r, void **p) { if (IsEqualIID(r, &IID_IUnknown) || IsEqualIID(r, o->q)) { *p = o; return S_OK; } *p = 0; return E_NOINTERFACE; } static ULONG STDMETHODCALLTYPE oR(Ouve *o) { return 1; }
static HRESULT STDMETHODCALLTYPE oI(Ouve *o, void *a, void *b) { return o->f(a, b); }
static const void *const OV[] = {oQ, oR, oR, oI};
#define OUVE(n, q) static HRESULT n##_(void *, void *); static Ouve n = {OV, n##_, &IID_ICoreWebView2##q}; static HRESULT n##_(void *a, void *b)
static void ajusta(void) { if (ctl) { RECT r; GetClientRect(J, &r); ctl->lpVtbl->put_Bounds(ctl, r); } }
static void telaCheia(int on) {
  if (on == cheia) return; cheia = on; DWORD s = GetWindowLongW(J, GWL_STYLE);
  if (on) { MONITORINFO m = {sizeof m}; GetWindowPlacement(J, &antes_); GetMonitorInfoW(MonitorFromWindow(J, MONITOR_DEFAULTTONEAREST), &m); SetWindowLongW(J, GWL_STYLE, s & ~WS_OVERLAPPEDWINDOW);
    SetWindowPos(J, HWND_TOP, m.rcMonitor.left, m.rcMonitor.top, m.rcMonitor.right - m.rcMonitor.left, m.rcMonitor.bottom - m.rcMonitor.top, SWP_NOOWNERZORDER | SWP_FRAMECHANGED); }
  else { SetWindowLongW(J, GWL_STYLE, s | WS_OVERLAPPEDWINDOW); SetWindowPlacement(J, &antes_); SetWindowPos(J, 0, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_FRAMECHANGED); }
}
OUVE(naCheia, ContainsFullScreenElementChangedEventHandler) { BOOL v = 0; wv->lpVtbl->get_ContainsFullScreenElement(wv, &v); telaCheia(!!v); return S_OK; }
OUVE(naSaida, WindowCloseRequestedEventHandler) { PostMessageW(J, WM_CLOSE, 0, 0); return S_OK; }
// link para fora do jogo abre no navegador; dentro da janela só entra o próprio jogo
static int nossa(const wchar_t *u) { return !wcsncmp(u, url, wcslen(url)) || !wcsncmp(u, L"about:", 6) || !wcsncmp(u, L"blob:", 5); }
OUVE(naOutra, NewWindowRequestedEventHandler) { ICoreWebView2NewWindowRequestedEventArgs *e = b; LPWSTR u = 0; e->lpVtbl->put_Handled(e, TRUE); if (!e->lpVtbl->get_Uri(e, &u) && u) { if (!wcsncmp(u, L"https://", 8)) ShellExecuteW(0, L"open", u, 0, 0, SW_SHOW); CoTaskMemFree(u); } return S_OK; }
OUVE(naIda, NavigationStartingEventHandler) { ICoreWebView2NavigationStartingEventArgs *e = b; LPWSTR u = 0; if (!e->lpVtbl->get_Uri(e, &u) && u) { if (!nossa(u)) e->lpVtbl->put_Cancel(e, TRUE); CoTaskMemFree(u); } return S_OK; }
OUVE(naQueda, ProcessFailedEventHandler) { ICoreWebView2ProcessFailedEventArgs *e = b; COREWEBVIEW2_PROCESS_FAILED_KIND k = 0; e->lpVtbl->get_ProcessFailedKind(e, &k); reg("queda", k);
  if (k == COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED) { diz(L"O jogo parou de repente. Abra o NEBULON de novo: o seu progresso está guardado."); PostMessageW(J, WM_CLOSE, 0, 0); }
  else if (k == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED && wv) wv->lpVtbl->Reload(wv); return S_OK; }
OUVE(naJanela, CreateCoreWebView2ControllerCompletedHandler) { reg("janela", (HRESULT)(LONG_PTR)a);
  if (FAILED((HRESULT)(LONG_PTR)a) || !b) { falhou = 1; PostMessageW(J, WM_APP, 0, 0); return S_OK; }
  ctl = b; ctl->lpVtbl->AddRef(ctl); if (ctl->lpVtbl->get_CoreWebView2(ctl, &wv) || !wv) { falhou = 1; PostMessageW(J, WM_APP, 0, 0); return S_OK; }
  ICoreWebView2Controller2 *c2 = 0; if (!ctl->lpVtbl->QueryInterface(ctl, &IID_ICoreWebView2Controller2, (void **)&c2)) { COREWEBVIEW2_COLOR p = {255, 0, 0, 0}; c2->lpVtbl->put_DefaultBackgroundColor(c2, p); c2->lpVtbl->Release(c2); }
  ICoreWebView2Settings *s = 0; if (!wv->lpVtbl->get_Settings(wv, &s)) { s->lpVtbl->put_AreDefaultContextMenusEnabled(s, FALSE); s->lpVtbl->put_AreDevToolsEnabled(s, depura); s->lpVtbl->put_IsStatusBarEnabled(s, FALSE); s->lpVtbl->put_IsZoomControlEnabled(s, FALSE);
    ICoreWebView2Settings3 *s3 = 0; if (!s->lpVtbl->QueryInterface(s, &IID_ICoreWebView2Settings3, (void **)&s3)) { s3->lpVtbl->put_AreBrowserAcceleratorKeysEnabled(s3, FALSE); s3->lpVtbl->Release(s3); } s->lpVtbl->Release(s); }
  EventRegistrationToken t; wv->lpVtbl->add_ContainsFullScreenElementChanged(wv, (void *)&naCheia, &t); wv->lpVtbl->add_WindowCloseRequested(wv, (void *)&naSaida, &t); wv->lpVtbl->add_NewWindowRequested(wv, (void *)&naOutra, &t); wv->lpVtbl->add_NavigationStarting(wv, (void *)&naIda, &t); wv->lpVtbl->add_ProcessFailed(wv, (void *)&naQueda, &t);
  ajusta(); wv->lpVtbl->Navigate(wv, url); ctl->lpVtbl->MoveFocus(ctl, COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); return S_OK;
}
OUVE(noMotor, CreateCoreWebView2EnvironmentCompletedHandler) { reg("motor", (HRESULT)(LONG_PTR)a); ICoreWebView2Environment *e = b; if (FAILED((HRESULT)(LONG_PTR)a) || !e || e->lpVtbl->CreateCoreWebView2Controller(e, J, (void *)&naJanela)) { falhou = 1; PostMessageW(J, WM_APP, 0, 0); } return S_OK; }
static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
  switch (m) {
    case WM_SIZE: if (ctl) ctl->lpVtbl->put_IsVisible(ctl, w != SIZE_MINIMIZED); ajusta(); return 0;
    case WM_MOVE: if (ctl) ctl->lpVtbl->NotifyParentWindowPositionChanged(ctl); return 0;
    case WM_SETFOCUS: if (ctl) ctl->lpVtbl->MoveFocus(ctl, COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); return 0;
    case WM_GETMINMAXINFO: ((MINMAXINFO *)l)->ptMinTrackSize = (POINT){640, 400}; return 0;
    case WM_DPICHANGED: { RECT *r = (RECT *)l; if (!cheia) SetWindowPos(h, 0, r->left, r->top, r->right - r->left, r->bottom - r->top, SWP_NOZORDER | SWP_NOACTIVATE); return 0; }
    case WM_PAINT: { PAINTSTRUCT p; HDC d = BeginPaint(h, &p); if (!ctl) { RECT r; GetClientRect(h, &r); SetBkMode(d, TRANSPARENT); SetTextColor(d, RGB(150, 190, 215)); DrawTextW(d, L"Abrindo o NEBULON...", -1, &r, DT_CENTER | DT_VCENTER | DT_SINGLELINE); } EndPaint(h, &p); return 0; }
    case WM_TIMER: {// espera a página sair de verdade (até 10 s) e mais um pouco, para o motor gravar
      static int n, fora; LPWSTR u = 0; if (wv && wv->lpVtbl->get_Source(wv, &u) == S_OK && u) { if (wcsstr(u, L"LICENCAS")) fora++; CoTaskMemFree(u); } if (++n < 50 && fora < 4) return 0; }
      KillTimer(h, 1); SendMessageW(h, WM_CLOSE, 1, 0); return 0;
    case WM_APP: DestroyWindow(h); return 0;
    // sai da página antes de fechar: sem isso o jogo acharia que caiu e abriria mais leve na próxima vez
    case WM_CLOSE: if (wv && !saindo) { saindo = 1; ShowWindow(h, SW_HIDE); ctl->lpVtbl->put_IsVisible(ctl, FALSE); { wchar_t v[120]; swprintf(v, 120, L"%lsLICENCAS.txt", url); wv->lpVtbl->Navigate(wv, v); } SetTimer(h, 1, 200, 0); return 0; } if (saindo && ctl && w != 1) return 0; if (ctl) { ctl->lpVtbl->Close(ctl); ctl = 0; wv = 0; } DestroyWindow(h); return 0;
    case WM_DESTROY: PostQuitMessage(0); return 0;
  } return DefWindowProcW(h, m, w, l);
}
// o arquivo pequeno que conversa com o WebView2 vai dentro do programa e é posto na pasta de dados
static HMODULE motor(void) {
  HRSRC r = FindResourceW(0, MAKEINTRESOURCEW(10), RT_RCDATA); if (!r) return 0; DWORD n = SizeofResource(0, r), k = 0; void *b = LockResource(LoadResource(0, r)); wchar_t p[4200]; swprintf(p, 4200, L"%ls\\WebView2Loader.dll", dados);
  HANDLE f = CreateFileW(p, GENERIC_WRITE, 0, 0, CREATE_ALWAYS, 0, 0); if (f != INVALID_HANDLE_VALUE) { WriteFile(f, b, n, &k, 0); CloseHandle(f); } return LoadLibraryW(p);
}
// quem jogava na versão antiga (janela do navegador) continua de onde parou
static void trazProgresso(void) {
  static wchar_t de[4400], pa[4400], x[4400], y[4400]; swprintf(pa, 4400, L"%ls\\motor\\EBWebView", dados); swprintf(de, 4400, L"%ls\\janela\\Default\\Local Storage\\leveldb", dados); if (existe(pa) || !existe(de)) return;
  const wchar_t *P[] = {L"motor", L"motor\\EBWebView", L"motor\\EBWebView\\Default", L"motor\\EBWebView\\Default\\Local Storage", L"motor\\EBWebView\\Default\\Local Storage\\leveldb"}; for (int i = 0; i < 5; i++) { swprintf(x, 4400, L"%ls\\%ls", dados, P[i]); CreateDirectoryW(x, 0); }
  WIN32_FIND_DATAW d; swprintf(y, 4400, L"%ls\\*", de); HANDLE h = FindFirstFileW(y, &d); if (h == INVALID_HANDLE_VALUE) return;
  do if (!(d.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) && wcscmp(d.cFileName, L"LOCK")) { static wchar_t a[4700], b[4700]; swprintf(a, 4700, L"%ls\\%ls", de, d.cFileName); swprintf(b, 4700, L"%ls\\%ls", x, d.cFileName); CopyFileW(a, b, 1); } while (FindNextFileW(h, &d)); FindClose(h);
}
// opções do motor: placa de vídeo forte, som sem esperar clique
static const wchar_t *args_; typedef struct Op { const void *const *v; } Op;
static HRESULT txt(LPWSTR *p, const wchar_t *t) { size_t n = (wcslen(t) + 1) * 2; if (!(*p = CoTaskMemAlloc(n))) return E_OUTOFMEMORY; memcpy(*p, t, n); return S_OK; }
static HRESULT STDMETHODCALLTYPE pQ(Op *o, REFIID r, void **p) { if (IsEqualIID(r, &IID_IUnknown) || IsEqualIID(r, &IID_ICoreWebView2EnvironmentOptions)) { *p = o; return S_OK; } *p = 0; return E_NOINTERFACE; }
static ULONG STDMETHODCALLTYPE pR(Op *o) { return 1; } static HRESULT STDMETHODCALLTYPE pPoe(Op *o, void *v) { return S_OK; }
static HRESULT STDMETHODCALLTYPE pArg(Op *o, LPWSTR *p) { return txt(p, args_); } static HRESULT STDMETHODCALLTYPE pLin(Op *o, LPWSTR *p) { return txt(p, L"pt-BR"); }
static HRESULT STDMETHODCALLTYPE pVer(Op *o, LPWSTR *p) { return txt(p, L"100.0.1185.39"); } static HRESULT STDMETHODCALLTYPE pNao(Op *o, BOOL *p) { *p = FALSE; return S_OK; }
static const void *const PV[] = {pQ, pR, pR, pArg, pPoe, pLin, pPoe, pVer, pPoe, pNao, pPoe}; static Op op = {PV};
static int jogo(int p) {
  typedef HRESULT(STDMETHODCALLTYPE * Cria)(PCWSTR, PCWSTR, void *, void *); HMODULE m = motor(); Cria cria = m ? (Cria)(void *)GetProcAddress(m, "CreateCoreWebView2EnvironmentWithOptions") : 0; if (!cria) return 0;
  swprintf(url, 80, L"http://localhost:%d/", p); trazProgresso(); wchar_t d[4200]; swprintf(d, 4200, L"%ls\\motor", dados);
  args_ = depura ? L"--force_high_performance_gpu --autoplay-policy=no-user-gesture-required --remote-debugging-port=9333 --use-angle=swiftshader --enable-unsafe-swiftshader" : L"--force_high_performance_gpu --autoplay-policy=no-user-gesture-required";
  HINSTANCE i = GetModuleHandleW(0); WNDCLASSEXW c = {sizeof c}; c.lpfnWndProc = proc; c.hInstance = i; c.hIcon = c.hIconSm = LoadIconW(i, MAKEINTRESOURCEW(1)); c.hCursor = LoadCursorW(0, (LPCWSTR)IDC_ARROW); c.hbrBackground = GetStockObject(BLACK_BRUSH); c.lpszClassName = L"NEBULON_janela"; RegisterClassExW(&c);
  J = CreateWindowExW(0, L"NEBULON_janela", L"NEBULON", WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN, CW_USEDEFAULT, CW_USEDEFAULT, 1280, 760, 0, 0, i, 0); if (!J) return 0; BOOL sim = TRUE; DwmSetWindowAttribute(J, 20, &sim, sizeof sim); ShowWindow(J, SW_SHOWMAXIMIZED); UpdateWindow(J);
  HRESULT r = cria(0, d, &op, &noMotor); reg("inicio", r); if (FAILED(r)) { DestroyWindow(J); falhou = 1; }
  MSG g; while (GetMessageW(&g, 0, 0, 0) > 0) { TranslateMessage(&g); DispatchMessageW(&g); } return !falhou;
}

int WINAPI wWinMain(HINSTANCE a, HINSTANCE b, LPWSTR arg, int m) {
  GetModuleFileNameW(0, eu, 32768); if (!indice()) { diz(L"O arquivo do jogo veio incompleto. Baixe o NEBULON de novo."); return 1; }
  depura = !!wcsstr(arg, L"--depura"); if (wcsstr(arg, L"--so-servidor")) { if (!serve(48713)) return 1; Sleep(INFINITE); }
  if (FAILED(CoInitializeEx(0, COINIT_APARTMENTTHREADED)) || !pastas()) return 1;
  wchar_t la[4200]; swprintf(la, 4200, L"%ls\\NEBULON.exe", casa); int calado = !!wcsstr(arg, L"-calado"), emCasa = !_wcsicmp(eu, la);
  HANDLE u = CreateMutexW(0, 0, L"Local\\NEBULON_jogo"); int aberto = u && GetLastError() == ERROR_ALREADY_EXISTS;
  if (aberto) { HWND h = FindWindowW(L"NEBULON_janela", 0); if (h && !calado) { if (IsIconic(h)) ShowWindow(h, SW_RESTORE); SetForegroundWindow(h); } if (!emCasa && !calado) diz(L"O NEBULON já está aberto. Feche o jogo e abra este arquivo de novo para instalar."); return calado; }
  if (wcsstr(arg, L"--desinstala")) { if (!calado && MessageBoxW(0, L"Tirar o NEBULON deste computador?\n\nO seu progresso fica guardado.", L"NEBULON", MB_YESNO | MB_ICONQUESTION) != IDYES) return 0; desinstala(); if (!calado) diz(L"O NEBULON foi removido."); return 0; }
  if (!emCasa && !depura) {
    if (!calado && MessageBoxW(0, L"Instalar o NEBULON neste computador?\n\nEle ganha um ícone na área de trabalho e no menu Iniciar, e joga sem internet.", L"NEBULON", MB_YESNO | MB_ICONQUESTION) != IDYES) return 0;
    HWND h = calado ? 0 : avisoInstala(); int ok = instala(la); if (h) DestroyWindow(h); if (!ok) { if (!calado) diz(L"Não consegui instalar. Veja se há 400 MB livres no disco e tente de novo."); return 1; }
    CloseHandle(u); if (!calado) corre(la, L""); return 0; }
  if (!serve(48713)) { diz(L"Não consegui abrir o jogo neste computador. Reinicie o Windows e tente de novo."); return 1; }
  if (jogo(porta)) return 0;
  // só em Windows 10 muito antigo ou alterado: falta a peça do próprio Windows que desenha a janela
  wchar_t e[80]; swprintf(e, 80, L"http://localhost:%d/", porta);
  if (MessageBoxW(0, L"Falta uma peça do Windows (WebView2) para abrir a janela do jogo. Atualize o Windows, ou instale o \"WebView2 Runtime\" da Microsoft.\n\nQuer jogar no navegador desta vez?", L"NEBULON", MB_YESNO | MB_ICONWARNING) == IDYES) { ShellExecuteW(0, L"open", e, 0, 0, SW_SHOW); diz(L"Deixe esta mensagem aberta enquanto joga e clique em OK só quando terminar."); }
  return 0;
}
