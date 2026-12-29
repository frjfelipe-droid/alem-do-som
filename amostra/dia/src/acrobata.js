// RUBRO: vigilante mascarado, personagem original. Balança na teia, escala parede e cai em pé. Não voa.
// Só cuida do movimento: o corpo vem de rubro.js (ou do seu .glb) e a colisão, o chão e a câmera são os mesmos do NEBULON.
// Estados em H.est: chao, ar, teia, parede. Nada é criado dentro de passoAcro e poseAcro: todo vetor de trabalho nasce aqui em cima.
import {T,U,cl,mix,suav,volta} from '../../src/base.js';
import {H,E,CAM,bate,chaoEm} from '../../src/heroi.js';
import {perto} from '../../src/cidade.js';
import {dobra} from '../../src/gente.js';
import {braco} from '../../src/molejo.js';
import {corpoSolto,tranco,SO} from './solto.js';
import {noRio,NIV} from './planta.js';
const V=()=>new T.Vector3(),TAU=6.28319,GR=23,VMAX=49;
export const AC={on:0,mi:0,tb:9,gk:0,fo:0,sn:0,SO,lado:1,L:0,A:V(),P:V(),N:V(),nT:0,nP:0,nA:0,pa:0,em:0,maior:0};// A: ponto colado na parede; P: pivô da balançada; L: tamanho da teia
const a=V(),b=V(),u=V(),w=V(),n=V(),mao=V(),HIT={t:0,nx:0,nz:0,p:null,ox:0,oz:0},AR={A:{plana:1},tr:7,arf:0,rol:0,punho:1};
// ---- acrobacias: voltas para a frente (vg), giros no próprio eixo (vt), pose do corpo e rapidez. Sorteadas sem repetir
const TR=[{vg:1,vt:0,c:'mortal',r:1.15},{vg:-1,vt:0,c:'mortal',r:1.15},{vg:2,vt:0,c:'mortal',r:.80},{vg:0,vt:2,c:'parafuso',r:.95},{vg:1,vt:1,c:'abre',r:.92},{vg:-1,vt:1,c:'mortal',r:.95},{vg:-2,vt:0,c:'mortal',r:.80},{vg:1,vt:0,c:'abre',r:.95},{vg:-1,vt:2,c:'parafuso',r:.80},{vg:2,vt:1,c:'mortal',r:.72}],PO=[['abre',1.25],['cai2',-.45],['abre',.55],['cai3',.35],['mergulha',-.35]];let iT=0;
export const fio_=()=>fios[at].u.a.value.toArray();
export function truque(k=-1){if(k<0){iT=(iT+1+(Math.random()*3|0))%TR.length;k=iT}const t=TR[k];H.vg=t.vg;H.vt=t.vt;H.cg=t.c;H.rap=t.r;H.tipo=t.vt?2:t.vg<0?1:0;H.mort=1;H.giro=H.tor=0;{const p=PO[AC.nA%5];H.qa=p[0];H.arfX=p[1]}AC.nA++;AC.pa=0}
const paraGiro=()=>{H.mort=0;H.giro=volta(H.giro,TAU);H.tor=volta(H.tor,TAU)};
const gira=(x,y,t)=>x+volta(y-x,TAU)*t,ev=(k,f)=>{H.ev.push([k,f])};
export function ligaAcro(v){if(AC.on===v)return;AC.on=v;H.semAuto=v;H.tunel=null;H.pose=null;H.tpar=0;H.rast=0;H.vg=H.vt=H.cg=H.rap=null;H.abr=v?.28:0;H.fch=v?.60:0;AC.mi=0;AC.tb=9;H.qa=v?'abre':null;paraGiro();CAM.xd=CAM.xf=CAM.xy=cm.y=cm.ab=0;CAM.xp=null;CAM.xl=1;ro=0;fios.forEach(f=>{f.m.visible=f.c.visible=false;f.k=0});if(v&&(H.est==='voo'||H.est==='parede')){H.est='ar';H.t=0}if(!v&&H.est==='teia')H.est='ar'}
// ---- raio contra as caixas dos prédios vizinhos: devolve a parede mais perto
function raio(x,y,z,dx,dy,dz,max){const L=perto(x,z);HIT.t=max;HIT.p=null;for(let i=0;i<L.length;i++){const e=L[i],p=e[0],X=x-e[1],Z=z-e[2];let t0=0,t1=HIT.t,ex=0;
  if(Math.abs(dx)<1e-5){if(X<p.x0||X>p.x1)continue}else{let q=(p.x0-X)/dx,r=(p.x1-X)/dx;if(q>r){const s=q;q=r;r=s}if(q>t0){t0=q;ex=1}if(r<t1)t1=r}
  if(Math.abs(dz)<1e-5){if(Z<p.z0||Z>p.z1)continue}else{let q=(p.z0-Z)/dz,r=(p.z1-Z)/dz;if(q>r){const s=q;q=r;r=s}if(q>t0){t0=q;ex=2}if(r<t1)t1=r}
  if(Math.abs(dy)<1e-5){if(y<(p.y0||-9)||y>p.h)continue}else{let q=((p.y0||-9)-y)/dy,r=(p.h-y)/dy;if(q>r){const s=q;q=r;r=s}if(q>t0){t0=q;ex=3}if(r<t1)t1=r}
  if(t0>=t1||!ex)continue;HIT.t=t0;HIT.p=p;HIT.ox=e[1];HIT.oz=e[2];HIT.nx=ex===1?-Math.sign(dx):0;HIT.nz=ex===2?-Math.sign(dz):0}
 return HIT.p!==null}
// ---- escolhe onde a teia gruda: à frente, no alto, alternando os lados
const GI=[.30,.55,.85,.12,1.2],EL=[.72,.52,.95,.34];
function lanca(dx,dz,m){let fx,fz;const hs=Math.hypot(H.v.x,H.v.z);if(m>.2){fx=dx/m;fz=dz/m;if(hs>12){fx=fx*.6+H.v.x/hs*.4;fz=fz*.6+H.v.z/hs*.4}}else if(hs>6){fx=H.v.x/hs;fz=H.v.z/hs}else{fx=-Math.sin(CAM.yaw);fz=-Math.cos(CAM.yaw)}
 const y0=Math.atan2(fx,fz),oy=H.p.y+1.4;let me=-9;for(let s=1;s>=-1;s-=2)for(let i=0;i<5;i++)for(let j=0;j<4;j++){const y=y0+GI[i]*AC.lado*s,c=Math.cos(EL[j]),X=Math.sin(y)*c,Y=Math.sin(EL[j]),Z=Math.cos(y)*c;if(!raio(H.p.x,oy,H.p.z,X,Y,Z,78)||HIT.t<9||!(HIT.nx||HIT.nz))continue;const al=Y*HIT.t,q=-Math.abs(HIT.t-30)*.028+(s>0?.35:0)+Math.min(al,30)*.03-GI[i]*.25;if(al>6&&q>me){me=q;AC.A.set(H.p.x+X*HIT.t,oy+al,H.p.z+Z*HIT.t);AC.N.set(HIT.nx,0,HIT.nz);w.set(fx,0,fz)}}
 if(me<-8)return 0;AC.fx=w.x;AC.fz=w.z;{const l=(AC.A.x-H.p.x)*w.z-(AC.A.z-H.p.z)*w.x;AC.mao=l>=0?1:0}AC.mi=.12;AC.tb=0;return 1}
// levou o braço até o alvo: agora a teia sai do punho
function dispara(){if(AC.A.y<H.p.y+4){AC.tb=9;return}w.set(AC.fx,0,AC.fz);// o pivô fica mais perto do meio da rua do que o ponto colado: a balançada segue a rua em vez de bater na fachada
 AC.solo=0;AC.mer=0;w.normalize();a.copy(AC.A).sub(H.p);const f=a.x*w.x+a.z*w.z,l=a.x*w.z-a.z*w.x;AC.P.set(H.p.x+w.x*f+w.z*l*.05,AC.A.y,H.p.z+w.z*f-w.x*l*.05);AC.L=AC.P.distanceTo(H.p);AC.fo=1;AC.lado=l>=0?-1:1;AC.nT++;H.est='teia';H.t=0;paraGiro();H.pulos=0;H.pose=AR;prende();ev('vento',.35)}
function solta_(pulo){const s=H.v.length(),tb=H.t;H.est='ar';H.t=0;H.sub=1;H.semp=.12;H.pose=null;// impulso ao soltar: guarda a velocidade do pêndulo e dá mais um empurrão para cima e para a frente
 // na direção do arco e, quanto mais ele já subia, mais alto
 const f=suav(.08,.55,tb),k=1+(pulo?.10:.05)*f+(s>1?2.2/Math.max(s,14)*f:0),so=s>1?cl(H.v.y/s,0,1):0;H.v.x*=k;H.v.z*=k;H.v.y=Math.min(Math.max(H.v.y,0)*k+(pulo?mix(6,9.5,so):mix(1.6,6.4,so)*mix(.4,1,f)),pulo?25:20);limita();AC.solo=1;if(s>9)truque();larga();ev('impulso',pulo?.5:.25)}
const limita=()=>{const s=H.v.length();if(s>VMAX)H.v.multiplyScalar(VMAX/s);if(s*3.6>AC.maior)AC.maior=s*3.6};
const agarra=()=>{H.est='parede';H.t=0;H.pose=null;H.pn=AC.N;AC.N.copy(H.nor);H.wv=cl(Math.max(H.v.y,(H.vb||0)*.55),0,15);H.rumo=H.rv=Math.atan2(-H.nor.x,-H.nor.z);H.rast=0;H.tpar=0;H.pulos=0;paraGiro();H.giro=H.tor=0;AC.nP++;larga();for(const g of GA)g.on=0;ev('parede',cl((H.vb||0)/30,.1,.8))};
// ---- um passo do movimento (chamado em fatias de até 1/90 s pelo laço principal)
export function passoAcro(dt){if(H.est==='livre'){H.t+=dt;H.livre?.(dt);return}
 const m=Math.min(1,Math.hypot(E.x,E.y)),cy=CAM.yaw,fx=-Math.sin(cy),fz=-Math.cos(cy),dx=fx*E.y-fz*E.x,dz=fz*E.y+fx*E.x,pu=E.pula&&!H.ant.pula,vo=E.voa&&!H.ant.voa;H.ant.pula=E.pula;H.ant.voa=E.voa;H.t+=dt;H.semp=Math.max(0,(H.semp||0)-dt);H.pouso=Math.max(0,H.pouso-dt);H.carga=0;H.forca=0;H.plan=0;H.paira=0;
 if(H.est==='voo'||H.est==='luta'||H.est==='golpe'||H.est==='bate'||H.est==='senta'){H.est='ar';H.t=0}
 const hs=Math.hypot(H.v.x,H.v.z),agua=noRio(H.p.x)&&H.p.y<NIV+.1;
 if(H.est==='chao'){H.cor=m>.92?Math.min(1,H.cor+dt*.8):Math.max(0,H.cor-dt*2.5);const al=m<.08?0:m<.42?1.5:m<.92?mix(2.6,6,(m-.42)/.5):mix(6.5,13.5,H.cor)*(agua?.38:1),vir=m>.08&&hs>4?Math.abs(volta(Math.atan2(dx,dz)-H.rumo,TAU)):0,tr=H.pouso>0&&H.pd>.6?cl(1-H.pouso*1.6,.1,1):1,ac=al>hs?14:24,ns=hs+cl(al*tr*(vir>1.2?.3:1)-hs,-ac*dt,ac*dt);
  if(m>.08){const r=gira(H.rumo,Math.atan2(dx,dz),1-Math.exp(-(hs>9?6.5:11)*dt));H.tur=mix(H.tur,cl(volta(r-H.rumo,TAU)/dt,-5,5),1-Math.exp(-8*dt));H.rumo=r}else H.tur*=Math.exp(-8*dt);
  H.v.set(Math.sin(H.rumo)*ns,0,Math.cos(H.rumo)*ns);
  if(pu||vo){H.v.y=vo?14.5:11;H.v.x*=1.08;H.v.z*=1.08;H.est='ar';H.t=0;H.sub=1;H.pulos=0;H.semp=.2;H.alto=vo?0:.22;if(hs>7||vo)truque(vo?1:AC.nA%2?0:7);ev('salto',vo?.45:.2)}}
 else if(H.est==='parede')parede(dt,m,dx,dz,pu,vo);
 else if(H.est==='teia'){a.copy(H.p);a.y+=1.4;a.sub(AC.P);const d=Math.max(1,a.length());a.multiplyScalar(1/d);// a aponta do pivô para o corpo
  H.v.y-=GR*dt;const g=E.desce?16:0;H.v.y-=g*dt;let ix=dx+E.tx*-fz*.6,iz=dz+E.tx*fx*.6;// controle empurra ao longo da curva; na descida ele ganha velocidade sozinho
  const s=H.v.length(),f=hs>2&&H.v.y<0?7:0;H.v.x+=(ix*11+(hs>2?H.v.x/hs*f:0))*dt;H.v.z+=(iz*11+(hs>2?H.v.z/hs*f:0))*dt;H.v.multiplyScalar(Math.exp(-.06*dt));
  const lim=AC.P.y-((H.piso||0)+3.6);const bx=H.p.y-(H.piso||0)<7,fo=H.t<.15&&!bx;/* folga: a teia ainda está esticando e ele continua caindo */AC.L=fo?Math.max(6,d):Math.max(6,Math.min(AC.L,d));if(AC.L>lim)AC.L=Math.max(lim,AC.L-13*dt,6);
  // corda: só puxa. Passou do tamanho, tira a velocidade para fora e traz de volta à esfera
  if(!fo&&d>=AC.L-.02){const r=H.v.dot(a),ex=d-AC.L;if(AC.fo){AC.fo=0;const f=cl(r/26,0,1);AC.sn=f;AC.tr=Math.max(AC.tr||0,f);if(f>.12){tranco(f);pv-=f*7;ev('vento',.2+.4*f)}}
   if(!bx&&ex<5){const F=Math.max(0,150*ex*(1+ex*.12)+22*r);H.v.addScaledVector(a,-F*dt)}else if(r>0)H.v.addScaledVector(a,-r);if(ex>0&&(bx||ex>=5)){const re=(7+Math.min(H.t*30,11))*dt;H.p.addScaledVector(a,-Math.min(ex,re));AC.L=Math.max(AC.L,d-re)}}
  limita();if(hs>2){const r=gira(H.rumo,Math.atan2(H.v.x,H.v.z),1-Math.exp(-5*dt));H.tur=mix(H.tur,cl(volta(r-H.rumo,TAU)/dt,-3,3),1-Math.exp(-5*dt));H.rumo=r}
  const fr=(H.v.x*a.x+H.v.z*a.z);if(pu)solta_(1);else if(!E.voa&&H.t>.20)solta_(0);else if(H.t>.35&&(a.y>-.60&&fr>0||H.p.y>AC.P.y-3||H.t>4.5))solta_(0)}
 else if(H.est==='ar'){if(H.alto>0){H.alto-=dt;if(E.pula)H.v.y+=20*dt;else H.alto=0}H.v.y-=(E.desce?48:(H.v.y>0?GR-2:GR+4)*(AC.solo?1-.42*suav(7,1,Math.abs(H.v.y+1)):1))*dt;H.v.y=Math.max(H.v.y,E.desce?-62:-44);H.v.x+=dx*15*dt;H.v.z+=dz*15*dt;const s=Math.hypot(H.v.x,H.v.z),mx=Math.max(14,s-15*dt-s*.05*dt);if(s>mx){H.v.x*=mx/s;H.v.z*=mx/s}
  if(s>1.5){const r=gira(H.rumo,Math.atan2(H.v.x,H.v.z),1-Math.exp(-5*dt));H.tur=mix(H.tur,cl(volta(r-H.rumo,TAU)/dt,-3,3),1-Math.exp(-5*dt));H.rumo=r}
  // Pular no ar: o primeiro dá um impulso; os outros são só acrobacia, sem subir (ele não voa)
  if(pu){if(H.pulos<1){H.pulos=1;H.v.y=Math.max(H.v.y*.25,0)+10;H.v.x+=dx*4;H.v.z+=dz*4;H.sub=1;H.t=0;ev('impulso',.4)}else ev('vento',.2);if(H.mort<.45)truque()}
  // com altura de sobra ele emenda uma acrobacia na outra, com uma pose aberta no meio
  const alt=H.p.y-(H.piso||0),mer=H.v.y<-11&&alt>Math.max(9,-H.v.y*.62);if(mer&&H.mort<=0){if(!AC.mer){AC.mer=1;AC.tq=0}AC.tq+=dt;/* queda: corpo aberto de barriga para baixo, balançando no vento; perto do chão ou segurando Mergulhar, de cabeça */const fu=alt<-H.v.y*1.05;H.qa=fu?'mergulha':'abre';H.arfX=fu?-.35-cl(s/Math.max(14,-H.v.y),0,1)*.6:1.22+.16*Math.sin(AC.tq*1.7);H.v.x+=Math.cos(H.rumo)*Math.sin(AC.tq*1.1)*3*dt;H.v.z-=Math.sin(H.rumo)*Math.sin(AC.tq*1.1)*3*dt}else if(H.v.y>-6||alt<8)AC.mer=0;
  if(H.mort<.17&&!E.desce&&!mer&&AC.mi<=0){if(H.mort<=0)AC.pa+=dt;if((AC.nA%3||AC.pa>.42)&&H.p.y-(H.piso||0)>Math.max(7,-H.v.y*1.15)&&s+Math.abs(H.v.y)>8)truque()}
  if(AC.mi>0){if((AC.mi-=dt)<=0)dispara()}else if(E.voa&&!E.desce&&(vo||H.mort<.22||H.p.y-(H.piso||0)<16)&&(vo||H.t>.24)&&!(H.semp>0&&!vo)&&(H.v.y<(H.t>.45?8:4)||vo)&&(AC.es=(AC.es||0)-dt)<=0){if(!lanca(dx,dz,m))AC.es=.12;else AC.es=0}}
 // balançando rente à fachada: percebe a parede à frente e abre a curva, a não ser que o jogador queira subir nela
 if((H.est==='teia'||H.est==='ar'&&E.voa)&&hs>9){const X=H.v.x/hs,Z=H.v.z/hs;if(raio(H.p.x,H.p.y+.9,H.p.z,X,0,Z,hs*.9)){const c=-(X*HIT.nx+Z*HIT.nz);if(c<.8){const k=(1-HIT.t/(hs*.9))*34*dt;H.v.x+=HIT.nx*k;H.v.z+=HIT.nz*k}}}
 // ---- anda, bate e pisa: o mesmo corpo contra prédio, poste e carro do outro herói
 const y0=H.p.y;H.p.addScaledVector(H.v,dt);bate(dt);
 if(H.nor.x||H.nor.z){const con=-(dx*H.nor.x+dz*H.nor.z);if(H.est!=='parede'&&H.alt-H.p.y>1.3&&!(H.semp>0)&&(H.est==='chao'?(AC.em+=dt)>.10&&con>.55&&m>.6:H.est==='teia'||E.voa?H.vb>8||con>.6:con>.25||H.vb>5)){const ch=H.est==='chao';agarra();if(ch){H.p.y+=.40;H.wv=Math.max(H.wv,6.5)}}}
 else{AC.em=0;if(H.est==='parede'&&H.t>.12){H.est='ar';H.t=0}}
 let c=chaoEm(H.p.x,H.p.z,Math.max(y0,H.p.y)),ch=c.h;if(noRio(H.p.x)&&ch<=NIV+.01)ch=NIV-.92;H.piso=ch;H.pr=c.pr;
 if(H.est==='chao'){if(H.p.y-ch>1.1){H.est='ar';H.t=0;H.pulos=0;H.sub=0}else H.p.y=mix(H.p.y,ch,1-Math.exp(-22*dt))}
 else if(H.p.y<=ch&&(H.v.y<=0||H.p.y<ch-.3)){const f=cl((-Math.min(H.v.y,0)-7)/45,0,1);H.p.y=ch;H.pd=Math.min(f,.75);H.pouso=f>.05?mix(.30,.85,f):0;ev('pouso',f);if(H.est==='teia')larga();H.est='chao';H.t=0;H.sub=0;H.pose=null;H.mort=0;H.giro=volta(H.giro,TAU);H.tor=volta(H.tor,TAU);H.v.y=0;H.cor=Math.min(1,hs/13)}
 if(H.est!=='ar'&&AC.mi>0){AC.mi=0;AC.tb=9}if(H.est!=='parede'){H.tpar=0;H.rast=0}H.sp=H.v.length()}
// ---- parede: chega correndo e continua subindo no embalo; sem embalo, escala com mãos e pés e fica grudado se soltar o controle
function parede(dt,m,dx,dz,pu,vo){const N=AC.N,tx=N.z,tz=-N.x,la=dx*tx+dz*tz,so=-(dx*N.x+dz*N.z);H.wv=Math.max(0,H.wv-(so>.3?6:16)*dt);const cor=H.wv>4.6;H.rast=cor?0:1;
 const vy=cor?H.wv:so*4.4,vl=cor?la*5:la*4.0,k=1-Math.exp(-12*dt);AC.vy=mix(AC.vy||0,vy,k);AC.vl=mix(AC.vl||0,vl,k);H.v.set(tx*AC.vl-N.x*2,AC.vy,tz*AC.vl-N.z*2);
 // vira o corpo para onde escala
 const sp=Math.hypot(AC.vy,AC.vl);if(sp>.5&&H.rast)AC.vi=gira(AC.vi||0,cl(Math.atan2(-AC.vl,Math.abs(AC.vy)+.4),-1.3,1.3),1-Math.exp(-7*dt));else if(!H.rast)AC.vi=(AC.vi||0)*Math.exp(-8*dt);H.tpar=AC.vi||0;
 // borda da fachada: dobra a esquina se o outro lado estiver livre; senão para ali
 const L=perto(H.p.x,H.p.z);for(let i=0;i<L.length;i++){const e=L[i],p=e[0];if(Math.abs(p.h-H.alt)>.01)continue;const X=H.p.x-e[1],Z=H.p.z-e[2];if(X<p.x0-.7||X>p.x1+.7||Z<p.z0-.7||Z>p.z1+.7)continue;const q=N.x?Z:X,q0=N.x?p.z0:p.x0,q1=N.x?p.z1:p.x1,vq=N.x?H.v.z:H.v.x,s=q>q1-.12&&vq>0?1:q<q0+.12&&vq<0?-1:0;if(!s)continue;const nx=N.x?0:s,nz=N.x?s:0,cx=N.x?(N.x>0?p.x1-.5:p.x0+.5):(s>0?p.x1+.42:p.x0-.42),cz=N.x?(s>0?p.z1+.42:p.z0-.42):(N.z>0?p.z1-.5:p.z0+.5);
  if(livre(L,p,cx+e[1],cz+e[2])){H.p.x=cx+e[1];H.p.z=cz+e[2];N.set(nx,0,nz);H.rumo=H.rv=Math.atan2(-nx,-nz);AC.vl=0;for(const g of GA)g.on=0;CAM.solto=0}else{if(N.x)H.v.z=0;else H.v.x=0;AC.vl=0}return}
 if(H.p.y>H.alt-.85){H.v.set(-N.x*4.6,8.2,-N.z*4.6);H.est='ar';H.t=0;H.sub=1;H.pulos=0;H.semp=.55;ev('salto',.12)}
 else if(pu||vo){H.v.set(N.x*9+dx*3,vo?12:10.5,N.z*9+dz*3);H.est='ar';H.t=0;H.sub=1;H.pulos=0;H.semp=.3;truque(AC.nP%2?1:5);ev('impulso',.4)}
 else if(E.desce){H.v.set(N.x*2,-2,N.z*2);H.est='ar';H.t=0;H.semp=.6}}
function livre(L,eu,x,z){for(let i=0;i<L.length;i++){const e=L[i],p=e[0];if(p===eu)continue;const X=x-e[1],Z=z-e[2];if(X>p.x0-.3&&X<p.x1+.3&&Z>p.z0-.3&&Z<p.z1+.3&&H.p.y<p.h)return 0}return 1}
// ---- câmera de cinema: desce olhando de cima, passa perto embaixo, sobe olhando o céu e fica para trás no alto; inclina com a curva
// fechada nele por padrão; quando a teia sai, abre num plano mais largo e volta a fechar. Cada teia usa um plano diferente
let ro=0,tz=0;const cm={d:0,f:0,l:1,ab:0,y:0,nT:0,ta:9,qu:0},PLANOS=[{d:1.9,y:.42,f:8},{d:3.5,y:-.24,f:2},{d:1.4,y:.66,f:11},{d:2.7,y:-.46,f:5}];
export function cameraAcro(cam,dt){const ar=H.est==='ar'||H.est==='teia',al=H.p.y-(H.piso||0),k=ar?suav(1.5,6,al):0,V=H.v.length(),vy=H.v.y,rap=suav(12,42,V),e=r=>1-Math.exp(-r*dt),te=H.est==='teia',fe=mix(1.2,2.5,suav(8,49,V));
 cm.ta+=dt;if(cm.nT!==AC.nT){cm.nT=AC.nT;cm.ta=0;cm.qu=0}cm.qu=H.est==='ar'?cm.qu+dt:0;
 const pl=PLANOS[cm.nT%4],abre=ar&&(te?cm.ta<.85:H.qa!=='mergulha'&&cm.qu>1.7&&(cm.qu-1.7)%3.4<1.4)?1:0;cm.ab=mix(cm.ab,abre*k,e(abre?6:3.2));const A=cm.ab;
 if(k>.05){CAM.xp=te?cl(-vy*.027+.02,-.44,.62):cl(-vy*.034+.02,-.42,.86);tz=te?cl((H.p.x-AC.P.x)*Math.cos(CAM.yaw)-(H.p.z-AC.P.z)*Math.sin(CAM.yaw),-20,20)*.017:-cl(H.tur*.10,-.20,.20)+(H.mort>0?.10*AC.lado:0)}else{CAM.xp=null;tz=0}
 cm.y=mix(cm.y,k>.05?mix(-.16,pl.y,A)*AC.lado:0,e(2.4));cm.f=mix(cm.f,k*(mix(-5,pl.f,A)+suav(-14,-40,vy)*4),e(4));cm.l=mix(cm.l,mix(1,mix(.95,.55,A),k*rap),e(4));
 CAM.xd=mix(-fe,te?pl.d:1.2,A);CAM.xf=cm.f;CAM.xl=cm.l;CAM.xy=cm.y;ro=mix(ro,cl(tz*mix(.45,1,rap),-.36,.36),e(ar?2.6:4));if(Math.abs(ro)>.0005)cam.rotateZ(ro);
 // câmera na mão: balanço lento, mais forte com a velocidade; a teia puxando dá um tranco
 AC.tr=(AC.tr||0)*Math.exp(-7*dt);const t=U.uT.value,h=k*(.004+.010*rap);cam.rotateX((Math.sin(t*2.3)+.6*Math.sin(t*5.1+1))*h+AC.tr*.020);cam.rotateY((Math.sin(t*1.9+2)+.6*Math.sin(t*4.3))*h)}
// ---- corpo por cima do movimento gravado: braço na teia, pernas no balanço, mãos e pés presos na parede
let pv=0,wq=0,bk=0;const CL={5:[0,0,0],9:[0,0,0]},DD=[0,1,0],PO_=[1,-.35,-.25],PM=[-.35,-.25,1];const MQ=Object.fromEntries([1,2,6,7,10,11,13,14,15,17,18,19].map(i=>[i,[0,0,0]]));const ML={6:[0,0,0],7:[0,0,0],10:[0,0,0],11:[0,0,0]};const MA={13:[0,0,0],14:[0,0,0],15:[0,0,0],17:[0,0,0],18:[0,0,0],19:[0,0,0],1:[0,0,0],2:[0,0,0]},GA=[0,1,2,3].map(i=>({on:0,p:V(),de:V(),pa:V(),t:1,B:[[6,7,8],[10,11,12],[13,14,15],[17,18,19]][i],l:i%2?-1:1,m:i<2}));let pk=0,wt=0;
export function antesPose(o,dt){o.R.fecha=1;if(H.est==='teia'){a.copy(AC.P).sub(H.p).normalize();AC.dy=-a.y;H.tpar=(AC.mao?-1:1)*.42*suav(0,.35,H.t);const sr=Math.sin(H.rumo),cr=Math.cos(H.rumo),f=a.x*sr+a.z*cr,l=a.x*cr-a.z*sr;AR.arf=cl(Math.atan2(f,Math.max(a.y,.25)),-1.05,1.05)*.85;AR.rol=-cl(Math.atan2(l,Math.max(a.y,.25)),-.8,.8)*.8}}
export function poseAcro(o,dt){const B=o.B,te=H.est==='teia',mi=AC.mi>0;corpoSolto(o,dt,AC.lado,te||mi);wt=mix(wt,te?1:0,1-Math.exp(-(te?12:7)*dt));{// corpo solto: as pernas chegam atrasadas, passam do ponto e voltam, como peso pendurado
  const q=Math.min(dt,.033),al=te?cl(H.v.y*.075,-1.15,1.15):0;pv+=((al-pk)*46-pv*5.2)*q;pk=cl(pk+pv*q,-1.5,1.5)}
 if(wt>.01){const s=Math.max(0,pk),d=Math.max(0,-pk),e=AC.mao?1:.45,g=AC.mao?.45:1;MA[13][0]=(-1.35*s*e+.46*d-.10)*wt;MA[17][0]=(-1.35*s*g+.46*d-.10)*wt;MA[14][0]=(1.40*s*e+.62*d*g+.16)*wt;MA[18][0]=(1.40*s*g+.62*d*e+.16)*wt;MA[15][0]=MA[19][0]=(.42+.25*d)*wt;MA[1][0]=(.16*s-.20*d)*wt;MA[2][0]=(.20*s-.24*d)*wt;MA[13][2]=.12*wt;MA[17][2]=-.12*wt;
   // braço livre: aberto para trás na descida, para a frente na subida
   const x=AC.mao?6:10,z=AC.mao?1:-1;ML[x][0]=(-.75*s+.55*d)*wt;ML[x][2]=z*(.35+.45*d)*wt;ML[x+1][0]=(-.55*s-.25)*wt;ML[16-x][0]=ML[16-x][2]=ML[17-x][0]=0;o.mais(ML);o.mais(MA)}
 // caindo ou suspenso no alto: braços e pernas abertos, tremendo no vento, cada um no seu tempo
 {const al=H.est==='ar'&&H.mort<=.12&&H.semp<=0?AC.mer&&H.qa==='abre'?1:AC.solo&&Math.abs(H.v.y)<9?.6:0:0;wq=mix(wq,al,1-Math.exp(-(al>wq?5:9)*dt));if(wq>.01){const t=U.uT.value,v=suav(6,34,H.v.length()),n=(a,b)=>(Math.sin(t*a+b)+.6*Math.sin(t*a*1.7+b*2.3))*v,l=.16*Math.sin(t*1.3);const P=(i,x,z)=>{MQ[i][0]=x*wq;MQ[i][2]=z*wq};P(6,.10+n(9,1)*.05,1.12+l+n(11,2)*.05);P(10,.10+n(8,3)*.05,-1.12+l-n(10,4)*.05);P(7,-.62+n(13,5)*.07,0);P(11,-.50+n(12,6)*.07,0);P(13,-.12+l*.6+n(7,7)*.04,.34);P(17,-.12-l*.6+n(8,8)*.04,-.34);P(14,.72+l+n(9,9)*.07,0);P(18,.72-l+n(10,1)*.07,0);P(15,.35,0);P(19,.35,0);P(2,-.16,0);P(1,-.10,0);o.mais(MQ)}}
 o.raiz.updateMatrixWorld(true);const k=AC.mao?0:1,br=GA[k].B;
 // braço da teia: sobe antes do disparo, passa um pouco do ponto e volta; o punho aponta para a parede. Ao soltar, desce sem pressa
 AC.tb+=dt;AC.sn*=Math.exp(-6*dt);const be=te||mi;bk=be?1:Math.max(0,bk-dt/.20);AC.gk=mix(AC.gk,mi||te&&H.t<.20?1:0,1-Math.exp(-(mi?34:11)*dt));o.gesto?.(AC.mao?0:1,AC.gk);
 if(bk>.01){// o ombro sobe primeiro e estica no tranco
  const c=AC.mao?5:9,z=(.24+.20*AC.sn)*bk*suav(0,.08,AC.tb);CL[5][2]=CL[9][2]=0;CL[c][2]=AC.mao?z:-z;o.mais(CL);B[c].updateMatrixWorld(true);
  a.setFromMatrixPosition(B[br[0]].matrixWorld);b.copy(AC.A).sub(a).normalize();const L=B[br[1]].position.length()+B[br[2]].position.length(),e=be?suav(0,.10,AC.tb)+.10*Math.sin(Math.PI*cl((AC.tb-.07)/.11,0,1)):suav(0,1,bk);a.addScaledVector(b,L*(.95+.045*suav(.10,.30,AC.tb)));w.setFromMatrixPosition(B[br[2]].matrixWorld).lerp(a,e);
  const m=B[0].parent.matrixWorld.elements,s=br[0]===6?1:-1;DD[0]=(b.x*m[0]+b.y*m[1]+b.z*m[2])*s;DD[1]=b.x*m[4]+b.y*m[5]+b.z*m[6];DD[2]=b.x*m[8]+b.y*m[9]+b.z*m[10];braco(o,br[0],w,PO_,DD,PM,cl(e,0,1))}
 if(H.est==='parede'&&H.rast)escala(o,dt);else for(const g of GA)g.on=0;
 const f=fios[at];if(f.k){mao.setFromMatrixPosition(B[(f.mao?GA[0]:GA[1]).B[2]].matrixWorld);f.u.a.value.copy(f.solto?f.fim:mao);if(!f.solto)f.fim.copy(mao)}for(const f of fios)passoFio(f,dt)}
// cada mão e cada pé segura num ponto da parede e só muda quando o corpo já passou; nunca os dois do mesmo lado juntos
function escala(o,dt){const N=AC.N,vi=AC.vi||0,B=o.B;u.set(-N.z*Math.sin(vi),Math.cos(vi),N.x*Math.sin(vi));w.crossVectors(u,N).negate();n.setFromMatrixPosition(B[0].matrixWorld);const d=(n.x-H.p.x)*N.x+(n.z-H.p.z)*N.z+.42;for(let i=0;i<4;i++){const g=GA[i];// ponto de apoio ideal
   a.copy(n).addScaledVector(N,-d+(g.m?.045:.10)).addScaledVector(u,g.m?.66:-.40).addScaledVector(w,g.l*(g.m?.27:.34)).addScaledVector(H.v,.10);a.addScaledVector(N,-(H.v.x*N.x+H.v.z*N.z)*.10);
   if(!g.on){g.on=1;g.t=1;g.p.copy(a);g.p.addScaledVector(u,(i===0||i===3?.12:-.12))}
   if(g.t>=1&&g.p.distanceToSquared(a)>.085&&GA[i^1].t>=1&&GA[i<2?i+2:i-2].t>=1){g.t=0;g.de.copy(g.p)}
   if(g.t<1){g.t=Math.min(1,g.t+dt/.15);g.pa.copy(a);const e=suav(0,1,g.t);g.p.lerpVectors(g.de,g.pa,e).addScaledVector(N,Math.sin(e*3.1416)*.10)}
   if(g.p.distanceToSquared(a)>1.2)g.p.copy(a);dobra(B[g.B[0]],B[g.B[1]],B[g.B[2]],g.p.x,g.p.y,g.p.z)}}
// ---- a teia desenhada: um fio trançado virado para a câmera e o ponto colado na parede. Dois jogos: o de agora e o que está sumindo
const fios=[];let at=0;
export function montaTeia(cena){const S=22,p=new Float32Array((S+1)*6),I=[];for(let i=0;i<=S;i++){p[i*6]=p[i*6+3]=i/S;p[i*6+1]=-1;p[i*6+4]=1;if(i<S){const q=i*2;I.push(q,q+1,q+3,q,q+3,q+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(I);const qg=new T.PlaneGeometry(1.5,1.5);
 for(let i=0;i<2;i++){const u={a:{value:V()},b:{value:V()},ex:{value:0},f:{value:0},so:{value:0},on:{value:0},t:{value:0},uSoC:U.uSoC,uRes:U.uRes};const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'uniform vec3 a,b;uniform vec2 uRes;uniform float ex,on,t,f,so;varying vec2 v;varying float al,L;void main(){float s=position.x*ex;L=length(b-a);vec3 d=(b-a)/max(L,.01),e=normalize(cross(d,vec3(.37,.11,.92))),g=cross(d,e);float c=s*(1.-s)*4.;vec3 p=mix(a,b,s)+e*sin(s*19.-t*34.)*on*c*.38+g*cos(s*13.-t*27.)*on*c*.22;p.y-=so*c*L*.055+(1.-f)*c*L*.16+(1.-f)*s*2.2*(1.-s*.6);vec3 l=normalize(cross(cameraPosition-p,d)+1e-5);float z=distance(cameraPosition,p),mi=z*1.5/(projectionMatrix[1][1]*uRes.y),r=.013;al=min(1.,r/mi*1.25);p+=l*position.y*max(r,mi);v=vec2(s*L,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:'uniform vec3 uSoC;uniform float f;varying vec2 v;varying float al,L;void main(){float q=fwidth(v.x*26.),tr=.5+.5*sin(v.x*26.+v.y*2.4);tr=mix(tr,.6,smoothstep(1.,3.,q));float c=1.-v.y*v.y*.55;gl_FragColor=vec4((vec3(.40,.42,.46)+min(uSoC,vec3(3.))*.22)*(.55+.45*tr)*c,al*f*(1.-smoothstep(.82,1.,abs(v.y))*.5));}'}));
  const c=new T.Mesh(qg,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 uSoC;uniform float f;varying vec2 q;void main(){float r=length(q),an=atan(q.y,q.x),k=an*1.4324,i=floor(k),h=fract(sin(i*91.7)*437.5),c=.25+.72*h,l=abs(fract(k)-.5)*r*.70,e=fwidth(r)*1.2+.012;float a=(1.-smoothstep(e*.4,e*1.5,l))*step(r,c)+(1.-smoothstep(.07,.13,r+h*.03));gl_FragColor=vec4(vec3(.40,.42,.46)+min(uSoC,vec3(3.))*.18,min(a,1.)*f*.9);}'}));
  m.frustumCulled=false;m.renderOrder=c.renderOrder=5;m.visible=c.visible=false;cena.add(m,c);fios.push({m,c,u,k:0,solto:0,mao:0,fim:V(),t:0})}}
function prende(){at^=1;const f=fios[at];f.k=1;f.solto=0;f.t=0;f.mao=AC.mao;f.u.b.value.copy(AC.A);f.u.a.value.copy(H.p).setY(H.p.y+1.7);f.fim.copy(f.u.a.value);f.c.position.copy(AC.A).addScaledVector(AC.N,.05);f.c.rotation.set(0,Math.atan2(AC.N.x,AC.N.z),0);f.m.visible=f.c.visible=true}
const larga=()=>{const f=fios[at];if(f&&f.k&&!f.solto){f.solto=1;f.t=0}};
function passoFio(f,dt){if(!f.k)return;f.t+=dt;f.u.t.value+=dt;if(f.solto){f.u.f.value=1-suav(0,.55,f.t);f.u.on.value=.3;if(f.t>.6)f.k=f.m.visible=f.c.visible=0}else{f.u.f.value=1;f.u.ex.value=cl(f.t/.09,.05,1);f.u.on.value=Math.exp(-f.t*7);f.u.so.value=suav(.26,.13,f.t)}f.m.visible=!!f.k;f.c.visible=f.k&&f.u.ex.value>.98}
