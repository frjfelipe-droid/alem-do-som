// os poderes do Nebulon: Raio (sai da mão), Energia (pulso e escudo), Cometa, Instante e Supernova.
// Cor de nebulosa: branco no centro, magenta e violeta na borda. Nada fica pendurado atrás dele.
import {T,U,LUG,cl,mix,suav} from './base.js';
import {perto} from './cidade.js';
import {H,E,CAM,chaoEm} from './heroi.js';
import {dobra} from './gente.js';
import {EXTRA,assusta} from './vida.js';
import {VESPAS,TIROS,TEMPO,queima} from './vespa.js';
import {quebraPerto} from './vento.js';
import {som} from './som.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),a=V(),b=V(),c=V(),d=V(),o_=V(),R=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a),$=i=>document.getElementById(i);
export const PD={raio:0,ener:0,escu:0,come:0,inst:0,nova:0,n:100,alvos:[],on:0,off:0,ps:0};
// ---- o que já foi aprendido: h na história, d nas missões da DLC
const CP='nebulon-poderes';let G={h:{},d:{}};try{G=Object.assign(G,JSON.parse(localStorage.getItem(CP)||'{}'))}catch{}
const guarda=()=>{try{localStorage.setItem(CP,JSON.stringify(G))}catch{}};
export const ganhos=()=>G;
// na história valem só os poderes dela; no voo livre somam-se os dois (os dois juntos deixam mais forte)
export function ajusta(livre){for(const k of['raio','ener','escu','come','inst','nova'])PD[k]=livre?(G.h[k]?1:0)+(G.d[k]?1:0):G.h[k]?1:0;botoes()}
export const aprende=(k,onde='h')=>{G[onde][k]=1;guarda();if(onde==='h')PD[k]=Math.max(1,PD[k]);else ajusta(1);botoes()};
export const esquece=()=>{G.h={};guarda()};
// a história sabe em que capítulo está: do 4 em diante ele já tem o raio, do 5 em diante a energia
export const daFase=(r,e)=>{if(r)G.h.raio=1;if(e)G.h.ener=1;guarda();ajusta(0);PD.raio=r?1:0;PD.ener=e?1:0;botoes()};
const BT={r:'raio',e:'ener',x:'come',z:'inst',n:'nova'};
export function botoes(){for(const k in BT){const e=document.querySelector(`[data-b=${k}]`);if(e)e.hidden=!PD[BT[k]]||PD.off}$('ener').hidden=!(PD.raio||PD.ener)||PD.off}
let cena,cam,solta,ondaEm,he=()=>0,feixe,estr,arcos,casca,t=0,uso=9,pre=0,seg=0,rk=0,tq=0,mostra=0,pul=9,vio=0;
const cm=V(),cd=V();
// ---- feixe: fita virada para a câmera, com fios trançados que correm da mão até o alvo
const SE=28;function fazFeixe(){const g=new T.BufferGeometry(),p=[],i=[];for(let k=0;k<=SE;k++)for(const s of[-1,1])p.push(k/SE,s,0);for(let k=0;k<SE;k++){const q=k*2;i.push(q,q+1,q+3,q,q+3,q+2)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT:U.uT,a:{value:V()},b:{value:V()},f:{value:0},w:{value:.3}},vertexShader:`uniform vec3 a,b;uniform float w,f,uT;varying vec2 u;varying float L,z;void main(){vec3 d=b-a;L=length(d);d/=max(L,.01);float t=position.x;t=t*t*(1.6-.6*t);vec3 p=mix(a,b,t),v=normalize(cameraPosition-p+1e-5),s=cross(d,v);s/=max(length(s),.05);float l=min(1.,t*L*.9+.22)*(.75+.25*f);p+=s*position.y*w*l;u=vec2(t*L,position.y);vec4 q=viewMatrix*vec4(p,1.);z=-q.z;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec2 u;varying float L,z;uniform float uT,f;float h(float n){return fract(sin(n*91.7)*4375.5);}float n1(float x){float i=floor(x),k=fract(x);k=k*k*(3.-2.*k);return mix(h(i),h(i+1.),k)*2.-1.;}
 void main(){float x=u.x-uT*34.,y=u.y,e=smoothstep(0.,.5,u.x)*.7+.3;float co=exp(-y*y*150.),gl=exp(-y*y*11.)*(.55+.25*n1(x*.7));float fi=0.;for(int i=0;i<3;i++){float k=float(i);float c=(sin(x*(.55+k*.21)+k*2.1)*.30+n1(x*1.5+k*17.)*.24)*e;fi+=exp(-abs(y-c)*(26.+k*8.))*(.55+.45*n1(x*.9+k*5.));}
 float pt=smoothstep(.0,.35,u.x)*.6+.4;vec3 q=vec3(7.,6.2,7.4)*co+vec3(3.6,.75,3.1)*max(fi,0.)+vec3(.85,.16,1.7)*gl;float al=f*pt*smoothstep(1.,.86,abs(y))*smoothstep(.2,1.6,z);gl_FragColor=vec4(q*al,1.);}`}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;return m}
// clarão na palma e onde o raio bate: pontas finas e tortas, nunca uma bola
const fazEstrela=()=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT,f:{value:0},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);p.z+=.12;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform float uT,f,s;float h(float n){return fract(sin(n*91.7+s)*4375.5);}void main(){float r=length(u),A=(atan(u.y,u.x+1e-5)+3.14159)/6.28318*9.,i=floor(A),k=abs(fract(A)-.5)*2.,q=floor(uT*22.),L=mix(.25,1.,h(mod(i,9.)+q*3.1));float w=max(0.,1.-r/L);float p=smoothstep(1.-w*.55,1.,1.-k)*w;float n=exp(-r*r*46.);gl_FragColor=vec4((vec3(4.2,1.1,4.)*p+vec3(6.,5.,6.4)*n)*f*step(r,1.),1.);}'}));m.frustumCulled=false;m.renderOrder=8;m.visible=false;return m};
// ---- pulso: arcos elétricos quebrados que saem do peito em todas as direções
const NA=15,PA=9;function fazArcos(){const g=new T.BufferGeometry(),i=[],f=[];for(let k=0;k<NA;k++)for(let j=0;j<PA;j++){f.push(-1,j/(PA-1),1,j/(PA-1));if(j<PA-1){const q=(k*PA+j)*2;i.push(q,q+1,q+3,q,q+3,q+2)}}const p=new T.BufferAttribute(new Float32Array(NA*PA*6),3);p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('k',new T.Float32BufferAttribute(f,2));g.setIndex(i);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{f:{value:0},t:{value:0}},vertexShader:'attribute vec2 k;varying vec2 u;void main(){u=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float f,t;void main(){float x=abs(u.x),c=exp(-x*x*26.),h=max(1.-x,0.);float fr=smoothstep(t*1.25-.55,t*1.25-.15,u.y)*smoothstep(t*1.6+.12,t*1.6,u.y);gl_FragColor=vec4((vec3(4.6,3.6,5.2)*c+vec3(1.5,.25,1.9)*h*h)*f*fr*smoothstep(.02,.22,u.y),1.);}'}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;m.d=Array.from({length:NA},()=>V());return m}
function traca(raio){const p=arcos.geometry.attributes.position,A=p.array;let n=0;for(let k=0;k<NA;k++){const D=arcos.d[k];c.set(D.z,.3,-D.x).normalize();d.crossVectors(D,c);let jx=0,jy=0;for(let j=0;j<PA;j++){const u=j/(PA-1),l=raio*(.72+.28*Math.sin(k*7.3)**2)*u;if(j){jx=jx*.55+R(-1,1)*raio*.055;jy=jy*.55+R(-1,1)*raio*.055}a.copy(arcos.o).addScaledVector(D,l).addScaledVector(c,jx).addScaledVector(d,jy);{const q=b.copy(cam.position).sub(a).length();b.cross(D).normalize().multiplyScalar(Math.min(.10,raio*.008,q*.011)*(1.15-u))};A[n++]=a.x-b.x;A[n++]=a.y-b.y;A[n++]=a.z-b.z;A[n++]=a.x+b.x;A[n++]=a.y+b.y;A[n++]=a.z+b.z}}p.needsUpdate=true}
// ---- escudo: casca de placas de luz, só visível na borda e onde apanha
function fazCasca(){const g=new T.IcosahedronGeometry(1,2),n=g.attributes.position.count,e=new Float32Array(n*3);for(let i=0;i<n;i++)e[i*3+i%3]=1;g.setAttribute('e',new T.BufferAttribute(e,3));const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.uT,f:{value:0},b:{value:0},p:{value:V(0,1,0)}},vertexShader:'attribute vec3 e;varying vec3 k,n,v,q;void main(){k=e;q=normalize(position);n=normalMatrix*q;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 k,n,v,q;uniform float uT,f,b;uniform vec3 p;void main(){float r=1.-abs(dot(normalize(n),normalize(v)));r=r*r;float l=min(k.x,min(k.y,k.z)),s=smoothstep(.040,.0,l),o=.5+.5*sin(q.y*9.-uT*5.);float g=max(dot(q,p),0.);g=g*g;g=g*g*b;gl_FragColor=vec4((vec3(1.1,.40,1.7)*(r*r*(.16+.20*o)+s*(r*.20+.010))+vec3(3.,2.4,3.4)*g*(s+.25))*f,1.);}'}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;return m}
export function preparaPoder(o){({cena,cam,solta,ondaEm,he}=o);feixe=fazFeixe();estr=[fazEstrela(),fazEstrela()];arcos=fazArcos();arcos.o=V();casca=fazCasca();cena.add(feixe,...estr,arcos,casca);for(const m of[feixe,...estr,arcos,casca])m.visible=true;return()=>{for(const m of[feixe,...estr,arcos,casca])m.visible=false}}
// até onde a reta anda sem bater em prédio nem no chão
export function alcance(p,u,L=80){let y=0;for(let s=1.2;s<L;s+=1.1){const X=p.x+u.x*s,Y=p.y+u.y*s,Z=p.z+u.z*s;if(LUG.n===2)continue;for(const[g,ox,oz]of perto(X,Z)){const x=X-ox,z=Z-oz;if(x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1&&Y<g.h&&Y>(g.y0||0))return Math.max(.8,s-.5)}y=LUG.n?LUG.chao(X,Z):.05;if(Y<y)return Math.max(.8,s-.5)}return L}
const fais=(p,n,v,g=8,ta=.05,ti=.45)=>{for(let i=0;i<n;i++)solta(p.x,p.y,p.z,R(-1,1)*v,R(-.4,1)*v,R(-1,1)*v,ta*R(.6,1.5),1,ti*R(.6,1.3),-.05,g)};
export const podeUsar=()=>!PD.off&&PD.on&&!H.leva&&!H.civil&&H.est!=='livre'&&H.est!=='senta'&&!document.body.classList.contains('solto');
// pulso de energia: r alcance, n estrago, f força de quem empurra
export function pulso(r=9,n=1,f=1,p){arcos.o.copy(p||H.p);if(!p)arcos.o.y+=1.1;arcos.r=r;arcos.meu=p?0:1;for(let k=0;k<NA;k++){const y=k<NA*.62?R(-.10,.22):R(.25,.9),w=k*2.39996+R(-.2,.2),q=Math.sqrt(1-y*y);arcos.d[k].set(Math.cos(w)*q,y,Math.sin(w)*q)}pul=0;arcos.visible=true;traca(r);ondaEm(arcos.o,r*1.5,1.1*f);som.pulso(f);CAM.treme+=.05*f;TEMPO.para=Math.max(TEMPO.para,.05);H.forca=1;PD.ps++;fais(arcos.o,Math.round(22*f),r*1.1,8,.06,.6);
 if(H.piso!=null&&arcos.o.y-H.piso<4)for(let i=0;i<20*f;i++){const w=R(6.28),v=r*R(.5,1.1);solta(arcos.o.x+Math.sin(w)*.6,H.piso+.12,arcos.o.z+Math.cos(w)*.6,Math.sin(w)*v,R(.3,1.4),Math.cos(w)*v,.4,.28,.9,3,0)}
 quebraPerto(arcos.o,r*.8,Math.round(3*f));
 for(let i=TIROS.length-1;i>=0;i--)if(TIROS[i].p.distanceTo(arcos.o)<r*1.2){fais(TIROS[i].p,4,3);TIROS.splice(i,1)}
 for(const e of[...VESPAS]){if(e.morto)continue;b.copy(e.p).sub(arcos.o);const l=b.length();if(l>r+e.r)continue;b.multiplyScalar(1/Math.max(l,.1));if(e.pulsado)e.pulsado(n,b,f);else{if(!e.imune&&e.tipo!=='rainha'){e.v.addScaledVector(b,13*f);e.v.y+=3;e.tonta=2.6;e.bo=0}queima(e,n,b,1)}}
 PD.aoPulsar?.(arcos.o,r)}
const mao=V();
// um passo: chamado depois do corpo e da câmera
export function passoPoder(dt,dt0,ligado){if(!feixe)return;t+=dt;PD.on=ligado;const pode=podeUsar();uso+=dt;const k=k=>pode&&PD[k];
 // ---- energia: pulso curto; segurar abre o escudo (quando já ganhou)
 let esc=0;if(k('ener')&&E.ener){seg+=dt0;if(PD.escu&&seg>.26&&PD.n>4){esc=1;PD.n-=17*dt;uso=0;H.inv=Math.max(H.inv,.12)}}else{if(seg>0&&k('ener')&&(!PD.escu||seg<=.30)&&PD.n>=30){PD.n-=30;uso=0;pulso(PD.ener>1?13:9,PD.ener>1?2:1,PD.ener>1?1.25:1);pre=.35}else if(seg>0&&seg<=.3&&PD.n<30)som.vazio();seg=0}
 PD.esc=esc;casca.material.uniforms.f.value=mix(casca.material.uniforms.f.value,esc,1-Math.exp(-(esc?16:9)*dt0));casca.material.uniforms.b.value*=Math.exp(-7*dt);casca.visible=casca.material.uniforms.f.value>.02;if(casca.visible){casca.position.copy(H.p);casca.position.y+=.95;casca.scale.setScalar(1.42*(.86+.14*casca.material.uniforms.f.value));casca.rotation.y=t*.35}
 if(esc){if(seg<.32)som.escudo();for(const o of TIROS){b.copy(o.p).sub(casca.position);if(b.length()<1.9&&b.dot(o.v)<0){let m=null,l=90;for(const e of VESPAS)if(!e.morto){const q=e.p.distanceTo(o.p);if(q<l){l=q;m=e}}if(m)o.v.copy(m.p).sub(o.p).normalize().multiplyScalar(34);else o.v.reflect(b.normalize());o.meu=1;o.t=1;casca.material.uniforms.p.value.copy(b).normalize();casca.material.uniforms.b.value=1;som.em(o.p,()=>som.golpe(.35,1));fais(o.p,6,4)}}}
 for(const o of TIROS)if(o.meu)for(const e of VESPAS)if(!e.morto&&o.p.distanceTo(e.p)<e.r+.6){queima(e,1.5,b.copy(o.v).normalize(),1);fais(o.p,9,5);o.t=9;break}
 // ---- raio
 const quer=k('raio')&&E.raio&&!esc&&H.est!=='golpe'&&H.est!=='bate'&&PD.com<=0&&(rk>.05?PD.n>0:PD.n>8);rk=mix(rk,quer?1:0,1-Math.exp(-(quer?17:12)*dt0));H.paira=quer&&(H.est==='ar'||H.est==='voo')?1:0;
 if(E.raio&&k('raio')&&!quer&&PD.n<=8&&!mostra){som.vazio();mostra=1}if(!E.raio)mostra=0;
 som.raio(quer?1:0);
 if(rk>.03){const h=he();if(quer){PD.n=Math.max(0,PD.n-(PD.raio>1?20:23)*dt);uso=0}cam.getWorldDirection(cd);
  o_.copy(H.p);o_.y+=1.35;let al=null,best=.80;// mira: quem está perto do centro da tela
  const ve=(p,r,x)=>{a.copy(p).sub(o_);const l=a.length();if(l>72+r)return;a.multiplyScalar(1/Math.max(l,.1));const s=a.dot(cd)+Math.min(.10,r/Math.max(l,1)*.5)+(PD.ult===x?.10:0);if(s>best){best=s;al=x}};
  for(const e of VESPAS)if(!e.morto&&e.g.visible)ve(e.p,e.r,e);for(const x of PD.alvos)if(!x.fim)ve(x.p,x.r,x);if(H.ga?.vivo?.()&&H.est==='luta')al=H.ga.e;PD.ult=al;
  a.copy(CAM.al).addScaledVector(cd,60);if(al)a.copy(al.p).add(al.dp||d.set(0,0,0));b.copy(a).sub(o_).normalize();// tronco e braço
  const ru=Math.atan2(b.x,b.z);if(H.est!=='luta')H.rumo+=(((ru-H.rumo+Math.PI)%6.28319+6.28319)%6.28319-Math.PI)*(1-Math.exp(-12*dt));
  h.raiz.updateMatrixWorld(true);const om=h.B[10].getWorldPosition(c);d.copy(om).addScaledVector(b,.57);const q=h.B[12].getWorldPosition(mao),f=suav(0,.7,rk);dobra(h.B[10],h.B[11],h.B[12],mix(q.x,d.x,f),mix(q.y,d.y,f),mix(q.z,d.z,f));h.B[12].updateWorldMatrix(true,true);h.B[12].getWorldPosition(mao).addScaledVector(b,.13);
  b.copy(a).sub(mao);let L=b.length();b.multiplyScalar(1/L);const mx=alcance(mao,b,al?L:76);let toca=al&&mx>=L-1.6-(al.r||0);L=al?toca?Math.max(.6,L-(al.r||.4)*.55):mx:mx;a.copy(mao).addScaledVector(b,L);
  const u=feixe.material.uniforms;u.a.value.copy(mao);u.b.value.copy(a);u.f.value=rk*rk;u.w.value=(PD.raio>1?.36:.26)*(1+.12*Math.sin(t*61));feixe.visible=true;estr[0].visible=estr[1].visible=true;estr[0].position.copy(mao);estr[0].scale.setScalar(.34*rk);estr[1].position.copy(a);estr[1].scale.setScalar((L>74?.01:.85)*rk);for(const e of estr)e.material.uniforms.f.value=rk;
  if(quer&&rk>.6){tq-=dt;const dano=(PD.raio>1?5.2:2.7);if(toca){if(al.queima)al.queima(dt,PD.raio);else queima(al,dano*dt,b,0)}if(tq<=0){tq=.045;fais(a,toca?4:2,toca?6:4,8,.045,.4);if(!toca&&L<74){solta(a.x,a.y,a.z,R(-1,1),R(.6,2),R(-1,1),.35,.35,.9,2.4,0);if(Math.random()<.12)quebraPerto(a,3,2)}if(Math.random()<.10&&!LUG.n)assusta(a.x,a.z,.5)}H.forca=Math.max(H.forca,.30);CAM.treme=Math.max(CAM.treme,.012)}
  EXTRA.length<40&&U.uDia.value<.5&&L<74&&EXTRA.push([a.x,a.y,a.z,.9,.35,1,.9*rk])}
 else{feixe.visible=estr[0].visible=estr[1].visible=false;PD.ult=null}
 // braços do pulso: abrem para os lados
 pre=Math.max(0,pre-dt);if(pre>0&&H.est!=='bate'){const h=he(),f=suav(0,.10,.35-pre)*suav(0,.16,pre);h.mais({6:[0,0,.9*f],10:[0,0,-.9*f],7:[-.25*f,0,0],11:[-.25*f,0,0],2:[-.22*f,0,0],4:[-.12*f,0,0]})}
 pul+=dt;if(arcos.visible){const u=arcos.material.uniforms,T_=pul/.42;u.t.value=T_;u.f.value=Math.max(0,1.25-T_);if(T_>=1)arcos.visible=false;else{if(arcos.meu){arcos.o.copy(H.p);arcos.o.y+=1.1;H.paira=H.est==='ar'?1:H.paira}if((vio-=dt)<0){vio=.045;traca(arcos.r)}}}
 // ---- cometa: investida que atravessa tudo no caminho
 PD.com=Math.max(0,(PD.com||0)-dt);if(k('come')&&E.come&&!PD.aC&&PD.com<=0){if(PD.n>=26){PD.n-=26;uso=0;PD.com=.55;PD.hit=new Set();const g=H.mira?.();cam.getWorldDirection(cm);if(g&&(b.copy(g.p).sub(H.p).normalize()).dot(cm)>.72)cm.copy(b);if(H.p.y-(H.piso||0)<2)cm.y=Math.max(cm.y,.08);cm.normalize();som.salto(1);som.pulso(.5);ondaEm(b.copy(H.p).setY(H.p.y+1),5,1);CAM.treme+=.05;H.ga=null}else som.vazio()}PD.aC=E.come;
 if(PD.com>0){H.est='ar';H.plan=1;H.t=.5;H.mort=H.pouso=0;H.inv=.2;H.v.copy(cm).multiplyScalar(96);H.sp=90;H.semp=.2;H.rumo=Math.atan2(cm.x,cm.z);for(let i=0;i<3;i++)solta(H.p.x+R(-.4,.4),H.p.y+1+R(-.5,.5),H.p.z+R(-.4,.4),H.v.x*.25+R(-3,3),H.v.y*.25+R(-3,3),H.v.z*.25+R(-3,3),.05,1,.35,-.05,8);for(const e of VESPAS)if(!e.morto&&!PD.hit.has(e)&&b.copy(e.p).sub(H.p).length()<e.r+2.6){PD.hit.add(e);queima(e,PD.come>1?5:3.5,b.copy(cm),1);TEMPO.para=.07;CAM.treme+=.06;som.golpe(1,1);fais(e.p,16,9);ondaEm(e.p,4,1)}if(H.nor.lengthSq()&&PD.com<.5){PD.com=0;H.v.multiplyScalar(.15)}if(PD.com<=dt)H.v.multiplyScalar(.45)}
 // ---- instante: o mundo fica lento, ele não
 PD.ins=Math.max(0,(PD.ins||0)-dt0);if(k('inst')&&E.inst&&!PD.aI){if(PD.ins>0)PD.ins=Math.min(PD.ins,.3);else if(PD.n>=40){PD.n-=40;uso=-1;PD.ins=5.5;som.instante(1);ondaEm(b.copy(H.p).setY(H.p.y+1),9,.8)}else som.vazio()}PD.aI=E.inst;const li=PD.ins>0&&ligado;TEMPO.w=mix(TEMPO.w??1,li?.24:1,1-Math.exp(-(li?10:4)*dt0));if(TEMPO.w>.995)TEMPO.w=1;
 // ---- supernova: recolhe a luz do ar e solta tudo
 if(k('nova')&&E.nova&&!PD.aN&&!(PD.nv>0)){if(PD.n>=85){PD.n=0;uso=-1;PD.nv=.75;som.carga()}else som.vazio()}PD.aN=E.nova;if(PD.nv>0){PD.nv-=dt;H.inv=.3;H.paira=1;if(H.est==='ar'||H.est==='voo')H.v.multiplyScalar(Math.exp(-6*dt));for(let i=0;i<5;i++){const w=R(6.28),y=R(-1,1),q=Math.sqrt(1-y*y),r=R(4,8);solta(H.p.x+Math.sin(w)*q*r,H.p.y+1+y*r,H.p.z+Math.cos(w)*q*r,-Math.sin(w)*q*r*3,-y*r*3,-Math.cos(w)*q*r*3,.05,1,.40,-.05,8)}if(PD.nv<=0){pulso(30,7,2);pre=.35;som.explode(1);CAM.treme+=.12;TEMPO.le=.5;if(!LUG.n)assusta(H.p.x,H.p.z,1)}}
 // energia volta sozinha
 if(uso>.7)PD.n=Math.min(100,PD.n+(uso>2?24:15)*dt0);const ba=$('enn');ba.style.width=PD.n+'%';$('ener').style.opacity=PD.n>99.5&&uso>1.5?0:1}
export const paraPoder=()=>{rk=seg=pre=0;PD.com=PD.ins=PD.nv=0;PD.n=100;PD.alvos.length=0;PD.aoPulsar=null;PD.ult=null;H.paira=0;TEMPO.w=1;PD.off=0;if(feixe){feixe.visible=arcos.visible=casca.visible=estr[0].visible=estr[1].visible=false;casca.material.uniforms.f.value=0}som.raio(0)};
