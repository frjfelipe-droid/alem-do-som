// ele atravessa o prédio: rombo na parede, tijolos com física de verdade (Rapier), poeira, sala por dentro e o rombo da saída
import RAPIER from '@dimforge/rapier3d-compat';
import {T,U,cl,mix,suav,liga} from '../../src/base.js';
import {H,E,CAM} from '../../src/heroi.js';
import {PX,PZ,NIV,noRio,chaoCidade,vizinhos} from './planta.js';
import {Mal,BUR,TX,OPP,CAM as K} from './predios.js';
import {fumo} from './fumo.js';
import {splash} from './agua.js';
const R=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=new T.Quaternion(),m4=new T.Matrix4(),s=V(),a=V(),b=V(),q2=new T.Quaternion();
let mundo,NT=90,tij,vid,cena_,O,nb=0;const PEC=[],SALA=[],FIX=[];export const QB={vezes:0,le:0,ras:0};let an_=null;
const IMAX=NT+8*26;
export async function preparaQuebra(o){O=o;cena_=o.cena;NT=o.leve?50:90;await RAPIER.init();mundo=new RAPIER.World({x:0,y:-19,z:0});mundo.timestep=1/60;
 const g=new T.BoxGeometry(1,1,1);{const p=g.attributes.position;}
 const m=liga(new T.MeshStandardMaterial(),{k:'diaT',u:TX,vp:'attribute vec4 aC;varying vec4 vC;varying vec3 vQ,vN_;',v:'vC=aC;vQ=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+aC.w*9.;vN_=normal;',fp:'uniform highp sampler2DArray dCor,dNor,dOrm;varying vec4 vC;varying vec3 vQ,vN_;',cor:'{vec2 e=abs(vN_.y)>.5?vQ.xz:abs(vN_.x)>.5?vQ.zy:vQ.xy;vec3 t=texture(dCor,vec3(e*.8,24.)).rgb,t2=texture(dCor,vec3(e*1.3,23.)).rgb;diffuseColor.rgb=mix(t2*vC.rgb*1.6,vC.rgb*(.55+t*1.1),.6)*(.7+.6*rn(e*9.));xAO=.85;}',rug:'float roughnessFactor=.93;'});
 tij=new T.InstancedMesh(g,m,IMAX);g.setAttribute('aC',new T.InstancedBufferAttribute(new Float32Array(IMAX*4),4));tij.castShadow=tij.receiveShadow=true;tij.frustumCulled=false;tij.count=0;cena_.add(tij);
 for(let i=0;i<NT;i++){const c=mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,-500,0).setAngularDamping(.4).setLinearDamping(.06));const e=i%9===0?[.42+R()*.4,.30+R()*.3,.16+R()*.1]:i%4===0?[.40,.16,.14]:[.21,.075,.10];const k=i%9===0?1:1.45;const h=e.map(v=>v*k/2);mundo.createCollider(RAPIER.ColliderDesc.cuboid(...h).setFriction(.8).setRestitution(.18).setDensity(1.8),c);c.setEnabled(false);PEC.push({c,h,vi:0,cor:[.4,.2,.15],s:R()})}
 for(let i=0;i<4;i++)SALA.push(null);
 // cacos de vidro
 const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute([-.5,-.4,0,.55,-.25,0,.1,.6,0],3));vg.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));vid=new T.InstancedMesh(vg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:'varying vec3 n,w;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 n,w;uniform vec3 uSol;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);float f=pow(clamp(1.-abs(dot(N,v)),0.,1.),3.),g=pow(clamp(abs(dot(reflect(-v,N),uSol)),0.,1.),40.);gl_FragColor=vec4(vec3(.30,.38,.42)+vec3(.4,.5,.6)*f+vec3(6.,5.4,4.4)*g,.30+.5*f+g*.6);}'}),130);vid.count=0;vid.frustumCulled=false;vid.renderOrder=4;cena_.add(vid);
 H.fura=fura}
const CC=[];let ic=0;function caco(x,y,z,vx,vy,vz){CC[ic]={x,y,z,vx,vy,vz,e:V(R()-.5,R()-.5,R()-.5).normalize(),r:R()*6,w:(R()-.5)*22,t:.05+R()*R()*.20,vi:2.4+R()};ic=(ic+1)%130}
const dentro=(p,ox,oz,x,z,m=0)=>x>p.x0+ox-m&&x<p.x1+ox+m&&z>p.z0+oz-m&&z<p.z1+oz+m;
let atual=null;const CRUZ=[];
// chamado quando o corpo encosta numa parede; devolve verdadeiro se ele passa
function fura(p,ox,oz,n,v){if(atual&&atual.p===p&&atual.ox===ox&&atual.oz===oz)return true;if(H.est!=='voo'||H.p.y>p.h-1.2)return false;if(!H.tunel&&(!E.voa||v<21||H.leva))return false;
 if(H.p.y<(p.y0||0))return false;const x=n[0]?(n[0]<0?p.x0:p.x1)+ox:H.p.x,z=n[2-1]&&!n[0]?(n[1]<0?p.z0:p.z1)+oz:H.p.z,y=Math.max(H.p.y+.9,1.5);
 if(atual)fim();const t=H.tunel?H.tunel.clone():V(-n[0],0,-n[1]).addScaledVector(V(H.v.x,0,H.v.z).multiplyScalar(1/Math.max(8,H.v.length())),.5).normalize();
 atual={p,ox,oz,t:0};H.den.add(p);CRUZ.push(atual);H.tunel=t;rombo(p,x,y,z,n,1,H.v.length());sala(p,ox,oz,y,x,z);H.sp=Math.max(30,H.sp*.80);H.v.copy(t).multiplyScalar(H.sp);QB.vezes++;return true}
function fim(){atual=null}
// buraco aberto de fora por uma explosão, com a sala atrás dele
export function estoura(p,ox,oz,x,y,z,n,f){if(atual)return;const t=H.tunel;H.tunel=V(-n[0],0,-n[1]);QB.vezes++;rombo(p,x,y,z,n,-1,f*70);sala(p,ox,oz,y,x,z);H.tunel=t}
export function rombo(p,x,y,z,n,en,vel){const f=cl(vel/70,.4,1),r=mix(2.0,2.9,f);const B=BUR[nb%8];nb++;TX.uNB.value=Math.min(8,nb);B.set(x,y,z,r);
 // tijolos quebrados presos na borda: dão espessura à parede
 const base=NT+((nb-1)%8)*26,lx=n[0]?0:1,lz=n[0]?1:0,co=p.tc.map(v=>v*1.1);for(let i=0;i<26;i++){const an=i/26*6.283+R()*.2,rr=r*(.86+R()*.24),u=Math.cos(an)*rr,w=Math.sin(an)*rr;const Y=y+w;BO[base-NT+i]=Y<.2?null:{p:V(x+lx*u-n[0]*.14,Y,z+lz*u-n[1]*.14),q:new T.Quaternion().setFromEuler(new T.Euler((R()-.5)*.5,(n[0]?Math.PI/2:0)+(R()-.5)*.4,(R()-.5)*.6)),s:[.30+R()*.35,.12+R()*.16,.34+R()*.12],c:(k=>co.map(v=>v*k))(.7+R()*.6),k:R()}}
 // prédios em volta viram parede sólida para os tijolos
 for(const c of FIX.splice(0))mundo.removeRigidBody(c);const fixo=(x0,x1,y0,y1,z0,z1)=>{const c=mundo.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));mundo.createCollider(RAPIER.ColliderDesc.cuboid((x1-x0)/2,(y1-y0)/2,(z1-z0)/2).setFriction(.9),c);FIX.push(c)};fixo(x-150,x+150,-40.08,chaoCidade(x+n[0]*4,z+n[1]*4),z-150,z+150);for(const[o,ox,oz]of vizinhos(x,z)){if(H.den.has(o)){if(atual&&o===atual.p){const al=o.fa.find(f=>f.y>0)?.al||3.6;const fy=piso(o,y,al);fixo(o.x0+ox+.4,o.x1+ox-.4,fy-.3,fy,o.z0+oz+.4,o.z1+oz-.4)}continue}if(Math.hypot(o.cx+ox-x,o.cz+oz-z)<48)fixo(o.x0+ox,o.x1+ox,o.y0,o.h,o.z0+oz,o.z1+oz)}
 // solta as peças: parte cai para fora, parte vai com ele
 const nn=Math.round(NT*.62);let k=0;const L=PEC.slice().sort((i,j)=>i.vi-j.vi).slice(0,nn);for(const o of L){const fora=en>0?R()<.45:R()<.92,di=fora?1:-1,u=(R()*2-1)*r*.8,w=(R()*2-1)*r*.8;const c=o.c;c.setEnabled(true);c.setTranslation({x:x+lx*u+n[0]*di*.4,y:Math.max(.3,y+w),z:z+lz*u+n[1]*di*.4},true);c.setRotation(q.set(R()-.5,R()-.5,R()-.5,R()-.5).normalize(),true);const vv=fora?(en>0?3+R()*9:9+R()*22*f):8+R()*20*f;c.setLinvel({x:n[0]*di*vv+lx*u*(1.5+R()*3),y:w*1.6+1+R()*6,z:n[1]*di*vv+lz*u*(1.5+R()*3)},true);c.setAngvel({x:(R()-.5)*24,y:(R()-.5)*24,z:(R()-.5)*24},true);const g=.75+R()*.6;o.cor=co.map(v=>cl(v*g*1.25,.03,.8));o.vi=7+R()*4;k++}
 for(let i=0;i<30;i++){const an=R()*6.283,rr=Math.sqrt(R())*r,u=Math.cos(an)*rr,w=Math.sin(an)*rr,di=en>0?(i%5<3?1:-1):1,v0=(en>0?2+R()*7:5+R()*15);fumo(x+lx*u+n[0]*di*.6,Math.max(.4,y+w),z+lz*u+n[1]*di*.6,n[0]*di*v0+lx*u*1.6,w*.9+R()*1.5,n[1]*di*v0+lz*u*1.6,.6+R()*.9,1.6+R()*1.9,0,.62,2.0)}
 for(let i=0;i<46;i++){const u=(R()*2-1)*r,w=(R()*2-1)*r,di=en>0&&i%2?-1:1;caco(x+lx*u,y+w,z+lz*u,n[0]*di*(3+R()*14)+lx*u*2,w+R()*5,n[1]*di*(3+R()*14)+lz*u*2)}
 a.set(x,y,z);O.som.em(a,()=>{O.som.explode(.65+.35*f);O.som.vidro(.8);O.som.pouso(.8)},26);O.treme(.085*f);if(en>0)QB.le=.30;O.onda?.(a)}
const BO=Array(8*26).fill(null);
const piso=(p,y,al)=>{const l=y-1.2;return l<4.6?.16:4.6+(p.y0||0)+Math.floor((l-4.6-(p.y0||0))/al)*al};
// por dentro: galpão de dois andares com piso de tábua, colunas de ferro, mesas e caixas
let matS;function sala(p,ox,oz,y,px,pz){const al=p.fa.find(f=>f.y>0)?.al||3.6,y0=piso(p,y,al),y1=Math.min(p.h-.2,y0<1?4.6+al-.25:y0+al*2-.25),m=new Mal(),e=.18,x0=p.x0+e,x1=p.x1-e,z0=p.z0+e,z1=p.z1-e,W=x1-x0,D=z1-z0,t=2.4,tj=[.80,.52,.42],br=[.70,.66,.58],fe=[.12,.125,.13];
 m.q([x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],[0,1,0],[0,0,W/t,0,W/t,D/t,0,D/t],K.madeira,[.62,.46,.33]);m.q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,-1,0],[0,0,W/3,0,W/3,D/3,0,D/3],K.reboco,br);const h=(y1-y0)/t;
 m.q([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[1,0,0],[0,0,D/t,0,D/t,h,0,h],K.entulho,tj);m.q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[-1,0,0],[0,0,D/t,0,D/t,h,0,h],K.entulho,tj);m.q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,1],[0,0,W/t,0,W/t,h,0,h],K.reboco,br);m.q([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[0,0,-1],[0,0,W/t,0,W/t,h,0,h],K.reboco,br);
 const longe=(x,z,r)=>{const X=x+ox-px,Z=z+oz-pz,f=X*H.tunel.x+Z*H.tunel.z;return Math.hypot(X-H.tunel.x*f,Z-H.tunel.z*f)>r};
 for(let x=x0+4;x<x1-2;x+=5)for(let z=z0+3.5;z<z1-2;z+=5){if(longe(x,z,2.6)){m.cil(x,y0,y1-.5,z,.13,K.metal,fe,10);m.cil(x,y1-.5,y1-.3,z,.13,K.metal,fe,10,.30)}}for(let x=x0+4;x<x1-2;x+=5)m.cx(x-.12,x+.12,y1-.34,y1,z0,z1,K.metal,fe);
 for(let i=0;i<22;i++){const x=x0+1+R()*(W-2),z=z0+1+R()*(D-2);if(!longe(x,z,2.4))continue;const w=.4+R()*.6,d=.35+R()*.4,hh=.4+R()*.7;if(i%3){m.cx(x-w,x+w,y0,y0+hh,z-d,z+d,K.madeira,[.9,.66,.42].map(v=>v*(.6+R()*.5)),1.2);if(R()<.4)m.cx(x-w*.7,x+w*.6,y0+hh,y0+hh+.4,z-d*.8,z+d*.7,K.madeira,[.8,.6,.4],1.2)}else{m.cx(x-1,x+1,y0+.72,y0+.78,z-.5,z+.5,K.madeira,[.7,.5,.35],1.2);for(const[A,B]of[[-.9,-.42],[.9,-.42],[-.9,.42],[.9,.42]])m.vg([x+A,y0,z+B],[x+A,y0+.72,z+B],.03,K.metal,fe)}}
 matS??=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{...OPP,k:'diaS',luz:'{float w=.12;for(int i=0;i<8;i++){if(i>=uNB)break;vec3 d=uBur[i].xyz-vWP;float r2=dot(d,d);w+=3.2*(.4+.6*max(dot(wN,d)*inversesqrt(r2+.01),0.))/(1.6+r2*.16);}reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(.50,.62,.80)*min(w,2.6)*.85+vec3(.30,.225,.15));reflectedLight.indirectSpecular*=.25;}'});
 const o=new T.Mesh(m.geo(),matS);o.receiveShadow=true;o.frustumCulled=false;o.position.set(ox,0,oz);const i=QB.vezes%4;if(SALA[i]){cena_.remove(SALA[i]);SALA[i].geometry.dispose()}SALA[i]=o;cena_.add(o)}
// rastro: a poeira que ele carrega sai atrás do corpo, engrossa, espalha e some
function rastro(dt){if(QB.ras<=0)return;if(H.tunel){QB.ras=0;return}const f=QB.ras/2.6;QB.ras-=dt;a.copy(H.p);a.y+=1;if(!an_){an_=a.clone();return}const L=a.distanceTo(an_);if(L>30||L<.01){an_.copy(a);return}const p=.55+.9*(1-f),n=Math.min(12,Math.floor(L/p));for(let i=1;i<=n;i++){b.copy(an_).lerp(a,i/n*(n*p/L));const an=R()*6.283,r=.12+R()*.55,sx=Math.sin(an)*r,sy=Math.cos(an)*r;fumo(b.x+sx,b.y+sy*.8,b.z+sx*(R()-.5),H.v.x*.10+sx*1.6,.25+sy*1.2+R()*.5,H.v.z*.10+Math.cos(an*1.7)*r*1.6,.26+R()*.34,1.5+R()*1.5,0,(.22+.48*f)*(.75+R()*.4),1.15+R()*.9,1)}if(n)an_.lerp(a,n*p/L)}
let ac=0;export function passoQuebra(dt,cam){rastro(dt);
 if(atual){const{p,ox,oz}=atual;atual.t+=dt;const x=H.p.x,z=H.p.z;if(!dentro(p,ox,oz,x,z,-.05)&&atual.t>.05){// saiu do outro lado
   const X=x-ox,Z=z-oz,d=[p.x0-X,X-p.x1,p.z0-Z,Z-p.z1];let k=0;for(let i=1;i<4;i++)if(d[i]>d[k])k=i;const n=[[-1,0],[1,0],[0,-1],[0,1]][k];rombo(p,k<2?(k?p.x1:p.x0)+ox:x,Math.max(1.5,H.p.y+.9),k<2?z:(k===3?p.z1:p.z0)+oz,n,-1,H.sp);atual=null;H.tunel=null;H.t=1.2;H.sp=Math.min(80,H.sp+10);QB.ras=2.6;an_=null;O.sujou?.(.16)}else if(atual.t>3){atual=null;H.tunel=null}else if(Math.random()<dt*50)fumo(x-H.v.x*.05,H.p.y+R()*2,z-H.v.z*.05,0,.3,0,.5,.8,0,.35,1.6)}
 for(let i=CRUZ.length-1;i>=0;i--){const c=CRUZ[i];if(c!==atual&&!dentro(c.p,c.ox,c.oz,H.p.x,H.p.z,9)){CRUZ.splice(i,1);if(!CRUZ.some(d=>d.p===c.p))H.den.delete(c.p)}}
 let viv=0;for(const o of PEC)if(o.vi>0)viv++;if(viv){ac=Math.min(ac+dt,.05);while(ac>=1/60){mundo.step();ac-=1/60}}
 let n=0;const C=tij.geometry.attributes.aC.array;const poe=(p,r,h,c,k)=>{tij.setMatrixAt(n,m4.compose(p,r,s.set(...h)));C.set([...c,k],n*4);n++};
 for(const o of PEC){if(o.vi<=0)continue;o.vi-=dt;const t=o.c.translation(),r=o.c.rotation();if(noRio(t.x)&&t.y<NIV){if(R()<.5)splash(t.x,t.z,.02);o.vi=0}if(o.vi<=0||t.y<-20){o.vi=0;o.c.setEnabled(false);continue}const dc=a.set(t.x,t.y,t.z).distanceTo(cam.position),e=2*Math.min(1,o.vi*2)*cl((dc-1.2)/2.4,.001,1);poe(a.set(t.x,t.y,t.z),q.set(r.x,r.y,r.z,r.w),[o.h[0]*e,o.h[1]*e,o.h[2]*e],o.cor,o.s)}
 for(const o of BO)if(o&&o.p.distanceToSquared(cam.position)<16000)poe(o.p,o.q,o.s,o.c,o.k);tij.count=n;tij.visible=n>0;tij.instanceMatrix.needsUpdate=tij.geometry.attributes.aC.needsUpdate=true;
 let c=0;for(const o of CC){if(!o||o.vi<=0)continue;o.vi-=dt;o.vy-=17*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const g=chaoCidade(o.x,o.z)+.02;if(o.y<g){o.y=g;o.vy*=-.2;o.vx*=.5;o.vz*=.5;o.w*=.4}o.r+=o.w*dt;vid.setMatrixAt(c++,m4.compose(b.set(o.x,o.y,o.z),q2.setFromAxisAngle(o.e,o.r),s.setScalar(o.t*Math.min(1,o.vi*3))))}vid.count=c;vid.visible=c>0;vid.instanceMatrix.needsUpdate=true}
