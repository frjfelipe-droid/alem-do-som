// prédios de dia: de perto, cada vão tem volume de verdade (janela funda, peitoril, coluna, cornija); de longe, a mesma peça fotografada
import {T,U,liga} from '../../src/base.js';
import {PX,PZ,PRED,GRU,NOMES,RUZ,hash} from './planta.js';
export const CAM={bitumen:15,claro:16,asfalto:17,calcada:18,metal:19,madeira:20,grama:21,brita:22,reboco:23,entulho:24,asfalto2:25};
export const BUR=Array.from({length:8},()=>new T.Vector4(0,-999,0,0));// buracos abertos nos prédios: centro e raio
export const TX={dCor:{value:null},dNor:{value:null},dOrm:{value:null},uBur:{value:BUR},uNB:{value:0}};
const BURACO=`uniform vec4 uBur[8];uniform int uNB;
// a borda do rombo segue o desenho dos tijolos
float rombo(vec3 p,float f){float m=9.;for(int i=0;i<8;i++){if(i>=uNB)break;vec4 b=uBur[i];vec3 d=p-b.xyz;if(dot(d,d)>b.w*b.w*3.2)continue;float h=p.x+p.z,fi=floor(p.y/.16);vec2 q=vec2(floor((h+mod(fi,2.)*.21)/.42),fi);float r=b.w*(.72+.5*hs(vec3(q,3.))*.55+.28*hs(vec3(floor(q/3.),7.)));m=min(m,length(d)-r*f);}return m;}`;
const FP=`flat varying vec4 vB;flat varying vec3 vT;varying vec2 vU;varying vec3 vNw;uniform highp sampler2DArray dCor,dNor,dOrm;float gVid,gRg;vec2 gNr;vec3 gLus;`+BURACO+`
vec3 sala(vec2 f,vec3 d,vec3 s){// sala atrás do vidro: teto com luminárias, fundo, laterais
 vec3 p=vec3(f,0.);d.z=max(d.z,.03);vec3 i=1./(d+vec3(1e-4));vec3 t=vec3(((d.x>0.?1.:0.)-p.x)*i.x,((d.y>0.?.98:.03)-p.y)*i.y,1.5*i.z);float m=min(t.x,min(t.y,t.z));vec3 q=p+d*m,c;vec3 pa=mix(vec3(.42,.38,.32),vec3(.34,.38,.40),s.x);
 if(m==t.z){c=pa;c=mix(c,vec3(.10,.07,.05),step(q.y,.34+.2*s.y)*step(abs(q.x-.3-.4*s.x),.2));c=mix(c,vec3(.5,.42,.3)*(.4+s.y),step(abs(q.x-.72+.4*s.y),.09)*step(abs(q.y-.62),.12));}
 else if(m==t.y)c=d.y>0.?vec3(.5)+step(.44,s.z)*2.2*step(abs(fract(q.x*2.)-.5),.10)*step(.18,fract(q.z*1.4)):vec3(.16,.11,.08);else c=pa*.7;
 return c*(.05+.30*exp(-q.z*1.9));}`;
const COR=`{vec2 u2=vec2(vU.x,-vU.y);float ly=vB.x;if(uNB>0&&rombo(vWP,1.)<0.)discard;vec3 c=texture(dCor,vec3(u2,ly)).rgb,n=texture(dNor,vec3(u2,ly)).rgb,o=texture(dOrm,vec3(u2,ly)).rgb;gVid=ly<14.5?smoothstep(.55,.95,n.b):0.;gLus=vec3(0.);
 vec3 ct=ly<14.5?mix(c,c*vT,o.b):c*vT;
 float s1=rn(vec2((vWP.x+vWP.z)*1.9,vWP.y*.16))*.5+rn(vWP.xz*.23+vWP.y*.11)*.5;ct*=mix(.74,1.16,s1);ct*=mix(.80,1.,smoothstep(.0,2.2,vWP.y));
 gNr=(n.rg-.5)*2.*1.35*(1.-gVid);gRg=mix(clamp(o.g*1.05,.25,1.),.045,gVid);xAO=mix(o.r,1.,gVid*.85);
 float bo=uNB>0?(1.-smoothstep(.0,1.6,rombo(vWP,1.))):0.;ct*=1.-.45*bo*rn(vWP.xy*3.+vWP.z*3.);
 if(gVid>.01){vec2 cel=floor(vU+1e-4)+vB.zw,f=fract(vU);vec3 s=vec3(hs(vec3(cel,vB.y)),hs(vec3(cel,vB.y+3.)),hs(vec3(cel,vB.y+7.)));vec3 nn=normalize(vNw),tg=vec3(nn.z,0.,-nn.x),v=normalize(vWP-cameraPosition);vec3 d=vec3(dot(v,tg),v.y,-dot(v,nn));
  float loja=step(8.5,ly);vec3 q=sala(f,d,s)*(1.+loja*1.8);
  // persianas e cortinas
  float mj=ly<.5||(ly>1.5&&ly<2.5)?floor(f.x*2.):0.;float k=hs(vec3(cel*2.+mj,vB.y+11.)),al=k<.42?.0:k<.86?.18+.62*fract(k*17.):1.;al*=1.-loja;float per=step(1.-al*.80-.16,f.y);vec3 pc=mix(vec3(.62,.58,.50),vec3(.40,.42,.42),step(.5,fract(k*31.)))*(.82+.18*sin(f.y*230.));
  float torre=step(7.5,ly)*step(ly,8.5);per*=1.-torre*.7;gLus=q*gVid*(1.-per);ct=mix(vec3(.008,.011,.013),pc*.42,per*(1.-.3*torre));
  gNr=(s.xy-.5)*vec2(.030,.022)+vec2(sin(f.x*7.+s.x*20.),sin(f.y*6.+s.y*20.))*.006;gRg=mix(.05,.035,torre);}
 diffuseColor.rgb=mix(diffuseColor.rgb,ct,1.);xE+=gLus;}`;
export const OPP={k:'diaP',u:TX,vp:'attribute vec4 aB;attribute vec3 aT;attribute vec2 aR;flat varying vec4 vB;flat varying vec3 vT;varying vec2 vU;varying vec3 vNw;',
 v:`vB=aB;vT=aT;vU=uv*aR;
#ifdef USE_INSTANCING
 vNw=mat3(instanceMatrix)*normal;
#else
 vNw=normal;
#endif
`,fp:FP,cor:COR,rug:'float roughnessFactor=gRg;',met:'float metalnessFactor=(vB.x>7.5&&vB.x<8.5)?gVid*.55:0.;if(gVid>.01&&metalnessFactor>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.50,.56),gVid);',
 nor:`{vec3 nn=normalize(vNw),tg=abs(nn.y)>.7?vec3(1.,0.,0.):normalize(vec3(nn.z,0.,-nn.x)),bt=abs(nn.y)>.7?vec3(0.,0.,-1.):vec3(0.,1.,0.);normal=normalize((viewMatrix*vec4(normalize(nn+tg*gNr.x+bt*gNr.y),0.)).xyz);}`,
 luz:'reflectedLight.indirectSpecular*=mix(1.,2.6,gVid*step(vB.x,7.5)+gVid*step(8.5,vB.x));if(gVid>.1){vec3 r=reflect(-wV,wN);r=normalize(vec3(r.x,mix(r.y,uSol.y,.45),r.z));float d=max(dot(r,uSol),0.),sv=solLonge(vWP+wN*.6+uSol*1.5)*sombraNuv(vWP)*(1.-uChu);if(d>.8)reflectedLight.directSpecular+=uSoC*gVid*sv*(pow(d,900.)*9.+pow(d,130.)*mix(.35,1.5,uTar)+pow(d,22.)*.16*uTar);}'};
export const matP=liga(new T.MeshStandardMaterial({color:0xffffff}),OPP);
// ---- construtor de malha
export class Mal{constructor(){this.p=[];this.n=[];this.u=[];this.b=[];this.t=[];this.i=[]}
 q(a,b,c,d,n,uv,l=0,t=[1,1,1],s=0){const k=this.p.length/3;this.p.push(...a,...b,...c,...d);for(let i=0;i<4;i++){this.n.push(...n);this.b.push(l,s,0,0);this.t.push(...t)}this.u.push(...uv);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 // caixa com textura em metros (e = metros por repetição); cara: quais lados
 cx(x0,x1,y0,y1,z0,z1,l,t,e=2.5,fundo=1){const X0=x0/e,X1=x1/e,Y0=y0/e,Y1=y1/e,A=z0/e,B=z1/e;this.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[X0,Y0,X1,Y0,X1,Y1,X0,Y1],l,t);this.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[-X1,Y0,-X0,Y0,-X0,Y1,-X1,Y1],l,t);this.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[-B,Y0,-A,Y0,-A,Y1,-B,Y1],l,t);this.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[A,Y0,B,Y0,B,Y1,A,Y1],l,t);this.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[X0,-B,X1,-B,X1,-A,X0,-A],l,t);if(fundo)this.q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],[X0,A,X1,A,X1,B,X0,B],l,t)}
 cil(x,y0,y1,z,r,l,t,s=12,r1=r,e=2.5,tampa=1){for(let i=0;i<s;i++){const a=i/s*6.28319,b=(i+1)/s*6.28319,A=[Math.sin(a),Math.cos(a)],B=[Math.sin(b),Math.cos(b)],m=[Math.sin((a+b)/2),(r-r1)/Math.max(.1,y1-y0),Math.cos((a+b)/2)],L=Math.hypot(...m);this.q([x+A[0]*r,y0,z+A[1]*r],[x+B[0]*r,y0,z+B[1]*r],[x+B[0]*r1,y1,z+B[1]*r1],[x+A[0]*r1,y1,z+A[1]*r1],m.map(v=>v/L),[a*r/e,y0/e,b*r/e,y0/e,b*r/e,y1/e,a*r/e,y1/e],l,t);if(tampa&&r1>.05)this.q([x,y1,z],[x+A[0]*r1,y1,z+A[1]*r1],[x+B[0]*r1,y1,z+B[1]*r1],[x,y1,z],[0,1,0],[0,0,.1,0,.1,.1,0,0],l,t)}}
 // barra entre dois pontos
 vg(a,b,e,l,t){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=L;const s=Math.abs(d[1])>.9?[1,0,0]:(v=>{const h=Math.hypot(...v);return v.map(x=>x/h)})([d[2],0,-d[0]]),w=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]];const Q=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[0,1,2].map(k=>s[k]*i*e+w[k]*j*e));for(let i=0;i<4;i++){const j=(i+1)%4,m=[0,1,2].map(k=>Q[i][k]+Q[j][k]),h=Math.hypot(...m);this.q(a.map((v,k)=>v+Q[i][k]),a.map((v,k)=>v+Q[j][k]),b.map((v,k)=>v+Q[j][k]),b.map((v,k)=>v+Q[i][k]),m.map(v=>v/h),[0,0,.05,0,.05,L/2.5,0,L/2.5],l,t)}}
 geo(at=1){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);if(at){f('aB',this.b,4);f('aT',this.t,3);const r=new Float32Array(this.p.length/3*2).fill(1);g.setAttribute('aR',new T.BufferAttribute(r,2))}g.setIndex(this.i);return g}}
// ---- peça de perto: parede com os vãos abertos e o que sai para a rua
function peca(M){const m=new Mal(),h=M.h,W=3,q=(a,b,c,d,n,uv)=>m.q(a,b,c,d,n,uv.map((v,i)=>i%2?v/h:v/W)),J=M.jan.map(j=>[j[0],j[1],j[2],j[3]+j[4]]),fo=M.fo;
 const xs=[...new Set([0,W,...J.flatMap(j=>[j[0],j[1]])])].sort((a,b)=>a-b);
 for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],mx=(a+b)/2,D=J.filter(j=>mx>j[0]&&mx<j[1]).sort((p,r)=>p[2]-r[2]);let y=0;for(const j of[...D,[0,0,h,h]]){if(j[2]>y+1e-3)q([a,y,0],[b,y,0],[b,j[2],0],[a,j[2],0],[0,0,1],[a,y,b,y,b,j[2],a,j[2]]);y=j[3]}}
 for(const[x0,x1,y0,y1]of J){q([x0,y0,-fo],[x1,y0,-fo],[x1,y1,-fo],[x0,y1,-fo],[0,0,1],[x0,y0,x1,y0,x1,y1,x0,y1]);if(fo<.05)continue;const f=Math.min(fo,.16);
  q([x0,y0,0],[x0,y0,-fo],[x0,y1,-fo],[x0,y1,0],[1,0,0],[x0-f,y0,x0,y0,x0,y1,x0-f,y1]);q([x1,y0,-fo],[x1,y0,0],[x1,y1,0],[x1,y1,-fo],[-1,0,0],[x1,y0,x1+f,y0,x1+f,y1,x1,y1]);
  q([x0,y1,-fo],[x1,y1,-fo],[x1,y1,0],[x0,y1,0],[0,-1,0],[x0,y1,x1,y1,x1,y1+f,x0,y1+f]);q([x0,y0,0],[x1,y0,0],[x1,y0,-fo],[x0,y0,-fo],[0,1,0],[x0,y0-f,x1,y0-f,x1,y0,x0,y0])}
 for(let[x0,x1,y0,y1,z0,z1]of M.cx){const a=Math.max(x0,0),b=Math.min(x1,W);if(b-a<.02)continue;const e=.025,Z=Math.min(z0,0),t=Math.min(.06,(b-a)*.4);q([a,y0,z1],[b,y0,z1],[b,y1,z1],[a,y1,z1],[0,0,1],[a,y0,b,y0,b,y1,a,y1]);
  if(x0>=0)q([a,y0,Z],[a,y0,z1],[a,y1,z1],[a,y1,Z],[-1,0,0],[a+t,y0,a+e,y0,a+e,y1,a+t,y1]);if(x1<=W)q([b,y0,z1],[b,y0,Z],[b,y1,Z],[b,y1,z1],[1,0,0],[b-e,y0,b-t,y0,b-t,y1,b-e,y1]);
  const v=Math.min(.05,(y1-y0)*.4);q([a,y1,z1],[b,y1,z1],[b,y1,Z],[a,y1,Z],[0,1,0],[a,y1-e,b,y1-e,b,y1-v,a,y1-v]);q([a,y0,Z],[b,y0,Z],[b,y0,z1],[a,y0,z1],[0,-1,0],[a,y0+v,b,y0+v,b,y0+e,a,y0+e])}
 return m.geo(0)}
// ---- o que cada prédio tem além das fachadas: telhado, platibanda, cornija, toldos e tralha de cima
const S0=(s)=>{let n=0;return(a=0,b=1)=>a+(b-a)*hash(s,++n,13)};
function telhado(m,p,det){const R=S0(p.s),{x0,x1,z0,z1,h}=p,cl=R()<.45?CAM.claro:CAM.bitumen,ct_=R(.72,1),tr=cl===CAM.claro?[.92,.88,.80].map(v=>v*ct_):[1.2,1.15,1.08].map(v=>v*ct_),pa=p.k?1.1:.8,ct=p.tc.map(v=>Math.min(1,v*1.25)),L=CAM.reboco,e=.32;
 m.q([x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],[0,1,0],[x0/4,-z1/4,x1/4,-z1/4,x1/4,-z0/4,x0/4,-z0/4],cl,tr);
 // platibanda
 for(const[a,b,c,d]of[[x0,x1,z0,z0+e],[x0,x1,z1-e,z1],[x0,x0+e,z0+e,z1-e],[x1-e,x1,z0+e,z1-e]])m.cx(a,b,h,h+pa,c,d,L,ct,2.5,0);
 const cap=[.62,.58,.52].map(v=>v*R(.7,1.1));for(const[a,b,c,d]of[[x0-.06,x1+.06,z0-.06,z0+e+.05],[x0-.06,x1+.06,z1-e-.05,z1+.06],[x0-.06,x0+e+.05,z0+e+.05,z1-e-.05],[x1-e-.05,x1+.06,z0+e+.05,z1-e-.05]])m.cx(a,b,h+pa,h+pa+.09,c,d,CAM.brita,cap,2,1);
 // cornija dos lados da rua
 for(const f of p.fa){if(!f.rua||f.m<0)continue;const l=f.n*3,B=(u0,u1,y0,y1,o0,o1,t=ct)=>{const xa=f.x+f.dx*u0+f.ax*o0,xb=f.x+f.dx*u1+f.ax*o1,za=f.z+f.dz*u0+f.az*o0,zb=f.z+f.dz*u1+f.az*o1;m.cx(Math.min(xa,xb),Math.max(xa,xb),y0,y1,Math.min(za,zb),Math.max(za,zb),L,t,2.5,1)};
  if(p.k){B(-.0,l,h-.15,h+.10,0,.26);B(-.0,l,h+.10,h+.34,0,.50);B(-.04,l+.04,h+.34,h+.55,0,.78);B(-.04,l+.04,h+.55,h+.64,0,.66);if(det)for(let u=.45;u<l;u+=1.5)B(u-.11,u+.11,h-.55,h+.12,0,.42)}else B(0,l,h-.30,h-.05,0,.12)}
 if(!det)return;
 const W=x1-x0,D=z1-z0,livre=(x,z,r)=>!p.ci.some(c=>Math.abs(c[0]-x)<c[2]+r&&Math.abs(c[1]-z)<c[3]+r),poe=(r,fn)=>{for(let t=0;t<8;t++){const x=x0+R(r+1,W-r-1),z=z0+R(r+1,D-r-1);if(W>2*r+2&&D>2*r+2&&livre(x,z,r)){p.ci.push([x,z,r,r]);fn(x,z);return}}};if(PRED.some(o=>o.y0===h&&o.x0>=x0&&o.x1<=x1&&o.z0>=z0&&o.z1<=z1&&o!==p))return;
 const me=[.62,.63,.64],es=[.16,.15,.145];
 poe(1.9,(x,z)=>{m.cx(x-1.7,x+1.7,h,h+2.9,z-1.5,z+1.5,L,ct,2.5,0);m.cx(x-1.9,x+1.9,h+2.9,h+3.05,z-1.7,z+1.7,CAM.bitumen,[1,1,1]);m.cx(x-.5,x+.5,h,h+2.1,z+1.46,z+1.54,CAM.metal,es)});
 const na=2+Math.floor(R()*4);for(let i=0;i<na;i++)poe(1.1,(x,z)=>{const y=R(.9,1.6);m.cx(x-1,x+1,h+.2,h+.2+y,z-.75,z+.75,CAM.metal,me);m.cil(x,h+.2+y,h+.34+y,z,.55,CAM.metal,es,12);for(let k=0;k<5;k++)m.cx(x-.9,x+.9,h+.35+k*y*.15,h+.38+k*y*.15,z+.75,z+.79,CAM.metal,es);for(const[a,b]of[[-.8,-.6],[.8,-.6],[-.8,.6],[.8,.6]])m.cx(x+a-.05,x+a+.05,h,h+.2,z+b-.05,z+b+.05,CAM.metal,es);const l=R(1,4);m.cx(x+1,x+1+l>x1-.6?x+1.1:x+1+l,h+.4,h+.85,z-.22,z+.22,CAM.metal,[.8,.8,.8])});
 if(p.e<7&&R()<.55)poe(2.2,(x,z)=>{// caixa-d'água de madeira sobre pernas de aço
  const y=h+3.2,w=[.95,.72,.52];for(const[a,b]of[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]])m.vg([x+a*1.12,h,z+b*1.12],[x+a,y,z+b],.07,CAM.metal,es);for(const[a,b,c,d]of[[-1.2,-1.2,1.2,-1.2],[1.2,-1.2,1.2,1.2],[1.2,1.2,-1.2,1.2],[-1.2,1.2,-1.2,-1.2]]){m.vg([x+a*1.1,h+.3,z+b*1.1],[x+c,y-.1,z+d],.035,CAM.metal,es);m.vg([x+c*1.1,h+.3,z+d*1.1],[x+a,y-.1,z+b],.035,CAM.metal,es)}m.cx(x-1.6,x+1.6,y,y+.16,z-1.6,z+1.6,CAM.madeira,w,1.6);m.cil(x,y+.16,y+3.4,z,1.6,CAM.madeira,w,18,1.52,1.6);m.cil(x,y+3.4,y+4.5,z,1.78,CAM.bitumen,[1.1,1,.95],18,.06);for(const k of[.6,1.4,2.3,3.1])m.cil(x,y+k,y+k+.06,z,1.64,CAM.metal,es,18,1.62,2.5,0)});
 if(R()<.4)poe(1.7,(x,z)=>{m.cx(x-1.6,x+1.6,h,h+.4,z-1.2,z+1.2,CAM.brita,[.9,.9,.9]);for(let k=0;k<4;k++)m.cx(x-1.5+k*.76,x-1.5+k*.76+.70,h+.4,h+.46,z-1.1,z+1.1,CAM.metal,[.10,.16,.20])});
 for(let i=0;i<4;i++)poe(.35,(x,z)=>{const y=R(.5,1.4);m.cil(x,h,h+y,z,.13,CAM.metal,[.5,.5,.5],8);m.cil(x,h+y,h+y+.18,z,.24,CAM.metal,[.45,.45,.45],8,.1)});
 if(R()<.35)poe(2.6,(x,z)=>{// jardim com deque
  m.cx(x-2.4,x+2.4,h,h+.14,z-1.9,z+1.9,CAM.madeira,[1,.8,.62],1.5);for(const[a,b,c,d]of[[-2.4,-1.8,-1.9,1.9],[1.8,2.4,-1.9,1.9]])m.cx(x+a,x+b,h+.14,h+.7,z+c,z+d,CAM.madeira,[.6,.45,.34],1.2);p.jar=[...(p.jar||[]),[x-2.1,h+.7,z],[x+2.1,h+.7,z]]});
 if(p.alto){const x=(x0+x1)/2,z=(z0+z1)/2;m.cx(x-6,x+6,h,h+4,z-5,z+5,CAM.metal,[.5,.52,.54]);m.vg([x,h+4,z],[x,h+22,z],.14,CAM.metal,me);p.ci.push([x,z,6,5])}
}
function toldos(m,p){for(const f of p.fa){if(f.m>=0||!f.rua)continue;const E=hash(p.s,f.l,5);if(E<.30)continue;const c1=[[.42,.045,.035],[.035,.16,.09],[.04,.07,.20],[.09,.09,.10],[.45,.30,.10]][Math.floor(hash(p.s,f.l,6)*5)],c2=E<.62?[.75,.72,.64]:c1;
  for(let k=0;k<f.n;k++){const t=f.ty[k];if(t<9||t>10||hash(p.s,k>>1,f.l+20)<.34)continue;const w=3/8,ya=3.42,yb=2.78,o=1.35,P=(u,y,d)=>[f.x+f.dx*u+f.ax*d,y,f.z+f.dz*u+f.az*d];for(let j=0;j<8;j++){const u=k*3+j*w,c=j%2?c2:c1,A=P(u,ya,.12),B=P(u+w,ya,.12),C=P(u+w,yb,o),D=P(u,yb,o),n=[f.ax*.42,.9,f.az*.42],uv=[0,0,w/2.5,0,w/2.5,.55,0,.55];m.q(D,C,B,A,n,uv,CAM.reboco,c);m.q(A,B,C,D,n.map(v=>-v*.8),uv,CAM.reboco,c.map(v=>v*.7));const G=P(u+w,yb-.22,o),H=P(u,yb-.22,o);m.q(H,G,C,D,[f.ax,0,f.az],uv,CAM.reboco,c);m.q(D,C,G,H,[-f.ax,0,-f.az],uv,CAM.reboco,c.map(v=>v*.6))}}}}
// escada de incêndio: um andar
function escada(h){const m=new Mal(),c=[.075,.07,.07],l=CAM.metal,W=5;m.cx(0,W,-.05,0,.08,1.15,l,c);const V=(a,b,e)=>m.vg(a,b,e,l,c);for(const y of[.5,1.0]){V([0,y,1.13],[W,y,1.13],.02);V([.02,y,.05],[.02,y,1.13],.02);V([W-.02,y,.05],[W-.02,y,1.13],.02)}for(let u=0;u<=W+.01;u+=.5)V([Math.min(W-.02,u+.02),0,1.13],[Math.min(W-.02,u+.02),1,1.13],.014);for(const o of[.35,.85])V([.7,0,o],[W-.9,h,o],.035);for(let j=1;j<14;j++){const t=j/14,x=.7+(W-1.6)*t;m.cx(x-.12,x+.12,h*t-.015,h*t+.015,.35,.85,l,c)}V([.7,.9,.88],[W-.9,h+.9,.88],.02);return m.geo()}
export const CID={g:new T.Group(),pec:[],vis:0,perto:0};
const m4=new T.Matrix4(),NEAR=125;
const inst=(g,cap,cast)=>{const o=new T.InstancedMesh(g,matP,cap);for(const[n,k]of[['aB',4],['aT',3],['aR',2]]){const a=new T.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a)}o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=true;CID.g.add(o);return o};
let longe,esc,corpos=[],blocos=[],caixas=[];
export function montaPredios(MOD,cena){cena.add(CID.g);CID.pec=NOMES.map((n,i)=>{const g=peca(MOD[n]);return inst(g,i<9?2400:i<13?700:1500,true)});
 longe=inst(new T.PlaneGeometry(1,1).translate(.5,.5,0),9000,false);
 // caixa fechada um pouco para dentro: só faz sombra
 const cs=new Mal();for(const p of PRED)cs.cx(p.x0+.6,p.x1-.6,p.y0-(p.y0?.2:0),p.h,p.z0+.6,p.z1-.6,0,[1,1,1]);const gs=cs.geo(0),ms=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 const cl=new Mal();for(const p of PRED)telhado(cl,p,0);const gl=cl.geo();gl.computeBoundingSphere();gs.computeBoundingSphere();
 const G=[];GRU.forEach((L,g)=>{const m=new Mal();for(const p of L){telhado(m,p,1);toldos(m,p)}G[g]=m.p.length?m.geo():null;G[g]?.computeBoundingSphere()});
 for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){const o=new T.Mesh(gl,matP);o.userData={a,b};o.receiveShadow=true;CID.g.add(o);corpos.push(o);const s=new T.Mesh(gs,ms);s.castShadow=true;s.userData={a,b};CID.g.add(s);caixas.push(s)}
 // de perto, o detalhado no lugar do simples
 for(let g=0;g<15;g++)if(G[g])for(let k=0;k<2;k++){const o=new T.Mesh(G[g],matP);o.castShadow=o.receiveShadow=true;o.visible=false;o.userData={g,k};CID.g.add(o);blocos.push(o)}
 CID.gl=gl;CID.gs=gs;CID.G=G;
 esc={};for(const n of['verm','escuro','creme','amar'])esc[NOMES.indexOf(n)]=inst(escada(MOD[n].h),260,true);
 for(const p of PRED){const V=[1,1,0,1][[0,2,1,6].indexOf(p.e)];p.esc=[];if([0,2,1,6].includes(p.e)&&!p.y0)for(const f of p.fa)if(f.rua&&f.m>=0&&f.n>=4&&hash(p.s,f.l,9)<.72)p.esc.push([f,Math.floor(hash(p.s,f.l,8)*(f.n-2))])}
 // para cada fachada, as peças prontas
 for(const p of PRED)p.cx=(p.x0+p.x1)/2,p.cz=(p.z0+p.z1)/2,p.r=Math.hypot(p.x1-p.x0,p.z1-p.z0,p.h-p.y0)/2+1.5,p.cy=(p.h+p.y0)/2}
const fr=new T.Frustum(),sf=new T.Sphere();let ch='';
// escolhe o que desenhar: a cada quadro vê quais prédios aparecem; só refaz as listas quando isso muda
export function vePredios(cam,H,forca){fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const C=cam.position,ia=Math.round((C.x-165)/PX),ib=Math.round((C.z-PZ/2)/PZ);
 for(const o of[...corpos,...caixas]){o.position.set((ia+o.userData.a)*PX,0,(ib+o.userData.b)*PZ)}
 const L=[];let k='';for(let a=ia-1;a<=ia+1;a++)for(let b=ib-2;b<=ib+2;b++){const ox=a*PX,oz=b*PZ;for(const p of PRED){const x=p.cx+ox,z=p.cz+oz,dx=Math.max(0,Math.abs(C.x-x)-(p.x1-p.x0)/2),dz=Math.max(0,Math.abs(C.z-z)-(p.z1-p.z0)/2),dy=Math.max(0,C.y-p.h),d=Math.hypot(dx,dz,dy);if(d>1250)continue;const so=Math.hypot(x-H.x,z-H.z)<p.r+38&&H.y<p.h+70;sf.center.set(x,p.cy,z);sf.radius=p.r;const v=fr.intersectsSphere(sf);if(!v&&!so)continue;const pt=d<NEAR,l=(C.x>x-(p.x1-p.x0)/2?0:1)+(C.x<x+(p.x1-p.x0)/2?0:2)+(C.z>z-(p.z1-p.z0)/2?0:4)+(C.z<z+(p.z1-p.z0)/2?0:8);if(!v&&!pt)continue;L.push([p,ox,oz,pt,so,l]);k+=p.id+(a*7+b)*100+(pt?'p':'l')+(so?'s':'')+l}}
 if(k===ch&&!forca)return;ch=k;const N=CID.pec.map(()=>0);let nl=0;CID.vis=L.length;CID.perto=0;for(const e in esc)esc[e].n_=0;
 const por=(o,i,x,y,z,f,sx,sy,b,t,r)=>{const e=o.instanceMatrix.array,j=i*16;e[j]=f.dx*sx;e[j+1]=0;e[j+2]=f.dz*sx;e[j+3]=0;e[j+4]=0;e[j+5]=sy;e[j+6]=0;e[j+7]=0;e[j+8]=f.ax;e[j+9]=0;e[j+10]=f.az;e[j+11]=0;e[j+12]=x;e[j+13]=y;e[j+14]=z;e[j+15]=1;const A=o.geometry.attributes;A.aB.array.set(b,i*4);A.aT.array.set(t,i*3);A.aR.array.set(r,i*2)};
 for(const[p,ox,oz,pt,so,l]of L){if(pt)CID.perto++;for(const f of p.fa){if(!(l>>f.l&1)&&!so)continue;if(!(l>>f.l&1)&&!f.rua)continue;const s=p.s%311+f.l*7;
   if(pt){for(let k=0;k<f.n;k++)for(let i=0;i<f.f;i++){const t=f.m<0?f.ty[k]:f.m,o=CID.pec[t];if(N[t]>=o.instanceMatrix.count)continue;por(o,N[t]++,f.x+f.dx*k*3+ox,f.y+i*f.al,f.z+f.dz*k*3+oz,f,1,1,[t,s,k,i],p.tin,[1,1])}}
   else if(f.m<0){let k=0;while(k<f.n){let e=k+1;while(e<f.n&&f.ty[e]===f.ty[k])e++;if(nl<9000)por(longe,nl++,f.x+f.dx*k*3+ox,f.y,f.z+f.dz*k*3+oz,f,(e-k)*3,f.al,[f.ty[k],s,k,0],p.tin,[e-k,1]);k=e}}
   else if(nl<9000)por(longe,nl++,f.x+ox,f.y,f.z+oz,f,f.n*3,f.al*f.f,[f.m,s,0,0],p.tin,[f.n,f.f])}
  if(pt)for(const[f,k]of p.esc){if(!(l>>f.l&1)&&!so)continue;const o=esc[f.m];for(let i=0;i<f.f&&o.n_<260;i++)por(o,o.n_++,f.x+f.dx*(k*3+.5)+ox,f.y+i*f.al+.35,f.z+f.dz*(k*3+.5)+oz,f,1,i===f.f-1?.999:1,[CAM.metal,0,0,0],[.075,.07,.07],[1,1])}}
 const man=(o,n)=>{o.count=n;o.visible=n>0;if(!n)return;for(const a of[o.instanceMatrix,o.geometry.attributes.aB,o.geometry.attributes.aT,o.geometry.attributes.aR]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}};CID.pec.forEach((o,i)=>man(o,N[i]));man(longe,nl);for(const e in esc)man(esc[e],esc[e].n_);CID.nl=nl;
 // quadras detalhadas: as mais perto
 for(const o of blocos)o.visible=false;const us=new Map();for(const[p,ox,oz,pt]of L)if(pt){const k=p.g+'_'+ox+'_'+oz;if(us.has(k))continue;us.set(k,1);const o=blocos.find(o=>o.userData.g===p.g&&!o.visible);if(o){o.visible=true;o.position.set(ox,0,oz);o.updateMatrixWorld()}}}
