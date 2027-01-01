// molejo: tira a rigidez de todo mundo. Por cima do movimento gravado, cada corpo ganha:
// - coluna em corrente (três molas ligadas): quadril mexe, peito chega depois, cabeça por último
// - parado, o peso passa de uma perna para a outra, com passinho de verdade, e a postura muda ao acaso
// - braços que não ficam pendurados: mão na cintura, no bolso, braços cruzados, mãos juntas, coçar a nuca, olhar o relógio
// - andar com balanço próprio (cada pessoa tem o seu)
import {T,cl,mix,suav} from './base.js';
import {dobra,MOV,NB} from './gente.js';
const R=(a,b)=>a+Math.random()*(b-a),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),e0=new T.Euler(),pt=[new T.Vector3(),new T.Vector3()];
const gira=(b,x,y,z,k=1)=>b.quaternion.multiply(q0.setFromEuler(e0.set(x*k,y*k,z*k,'XYZ')));
const LADO=(b)=>b===6?1:-1;
// jeitos de deixar os braços. cada item: [ombro, osso de referência, pulso [fora, cima, frente], para onde vai o cotovelo, para onde apontam os dedos, para onde olha a palma]
// "fora" é sempre para o lado daquele braço
const CIN=[0,[.200,.135,.000],[1,-.05,-.75],[-.50,-.62,.60],[-1,-.1,-.1]],BOL=[0,[.200,.035,.050],[.55,-.2,-1],[-.12,-1,.22],[-1,0,.1]];
export const JEITO={
 cintura:s=>[[s,...CIN]],cinturas:()=>[[6,...CIN],[10,...CIN]],
 cruzados:s=>[[s,2,[-.055,.075,.200],[.75,-1,.0],[-1,.16,-.10],[0,-.15,-1]],[16-s,2,[-.040,.045,.165],[.75,-1,.0],[-1,-.10,-.16],[0,-.1,-1]]],
 juntas:s=>[[s,0,[.050,.040,.190],[1,-.5,-.4],[-.72,-.68,.05],[-.1,-.2,-1]],[16-s,0,[.050,.030,.165],[1,-.5,-.4],[-.72,-.68,.05],[-.1,-.2,-1]]],
 atras:s=>[[s,0,[.055,.075,-.165],[1,-.2,-.5],[-.80,-.60,.0],[.0,.1,-1]],[16-s,0,[.055,.060,-.140],[1,-.2,-.5],[-.80,-.60,.0],[.0,.1,-1]]],
 bolso:s=>[[s,...BOL]],bolsos:()=>[[6,...BOL],[10,...BOL]],
 queixo:s=>[[s,4,[.045,-.205,.135],[.35,-1,.25],[-.45,.88,-.08],[-.3,.1,-1]],[16-s,2,[-.050,.055,.190],[.8,-1,.0],[-1,.1,-.05],[0,.3,-1]]],
 braco:s=>[[s,16-s+1,[.130,.045,.070],[.8,-1,-.1],[-1,.05,-.30],[0,-.1,-1]]]};
// gestos soltos, que começam e terminam: [duração, jeito, cabeça x, cabeça z]
const ATO={nuca:[2.4,s=>[[s,4,[.125,-.030,-.040],[1,.35,.35],[-.80,.25,-.50],[-.5,.1,.9]]],.16,.10],relogio:[2.0,()=>[[6,2,[.010,.050,.265],[.8,-.8,.1],[-1,.05,.12],[0,-1,-.25]]],.42,-.04],cabelo:[1.8,s=>[[s,4,[.140,.040,.045],[1,.0,.7],[-.45,.85,-.25],[-1,-.3,-.2]]],.05,.12],ombros:[1.9,()=>[],-.10,.16]};
// braço com controle total: põe o pulso no alvo, o cotovelo no lado pedido, e vira a mão (metade do giro fica no antebraço, como no corpo de verdade)
const DE=[.134,-.748,.650],PA=[-.754,-.503,-.422],Bx=new T.Vector3(),By=new T.Vector3(),Bz=new T.Vector3(),m4=new T.Matrix4(),qb=[0,1,2,3,4,5].map(()=>new T.Quaternion()),V=[0,1,2,3,4,5,6,7].map(()=>new T.Vector3());
const base=(q,y,n)=>{By.copy(y).normalize();Bz.copy(n).addScaledVector(By,-n.dot(By)).normalize();Bx.crossVectors(By,Bz);return q.setFromRotationMatrix(m4.makeBasis(Bx,By,Bz))};
const repouso=(o,b)=>{o.rep||(o.rep={});if(o.rep[b])return o.rep[b];const s=LADO(b),J=[0,1,2].map(i=>new T.Vector3().setFromMatrixPosition(m4.copy(o.inv[b+i]).invert())),u=J[1].clone().sub(J[0]),f=J[2].clone().sub(J[1]),n=u.clone().cross(f);return o.rep[b]={l1:u.length(),l2:f.length(),u:base(new T.Quaternion(),u,n).invert(),f:base(new T.Quaternion(),f,n).invert(),h:base(new T.Quaternion(),v1.set(DE[0]*s,DE[1],DE[2]),v2.set(PA[0]*s,PA[1],PA[2])).invert(),ef:f.clone().normalize()}};
export function braco(o,b,alvo,polo,dedos,palma,k){if(k<=.001)return;const B=o.B,r=repouso(o,b),e=B[0].parent.matrixWorld.elements,s=LADO(b),D=(v,c)=>v.set(e[0]*c[0]*s+e[4]*c[1]+e[8]*c[2],e[1]*c[0]*s+e[5]*c[1]+e[9]*c[2],e[2]*c[0]*s+e[6]*c[1]+e[10]*c[2]);
 const O=V[0].setFromMatrixPosition(B[b].matrixWorld),es=Math.hypot(e[0],e[1],e[2]),l1=r.l1*es,l2=r.l2*es,A=V[1].copy(alvo).sub(O),d=cl(A.length(),Math.abs(l1-l2)+.03,(l1+l2)*.995);A.normalize();const P=D(V[2],polo);P.addScaledVector(A,-P.dot(A)).normalize();const ca=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),u=V[3].copy(A).multiplyScalar(ca).addScaledVector(P,Math.sqrt(1-ca*ca)),f=V[4].copy(A).multiplyScalar(d).addScaledVector(u,-l1).normalize(),n=V[5].crossVectors(u,f);
 const qu=base(qb[0],u,n).multiply(r.u),qf=base(qb[1],f,n).multiply(r.f),qh=base(qb[2],D(V[6],dedos),D(V[7],palma)).multiply(r.h);
 {const q=qb[3].copy(qf).invert().multiply(qh),p=q.x*r.ef.x+q.y*r.ef.y+q.z*r.ef.z;let a=2*Math.atan2(p,q.w);if(a>Math.PI)a-=6.28318;if(a<-Math.PI)a+=6.28318;qf.multiply(qb[4].setFromAxisAngle(r.ef,a*.55))}
 const pai=B[b].parent.getWorldQuaternion(qb[4]).invert();const lu=pai.multiply(qu),lf=qu.clone().invert().multiply(qf),lh=qb[5].copy(qf).invert().multiply(qh);B[b].quaternion.slerp(lu,k);B[b+1].quaternion.slerp(lf,k);B[b+2].quaternion.slerp(lh,k);B[b].updateMatrixWorld(true)}
// lista de mãos: [ombro, osso, pulso, cotovelo, dedos, palma]. q: o osso de referência é de outra pessoa
export const maosEm=(o,L,f=1,q=o)=>{if(f<=.001||!L.length)return;const B=o.B,r=o.raiz;r.updateMatrixWorld(true);const m=B[0].parent.matrixWorld.elements;for(const[b,ref,p,po,de,pa_]of L){const a=v3.setFromMatrixPosition(q.B[ref].matrixWorld),X=p[0]*LADO(b);a.x+=m[0]*X+m[4]*p[1]+m[8]*p[2];a.y+=m[1]*X+m[5]*p[1]+m[9]*p[2];a.z+=m[2]*X+m[6]*p[1]+m[10]*p[2];braco(o,b,a,po,de,pa_,f)}};
const novaPostura=(c,medo)=>{const s=Math.random()<.5?-1:1,f=R(.45,1.15);c.Q=[.040*f*s,.075*f*s,R(-.13,.13),R(-.015,.075),R(-.10,.10)-.0,R(-.02,.09),-.055*f*s+R(-.02,.02),-.062*f*s+R(-.03,.03),R(-.06,.06),R(-.09,.09),R(-.34,-.06),R(-.34,-.06),R(-.05,.10),R(-.05,.10),R(-.03,.12),R(-.03,.12)];
 // pés: abertos, um à frente, um virado
 const ab=R(-.02,.075),fr=R(-.10,.11);c.pq=[[ab,fr*.6],[-ab*R(.3,1),-fr*.6]];c.prox=R(3.2,9);
 const l=Object.keys(JEITO).filter(n=>n!=='queixo'&&n!=='braco'),u=Math.random();c.jq=medo?(u<.5?'juntas':null):u<.42?null:c.gosto&&u<.62?c.gosto:l[Math.floor(Math.random()*l.length)];c.js=Math.random()<.5?6:10};
export function nasceCorpo(o){const l=Object.keys(JEITO).filter(n=>n!=='queixo'&&n!=='braco');const c=o.cp={se:R(0,99),bal:R(.25,.75),P:new Array(16).fill(0),Q:0,ps:[[0,0],[0,0]],pq:0,pp:[1,1],pa:[[0,0],[0,0]],prox:0,j:null,jk:0,jq:null,js:10,ato:null,at:0,az:R(5,16),as:10,gosto:Math.random()<.6?l[Math.floor(Math.random()*l.length)]:null,m:[[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]],x:null,v:[0,0,0],a:[0,0,0],r:0};novaPostura(c);c.P=c.Q.slice();c.jk=c.jq?1:0;c.j=c.jq;c.ps=c.pq.map(p=>p.slice())}
const media=k=>{const m=MOV[k];if(!m.m){m.m=[];for(let b=0;b<NB;b++){const s=[0,0,0,0];for(let i=0;i<m.n;i++){const j=(i*NB+b)*4,d=m.q[j]*m.q[b*4]+m.q[j+1]*m.q[b*4+1]+m.q[j+2]*m.q[b*4+2]+m.q[j+3]*m.q[b*4+3]<0?-1:1;for(let e=0;e<4;e++)s[e]+=m.q[j+e]*d}m.m.push(new T.Quaternion(...s).normalize())}}return m.m};
// peso: 1 completo, 0 desliga. semMao: a cena já está usando as mãos
export function molejo(o,dt,s){const c=o.cp,B=o.B,w=o.w,r=o.raiz;if(!c||dt<=0)return;const forca=o.molho??1;if(forca<=0)return;const t=(c.t=(c.t||R(0,50))+dt),n=(a,b)=>(Math.sin(t*a+c.se+b)+Math.sin(t*a*1.71+c.se*2.3+b*3)*.6+Math.sin(t*a*.43+b*5+c.se)*.8)*.42;
 const pa=cl(((w.parado||0)+(w.parado2||0)+(w.altivo||0)*.6)/s,0,1),se=((w.senta||0)+(w.senta2||0))/s;let vk=null,vp=0;for(const k in w)if(MOV[k].v&&w[k]/s>vp){vp=w[k]/s;vk=k}
 if(!isFinite(c.r+c.a[0]+c.a[1]+c.a[2]+c.m[0][0]+c.m[1][2]+c.m[2][4]+c.P[0]+c.jk)){globalThis.CURAS?.add('molejo');c.x=c.v=null;c.r=0;c.a.fill(0);for(const m of c.m)m.fill(0);c.P.fill(0);c.jk=0}
 // ---- coluna em corrente: atraso do tronco quando o corpo acelera, freia ou vira
 {const p=r.position,q=r.quaternion;e0.setFromQuaternion(q,'YXZ');const yw=e0.y;if(!c.x||o.novo||Math.abs(p.x-c.x[0])+Math.abs(p.z-c.x[2])+Math.abs(p.y-c.x[1])>Math.max(3,130*dt)){c.x=[p.x,p.y,p.z,yw];c.v=null}else{const h=Math.max(dt,.004),S=Math.sin(yw),K=Math.cos(yw),dx=(p.x-c.x[0])/h,dy=(p.y-c.x[1])/h,dz=(p.z-c.x[2])/h,V=[dx*S+dz*K,dx*K-dz*S,dy];let dr=yw-c.x[3];dr-=Math.round(dr/6.2832)*6.2832;if(c.v){const f=1-Math.exp(-14*dt);for(let i=0;i<3;i++)c.a[i]+=(cl((V[i]-c.v[i])/h,-60,60)-c.a[i])*f;c.r+=(cl(dr/h,-7,7)-c.r)*f}c.v=V;c.x[0]=p.x;c.x[1]=p.y;c.x[2]=p.z;c.x[3]=yw}
  const alvo=[cl(-c.a[0]*.013,-.24,.24)+cl(c.a[2]*-.004,-.12,.12)+n(.8,1)*.014,cl(c.a[1]*.013,-.20,.20)+n(.63,2)*.016,cl(-c.r*.085,-.36,.36)+n(.5,3)*.022];const pas=Math.max(1,Math.ceil(dt/.018)),h=Math.min(dt,.10)/pas;for(let k=0;k<pas;k++)for(let i=0;i<3;i++){const m=c.m[i],K=[118,96,78][i],D=[11.5,9.5,8][i];for(let e=0;e<3;e++){const a=i?c.m[i-1][e*2]:alvo[e];m[e*2+1]+=((a-m[e*2])*K-m[e*2+1]*D)*h;m[e*2]=cl(m[e*2]+m[e*2+1]*h,-.5,.5)}}
  const g=forca,[m1,m2,m3]=c.m;gira(B[1],m1[0]*.55,m1[4]*.45,m1[2]*.5,g);gira(B[2],m2[0]*.55,m2[4]*.5,m2[2]*.5,g);gira(B[3],-(m3[0]*.45),(m3[4]-m2[4])*.8,-m3[2]*.35,g);gira(B[4],-(m3[0]*.35),(m3[4]-m2[4])*.6,-m3[2]*.3,g);gira(B[6],m3[0]*.8,0,m3[2]*.55,g);gira(B[10],m3[0]*.8,0,m3[2]*.55,g);gira(B[7],-Math.abs(m3[0])*.5-Math.abs(m3[4])*.25,0,0,g);gira(B[11],-Math.abs(m3[0])*.5-Math.abs(m3[4])*.25,0,0,g)}
 // ---- andando: aumenta o balanço gravado do quadril, da coluna e dos ombros, um tanto para cada pessoa
 if(vk&&vp>.05){const M=media(vk),k=vp*c.bal*forca*(vk==='corre'?.45:1);for(const[b,f]of[[1,1],[2,1],[3,-.4],[4,-.35],[5,.7],[9,.7]]){q1.copy(M[b]);const d=q1.dot(B[b].quaternion);if(d<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);if(Math.abs(d)<.99999)B[b].quaternion.copy(q1.slerp(B[b].quaternion,1+k*f))}gira(B[2],.035*c.bal,0,0,vp)}
 // ---- sentado: respira, muda o tronco de lugar
 if(se>.05){c.prox-=dt;if(c.prox<0)novaPostura(c);const k=1-Math.exp(-1.6*dt);for(let i=0;i<16;i++)c.P[i]+=(c.Q[i]-c.P[i])*k;const P=c.P;gira(B[1],P[3]*1.3,P[4]*.8,P[6]*.9,se);gira(B[2],P[5]*1.3,P[4]*.8,P[7]*.8,se);gira(B[3],-P[3]*.8,0,-P[6]*.7+P[8],se)}
 if(pa<.03||o.lg===true){c.jk=0;c.ato=null;for(const p of c.ps){p[0]*=.8;p[1]*=.8}return}
 // ---- parado: nunca numa posição só
 const livre=!o.mov&&!(o.g>.25)&&!o.preso&&!o.semMao&&pa>.9,medo=(o.R0?.medo||0)>.45||(o.R?.medo||0)>.45;c.prox-=dt;c.az-=dt;if(c.prox<0&&!c.ato)novaPostura(c,medo);
 if(c.az<0&&!c.ato&&livre&&!medo){const L=Object.keys(ATO);c.ato=L[Math.floor(Math.random()*L.length)];c.at=0;c.as=Math.random()<.5?6:10;c.az=R(9,24)}
 {const k=1-Math.exp(-1.9*dt);for(let i=0;i<16;i++)c.P[i]+=(c.Q[i]-c.P[i])*k}const P=c.P,k=pa*forca;
 r.updateMatrixWorld(true);const N=[[13,14,15],[17,18,19]];N.forEach((l,i)=>pt[i].setFromMatrixPosition(B[l[2]].matrixWorld));
 const la=n(.47,7)*.007;B[0].position.x+=(P[0]+la)*k;B[0].position.y-=(.005+Math.abs(P[0])*.20+(1+Math.sin(o.resp*1.7))*.0015)*k;B[0].position.z+=n(.39,9)*.006*k;gira(B[0],0,P[2],P[1],k);
 gira(B[1],P[3]+n(.55,4)*.012,-P[2]*.5+P[4],-P[1]*.55+P[6],k);gira(B[2],P[5]+Math.sin(o.resp*1.7)*-.012,-P[2]*.3+P[4]*.6,-P[1]*.35+P[7],k);gira(B[3],-(P[3]+P[5])*.55,-P[4]*.8,-(P[6]+P[7]+P[1]*.1)*.45+P[8]*.5,k);gira(B[4],-(P[3]+P[5])*.35+P[9]*.5,-P[4]*.6+n(.33,6)*.035,-(P[6]+P[7])*.35+P[8]*.5,k);
 gira(B[5],0,0,P[7]*.35+Math.sin(o.resp*1.7)*.010,k);gira(B[9],0,0,P[7]*.35-Math.sin(o.resp*1.7)*.010,k);gira(B[6],P[12],0,-P[14]*.8,k);gira(B[10],P[13],0,P[15]*.8,k);gira(B[7],P[10]+n(.7,11)*.03,0,0,k);gira(B[11],P[11]+n(.66,12)*.03,0,0,k);gira(B[8],P[10]*.4,.12,0,k);gira(B[12],P[11]*.4,-.12,0,k);
 // passinho: um pé por vez vai para o lugar novo
 const ow=c.pp;for(let i=0;i<2;i++){if(ow[i]<1){ow[i]=Math.min(1,ow[i]+dt/.42)}else if(ow[1-i]>=1){const d=Math.hypot(c.pq[i][0]-c.ps[i][0],c.pq[i][1]-c.ps[i][1]);if(d>.035){c.pa[i]=c.ps[i].slice();c.pb||(c.pb=[]);c.pb[i]=c.pq[i].slice();ow[i]=0}}const e=suav(0,1,ow[i]);if(c.pb?.[i]&&ow[i]<1){c.ps[i][0]=mix(c.pa[i][0],c.pb[i][0],e);c.ps[i][1]=mix(c.pa[i][1],c.pb[i][1],e)}}
 r.updateMatrixWorld(true);{const m=B[0].parent.matrixWorld.elements;N.forEach((l,i)=>{const x=c.ps[i][0]*k,z=c.ps[i][1]*k,y=Math.sin(Math.min(1,ow[i])*Math.PI)*.045*k*(ow[i]<1?1:0);dobra(B[l[0]],B[l[1]],B[l[2]],pt[i].x+m[0]*x+m[8]*z+m[4]*y,pt[i].y+m[1]*x+m[9]*z+m[5]*y,pt[i].z+m[2]*x+m[10]*z+m[6]*y)})}
 // braços
 {if(c.jq!==c.j){c.jk=Math.max(0,c.jk-dt*1.7);if(c.jk<=0){c.j=c.jq;c.jl=c.js}}else if(c.j)c.jk=Math.min(1,c.jk+dt*(livre?1.15:0));if(!livre)c.jk=Math.max(0,c.jk-dt*3.2);
  const poeMao=(L,f)=>maosEm(o,L,f);
  let fa=0;if(c.ato){const A=ATO[c.ato];c.at+=dt/A[0];if(!livre)c.at=Math.max(c.at,.72);if(c.at>=1){c.ato=null}else{fa=suav(0,.28,c.at)*suav(1,.72,c.at);gira(B[4],A[2],0,A[3]*(c.as===6?1:-1),fa*k);if(c.ato==='ombros'){gira(B[5],0,0,.22,fa*k);gira(B[9],0,0,-.22,fa*k);gira(B[2],-.07,0,0,fa*k)}}}
  if(c.j)poeMao(JEITO[c.j](c.jl||c.js),suav(0,1,c.jk)*k*(1-fa));if(fa>0)poeMao(ATO[c.ato][1](c.as),fa*k)}}
