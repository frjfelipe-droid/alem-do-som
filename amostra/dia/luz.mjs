// luz que volta dos prédios e quanto de céu cada canto vê, calculada antes (volume que se repete). uso: node luz.mjs [tarde]
import {readFileSync,writeFileSync} from 'fs';import {planta,PRED,PX,PZ,LX,SOL as SD,SOLT,chaoCidade} from './src/planta.js';
const M=JSON.parse(readFileSync(new URL('arte/modulos.json',import.meta.url)));planta(Object.fromEntries(Object.entries(M).map(([k,v])=>[k,v.h])));
const TA=process.argv[2]==='tarde',SOL=TA?SOLT:SD;const NX=96,NY=16,NZ=108,X0=-24,XW=384,YM=90;// altura: y=YM*t*t
const RS=1.5,W=Math.round(XW/RS),D=Math.round(PZ/RS),A=new Float32Array(W*D),C=new Float32Array(W*D*3);
for(let k=0;k<D;k++)for(let i=0;i<W;i++){const x=X0+(i+.5)*RS,z=(k+.5)*RS,o=k*W+i;A[o]=0;const pq=x<34||x>297,c=x<0||x>LX?[.05,.09,.10]:pq?[.10,.16,.05]:chaoCidade(x,z)?[.36,.35,.33]:[.07,.07,.075];C.set(c,o*3)}
for(const p of PRED)for(let k=Math.floor(p.z0/RS);k<p.z1/RS;k++)for(let i=Math.floor((p.x0-X0)/RS);i<(p.x1-X0)/RS;i++){const o=k*W+i;if(p.h>A[o]){A[o]=p.h;C.set(p.tc.map(v=>v*.62),o*3)}}
const cel=(x,z)=>{const i=Math.floor((x-X0)/RS);if(i<0||i>=W)return -1;let k=Math.floor(z/RS)%D;if(k<0)k+=D;return k*W+i};
const sol=(x,y,z)=>{for(let t=1.2;t<(TA?520:150);t+=1.8){const Y=y+SOL[1]*t;if(Y>150)return 1;const o=cel(x+SOL[0]*t,z+SOL[2]*t);if(o<0)return 1;if(A[o]>Y)return 0}return 1};
const N=72,DI=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]}),SC=TA?[3.6,1.75,.62]:[3.3,2.95,2.4];
const out=new Float32Array(NX*NY*NZ*4);
for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=X0+(i+.5)*XW/NX,z=(k+.5)*PZ/NZ,y=.4+YM*((j+.5)/NY)**2,o=(i+j*NX+k*NX*NY)*4,c0=cel(x,z);if(c0>=0&&A[c0]>y){out[o+3]=-1;continue}
 let s=0,sw=0,b=[0,0,0];for(const d of DI){let hit=-1,X,Y,Z;for(let t=.8;t<170;t+=t<20?1:2.4){X=x+d[0]*t;Y=y+d[1]*t;Z=z+d[2]*t;if(Y>150)break;const q=cel(X,Z);if(q<0){if(Y<0){hit=0;break}if(t>60&&d[1]>=0)break;continue}if(A[q]>Y||Y<0){hit=q;break}}
  const w=d[1]>0?1:.0;if(d[1]>0)sw+=.35+d[1];if(hit<0){if(d[1]>0)s+=.35+d[1];continue}const e=.8;const l=sol(X-d[0]*e,Math.max(.3,Y-d[1]*e),Z-d[2]*e);const ch=A[hit]<=0,nl=ch?SOL[1]:.5;for(let q=0;q<3;q++)b[q]+=C[hit*3+q]*(l*nl*SC[q]+(TA?[.13,.10,.10][q]:.16))}
 for(let q=0;q<3;q++)out[o+q]=b[q]/N*1.9;out[o+3]=s/sw}
// espalha para dentro dos prédios, para não vazar preto nas paredes
for(let v=0;v<4;v++){const c=out.slice();for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=(i+j*NX+k*NX*NY)*4;if(c[o+3]>=0)continue;let n=0,t=[0,0,0,0];for(const[a,b,d]of[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]]){const I=i+a,J=j+b,K=(k+d+NZ)%NZ;if(I<0||I>=NX||J<0||J>=NY)continue;const q=(I+J*NX+K*NX*NY)*4;if(c[q+3]<0)continue;n++;for(let e=0;e<4;e++)t[e]+=c[q+e]}if(n)for(let e=0;e<4;e++)out[o+e]=t[e]/n}}
const B=Buffer.alloc(NX*NY*NZ*4);let mx=0;for(let i=0;i<B.length;i++){let v=Math.max(0,out[i]);if(i%4<3){mx=Math.max(mx,v);v=Math.sqrt(v/2)}B[i]=Math.min(255,v*255+.5)}writeFileSync(new URL('arte/'+(TA?'tarde':'dia')+'_luz.bin',import.meta.url),B);console.log('prédios',PRED.length,'maior volta',mx.toFixed(2),'bytes',B.length,'fachadas',PRED.reduce((s,p)=>s+p.fa.reduce((a,f)=>a+f.n*f.f,0),0),'mais altos',PRED.map(p=>Math.round(p.h)).sort((a,b)=>b-a).slice(0,8).join())
