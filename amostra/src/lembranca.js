// a lembrança do Davi: o caderno de criança, com o herói Nebulon desenhado a giz de cera, traço por traço
import {figura} from './guarda.js';
import {TELA,mix,suav,sorte,cl} from './base.js';
import {som} from './som.js';
const $=i=>document.getElementById(i),im=new Image();let cv,g,ti,tg,L=[],i=0,at=0,vel=0,foco=null,op=0,alvo=0,on=0,grao,cum=0;
export const preparaLembranca=async()=>{try{im.src=await figura('arte/caderno.webp');await im.decode()}catch{}};
const PX=352,PY=128,QX=985;// canto das duas páginas na foto (1920 x 1080)
// ---- traços
const AZ='#1f56c4',CI='#2fa6dc',PR='#23242a',AM='#e2a712',VE='#c8402f',RO='#7a4bb0',PE='#c98a5e',LA='#e06a1c';
const S=sorte(77);
const linha=(p,c,w=6,v=1,tr=1.6)=>{const q=[];for(let k=0;k<p.length-1;k++){const[a,b]=p[k],[x,y]=p[k+1],n=Math.max(1,Math.round(Math.hypot(x-a,y-b)/14));for(let j=0;j<n;j++)q.push([mix(a,x,j/n)+S(-tr,tr),mix(b,y,j/n)+S(-tr,tr)])}q.push(p[p.length-1]);let l=0;for(let k=1;k<q.length;k++)l+=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]);L.push({q,c,w,v,l:l/v})};
const curva=(cx,cy,rx,ry,a0,a1,c,w,v)=>{const p=[],n=Math.max(6,Math.ceil(Math.abs(a1-a0)*4));for(let k=0;k<=n;k++){const a=mix(a0,a1,k/n);p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}linha(p,c,w,v)};
// pintura em zigue-zague dentro de um contorno, como criança pinta
const pinta=(P,c,w,gap,ang,v=5)=>{const s=Math.sin(ang),k=Math.cos(ang),R=P.map(([x,y])=>[x*k+y*s,-x*s+y*k]),y0=Math.min(...R.map(p=>p[1])),y1=Math.max(...R.map(p=>p[1])),z=[];let d=0;for(let y=y0+gap*.6;y<y1;y+=gap){const X=[];for(let a=0;a<R.length;a++){const[p,q]=[R[a],R[(a+1)%R.length]];if((p[1]>y)!==(q[1]>y))X.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}if(X.length<2)continue;X.sort((a,b)=>a-b);const a=X[0]+S(-3,5),b=X[X.length-1]+S(-5,4);(d^=1)?z.push([a,y],[b,y]):z.push([b,y],[a,y])}linha(z.map(([x,y])=>[x*k-y*s,x*s+y*k]),c,w,v,1)};
const F={N:[[0,1,0,0,1,1,1,0]],E:[[1,0,0,0,0,1,1,1],[0,.5,.8,.5]],B:[[0,0,0,1,.7,1,1,.82,.9,.55,.6,.48,0,.48],[0,0,.65,0,.9,.18,.8,.42,.6,.48]],U:[[0,0,.03,.75,.3,1,.7,1,.97,.75,1,0]],L:[[0,0,0,1,1,1]],O:[[.5,0,.12,.18,0,.5,.14,.85,.5,1,.86,.85,1,.5,.88,.18,.45,0]],H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],R:[[0,1,0,0,.7,.02,.95,.25,.7,.5,0,.52],[.45,.52,1,1]],I:[[.5,0,.5,1]],S:[[.95,.12,.5,0,.08,.16,.2,.42,.8,.58,.95,.84,.5,1,.03,.88]],M:[[0,1,.05,0,.5,.6,.95,0,1,1]],D:[[0,0,0,1,.6,.95,1,.6,.9,.2,.5,0,0,0]],P:[[0,1,0,0,.75,.03,.95,.27,.7,.52,0,.54]],V:[[0,0,.5,1,1,0]],C:[[.95,.14,.5,0,.1,.2,0,.55,.2,.9,.6,1,.98,.86]]};
const texto=(t,x,y,h,w,c,e,v=1.6)=>{for(const l of t){if(l===' '){x+=w*.7;continue}const b=l.normalize('NFD'),a=F[b[0]],la=b[0]==='I'?w*.35:w,dy=S(-h*.05,h*.05),gi=S(-.05,.05);for(const p of a){const q=[];for(let k=0;k<p.length;k+=2)q.push([x+p[k]*la+(1-p[k+1])*h*gi,y+dy+p[k+1]*h]);linha(q,c,e,v,.8)}if(b.length>1)linha([[x+la*.45,y-h*.14],[x+la*.85,y-h*.36]],c,e,v,.5);x+=la+w*.30}};
let marcas=[];
function desenha(){L=[];const O=(p)=>p.map(([x,y])=>[PX+x,PY+y]),C=(x,y,rx,ry,a,b,...r)=>curva(PX+x,PY+y,rx,ry,a,b,...r),X=292;
 // o herói: cabeça, cabelo, corpo, braço erguido e pernas
 C(X,232,58,62,-1.6,4.9,PR,6,1.5);{const p=[];for(let k=0;k<=46;k++){const a=Math.PI*(1.02+k/46*.98),r=k%2?1.28:.98;p.push([X+Math.cos(a)*60*r,226+Math.sin(a)*62*r])}linha(O(p),PR,7,2.6);linha(O(p.map(([x,y])=>[x*.94+X*.06,y*.94+18])),PR,7,3)}
 C(X-21,232,4,6,0,6.6,PR,5,1);C(X+21,232,4,6,0,6.6,PR,5,1);C(X,246,24,20,.35,2.8,VE,5,1);
 const T=[[X-30,298],[X+30,298],[X+72,318],[X+50,480],[X-50,480],[X-72,318]],A1=[[X+66,316],[X+134,196],[X+162,212],[X+62,372]],A2=[[X-66,316],[X-132,398],[X-108,418],[X-58,366]],P1=[[X-50,480],[X-4,480],[X-48,664],[X-96,656]],P2=[[X+50,480],[X+4,480],[X+50,664],[X+98,656]];
 for(const p of[T,A1,A2,P1,P2])linha(O([...p,p[0]]),PR,6,1.9);C(X+158,186,24,24,0,6.5,PR,6,1.6);C(X-126,418,18,18,0,6.5,PR,6,1.6);
 marcas[0]=L.length;
 for(const p of[T,A1,A2,P1,P2])pinta(O(p),AZ,9,8.5,p===T?-.5:p===A1?.7:-.6);pinta(O([[X-46,180],[X+46,180],[X+52,250],[X+24,290],[X-24,290],[X-52,250]]),PE,8,10,.4);pinta(O([[X+136,186],[X+158,162],[X+182,186],[X+158,210]]),PE,8,9,.4);
 for(const k of[0,1])linha(O([[X-40,322],[X,392+k*3],[X+40,322]]),CI,10,1.8);linha(O([[X,394],[X,474]]),CI,8,1.8);linha(O([[X-28,490],[X-72,652]]),CI,8,2);linha(O([[X+28,490],[X+74,652]]),CI,8,2);linha(O([[X+78,330],[X+146,216]]),CI,8,2);
 for(const s of[-1,1])pinta(O([[X+s*50,664],[X+s*98,656],[X+s*124,690],[X+s*48,694]]),PR,8,8,.1);
 // a nebulosa, as estrelas e a cidade
 for(const[r0,c,w]of[[250,RO,9],[232,LA,7]]){const p=[];for(let k=0;k<=54;k++){const a=k/54*8.4+(c===RO?0:1.4),r=r0*(.52+.48*k/54);const x=X+Math.cos(a)*r*1.05,y=330+Math.sin(a)*r*.98;p.push([x,y])}linha(O(p.filter(([x,y])=>x>14&&x<566)),c,w,5,3)}
 const est=(x,y,r)=>{const p=[];for(let k=0;k<=5;k++){const a=-1.571+k*2.513;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}linha(O(p),AM,5.5,2.4,.8)};est(70,86,30);est(520,96,34);est(188,52,20);est(60,560,20);est(530,520,24);est(410,40,18);
 {let x=14;for(const[w,h]of[[78,84],[64,120],[70,58],[92,40],[84,46],[76,72],[88,112]]){linha(O([[x,806],[x+S(-3,3),806-h],[x+w,806-h+S(-4,4)],[x+w,806]]),PR,5.5,3);for(let a=0;a<2;a++)for(let b=0;b<Math.floor(h/34);b++)linha(O([[x+14+a*w*.44,806-h+18+b*32],[x+28+a*w*.44,806-h+18+b*32],[x+15+a*w*.44,806-h+27+b*32],[x+28+a*w*.44,806-h+29+b*32]]),AM,6,3);x+=w+3}}
 marcas[1]=L.length;
 // a outra página: o nome e o que ele é
 texto('NEBULON',QX+42,PY+96,116,56,AZ,12,1.3);linha([[QX+36,PY+246],[QX+300,PY+238],[QX+552,PY+250]],VE,9,2.2);marcas[2]=L.length;
 texto('O HERÓI',QX+60,PY+338,52,34,PR,7,2);texto('SEM MEDO',QX+100,PY+432,52,34,PR,7,2);texto('PODERES',QX+60,PY+566,48,32,VE,7,2);texto('INVENCÍVEIS',QX+60,PY+656,48,30,VE,7,2);{const r=[[QX+470,PY+520],[QX+418,PY+584],[QX+452,PY+582],[QX+424,PY+634],[QX+506,PY+564],[QX+468,PY+566],[QX+512,PY+520]];linha([...r,r[0]],LA,6,2);pinta(r,AM,8,8,.3)}marcas[3]=L.length;
 cum=0;for(const o of L){o.a=cum;cum+=o.l+16}}
const ate_=n=>n>=L.length?cum:L[n].a;
// ---- risca com textura de cera: grãos que pegam só no alto do papel
function risca(o,a,b){let l=0;const q=o.q;tg.fillStyle=o.c;for(let k=1;k<q.length&&l<b;k++){const[x,y]=q[k-1],[u,v]=q[k],d=Math.hypot(u-x,v-y);if(l+d>a){const s0=Math.max(0,a-l),s1=Math.min(d,b-l);for(let s=s0;s<s1;s+=1.7){const f=s/Math.max(d,.01),X=x+(u-x)*f,Y=y+(v-y)*f;for(let j=0;j<o.w*.95;j++){const r=o.w*.5*Math.sqrt(Math.random()),t=Math.random()*6.283,m=X+Math.cos(t)*r,n=Y+Math.sin(t)*r,h=grao[((m|0)&127)+(((n|0)&127)<<7)];if(h<.30)continue;tg.globalAlpha=.25+.5*h;tg.fillRect(m,n,1.5,1.5)}}}l+=d}}
function anda(d){while(d>0&&i<L.length){const o=L[i],T=o.l,r=Math.min(d,T+16-at);if(at<T){if(at===0)som.risco(Math.min(.5,T/900));risca(o,at*o.v,Math.min(T,at+r)*o.v)}at+=r;d-=r;if(at>=T+16-.01){i++;at=0}}}
const tam=()=>{const d=Math.min(devicePixelRatio||1,2),w=Math.round(TELA.w*d),h=Math.round(TELA.h*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return d};
function quadro(dt){op=cl(op+Math.sign(alvo-op)*dt*1.25,0,1);cv.style.opacity=op;if(op<=0&&!alvo){cv.hidden=true;on=0;return}if(vel){const f=ate_(vel.n),p=(i<L.length?L[i].a+at:cum),r=f-p;if(r>0)anda(Math.min(r,Math.max(r/Math.max(vel.t,dt)*dt,0)));vel.t-=dt}
 const f=foco;f.t+=dt;const k=suav(0,1,f.t/f.d),r=f.a.map((v,j)=>mix(v,f.b[j],k)),d=tam(),W=cv.width,H=cv.height,to=$('ft').offsetHeight*d,ba=$('fb').offsetHeight*d,hv=H-to-ba;let s=Math.min(W/r[2],hv/r[3]);s=Math.max(s,W/1920,hv/1080);const mx=W/2/s,my=hv/2/s,cx=cl(r[0]+r[2]/2,mx,1920-mx),cy=cl(r[1]+r[3]/2,my,1080-my);
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#120b08';g.fillRect(0,0,W,H);g.setTransform(s,0,0,s,W/2-cx*s,to+hv/2-cy*s);g.drawImage(im,0,0,1920,1080);g.globalCompositeOperation='multiply';g.drawImage(ti,0,0);g.setTransform(1,0,0,1,0,0);const v=g.createRadialGradient(W/2,to+hv*.46,Math.min(W,hv)*.35,W/2,to+hv*.5,Math.hypot(W,hv)*.60);v.addColorStop(0,'#fff');v.addColorStop(1,'#5d4636');g.fillStyle=v;g.fillRect(0,0,W,H)}
export const LEM={// rect = parte da foto que precisa caber na tela
 abre(){if(!cv){cv=$('lem');g=cv.getContext('2d');ti=document.createElement('canvas');ti.width=1920;ti.height=1080;tg=ti.getContext('2d');grao=new Float32Array(16384);for(let k=0;k<16384;k++)grao[k]=Math.random();const c=grao.slice();for(let y=0;y<128;y++)for(let x=0;x<128;x++)grao[y*128+x]=(c[y*128+x]*2+c[y*128+(x+1)%128]+c[((y+1)%128)*128+x])/4;desenha()}tg.clearRect(0,0,1920,1080);i=0;at=0;vel=0;op=0;alvo=1;on=1;foco={a:[0,0,1920,1080],b:[0,0,1920,1080],t:0,d:1};cv.hidden=false;cv.style.opacity=0},
 olha(a,b,d){foco={a,b:b||a,t:0,d}},risca(m,t){vel={n:marcas[m],t}},fecha(){alvo=0},some(){alvo=op=on=0;if(cv)cv.hidden=true},passo(dt){if(on)quadro(dt)},pronto:()=>op<=0};
