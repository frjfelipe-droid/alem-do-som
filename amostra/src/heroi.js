// O Fantasma: correr, supersalto, voar, mergulhar, correr na parede, pousar
import {T,cl,mix,suav,volta,U,BX,BZ,RUA,PASSEIO} from './base.js';
import {PRED,PAR,perto} from './cidade.js';
import {PERTO_} from './vida.js';
import {MOV} from './gente.js';
const Y=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4();
export const H={p:new T.Vector3(30,.16,6),v:new T.Vector3(),rumo:0,est:'chao',t:0,g:0,pulos:0,carga:0,sp:0,cor:0,giro:0,mort:0,nor:new T.Vector3(),pouso:0,forca:0,tur:0,rol:0,arf:0,lim:0,ant:{},ev:[],topo:0,quieto:0,borda:null};
export const E={x:0,y:0,pula:0,voa:0,desce:0};
export const CAM={yaw:Math.PI,pit:.16,d:5.2,p:new T.Vector3(),al:new T.Vector3(),fov:62,rol:0,treme:0,solto:9,q:new T.Quaternion(),ini:0};
export function chaoEm(x,z,y=1e9){const dx=Math.abs(volta(x,BX)),dz=Math.abs(volta(z,BZ));let h=dx>RUA-PASSEIO&&dz>RUA-PASSEIO?.16:0,pr=null;for(const[p,ox,oz]of perto(x,z)){const X=x-ox,Z=z-oz;if(X>p.x0-.02&&X<p.x1+.02&&Z>p.z0-.02&&Z<p.z1+.02){const bo=Math.min(X-p.x0,p.x1-X,Z-p.z0,p.z1-Z);let t=p.h+(p.bx?0:bo<.36?PAR:bo<.75?PAR*(.75-bo)/.39:0);if(t<=y+1.0&&t>h){h=t;pr=[p,ox,oz,bo]}}}for(const c of PERTO_.car){const u=c[2]?x-c[0]:z-c[1],w=c[2]?z-c[1]:x-c[0];if(Math.abs(u)<2.1&&Math.abs(w)<.85){const t=Math.abs(u)<1.15?1.36:.94;if(t<=y+.9&&t>h){h=t;pr=null}}}return{h,pr}}
function bate(dt){// corpo contra os prédios
 const r=.42;H.nor.set(0,0,0);for(const[p,ox,oz]of perto(H.p.x,H.p.z)){const X=H.p.x-ox,Z=H.p.z-oz;if(H.p.y>p.h-.55||H.p.y+1.7<(p.y0||0))continue;const e=[X-(p.x0-r),p.x1+r-X,Z-(p.z0-r),p.z1+r-Z];if(e.some(v=>v<=0))continue;let k=0;for(let i=1;i<4;i++)if(e[i]<e[k])k=i;const n=[[-1,0],[1,0],[0,-1],[0,1]][k];H.p.x+=n[0]*e[k];H.p.z+=n[1]*e[k];const d=H.v.x*n[0]+H.v.z*n[1];H.vb=-d;H.nor.set(n[0],0,n[1]);H.alt=p.h;if(d<0){H.v.x-=n[0]*d;H.v.z-=n[1]*d}
  for(const c of p.ci);}
 for(const c of PERTO_.car){const u=c[2]?H.p.x-c[0]:H.p.z-c[1],w=c[2]?H.p.z-c[1]:H.p.x-c[0],eu=2.55-Math.abs(u),ew=1.22-Math.abs(w);if(eu>0&&ew>0&&H.p.y<.55){const k=c[2]?(eu<ew?0:1):(eu<ew?1:0),d=eu<ew?Math.sign(u)*eu:Math.sign(w)*ew;if(k===0)H.p.x+=d;else H.p.z+=d}}
 if(H.p.y<4.6)for(const c of PERTO_.pau){const dx=H.p.x-c[0],dz=H.p.z-c[1],d=Math.hypot(dx,dz),r=.36+c[2];if(d<r&&d>1e-4){H.p.x+=dx/d*(r-d);H.p.z+=dz/d*(r-d)}}
 // caixas dos telhados
 for(const[p,ox,oz]of perto(H.p.x,H.p.z)){const X=H.p.x-ox,Z=H.p.z-oz;if(Math.abs(H.p.y-p.h)<2&&X>p.x0&&X<p.x1&&Z>p.z0&&Z<p.z1)for(const c of p.ci){const dx=X-c[0],dz=Z-c[1],ex=c[2]*.88+r-Math.abs(dx),ez=c[3]*.88+r-Math.abs(dz);if(ex>0&&ez>0){if(ex<ez)H.p.x+=Math.sign(dx)*ex;else H.p.z+=Math.sign(dz)*ez}}}}
const ang=(x,z)=>Math.atan2(x,z),gira=(a,b,t)=>a+volta(b-a,Math.PI*2)*t;
export function passo(dt){const m=Math.min(1,Math.hypot(E.x,E.y)),cy=CAM.yaw,fx=-Math.sin(cy),fz=-Math.cos(cy),dx=fx*E.y-fz*E.x,dz=fz*E.y+fx*E.x;const pu=E.pula&&!H.ant.pula,so=!E.pula&&H.ant.pula,vo=E.voa&&!H.ant.voa;H.ant.pula=E.pula;H.ant.voa=E.voa;H.t+=dt;H.lim=Math.max(0,H.lim-dt);H.forca=Math.max(0,H.forca-dt*1.6);const ev=(k,f)=>H.ev.push([k,f]);
 if(H.est==='senta'){H.v.set(0,0,0);if(m>.3||pu||vo){H.est='chao';H.t=0;H.p.x+=Math.sin(H.rumo)*.55;H.p.z+=Math.cos(H.rumo)*.55}else return}
 const hs=Math.hypot(H.v.x,H.v.z);
 if(H.est==='chao'){if(m>.92)H.cor=Math.min(1,H.cor+dt*.55);else H.cor=Math.max(0,H.cor-dt*2.5);const al=m<.08?0:m<.42?1.5:m<.92?mix(2.6,6,(m-.42)/.5):mix(7,17,H.cor*H.cor);const tr=H.pouso>0&&H.pd>.6?cl(1-H.pouso*1.6,.1,1):1;const ac=al>hs?mix(9,15,H.cor):22;const ns=hs+cl(al*tr-hs,-ac*dt,ac*dt);if(m>.08){const n=gira(H.rumo,ang(dx,dz),1-Math.exp(-(hs>9?5.5:10)*dt));H.tur=mix(H.tur,cl(volta(n-H.rumo,6.2832)/dt,-5,5),1-Math.exp(-8*dt));H.rumo=n}else H.tur*=Math.exp(-8*dt);
  H.v.x=Math.sin(H.rumo)*ns;H.v.z=Math.cos(H.rumo)*ns;H.v.y=0;H.pouso=Math.max(0,H.pouso-dt);
  if(E.pula){H.carga=Math.min(1,H.carga+dt*1.5)}if(so&&H.carga>0){const f=suav(.18,1,H.carga);H.v.y=mix(9.5,38,f);const k=mix(1.05,1.25,f),e=mix(1,9,f);H.v.x=H.v.x*k+Math.sin(H.rumo)*e*m;H.v.z=H.v.z*k+Math.cos(H.rumo)*e*m;H.est='ar';H.t=0;H.pulos=0;H.sub=1;H.carga=0;ev('salto',f)}
  if(vo&&H.est==='chao'){H.est='voo';H.t=0;H.v.y=11;H.sp=Math.max(16,hs);H.carga=0;ev('salto',.6)}}
 else if(H.est==='parede'){const n=H.pn;H.v.x=-n.x*2;H.v.z=-n.z*2;const la=n.z*-dx+n.x*dz;H.wv=mix(H.wv,12+H.cor*4,1-Math.exp(-3*dt));H.v.y=H.wv;H.v.x+=-n.z*la*5;H.v.z+=n.x*la*5;H.lad=la;const con=-(dx*n.x+dz*n.z);if(H.p.y>H.alt-.75){H.v.y=9.5;H.v.x=-n.x*5.5;H.v.z=-n.z*5.5;H.est='ar';H.t=0;H.sub=1;H.pulos=0;H.semp=.6;ev('salto',.2)}else if(pu||vo){H.v.set(n.x*13,13,n.z*13);H.rumo=ang(n.x,n.z);H.est=vo?'voo':'ar';H.t=0;H.sp=20;H.pulos=1;H.mort=1;H.sub=1;H.semp=.5;ev('salto',.5)}else if(m<.15||con<.15){H.est='ar';H.t=0;H.semp=.4;H.v.set(n.x*2.5,2,n.z*2.5)}}
 else if(H.est==='ar'){H.semp=Math.max(0,(H.semp||0)-dt);const mg=E.desce;H.v.y-=(mg?58:H.v.y>0?21:26)*dt;H.v.y=Math.max(H.v.y,mg?-82:-46);const ac=17;H.v.x+=dx*ac*dt;H.v.z+=dz*ac*dt;const s=Math.hypot(H.v.x,H.v.z),mx=Math.max(15,s-6*dt);if(s>mx){H.v.x*=mx/s;H.v.z*=mx/s}if(s>1.5)H.rumo=gira(H.rumo,ang(H.v.x,H.v.z),1-Math.exp(-5*dt));
  if(pu&&H.pulos<2){H.pulos++;H.v.y=Math.max(H.v.y*.25,0)+13;H.v.x+=dx*8;H.v.z+=dz*8;H.mort=1;H.sub=1;H.t=0;ev('impulso',.6)}if(E.voa){H.est='voo';H.t=0;H.sp=Math.max(14,H.v.length()*.96);ev('impulso',cl(H.sp/70,.3,1))}}
 else if(H.est==='voo'){const pi=CAM.pit,c=Math.cos(pi);a.set(-Math.sin(cy)*c,-Math.sin(pi)+.24,-Math.cos(cy)*c).normalize();if(E.desce)a.y-=.9;else{if(H.t<1.1&&H.p.y-(H.piso||0)<14)a.y=Math.max(a.y,.75);const alt=H.p.y-(H.piso||0);if(alt<5&&pi<.6)a.y=Math.max(a.y,(5-alt)*.12)}b.set(fx,0,fz).multiplyScalar(0);if(E.y<-.35){a.set(0,.15,0)}a.x+=-fz*E.x*.55;a.z+=fx*E.x*.55;const par=E.y<-.35;const al=par?3:mix(30,66,suav(.3,3.2,H.t));if(!par)a.normalize();H.sp+=cl(al-H.sp,-14*dt,(H.sp<30?30:16)*dt);if(!par&&a.y<0)H.sp+=-a.y*26*dt;H.sp=Math.min(H.sp,92);b.copy(a).multiplyScalar(par?4:H.sp);H.v.lerp(b,1-Math.exp(-(par?2.4:3.6)*dt));if(par)H.sp=H.v.length();const n=Math.hypot(H.v.x,H.v.z)>2?gira(H.rumo,ang(H.v.x,H.v.z),1-Math.exp(-7*dt)):gira(H.rumo,cy+Math.PI,1-Math.exp(-3*dt));H.tur=mix(H.tur,cl(volta(n-H.rumo,6.2832)/dt,-3,3),1-Math.exp(-5*dt));H.rumo=n;if(!E.voa){H.est='ar';H.t=0;H.pulos=0;H.sub=H.v.y>2?1:0}}
 const y0=H.p.y;H.p.addScaledVector(H.v,dt);if(H.p.y>330){H.p.y=330;H.v.y=Math.min(0,H.v.y)}
 const av=H.v.length();bate(dt);
 if(H.nor.lengthSq()&&H.est!=='parede'&&!(H.semp>0)){const con=-(dx*H.nor.x+dz*H.nor.z),fr=H.est==='voo'?-(a.x*H.nor.x+a.z*H.nor.z):con;const alto=H.alt-H.p.y>1.2;if(alto&&((H.est==='chao'&&con>.5&&H.vb>2.2&&m>.6)||(H.est==='ar'&&con>.35&&m>.3)||(H.est==='voo'&&fr>.55))){H.pn=H.nor.clone();H.wv=cl(Math.max(H.v.y,H.vb*.6),7,24);H.est='parede';H.t=0;H.rumo=ang(-H.nor.x,-H.nor.z);H.carga=0;ev('parede',cl(H.vb/40,.1,1))}}
 if(H.est==='parede'&&!H.nor.lengthSq()&&H.t>.12&&H.est==='parede'){H.est='ar';H.t=0}
 const c=chaoEm(H.p.x,H.p.z,Math.max(y0,H.p.y));H.piso=c.h;H.pr=c.pr;
 if(H.est==='chao'){if(H.p.y-c.h>1.1){H.est='ar';H.t=0;H.pulos=0;H.sub=0;H.carga=0;if(hs>6)H.v.y=2.5}else H.p.y=mix(H.p.y,c.h,1-Math.exp(-22*dt))}
 else if(H.p.y<=c.h&&H.v.y<=0||H.p.y<c.h-.3&&y0>=c.h-1){if(H.est!=='parede'||H.v.y<0){const f=cl((-Math.min(H.v.y,0)-7)/45,0,1);H.p.y=c.h;H.pd=f;H.pouso=f>.12?mix(.35,1.05,f):0;ev('pouso',f);H.est='chao';H.t=0;H.sub=0;H.mort=0;H.v.y=0;H.cor=Math.min(1,hs/17);H.semp=0}}
 if(H.est!=='voo')H.sp=H.v.length()}
// movimento do corpo conforme o estado
export function anima(o,dt){const hs=Math.hypot(H.v.x,H.v.z),A={},g=o.giro;let rit=0,tr=10,arf=0,rol=0,tempo=null;const V=H.v.length();
 if(H.est==='senta'){A.senta=1;tr=5;H.quieto=0}
 else if(H.est==='chao'){if(H.pouso>0){const t=1-H.pouso/mix(.35,1.05,H.pd);if(H.pd>.5&&hs<5){A.beira=t<.55?1:1-suav(.55,1,t);A.parado=1-A.beira;tr=t<.2?30:9}else{A.pousa=1;tempo={pousa:mix(.12,1,t)};tr=22;if(hs>3){A.pousa=1-t;A.corre=t;rit=hs/4.2}}}
  else if(H.carga>.12){A.agacha=suav(.1,.6,H.carga);A.parado=1-A.agacha;if(hs>1){A.trota=.6;rit=hs/2.7}tr=12}
  else if(hs<.15){const bo=H.pr&&H.pr[3]<1.5&&H.p.y>10&&(H.quieto+=dt)>.8;if(bo){A.beira=1;tr=4}else{A.parado=1;tr=7}}else{H.quieto=0;const v=hs;if(v<1.4){A.parado=1-v/1.4;A.anda=v/1.4}else if(v<3){A.anda=1-(v-1.4)/1.6;A.trota=1-A.anda}else if(v<5.5){A.trota=1-(v-3)/2.5;A.corre=1-A.trota}else A.corre=1;const pas=(A.anda||0)*1.41+(A.trota||0)*2.66+(A.corre||0)*2.98*mix(1,1.95,suav(5,16,v))+(A.parado||0)*1.2;rit=v/pas;arf=suav(5,16,v)*.20;rol=-H.tur*cl(v/17,0,1)*.13;tr=9}}
 else if(H.est==='parede'){A.corre=1;rit=H.wv/5.2;arf=-Math.PI/2+.12;tr=14}
 else if(H.est==='voo'){const pi=Math.asin(cl(H.v.y/Math.max(V,1),-1,1)),r=suav(5,18,V);if(r<.5&&V<9){A.plana=1;tr=6}else{const tb=suav(38,60,V);A.voa=1-tb;A.turbo=tb;arf=-pi*r;rol=-H.tur*.42}tr=7;if(H.t<.28&&H.v.y>5&&H.sp<30){A.sobe=1}}
 else{const vy=H.v.y;if(H.mort>0){A.mortal=1;tr=20}else if(E.desce&&vy<-16){A.mergulha=1;tr=8;arf=-cl(hs/Math.max(20,-vy),0,.9)*.9}else if(H.sub&&vy>4){A.sobe=1;tr=14;arf=.18*cl(hs/15,0,1)}else if(vy>-9){A.cai=.55;A.freia=.45;tr=6}else{A.cai=1;tr=5}}
 if(H.mort>0){H.giro+=dt*mix(15,8,1-H.mort);H.mort-=dt*1.55;if(H.mort<=0||H.giro>6.2832){H.mort=0;H.giro=0}}else H.giro*=Math.exp(-14*dt);
 const k=1-Math.exp(-(H.est==='parede'?14:8)*dt);H.arf=mix(H.arf,arf,k);H.rol=mix(H.rol,rol,1-Math.exp(-6*dt));
 o.incl=H.est==='chao'?cl(H.tur*.05,-.2,.2):0;const cab=H.est==='chao'&&hs<2&&H.pouso<=0;const d=volta(CAM.yaw+Math.PI-H.rumo,6.2832);o.ox=mix(o.ox,cab&&Math.abs(d)<2?cl(d,-.9,.9):cl(H.tur*.12,-.4,.4),1-Math.exp(-4*dt));
 o.anima(dt,A,rit,tr,tempo);
 o.raiz.position.copy(H.p);if(H.est==='senta')o.raiz.position.y+=H.sy||0;q.setFromAxisAngle(Y,H.rumo);if(H.est==='parede'){// pés na parede
  o.raiz.position.addScaledVector(H.pn,-.42+.02);o.raiz.position.y+=.25}
 o.raiz.quaternion.copy(q);const e=new T.Euler(H.arf+H.giro,0,H.rol,'XYZ');g.quaternion.setFromEuler(e);if(H.est==='parede'||Math.abs(H.arf)>.9&&H.est!=='voo'){const f=cl(-H.arf/1.45,0,1);g.position.set(0,mix(.95,.2,f),-0+f*-.93+f*.0)}else g.position.set(0,.95,0)}
const alvo=new T.Vector3(),des=new T.Vector3();
export function camera(cam,dt,tela){const V=H.v.length(),hs=Math.hypot(H.v.x,H.v.z);CAM.solto+=dt;
 // volta sozinha para trás do herói
 if(CAM.solto>1.1&&hs>3&&H.est!=='parede'){const al=H.rumo+Math.PI;CAM.yaw=gira(CAM.yaw,al,1-Math.exp(-dt*cl((CAM.solto-1.1)*1.2,0,1)*(H.est==='voo'?1.2:1.9)*Math.abs(Math.cos(volta(al-CAM.yaw,6.2832)/2))))}
 if(H.est==='voo')CAM.yaw-=E.x*dt*.95;if(CAM.solto>1.4){const pa=H.est==='ar'?cl(-H.v.y*.016+.10,-.15,.95):H.est==='voo'?null:H.est==='parede'?-.30:.15;if(pa!=null)CAM.pit=mix(CAM.pit,pa,1-Math.exp(-dt*1.7))}if(H.est==='ar'&&E.desce)CAM.pit=mix(CAM.pit,1.12,1-Math.exp(-dt*3.2));
 CAM.pit=cl(CAM.pit,-1.05,1.35);const f=suav(8,75,V),ret=tela<1?1.35:1;const D=(H.est==='senta'?3.4:mix(4.3,5.7,f)+(H.est==='parede'?1.6:0))*ret;CAM.d=mix(CAM.d,D,1-Math.exp(-3.5*dt));
 alvo.copy(H.p);alvo.y+=H.est==='senta'?.95:H.est==='chao'?1.38:1.15;alvo.addScaledVector(H.v,.012);if(!CAM.ini){CAM.al.copy(alvo);CAM.ini=1}CAM.al.x=mix(CAM.al.x,alvo.x,1-Math.exp(-(18+V*.5)*dt));CAM.al.z=mix(CAM.al.z,alvo.z,1-Math.exp(-(18+V*.5)*dt));CAM.al.y=mix(CAM.al.y,alvo.y,1-Math.exp(-(11+V*.55)*dt));
 const c=Math.cos(CAM.pit);des.set(Math.sin(CAM.yaw)*c,Math.sin(CAM.pit),Math.cos(CAM.yaw)*c);// ombro: herói um pouco à esquerda
 const om=tela<1?0:.55*(1-f);alvo.copy(CAM.al);alvo.x+=Math.cos(CAM.yaw)*om;alvo.z-=Math.sin(CAM.yaw)*om;let d=livre(alvo,des,CAM.d);CAM.dd=CAM.dd==null?d:d<CAM.dd?mix(CAM.dd,d,1-Math.exp(-25*dt)):mix(CAM.dd,d,1-Math.exp(-4*dt));cam.position.copy(alvo).addScaledVector(des,CAM.dd);const ch=chaoEm(cam.position.x,cam.position.z,cam.position.y);if(cam.position.y<ch.h+.32)cam.position.y=ch.h+.32;
 cam.lookAt(alvo);CAM.treme*=Math.exp(-6*dt);const t=performance.now()*.001,tr=CAM.treme+f*f*.010;cam.rotateX(Math.sin(t*41)*tr*.6);cam.rotateY(Math.sin(t*37+2)*tr*.6);CAM.rol=mix(CAM.rol,H.est==='voo'?-H.tur*.085:H.est==='chao'?-H.tur*hs*.0016:0,1-Math.exp(-4*dt));cam.rotateZ(CAM.rol+Math.sin(t*33)*tr*.5);CAM.fov=mix(CAM.fov,(tela<1?72:58)+f*23+(H.est==='chao'?H.cor*6:0),1-Math.exp(-4*dt));cam.fov=CAM.fov;cam.updateProjectionMatrix()}
function livre(o,d,L){let t=L;const V=[];for(const[p,ox,oz]of perto(o.x,o.z)){V.push([p,ox,oz]);if(p.ci.length&&o.y>p.h-4)for(const c of p.ci)V.push([{x0:c[0]-c[2],x1:c[0]+c[2],z0:c[1]-c[3],z1:c[1]+c[3],y0:p.h,h:p.h+(c[2]>2?6:3)},ox,oz])}for(const[p,ox,oz]of V){const m=.28;let a=0,b=L;const s=[[o.x-ox,d.x,p.x0-m,p.x1+m],[o.y,d.y,(p.y0||-9),p.h+PAR+.1],[o.z-oz,d.z,p.z0-m,p.z1+m]];let ok=true;for(const[q,v,l,h]of s){if(Math.abs(v)<1e-6){if(q<l||q>h){ok=false;break}}else{let x=(l-q)/v,y=(h-q)/v;if(x>y)[x,y]=[y,x];a=Math.max(a,x);b=Math.min(b,y);if(a>b){ok=false;break}}}if(ok&&a>0.02&&a<t)t=a}return Math.max(.7,t-.05)}
