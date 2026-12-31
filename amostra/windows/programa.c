// NEBULON para Windows: um arquivo só. O jogo vai colado no fim do próprio .exe e é entregue por um servidor que só este
// computador enxerga; a janela é a do Edge (vem em todo Windows 10 e 11) ou do Chrome, sem barra de endereço e com perfil próprio.
// zig cc -target x86_64-windows-gnu. "--so-servidor" não abre janela e "--depura" deixa o teste conversar com ela.
#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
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
static int acha(const wchar_t *exe, wchar_t *b, DWORD n) {
  wchar_t c[200]; swprintf(c, 200, L"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\%ls", exe); HKEY R[] = {HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
  for (int i = 0; i < 2; i++) { DWORD t = n * 2; if (!RegGetValueW(R[i], c, 0, RRF_RT_REG_SZ, 0, b, &t) && GetFileAttributesW(b) != INVALID_FILE_ATTRIBUTES) return 1; }
  return 0;
}
static int depura;
static HANDLE janela(int p) {
  static wchar_t nav[4096], dir[4096], cmd[16384]; if (!acha(L"msedge.exe", nav, 4096) && !acha(L"chrome.exe", nav, 4096)) return 0;
  wchar_t *l = 0; if (SHGetKnownFolderPath(&FOLDERID_LocalAppData, 0, 0, &l)) return 0; swprintf(dir, 4096, L"%ls\\NEBULON", l); CoTaskMemFree(l); CreateDirectoryW(dir, 0);
  swprintf(cmd, 16384, L"\"%ls\" --app=http://localhost:%d/ --user-data-dir=\"%ls\\janela\" --no-first-run --no-default-browser-check --start-maximized --disable-background-mode --force_high_performance_gpu --disable-features=Translate%ls", nav, p, dir, depura ? L" --remote-debugging-port=9333" : L"");
  STARTUPINFOW s = {sizeof s}; PROCESS_INFORMATION i; if (!CreateProcessW(nav, cmd, 0, 0, 0, 0, 0, 0, &s, &i)) return 0; CloseHandle(i.hThread); return i.hProcess;
}
static BOOL CALLBACK ve(HWND h, LPARAM r) { wchar_t t[64], c[64]; if (IsWindowVisible(h) && GetWindowTextW(h, t, 64) && !wcsncmp(t, L"NEBULON", 7) && GetClassNameW(h, c, 64) && !wcsncmp(c, L"Chrome_WidgetWin", 16)) { *(int *)r = 1; return 0; } return 1; }
static void diz(const wchar_t *t) { MessageBoxW(0, t, L"NEBULON", MB_OK | MB_ICONINFORMATION); }

int WINAPI wWinMain(HINSTANCE a, HINSTANCE b, LPWSTR arg, int m) {
  GetModuleFileNameW(0, eu, 32768); if (!indice()) { diz(L"O arquivo do jogo veio incompleto. Baixe o NEBULON de novo."); return 1; }
  depura = !!wcsstr(arg, L"--depura");
  if (wcsstr(arg, L"--so-servidor")) { if (!serve(48713)) return 1; Sleep(INFINITE); }
  HANDLE u = CreateMutexW(0, 0, L"Local\\NEBULON_jogo"); if (u && GetLastError() == ERROR_ALREADY_EXISTS) { HANDLE p = janela(48713); if (p) CloseHandle(p); return 0; }
  if (!serve(48713)) { diz(L"Não consegui abrir o jogo neste computador. Reinicie o Windows e tente de novo."); return 1; }
  HANDLE p = janela(porta);
  if (!p) { wchar_t e[80]; swprintf(e, 80, L"http://localhost:%d/", porta); ShellExecuteW(0, L"open", e, 0, 0, SW_SHOW); diz(L"O jogo abriu no seu navegador.\n\nDeixe esta mensagem aberta enquanto joga e clique em OK só quando terminar."); return 0; }
  WaitForSingleObject(p, INFINITE);
  // se o navegador passou a janela para outro processo, espera ela fechar
  for (int f = 0; f < 3;) { int v = 0; EnumWindows(ve, (LPARAM)&v); f = v ? 0 : f + 1; Sleep(1000); }
  return 0;
}
