// debaixo d'água: nado de verdade (braçada, recolhe, pernada de sapo; parado, pedala e rema) e aparelho de respirar
import {T,U,mix,suav,cl} from './base.js';
import {maosEm} from './molejo.js';
const PI2=Math.PI*2,fa=(a,b,x)=>suav(a,b,x);
// v: 0 parado na água, 1 nadando para a frente
export function nada(o,dt,v){const k=o.nd_=mix(o.nd_||0,cl(v,0,1),1-Math.exp(-4*dt));o.nf=(o.nf||Math.random())+dt*mix(.55,.72,k);const f=o.nf%1,t=o.nf*PI2,I=(a,b,c)=>{// 0 a .38 puxa; .38 a .68 recolhe; .68 a 1 estica e desliza
  if(f<.38)return mix(a,b,fa(0,.38,f));if(f<.68)return mix(b,c,fa(.38,.68,f));return mix(c,a,fa(.68,1,f))};
 const s=Math.sin(t),c=Math.cos(t),P=(a,b)=>mix(a,b,k),per=I(0,.15,1),L=q=>({x:P(-.55-.30*Math.sin(t+q),-.95*per),z:P(.16,.10+.42*per),j:P(.95+.50*Math.sin(t+q+1.3),1.75*per+.06)}),A=L(0),B=L(Math.PI);
 o.mais({1:[P(.05,.10*per),0,.05*s*(1-k)],2:[P(.06,-.10+.16*per),.08*s*(1-k),0],3:[P(-.02,-.22),0,0],4:[P(-.04,-.30-.16*per),0,0],13:[A.x,0,A.z],14:[A.j,0,0],15:[P(.5,.75-.5*per),0,0],17:[B.x,0,-B.z],18:[B.j,0,0],19:[P(.5,.75-.5*per),0,0]});
 const w=[mix(.34+.10*c,I(.04,.40,.05),k),mix(-.08+.05*s,I(.66,.06,.04),k),mix(.30,I(.05,.16,.26),k)],de=[mix(.25,I(-.05,.55,-.15),k),mix(.10,I(1,-.35,.85),k),mix(.95,I(.05,.45,.45),k)],pa=[mix(.10*c,I(.5,.15,-.3),k),mix(-1,I(-.2,-1,-.2),k),mix(.05,I(-.8,-.1,-.8),k)];
 maosEm(o,[[10,2,w,[1,-.35,-.25],de,pa],[6,2,w,[1,-.35,-.25],de,pa]],1)}
// máscara de metal com dois filtros, mangueiras e cilindro nas costas
let M1,M2,G1,G2,G3,G4;export function respira_(o,liga){if(!o.resp_){if(!liga)return;if(!M1){M1=new T.MeshStandardMaterial({color:0x1c2023,metalness:.85,roughness:.42});M2=new T.MeshStandardMaterial({color:0x0b0c0d,metalness:0,roughness:.62});
   G1=new T.SphereGeometry(.052,28,18,0,Math.PI*2,0,Math.PI*.5).rotateX(Math.PI/2).scale(.92,.86,1.05);G2=new T.CylinderGeometry(.021,.024,.030,20).rotateX(Math.PI/2);G3=new T.CapsuleGeometry(.052,.24,8,20);G4=new T.CylinderGeometry(.012,.016,.05,14)}
  const h=new T.Group(),J=o.J;h.position.set(0,J[21].y-J[4].y-.072,J[21].z-J[4].z+.004);const a=new T.Mesh(G1,M1);h.add(a);for(const s of[-1,1]){const f=new T.Mesh(G2,M2);f.position.set(s*.036,-.018,.040);f.rotation.y=s*.55;h.add(f);const co=new T.CatmullRomCurve3([new T.Vector3(s*.045,-.022,.030),new T.Vector3(s*.095,-.085,-.015),new T.Vector3(s*.085,-.13,-.11),new T.Vector3(s*.03,-.15,-.185)]);h.add(new T.Mesh(new T.TubeGeometry(co,18,.0085,8),M2))}o.B[4].add(h);
  const t=new T.Group(),z=o.costa_||-.135;for(const s of[-1,1]){const c=new T.Mesh(G3,M1);c.position.set(s*.058,-.02,z);t.add(c);const q=new T.Mesh(G4,M2);q.position.set(s*.058,.165,z);t.add(q)}o.B[2].add(t);for(const g of[h,t])g.traverse(m=>{m.castShadow=!!m.isMesh});o.resp_=[h,t]}
 for(const g of o.resp_)g.visible=!!liga}
