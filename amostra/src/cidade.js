// cidade infinita: um pedaço de 672 x 660 m que se repete sem emenda em volta do herói
import {T,BX,BZ,NX,NZ,PX,PZ,RUA,PASSEIO,POSTES,ALTP,U,cl,mix,volta,hash,sorte,liga,geo,foto,pacote,GLF,NEBL} from './base.js';
export const PRED=[];const GR=Array.from({length:NX*NZ},()=>[]);
const TER=4.2,AND=3,PAR=.62;export {PAR};
const cor=(r,g,b)=>[r,g,b];
const EST=[{l:[0,1,2],t:[10,12,13],c:7,g:1,tin:[cor(1,1,1),cor(1.25,1.18,1.05),cor(.62,.62,.66),cor(.95,.52,.44),cor(1.2,1.02,.80)]},{l:[3,4,5],t:[11,12,13],c:6,g:1,tin:[cor(1,1,1),cor(.72,.62,.60),cor(1.15,.98,.86),cor(.60,.60,.64)]},{l:[8,8,8],t:[12,13,12],c:7,g:0,tin:[cor(1,1,1),cor(1.35,1.32,1.28),cor(.7,.76,.82)]},{l:[9,9,9],t:[12,13,12],c:9,g:0,tin:[cor(1,1,1)]}];
class Malha{constructor(){this.p=[];this.n=[];this.u=[];this.a=[];this.t=[];this.i=[]}
 quad(a,b,c,d,n,uv,inf,tin){const k=this.p.length/3;for(const q of[a,b,c,d]){this.p.push(...q);this.n.push(...n);this.a.push(...inf);this.t.push(...tin)}this.u.push(...uv);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 // parede virada para n, do canto (x0,z0) ao (x1,z1)
 parede(x0,z0,x1,z1,y0,y1,u0,u1,v0,v1,inf,tin){const L=Math.hypot(x1-x0,z1-z0),n=[(z0-z1)/-L,0,(x1-x0)/-L].map(v=>-v);this.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],n,[u0,v0,u1,v0,u1,v1,u0,v1],inf,tin)}
 topo(x0,z0,x1,z1,y,inf,tin,e=3){this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],[x0/e,-z1/e,x1/e,-z1/e,x1/e,-z0/e,x0/e,-z0/e],inf,tin)}
 caixa(x0,x1,y0,y1,z0,z1,l,tin,base=0){const f=[l,l,l,0],w=(x1-x0)/3,d=(z1-z0)/3,h=(y1-y0)/3;this.parede(x0,z1,x1,z1,y0,y1,0,w,0,h,f,tin);this.parede(x1,z0,x0,z0,y0,y1,0,w,0,h,f,tin);this.parede(x1,z1,x1,z0,y0,y1,0,d,0,h,f,tin);this.parede(x0,z0,x0,z1,y0,y1,0,d,0,h,f,tin);this.topo(x0,z0,x1,z1,y1,f,tin);if(base)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],[0,0,w,0,w,d,0,d],f,tin)}
 viga(a,b,e,l,tin){// barra fina de 4 lados entre dois pontos
  const d=new T.Vector3().subVectors(b,a),n=d.length();d.normalize();const s=Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0).cross(d).normalize(),t=new T.Vector3().crossVectors(d,s),q=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>s.clone().multiplyScalar(i*e).addScaledVector(t,j*e));for(let i=0;i<4;i++){const j=(i+1)%4,m=q[i].clone().add(q[j]).normalize();this.quad(a.clone().add(q[i]).toArray(),a.clone().add(q[j]).toArray(),b.clone().add(q[j]).toArray(),b.clone().add(q[i]).toArray(),m.toArray(),[0,0,.05,0,.05,n/3,0,n/3],[l,l,l,0],tin)}}
 cil(x,y0,y1,z,r,l,tin,s=10,r1=r){for(let i=0;i<s;i++){const a=i/s*6.2832,b=(i+1)/s*6.2832,A=[Math.sin(a),Math.cos(a)],B=[Math.sin(b),Math.cos(b)],m=[Math.sin((a+b)/2),(r-r1)/Math.max(.1,y1-y0),Math.cos((a+b)/2)];this.quad([x+A[0]*r,y0,z+A[1]*r],[x+B[0]*r,y0,z+B[1]*r],[x+B[0]*r1,y1,z+B[1]*r1],[x+A[0]*r1,y1,z+A[1]*r1],m,[i/s*r*2,0,(i+1)/s*r*2,0,(i+1)/s*r*2,(y1-y0)/3,i/s*r*2,(y1-y0)/3],[l,l,l,0],tin)}}
 geo(){const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('aInf',this.a,4);f('aTin',this.t,3);g.setIndex(this.i);return g}}
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const muros=new Malha(),chao=new Malha(),DET=[],FINO=[];export const PLACAS=[],ACESO=[];
function predio(x0,z0,cx,cz,fl,e,s,B){const R=sorte(s),x1=x0+cx*3,z1=z0+cz*3,E=EST[e],tin=E.tin[Math.floor(R()*E.tin.length)],H=TER+fl*AND,la=E.l[Math.floor(R()*3)],lb=R()<.55?la:E.l[Math.floor(R()*3)],o={x0,x1,z0,z1,h:H,e,s,B};
 const frente=B.f;// lado de rua: 0 z-, 1 z+
 const lados=[[x0,z1,x1,z1,cx,1],[x1,z0,x0,z0,cx,0],[x1,z1,x1,z0,cz,2],[x0,z0,x0,z1,cz,3]];
 lados.forEach(([a,b,c,d,n,k])=>{const rua=k<2?(k===frente):((k===2&&B.dir)||(k===3&&B.esq)),g=rua?[E.t[Math.floor(R()*3)],E.t[Math.floor(R()*3)]]:[E.c,E.c],se=Math.floor(R()*900)+k;
  muros.parede(a,b,c,d,0,TER,0,n,0,1,[g[0],g[1],1,se],tin);const L=rua||k<2||e>1?[la,lb]:R()<.5?[E.c,la]:[E.c,E.c];muros.parede(a,b,c,d,TER,H,0,n,0,fl,[L[0],L[1],1,se],tin);
  // platibanda e cornija
  const nx=k===2?1:k===3?-1:0,nz=k===1?1:k===0?-1:0,pi=[14,14,14,0],pt=E.g?tin.map(v=>v*.8):cor(.7,.7,.72),cc=E.g?15:14,pf=[cc,cc,cc,0];muros.parede(a,b,c,d,H,H+PAR,0,n,0,.2,pf,pt);
  muros.parede(c-nx*.32,d-nz*.32,a-nx*.32,b-nz*.32,H,H+PAR,0,n,0,.2,pf,pt);
  if(rua&&E.g){const D=DET[B.q],q=.42;const pr=[[0,-.75],[.10,-.62],[.12,-.30],[.34,-.16],[.42,.02],[.42,PAR+.02],[0,PAR+.02]],T_=x=>x.map((v,i)=>v+(i===0?nx:0)*0);for(let i=0;i<pr.length-1;i++){const[A,ya]=pr[i],[C,yb]=pr[i+1],l=Math.hypot(C-A,yb-ya),ny=-(C-A)/l,no=(yb-ya)/l,ex=(p,o,sg)=>[p[0]+nx*o,p[1]+nz*o];const P0=ex([a,b],A),P1=ex([c,d],A),Q0=ex([a,b],C),Q1=ex([c,d],C);D.quad([P0[0],H+ya,P0[1]],[P1[0],H+ya,P1[1]],[Q1[0],H+yb,Q1[1]],[Q0[0],H+yb,Q0[1]],[nx*no,ny,nz*no],[0,ya/3,n,ya/3,n,yb/3+.1,0,yb/3+.1],[15,15,15,0],pt)}
   // dentículos sob a cornija
   const F=FINO[B.q],tx=(c-a)/(n*3),tz=(d-b)/(n*3);for(let i=.5;i<n*3;i+=1){const X=a+tx*i,Z=b+tz*i,w=.11;F.caixa(X-Math.abs(tx)*w+Math.min(0,nx*.3),X+Math.abs(tx)*w+Math.max(0,nx*.3),H-.42,H-.14,Z-Math.abs(tz)*w+Math.min(0,nz*.3),Z+Math.abs(tz)*w+Math.max(0,nz*.3),15,pt)}
   // faixa entre o térreo e os andares
   D.caixa(Math.min(a,c)+Math.min(0,nx*.16),Math.max(a,c)+Math.max(0,nx*.16),TER-.12,TER+.14,Math.min(b,d)+Math.min(0,nz*.16),Math.max(b,d)+Math.max(0,nz*.16),15,pt,1)}
  if(rua){// placas acesas das lojas
   for(let i=0;i<n;i++){const l=hash(i,se,5)<.5?g[0]:g[1];if((l===12||l===13)&&hash(i,se,3)<.62&&!(i&&PLACAS.at(-1)?.i===i-1&&PLACAS.at(-1).se===se)){const w=2.5;PLACAS.push({i,se,q:Math.floor(hash(i,se,11)*16),x:a+(c-a)*(i+.5)/n+nx*.2,z:b+(d-b)*(i+.5)/n+nz*.2,nx,nz,y:TER*.905,w})}}
   if(e===1&&n>=4&&fl>2&&R()<.75){// escada de incêndio
    const D=FINO[B.q],i0=1+Math.floor(R()*(n-3)),tx=(c-a)/(n*3),tz=(d-b)/(n*3),pt=(u,y,o)=>V(a+tx*u+nx*o,y,b+tz*u+nz*o),u0=i0*3+.3,u1=u0+5.2,fe=cor(.32,.30,.30);
    for(let f=1;f<=fl-1;f++){const y=TER+f*AND-.15,A=pt(u0,0,.05),C=pt(u1,0,1.15);D.caixa(Math.min(A.x,C.x),Math.max(A.x,C.x),y-.05,y,Math.min(A.z,C.z),Math.max(A.z,C.z),14,fe,1);
     for(const h of[.5,1])for(const[p,q]of[[pt(u0,y+h,1.15),pt(u1,y+h,1.15)],[pt(u0,y+h,.05),pt(u0,y+h,1.15)],[pt(u1,y+h,.05),pt(u1,y+h,1.15)]])D.viga(p,q,.018,14,fe);for(let u=u0;u<=u1+.01;u+=.65)D.viga(pt(u,y,1.15),pt(u,y+1,1.15),.012,14,fe);
     if(f<fl-1){const s=f%2?1:-1,m=(u0+u1)/2;for(const o of[.35,.80]){D.viga(pt(m-s*1.7,y,o),pt(m+s*1.7,y+AND,o),.03,14,fe)}for(let j=1;j<11;j++){const t=j/11;D.viga(pt(m+s*mix(-1.7,1.7,t),y+AND*t,.35),pt(m+s*mix(-1.7,1.7,t),y+AND*t,.80),.022,14,fe)}}}}
   if(e<3&&R()<.5)for(let i=0;i<n;i++)for(let f=0;f<fl;f++)if(hash(i,f,se)<.10){const D=FINO[B.q],X=a+(c-a)*(i+.5)/n,Z=b+(d-b)*(i+.5)/n,y=TER+f*AND+.35,w=.36,p=.34;D.caixa(X-(nx?0:w)+Math.min(0,nx*p),X+(nx?0:w)+Math.max(0,nx*p),y,y+.42,Z-(nz?0:w)+Math.min(0,nz*p),Z+(nz?0:w)+Math.max(0,nz*p),14,cor(1.7,1.7,1.65),1)}}
 });
 const f=[15,15,15,0],rt=cor(.55,.56,.60).map(v=>v*R(.7,1.3));muros.topo(x0+.3,z0+.3,x1-.3,z1-.3,H,f,rt);for(const[a,b,c,d]of[[x0,z0,x1,z0+.32],[x0,z1-.32,x1,z1],[x0,z0+.32,x0+.32,z1-.32],[x1-.32,z0+.32,x1,z1-.32]])muros.topo(a,b,c,d,H+PAR,f,E.g?tin.map(v=>v*.9):cor(.8,.8,.82));
 o.ci=[];const D=DET[B.q],W=cx*3,L=cz*3,pos=(m)=>[x0+R(m,W-m),z0+R(m,L-m)];const livre=(x,z,r)=>!o.ci.some(c=>Math.abs(c[0]-x)<c[2]+r&&Math.abs(c[1]-z)<c[3]+r);
 const poe=(r,fn)=>{for(let t=0;t<5;t++){const[x,z]=pos(r+1.6);if(livre(x,z,r)){o.ci.push([x,z,r,r]);fn(x,z);return}}};
 if(!B.semTopo){poe(1.9,(x,z)=>{D.caixa(x-1.7,x+1.7,H,H+2.7,z-1.5,z+1.5,E.c===9?14:E.c,tin);D.caixa(x-1.85,x+1.85,H+2.7,H+2.85,z-1.65,z+1.65,14,cor(.8,.8,.8),1);ACESO.push({x:x,y:H+2.35,z:z+1.62,r:1})});
 const na=Math.floor(R(1,4));for(let i=0;i<na;i++)poe(1.1,(x,z)=>{const h=R(.8,1.5);D.caixa(x-.95,x+.95,H+.18,H+.18+h,z-.7,z+.7,14,cor(1.3,1.3,1.32),1);D.cil(x,H+.18+h,H+.3+h,z,.5,14,cor(.6,.6,.62),10);for(const[a,b]of[[-.8,-.6],[.8,-.6],[-.8,.6],[.8,.6]])D.caixa(x+a-.05,x+a+.05,H,H+.2,z+b-.05,z+b+.05,14,cor(.5,.5,.5));D.caixa(x+.95,x+1.0+R(.8,3),H+.35,H+.75,z-.2,z+.2,14,cor(1.1,1.1,1.1),1)});
 if(e<2&&fl>4&&R()<.55)poe(2.2,(x,z)=>{// caixa-d'água de madeira
  const w=cor(.95,.66,.45),h=H+2.6;for(const[a,b]of[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]])D.viga(V(x+a*1.12,H,z+b*1.12),V(x+a,h,z+b),.07,14,cor(.5,.45,.42));for(const[a,b,c,d]of[[-1.2,-1.2,1.2,-1.2],[1.2,-1.2,1.2,1.2],[1.2,1.2,-1.2,1.2],[-1.2,1.2,-1.2,-1.2]]){D.viga(V(x+a*1.1,H+.3,z+b*1.1),V(x+c,h-.1,z+d),.035,14,cor(.5,.45,.42))}D.caixa(x-1.5,x+1.5,h,h+.14,z-1.5,z+1.5,14,w,1);D.cil(x,h+.14,h+3.1,z,1.55,14,w,16);D.cil(x,h+3.1,h+4.2,z,1.72,14,cor(.5,.5,.55),16,.05);for(const y of[.6,1.5,2.5])D.cil(x,h+y,h+y+.06,z,1.58,14,cor(.3,.3,.3),16)});
 if(R()<.42)poe(2.3,(x,z)=>{// claraboia acesa
  const w=1.9,h=1.15,g=cor(1,.86,.62);D.caixa(x-w-.12,x+w+.12,H,H+.35,z-w-.12,z+w+.12,15,cor(1,1,1));const y=H+.35,c=[x,y+h,z],Q=[[x-w,y,z+w],[x+w,y,z+w],[x+w,y,z-w],[x-w,y,z-w]];for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4],n=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize();D.quad(a,b,c,c,n.toArray(),[0,0,1,0,.5,1,.5,1],[-2,-2,-2,0],g);D.viga(V(...a),V(...c),.04,14,cor(.4,.4,.4));for(const t of[.33,.66])D.viga(V(...a).lerp(V(...b),t),V(...c),.022,14,cor(.4,.4,.4))}ACESO.push({x,y:y+1.4,z,r:2.2})});
 if(fl>13){const x=(x0+x1)/2,z=(z0+z1)/2,h=R(8,20);D.viga(V(x,H,z),V(x,H+h,z),.09,14,cor(.5,.5,.5));D.viga(V(x-.8,H+h*.6,z),V(x+.8,H+h*.6,z),.04,14,cor(.5,.5,.5));ACESO.push({x,y:H+h,z,r:-1})}
 for(let i=0;i<3;i++)poe(.35,(x,z)=>{D.cil(x,H,H+R(.6,1.3),z,.14,14,cor(1,1,1),8)})}
 PRED.push(o);GR[B.b].push(o);return o}
export function ergue(){for(let i=0;i<NX*NZ/4;i++){DET.push(new Malha());FINO.push(new Malha())}
 for(let ix=0;ix<NX;ix++)for(let iz=0;iz<NZ;iz++){const b=ix+iz*NX,q=(ix>>1)+(iz>>1)*(NX/2),X=ix*BX+RUA,Z=iz*BZ+RUA,s0=b*31+5,W=BX-2*RUA,L=BZ-2*RUA,R=sorte(s0);
  // calçada (meio-fio de 16 cm)
  const g=[17,17,17,0],k=PASSEIO,x0=X-k,x1=X+W+k,z0=Z-k,z1=Z+L+k,t=cor(.86,.84,.86);muros.topo(x0,z0,x1,z1,.16,g,t,3);for(const[a,b_,c,d,n]of[[x0,z1,x1,z1,28],[x1,z0,x0,z0,28],[x1,z1,x1,z0,20],[x0,z0,x0,z1,20]])muros.parede(a,b_,c,d,0,.16,0,n,0,.05,g,cor(1.1,1.1,1.1));
  const cen=Math.exp(-(((ix-3.5)/2.3)**2+((iz-4.5)/2.8)**2));
  if(b%11===6){PRACAS.push({x:X,z:Z,w:W,l:L});const D=DET[q],cx=X+W/2,cz=Z+L/2,k=cor(1.1,1.05,1);// fonte no meio da praça
   D.cil(cx,.16,.72,cz,4.2,17,k,28);D.cil(cx,.72,.73,cz,4.2,17,k,28,3.8);D.cil(cx,.60,.601,cz,3.85,-2,cor(.015,.10,.14),28,.6);D.cil(cx,.5,1.5,cz,.5,17,k,14,.32);D.cil(cx,1.5,1.9,cz,.4,17,k,18,1.7);D.cil(cx,1.84,1.841,cz,1.6,-2,cor(.02,.12,.17),18,.2);D.cil(cx,1.8,2.6,cz,.22,17,k,12,.14);D.cil(cx,2.6,2.85,cz,.2,17,k,14,.8);
   const o={x0:cx-3.6,x1:cx+3.6,z0:cz-3.6,z1:cz+3.6,h:.73,bx:1,B:{},ci:[]};GR[b].push(o);continue}
  if(R()<.13+cen*.20){// torre ocupando a quadra, com recuos
   const e=R()<.5?3:R()<.5?2:0,f1=Math.floor(R(5,9)),f2=f1+Math.floor(R(12,20)+cen*16),B={b,q,f:1,dir:1,esq:1};B.semTopo=0;const p=predio(X+.5,Z+.5,21,15,f1,e,s0,B);const c2=13,l2=9,a=X+.5+12,z=Z+.5+9;predio2(a,z,c2,l2,p.h,f2-f1,e,s0+3,B);continue}
  for(let lado=0;lado<2;lado++){let c=0;while(c<21){let w=Math.floor(R(4,9));if(21-c-w<4)w=21-c;const e=R()<.42?0:R()<.62?1:R()<.6?2:3,alto=R(),fl=Math.floor(alto<.78?R(4,10)+cen*5:R(12,21)+cen*13);predio(X+.5+c*3,lado?Z+L-21:Z,w,7,fl,e,s0*7+c*13+lado*101,{b,q,f:lado,dir:c+w>=21,esq:c===0});c+=w}}}}
export const PRACAS=[];
function predio2(x0,z0,cx,cz,y0,fl,e,s,B){const R=sorte(s),x1=x0+cx*3,z1=z0+cz*3,E=EST[e],tin=E.tin[0],H=y0+fl*AND,la=E.l[Math.floor(R()*3)];for(const[a,b,c,d,n]of[[x0,z1,x1,z1,cx],[x1,z0,x0,z0,cx],[x1,z1,x1,z0,cz],[x0,z0,x0,z1,cz]]){muros.parede(a,b,c,d,y0,H,0,n,0,fl,[la,la,1,Math.floor(R()*900)],tin);muros.parede(a,b,c,d,H,H+PAR,0,n,0,.2,[14,14,14,0],cor(.7,.7,.72));const nx=Math.sign(d-b?(d<b?1:-1):0),nz=c-a?(c>a?1:-1):0;muros.parede(c-nx*.32,d-nz*.32,a-nx*.32,b-nz*.32,H,H+PAR,0,n,0,.2,[14,14,14,0],cor(.7,.7,.72))}
 muros.topo(x0+.3,z0+.3,x1-.3,z1-.3,H,[15,15,15,0],cor(.6,.6,.65));for(const[a,b,c,d]of[[x0,z0,x1,z0+.32],[x0,z1-.32,x1,z1],[x0,z0+.32,x0+.32,z1-.32],[x1-.32,z0+.32,x1,z1-.32]])muros.topo(a,b,c,d,H+PAR,[14,14,14,0],cor(.8,.8,.82));
 const D=DET[B.q],x=(x0+x1)/2,z=(z0+z1)/2;D.caixa(x-5,x+5,H,H+3.4,z-3.5,z+3.5,14,cor(1,1,1));for(let i=-1;i<2;i++)D.cil(x+i*3,H+3.4,H+4,z,1.1,14,cor(.7,.7,.7),12);D.viga(V(x,H+3.4,z),V(x,H+22,z),.12,14,cor(.6,.6,.6));ACESO.push({x,y:H+22,z,r:-1});const o={x0,x1,z0,z1,h:H,e,s,B,ci:[[x,z,5,3.5]],y0};PRED.push(o);GR[B.b].push(o)}
export function perto(x,z){// prédios das quadras em volta (coordenadas do mundo) + deslocamento
 const ix=Math.floor(x/BX),iz=Math.floor(z/BZ),r=[];for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){const a=((i%NX)+NX)%NX,b=((j%NZ)+NZ)%NZ,ox=(i-a)*BX,oz=(j-b)*BZ;for(const p of GR[a+b*NX])r.push([p,ox,oz])}return r}
// ---- material da cidade: PBR em camadas + interior dos quartos
const CORF=`flat varying vec4 vInf;varying vec3 vTin;varying vec2 vCe;uniform highp sampler2DArray uCor,uNor,uOrm;
float gVid;vec2 gNr;
vec3 quarto(vec2 f,vec3 d,float s,float luz,vec3 cl_,float lo){// raio dentro do quarto: x,y na fachada, z para dentro
 vec3 p=vec3(f,0.);d.z=max(d.z,.02);vec3 di=1./d;float prof=1.25;vec3 tt=vec3(((d.x>0.?1.:0.)-p.x)*di.x,((d.y>0.?.98:.02)-p.y)*di.y,prof*di.z);float t=min(tt.x,min(tt.y,tt.z));vec3 q=p+d*t;vec3 c;float h1=hs(vec3(s,3.,1.)),h2=hs(vec3(s,7.,2.));
 vec3 par=mix(vec3(.62,.52,.42),mix(vec3(.48,.56,.58),vec3(.66,.60,.52),h1),h2);
 if(t==tt.z){c=par;vec2 g=q.xy;float mv=step(g.y,.36+.2*h1)*step(abs(g.x-.3-.4*h2),.17+.1*h1);c=mix(c,vec3(.17,.11,.07)*(.6+.8*h2),mv);float qd=step(abs(g.x-.68+.3*h1),.10)*step(abs(g.y-.62),.10);c=mix(c,mix(vec3(.15,.28,.36),vec3(.5,.2,.12),h1),qd*step(.35,h2));float es=step(.62,h1)*step(abs(g.x-.5),.42)*step(g.y,.80);c=mix(c,mix(vec3(.10,.07,.05),vec3(hs(vec3(floor(g*vec2(34.,9.)),s)),.32,.25)*.7,step(.25,fract(g.y*9.))),es);}
 else if(t==tt.y)c=d.y>0.?vec3(.74,.72,.68):mix(vec3(.24,.14,.08),vec3(.30,.27,.25),step(.5,h1))*(.85+.15*step(.5,fract(q.z*7.+q.x*3.)));else c=par*.86;
 if(lo>.5&&t!=tt.y){float w=t==tt.z?q.x*1.0:q.z*.9;vec2 g=vec2(w*3.,q.y*5.6);float pr=step(q.y,.80)*step(.06,q.y)*step(.08,fract(g.x));vec2 pi_=vec2(floor(g.x*7.),floor(g.y));float k=hs(vec3(pi_,s)),al=.35+.55*k;float ob=step(fract(g.y),al)*step(.12,fract(g.x*7.))*step(.1,k);vec3 pc=.5+.5*cos(6.28*(vec3(0.,.33,.67)+k*3.+h1));float vz=step(.55,h1);pc=mix(vec3(dot(pc,vec3(.33))),pc,.30)*vec3(1.05,.86,.66)*(.30+.7*hs(vec3(pi_,s+2.)));ob=mix(ob,step(abs(fract(g.x*2.)-.5),.10+.22*hs(vec3(floor(g.x*2.),pi_.y,s)))*step(fract(g.y),.25+.5*hs(vec3(floor(g.x*2.),pi_.y,s+1.))),vz);if(vz>.5)pc=mix(vec3(.75,.62,.45),vec3(.35,.16,.12),hs(vec3(floor(g.x*2.),pi_.y,s+4.)));c=mix(c,mix(vec3(.10,.075,.055),pc,ob),pr);c=mix(c,vec3(.55,.42,.30),pr*step(.93,fract(g.y)));}
 if(lo>.5&&h2>.45){float bz=(.55-p.z)*di.z;vec3 b=p+d*bz;if(bz>0.&&bz<t&&b.y<.36&&abs(b.x-.5)<.30){t=bz;q=b;c=mix(vec3(.30,.19,.11),vec3(.10,.12,.14),h1)*(.8+.2*step(.5,fract(b.x*9.)))+step(.33,b.y)*.25;}}
 vec3 L=vec3(.5,.90,.62);float r=length(q-L);c*=(.30+.95/(1.+r*r*5.))*luz;float lp=smoothstep(.10,.03,length((p+d*max(0.,dot(L-p,d)/dot(d,d))-L)*vec3(1.,1.6,1.)));c+=lp*luz*2.2;
 float cu=step(.45,h2)*(1.-lo);float w=.10+.30*hs(vec3(s,1.,9.)),ed=min(f.x,1.-f.x);float dob=.72+.28*sin(f.x*95.+sin(f.y*4.)*1.5);c=mix(c,vec3(.80,.72,.60)*luz*.42*dob,cu*step(ed,w)*.92);float per=(1.-lo)*step(.72,h1)*step(1.-(.15+.55*h2),f.y);c=mix(c,vec3(.86,.78,.64)*luz*.40*(.8+.2*step(.3,fract(f.y*38.))),per);return c*cl_;}
`;
const CORC=`vec2 ce=floor(vCe+1e-4),f=fract(vCe),dx=dFdx(vCe),dy=dFdy(vCe);float se=vInf.w,pat=hs(vec3(ce.x,se,5.));float ly=vInf.z>.5&&vInf.x!=vInf.y?(mod(ce.x+floor(se),3.)<1.5?vInf.x:vInf.y):vInf.x;gVid=0.;gNr=vec2(0.);float rug=.6;if(ly>10.5&&ly<11.5&&hs(vec3(ce.x,se,8.))>.26)ly=hs(vec3(floor(ce.x/2.),se,3.))>.5?6.:3.;
 if(ly<-1.5){float g=.7+.3*rn(vWP.xz*1.3);xE+=vTin*g*1.5;diffuseColor.rgb=vec3(.1);rug=.2;}
 else{vec2 u2=vec2(f.x,1.-f.y);dx.y=-dx.y;dy.y=-dy.y;vec3 c=textureGrad(uCor,vec3(u2,ly),dx,dy).rgb,n=textureGrad(uNor,vec3(u2,ly),dx,dy).rgb,o=textureGrad(uOrm,vec3(u2,ly),dx,dy).rgb;
 bool so=vInf.z<.5||vInf.z>1.5;gVid=so?0.:n.b;float lu=dot(c,vec3(.3,.59,.11));vec3 ct=so?c*vTin:mix(c,mix(c,vec3(lu)*1.15,.35)*vTin,o.b);// manchas de chuva e sujeira
 float suj=rn(vec2(vCe.x*1.7+se,vCe.y*.23))*.5+rn(vWP.xz*.31+vWP.y*.17)*.5;ct*=mix(.70,1.12,suj);gNr=(n.rg-.5)*2.*(so?1.1:1.35);rug=mix(o.g,.06,gVid);xAO=mix(o.r,1.,gVid*.7);diffuseColor.rgb=mix(ct,vec3(.012,.016,.02),gVid);
 if(gVid>.02){vec3 nn=normalize(vNw),tg=vec3(nn.z,0.,-nn.x),v=normalize(vWP-cameraPosition);vec3 d=vec3(dot(v,tg),v.y,-dot(v,nn));vec2 pe=vec2(max(abs(dx.x),abs(dy.x)),max(abs(dx.y),abs(dy.y)));float ks=hs(vec3(ce,se)),an=hs(vec3(ce.y,se,2.)),loja=step(ce.y+vCe.y*0.,.5)*step(9.5,ly);float ac=step(ks,ly>8.5&&ly<9.5?.16+.55*step(.62,an):.40);ac=max(ac,loja*step(ks,.86));float tom=hs(vec3(ks*91.,se,4.));vec3 cc=tom<.62?vec3(1.,.66,.34):tom<.86?vec3(1.,.84,.62):tom<.95?vec3(.70,.86,1.):vec3(.45,.62,1.)*(.7+.3*sin(uT*7.*tom+ks*40.));if(ly>8.5&&ly<9.5)cc=mix(vec3(.86,.94,1.),vec3(1.,.86,.64),step(.5,an));if(loja>.5)cc=mix(vec3(1.,.70,.40),vec3(.80,.90,1.),step(.68,tom));float luz=ac*mix(.75,1.75,hs(vec3(ks*57.,2.,se)))*(1.-loja*.45);
  vec3 r=quarto(f,d,ks*77.+ce.x,1.,cc,loja),me=cc*.40;float lod=smoothstep(.05,.22,max(pe.x,pe.y));xE+=mix(r,me,lod)*(luz*1.45+.012)*gVid;}
 }`;
export const matCid=liga(new T.MeshStandardMaterial({color:0xffffff,roughness:.7}),{k:'cid',vp:'attribute vec4 aInf;attribute vec3 aTin;flat varying vec4 vInf;varying vec3 vTin,vNw;varying vec2 vCe;',v:'vInf=aInf;vTin=aTin;vCe=uv;vNw=normal;',fp:'varying vec3 vNw;'+CORF,cor:CORC,rug:'float roughnessFactor=rug;',
 nor:`{vec3 nn=normalize(vNw),tg=abs(nn.y)>.7?vec3(1.,0.,0.):normalize(vec3(nn.z,0.,-nn.x)),bt=cross(nn,tg);if(abs(nn.y)>.7)bt=vec3(0.,0.,-1.);normal=normalize((viewMatrix*vec4(normalize(nn+tg*gNr.x+bt*gNr.y),0.)).xyz);}`,
 luz:'reflectedLight.indirectSpecular*=mix(1.,2.4,gVid);'});
matCid.envMapIntensity=1;
// ---- asfalto molhado, faixas e poças com reflexo da rua
export const matRua=liga(new T.MeshStandardMaterial({color:0xffffff,roughness:.7}),{k:'rua',fp:'uniform highp sampler2DArray uCor,uNor,uOrm;uniform sampler2D uRef;uniform float uRefK;uniform vec2 uRes;float gPo;vec2 gNr;',
 cor:`vec2 p=vWP.xz,u=p/4.;vec3 c=texture(uCor,vec3(u,16.)).rgb;c=mix(c,texture(uCor,vec3(u*.37+.2,16.)).rgb,.4);vec3 o=texture(uOrm,vec3(u,16.)).rgb;gNr=(texture(uNor,vec3(u,16.)).rg-.5)*2.;xAO=o.r;
 float ax=abs(p.x-${BX}.*round(p.x/${BX}.)),az=abs(p.y-${BZ}.*round(p.y/${BZ}.));float ns=step(${RUA}.,az),ew=step(${RUA}.,ax),lx=fwidth(p.x)+.01,lz=fwidth(p.y)+.01,m=0.;
 #define FX(a,b,w) (1.-smoothstep(b-w,b+w,abs(a)))
 m=max(m,ns*FX(ax,.07,lx)*step(.45,fract(p.y/6.)));m=max(m,ew*FX(az,.07,lz)*step(.45,fract(p.x/6.)));m=max(m,ns*FX(ax-3.75,.05,lx)*.7);m=max(m,ew*FX(az-3.75,.05,lz)*.7);
 float fa=step(${RUA}.,ax)*step(ax,${RUA}.+3.)*step(az,5.6)*step(.5,fract(p.y/1.15)),fb=step(${RUA}.,az)*step(az,${RUA}.+3.)*step(ax,5.6)*step(.5,fract(p.x/1.15));m=max(m,max(fa,fb));m=max(m,step(abs(ax-${RUA}.-3.9),.22)*step(az,5.6)+step(abs(az-${RUA}.-3.9),.22)*step(ax,5.6));
 float gas=.45+.55*rn(p*3.1);c=mix(c,vec3(.62,.60,.55)*(.7+.3*o.g),clamp(m,0.,1.)*gas*smoothstep(.12,.45,rn(p*9.)+.25));
 float po=rn(p*.21+4.)*.6+rn(p*.63)*.3+rn(p*2.3)*.1;float sar=smoothstep(4.2,5.9,ax)*ns+smoothstep(4.2,5.9,az)*ew;gPo=smoothstep(.55,.66,po+sar*.13);float mo=.5+.5*smoothstep(.2,.6,po);diffuseColor.rgb=c*mix(.62,.34,gPo)*mix(1.,.72,mo);float rug=mix(mix(o.g*.72,.34,mo),.045,gPo);`,
 rug:'float roughnessFactor=rug;',nor:`{vec2 rp=vec2(rn(vWP.xz*7.+uT*.6)-.5,rn(vWP.xz*7.+9.-uT*.5)-.5)*.012;vec2 g=mix(gNr*.75,rp,gPo);normal=normalize((viewMatrix*vec4(normalize(vec3(g.x,1.,-g.y)),0.)).xyz);gNr=g;}`,
 luz:`if(uRefK>.01){vec2 s=gl_FragCoord.xy/uRes;float r=roughnessFactor,es=mix(.05,.004,gPo);vec3 q=vec3(0.);float w=0.;for(int i=-3;i<=3;i++){float k=exp(-float(i*i)*.18);vec2 c=s+gNr*mix(.035,.02,gPo)+vec2(0.,float(i)*es);q+=min(texture(uRef,vec2(c.x,c.y)).rgb,vec3(6.))*k;w+=k;}float fr=mix(.05,1.,pow(1.-max(dot(vec3(0.,1.,0.),wV),0.),4.));reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,q/w*fr*mix(.55,1.25,gPo),uRefK);}`});
// ---- placas (nomes inventados)
const NOMES=[['PADARIA AURORA','#ffb056'],['Farmácia Vida','#58ffa8'],['CINE LUZ','#ff5a7a'],['LIVRARIA','#8fd0ff'],['Bar do Nilo','#ff8a3a'],['LAVANDERIA 24H','#7fe6ff'],['PIZZARIA','#ff6a4a'],['Café Central','#ffd08a'],['HOTEL REALCE','#ff4f9a'],['MERCADO','#a8ff7a'],['Sapataria','#ffe08a'],['DISCOS & CIA','#c08aff'],['Flores da Zefa','#ff9ac0'],['BARBEARIA','#ff5050'],['RELOJOARIA','#ffe6b0'],['Estúdio Som','#6aa8ff']];
export function placas(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');NOMES.forEach(([t,k],i)=>{const X=(i%2)*512,Y=(i>>1)*128,inv=i%3===0;x.fillStyle=inv?k:'#07080b';x.fillRect(X,Y,512,128);if(!inv){x.strokeStyle=k;x.lineWidth=5;x.strokeRect(X+12,Y+12,488,104)}x.textAlign='center';x.textBaseline='middle';let s=74;do{x.font=`700 ${s}px Saira,Arial Narrow,sans-serif`;s-=3}while(x.measureText(t).width>440);if(!inv){x.shadowColor=k;x.shadowBlur=18}x.fillStyle=inv?'#140c08':k;x.fillText(t,X+256,Y+67);x.shadowBlur=0});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const p=[],u=[],id=[];PLACAS.forEach(l=>{const k=p.length/3,tx=l.nz,tz=-l.nx,w=l.w/2,h=l.w/8,U0=(l.q%2)/2,V0=1-((l.q>>1)+1)/8;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(l.x+tx*a*w,l.y+b*h,l.z+tz*a*w);u.push(U0+(a+1)/4,V0+(b+1)/16)}id.push(k,k+1,k+2,k,k+2,k+3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);
 return[g,new T.ShaderMaterial({uniforms:{m:{value:t},uT:U.uT},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D m;uniform float uT;varying vec2 u;varying vec3 w;void main(){vec3 c=texture2D(m,u).rgb;float h=fract(sin(dot(floor(u*vec2(2.,8.)),vec2(12.9,78.2)))*437.5);gl_FragColor=vec4(c*2.6*(h>.9?.75+.25*step(.1,fract(uT*3.1+h*9.)):1.),1.);}'})]}
export {GR};
