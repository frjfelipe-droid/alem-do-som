// o rio: ondas em textura que se repete, céu e prédios refletidos, espuma no cais e a esteira de quem passa voando baixo
import {T,U,GLF,cl,mix,suav} from '../../src/base.js';
import {PX,PZ,LX,NIV,PRED,noRio} from './planta.js';
import {LZ,CEU} from './luz.js';
import {MAIS} from '../../src/base.js';
import {fumo} from './fumo.js';
import {TP} from './tempo.js';
import {montaOnda,impacto,uOn,GON} from './onda.js';
const R=Math.random;
// ondas: soma de senos inteiros (fecha sem emenda); rg inclinação, b altura, a espuma fina
function ondas(){const n=256,h=new Float32Array(n*n),D=new Uint8Array(n*n*4);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<70;k++){const f=1+Math.floor(r()**1.7*22),a=r()*6.283,x=Math.round(Math.cos(a)*f),z=Math.round(Math.sin(a)*f),A=1/(Math.hypot(x,z)+1)**1.05,p=r()*6.283;if(!x&&!z)continue;for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]+=A*(1-Math.abs(Math.sin((i*x+j*z)/n*Math.PI+p))*1.6)}
 let a=1e9,b=-1e9;for(const v of h){a=Math.min(a,v);b=Math.max(b,v)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*4,g=(x,y)=>h[((y+n)%n)*n+(x+n)%n],k=26/(b-a)*.9;D[o]=cl(127.5+(g(i+1,j)-g(i-1,j))*k*20,0,255);D[o+1]=cl(127.5+(g(i,j+1)-g(i,j-1))*k*20,0,255);D[o+2]=(h[j*n+i]-a)/(b-a)*255;D[o+3]=255*r()}
 const t=new T.DataTexture(D,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// contorno dos prédios visto do rio, para o reflexo: altura por z, de cada margem
function contorno(){const n=420,D=new Uint8Array(n*2*4);for(let i=0;i<n;i++)for(let l=0;l<2;l++){let h=0,h2=0,c=[.4,.36,.3];for(const p of PRED){if(i<p.z0||i>p.z1)continue;if(l?p.x0<110:p.x1>230){if(p.h>h){h=p.h;c=p.tc}}h2=Math.max(h2,p.h)}const o=(l*n+i)*4;D[o]=h*2;D[o+1]=h2*2;D[o+2]=Math.sqrt(Math.min(1,(c[0]+c[1]+c[2])/3))*255;D[o+3]=255}const t=new T.DataTexture(D,n,2);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t}
let ag,fun,est,eg;const u={tO:{value:null},tC:{value:null}};
export function montaAgua(cena,re,leve){u.tO.value=ondas();u.tC.value=contorno();
 const FS=GLF+MAIS.fp+CEU+`uniform sampler2D tO,tC,tW,tM;uniform float uF,uMi;uniform vec4 uJ;uniform mat4 uMV;varying vec3 vO;
 void main(){vec3 v=vWP-cameraPosition;float D=length(v);v/=D;vec2 w=vWP.xz;
#ifdef LONGE
 if(uJ.w>.5&&max(abs(w.x-uJ.x),abs(w.y-uJ.y))<uJ.z*.5)discard;
#endif
 float X=w.x-${PX}.*floor(w.x/${PX}.);
  vec4 a=texture2D(tO,w/19.+uT*vec2(.017,.031)),b=texture2D(tO,w.yx/7.3+uT*vec2(-.045,.028)),c=texture2D(tO,w/61.-uT*vec2(.008,.013));vec2 s=((a.rg-.5)*1.1+(b.gr-.5)*.65*(1.-smoothstep(20.,260.,D))+(c.rg-.5)*1.1);s*=mix(1.,.34,smoothstep(60.,700.,D));
  float pe=1.-smoothstep(14.,46.,D);if(pe>0.)s+=((texture2D(tO,w/2.7+uT*vec2(.05,-.07)).rg-.5)*.55+(texture2D(tO,w.yx/1.05+uT*vec2(-.10,.08)).gr-.5)*.30)*pe;
  vec2 og=vec2(0.);float oh=0.,of=0.,oi=0.;
  #ifdef ONDA
  {vec2 q=(w-uJ.xy)/uJ.z+.5,e=min(q,1.-q)*uJ.z;float b=smoothstep(.5,8.,min(e.x,e.y)),t=.25/uJ.z;vec4 o=texture2D(tW,q);oh=o.r*b;of=o.b*b;float k=1.+abs(o.r)*.45;og=(vec2(texture2D(tW,q+vec2(t,0.)).r-texture2D(tW,q-vec2(t,0.)).r,texture2D(tW,q+vec2(0.,t)).r-texture2D(tW,q-vec2(0.,t)).r)/.5/(k*k)+vO.yz)*b;oi=length(og);}
  #endif
  vec3 n=normalize(vec3(-s.x*.42-og.x,1.,-s.y*.42-og.y));if(dot(n,v)>0.)n=normalize(mix(n,-v,.55));
  float so=solLonge(vWP)*sombraNuv(vWP);if(uChu>.05&&D<60.){vec2 g=vec2(0.);for(int i=0;i<2;i++){vec2 p=w*(i==0?1.9:2.9)+float(i)*3.3,c=floor(p);float h=hs(vec3(c,float(i)+2.)),t=fract(uT*(1.2+h*.5)+h*7.);vec2 f=fract(p)-.5-(vec2(h,fract(h*17.3))-.5)*.45;float d=length(f)+1e-4,e=(d-t*.42)*14.;g+=f/d*sin(clamp(e,-3.14,3.14))*exp(-e*e*.35)*(1.-t);}n=normalize(n+vec3(g.x,0.,g.y)*uChu*.42*(1.-smoothstep(20.,60.,D)));}vec3 r=reflect(v,n);r.y=abs(r.y)+.012;r=normalize(r);float fr=.022+.978*pow(clamp(1.-max(dot(-v,n),0.),0.,1.),5.);fr=min(fr,.80);
  vec3 cs=ceuDe(r,2.+2.*smoothstep(100.,600.,D));float hz=1.-exp(-uNeb*2.2*exp(-r.y*13.));cs=mix(cs,uHz,hz);
  // prédios no reflexo: o raio até a margem
  if(uF<.5){float dir=r.x>0.?1.:0.,dx=dir>.5?${PX+52}.-X:X-278.;float t=dx/max(abs(r.x),.02);float y=r.y*t,z=w.y+r.z*t;vec4 q=texture2D(tC,vec2(z/${PZ}.,dir>.5?.75:.25));float H=q.r*127.5;float k=smoothstep(H+1.5,H-1.5,y)*step(.5,H);vec3 pc=vec3(1.,.9,.78)*q.b*q.b*(dir>.5?1.05:.42);pc*=.72+.28*step(.45,fract(y/3.6))*step(.4,fract(z/3.));float o=exp(-t*.0016*uNeb);pc=mix(uHz,pc,o);cs=mix(cs,pc,k*.9);}
  // espelho de verdade: herói e barcos, tremendo com a onda
  if(uMi>.5){vec4 m=uMV*vec4(w.x+n.x*1.5,${NIV},w.y+n.z*1.5,1.);if(m.w>0.){vec2 q=m.xy/m.w*.5+.5;if(q.x>.002&&q.y>.002&&q.x<.998&&q.y<.998){vec4 e=texture2D(tM,q);e.a=clamp(e.a,0.,1.);cs=cs*(1.-e.a)+min(max(e.rgb,0.),vec3(12.));fr=mix(fr,max(fr,.20),e.a);}}}
  vec3 fd=mix(vec3(.010,.052,.060),vec3(.030,.115,.105),clamp(.35+a.b*.5+s.x*.6,0.,1.))*(.55+.75*so);float cr=pow(max(dot(v,uSol)*.5+.5,0.),3.)*a.b;fd+=vec3(.012,.060,.050)*cr*so;
  fd+=vec3(.012,.105,.090)*clamp(oh*.85+oi*.35,0.,1.)*(.25+so);// crista fina deixa a luz passar
  fd*=1.-.35*clamp(-oh*.9,0.,1.);vec3 col=mix(fd,cs,fr);vec3 h=normalize(uSol-v);float nh=max(dot(n,h),0.);col+=uSoC*so*(pow(nh,420.)*9.+pow(nh,60.)*.22)*(.3+fr);
  if(uF<.5){float dm=min(X-${LX}.,${PX}.-X);float e=a.a*.0+(1.-smoothstep(.0,2.6,dm+(a.b-.5)*3.+sin(uT*.8+w.y*.3)*.5));col=mix(col,vec3(.62,.68,.69)*(.4+.75*so),e*.55*smoothstep(.35,.75,b.b));}
  float cp=smoothstep(.74,.92,a.b*.55+c.b*.55)*smoothstep(.45,.8,b.b)*(1.-smoothstep(60.,500.,D));col=mix(col,vec3(.70,.76,.78)*(.4+.7*so),cp*.45);
  #ifdef ONDA
  {float g=texture2D(tO,w/1.35+uT*vec2(.02,-.015)+s*.02).b,g2=texture2D(tO,w.yx/.52-uT*vec2(.03,.02)).b,cr=smoothstep(.45,1.1,oi)*smoothstep(.12,.6,oh),es=clamp(of*1.15+cr*.6,0.,1.);float il=smoothstep(.92-.55*es,1.12-.45*es,g*.62+g2*.55);col=mix(col,vec3(.16,.30,.29)*(.4+.75*so),es*.28);col=mix(col,vec3(.74,.81,.83)*(.42+.75*so),il*min(1.,es*1.5)*.92);}
  #endif
  vec4 f=nevoa(vWP);gl_FragColor=vec4(limpo(col,vec3(.05,.1,.12))*f.a+f.rgb,1.);}`;
 const mk=(f,d)=>new T.ShaderMaterial({defines:d||{},uniforms:{...U,...LZ,...u,...uOn,uF:{value:f}},vertexShader:d?.ONDA?GON+'varying vec3 vWP,vO;void main(){vWP=(modelMatrix*vec4(position,1.)).xyz;vO=bal(vWP.xz);vWP.y+=ondaY(vWP.xz);gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}':'varying vec3 vWP,vO;void main(){vO=vec3(0.);vWP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}',fragmentShader:FS});
 ag=[];const g=new T.PlaneGeometry(PX-LX,PZ*6,6,24).rotateX(-Math.PI/2).translate(LX+(PX-LX)/2,NIV,PZ/2),m=mk(0,{LONGE:1});montaOnda(re,cena,leve,mk(0,{ONDA:1}),{px:PX,lx:LX,niv:()=>NIV,rio:noRio,chuva:()=>TP.cai,un:{},perto:x=>{x-=PX*Math.floor(x/PX);return x>LX-22||x<8},parede:`bool parede(ivec2 p){float x=lugar(p).x;return x-${PX}.*floor(x/${PX}.)<${LX}.;}`});for(let i=-2;i<=2;i++){const o=new T.Mesh(g,m);o.userData.a=i;cena.add(o);ag.push(o)}
 fun=new T.Mesh(new T.RingGeometry(700,2150,48,6).rotateX(-Math.PI/2),mk(1));fun.position.y=NIV-7;cena.add(fun);
 // esteira: duas faixas de espuma que se abrem
 const n=NE*4;eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));eg.setAttribute('k',new T.BufferAttribute(new Float32Array(n*3),3));const I=[];for(let l=0;l<2;l++)for(let i=0;i<NE-1;i++){const o=l*NE*2+i*2;I.push(o,o+1,o+3,o,o+3,o+2)}eg.setIndex(I);
 est=new T.Mesh(eg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...U,...LZ,...u,...uOn},vertexShader:GON+'attribute vec3 k;varying vec3 K,vWP;void main(){K=k;vWP=position;vWP.y+=ondaY(vWP.xz);vec3 p=vWP+normalize(cameraPosition-vWP)*.30;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:GLF+MAIS.fp+`uniform sampler2D tO;varying vec3 K;void main(){float e=1.-K.x*K.x;vec2 w=vWP.xz;float n=texture2D(tO,w/5.3+K.z*.03).b*.34+texture2D(tO,w.yx/1.9-K.z*.05).b*.36+texture2D(tO,w/.67+K.z*.04).b*.30,q=e*K.y/(1.+K.z*.55);float a=smoothstep(.80-.44*q,1.02-.40*q,n+.10*e)*min(1.,K.y*1.6)*smoothstep(0.,.55,e)*.85;if(a<.01)discard;vec3 c=vec3(.80,.87,.89)*(.42+.70*solLonge(vWP));vec4 f=nevoa(vWP);gl_FragColor=vec4(c*f.a+f.rgb,a*.95);}`}));est.frustumCulled=false;est.renderOrder=2;cena.add(est)}
const NE=80,ES=[];let gota=0;
export function andaAgua(cam){const ia=Math.round((cam.position.x-LX-115)/PX),b=Math.round((cam.position.z-PZ/2)/PZ);for(const o of ag)o.position.set((ia+o.userData.a)*PX,0,b*PZ);fun.position.x=cam.position.x;fun.position.z=cam.position.z}
export function passoAgua(dt,H,som,tremor){const rio=noRio(H.p.x),V=H.v.length(),h=H.p.y-NIV,f=rio&&H.est!=='chao'?suav(8.5,1.6,h)*suav(9,30,V):0;for(const e of ES){e.i+=dt}while(ES.length&&ES.at(-1).i>5)ES.pop();
 if(rio){const dx=H.v.x/Math.max(V,1),dz=H.v.z/Math.max(V,1),l=ES[0];if(f>.02||l&&l.f>0&&l.i<.3){if(!l||Math.hypot(H.p.x+dx*2.2-l.x,H.p.z+dz*2.2-l.z)>1.6){ES.unshift({x:H.p.x+dx*2.2,z:H.p.z+dz*2.2,dx,dz,f,i:0});if(ES.length>NE)ES.pop()}}
  if(f>.05){gota+=dt*f*95;while(gota>1){gota--;const s=R()<.5?-1:1,o=.5+R()*.8;{const q=R()*3-1.2,l=3+R()*6;fumo(H.p.x+dx*q+dz*s*o,NIV+.1,H.p.z+dz*q-dx*s*o,dz*s*l+dx*V*.72,2+R()*5*f,-dx*s*l+dz*V*.72,.35+R()*.5,.6+R()*.6,1,.85,2.6)}}}}
 if(rio&&H.p.y<NIV+.30&&H.v.y<=.01){// encostou: a água estoura e ele sobe de volta para o ar
  const k=cl(-H.v.y/38+V/110,.15,1);H.p.y=NIV+.32;splash(H.p.x,H.p.z,k,H.v);H.v.y=Math.max(5,-H.v.y*.22);H.v.x*=.72;H.v.z*=.72;H.est='voo';H.t=.9;H.pouso=0;H.mort=0;som.tchibum(k);tremor(.05*k);H.ev.length=0}
 const P=eg.attributes.position.array,K=eg.attributes.k.array;for(let l=0;l<2;l++)for(let i=0;i<NE;i++){const e=ES[Math.min(i,ES.length-1)],o=(l*NE*2+i*2)*3;if(!e){K[o+1]=K[o+4]=0;continue}const s=l?1:-1,ab=.55+e.i*2.4+1.1*(1-Math.exp(-e.i*3)),w=.5+e.i*.75,q=i<ES.length?e.f*Math.max(0,1-e.i/5):0;for(let j=0;j<2;j++){const t=ab+(j?w:-w*.7);P[o+j*3]=e.x+e.dz*s*t;P[o+j*3+1]=NIV+.05;P[o+j*3+2]=e.z-e.dx*s*t;K[o+j*3]=j?1:-1;K[o+j*3+1]=i?q:q*.3;K[o+j*3+2]=e.i}}eg.attributes.position.needsUpdate=eg.attributes.k.needsUpdate=true;est.visible=ES.length>1}
export function splash(x,z,k,v){impacto(x,z,k);for(let i=0;i<14+k*46;i++){const a=R()*6.283,r=(1+R()*7)*(.4+k),c=i%3===0;fumo(x+Math.sin(a)*.5,NIV+.2,z+Math.cos(a)*.5,Math.sin(a)*r*(c?.3:1)+(v?.x||0)*.18,(c?7+R()*11:2+R()*7)*(.35+k*.75),Math.cos(a)*r*(c?.3:1)+(v?.z||0)*.18,.45+R()*.8,.8+R()*.9,1,.95,2.6)}}
