// menu inicial (pedido do dono): ele no espaço, de capa, em câmera lenta. A câmera começa no peito, dá a volta e fica atrás dele, longe,
// contra o sol, com a Terra do outro lado. Aí o nome aparece no meio e as opções embaixo. Tocar na tela apressa. Na pausa do jogo a faixa antiga continua
import {cheio} from './socorro.js';
import * as T from 'three';
import {H,E,CAM} from './heroi.js';
import {CM,matCeuMenu} from './ceu_menu.js';
import {maosEm} from './molejo.js';
import {capaMenu,passoCapaMenu,tiraCapaMenu} from './capa_menu.js';
import {HIST,NCF,NC1,NC2,NC3,NC4,salvo,poeH,comeca} from './historia.js';
import {som} from './som.js';
import {rasga} from './faixa.js';
const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),cb=document.body.classList;
export const MENU={on:0,pausa:0};
// ---- ajustes, guardados no aparelho
const CA='fantasma-ajustes';export const AJ={mus:4,efe:4,cam:3,leve:0};try{Object.assign(AJ,JSON.parse(localStorage.getItem(CA)||'{}'))}catch{}
export const sens=()=>[0,.5,.75,1,1.35,1.75][AJ.cam]||1;
let O,te=0,confirma=0;
const aplica=()=>{som.volume(AJ.mus/4,AJ.efe/4);O.leve(AJ.leve)};
const pinta=()=>{for(const l of document.querySelectorAll('[data-aj]')){const k=l.dataset.aj;l.querySelector('i').innerHTML=[1,2,3,4,5].map(n=>`<b class="${n<=AJ[k]?'c':''}"></b>`).join('');l.querySelector('i').setAttribute('aria-label',AJ[k]+' de 5')}$('qual').textContent=AJ.leve?'Leve':'Automática';$('img_').textContent='Imagem agora: '+O.imagem()+(()=>{try{const e=localStorage.getItem('nebulon-erro');return e?' · Último erro: '+e:''}catch{return''}})()};
const muda=()=>{aplica();pinta();try{localStorage.setItem(CA,JSON.stringify(AJ))}catch{}};
// ---- cena de fundo
const F=new T.Vector3(),SO_=new T.Vector3(),ALT=500,FIM=12,suv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k;let pres=0,ja=0;
const mostra=()=>cb.remove('intro');
// corpo: peito firme e braços que se abrem devagar, palmas para a frente
const abre=o=>{const k=suv(2.6,8.2,te),r=Math.sin(te*.55),a=mx(.26,1.36,k)+.025*r,L=.555,x=Math.sin(a)*L,y=-Math.cos(a)*L;o.mais({1:[-.02,0,0],2:[-.03,0,0],3:[-.09-.012*r,0,0],4:[mx(.02,-.05,k),mx(-.10,0,k),0],13:[-.10-.02*r,0,0],14:[.20,0,0],15:[.42,0,0],17:[.03,0,0],18:[.10+.02*r,0,0],19:[.50,0,0]});
 maosEm(o,[6,10].map(b=>[b,b,[x,y,mx(.05,-.02,k)],[mx(.25,.05,k),mx(-.2,-.9,k),-1],[mx(.25,1,k),mx(-1,-.10,k),mx(.10,.12,k)],[mx(-1,.0,k),mx(0,.42,k),mx(.15,1,k)]]))};
const palma=k=>O.he().raiz.traverse(m=>{if(m.name==='corpo'&&m.morphTargetInfluences?.length>1)m.morphTargetInfluences[1]=k});
function camera(cam,dt,tela){const v=Math.min(dt,.05);if(te<FIM)te=Math.min(FIM+1e-3,te+v*(pres?3.2:1));else te+=v;const pe=tela<1,r=H.rumo,sx=Math.sin(r),sz=Math.cos(r),rx=-sz,rz=sx,k=suv(2.8,FIM-.9,te),ini=Math.min(te,4);
 // volta: do peito, um pouco de baixo, até as costas, cada vez mais longe
 const an=mx(.80-.05*ini,Math.PI+.05*Math.sin(Math.max(0,te-FIM)*.09),k),di=mx(1.75+.06*ini,pe?12.5:9.4,suv(3.2,FIM,te))+(te>FIM?.35*(1-Math.cos((te-FIM)*.06)):0),c=Math.cos(an),s=Math.sin(an),al=mx(1.16,1.12,k),y0=H.p.y;
 cam.position.set(H.p.x+(sx*c+rx*s)*di,y0+al,H.p.z+(sz*c+rz*s)*di);cam.fov=mx(pe?46:34,pe?46:38,k);const m=Math.tan(cam.fov*Math.PI/360);
 // no fim ele fica no terço de cima, o nome no meio e as opções embaixo
 const q=mx(0,.46*m*di,k);F.set(H.p.x,y0+mx(1.34,1.02,k)-q,H.p.z);cam.up.set(0,1,0);cam.lookAt(F);cam.updateProjectionMatrix();
 if(te>FIM-2.6)mostra();
 // o sol nasce na beirada da Terra, bem atrás dele. A Terra vem inclinada para a beirada ficar na altura do peito
 const lz=mx(.55,1,suv(.2,3.2,te)),so=.012,el=mx(-.012,.030,suv(5,FIM+2,te)),dp=Math.acos(1/1.064)-.012;SO_.set(sx+rx*so,el,sz+rz*so).normalize();CM.uDi.value.copy(SO_);CM.uSo.value=mx(.35,1,suv(2,8,te));CM.uCe.value.set(sx*Math.sin(dp),-Math.cos(dp),sz*Math.sin(dp)).multiplyScalar(1.064);
 O.sol.set(sx+rx*mx(-.55,so,k),mx(.34,.10,k),sz+rz*mx(-.55,so,k)).normalize();O.lua.color.setRGB(1,.84,.66);O.lua.intensity=mx(2.6,3.6,k)*lz;O.hemi.color.setRGB(.35,.55,1);O.hemi.groundColor.setRGB(1,.6,.3);O.hemi.intensity=.05;O.cena.environmentIntensity=mx(.10,.05,k);
 if(H.pose)H.pose.punho=1-suv(3.4,5.6,te);H.v.set(0,0,0);H.p.y=ALT+.05*Math.sin(te*.45);H.neb=0;const he=O.he();he.molho=.12;he.vai=null;abre(he);palma(.9*suv(4.4,7.4,te));passoCapaMenu(he,te*.8+3,SO_)}
export const cenaMenu=()=>{const novo=!ja++&&!window.ROBO&&(!/[?&]teste/.test(location.search)||/[?&]intro/.test(location.search))&&!matchMedia('(prefers-reduced-motion:reduce)').matches;MENU.on=1;pres=0;te=novo?0:FIM-2.6;O.lugar(2,'');O.ceu.material=matCeuMenu;cb.add('esp');cb.toggle('intro',novo);capaMenu();H.chega=null;H.p.set(0,ALT,0);H.v.set(0,0,0);H.rumo=H.rv=.6;H.est='livre';H.pose={A:{altivo:1},tr:5};H.cam=camera;const he=O.he();he.raiz.visible=true;H.mov=()=>{};he.corte?.();som.clima(0)};
export function saiCena(livre){document.activeElement?.blur?.();MENU.on=0;cb.remove('esp','intro');tiraCapaMenu();const he=O.he();he.molho=1;H.mov=null;palma(0);if(O.LUG.n===2)O.lugar(0);const b=HIST.P.ini;H.cam=H.pose=null;H.neb=0;if(H.est==='livre')H.est='chao';poeH(b.x,b.h+.62,b.z,b.r);if(livre){poeH(30,.16,8,Math.PI/2);som.clima(0)}}
export const antesMenu=()=>{if(MENU.on)E.x=E.y=E.pula=E.voa=E.desce=E.golpe=0};
// ---- telas
export const cap=f=>f>=NC4?'6: O Último Voo':f>=NC3?'5: Meio-Dia':f>=NC2?'4: O Vale Calado':f>=NC1?'3: A Primeira Noite':f>=NCF?'2: A Fazenda':'1: O Evento';
const tela=n=>{confirma=0;for(const t of document.querySelectorAll('#fx nav'))t.hidden=t.id!==n;lista()};
export function lista(){const s=salvo()>0,p=MENU.pausa;$('volta').hidden=!p;$('sai').hidden=!p;$('seg').hidden=!(p&&HIST.segue);$('rec').hidden=!(p&&HIST.on&&!HIST.extra);$('con').hidden=p||!s;$('con').querySelector('small').textContent='Capítulo '+cap(salvo());$('vai').hidden=!!p;$('pas').hidden=$('dlc').hidden=!!p;O?.listaDLC();$('vai').textContent=confirma?'Apagar e recomeçar?':s?'Novo jogo':'Jogar';$('vai').classList.toggle('av',!!confirma)}
export const abreMenu=()=>{tela('men_');$('ini').classList.remove('fora')};
export function pausa(v){MENU.pausa=v?1:0;cb.toggle('pausa',!!v);som.pausa(v);if(v){document.exitPointerLock?.();abreMenu()}else{document.activeElement?.blur?.();$('ini').classList.add('fora')}}
export function montaMenu(o){O=o;const ap=()=>{if(cb.contains('intro')){pres=1;mostra()}};addEventListener('pointerdown',ap,true);addEventListener('keydown',ap,true);$('vai').addEventListener('click',e=>{if(salvo()>0&&!confirma&&!window.ROBO){confirma=1;lista();return}confirma=0;o.entra(0)});
 $('con').onclick=()=>o.entra(salvo());$('pas').onclick=()=>tela('t_pas');$('pnoi').onclick=()=>o.entra(-1);$('pdia').onclick=()=>o.dia();$('volta').onclick=()=>pausa(0);$('seg').onclick=()=>{pausa(0);HIST.segue?.()};$('rec').onclick=()=>{pausa(0);comeca(Math.ceil(HIST.fase-1e-6))};$('sai').onclick=()=>{pausa(0);o.sai()};$('aju').onclick=()=>{pinta();tela('t_aju')};$('sob').onclick=()=>tela('t_sob');$('dlc').onclick=()=>tela('t_dlc');for(const b of document.querySelectorAll('.vol'))b.onclick=()=>tela('men_');
 for(const l of document.querySelectorAll('[data-aj]'))l.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const k=l.dataset.aj;AJ[k]=cl(AJ[k]+(i?1:-1),k==='cam'?1:0,5);muda()});$('qual').onclick=()=>{AJ.leve=AJ.leve?0:1;if(!AJ.leve)cheio();muda()};
 addEventListener('keydown',e=>{if($('ini').classList.contains('fora')){if(e.code==='KeyP'&&!e.repeat&&cb.contains('jogo'))pausa(1);return}if(!cb.contains('pronto'))return;const L=[...document.querySelectorAll('#fx nav:not([hidden]) button:not([hidden])')],i=L.indexOf(document.activeElement);
  if(e.code==='ArrowDown'||e.code==='ArrowUp'){L[(i+(e.code==='ArrowDown'?1:i<0?0:-1)+L.length)%L.length].focus();e.preventDefault()}else if(e.code==='Escape'){if($('men_').hidden)tela('men_');else if(MENU.pausa)pausa(0)}});
 rasga();
 aplica();pinta();tela('men_')}
