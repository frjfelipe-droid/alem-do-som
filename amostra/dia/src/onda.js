/*! Ondas do rio baseadas em "Realistic water", wobble-fx (github.com/dxu/wobble-fx). MIT, Copyright (c) 2026 dxu. Texto completo em CREDITOS.txt */
// superfície do rio simulada na placa de vídeo, numa janela que anda com o herói: cada empurrão vira anel, esteira ou choque, e bate no cais e volta
import {T,U,cl} from '../../src/base.js';
// de quem é a água: a cidade de dia e o vale da história passam as suas contas em montaOnda.
// px e lx: largura que se repete e onde o rio começa; niv: altura; rio(x,z): tem água ali; perto(H); chuva(); parede: GLSL que diz onde a onda bate e volta; un: dados dele
let F_;
const C=.25,VO=6,DT=1/120,K=(VO*DT/C)**2,MX=20;// célula em metros, velocidade da onda, passo e força
export const ON={on:0,lado:0,vao:0,nE:0};
export const uOn={tW:{value:null},uJ:{value:new T.Vector4(0,0,1,0)},tM:{value:null},uMV:{value:new T.Matrix4()},uMi:{value:0}};
// balanço de fundo: direção, velocidade e altura; some na borda da janela para emendar com o rio de longe
const BAL='vec3 bal(vec2 p){vec3 r=vec3(0.);vec4 a=vec4(.42,.31,1.35,.060);float f=dot(p,a.xy)+uT*a.z;r+=a.w*vec3(sin(f),a.xy*cos(f));a=vec4(-.55,.83,1.9,.036);f=dot(p,a.xy)+uT*a.z;r+=a.w*vec3(sin(f),a.xy*cos(f));a=vec4(1.5,-.9,2.7,.018);f=dot(p,a.xy)+uT*a.z;r+=a.w*vec3(sin(f),a.xy*cos(f));return r;}';
export const GON='uniform sampler2D tW;uniform vec4 uJ;uniform float uT;'+BAL+`
float bordaJ(vec2 q){vec2 e=min(q,1.-q)*uJ.z;return uJ.w*smoothstep(.5,8.,min(e.x,e.y));}
float ondaY(vec2 w){vec2 q=(w-uJ.xy)/uJ.z+.5;float e=bordaJ(q);if(e<=0.)return 0.;float h=textureLod(tW,q,0.).r;return e*(h/(1.+abs(h)*.45)+bal(w).x);}`;
let re,A,B,qd,mp,orto,esp,camE,plano,pe,qv,acc=0,ox=0,oz=0,zerar=1;const F=[],DEP=[],E=Array.from({length:MX},()=>new T.Vector4()),EA=new Float32Array(MX);
export function montaOnda(r,cena,leve,mat,lugar){F_=lugar;re=r;const gl=re.getContext();if(!re.extensions.has('EXT_color_buffer_float')&&!re.extensions.has('EXT_color_buffer_half_float'))return;
 const n=ON.lado=leve?224:288;ON.vao=n*C;const alvo=()=>new T.WebGLRenderTarget(n,n,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});A=alvo();B=alvo();
 mp=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},d:{value:new T.Vector2()},o:{value:new T.Vector2()},e:{value:E},ar:{value:EA},n:{value:0},...F_.un},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 d,o;uniform vec4 e[${MX}];uniform float ar[${MX}];uniform int n;
 vec2 lugar(ivec2 p){return o+(vec2(p)+.5-${n/2}.)*${C};}
 ${F_.parede}
 vec4 le_(ivec2 p){ivec2 q=p+ivec2(d);if(q.x<0||q.y<0||q.x>=${n}||q.y>=${n})return vec4(0.);return texelFetch(t,q,0);}
 float al(ivec2 p,float h){return parede(p)?h:le_(p).r;}// no cais a onda bate e volta
 void main(){ivec2 p=ivec2(gl_FragCoord.xy);int b=min(min(p.x,p.y),min(${n-1}-p.x,${n-1}-p.y));if(b<1||parede(p)){gl_FragColor=vec4(0.);return;}vec4 s=le_(p);float h=s.r,v=s.g,f=s.b;vec2 w=o+(vec2(p)+.5-${n/2}.)*${C};
  for(int i=0;i<${MX};i++){if(i>=n)break;vec2 q=w-e[i].xy;float u=1.-dot(q,q)/(e[i].z*e[i].z);if(u>0.){v+=u*u*e[i].w*${DT.toFixed(6)};f=min(1.,f+u*ar[i]);}}
  float l=al(p+ivec2(1,0),h)+al(p-ivec2(1,0),h)+al(p+ivec2(0,1),h)+al(p-ivec2(0,1),h),c=al(p+ivec2(1,1),h)+al(p-ivec2(1,1),h)+al(p+ivec2(1,-1),h)+al(p+ivec2(-1,1),h);
  float r=.9962*(.90+.10*smoothstep(0.,24.,float(b)));v=(v+${K.toFixed(6)}*(4.*l+c-20.*h)/6.)*r;h=clamp((h+v)*.9994,-3.,3.);
  gl_FragColor=vec4(h,clamp(v,-1.,1.),max(0.,f*.9935-.0004),1.);}`});
 qd=new T.Mesh(new T.PlaneGeometry(2,2),mp);qd.frustumCulled=false;qd.name='onda';orto=new T.OrthographicCamera(-1,1,1,-1,0,1);uOn.tW.value=A.texture;ON.on=1;if(!mat)return;
 // malha fina só na janela, para a crista ter volume contra o céu
 const s=leve?112:176,g=new T.PlaneGeometry(ON.vao,ON.vao,s,s).rotateX(-Math.PI/2);pe=new T.Mesh(g,mat);pe.frustumCulled=false;pe.visible=false;cena.add(pe);
 // espelho: só o herói e os barcos, vistos por baixo
 esp=new T.WebGLRenderTarget(leve?384:512,leve?384:512,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:0});uOn.tM.value=esp.texture;camE=new T.PerspectiveCamera();camE.layers.set(3);plano=new T.Plane();qv=new T.Vector4()}
// empurrão: velocidade negativa afunda; ar é a espuma que fica
export function empurra(x,z,r,v,ar=0){if(!ON.on||!uOn.uJ.value.w||Math.max(Math.abs(x-ox),Math.abs(z-oz))>ON.vao/2)return;if(F.length<160)F.push([x,z,Math.max(r,C*1.8),v,ar]);ON.nE++}
// queda na água: abre a cova, levanta o anel, a cova fecha num jato e devolve outro anel
export function impacto(x,z,k){if(!ON.on)return;if(k<.09){empurra(x,z,.55,-2.2-k*12,.25);return}const p=.42+.62*Math.min(k,1.3),fa=Math.random()*6.283;empurra(x,z,1.9*p,-9*p,.55);for(let i=0;i<11;i++){const a=i/11*6.283,d=2.35*p+.15*Math.sin(5*a+fa);empurra(x+Math.cos(a)*d,z+Math.sin(a)*d,1.05*p,4.1*p*(1+.24*Math.cos(3*a+fa)+.2*Math.sin(7*a+fa)),.30)}DEP.push([.34*Math.sqrt(p),x,z,1.4*p,10*p,.5],[.34*Math.sqrt(p)+.34,x,z,1.4*p,-9*p,.15])}
export function passoOnda(dt,H,cam,barcosEm,TIPOS){if(!ON.on)return;const J=uOn.uJ.value,NIV=F_.niv(),on=F_.perto(H.p.x,H.p.z)&&H.p.y<48&&cam.position.y<70;
 if(!on){if(J.w){J.w=0;if(pe)pe.visible=false;F.length=DEP.length=0;zerar=1}uOn.uMi.value=0;return}
 const v=Math.hypot(H.v.x,H.v.z),dx=v>.1?H.v.x/v:0,dz=v>.1?H.v.z/v:0;acc=Math.min(acc+dt,.05);
 // a janela fica um pouco à frente de quem corre
 const av=Math.min(18,v*.35),nx=Math.round((H.p.x+dx*av)/C)*C,nz=Math.round((H.p.z+dz*av)/C)*C;let mx=nx-ox,mz=nz-oz;const lim=6;if(zerar||Math.abs(mx)>ON.vao||Math.abs(mz)>ON.vao){zerar=1;mx=mz=0;ox=nx;oz=nz}else{const m=Math.max(Math.abs(mx),Math.abs(mz)),lg=Math.max(lim,v*.05+2),f=m>lg?lg/m:1;mx=Math.round(mx*f*.5/C)*C;mz=Math.round(mz*f*.5/C)*C;ox+=mx;oz+=mz}
 J.set(ox,oz,ON.vao,1);for(let i=DEP.length-1;i>=0;i--){const e=DEP[i];if((e[0]-=dt)<0){empurra(e[1],e[2],e[3],e[4],e[5]);DEP.splice(i,1)}}
 const y=H.p.y-NIV,rio=F_.rio(H.p.x,H.p.z);
 if(rio&&H.est!=='chao'||y<.4&&rio){if(y<8.5&&v>8){// rente à água: pressão na frente, sucção atrás; mais rápido que a onda, vira um V
   const f=Math.min(1,(8.5-y)/6)**1.5,n=Math.min(1,v/32)*f*Math.min(1,dt*60),q=Math.max(1,Math.min(3,Math.ceil(v*dt/1)));for(let i=0;i<q;i++){const o=-i*v*dt/q;empurra(H.p.x+dx*(1.5+o),H.p.z+dz*(1.5+o),1.25,2.3*n,.02*f);empurra(H.p.x+dx*(o-.9),H.p.z+dz*(o-.9),1.35,-3.9*n,.16*f)}}
  else if(y<6&&v<=8){const f=(1-y/6)*Math.min(1,dt*60);empurra(H.p.x+dx*.6,H.p.z+dz*.6,y<.4?.8:1.3,-.85*f*Math.sin(U.uT.value*8.5)-(v>1?.5*f:0),y<.4&&v>1?.08:0)}}
 // proa empurra, popa puxa
 barcosEm?.(ox,oz,ON.vao/2,(x,z,ru,ti,sm,vel)=>{const b=TIPOS[ti],s=Math.sign(vel),q=Math.min(1,Math.abs(vel)/6)*Math.min(1,dt*60),w=Math.max(.8,b.w*.62),k=s*b.c;empurra(x,z+k*.46,w,1.0*q,.04);empurra(x,z-k*.44,w,-1.45*q,.05)});
 const cv=F_.chuva();if(cv>.1)for(let i=0;i<2;i++)empurra(ox+(Math.random()-.5)*40,oz+(Math.random()-.5)*40,.45,-1.7*cv);
 // anda a simulação em passos iguais; a troca de lugar da janela acontece no primeiro
 let pa=Math.floor(acc/DT);acc-=pa*DT;if(zerar||mx||mz)pa=Math.max(1,pa);const al=re.getRenderTarget(),ac=re.autoClear;re.autoClear=false;const u=mp.uniforms;u.o.value.set(ox,oz);
 for(let k=0;k<pa;k++){const n=Math.min(MX,F.length);for(let i=0;i<n;i++){const f=F[i];E[i].set(f[0],f[1],f[2],f[3]);EA[i]=f[4]}F.splice(0,n);u.n.value=n;u.d.value.set(zerar?9999:k?0:Math.round(mx/C),zerar?0:k?0:Math.round(mz/C));zerar=0;u.t.value=A.texture;re.setRenderTarget(B);re.render(qd,orto);const t=A;A=B;B=t}
 re.setRenderTarget(al);re.autoClear=ac;uOn.tW.value=A.texture;if(pe){pe.visible=true;pe.position.set(ox,NIV,oz)}}
// quem aparece no espelho da água
const marca=o=>o.traverse(m=>m.layers.enable(3));const v0=new T.Vector3(),n0=new T.Vector3(0,1,0);
export function espelha(cena,cam,he,capa,barcos,BI,luzes){if(!ON.on)return;const{px:PX,lx:LX,rio:noRio}=F_,NIV=F_.niv(),p=cam.position,X=p.x-PX*Math.floor(p.x/PX),dh=he.position.y-NIV,u=uOn.uMi,h=dh<26&&noRio(he.position.x+(X<LX?6:0)),b=BI.barcos>0;if(p.y>70||X<LX-40&&X>25||p.y<NIV+.05||!(h||b)){u.value=0;return}
 u.value=1;if(h){marca(he);marca(capa)}for(const o of barcos)o.layers.enable(3);for(const l of luzes)l.layers.enable(3);
 const c=camE;c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=h&&!b?90:420;c.updateProjectionMatrix();cam.getWorldDirection(v0);v0.y*=-1;c.position.set(p.x,2*NIV-p.y,p.z);c.up.set(0,1,0).applyQuaternion(cam.quaternion);c.up.y*=-1;c.lookAt(v0.add(c.position));c.updateMatrixWorld();uOn.uMV.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
 // corte rente à água: o que está mergulhado não reflete
 plano.normal.copy(n0);plano.constant=-(NIV+.02);plano.applyMatrix4(c.matrixWorldInverse);const e=c.projectionMatrix.elements;qv.set(plano.normal.x,plano.normal.y,plano.normal.z,plano.constant);const x=(Math.sign(qv.x)+e[8])/e[0],y=(Math.sign(qv.y)+e[9])/e[5],w=(1+e[10])/e[14];qv.multiplyScalar(2/(qv.x*x+qv.y*y-qv.z+qv.w*w));e[2]=qv.x;e[6]=qv.y;e[10]=qv.z+1;e[14]=qv.w;
 const s=re.shadowMap,a=s.autoUpdate,t=re.getRenderTarget(),f=cena.background;s.autoUpdate=false;cena.background=null;re.setRenderTarget(esp);re.setClearColor(0,0);re.clear();re.render(cena,c);re.setRenderTarget(t);s.autoUpdate=a;cena.background=f}
