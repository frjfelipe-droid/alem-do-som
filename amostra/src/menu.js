// menu inicial: faixa escura à esquerda e o herói de costas na beira de um telhado, com a cidade na neblina
import {cheio} from './socorro.js';
import * as T from 'three';
import {H,E,CAM} from './heroi.js';
import {U} from './base.js';
import {HIST,NCF,NC1,NC2,NC3,NC4,salvo,poeH,comeca} from './historia.js';
import {som} from './som.js';
import {rasga} from './faixa.js';
const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),cb=document.body.classList;
export const MENU={on:0,pausa:0};
// ---- ajustes, guardados no aparelho
const CA='fantasma-ajustes';export const AJ={mus:4,efe:4,cam:3,leve:0};try{Object.assign(AJ,JSON.parse(localStorage.getItem(CA)||'{}'))}catch{}
export const sens=()=>[0,.5,.75,1,1.35,1.75][AJ.cam]||1;
let O,neve,te=0,confirma=0;
const aplica=()=>{som.volume(AJ.mus/4,AJ.efe/4);O.leve(AJ.leve)};
const pinta=()=>{for(const l of document.querySelectorAll('[data-aj]')){const k=l.dataset.aj;l.querySelector('i').innerHTML=[1,2,3,4,5].map(n=>`<b class="${n<=AJ[k]?'c':''}"></b>`).join('');l.querySelector('i').setAttribute('aria-label',AJ[k]+' de 5')}$('qual').textContent=AJ.leve?'Leve':'Automática';$('img_').textContent='Imagem agora: '+O.imagem()+(()=>{try{const e=localStorage.getItem('nebulon-erro');return e?' · Último erro: '+e:''}catch{return''}})()};
const muda=()=>{aplica();pinta();try{localStorage.setItem(CA,JSON.stringify(AJ))}catch{}};
// ---- cena de fundo
function fazNeve(){const n=420,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random();p[i*3+1]=Math.random();p[i*3+2]=Math.random();s[i]=Math.random()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:new T.Vector3()},r:U.uRes},vertexShader:`attribute float s;uniform float t;uniform vec3 o;uniform vec2 r;varying float a;void main(){vec3 B=vec3(26.,16.,26.),q=position*B;q.y-=t*(.55+.5*s);q.x+=t*(.30+.25*s)+sin(t*.7+s*40.)*.35;q.z+=sin(t*.5+s*70.)*.3;q=mod(q-o,B)-B*.5+o;vec4 v=viewMatrix*vec4(q,1.);float d=max(-v.z,.01);gl_PointSize=min(r.y*.045,r.y*(.012+.060*s*s*s)*1.6/d+1.2);a=smoothstep(.7,1.6,d)*(1.-smoothstep(8.,13.,d))*(.35+.6*s);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.62,.68,.76),a*(1.-smoothstep(.1,1.,d)));}`});
 neve=new T.Points(g,m);neve.frustumCulled=false;neve.visible=false;return neve}
const a1=new T.Vector3(),a2=new T.Vector3();
function camera(cam,dt,tela){te+=dt;const f=H.rumo,sx=Math.sin(f),sz=Math.cos(f),dx=sz,dz=-sx,pe=tela<1,d=pe?6.4:5.0,b=Math.sin(te*.13)*.35,l=.35+b;// atrás dele, com um balanço lento
 cam.position.set(H.p.x-sx*d+dx*l,H.p.y+1.55+Math.sin(te*.17)*.08,H.p.z-sz*d+dz*l);a1.set(H.p.x+sx*30+dx*l*.4,H.p.y+(pe?2.6:1.9),H.p.z+sz*30+dz*l*.4);cam.up.set(0,1,0);cam.lookAt(a1);
 cam.fov=pe?52:40;cam.updateProjectionMatrix();// o herói fica à direita da faixa
 const m=cam.projectionMatrix.elements;m[8]-=pe?.36:.34;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 H.neb=O.neb;neve.material.uniforms.t.value+=dt;neve.material.uniforms.o.value.copy(cam.position)}
export const cenaMenu=()=>{const b=HIST.P.ini;MENU.on=1;neve.visible=true;poeH(b.x,b.h+.62,b.z,b.r);H.est='livre';H.pose={A:{parado:1},tr:5};H.cam=camera;som.clima(.2)};
export function saiCena(livre){document.activeElement?.blur?.();MENU.on=0;neve.visible=false;H.cam=H.pose=null;H.neb=0;if(H.est==='livre')H.est='chao';if(livre){poeH(30,.16,8,Math.PI/2);som.clima(0)}}
export const antesMenu=()=>{if(MENU.on)E.x=E.y=E.pula=E.voa=E.desce=E.golpe=0};
// ---- telas
export const cap=f=>f>=NC4?'6: O Último Voo':f>=NC3?'5: Meio-Dia':f>=NC2?'4: O Vale Calado':f>=NC1?'3: A Primeira Noite':f>=NCF?'2: A Fazenda':'1: O Evento';
const tela=n=>{confirma=0;for(const t of document.querySelectorAll('#fx nav'))t.hidden=t.id!==n;lista()};
export function lista(){const s=salvo()>0,p=MENU.pausa;$('volta').hidden=!p;$('sai').hidden=!p;$('seg').hidden=!(p&&HIST.segue);$('rec').hidden=!(p&&HIST.on&&!HIST.extra);$('con').hidden=p||!s;$('con').querySelector('small').textContent='Capítulo '+cap(salvo());$('vai').hidden=!!p;$('pas').hidden=$('dlc').hidden=!!p;O?.listaDLC();$('vai').textContent=confirma?'Apagar e recomeçar?':s?'Novo jogo':'Jogar';$('vai').classList.toggle('av',!!confirma)}
export const abreMenu=()=>{tela('men_');$('ini').classList.remove('fora')};
export function pausa(v){MENU.pausa=v?1:0;cb.toggle('pausa',!!v);som.pausa(v);if(v){document.exitPointerLock?.();abreMenu()}else{document.activeElement?.blur?.();$('ini').classList.add('fora')}}
export function montaMenu(o){O=o;o.cena.add(fazNeve());o.semRef.push(neve);$('vai').addEventListener('click',e=>{if(salvo()>0&&!confirma&&!window.ROBO){confirma=1;lista();return}confirma=0;o.entra(0)});
 $('con').onclick=()=>o.entra(salvo());$('pas').onclick=()=>tela('t_pas');$('pnoi').onclick=()=>o.entra(-1);$('pdia').onclick=()=>o.dia();$('volta').onclick=()=>pausa(0);$('seg').onclick=()=>{pausa(0);HIST.segue?.()};$('rec').onclick=()=>{pausa(0);comeca(Math.ceil(HIST.fase-1e-6))};$('sai').onclick=()=>{pausa(0);o.sai()};$('aju').onclick=()=>{pinta();tela('t_aju')};$('sob').onclick=()=>tela('t_sob');$('dlc').onclick=()=>tela('t_dlc');for(const b of document.querySelectorAll('.vol'))b.onclick=()=>tela('men_');
 for(const l of document.querySelectorAll('[data-aj]'))l.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const k=l.dataset.aj;AJ[k]=cl(AJ[k]+(i?1:-1),k==='cam'?1:0,5);muda()});$('qual').onclick=()=>{AJ.leve=AJ.leve?0:1;if(!AJ.leve)cheio();muda()};
 addEventListener('keydown',e=>{if($('ini').classList.contains('fora')){if(e.code==='KeyP'&&!e.repeat&&cb.contains('jogo'))pausa(1);return}if(!cb.contains('pronto'))return;const L=[...document.querySelectorAll('#fx nav:not([hidden]) button:not([hidden])')],i=L.indexOf(document.activeElement);
  if(e.code==='ArrowDown'||e.code==='ArrowUp'){L[(i+(e.code==='ArrowDown'?1:i<0?0:-1)+L.length)%L.length].focus();e.preventDefault()}else if(e.code==='Escape'){if($('men_').hidden)tela('men_');else if(MENU.pausa)pausa(0)}});
 rasga();
 aplica();pinta();tela('men_')}
