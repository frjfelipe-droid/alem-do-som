// DLC Voo Livre: tela no menu, baixar uma vez, lista das missões e a ligação com o jogo. Só vale no passeio livre
import {T,U,LUG,liga} from './base.js';
import {H,CAM,chaoEm,fere} from './heroi.js';
import {assusta} from './vida.js';
import {pedra,quebraPerto} from './vento.js';
import {VESPAS,TEMPO,faisca,brilha,atira,chamaExtra,chama,some,limpa} from './vespa.js';
import {PD,aprende,ajusta} from './poder.js';
import {luz} from './evento.js';
import {HIST,rodaExtra,ate,espera,ator,poe,cabeca,filme,jogo,plano,perto,cabH,ombro,fala,meta,radio,poeH,cel,he,cam,cena,solta,ondaEm,cadaQuadro,corta,guarda} from './historia.js';
import {som} from './som.js';
import {Basta,sessao,fogo,ladrao,carro,balaoDe,passoAjuda,limpaAjuda,predios,frente} from './ajuda.js';
const $=i=>document.getElementById(i),CD='nebulon-dlc',VD=5;let D={on:0,n:0};try{Object.assign(D,JSON.parse(localStorage.getItem(CD)||'{}'))}catch{}
const salva=()=>{try{localStorage.setItem(CD,JSON.stringify(D))}catch{}};
export const DLC={get on(){return D.on},get n(){return D.n},get pedida(){return!!pede},m:null,M:null};let O,pede=0,erro='',por=-1;
// baixa um arquivo mostrando quanto falta; guarda no aparelho para não baixar de novo
async function traz(u,f){const k=`dlc/${u}?v=${VD}`;let c=null;try{c=await caches.open('nebulon-dlc');const r=await c.match(k);if(r){f(1);return await r.arrayBuffer()}}catch{}const r=await fetch(k);if(!r.ok)throw Error('Sem conexão');const tt=+r.headers.get('content-length')||9e5,L=[];let n=0;if(r.body?.getReader){const l=r.body.getReader();for(;;){const{done,value}=await l.read();if(done)break;L.push(value);n+=value.length;f(Math.min(.99,n/tt))}}else{L.push(new Uint8Array(await r.arrayBuffer()));n=L[0].length}const b=new Uint8Array(n);let i=0;for(const x of L){b.set(x,i);i+=x.length}f(1);try{await c?.put(k,new Response(b.slice().buffer))}catch{}return b.buffer}
let abrindo=null;export const abre=(f=()=>0)=>abrindo||(abrindo=(async()=>{const[js,bin]=await Promise.all([traz('voolivre.js',()=>0),traz('filhos.bin',f)]);const u=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));DLC.m=await import(u);URL.revokeObjectURL(u);DLC.M=DLC.m.cria({T,U,LUG,liga,H,CAM,chaoEm,fere,assusta,pedra,quebraPerto,VESPAS,TEMPO,faisca,brilha,atira,chamaExtra,chama,some,limpa,PD,aprende,luz,HIST,ate,espera,ator,poe,cabeca,filme,jogo,plano,perto,cabH,ombro,fala,meta,radio,poeH,cel,he:()=>he,cam,cena,solta,ondaEm,cadaQuadro,corta,guarda,som,Basta,sessao,fogo,ladrao,carro,balaoDe,passoAjuda,limpaAjuda,predios,frente},bin);if(O.prepara){const s=await DLC.M.prepara();await O.prepara();s()}HIST.fimExtra=()=>DLC.M.limpa()})().catch(e=>{abrindo=null;throw e}));
// na abertura do jogo: quem já baixou recebe tudo pronto antes do menu
export const preparaLivre=async o=>{O=o;if(D.on)try{await abre()}catch(e){console.warn(e)}};
export function lista(){const L=$('dl');$('dlc').querySelector('small').textContent=D.on?D.n>=16?'16 missões cumpridas':`Missão ${Math.min(16,D.n+1)} de 16`:'Baixar grátis';if(!D.on||!DLC.m){L.innerHTML='<p>5 inimigos do meteoro, 16 missões e 6 poderes para o passeio livre: Raio, Energia, Escudo, Cometa, Instante e Supernova.</p><p>Tamanho: 1 MB.</p>';const b=document.createElement('button');b.className='bx';b.id='bxa';b.textContent=por>=0?`Baixando ${Math.round(por*100)}%`:'Baixar';b.disabled=por>=0;b.onclick=baixa;L.append(b);if(erro){const p=document.createElement('p');p.textContent=erro;L.append(p)}return}
 L.innerHTML='';const j=document.createElement('button');j.className='bx';j.id='bxj';j.textContent=D.n>=16?'Voar pela cidade':D.n?'Continuar':'Começar';j.onclick=()=>vai(D.n);L.append(j);const P=DLC.m.PREMIO,W=DLC.m.PODER;DLC.m.NOMES.forEach((n,i)=>{const b=document.createElement('button');b.className='ms'+(i<D.n?' ok':'');b.disabled=i>D.n;b.innerHTML=`<b>${i+1}</b><span>${n}${P[i]?`<small>${W[P[i]][0]}</small>`:''}</span>`;b.onclick=()=>vai(i,1);L.append(b)})}
async function baixa(){if(por>=0)return;por=0;erro='';lista();try{await abre(p=>{por=p;const b=$('bxa');if(b)b.textContent=`Baixando ${Math.round(p*100)}%`});D.on=1;salva()}catch(e){console.warn(e);erro='Não consegui baixar. Confira a internet e tente de novo.'}por=-1;lista()}
const vai=(i,dir)=>{pede={i,dir};O.entra(-1)};
// chamado quando o passeio livre começa
export function comecaLivre(){if(!D.on||!DLC.M)return;const p=pede||{i:D.n};pede=0;if(p.dir&&p.i){const c=HIST.P.c;poeH(c.x-6,.16,c.z+14,Math.PI*.9);CAM.yaw=H.rumo+Math.PI}ajusta(1);rodaExtra(()=>DLC.M.roda(p.i,p.dir,i=>{const novo=i>=D.n;if(novo){D.n=i+1;salva()}return novo}))}
