// corpo solto do Rubro: na acrobacia o quadril começa o giro e a coluna, o pescoço e a cabeça chegam depois, cada um puxado por uma mola.
// Braços e pernas abrem com a força do giro, encolhem no meio (o giro acelera) e abrem de novo antes da próxima teia.
import {cl,suav,volta} from '../../src/base.js';
import {H} from '../../src/heroi.js';
const TAU=6.28319,R4=()=>[0,0,0,0],K=[170,155,140,125],D=[19,18,17,16],LIM=[.30,.32,.24,.28];
// elos: 0 cintura, 1 peito, 2 pescoço, 3 cabeça. x: cambalhota, y: giro no eixo, z: inclinação de lado
const ex=()=>({q:0,o:0,a:R4(),w:R4()}),X=ex(),Y=ex(),Z=ex(),PE=[0,1,2,3].map(i=>({a:0,w:0,k:[128,142,150,134][i],d:[14,15.5,17,15][i]}));
let g0=0,t0=0,r0=0,on=0,ab=0,wm=0;const M=Object.fromEntries([1,2,3,4,5,9,6,7,10,11,13,14,17,18].map(i=>[i,[0,0,0]]));
export const SO={max:0,ab:0,en:0};
// o tranco da teia: a coluna arqueia para trás, de baixo para cima
export function tranco(f){for(let i=0;i<4;i++)X.w[i]-=f*[3.2,4.6,3.4,2.4][i]}
function passo(e,q1,dt,n){const q0=e.q,h=dt/n,v=(q1-q0)/dt;for(let s=1;s<=n;s++){let p=q0+v*h*s,w=v;for(let i=0;i<4;i++){e.w[i]+=((p-e.a[i])*K[i]+(w-e.w[i])*D[i])*h;e.a[i]+=e.w[i]*h;p=e.a[i];w=e.w[i]}}e.q=q1;e.o=v}
const rel=(e,i)=>{const d=e.a[i]-(i?e.a[i-1]:e.q);return LIM[i]*Math.tanh(d*.62/LIM[i])},zera=(e,q)=>{e.q=q;e.a.fill(q);e.w.fill(0)};
export function corpoSolto(o,dt0,lado,mira){if(dt0<=0)return;const dt=Math.min(dt0,.033),ar=H.est==='ar'||H.est==='teia',g=H.giro+H.arf,u=1-H.mort,gi=H.mort>0;
 // ângulo sem salto: a volta completa não pode virar um puxão ao contrário
 const qx=X.q+volta(g-g0,TAU),qy=Y.q+volta(H.tor-t0,TAU)+cl(volta(H.rumo-r0,TAU),-.2,.2);g0=g;t0=H.tor;r0=H.rumo;
 if(!ar&&on<.01){zera(X,qx);zera(Y,qy);zera(Z,0);for(const p of PE){p.a=qx;p.w=0}ab=0;return}
 on+=((ar?1:0)-on)*(1-Math.exp(-(ar?10:9)*dt));const n=Math.max(1,Math.ceil(dt*90));passo(X,qx,dt,n);passo(Y,qy,dt,n);passo(Z,(gi?.34*lado*Math.sin(u*Math.PI):0)-H.rol*.6-cl(H.tur*.10,-.25,.25),dt,n);
 // recolhe só no meio da volta; em volta: abre pela força do giro
 const tk=gi?suav(.26,.42,u)*suav(.70,.54,u):0,cf=cl((X.o*X.o+Y.o*Y.o*.6)/110,0,1);ab+=((gi?Math.max(cf*(1-tk),H.vg?.55*suav(.02,.12,u)*suav(.30,.20,u)+.85*suav(.62,.74,u)*suav(1,.90,u):0):0)-ab)*(1-Math.exp(-13*dt));SO.ab=Math.max(SO.ab,ab);SO.en=Math.max(SO.en,tk);
 for(const p of PE){const h=dt/n;for(let s=1;s<=n;s++){const q=X.q-X.o*dt*(1-s/n);p.w+=((q-p.a)*p.k+(X.o-p.w)*p.d)*h;p.a+=p.w*h}}
 const x=[0,1,2,3].map(i=>rel(X,i)*on),y=[0,1,2,3].map(i=>rel(Y,i)*on*.8),z=[0,1,2,3].map(i=>rel(Z,i)*on),b=.13*lado*Math.sin(u*TAU)*(gi?on:0);SO.max=Math.max(SO.max,Math.abs(x[0]+x[1]+x[2]+x[3]));
 for(let i=0;i<4;i++){const m=M[i+1];m[0]=x[i];m[1]=y[i];m[2]=z[i]+(i<2?b:-b*.5)}
 const pe=i=>.62*Math.tanh((PE[i].a-X.q)*.75/.62)*on,vi=gi&&H.vt&&!H.vg?1:0,e=tk*on*(vi?.0:H.cg==='abre'?.55:1),A=ab*on;wm=mira;
 // braços 6/10, pernas 13/17: cada um com o seu atraso
 M[6][0]=pe(0)*.9-.35*e;M[10][0]=pe(1)*.9-.42*e;M[6][2]=.95*A-.10*e;M[10][2]=-.80*A+.10*e;M[7][0]=.25*A-.65*e-Math.abs(pe(0))*.4;M[11][0]=.18*A-.72*e-Math.abs(pe(1))*.4;
 M[13][0]=pe(2)*.8-.52*e+.10*A;M[17][0]=pe(3)*.8-.38*e-.16*A;M[13][2]=.24*A;M[17][2]=-.24*A;M[14][0]=.55*e+.18*A;M[18][0]=.42*e+.34*A;
 o.mais(M)}
