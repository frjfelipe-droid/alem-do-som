// tudo que o jogo baixa fica guardado no aparelho. A lista (arquivos.json, feita por comum/lista.py) diz o tamanho e a versão
// de cada arquivo: só o que mudou é baixado de novo. Na primeira visita, o botão "Baixar modo história" traz tudo de uma vez.
const Q=new URLSearchParams(location.search),TESTE=Q.has('teste')&&!Q.has('baixa'),$=i=>document.getElementById(i),rede=window.fetch.bind(window),NC='nebulon-arquivos';
let L=null,cx=null;const vindo=new Map(),mem=new Map(),ch=u=>u+'?h='+L[u][0];
const abre=TESTE?Promise.resolve():(async()=>{try{L=await rede('arquivos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null)}catch{}
 // sem internet: usa a lista da última vez
 try{if(L)localStorage['nebulon-lista']=JSON.stringify(L);else L=JSON.parse(localStorage['nebulon-lista']||'null')}catch{}try{cx=await caches.open(NC)}catch{}})();
const tem=async u=>mem.has(u)||!!await cx?.match(ch(u)).catch(()=>0);
// baixa um arquivo e guarda; aviso(bytes) a cada pedaço
async function traz(u,aviso){const r=await rede(ch(u));if(!r.ok)throw Error(u+' '+r.status);const P=[];if(r.body?.getReader){const l=r.body.getReader();for(;;){const{done,value}=await l.read();if(done)break;P.push(value);aviso?.(value.length)}}else{const b=await r.arrayBuffer();P.push(b);aviso?.(b.byteLength)}
 const b=new Blob(P,{type:r.headers.get('content-type')||''});try{if(!cx)throw 0;await cx.put(ch(u),new Response(b,{headers:{'content-length':b.size}}))}catch{mem.set(u,b)}return b}
export async function pega(u){await abre;if(!L?.[u])return rede(u);if(mem.has(u)){const b=mem.get(u);mem.delete(u);return new Response(b)}const c=await cx?.match(ch(u)).catch(()=>0);if(c)return c;let p=vindo.get(u);if(!p){p=traz(u);vindo.set(u,p);p.finally(()=>vindo.delete(u)).catch(()=>0)}return new Response(await p)}
if(!TESTE)window.fetch=(u,o)=>typeof u==='string'&&/^(arte|dia\/arte)\//.test(u)?pega(u):rede(u,o);
// endereço para <img>: o mesmo arquivo guardado
export const figura=async u=>URL.createObjectURL(await(await fetch(u)).blob());
const MB=b=>Math.max(1,Math.round(b/1048576));
const txt=t=>{$('cat').textContent=t};
// ---- a porta: espera o jogo inteiro estar no aparelho
export async function porta(){if(TESTE)return;await abre;if(!L)return;const U=Object.keys(L),V=new Set(U.map(u=>new URL(ch(u),location).href));let F=[];try{for(const k of await cx.keys())if(!V.has(k.url))cx.delete(k)}catch{}
 for(const u of U)if(!await tem(u))F.push(u);if(!F.length)return;const soma=()=>F.reduce((s,u)=>s+L[u][1],0);let ja=0;try{ja=+localStorage['nebulon-baixado']||0}catch{}
 const nav=$('t_bai'),bt=$('bai'),ba=$('ba'),car=$('car');const pede=(t,s)=>new Promise(ok=>{bt.firstChild.textContent=t;bt.lastChild.textContent=s;nav.hidden=false;car.style.display='none';document.body.classList.add('porta');bt.onclick=()=>{nav.hidden=true;car.style.display='';document.body.classList.remove('porta');ok()}});
 if(!ja)await pede('Baixar modo história',`${MB(soma())} MB, só na primeira vez`);
 let trava=null;try{trava=await navigator.wakeLock?.request('screen')}catch{}navigator.storage?.persist?.().catch?.(()=>0);
 for(;;){const T=soma();let n=0;const mostra=()=>{ba.style.width=Math.min(100,n/T*100)+'%';txt(`${ja?'Atualizando':'Baixando'}: ${Math.floor(n/1048576)} de ${MB(T)} MB`)};mostra();const fila=[...F].sort((a,b)=>L[b][1]-L[a][1]);let falha=0;
  const linha=async()=>{while(fila.length&&falha<4){const u=fila.shift();let k=0;try{await traz(u,b=>{k+=b;n+=b;mostra()});F.splice(F.indexOf(u),1)}catch(e){n-=k;falha++;if(falha<4){fila.push(u);await new Promise(r=>setTimeout(r,700*falha))}}}};await Promise.all([1,2,3,4,5,6].map(linha));if(!F.length)break;txt('');await pede('Continuar baixando',`A internet falhou. Faltam ${MB(soma())} MB`)}
 try{localStorage['nebulon-baixado']=1}catch{}try{await trava?.release()}catch{}ba.style.width='0%'}
export const preparando=()=>{const e=$('cat');if(e)e.textContent='Preparando o jogo'};
