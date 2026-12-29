// o que vive na rua: carros, árvores que se curvam com o vento dele, postes, semáforos e gente
import {T,U,LUG,cl,mix,suav} from '../../src/base.js';
import {H} from '../../src/heroi.js';
import {ve,vale,manda,copaLonge} from '../../src/ver.js';
import {prepara,pecas,CARROS,PERTO_,PED,povo,VENTO_,CORC,CTX} from '../../src/vida.js';
import {PX,PZ,RUZ,AVE,COL,Z0,LX,PRACA,hash,noRio} from './planta.js';
import {Mal,matP,CAM} from './predios.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),m4=new T.Matrix4(),q=new T.Quaternion(),p=V(),s1=V(1,1,1),s=V(),Y=V(0,1,0),e=new T.Euler();
const ARV=[],PEC={},PAUS=[];let niv,LOTE={},sem;export const RU={sombra:null};
const lista=(k,x,y,z,r,es=1)=>(PEC[k]||=[]).push([x,y,z,r,es]);
function planeja(){// árvores: parques dos dois lados, praça e calçadas das avenidas
 let n=0;const a=(x,z,es,y=.14)=>{ARV.push([x,y,z,hash(n,3)*6.28,es*(.88+hash(n,5)*.3),n++]);PAUS.push([x,z,.12])};
 for(let z=4;z<PZ;z+=9){a(14+hash(z,1)*5,z+hash(z,2)*4,6.6+hash(z,4)*2);if(hash(z,3)<.75)a(25+hash(z,6)*4,z+4+hash(z,7)*3,6+hash(z,8)*2);a(303+hash(z,9)*4,z+3,6.6+hash(z,11)*1.6);if(hash(z,12)<.7)a(313+hash(z,13)*3,z+7,6+hash(z,14)*2)}
 {const X=COL[1],Z=2*RUZ+18;for(const[x,z]of[[7,8],[18,7],[8,20],[19,24],[37,9],[50,8],[38,22],[49,26],[8,43],[19,42],[7,57],[20,58],[38,43],[51,44],[39,57],[50,59]])a(X+x,Z+z,7.4,.22)}
 for(const c of AVE)for(let r=0;r<5;r++)for(let k=0;k<4;k++)for(const l of[-1,1]){const z=r*RUZ+25+k*17+(l>0?6:0),x=c+l*8.6;if(x<36||x>294||hash(x|0,z,2)<.30)continue;a(x,z,5.0)}
 for(const c of AVE)for(let r=0;r<5;r++)for(const l of[-1,1]){for(let k=0;k<3;k++){const z=r*RUZ+19+k*24+(l>0?10:0);lista('poste',c+l*7.65,.16,z,l>0?-Math.PI/2:Math.PI/2);PAUS.push([c+l*7.65,z,0])}
  const z=r*RUZ;lista('sem',c+l*7.9,.16,z+9+l*6.2,l>0?Math.PI:0);PAUS.push([c+l*7.9,z+9+l*6.2,.02]);const f=hash(c,r,l+3);if(f<.6)lista('hidrante',c+l*7.8,.16,z+33,0);if(f>.3)lista('lixeira',c+l*8,.16,z+16.5,l*Math.PI/2);if(f>.45)lista('caixa',c+l*8.2,.16,z+58,l*Math.PI/2)}
 for(let z=8;z<PZ;z+=14)for(const[x,r]of[[9,-Math.PI/2],[321,Math.PI/2]])lista('banco',x,.16,z,r);
 {const X=COL[1],Z=2*RUZ+18;for(const[x,z,r]of[[26,16,Math.PI/2],[26,50,Math.PI/2],[31,16,-Math.PI/2],[31,50,-Math.PI/2],[12,31,0],[44,31,0]])lista('banco',X+x,.18,Z+z,r)}
 for(const c of COL)for(let r=0;r<5;r++)for(let k=0;k<4;k++){if(hash(c,r,k)<.5)continue;lista(hash(c,r,k+7)<.5?'mesa':'floreira',c-1.8,.16,r*RUZ+Z0+6+k*13,0)}}
// semáforo amarelo no braço
function semaforo(){const m=new Mal(),v=[.075,.10,.085],a=[.62,.37,.02],k=CAM.metal;m.cil(0,0,.5,0,.17,k,v,12,.11);m.cil(0,.5,6.2,0,.085,k,v,10,.065);m.vg([0,5.9,0],[0,6.35,5.4],.045,k,v);m.vg([0,5.0,0],[0,6.05,2.2],.025,k,v);for(const z of[3.2,5.2]){const y=5.05+z*.083;m.cx(-.17,.17,y,y+1.02,z-.16,z+.16,k,a,2,1);for(let i=0;i<3;i++){const c=[[.02,.28,.08],[.16,.10,.01],[1,.05,.03]][i];for(const d of[-1,1]){m.cx(d>0?.17:-.32,d>0?.32:-.17,y+.26+i*.32,y+.285+i*.32,z-.12,z+.12,k,a,2,1);m.cx(d>0?.165:-.185,d>0?.185:-.165,y+.06+i*.32,y+.24+i*.32,z-.09,z+.09,k,c,2,0)}}}m.cx(-.13,.13,2.2,3.0,-.16,-.08,k,a,2,1);const g=m.geo();return g}
const mk=(g,m,n,sb=true)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.castShadow=sb;o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o};
export async function montaRua(cena){planeja();const lixo=new T.Group();await prepara(lixo);const O=pecas(),G=new T.Group();cena.add(G);
 for(const c of CARROS())for(const o of[c.p,c.l,c.f])G.add(o);
 const g=O.arvoreI.geometry,ma=O.arvoreI.material;niv=[mk(g,ma,40),mk(O.arvoreL,ma,150),mk(copaLonge(g,.15,2.5),ma,900,false)];for(const o of niv){o.setColorAt(0,new T.Color(1,1,1));o.instanceColor.setUsage(T.DynamicDrawUsage);G.add(o)}
 for(const k in PEC){if(k==='sem')continue;const o=O[k+'I']?.geometry||O[k];LOTE[k]=mk(o,O.hidranteI.material,160);G.add(LOTE[k])}LOTE.sem=mk(semaforo(),matP,80);G.add(LOTE.sem);
 // copas para a sombra de longe
 const sg=new T.IcosahedronGeometry(1,1),MA=7,c=new T.InstancedMesh(sg,new T.MeshBasicMaterial(),ARV.length*MA);ARV.forEach(([x,y,z,r,es],i)=>{for(let k=0;k<MA;k++){const a=r+k*2.4,d=es*(k?.24:0)*(.7+.5*Math.sin(k*5.1+i)**2),t=es*(k?.13:.17)*(1+.35*Math.sin(k*3.7+i*1.9));c.setMatrixAt(i*MA+k,m4.compose(p.set(x+Math.sin(a)*d,y+es*(.60+.16*Math.sin(k*2.1+i)),z+Math.cos(a)*d),q.identity(),s.set(t,t*.85,t)))}});RU.sombra=c}
// ---- desenha só o que aparece, em três detalhes
const cor=n=>{const g=.50+hash(n,8)*.26,a=hash(n,9);return a<.08?[1.25*g,.95*g,.5*g]:a<.3?[1.05*g,.90*g,.72*g]:[.92*g,.80*g,.80*g]};
export function andaRua(dt,cam,t){const C=cam.position,ia=Math.round((C.x-165)/PX),ib=Math.round((C.z-PZ/2)/PZ),N=[0,0,0];
 VENTO_.value=mix(VENTO_.value,suav(16,60,H.v.length())*(H.est==='chao'?.5:1),1-Math.exp(-6*dt));PERTO_.pau.length=0;
 for(let a=ia-1;a<=ia+1;a++)for(let b=ib-2;b<=ib+2;b++){const ox=a*PX,oz=b*PZ;if(Math.max(0,Math.abs(C.x-ox-165)-165)>620||Math.max(0,Math.abs(C.z-oz-PZ/2)-PZ/2)>620)continue;
  for(const w of PAUS){const x=w[0]+ox,z=w[1]+oz;if(Math.abs(x-H.p.x)<26&&Math.abs(z-H.p.z)<26)PERTO_.pau.push([x,z,w[2]])}
  for(const o of ARV){const x=o[0]+ox,z=o[2]+oz,d=Math.hypot(x-C.x,C.y*.8,z-C.z);if(d>640)continue;const i=d<30?0:d<120?1:2;if(!vale(x,o[1]+o[4]*.5,z,o[4]*.62,o[4],d<60))continue;const I=niv[i];let n=N[i];if(n>=I.instanceMatrix.count)continue;q.setFromAxisAngle(Y,o[3]);I.setMatrixAt(n,m4.compose(p.set(x,o[1],z),q,s.setScalar(o[4])));I.instanceColor.array.set(cor(o[5]),n*3);N[i]++}
  for(const k in LOTE){const I=LOTE[k],L=k==='poste'||k==='sem'?230:90;if(a===ia-1&&b===ib-2)I.n_=0;I.n_??=0;for(const o of PEC[k]){const x=o[0]+ox,z=o[2]+oz,d=Math.hypot(x-C.x,C.y,z-C.z);if(d>L||I.n_>=160||!vale(x,o[1]+2,z,3.4,3,d<30)||I.n_>=I.instanceMatrix.count)continue;q.setFromAxisAngle(Y,o[3]);I.setMatrixAt(I.n_++,m4.compose(p.set(x,o[1],z),q,s1))}}}
 niv.forEach((I,i)=>{manda(I,N[i]);I.instanceColor.needsUpdate=true});for(const k in LOTE){manda(LOTE[k],LOTE[k].n_);LOTE[k].n_=0}carros(cam,t,ia,ib)}
function carros(cam,t,ia,ib){const L=CARROS(),C=cam.position,hv=H.v.length();PERTO_.car.length=0;for(const c of L)c.p.count=c.l.count=c.f.count=0;
 const um=(x,z,r,sm,par)=>{const d=Math.hypot(x-C.x,C.y,z-C.z);if(d>330)return;const dh=Math.hypot(x-H.p.x,z-H.p.z);if(dh<9)PERTO_.car.push([x,z,Math.abs(Math.sin(r))>.5?1:0]);if(!vale(x,.8,z,2.8,1.6,d<40))return;
  // balança com o vento de quem passa raspando
  const bl=hv>18?Math.exp(-(dh*dh+Math.max(0,H.p.y-1)**2)/42)*suav(18,60,hv):0,k=(BAL.get(sm)||0),kk=Math.max(k*.965,bl);if(kk>.004)BAL.set(sm,kk);else if(k)BAL.delete(sm);const taxi=hash(sm,9)<.20,C_=L[taxi?0:hash(sm,6)<.42?0:hash(sm,6)<.76?1:2],cr=taxi?CTX:CORC[Math.floor(hash(sm,4)*CORC.length)],o=d<24&&C_.p.count<24?C_.p:d<75?C_.l:C_.f;if(o.count>=(o===C_.p?24:150))return;q.setFromEuler(e.set(Math.sin(t*13+sm)*kk*.03,r,Math.sin(t*17+sm)*kk*.10));p.set(x,Math.abs(Math.sin(t*15+sm))*kk*.10,z);const i=o.count++;o.setMatrixAt(i,m4.compose(p,q,s1));o.geometry.attributes.iC.setXYZ(i,...cr);o.geometry.attributes.iL.setXYZ(i,0,taxi?1:0,hash(sm,12))};
 for(let a=ia-1;a<=ia+1;a++){const ox=a*PX;AVE.forEach((c,j)=>{if(Math.abs(c+ox-C.x)>330)return;
  for(const l of[-1,1]){// faixas em movimento (cada avenida tem um sentido) e estacionados
   const di=j%2?1:-1,vel=9.5,x=c+ox+l*2.4,base=di*t*vel+l*7,k0=Math.floor((C.z-330-base)/21),k1=Math.ceil((C.z+330-base)/21);for(let k=k0;k<=k1;k++){const sm=k*2+(l>0?1:0)+j*977+a*5011;if(hash(sm,1)>.46)continue;um(x,base+k*21+(hash(sm,2)-.5)*8,di>0?0:Math.PI,sm,0)}
   const r0=Math.floor((C.z-330)/RUZ),r1=Math.ceil((C.z+330)/RUZ);for(let r=r0;r<=r1;r++)for(let k=0;k<10;k++){const w=((r%5)+5)%5,sm=20000+w*311+k*7+j*53+(l>0?5000:0);if(hash(sm,1)<.66)um(c+ox+l*5.85,r*RUZ+20+k*6.1,di>0?0:Math.PI,sm,1)}}});
  // ruas: estacionados
  const r0=Math.floor((C.z-200)/RUZ),r1=Math.ceil((C.z+200)/RUZ);for(let r=r0;r<=r1;r++){const w=((r%5)+5)%5;for(const c of COL)for(let k=0;k<8;k++){const sm=40000+w*131+k*5+c;if(hash(sm,1)<.6)um(c+ox+7+k*6.2,r*RUZ+9+3.75,Math.PI/2,sm,1)}}}
 for(const c of L)for(const o of[c.p,c.l,c.f]){const n=o.count;manda(o,n);if(n)for(const a of[o.geometry.attributes.iC,o.geometry.attributes.iL]){a.clearUpdateRanges();a.addUpdateRange(0,n*3);a.needsUpdate=true}}}
const BAL=new Map();
// ---- gente nas calçadas: anda, olha para cima e se abaixa quando ele passa
export async function montaGente(cena,n){await povo(cena,['caio','est1','rui','livia','est2','marlene','tiao','est3'],n)}
export function andaGente(dt,cam){for(const o of PED){const r=o.raiz.position;let d=Math.hypot(r.x-H.p.x,r.z-H.p.z);if(!o.vivo||d>70){o.vivo=0;o.raiz.visible=false;if(H.p.y>60||noRio(H.p.x))continue;const X=H.p.x-PX*Math.floor(H.p.x/PX),c=AVE.reduce((a,b)=>Math.abs(b-X)<Math.abs(a-X)?b:a),l=Math.random()<.5?-1:1;r.set(H.p.x-X+c+l*(9.6+Math.random()*.9),.16,H.p.z+(Math.random()<.5?-1:1)*(o.novo?22+Math.random()*30:4+Math.random()*48));o.novo=1;o.vivo=1;o.dir=Math.random()<.5?1:-1;o.rumo=o.dir>0?0:Math.PI;o.corte?.();d=Math.hypot(r.x-H.p.x,r.z-H.p.z)}
  const V_=H.v.length(),alt=H.p.y-r.y;if(V_>20&&d<13&&alt<11)o.med=1.7;o.med=Math.max(0,o.med-dt);const olha=o.med<=0&&d<30&&alt>2.5;const ab=o.med>.35;o.va=mix(o.va||0,ab||olha?0:o.vel,1-Math.exp(-5*dt));const zr=((r.z%RUZ)+RUZ)%RUZ;r.z+=o.dir*o.va*dt;r.y=mix(r.y,Math.abs(zr-9)<5?.0:.16,1-Math.exp(-12*dt));const ah=Math.atan2(H.p.x-r.x,H.p.z-r.z),al=ab||olha?ah:o.dir>0?0:Math.PI;let dd=al-o.rumo;dd-=6.2832*Math.round(dd/6.2832);o.rumo+=dd*(1-Math.exp(-4*dt));o.raiz.rotation.y=o.rumo;
  const vis=d<66&&vale(r.x,1,r.z,1.3,1.8,d<30);o.raiz.visible=vis;if(!vis)continue;const lg=Math.hypot(r.x-cam.position.x,r.z-cam.position.z)>18;if(o.lg!==lg){o.lg=lg;for(const m of o.alta)m.visible=!lg;for(const m of o.baixa_)m.visible=lg}
  const A={},k=Math.min(1,o.va/o.vel);A[o.passo]=k;A.parado=1-k;if(ab){A.agacha=.5;A.parado=.5;A[o.passo]=0}const ty=olha?cl(Math.atan2(alt,Math.max(1,d)),0,1):0;o.ox=mix(o.ox,0,.1);o.oy=mix(o.oy||0,-ty*.85,1-Math.exp(-5*dt));o.R=ab?{medo:1,fecha:.6}:olha?{sobe:1,boca:.42}:{};o.anima(dt,A,o.va/1.41,ab?14:7);if(ab)o.mais({6:[-.75,0,.35],10:[-.75,0,-.35],7:[-1.25,0,0],11:[-1.25,0,0]});if(!lg)o.rosto(dt)}}
