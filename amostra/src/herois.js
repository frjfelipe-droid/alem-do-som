// passeio livre: troca de roupa e de herói (Rubro e Titã, nascidos na cidade de dia) na cidade à noite. A história é sempre do Davi
import {SOC} from './socorro.js';
import {T,LUG,cl} from './base.js';
import {H,E,CAM,chaoEm} from './heroi.js';
import {perto} from './cidade.js';
import {quebraPerto,estoura as pedras} from './vento.js';
import {PD,botoes} from './poder.js';
import {som} from './som.js';
import {MENU} from './menu.js';
import {HIST,trocaHeroi,encerra} from './historia.js';
import {comecaLivre,DLC} from './livre.js';
import {usaLugar} from '../dia/src/lugar.js';
import {RO,veste,preparaRoupas,toca,mexe,solta,passoRoupa,tecla,fecha,abre} from '../dia/src/roupa.js';
import {AC,ligaAcro,passoAcro,antesPose,poseAcro,cameraAcro,montaTeia} from '../dia/src/acrobata.js';
import {TI,montaTita,ligaTita,passoTita,poseTita,quadroTita} from '../dia/src/tita.js';
import {montaFumo,passoFumo} from '../dia/src/fumo.js';
import {suja} from '../dia/src/corpo.js';
export {AC,TI,RO,toca,mexe,solta,tecla,passoTita,passoAcro};
export const HR={pronto:0};let O,pr=null;const cb=document.body.classList,v=new T.Vector3(),guardada=()=>{try{return cl(+localStorage['nebulon-roupa']||0,0,4)}catch{return 0}};
const pausaMissao=()=>{if(!HIST.extra)return;const{est,livre,pose}=H;encerra();H.est=est;H.livre=livre;H.pose=pose};
// dá para trocar agora? Só no passeio livre, sem cena e sem ninguém no colo
export const podeTrocar=()=>HR.pronto&&cb.contains('jogo')&&!MENU.on&&!MENU.pausa&&!HIST.filme&&!H.leva&&!LUG.n&&(!HIST.on||HIST.extra);
function troca(b,i,q){const heroi=i>2,antes=AC.on||TI.on;if(heroi)pausaMissao();trocaHeroi(b);b.raiz.visible=true;ligaAcro(i===3?1:0);ligaTita(i===4?1:0);cb.toggle('acr',!!AC.on);PD.off=heroi?1:0;botoes();const e=n=>document.querySelector(`[data-b=${n}]`);e('v').setAttribute('aria-label',AC.on?'Teia':'Voar');e('m').setAttribute('aria-label',AC.on?'Descer':'Mergulhar');if(!q){O.onda(H.p.clone().setY(H.p.y+1),3.2,.75);som.vento(.35)}
 // voltou a ser o Nebulon: as missões da DLC continuam de onde pararam
 if(antes&&!heroi&&HR.livre&&!HIST.on)HR.volta=1.6}
export function carregaHerois(o){if(o)O=o;return pr||=(async()=>{const{cena,cam,re,tela}=O;usaLugar({vizinhos:perto,chaoCidade:(x,z)=>chaoEm(x,z,.5).h,estoura:(p,ox,oz,x,y,z,n,f)=>{quebraPerto(v.set(x,y,z),10,7,new T.Vector3(-n[0]*30,0,-n[1]*30));pedras(x+n[0],y,z+n[1],f)}});
 const n0=cena.children.length;montaFumo(cena);montaTeia(cena);await montaTita({cena,cam,som,treme:f=>CAM.treme+=f,onda:(p,s,f)=>O.onda(p.clone(),s,f),tela});
 await preparaRoupas({he:O.fant,cena,cam,H,teste:1,tela,comeca:O.comeca,troca,prontos:{2:HIST.davi},ev:k=>{if(/relogio|passa|tique/.test(k)){som.toque();return}O.onda(H.p.clone().setY(H.p.y+1),k==='chega'?3:2.2,.35);if(k==='sai'){som.salto(.55);som.vento(.8)}else if(k==='volta')som.vento(1);else{som.pouso(.4);CAM.treme+=.03}}});
 // desenha todos uma vez, para nada engasgar na troca
 const L=RO.L.map(b=>b.raiz.visible);for(const b of RO.L)b.raiz.visible=true;await re.compileAsync(cena,cam).catch(()=>0);O.quadro?.();RO.L.forEach((b,i)=>b.raiz.visible=L[i]);O.semRef(cena.children.slice(n0).filter(m=>m.isMesh||m.isInstancedMesh));HR.pronto=1})().catch(e=>{pr=null;throw e})}
// entrou no passeio: volta com a roupa que estava usando. Missão escolhida no menu é sempre com o Nebulon
export async function entraLivre(){HR.livre=1;const g=guardada(),mi=DLC.pedida;if(g<3||mi)comecaLivre();if(O&&!HR.pronto&&SOC.n<2){try{await O.carrega()}catch(e){console.warn(e);if(g>2)comecaLivre();return}if(!HR.livre)return}if(HR.pronto&&g&&!(mi&&g>2))veste(g,1)}
// história e menu: sempre o Nebulon de traje
export function saiLivre(){HR.livre=HR.volta=0;if(!HR.pronto)return;fecha();RO.sai=null;RO.fora=0;RO.desl.set(0,0,0);if(RO.i){const g=RO.i;veste(0,1);try{localStorage['nebulon-roupa']=g}catch{}}}
// ---- ganchos do quadro do jogo
export function antesHerois(dt0){if(!HR.pronto)return;passoRoupa(dt0);if(TI.on)E.golpe=0;if(HR.volta>0&&(HR.volta-=dt0)<=0&&HR.livre&&!HIST.on&&RO.i<3)comecaLivre()}
export function corpoHerois(he,dt){if(!HR.pronto)return;if(AC.on)poseAcro(he,dt);else if(TI.on)poseTita(he,dt);if(RO.sai&&he===RO.L[RO.i]){he.raiz.position.add(RO.desl);he.raiz.visible=!RO.fora;he.raiz.updateMatrixWorld(true)}}
export function fimHerois(he,dt,cam){if(!HR.pronto)return;he.glb?.();if(!LUG.n)quadroTita(dt,cam,he);passoFumo(dt,cam,H.p)}
export {antesPose,cameraAcro,suja,abre as abreRoupas};
