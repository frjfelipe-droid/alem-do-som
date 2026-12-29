// contato entre pessoas: abraço, mãos no lugar certo, cabeça no ombro e o caderno do Davi
import {T} from './base.js';
import {H} from './heroi.js';
import {maosEm} from './molejo.js';
const tempoS=()=>performance.now()*.001;
// abraço: quem é alto passa os braços pelos ombros, quem é baixo pela cintura
export const envolve=(o,q,alto)=>{q.raiz.updateMatrixWorld(true);const s=Math.sin(tempoS()*1.3+(o.ft||0))*.008;o.mais(alto?{1:[.05,0,0],3:[.06,0,.05],4:[.10,.18,.14]}:{1:[.04,0,0],3:[.08,0,-.05],4:[.14,-.18,-.14]});maosEm(o,alto?[[6,2,[.035,.215+s,.120],[1,.25,-.1],[-.90,-.42,.12],[0,0,-1]],[10,2,[.075,.140+s,.125],[1,-.05,-.1],[-.98,.16,.08],[0,0,-1]]]:[[6,1,[.060,.115+s,.125],[1,-.45,-.1],[-1,.18,.08],[0,0,-1]],[10,1,[.050,.200+s,.125],[1,-.35,-.1],[-.97,.26,.08],[0,0,-1]]],1,q)};
export const abraca=(o,q,alto=1)=>{o.mov=o=>envolve(o,q,alto)};
export const abracaH=q=>{H.pose={A:{parado:1},tr:7};H.livre=()=>{H.v.set(0,0,0)};H.mov=o=>envolve(o,q,0)};
// encosta a cabeça no ombro de quem está ao lado (lado 1: a pessoa está à direita de quem encosta)
export const encosta=(o,lado=1)=>{let k=0;o.mov=(o,dt)=>{k=Math.min(1,k+dt*.55);const e=k*k*(3-2*k)*lado;o.mais({1:[0,0,.13*e],2:[0,0,.13*e],3:[.05,0,.20*e],4:[.06,-.12*e,.26*e]})}};
// o caderno: capa azul gasta com uma estrela torta, desenhada à mão
let CAD=null;export function caderno(cena){if(CAD)return CAD;const k=document.createElement('canvas');k.width=256;k.height=360;const x=k.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#274d86';x.fillRect(0,0,256,360);for(let i=0;i<5200;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,20,.07)';x.fillRect(r()*256,r()*360,1+r()*3,1+r()*2)}x.fillStyle='rgba(12,18,34,.75)';x.fillRect(0,0,24,360);for(const[a,b,c,d]of[[0,0,256,5],[0,355,256,5],[251,0,5,360]]){x.fillStyle='rgba(225,222,205,.55)';x.fillRect(a,b,c,d)}x.fillStyle='#ece4cd';x.save();x.translate(140,96);x.rotate(-.03);x.fillRect(-78,-30,156,60);x.fillStyle='#2b3345';x.font='italic 30px Georgia,serif';x.textAlign='center';x.fillText('Davi',0,10);x.restore();x.strokeStyle='#f2c14a';x.lineWidth=7;x.lineCap=x.lineJoin='round';for(let v=0;v<3;v++){x.beginPath();for(let i=0;i<=5;i++){const a=i*2.513-1.571;x.lineTo(142+Math.cos(a)*56+r()*9,238+Math.sin(a)*56+r()*9)}x.stroke()}const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const c=new T.MeshStandardMaterial({map:t,roughness:.72}),p=new T.MeshStandardMaterial({color:0xd9d2bd,roughness:.95});CAD=new T.Mesh(new T.BoxGeometry(.165,.232,.020),[p,c,p,p,c,c]);CAD.castShadow=true;CAD.visible=false;cena.add(CAD);return CAD}
// segura o caderno contra o peito com os dois braços
const v=new T.Vector3(),f=new T.Vector3();export const seguraCaderno=(o,cena)=>{const c=caderno(cena);c.visible=true;o.mov=o=>{maosEm(o,[[10,2,[-.035,.015,.205],[.75,-1,.0],[-1,.14,-.06],[0,-.1,-1]],[6,2,[.035,-.055,.200],[.8,-1,.0],[-.90,.50,.02],[0,-.1,-1]]]);const b=o.B[2];b.updateMatrixWorld(true);b.getWorldQuaternion(c.quaternion);v.set(.01,.045,.158).applyMatrix4(b.matrixWorld);c.position.copy(v);c.rotateX(-.10);c.rotateZ(.10)}};
export const largaCaderno=o=>{if(CAD)CAD.visible=false;if(o)o.mov=null};
