// planta da cidade de dia: uma ilha entre rios que se repete sem emenda. Só contas, sem desenho (também usada por luz.mjs)
export const PX=560,PZ=420,LX=330,RUZ=84,NIV=-1.25;// período em x e z; largura da ilha; passo das ruas; nível da água
export const AVE=[45,125,206,286],COL=[56,137,218],LAR=57,Z0=18,COM=66;// centros das avenidas (z livre); começo e largura das quadras; quadra em z
const un=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};export const SOL=un([-.56,.80,.42]),SOLT=un([-.20,.195,.96]);// sol do dia e do fim de tarde (baixo, quase no fim da avenida)
export const hash=(a,b=0,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return((h^(h>>>13))>>>0)/4294967296};
const sorte=s=>{let n=0;return(a=0,b=1)=>a+(b-a)*hash(s,++n,7)};
export const NOMES=['verm','creme','escuro','ferro','verde','pedra','amar','grade','vidro','lojaA','lojaB','porta','rolo','cega','cegaB'];
const id=n=>NOMES.indexOf(n);
// estilo: módulo, térreos, parede cega, cornija (0 simples, 1 grande com mísulas), cores
const EST=[
 {m:'verm',t:['lojaA','porta','lojaB','lojaA'],c:'cega',k:1,tin:[[1,1,1],[.80,.74,.74],[1.12,.98,.88],[.92,.86,.80]],h:[4,8],tc:[.17,.10,.075]},
 {m:'creme',t:['lojaB','lojaA','lojaA'],c:'cegaB',k:0,tin:[[1,1,1],[1.0,.93,.82],[1.08,1.06,1.02],[.95,.80,.68]],h:[5,9],tc:[.62,.56,.45]},
 {m:'escuro',t:['lojaA','porta','rolo'],c:'cega',k:1,tin:[[1,1,1],[1.5,1.25,1.15],[1.2,1.2,1.2]],h:[5,9],tc:[.10,.075,.065]},
 {m:'ferro',t:['lojaA','lojaA','lojaB'],c:'cegaB',k:1,tin:[[1,1,1],[1.10,1.12,1.12],[1.02,.92,.76],[.86,.90,.92]],h:[4,6],tc:[.66,.61,.52]},
 {m:'verde',t:['lojaA','lojaA'],c:'cega',k:1,tin:[[1,1,1],[1.2,1.1,1.15],[2.1,1.15,.95]],h:[5,7],tc:[.11,.14,.12]},
 {m:'pedra',t:['lojaB','porta','lojaB'],c:'cegaB',k:1,tin:[[1,1,1],[1.05,1.05,1.05],[.92,.88,.84]],h:[6,12],tc:[.60,.53,.42]},
 {m:'amar',t:['lojaB','rolo','lojaA'],c:'cegaB',k:0,tin:[[1,1,1],[1.1,1.02,.92],[.90,.84,.80]],h:[5,10],tc:[.50,.42,.32]},
 {m:'grade',t:['lojaB'],c:'cegaB',k:0,tin:[[1,1,1],[1.08,1.02,.94],[.86,.88,.92]],h:[13,22],tc:[.50,.48,.45]},
 {m:'vidro',t:['lojaB'],c:'grade',k:0,tin:[[1,1,1]],h:[22,34],tc:[.4,.42,.45]}];
export const PRED=[],GRU=Array.from({length:15},()=>[]),PRACA=1+2*3;// grupo = coluna + linha*3
export function planta(ALT){// ALT: altura de cada módulo
 const faz=(g,x0,z0,nx,nz,e,fl,s,L,y0=0,tr=-1)=>{const E=EST[e],R=sorte(s),am=ALT[E.m],at=y0?0:4.6,tin=E.tin[Math.floor(R()*E.tin.length)],x1=x0+nx*3,z1=z0+nz*3,h=y0+at+fl*am;
  const p={id:PRED.length,g,x0,x1,z0,z1,h,y0,ci:[],B:null,e,s,k:E.k,tin,tc:E.tc.map((v,i)=>Math.min(.9,v*tin[i])),am,fa:[],alto:h>62};
  // lados: 0 -x, 1 +x, 2 -z, 3 +z. L diz quais dão para a rua
  [[x0,z0,0,1,-1,0,nz],[x1,z1,0,-1,1,0,nz],[x1,z0,-1,0,0,-1,nx],[x0,z1,1,0,0,1,nx]].forEach(([x,z,dx,dz,ax,az,n],i)=>{const r=L[i];if(!y0){const T=[];let ult=-1;for(let k=0;k<n;k++){let t;if(!r)t=E.c==='grade'?'cegaB':E.c;else{const v=hash(s,k>>1,i+3);t=E.t[Math.floor(v*E.t.length)];if((t==='porta'||t==='rolo')&&(k%2||ult===t))t=E.t[0];ult=t}T.push(id(t))}p.fa.push({x,z,dx,dz,ax,az,n,y:0,al:4.6,ty:T,f:1,m:-1,rua:r,l:i})}
   p.fa.push({x,z,dx,dz,ax,az,n,y:y0+at,al:am,f:fl,m:id(r||E.k===9?E.m:E.c),rua:r,l:i})});
  PRED.push(p);GRU[g].push(p);return p};
 for(let c=0;c<3;c++)for(let r=0;r<5;r++){const g=c+r*3,X=COL[c],Z=r*RUA_+Z0;if(g===PRACA)continue;
  if(g===1){const a=faz(g,X,Z,19,22,7,4,901,[1,1,1,1]);faz(g,X+9,Z+9,13,16,8,30,902,[1,1,1,1],a.h);continue}
  if(g===11){const a=faz(g,X,Z,19,22,5,5,903,[1,1,1,1]);faz(g,X+6,Z+12,15,14,7,26,904,[1,1,1,1],a.h);continue}
  for(let l=0;l<2;l++){const R=sorte(g*31+l*7+3);let k=0,ue=-1;while(k<22){let w=Math.floor(R(5,9.99));if(22-k-w<5)w=22-k;let e=Math.floor(R()*7);if(e===ue)e=(e+1+Math.floor(R()*5))%7;ue=e;const v=R();if(v>.93)e=7;if(v>.90&&v<=.93&&c!==0)e=8;const E=EST[e];let fl=Math.floor(R(...E.h));if(c===0&&l===0)fl=Math.min(fl,6);
   faz(g,l?X+30:X,Z+k*3,9,w,e,fl,g*977+l*101+k*13+5,[l===0,l===1,k===0,k+w>=22]);k+=w}}}
 return PRED}
const RUA_=RUZ;
const dob=(v,p)=>v-p*Math.floor(v/p);
export const dobra=(x,z)=>[dob(x,PX),dob(z,PZ)];
export const noRio=x=>dob(x,PX)>LX;
// altura do chão (rua 0, calçada e parque .16)
export function chaoCidade(x,z){const X=dob(x,PX),Z=dob(z,RUZ);if(X>LX)return NIV;if(X<34||X>297)return .16;for(const a of AVE)if(Math.abs(X-a)<7)return 0;return Math.abs(Z-9)<5?0:.16}
// prédios perto de um ponto
const VIZ=new Map();// guarda a lista de cada quadra: as contas de colisão não criam nada a cada passo
export function vizinhos(x,z){const ix=Math.floor(x/PX),X=x-ix*PX,iz=Math.floor(z/PZ),Z=z-iz*PZ;const c=Math.round((X-84.5)/81),j=Math.round((Z-51)/RUZ),ch=((ix+512)*1024+iz+512)*256+(c+2)*16+j+2;const ja=VIZ.get(ch);if(ja)return ja;const r=[];if(VIZ.size>600)VIZ.clear();VIZ.set(ch,r);for(let a=c-1;a<=c+1;a++){if(a<0||a>2)continue;for(let b=j-1;b<=j+1;b++){const w=((b%5)+5)%5,oz=(iz+Math.floor(b/5))*PZ;for(const p of GRU[a+w*3])r.push([p,ix*PX,oz])}}return r}
