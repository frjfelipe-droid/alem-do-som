// celular que não aguenta: quando a placa de vídeo cai ou a página é fechada pelo sistema, o jogo reabre sozinho mais leve
// SOC.n: 0 cheio, 1 leve (texturas pela metade, menos pontos na tela, carrega aos poucos), 2 mínimo. SOC.sem: não prepara os lugares antes do menu
const Q=new URLSearchParams(location.search),TESTE=Q.has('teste'),KN='nebulon-leve',KV='nebulon-viva',KS='nebulon-sempre';
const le=k=>{try{return localStorage.getItem(k)}catch{return null}},poe=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return le(k)===(v==null?null:String(v))}catch{return false}};
const fraco=()=>{// palpite para aparelhos com pouca memória: iPhone de tela menor ou de 2 pontos, Android até 4 GB
 if(TESTE&&!Q.has('palpite'))return 0;if(navigator.deviceMemory&&navigator.deviceMemory<=4)return 1;const m=Math.min(screen.width,screen.height);return/iPhone|iPod/.test(navigator.userAgent)&&(devicePixelRatio<=2||m<=375)?1:0};
export const SOC={n:0,sem:0,parte:'b',foi:0};
// versão nova: esquece uma vez o que foi rebaixado antes (o jogo pode ter ficado leve por um motivo já corrigido)
const VQ='4';if(le('nebulon-vq')!==VQ&&poe('nebulon-vq',VQ)){poe(KN,null);poe(KS,null);poe(KV,null)}
// o rebaixamento não é para sempre: depois de um dia sobe um degrau e tenta de novo; a cada nova queda a espera dobra (até 32 dias)
const KQ='nebulon-quando',KZ='nebulon-quedas';{const q=+le(KQ)||0,k=Math.min(5,Math.max(0,(+le(KZ)||1)-1));if(+le(KN)&&q&&Date.now()-q>864e5*2**k){const n=+le(KN)-1;poe(KN,n||null);poe(KS,null);poe(KQ,Date.now())}}
SOC.n=Math.min(2,Q.has('leve')?+Q.get('leve')||0:Math.max(+le(KN)||0,fraco()));SOC.sem=Q.has('sem')||le(KS)==='1'?1:0;
const desce=p=>{// o que mudar depois de uma queda na parte p; falso se já está no mínimo
 poe(KQ,Date.now());poe(KZ,(+le(KZ)||0)+1);
 // primeiro alivia a imagem e segue preparando tudo antes do menu; só no mínimo, e se ainda assim não couber, volta a carregar aos poucos
 if(SOC.n>1){if(p!=='a'||SOC.sem)return false;SOC.sem=1;return poe(KS,1)?'ok':'url'}SOC.n++;return poe(KN,SOC.n)?'ok':'url'};
// caiu no meio da história: depois de reabrir, volta direto para onde estava, sem passar pelo menu
const KJ='nebulon-jogando',KO='nebulon-volta';export const jogando=v=>{if(!TESTE)poe(KJ,v?1:null)};
if(!TESTE){const v=le(KV);if(v)desce(v);SOC.volta=le(KJ)==='1'&&(v==='j'||le(KO)==='1')?1:0;poe(KO,null);poe(KJ,null)}
let viva=1;const marca=()=>{if(viva&&!TESTE)poe(KV,document.hidden?null:SOC.parte)};marca();document.addEventListener('visibilitychange',marca);addEventListener('pagehide',()=>{poe(KV,null)});addEventListener('pageshow',marca);
export const parte=p=>{SOC.parte=p;marca()};// b abrindo, a preparando os lugares, j no menu ou no jogo
export const cheio=()=>{for(const k of[KN,KS,KQ,KZ])poe(k,null)};
const abre=url=>{viva=0;poe(KV,null);const u=new URL(location.href);u.searchParams.set('v',Date.now().toString(36));if(url){u.searchParams.set('leve',SOC.n);if(SOC.sem)u.searchParams.set('sem',1)}else{u.searchParams.delete('leve');u.searchParams.delete('sem')}location.replace(u)};
export function aviso(t,botao=1){const e=document.getElementById('erro');document.getElementById('ini').classList.remove('fora');document.body.classList.remove('pronto','jogo');for(const n of document.querySelectorAll('#ini nav'))n.hidden=true;e.textContent=t;if(botao){const b=document.createElement('button');b.textContent='Tentar de novo';b.style.display='block';b.onclick=()=>abre(Q.has('leve')&&le(KN)!==String(SOC.n));e.append(b)}}
export function caiu(){if(SOC.foi)return;SOC.foi=1;viva=0;poe(KV,null);if(le(KJ)==='1')poe(KO,1);
 if(document.hidden){const f=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',f);abre(Q.has('leve'))};document.addEventListener('visibilitychange',f);return}// o sistema tirou a placa porque a pessoa saiu: volta igual
 const r=desce(SOC.parte);if(!r){aviso('Este aparelho ficou sem memória para o jogo. Feche os outros aplicativos e abas e tente de novo.');return}aviso('Ajustando o jogo para este aparelho…',0);setTimeout(()=>abre(r==='url'),900)}
// erro na abertura: placa caída reabre mais leve; o resto vira aviso em português
export const falhou=(e,gl)=>{console.error(e);if(gl?.isContextLost?.()){caiu();return}if(SOC.foi)return;SOC.foi=1;viva=0;poe(KV,null);aviso(gl===null?'Este navegador não abriu o 3D. Abra o link no Safari ou no Chrome atualizado.':/fetch|load|network|\.(bin|webp)|connection/i.test(e?.message||'')?'A internet falhou no meio do caminho. Tente de novo.':'Não consegui abrir o jogo. '+(e?.message||''))};
