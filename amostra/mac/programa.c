// NEBULON para Mac: janela própria com o jogo dentro. O jogo é entregue por um servidor que só este computador enxerga.
// Cocoa e WebKit são chamados pelo runtime, então compila em qualquer sistema: zig cc -target aarch64-macos.12.0
// No Linux compila só o servidor, para teste: programa <pasta do jogo> <porta>
#define _GNU_SOURCE 1
#include <arpa/inet.h>
#include <fcntl.h>
#include <limits.h>
#include <netinet/in.h>
#include <pthread.h>
#include <signal.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <unistd.h>

static char pasta[PATH_MAX];
static int porta = 0;

static int manda(int s, const char *b, size_t n) {
  while (n) { ssize_t k = send(s, b, n, 0); if (k <= 0) return -1; b += k; n -= (size_t)k; }
  return 0;
}
static const char *tipo(const char *p) {
  static const char *T[][2] = {{".html", "text/html; charset=utf-8"}, {".js", "text/javascript"}, {".json", "application/json"}, {".webp", "image/webp"}, {".png", "image/png"}, {".webmanifest", "application/manifest+json"}, {".txt", "text/plain; charset=utf-8"}, {".glb", "model/gltf-binary"}};
  const char *e = strrchr(p, '.');
  if (e) for (size_t i = 0; i < sizeof T / sizeof *T; i++) if (!strcasecmp(e, T[i][0])) return T[i][1];
  return "application/octet-stream";
}
static void erro(int s, const char *c) {
  char h[160]; int n = snprintf(h, sizeof h, "HTTP/1.1 %s\r\nContent-Length: 0\r\nConnection: close\r\n\r\n", c);
  manda(s, h, (size_t)n);
}
static int hex(int c) { return c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : c >= 'A' && c <= 'F' ? c - 'A' + 10 : -1; }
static void responde(int s) {
  char r[16384]; size_t n = 0;
  while (n < sizeof r - 1) { ssize_t k = recv(s, r + n, sizeof r - 1 - n, 0); if (k <= 0) return; n += (size_t)k; r[n] = 0; if (strstr(r, "\r\n\r\n")) break; }
  if (n >= sizeof r - 1) { erro(s, "431 Request Header Fields Too Large"); return; }
  int so = !strncmp(r, "HEAD ", 5); if (!so && strncmp(r, "GET ", 4)) { erro(s, "405 Method Not Allowed"); return; }
  // só atende a própria janela: outro site não consegue ler por aqui
  char quer[64]; snprintf(quer, sizeof quer, "\r\nHost: localhost:%d\r\n", porta); if (!strcasestr(r, quer)) { erro(s, "403 Forbidden"); return; }
  char c[1024]; size_t m = 0;
  for (char *p = r + (so ? 5 : 4); *p && *p != ' ' && *p != '?' && *p != '\r' && m < sizeof c - 16; p++) {
    if (*p == '%') { int a = hex(p[1]), b = a < 0 ? -1 : hex(p[2]); if (b < 0 || !(a | b)) { erro(s, "400 Bad Request"); return; } c[m++] = (char)(a * 16 + b); p += 2; } else c[m++] = *p; }
  c[m] = 0; if (c[0] != '/' || strstr(c, "..")) { erro(s, "404 Not Found"); return; } if (c[m - 1] == '/') strcpy(c + m, "index.html");
  char f[PATH_MAX]; if (snprintf(f, sizeof f, "%s%s", pasta, c) >= (int)sizeof f) { erro(s, "404 Not Found"); return; }
  int a = open(f, O_RDONLY); struct stat t; if (a < 0 || fstat(a, &t) || !S_ISREG(t.st_mode)) { if (a >= 0) close(a); erro(s, "404 Not Found"); return; }
  char h[320]; int k = snprintf(h, sizeof h, "HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %lld\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n", tipo(f), (long long)t.st_size);
  if (!manda(s, h, (size_t)k) && !so) { static __thread char b[131072]; ssize_t l; while ((l = read(a, b, sizeof b)) > 0) if (manda(s, b, (size_t)l)) break; }
  close(a);
}
static void *linha(void *p) {
  int s = (int)(intptr_t)p; struct timeval t = {20, 0}; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &t, sizeof t);
  responde(s); shutdown(s, SHUT_WR); char x[256]; struct timeval u = {1, 0}; setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &u, sizeof u); while (recv(s, x, sizeof x, 0) > 0) {} close(s); return 0;
}
static void *atende(void *p) {
  int e = (int)(intptr_t)p;
  for (;;) { int s = accept(e, 0, 0); if (s < 0) { usleep(20000); continue; }
#ifdef SO_NOSIGPIPE
    int um = 1; setsockopt(s, SOL_SOCKET, SO_NOSIGPIPE, &um, sizeof um);
#endif
    pthread_t t; pthread_attr_t A; pthread_attr_init(&A); pthread_attr_setdetachstate(&A, PTHREAD_CREATE_DETACHED); pthread_attr_setstacksize(&A, 1 << 20);
    if (pthread_create(&t, &A, linha, (void *)(intptr_t)s)) close(s);
    pthread_attr_destroy(&A); }
  return 0;
}
// a porta é sempre a mesma: o jogo salvo pertence ao endereço, e mudar de porta esconderia o progresso
static int serve(int de) {
  signal(SIGPIPE, SIG_IGN);
  for (int p = de; p < de + 20; p++) {
    int e = socket(AF_INET, SOCK_STREAM, 0), um = 1; setsockopt(e, SOL_SOCKET, SO_REUSEADDR, &um, sizeof um);
    struct sockaddr_in a; memset(&a, 0, sizeof a); a.sin_family = AF_INET; a.sin_port = htons((uint16_t)p); a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (bind(e, (struct sockaddr *)&a, sizeof a) || listen(e, 64)) { close(e); continue; }
    porta = p; pthread_t t; pthread_create(&t, 0, atende, (void *)(intptr_t)e); return p; }
  return 0;
}

#ifdef __APPLE__
#include <dlfcn.h>
#include <mach-o/dyld.h>
typedef void *id; typedef void *SEL; typedef struct { double x, y, w, h; } Q; typedef signed char B_;
static id (*classe)(const char *); static SEL (*sel)(const char *); static void *env;
static id (*nova)(id, const char *, size_t); static void (*registra)(id); static B_ (*poe)(id, SEL, void *, const char *); static id (*protocolo)(const char *); static B_ (*adota)(id, id);
#define S(n) sel(n)
#define M0(o, s) ((id(*)(id, SEL))env)(o, S(s))
#define M1(o, s, a) ((id(*)(id, SEL, id))env)(o, S(s), (id)(a))
#define ML(o, s, a) ((id(*)(id, SEL, long))env)(o, S(s), (long)(a))
#define MB(o, s, a) ((id(*)(id, SEL, B_))env)(o, S(s), (B_)(a))
static id txt(const char *t) { return ((id(*)(id, SEL, const char *))env)(classe("NSString"), S("stringWithUTF8String:"), t); }
static B_ tem(id o, const char *s) { return ((B_(*)(id, SEL, SEL))env)(o, S("respondsToSelector:"), S(s)); }
static id item(id m, const char *t, const char *acao, const char *tecla) { id i = ((id(*)(id, SEL, id, SEL, id))env)(m, S("addItemWithTitle:action:keyEquivalent:"), txt(t), S(acao), txt(tecla)); return i; }
static id janela, vista; static char ender[64];

static B_ sim(id o, SEL s, id a) { return 1; }
static void nada(id o, SEL s, SEL a) {}
static void nadaE(id o, SEL s, id a) {}
static void abre(void) { id u = M1(classe("NSURL"), "URLWithString:", txt(ender)); M1(vista, "loadRequest:", M1(classe("NSURLRequest"), "requestWithURL:", u)); }
static void caiu(id o, SEL s, id v) { abre(); }
// a página pede para prender o mouse (olhar em volta sem arrastar)
struct bloco { void *isa; int f, r; void (*vai)(struct bloco *, B_); };
static void prende(id o, SEL s, id v, struct bloco *b) { if (b) b->vai(b, 1); }
static void solta(id o, SEL s, id v) {}
static void pronto(id o, SEL s, id n) {
  id app = M0(classe("NSApplication"), "sharedApplication"), tela = M0(classe("NSScreen"), "mainScreen");
  id cj = nova(classe("NSWindow"), "NebulonJanela", 0); poe(cj, S("noResponderFor:"), (void *)nada, "v@::"); poe(cj, S("keyDown:"), (void *)nadaE, "v@:@"); registra(cj);// sem o bipe do Mac a cada tecla
  Q r = {0, 0, 1280, 800};
  janela = ((id(*)(id, SEL, Q, unsigned long, unsigned long, B_))env)(M0(cj, "alloc"), S("initWithContentRect:styleMask:backing:defer:"), r, 15, 2, 0);
  MB(janela, "setReleasedWhenClosed:", 0); M1(janela, "setTitle:", txt("NEBULON")); ML(janela, "setCollectionBehavior:", 1 << 7); M1(janela, "setBackgroundColor:", M0(classe("NSColor"), "blackColor")); MB(janela, "setAcceptsMouseMovedEvents:", 1);
  id cf = M0(classe("WKWebViewConfiguration"), "new"), pr = M0(cf, "preferences");
  ML(cf, "setMediaTypesRequiringUserActionForPlayback:", 0);
  if (tem(pr, "setElementFullscreenEnabled:")) MB(pr, "setElementFullscreenEnabled:", 1);
  vista = ((id(*)(id, SEL, Q, id))env)(M0(classe("WKWebView"), "alloc"), S("initWithFrame:configuration:"), r, cf);
  M1(vista, "setUIDelegate:", o); M1(vista, "setNavigationDelegate:", o); ML(vista, "setAutoresizingMask:", 18);
  M1(janela, "setContentView:", vista); M1(janela, "makeFirstResponder:", vista); M0(janela, "center"); M1(janela, "makeKeyAndOrderFront:", 0); MB(app, "activateIgnoringOtherApps:", 1);
  abre(); (void)tela; if (!getenv("NEBULON_JANELA")) M1(janela, "toggleFullScreen:", 0);
}
// avisa a página que o jogo está fechando e espera meio segundo: sem isso ele acharia que caiu e abriria mais leve na próxima vez
static void saindo(id o, SEL s, id n) {
  if (!vista) return; ((void (*)(id, SEL, id, id))env)(vista, S("evaluateJavaScript:completionHandler:"), txt("dispatchEvent(new Event('pagehide'))"), 0);
  M1(M0(classe("NSRunLoop"), "currentRunLoop"), "runUntilDate:", ((id(*)(id, SEL, double))env)(classe("NSDate"), S("dateWithTimeIntervalSinceNow:"), .6));
}
static void aviso(const char *t) { id a = M0(classe("NSAlert"), "new"); M1(a, "setMessageText:", txt(t)); M0(a, "runModal"); }
static void *acha(void *l, const char *n) { void *f = dlsym(l, n); if (!f) { fprintf(stderr, "falta %s\n", n); exit(1); } return f; }
int main(void) {
  void *l = dlopen("/usr/lib/libobjc.A.dylib", RTLD_NOW); if (!l || !dlopen("/System/Library/Frameworks/AppKit.framework/AppKit", RTLD_NOW) || !dlopen("/System/Library/Frameworks/WebKit.framework/WebKit", RTLD_NOW)) { fprintf(stderr, "%s\n", dlerror()); return 1; }
  classe = acha(l, "objc_getClass"); sel = acha(l, "sel_registerName"); env = acha(l, "objc_msgSend"); nova = acha(l, "objc_allocateClassPair"); registra = acha(l, "objc_registerClassPair"); poe = acha(l, "class_addMethod"); protocolo = acha(l, "objc_getProtocol"); adota = acha(l, "class_addProtocol");
  M0(classe("NSAutoreleasePool"), "new");
  id app = M0(classe("NSApplication"), "sharedApplication"); ML(app, "setActivationPolicy:", 0);
  char eu[PATH_MAX], re[PATH_MAX]; uint32_t n = sizeof eu; if (_NSGetExecutablePath(eu, &n) || !realpath(eu, re)) return 1;
  for (int i = 0; i < 2; i++) { char *b = strrchr(re, '/'); if (b) *b = 0; } snprintf(pasta, sizeof pasta, "%s/Resources/jogo", re);
  if (!serve(48713)) { aviso("O NEBULON não conseguiu abrir. Reinicie o Mac e tente de novo."); return 1; }
  snprintf(ender, sizeof ender, "http://localhost:%d/", porta);
  id b = M0(classe("NSMenu"), "new"), i0 = M0(classe("NSMenuItem"), "new"), i1 = M0(classe("NSMenuItem"), "new"), m0 = M0(classe("NSMenu"), "new"), m1 = M1(M0(classe("NSMenu"), "alloc"), "initWithTitle:", txt("Janela"));
  item(m0, "Ocultar NEBULON", "hide:", "h"); item(m0, "Encerrar NEBULON", "terminate:", "q"); { id f = item(m1, "Tela cheia", "toggleFullScreen:", "f"); ML(f, "setKeyEquivalentModifierMask:", (1 << 18) | (1 << 20)); } item(m1, "Minimizar", "performMiniaturize:", "m");
  M1(i0, "setSubmenu:", m0); M1(i1, "setSubmenu:", m1); M1(b, "addItem:", i0); M1(b, "addItem:", i1); M1(app, "setMainMenu:", b);
  id c = nova(classe("NSObject"), "NebulonApp", 0);
  poe(c, S("applicationDidFinishLaunching:"), (void *)pronto, "v@:@"); poe(c, S("applicationShouldTerminateAfterLastWindowClosed:"), (void *)sim, "c@:@"); poe(c, S("applicationWillTerminate:"), (void *)saindo, "v@:@"); poe(c, S("applicationSupportsSecureRestorableState:"), (void *)sim, "c@:@"); poe(c, S("webViewWebContentProcessDidTerminate:"), (void *)caiu, "v@:@");
  poe(c, S("_webViewDidRequestPointerLock:completionHandler:"), (void *)prende, "v@:@@?"); poe(c, S("_webViewDidLosePointerLock:"), (void *)solta, "v@:@");
  const char *P[] = {"NSApplicationDelegate", "WKUIDelegate", "WKNavigationDelegate"}; for (int i = 0; i < 3; i++) { id p = protocolo(P[i]); if (p) adota(c, p); }
  registra(c); M1(app, "setDelegate:", M0(c, "new")); M0(app, "run"); return 0;
}
#else
int main(int n, char **a) { if (n < 3 || !realpath(a[1], pasta) || !serve(atoi(a[2]))) return 1; printf("%d\n", porta); fflush(stdout); pause(); return 0; }
#endif
