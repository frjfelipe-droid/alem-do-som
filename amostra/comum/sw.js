// guarda a página e o código do jogo, para abrir como aplicativo e sem internet. As artes ficam com src/guarda.js.
// com internet, sempre usa o que está no site; sem internet, usa o guardado
const N='nebulon-pagina',LISTA=/*LISTA*/[];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(N).then(c=>Promise.all(LISTA.map(u=>c.add(new Request(u,{cache:'no-cache'})).catch(()=>0)))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(N),V=new Set(LISTA.map(u=>new URL(u,self.registration.scope).href));for(const k of await c.keys())if(/jogo\.js/.test(k.url)&&!V.has(k.url))await c.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||u.searchParams.has('teste')||(/\/arte\//.test(u.pathname)&&u.search))return;
 e.respondWith((async()=>{const c=await caches.open(N),ch=r.mode==='navigate'?u.origin+u.pathname:r.url;try{const q=await fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache'}):r);if(q.ok&&!q.redirected)e.waitUntil(c.put(ch,q.clone()).catch(()=>0));return q}catch(x){const g=await c.match(ch);if(g)return g;throw x}})())});
