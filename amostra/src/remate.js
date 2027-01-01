// golpe final em câmera quase parada: a câmera gruda no punho (ou no pé), ele encosta no rosto, a onda corre pela máscara,
// ela trinca, as lascas saltam e só então o tempo volta e o corpo é jogado. Também dá peso aos golpes fortes do meio da luta
import {T,cl,mix,suav} from './base.js';
import {H,E,CAM,GOLPES,chaoEm} from './heroi.js';
import {TEMPO,VESPAS,faisca} from './vespa.js';
import {HIST,he,solta,ondaEm} from './historia.js';
import {tapado,entrega,poeCam} from './cinema.js';
import {pancada} from './reage.js';
import {dobra} from './gente.js';
import {vibra,lascas,encosta} from './batida.js';
import {cospe} from './saliva.js';
import {som} from './som.js';
import {PERTO_} from './vida.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),a=V(),b=V(),c=V(),R=(a,b)=>a+Math.random()*(b-a),ex=(k,dt)=>1-Math.exp(-k*dt);
export const RM={on:0,t:0,v:0,n:0,lento:0,novo:0};
// golpe: osso que bate, distância entre os dois, quanto a mão ou o pé é levado até o rosto, para onde o rosto vai
const GF={b3:{o:12,d:.86,k:.95,tp:'cabeca',s:1},b4:{o:8,d:.86,k:.95,tp:'reto',s:-1},b5:{o:12,d:.84,k:.95,tp:'queixo',s:1},b8:{cam:-1,o:12,d:.86,k:.95,tp:'cabeca',s:1},sk1:{o:15,d:1.02,k:.85,tp:'cabeca',s:-1,pe:1},sk2:{o:15,d:1.02,k:.85,tp:'cabeca',s:-1,pe:1}};
let saco=[];const sorte=()=>{if(!saco.length)saco=['b3','sk1','b4','b5','sk2'].sort(()=>Math.random()-.5);return saco.pop()};
const COR={ronin:[.4,.4,.42],ronin2:[.4,.4,.42],masc:[.33,.342,.365],justo:[.60,.615,.64],rubra:[.46,.012,.016],vazio:[.03,.03,.036],sombra:[.02,.02,.024],veu2:[.62,.58,.52],maquina:[.30,.32,.35],senti:[.36,.37,.40]};
const metal=k=>/masc|justo|rubra|vazio|veu2|maquina|senti/.test(k);
// onda de impacto do golpe comum e do forte
export function sente(e,osso,dir,f,tr=0,n=0){const o=e.at;if(!o)return;he.B[osso]?.getWorldPosition(a);if(!osso||a.distanceTo(o.B[4].getWorldPosition(b))>.55)a.copy(b).addScaledVector(dir,-.12);const m=metal(o.kind);o.golpeado=Math.min(1,.45+f*.5);vibra(o,a,dir,f,m?tr:0);if(n&&m)lascas(a,dir,n,COR[o.kind]);else if(n)cospe(o,dir,.6);if(n&&!m)for(let i=0;i<n;i++)solta(a.x,a.y,a.z,dir.x*R(1,4)+R(-1.4,1.4),R(-.4,2),dir.z*R(1,4)+R(-1.4,1.4),R(.010,.022),.9,R(.4,.9),1.2,0)}
export const pesado=(t=.26,k=.10)=>{RM.lento=Math.max(RM.lento,t);RM.lk=k};
// começa o golpe final. curto: ainda há outros em volta, dura menos
export function comeca(e,u,fim){const g=RM.forca||sorte(),G=GF[g],curto=VESPAS.some(x=>x!==e&&x.tipo==='ninja'&&!x.morto&&!x.calma&&x.p.distanceTo(H.p)<14)&&!e.chefe,C=GOLPES[g].c;
 Object.assign(RM,{on:1,perto:0,par:0,t:0,v:Math.max(0,C-(G.pe?.40:.24)),g,G,C,e,fim,u:u.clone().setY(0).normalize(),bateu:0,solto:0,T1:G.pe?.42:.26,T2:G.pe?.95:curto?.66:.92,T3:G.pe?1.95:curto?1.50:2.45,T4:G.pe?2.95:curto?2.15:3.25,cab:0,q:{},n:RM.n+1});
 RM.l=V(RM.u.z,0,-RM.u.x);{const f=s=>{let n=0;for(const[k,w]of[[.8,0],[1.2,.4],[2.8,-.4]]){const x=e.p.x+RM.l.x*s*k-RM.u.x*w,z=e.p.z+RM.l.z*s*k-RM.u.z*w;n+=tapado(x,z,1.5);for(const c of PERTO_.car||[])if(Math.abs(c[0]-x)<(c[2]?1.7:3.4)&&Math.abs(c[1]-z)<(c[2]?3.4:1.7))n+=1.2;for(const o of VESPAS)if(o!==e&&!o.morto&&Math.hypot(o.p.x-x,o.p.z-z)<.9)n+=.7}const w=Math.atan2(RM.l.x*s,RM.l.z*s);return n+.35*(1-Math.cos(CAM.yaw-w))};
  // o lado em que o braço não tapa o rosto conta mais
  const pr=(G.o===12||G.o===19?1:-1)*(G.cam||1);RM.s=G.pe||f(pr)<=f(-pr)+1.1?pr:-pr}
 PERTO_.luta=H.p;H.inv=9;H.cam=camera;document.body.classList.add('cine_');som.vento(.5);TEMPO.para=TEMPO.le=0}
const rosto=v=>RM.e.at.B[4].getWorldPosition(v).setY(v.y+.075);
// ritmo do tempo do mundo
export function ritmo(dt0){RM.novo=1;if(RM.on&&(RM.par+=dt0)>.5)acaba();if(RM.on){const t=RM.t;TEMPO.re=t<RM.T1?mix(1,.16,suav(RM.T1*.5,RM.T1,t)):t<RM.T3?(RM.bateu?.045+.02*suav(RM.T2,RM.T3,t):.10):mix(.10,1,suav(RM.T3,RM.T3+(RM.e.chefe?.8:.5),t))}else if(RM.lento>0){RM.lento-=dt0;TEMPO.re=RM.lk||.1}else TEMPO.re=null}
export function acaba(){if(!RM.on)return;RM.on=0;PERTO_.luta=null;TEMPO.re=null;H.inv=.7;if(H.cam===camera)H.cam=null;document.body.classList.remove('cine_')}
// um quadro do golpe: devolve a pose do herói. Corre no tempo de verdade, não no tempo lento
export function passo(){const dt=RM.novo?TEMPO.d0||.016:0;RM.novo=RM.par=0;const t=RM.t+=dt,{C,G,e,u}=RM,v0=C-(G.pe?.40:.24);if(HIST.filme||HIST.caido){acaba();return null}
 // recua o braço, chega perto quase parado, encosta e atravessa
 RM.v=t<RM.T1?mix(v0,C-(G.pe?.085:.075),suav(0,RM.T1,t)):t<RM.T2?mix(C-(G.pe?.085:.075),C,(t-RM.T1)/(RM.T2-RM.T1)):t<RM.T3?C+.022*suav(RM.T2,RM.T3,t):Math.min(GOLPES[RM.g].d,C+.022+(t-RM.T3)*(t-RM.T3<.3?.35:.9));
 if(!RM.solto){const d=G.d-(RM.perto||0),k=ex(13,dt);e.v.set(0,0,0);a.copy(H.p).addScaledVector(u,d);e.p.x=mix(e.p.x,a.x,k);e.p.z=mix(e.p.z,a.z,k)}
 if(!RM.bateu&&t>=RM.T2){RM.bateu=1;const o=e.at;rosto(b);he.B[G.o].getWorldPosition(a);if(a.distanceTo(b)>.4)a.copy(b).addScaledVector(u,-.12);c.copy(u).addScaledVector(RM.l,-G.s*(G.tp==='cabeca'?.8:.1)).setY(G.tp==='queixo'?.9:.12).normalize();const m=metal(o.kind);vibra(o,a,c,m?1.25:.75,m?1:0);if(m)lascas(a,c,20,COR[o.kind]);o.golpeado=1;if(!m)cospe(o,c,1);pancada(he,'peito',G.s,-.12);
  // suor e pó saltam do ponto da batida
  for(let i=0;i<34;i++)solta(a.x+R(-.03,.03),a.y+R(-.03,.03),a.z+R(-.03,.03),c.x*R(.5,5)+R(-2.4,2.4),R(-1.2,2.8),c.z*R(.5,5)+R(-2.4,2.4),R(.006,.015),1,R(.35,.9),i%3?.5:1.2,i%4?0:4);
  // a onda de ar entortava a tela inteira, rosto junto: só fica para quem usa metal, e fraca
  if(m)ondaEm(a,.9,.35);som.golpe(1,m?1:0);som.pulso?.(.55);if(m)som.vidro(.35);CAM.treme+=.05;navigator.vibrate?.(35)}
 // primeiro a pele amassa e balança; a cabeça só vira depois
 if(RM.bateu&&!RM.solto){const B=e.at.BT;if(B&&!metal(e.at.kind))B.uBr.value.x+=dt*.20;e.at.golpeado=1;if(!RM.cab&&t>=RM.T2+(metal(e.at.kind)?0:(RM.T3-RM.T2)*.34)){RM.cab=1;pancada(e.at,G.tp,G.s,G.tp==='reto'?.85:1.25)}}
 if(!RM.solto&&t>=RM.T3){RM.solto=1;RM.fim(c.copy(u).setY(.12).normalize(),G);som.vento(1);CAM.treme+=.05}
 return RM}
// leva o punho ou o pé até a pele do rosto (entre os olhos e a bochecha), contando o tamanho da mão, do pé e do capacete
const CASCO={ronin:0,ronin2:0,rubra:.035,masc:.035,vazio:.035,sombra:0,veu2:.012};
// ponto da pele que recebe, no rosto de cada um: altura e lado a partir dos olhos, e a frente medida na própria malha
const pele_=(v,x,y)=>{const K=v.kb_??={},k=x+'_'+y;if(K[k])return K[k];const e=v.J[21],r=V(x,e.y+y,e.z+.012),m=v.corpo.children.find(m=>m.name==='cabeca'),p=m?.geometry.attributes.position;let z=-1;if(p)for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.008&&Math.abs(p.getY(i)-r.y)<.008)z=Math.max(z,p.getZ(i));if(z>e.z-.05)r.z=z;r.z+=CASCO[v.kind]??0;return K[k]=r.sub(v.J[4])};
const MAO_=V(.447,-.537,.715),hx=V(),cT=V(),dr=V(),qw=new T.Quaternion(),qh=new T.Quaternion(),qa=new T.Quaternion();
export function mira(o){const v=RM.e?.at;if(!v)return;if(!RM.on||RM.solto&&RM.t>RM.T3+.05){if(v.BT)v.BT.uFd.value.w*=.7;return}const G=RM.G,t=RM.t,k=suav(RM.C-.16,RM.C-.03,RM.v)*(RM.solto?0:1);if(k<=.01)return;o.raiz.updateMatrixWorld(true);v.raiz.updateMatrixWorld(true);const pelado=!metal(v.kind);
 // rosto baixo demais esconde o golpe: ergue a cabeça até quase o nível
 {const H_=v.B[4];hx.set(0,0,1).transformDirection(H_.matrixWorld);if(hx.y<-.08){dr.copy(hx).setY(0).normalize().setY(-.08).normalize();qa.setFromUnitVectors(hx,dr);qh.identity().slerp(qa,suav(0,RM.T1,t));H_.getWorldQuaternion(qw).premultiply(qh);H_.parent.getWorldQuaternion(qa).invert();H_.quaternion.copy(qa.multiply(qw));H_.updateMatrixWorld(true)}}
 // lado do rosto que recebe: o de onde o golpe vem
 hx.set(1,0,0).transformDirection(v.B[4].matrixWorld);const sx=Math.sign(-G.s*hx.dot(RM.l))||1,L=G.tp==='cabeca'?[.043*sx,G.pe?-.060:-.040]:G.tp==='queixo'?[.012*sx,-.100]:[.026*sx,-.046];
 cT.copy(pele_(v,...L)).applyMatrix4(v.B[4].matrixWorld);
 // soco com o braço quase esticado: o corpo dele fica para trás, fora do quadro
 if(!G.pe){const S=o.B[G.o-2].getWorldPosition(P),bl=o.J[G.o].distanceTo(o.J[G.o-1])+o.J[G.o-1].distanceTo(o.J[G.o-2])+.07,f=cl(bl*.95-P.distanceTo(cT),0,.26)*suav(0,RM.T2,t);if(f>0){o.raiz.position.addScaledVector(RM.u,-f);o.raiz.updateMatrixWorld(true)}}
 o.B[G.o].getWorldPosition(b);dr.copy(cT).sub(b);if(G.tp==='cabeca')dr.addScaledVector(RM.l,G.s*.10);dr.normalize();
 // entra macio na bochecha e fica encostado enquanto o rosto vira
 // a outra mão dele e os braços de quem apanha descem: nada passa na frente do rosto
 {const w=suav(RM.T1*.6,RM.T2,t);if(w>.01){const baixa=(p,i,fr)=>{p.B[i-2].getWorldPosition(c);p.B[i].getWorldPosition(P);Q.copy(c).addScaledVector(RM.u,fr);Q.y-=.40;P.lerp(Q,w);dobra(p.B[i-2],p.B[i-1],p.B[i],P.x,P.y,P.z);p.raiz.updateMatrixWorld(true)};if(!G.pe)baixa(o,20-G.o,-.16);if(!v.la?.visible||1){baixa(v,8,-.14);baixa(v,12,-.14)}}}
 const fundo=pelado?.020*suav(RM.T2-.05,RM.T2+.10,t)*(1-.25*suav(RM.T2+.2,RM.T3,t)):0,mao=G.pe?.118:.117*(o.raiz.scale.y||1);a.copy(cT).addScaledVector(dr,fundo-mao);
 {const O=o.B[G.o-2].getWorldPosition(c),L=(o.o1??={})[G.o]??=O.distanceTo(o.B[G.o-1].getWorldPosition(P))+P.distanceTo(o.B[G.o].getWorldPosition(Q)),fa=O.distanceTo(a)-L*.97;RM.fa=fa;if(fa>0&&t>RM.T1+.05)RM.perto=Math.min(.22,(RM.perto||0)+fa*.25)}// braço curto para esse rosto: o corpo chega mais perto
 if(!G.pe){// o soco entra na linha do antebraço: pulso reto
  c.copy(b).lerp(a,k);dobra(o.B[G.o-2],o.B[G.o-1],o.B[G.o],c.x,c.y,c.z);o.raiz.updateMatrixWorld(true);dr.copy(cT).sub(o.B[G.o-1].getWorldPosition(P)).normalize();a.copy(cT).addScaledVector(dr,fundo-mao)}
 if(G.pe){dr.copy(RM.u).multiplyScalar(.55).addScaledVector(RM.l,G.s*.83).normalize();a.copy(cT).addScaledVector(dr,fundo-.055);a.y-=.055}
 if(G.pe){// o peito do pé encosta: a canela manda na direção e o tornozelo só estica
  const pe=()=>{const B=o.B[G.o];qh.setFromAxisAngle(EIX,.72*k);B.quaternion.slerp(qh,k);B.updateMatrixWorld(true)};hx.copy(b);c.copy(b).lerp(a,k);dobra(o.B[G.o-2],o.B[G.o-1],o.B[G.o],c.x,c.y,c.z);pe();
  for(let i=0;i<2;i++){P.set(0,-.035,.085).applyMatrix4(o.B[G.o].matrixWorld).sub(o.B[G.o].getWorldPosition(Q));a.copy(cT).addScaledVector(dr,fundo-.045).sub(P);c.copy(hx).lerp(a,k);dobra(o.B[G.o-2],o.B[G.o-1],o.B[G.o],c.x,c.y,c.z);pe()}}
 else{b.lerp(a,k);dobra(o.B[G.o-2],o.B[G.o-1],o.B[G.o],b.x,b.y,b.z)}
 if(!G.pe){// o pulso fica reto: os nós dos dedos apontam para o rosto
  const B=o.B[G.o];B.updateWorldMatrix(true,true);B.getWorldQuaternion(qw);hx.copy(MAO_);if(G.o===12)hx.x*=-1;hx.normalize().applyQuaternion(qw);qa.setFromUnitVectors(hx,dr);const g=2*Math.acos(cl(Math.abs(qa.w),0,1));qh.identity().slerp(qa,k*Math.min(1,1.1/Math.max(g,.01)));qw.premultiply(qh);B.parent.getWorldQuaternion(qa).invert();B.quaternion.copy(qa.multiply(qw));B.updateMatrixWorld(true)}
 if(pelado)encosta(v,cT,dr,fundo,G.pe?.056:.045,suav(.02,.5,k)*(fundo>.0005?1:0))}
const EIX=V(1,0,0),P=V(),Q=V(),F=V(),pF=V();
function camera(cm,_,){if(!RM.on){entrega(cm);return}const{t,T1,T2,T3,T4,u,l,s,G,e}=RM,dt=TEMPO.d0||.016;rosto(F);{const o=e.at,q=o.boca_;if(q){// centro do rosto de verdade (entre os olhos e a boca), mesmo com a cabeça baixa
  o.B[21].getWorldPosition(P).add(o.B[22].getWorldPosition(b)).multiplyScalar(.5);b.set(q[0]-o.J[4].x,q[1]-o.J[4].y,q[2]-o.J[4].z);b.applyMatrix4(o.B[4].matrixWorld);F.copy(P).lerp(b,.55)}}he.B[G.o].getWorldPosition(Q);
 if(t<T2){// ao lado do punho, indo com ele até o rosto
  const k=suav(0,T2,t);if(G.pe){a.copy(H.p).lerp(e.p,.5);a.y=H.p.y+1.12;a.lerp(F,suav(.30,.95,k));P.copy(a).addScaledVector(l,s*mix(1.75,.72,k)).addScaledVector(u,mix(-.7,-.22,k));P.y=mix(H.p.y+.75,F.y-.08,k);poeCam(cm,P,a,s*mix(.10,.03,k),mix(50,38,k));pF.copy(F);return}const r=mix(1.40,.60,k);P.copy(Q).addScaledVector(l,s*r).addScaledVector(u,mix(-.34,-.10,k));P.y=Math.max(P.y+mix(.16,.02,k),H.p.y+1.15);a.copy(Q);a.y=Math.max(a.y,H.p.y+1.2);a.addScaledVector(u,mix(.05,.10,k)).lerp(F,suav(.35,1,k)*.55);poeCam(cm,P,a,s*mix(.10,.03,k),mix(46,36,k));pF.copy(F)}
 else if(t<T3+.10){// o rosto, de perto, enquanto a onda corre
  const k=suav(T2,T3,t);pF.lerp(F,.12);const w=mix(.66,.86,k),r=mix(.66,.58,k);// quase de frente e firme: o impacto entra pelo lado do quadro
  P.copy(pF).addScaledVector(l,s*r*Math.cos(w)).addScaledVector(u,-r*Math.sin(w));P.y+=mix(.02,-.09,k);a.copy(pF).addScaledVector(u,G.pe?-.05:.02);poeCam(cm,P,a,s*mix(.03,-.05,k),mix(36,32,k))}
 else{// abre para baixo e longe: o corpo voa
  const k=suav(T3+.1,T4,t),r=mix(1.9,3.4,k);P.copy(H.p).addScaledVector(l,s*r).addScaledVector(u,mix(-.2,-.9,k));P.y=chaoEm(P.x,P.z,H.p.y+.6).h+mix(.62,1.05,k);for(const c of PERTO_.car||[])if(Math.abs(c[0]-P.x)<(c[2]?1.3:2.8)&&Math.abs(c[1]-P.z)<(c[2]?2.8:1.3))P.y=Math.max(P.y,H.p.y+2.1);a.copy(e.p).sub(H.p).setY(0);{const d=a.length()||1;a.multiplyScalar(Math.min(d*.5,1.5)/d)}a.add(H.p);a.y=mix(H.p.y+1.05,cl(e.p.y,H.p.y+.7,H.p.y+2),.4);poeCam(cm,P,a,s*.05*(1-k),mix(50,56,k))}
 if(t>=T4||E.golpe&&RM.solto&&t>T3+.75||(E.pula||E.voa)&&RM.solto&&t>T3+.45){acaba();entrega(cm)}}
