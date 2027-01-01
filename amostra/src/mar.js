// a cidade da história é uma ilha: o mar em volta, o cais, as garagens onde as ruas acabam, barcos, gaivotas e a costa no horizonte
import {T,U,GLF,LUG,BX,BZ,RUA,PASSEIO,ILH,noMar,naIlha,cl,mix,suav} from './base.js';
import {Malha,matCid,matCalc} from './cidade.js';
import {uOn,impacto} from '../dia/src/onda.js';
import {fumo} from '../dia/src/fumo.js';
import {vale} from './ver.js';
import {som} from './som.js';
export const NIV=-2.4,MAR={g:null,mares:[],vezes:0};
const {x0,x1,z0,z1,E}=ILH,PI=Math.PI,R=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const uSolM={value:V(0,1,0)},uLum={value:new T.Color(1,1,1)};
const HZ=`vec3 hzM(){return uDia<.5?vec3(.088,.092,.100):uHz*.92+uSoC*uTar*.05;}`;
const matMar=()=>new T.ShaderMaterial({uniforms:{...U,...uOn,uSolM,uLum},vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}',fragmentShader:GLF+HZ+`uniform sampler2D uRef,tW;uniform float uRefK;uniform vec2 uRes;uniform vec4 uJ;uniform vec3 uSolM,uLum;
 vec3 ceuM(vec3 r){float y=max(r.y,0.);if(uDia<.5)return mix(mix(vec3(.034,.068,.088),vec3(.008,.015,.030),smoothstep(0.,.55,y)),vec3(.125,.088,.060),exp(-y*9.)*.7);return mix(uHz,uZe,smoothstep(0.,.62,y))+uSoC*exp(-(1.-max(dot(r,uSol),0.))*9.)*.30;}
 void main(){vec3 v=vWP-cameraPosition;float D=length(v);v/=max(D,.01);vec2 w=vWP.xz;float dia=step(.5,uDia);
  // ondas em três tamanhos; as pequenas somem com a distância, para não cintilar
  float p1=(1.-smoothstep(300.,1300.,D))*mix(1.,.30,smoothstep(25.,130.,cameraPosition.y))*(.35+.9*rn(w*.008+3.)),p2=1.-smoothstep(60.,360.,D),p3=1.-smoothstep(14.,80.,D);vec2 s=vec2(0.);
  float f1=dot(w,vec2(.105,.062))+uT*.9+rn(w*.021)*5.,f2=dot(w,vec2(-.071,.135))+uT*1.15+rn(w*.027+7.)*5.;s+=(vec2(.105,.062)*cos(f1)+vec2(-.071,.135)*cos(f2))*1.1*p1;
  s+=(vec2(rn(w*.42+vec2(uT*.35,uT*.12)),rn(w*.46-vec2(uT*.28,uT*.2)+9.))-.5)*.62*p2;s+=(vec2(rn(w*1.7+uT*.9),rn(w*1.9-uT*.8+4.))-.5)*.44*p3;
  float es=0.,al=sin(f1)*.5+sin(f2)*.5;{vec2 a=(w-uJ.xy)/uJ.z+.5,e=min(a,1.-a)*uJ.z;float b=uJ.w*smoothstep(.5,6.,min(e.x,e.y));if(b>0.){float t=.25/uJ.z;vec4 m=texture2D(tW,a);vec2 oj=vec2(texture2D(tW,a-vec2(t,0.)).r-texture2D(tW,a+vec2(t,0.)).r,texture2D(tW,a-vec2(0.,t)).r-texture2D(tW,a+vec2(0.,t)).r)*5.*b;oj*=min(1.,2.6/max(length(oj),.01));s-=oj;es=m.b*b;}}
  vec3 n=normalize(vec3(-s.x,1.,-s.y));vec3 r=reflect(v,n);r.y=abs(r.y)+.01;r=normalize(r);float fr=.022+.978*pow(clamp(1.-max(dot(-v,n),0.),0.,1.),5.);fr=min(fr,.82);
  vec3 cs=ceuM(r);if(uRefK>.01){vec3 q=min(texture2D(uRef,gl_FragCoord.xy/uRes+clamp(s,-1.,1.)*vec2(.05,.10)).rgb,vec3(4.));cs=mix(cs,limpo(q,cs),uRefK*(1.-smoothstep(140.,420.,D)));}
  vec3 lz=dia>.5?uLum:vec3(.11,.13,.17);
  vec3 fd=mix(vec3(.007,.036,.062),vec3(.016,.085,.112),clamp(.40+al*.28+s.x*.4,0.,1.))*lz;vec3 col=mix(fd,cs,fr);
  vec3 h=normalize(uSolM-v);float nh=max(dot(n,h),0.);vec3 cl_=dia>.5?uSoC:vec3(.50,.60,.74);col+=cl_*(pow(nh,380.)*(dia>.5?7.:2.2)+pow(nh,50.)*(dia>.5?.16:.07))*(.3+fr);
  // espuma: beira do cais, crista das ondas e rastro de quem passa
  vec2 q=max(vec2(${x0-E}.,${z0-E}.)-w,w-vec2(${x1+E}.,${z1+E}.));float bd=max(q.x,q.y),g=rn(w*1.3+uT*.25)*.55+rn(w*3.7-uT*.4)*.45,ei=(1.-smoothstep(0.,3.4,bd+(rn(w*.35)-.5)*3.+sin(uT*.8+(w.x+w.y)*.12)*.8))*smoothstep(.40,.72,g);
  float cr=smoothstep(.72,.95,al*.5+.5)*smoothstep(.50,.80,rn(w*.16+uT*.05))*smoothstep(.52,.78,g)*p2;float et=clamp(max(ei*.75,max(cr*.5,smoothstep(.75-.6*es,1.05-.5*es,g+.2)*min(1.,es*1.6))),0.,1.);
  col=mix(col,vec3(.72,.79,.82)*(dia>.5?lz*.95:vec3(.20,.22,.26)),et);
  vec4 f=nevoa(vWP);col=limpo(col,vec3(.03,.06,.08))*f.a+f.rgb;col=mix(col,hzM(),smoothstep(700.,2100.,D)*.94);gl_FragColor=vec4(col,1.);}`});
// a costa ao longe: serra em duas camadas e uma cidade pequena com luzes; é só uma faixa pintada, não pesa nada
const matCosta=()=>new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{...U},vertexShader:'varying vec3 vWP;varying vec2 u;void main(){u=uv;vWP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}',fragmentShader:GLF+HZ+`varying vec2 u;float hh(float x){return fract(sin(x*12.9898)*43758.5453);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hh(i),hh(i+1.),f);}
 void main(){float a=u.x*400.,y=u.y,vo=smoothstep(.30,.62,ns(u.x*9.+3.));
  float s1=(.16+.42*ns(a*.045)+.13*ns(a*.17)+.035*ns(a*.9))*vo,s2=(.05+.20*ns(a*.09+40.)+.06*ns(a*.4+9.))*vo;
  float c=floor(a*2.2),ce=smoothstep(.55,.80,ns(u.x*13.+20.))*vo,pr=(.04+.26*hh(c)*hh(c+7.))*ce*step(.12,fract(a*2.2));
  vec3 hz=hzM();float dia=step(.5,uDia);vec3 lon=mix(vec3(.052,.060,.074),hz*.80+uZe*.06,dia),per=mix(vec3(.030,.037,.048),hz*.60+uZe*.07,dia);
  float A=smoothstep(s1+.012,s1-.012,y)*step(.001,s1);vec3 k=lon;float b=smoothstep(s2+.01,s2-.01,y)*step(.001,s2);k=mix(k,per,b);A=max(A,b);float p=step(y,pr);k=mix(k,per*.8,p);A=max(A,p);
  vec2 g=floor(vec2(a*11.,y*70.));float lu=step(.62,hh(g.x*1.7+g.y*31.3))*step(.3,fract(a*11.))*step(.35,fract(y*70.));k+=(1.-dia)*vec3(1.,.70,.38)*lu*(p*.55+step(y,.045)*step(.80,hh(g.x+3.))*vo*.5);
  k=mix(k,hz,exp(-y*9.)*.55);A*=mix(.18,1.,max(dia,smoothstep(12.,55.,cameraPosition.y)));if(A<.01)discard;gl_FragColor=vec4(k,A);}`});
// ---- cais
const cor=(r,g,b)=>[r,g,b];
function faixa(m,f){// uma calçada por quarteirão, dos quatro lados, com as ruas passando entre elas
 const p=RUA-PASSEIO,g=[17,17,17,0],t=cor(.92,.90,.90),laje=(a,b,c,d)=>{m.topo(a,b,c,d,.16,g,t,3);for(const[A,B,C,D]of[[a,d,c,d],[c,b,a,b],[c,d,c,b],[a,b,a,d]])m.parede(A,B,C,D,0,.16,0,Math.max(1,Math.hypot(C-A,D-B)/3),0,.05,g,cor(1.1,1.1,1.1))};
 const X=[],Z=[];for(let x=x0;x<x1;x+=BX)X.push([x+p,x+BX-p]);for(let z=z0;z<z1;z+=BZ)Z.push([z+p,z+BZ-p]);const cx=[[x0-E,x0-p],...X,[x1+p,x1+E]];
 if(f===0)for(const[a,b]of cx)laje(a,z0-E,b,z0-p);if(f===1)for(const[a,b]of cx)laje(a,z1+p,b,z1+E);if(f===2)for(const[a,b]of Z)laje(x0-E,a,x0-p,b);if(f===3)for(const[a,b]of Z)laje(x1+p,a,x1+E,b)}
function muro(m,f){const a=x0-E,b=x1+E,c=z0-E,d=z1+E,k=cor(.62,.60,.58),fe=cor(.30,.33,.38),P=f===0?[b,c,a,c]:f===1?[a,d,b,d]:f===2?[a,c,a,d]:[b,d,b,c],[p,q,r,s]=P,L=Math.hypot(r-p,s-q);m.parede(p,q,r,s,NIV-1.6,.42,0,L/3,0,1.4,[15,15,15,0],k);
 const h=f<2,t=.5,A=h?[Math.min(p,r),f?q-t:q,Math.max(p,r),f?q:q+t]:[f===2?p:p-t,Math.min(q,s),f===2?p+t:p,Math.max(q,s)];m.topo(A[0],A[1],A[2],A[3],.42,[15,15,15,0],cor(.8,.78,.75));const o=f===0?[A[2],A[3],A[0],A[3]]:f===1?[A[0],A[1],A[2],A[1]]:f===2?[A[2],A[3],A[2],A[1]]:[A[0],A[1],A[0],A[3]];
 {const i=f===0?[A[0],A[3],A[2],A[3]]:f===1?[A[2],A[1],A[0],A[1]]:f===2?[A[2],A[3],A[2],A[1]]:[A[0],A[1],A[0],A[3]];m.parede(...i,0,.42,0,L/3,0,.14,[15,15,15,0],k)}
 // guarda-corpo, poste sim poste não com uma luz baixa
 const n=Math.round(L/4);for(let i=0;i<=n;i++){const u=i/n,x=mix(p,r,u)+(h?0:f===2?.25:-.25),z=mix(q,s,u)+(h?(f?-.25:.25):0);m.caixa(x-.04,x+.04,.42,1.32,z-.04,z+.04,14,fe)}for(const y of[.85,1.32]){const x=h?0:f===2?.25:-.25,z=h?(f?-.25:.25):0;m.viga(V(p+x,y,q+z),V(r+x,y,s+z),.035,14,fe)}}
// garagem no fim de cada rua: é por ela que os carros entram e saem da ilha
export const GAR=[];
function garagens(m){const W=5.6,A=13,B=22,H_=3.9,c=cor(.80,.78,.76),pt=[14,14,14,0],um=(x,z,dx,dz)=>{const q=(l,d)=>[x+dx*d+dz*l,z+dz*d-dx*l],a=q(-W,A),b=q(W,B),X0=Math.min(a[0],b[0]),X1=Math.max(a[0],b[0]),Z0=Math.min(a[1],b[1]),Z1=Math.max(a[1],b[1]);m.caixa(X0,X1,0,H_,Z0,Z1,15,c);m.caixa(X0-.15,X1+.15,H_,H_+.35,Z0-.15,Z1+.15,15,cor(1,.98,.94));
  const ps=(l0,l1,y0,y1,e,inf,t)=>{let i=q(l0,A-e),j=q(l1,A-e);const no=[-dx,0,-dz];// vista de quem vem da rua
   const s=(j[0]-i[0])*-dz-(j[1]-i[1])*-dx;if(s<0)[i,j]=[j,i];m.quad([i[0],y0,i[1]],[j[0],y0,j[1]],[j[0],y1,j[1]],[i[0],y1,i[1]],no,[0,0,1,0,1,1,0,1],inf,t)};
  ps(-4.7,4.7,.0,3.05,.03,pt,cor(.004,.004,.005));ps(-4.7,4.7,3.05,3.16,.05,[-3,-3,0,0],cor(1.5,1.0,.55));ps(-.06,.06,0,3.05,.05,pt,cor(.9,.75,.2));GAR.push({x0:X0,x1:X1,z0:Z0,z1:Z1,h:H_+.35,bx:1,B:{},ci:[]})};
 for(let x=x0;x<=x1;x+=BX){um(x,z0,0,-1);um(x,z1,0,1)}for(let z=z0;z<=z1;z+=BZ){um(x0,z,-1,0);um(x1,z,1,0)}ILH.gar=GAR}
// ---- barcos
function casco(m,L,c,d){for(let i=0;i<L.length-1;i++){const[a,w,h]=L[i],[b,v,k]=L[i+1];for(const s of[1,-1]){const A=[s*w,h,a],B=[s*v,k,b],C=[s*v*.72,-.7,b],D=[s*w*.72,-.7,a],n=[s*.95,.2,(w-v)/Math.max(.1,b-a)],u=[0,0,1,0,1,1,0,1];s>0?m.quad(B,A,D,C,n,u,[14,14,14,0],c):m.quad(A,B,C,D,n,u,[14,14,14,0],c)}m.quad([-w,h,a],[w,h,a],[v,k,b],[-v,k,b],[0,1,0],[0,0,1,0,1,1,0,1],[22,22,22,0],d);m.quad([v,k,b],[w,h,a],[-w,h,a],[-v,k,b],[0,1,0],[0,0,1,0,1,1,0,1],[22,22,22,0],d)}{const[a,w,h]=L[0];m.quad([w,h,a],[-w,h,a],[-w*.72,-.7,a],[w*.72,-.7,a],[0,0,-1],[0,0,1,0,1,1,0,1],[14,14,14,0],c)}}
function veleiro(k){const m=new Malha();casco(m,[[-4.6,1,.95],[-2,1.4,.88],[1.5,1.2,.95],[3.8,.5,1.08],[4.8,.05,1.18]],k?[.5,.10,.09]:[3,3,3.1],[1,.9,.75]);m.caixa(-.75,.75,.85,1.4,-1.4,1.7,17,[3,3,3.2]);m.viga(V(0,.8,.9),V(0,12,.9),.06,14,[2,2,2.1]);m.viga(V(0,1.95,.9),V(0,2,-3.9),.05,14,[2,2,2.1]);const ve=(a,b,c,n)=>{for(const s of[1,-1])m.quad(...(s>0?[a,b,c,c]:[b,a,c,c]),[n[0]*s,n[1],n[2]*s],[0,0,1,0,.5,1,.5,1],[18,18,18,0],[8,7.6,7])};ve([0,2.1,.8],[.75,2.1,-3.8],[.1,11.7,.8],[1,.1,.15]);ve([0,1.4,4.6],[.55,1.5,1.1],[.1,10.4,1],[1,.1,-.2]);m.caixa(-.76,.76,1.1,1.25,-1,1.2,-3,[.30,.21,.10]);return m}
function balsa(){const m=new Malha(),L=[[-15,2.6,1.7],[-12,4.2,1.6],[7,4.2,1.7],[12.5,3.2,1.8],[15.6,.4,2.1]];casco(m,L,[.95,.24,.08],[1,1,1.05]);m.caixa(-3.4,3.4,1.7,4.1,-11,9,17,[3,3,3.2]);m.caixa(-3.7,3.7,4.1,4.25,-11.6,9.6,14,[2,2,2]);m.caixa(-2.9,2.9,4.25,6.4,-9,7,17,[2.8,2.8,3]);m.caixa(-1.5,1.5,6.4,8.2,3,6.6,17,[3,3,3.2]);m.cil(-1.1,6.4,9.2,-5,.42,14,[1.2,.3,.1],12,.38);m.cil(1.1,6.4,9.2,-5,.42,14,[1.2,.3,.1],12,.38);for(const[w,y,a,b]of[[3.42,2.5,-10,8.4],[2.92,5,-8.2,6.4]])for(let z=a;z<b;z+=1.5)for(const s of[1,-1]){const x=s*w,p=[x,y,z],q=[x,y,z+1.05];m.quad(...(s>0?[q,p,[x,y+.95,z],[x,y+.95,z+1.05]]:[p,q,[x,y+.95,z+1.05],[x,y+.95,z]]),[s,0,0],[0,0,1,0,1,1,0,1],[-3,-3,0,0],[.75,.50,.24])}return m}
const BAR=[];let gai=null,mar,costa;const GA=[];
export function montaMar(gc,leve){const g=MAR.g=new T.Group();gc.add(g);const mt=matMar(),L=3600,cx=(x0+x1)/2,cz=(z0+z1)/2,A=x0-E,B=x1+E,C=z0-E,D=z1+E;
 mar=[];for(const[a,b,c,d]of[[cx-L,cx+L,cz-L,C],[cx-L,cx+L,D,cz+L],[cx-L,A,C,D],[B,cx+L,C,D]]){const o=new T.Mesh(new T.PlaneGeometry(b-a,d-c).rotateX(-PI/2).translate((a+b)/2,NIV,(c+d)/2),mt);o.renderOrder=-1;g.add(o);mar.push(o)}
 costa=new T.Mesh(new T.CylinderGeometry(2000,2000,230,96,1,true).translate(0,115+NIV-3,0),matCosta());costa.frustumCulled=false;costa.renderOrder=-8;g.add(costa);
 for(let f=0;f<4;f++){const m=new Malha();faixa(m,f);const o=new T.Mesh(m.geo(),matCalc);o.receiveShadow=true;g.add(o);mar.push(o);const q=new Malha();muro(q,f);const w=new T.Mesh(q.geo(),matCid);w.receiveShadow=true;g.add(w)}
 {const m=new Malha();garagens(m);const o=new T.Mesh(m.geo(),matCid);o.castShadow=o.receiveShadow=true;g.add(o)}
 const G=[veleiro(0),veleiro(1),balsa()].map(m=>m.geo());for(let i=0;i<8;i++){const t=i%4===3?2:i%2,o=new T.Mesh(G[t],matCid);g.add(o);BAR.push({o,t,l:i%4,s:R(),d:60+(i*53)%170+(t===2?40:0),v:t===2?5.5:2.6,k:i*.37%1})}
 // gaivotas: duas asas que batem, em bando perto do cais
 const n=leve?16:28,ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,.32,0,0,-.22,.42,0,0, .42,0,.12,.42,0,-.10,1.0,0,-.16, 0,0,-.22,0,0,.32,-.42,0,0, -.42,0,-.10,-.42,0,.12,-1.0,0,-.16, -.07,0,.4,.07,0,.4,0,.02,-.5, .42,0,.12,0,0,.25,0,0,-.18, .42,0,.12,0,0,-.18,.42,0,-.10, -.42,0,.12,0,0,-.18,0,0,.25, -.42,0,.12,-.42,0,-.10,0,0,-.18]),3));gai=new T.InstancedMesh(ge,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,uLum},vertexShader:'uniform float uT;varying vec3 vWP;varying float A;void main(){vec3 p=position;float f=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21,b=sin(uT*7.+f)*smoothstep(-.3,.5,sin(uT*.7+f*3.));A=abs(p.x);p.y+=abs(p.x)*(.18+b*.62)-A*A*.16;vWP=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}',fragmentShader:GLF+'varying float A;uniform vec3 uLum;void main(){vec3 c=mix(vec3(.82,.84,.86),vec3(.12,.13,.15),smoothstep(.72,.86,A))*uLum;vec4 f=nevoa(vWP);gl_FragColor=vec4(c*f.a+f.rgb,1.);}'}),n);gai.frustumCulled=false;gai.count=0;g.add(gai);for(let i=0;i<n;i++)GA.push({a:R()*6.28,r:8+R()*22,h:6+R()*20,v:(.25+R()*.25)*(R()<.5?-1:1)});
 return mar}
const m4=new T.Matrix4(),q=new T.Quaternion(),s=V(1,1,1),p=V(),e_=new T.Euler(),cen=V(),beira=V();
// ponto da beira mais perto
const naBeira=(x,z,o)=>{const a=cl(x,x0-E,x1+E),b=cl(z,z0-E,z1+E);if(a!==x||b!==z)return o.set(a,0,b);const d=[a-x0+E,x1+E-a,b-z0+E,z1+E-b],i=d.indexOf(Math.min(...d));return o.set(i===0?x0-E:i===1?x1+E:a,0,i===2?z0-E:i===3?z1+E:b)};
export const LIM=620;
export function passoMar(dt,H,cam,LD,solta,A){uSolM.value.copy(LUG.dia?U.uSol.value:LD);const so=U.uSoC.value;if(LUG.dia)uLum.value.setRGB(.42+so.r*.42,.45+so.g*.42,.50+so.b*.42);else uLum.value.setRGB(.10,.12,.15);costa.position.set(cam.position.x*.72,0,cam.position.z*.72);
 const t=U.uT.value;for(const b of BAR){const W=x1-x0+2*E+2*b.d,D=z1-z0+2*E+2*b.d,P=2*(W+D);let u=((b.k+t*b.v/P)%1)*P,x,z,r;const a=x0-E-b.d,c=z0-E-b.d;if(u<W){x=a+u;z=c;r=PI/2}else if((u-=W)<D){x=a+W;z=c+u;r=0}else if((u-=D)<W){x=a+W-u;z=c+D;r=-PI/2}else{u-=W;x=a;z=c+D-u;r=PI}const g=b.t===2?.35:1;b.r=b.r==null?r:b.r+Math.atan2(Math.sin(r-b.r),Math.cos(r-b.r))*(1-Math.exp(-.35*dt));b.o.visible=vale(x,4,z,b.t===2?18:9,8);b.o.position.set(x,NIV+Math.sin(t*1.1+b.k*20)*.10*g,z);b.o.rotation.set(Math.sin(t*.9+b.k*9)*.03*g,b.r,Math.sin(t*.7+b.k*30)*.05*g-(b.t<2?.09:0),'YXZ')}
 naBeira(H.p.x,H.p.z,beira);const db=Math.hypot(H.p.x-beira.x,H.p.z-beira.z),fora=noMar(H.p.x,H.p.z);if(gai){const on=LUG.dia&&(db<150||fora);gai.visible=on;if(on){if(cen.distanceTo(beira)>70)cen.copy(beira);cen.lerp(beira,1-Math.exp(-.25*dt));let k=0;for(const g of GA){g.a+=g.v*dt;p.set(cen.x+Math.cos(g.a)*g.r,g.h+Math.sin(t*.5+g.a*3)*1.5,cen.z+Math.sin(g.a)*g.r*1.3);e_.set(0,Math.atan2(-Math.sin(g.a)*g.v,Math.cos(g.a)*1.3*g.v),-Math.sign(g.v)*.25,'YXZ');gai.setMatrixAt(k++,m4.compose(p,q.setFromEuler(e_),s))}gai.count=k;gai.instanceMatrix.needsUpdate=true}}
 som.amb(0,(fora?.20:.14*suav(110,10,db))*suav(90,20,H.p.y),0,dt,0);
 if(cam.position.y<NIV+.45&&noMar(cam.position.x,cam.position.z))cam.position.y=NIV+.45;
 if(!dt||A.filme||H.est==='livre')return;
 // o Rubro não voa: a beira do cais o segura
 if(A.preso){const x=cl(H.p.x,x0-E+1,x1+E-1),z=cl(H.p.z,z0-E+1,z1+E-1);if(x!==H.p.x){H.p.x=x;H.v.x=0}if(z!==H.p.z){H.p.z=z;H.v.z=0}return}
 // longe demais da ilha: o vento o segura, sem parede
 {const x=cl(H.p.x,x0-LIM,x1+LIM),z=cl(H.p.z,z0-LIM,z1+LIM),k=1-Math.exp(-4*dt);if(x!==H.p.x){H.p.x=mix(H.p.x,x,k);H.v.x*=1-k}if(z!==H.p.z){H.p.z=mix(H.p.z,z,k);H.v.z*=1-k}}
 if(!fora)return;const v=Math.hypot(H.v.x,H.v.z),h=H.p.y-NIV;
 if(h<6&&v>12){const f=1-h/6,dx=H.v.x/v,dz=H.v.z/v;for(let i=0;i<Math.min(6,dt*150*f*Math.min(1,v/30));i++){const l=R()<.5?-1:1,o=.4+R()*.9,k=2.5+R()*5;fumo(H.p.x+dz*l*o,NIV+.1,H.p.z-dx*l*o,dz*l*k+H.v.x*.6,1.5+R()*4.5*f,-dx*l*k+H.v.z*.6,.3+R()*.5,.5+R()*.6,1,.85,2.6)}}
 if(h<.35&&H.v.y<=.01&&v<14&&(H.v.y>-1.2||t-(MAR.ul??-9)<1.2)){H.p.y=NIV+.36;H.v.y=.6;if(H.est==='ar'||H.est==='chao'){H.est='voo';H.t=.9}H.ev.length=0;return}
 if(h<.35&&H.v.y<=.01){const k=cl(-H.v.y/38+v/110,.15,1);MAR.vezes++;MAR.ul=t;H.p.y=NIV+.36;impacto(H.p.x,H.p.z,k);for(let i=0;i<14+k*44;i++){const a=R()*6.283,r=(1+R()*7)*(.4+k),c=i%3===0;fumo(H.p.x+Math.sin(a)*.5,NIV+.2,H.p.z+Math.cos(a)*.5,Math.sin(a)*r*(c?.3:1)+H.v.x*.18,(c?7+R()*11:2+R()*7)*(.35+k*.75),Math.cos(a)*r*(c?.3:1)+H.v.z*.18,.4+R()*.7,.8+R()*.9,1,.95,2.6)}som.tchibum(k);H.v.y=Math.max(5,-H.v.y*.22);H.v.x*=.72;H.v.z*=.72;if(H.est!=='luta'&&H.est!=='golpe'){H.est='voo';H.t=.9}H.pouso=0;H.mort=0;H.ev.length=0;A.molha?.()}}
// a mesma água que reage no rio do vale serve aqui
export const lugarMar={niv:()=>NIV,rio:(x,z)=>noMar(x,z),perto:(x,z)=>!naIlha(x,z,E-14)};
