// o corpo que sente a luta: a pancada entra em um ponto e corre pelos ossos, um puxando o outro (cabeça, pescoço, peito, cintura, quadril),
// os braços chegam atrasados, o joelho cede e os pés ficam no lugar. Também leva o punho até o rosto do outro e a mão até o braço que vem
import {T,cl,suav} from './base.js';
import {dobra,CURA} from './gente.js';
const V=()=>new T.Vector3(),p=V(),q=V(),pe=[V(),V()],q0=new T.Quaternion(),eu=new T.Euler();
// osso: [força da mola, freio, quem puxa, quanto]
const M={4:[120,6.5],3:[135,8,4,.45],2:[88,6.2,3,.62],1:[80,6.6,2,.60],0:[70,8,1,.35],6:[62,5],7:[70,5.5],10:[62,5],11:[70,5.5]},OS=[4,3,2,1,0,6,7,10,11];
// por onde a pancada entra. s=1: veio da mão direita de quem bateu (acerta o lado esquerdo do rosto)
const TAB={cabeca:s=>({4:[-3,-15*s,6*s],3:[-1,-6*s,2*s],2:[-1.5,-6.5*s,2.5*s],1:[0,-3.5*s,1.5*s],6:[-3,0,3.5],10:[-3,0,-3.5],d:.045,x:-.03*s}),
 reto:s=>({4:[-16,-3.5*s,1.5*s],3:[-7,0,0],2:[-6,-3*s,0],1:[-2.6,-1.5*s,0],6:[-5,0,3],10:[-5,0,-3],7:[-3,0,0],11:[-3,0,0],d:.05,x:0}),
 queixo:s=>({4:[-19,-3*s,0],3:[-9,0,0],2:[-8.5,0,0],1:[-5,0,0],6:[-7,0,5],10:[-7,0,-5],d:-.02,x:0}),
 barriga:()=>({2:[8.5,0,0],1:[7.5,0,0],3:[3,0,0],4:[9,0,0],0:[-2.5,0,0],6:[-3,0,-2],10:[-3,0,2],7:[-7,0,0],11:[-7,0,0],d:.15,x:0}),
 lado:s=>({4:[0,-5*s,-8*s],3:[0,0,-3*s],2:[2,-3*s,8.5*s],1:[1,-2*s,6.5*s],0:[0,0,2.5*s],6:[-2,0,4],10:[-2,0,-4],d:.10,x:-.05*s}),
 peito:s=>({2:[-9.5,-2*s,0],1:[-5,0,0],3:[5,0,0],4:[11,0,0],0:[2,0,0],6:[-7,0,5],10:[-7,0,-5],7:[-3,0,0],11:[-3,0,0],d:.08,x:0})};
// até onde cada junta do tronco dobra (rad): chega macio no limite, como gente
const LIM={4:.55,3:.28,2:.42,1:.42,0:.35};
const nova=o=>o.re||(o.re={a:Object.fromEntries(OS.map(b=>[b,[0,0,0,0,0,0]])),y:[0,0],x:[0,0],vivo:0});
export function pancada(o,tipo,s=1,f=1){const r=nova(o),t=(TAB[tipo]||TAB.peito)(s);for(const b of OS)if(t[b])for(let e=0;e<3;e++)r.a[b][e+3]+=t[b][e]*f;r.y[1]-=t.d*f*15;r.x[1]+=(t.x||0)*f*12;r.vivo=1.6}
// soma as molas ao movimento do quadro; os pés ficam onde estavam
export function molas(o,dt,pes=1){const r=o.re;if(!r||r.vivo<=0)return;if(!isFinite(r.a[4][0]+r.a[2][1]+r.a[1][2]+r.y[0]+r.x[0]+dt)){CURA('pancada');o.re=null;return}r.vivo-=dt;const n=Math.max(1,Math.ceil(dt/.012)),h=Math.min(dt,.08)/n,A=r.a;for(let i=0;i<n;i++){for(const b of OS){const m=A[b],[K,D,pu,k]=M[b];for(let e=0;e<3;e++){let al=0;if(pu!=null)al=A[pu][e]*k*(b===2&&e===0?.8:1);else if(b>4)al=e===1?0:-A[2][e+3]*.055;m[e+3]+=((al-m[e])*K-m[e+3]*D)*h;m[e]=cl(m[e]+m[e+3]*h,-1.15,1.15)}}for(const m of[r.y,r.x]){m[1]+=(-m[0]*95-m[1]*11)*h;m[0]=cl(m[0]+m[1]*h,-.24,.10)}}
 const f=suav(0,.35,r.vivo),B=o.B;o.raiz.updateMatrixWorld(true);if(pes)[15,19].forEach((b,i)=>pe[i].setFromMatrixPosition(B[b].matrixWorld));for(const b of OS){const a=A[b],L=LIM[b]||1.2,g=v=>L*Math.tanh(v/L)*f;B[b].quaternion.multiply(q0.setFromEuler(eu.set(g(a[0]),g(a[1]),g(a[2]),'XYZ')))}B[0].position.y+=r.y[0]*f;B[0].position.x+=r.x[0]*f;o.raiz.updateMatrixWorld(true);if(pes){dobra(B[13],B[14],B[15],pe[0].x,pe[0].y,pe[0].z);dobra(B[17],B[18],B[19],pe[1].x,pe[1].y,pe[1].z)}}
export const quieta=o=>{if(o.re)o.re.vivo=0,o.re=null};
// leva o punho (ombro 6 ou 10) até um ponto do outro: rosto, barriga ou peito
const ONDE={cabeca:[4,.075],reto:[4,.075],queixo:[4,.0],barriga:[1,.06],lado:[1,.10],peito:[2,.06]};
export function punho(o,om,vit,tipo,k){if(k<=.01)return;const B=o.B,[b,y]=ONDE[tipo]||ONDE.peito;vit.raiz.updateMatrixWorld(true);o.raiz.updateMatrixWorld(true);p.setFromMatrixPosition(vit.B[b].matrixWorld);p.y+=y;q.setFromMatrixPosition(B[om].matrixWorld).sub(p).setY(0);const l=q.length()||1;p.addScaledVector(q,(b===4?.15:.19)/l);q.setFromMatrixPosition(B[om+2].matrixWorld);q.lerp(p,k);dobra(B[om],B[om+1],B[om+2],q.x,q.y,q.z)}
// a mão da defesa encontra o antebraço de quem ataca e o leva para fora
export function apara(o,om,at,ob,k,fora=0){if(k<=.01)return;const B=o.B;o.raiz.updateMatrixWorld(true);p.setFromMatrixPosition(at.B[ob+2].matrixWorld).lerp(q.setFromMatrixPosition(at.B[ob+1].matrixWorld),.35);p.y+=.03;const e=o.raiz.matrixWorld.elements;p.x+=e[0]*fora;p.z+=e[2]*fora;q.setFromMatrixPosition(B[om+2].matrixWorld).lerp(p,k);dobra(B[om],B[om+1],B[om+2],q.x,q.y,q.z)}
