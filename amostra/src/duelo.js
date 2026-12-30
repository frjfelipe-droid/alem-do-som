// duelo no chão: golpe, reação, revide. Cada ninja tem um estilo, bloqueia quem aperta sem parar e emenda combos;
// quem cai abre lugar para o próximo. Pular na hora do aviso desvia e deixa o inimigo aberto
import {T,U,LUG,cl,mix,suav} from './base.js';
import {H,E,CAM,GOLPES,chaoEm,bate} from './heroi.js';
import {PERTO_} from './vida.js';
import {perto} from './cidade.js';
import {VESPAS,TEMPO,faisca,brilha} from './vespa.js';
import {HIST,he,solta,ondaEm} from './historia.js';
import {som} from './som.js';
import {pancada,molas,punho,apara,quieta} from './reage.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),u=V(),l=V(),p=V(),PI=Math.PI,R=(a,b)=>a+Math.random()*(b-a),ex=(k,dt)=>1-Math.exp(-k*dt),um=L=>L[Math.floor(Math.random()*L.length)],vo=v=>v-6.28318*Math.round(v/6.28318);
export const DU={on:0,e:null,h:null,a:null,lado:1,def:.15,pos:0,out:4,n:{dei:0,levei:0,bloq:0,desvio:0}};
const pode=()=>!H.semDano&&!HIST.caido&&!HIST.filme;
// sequências do herói: golpes gravados de boxe com chutes no meio; o último de cada uma derruba
const CAD=[['b2','b1','b3','b5'],['b2','b7','g3','f11'],['b4','b7','b2','f3'],['b2','b1','b4','g3e'],['b7','b4','b3','f1'],['b4','b1','g5','f10'],['b2','b7','b4','b5'],['b1','b4','b8','f9']];
// estilos dos ninjas: punhos, pernas e acrobata
const ESTILO=[[['b2','b1','b5'],['b4','b7','b3'],['b2','b7','b4','f11'],['b1','b4','f3']],[['b2','g3','f1'],['g5','b4','g3e'],['b4','b1','f10e']],[['b2','b3','f4'],['b4','b7','f5'],['b1','g3e','f6e']]];
const TIPO={g1:'reto',g2:'reto',g3:'lado',g4:'queixo',g5:'barriga',b1:'reto',b2:'reto',b3:'cabeca',b4:'reto',b5:'queixo',b7:'barriga',b8:'cabeca',f1:'cabeca',f3:'cabeca',f11:'cabeca',f8:'cabeca',f6:'queixo'},tipoDe=k=>TIPO[k.replace('e','')]||'peito',perna=k=>/^(g3|g5|f)/.test(k);
// mão que bate (ombro 6 esquerdo, 10 direito) e de que lado a pancada chega
const MAO={g1:6,g2:10,g4:10,b1:10,b2:6,b3:10,b4:6,b5:10,b7:10,b8:10,f3:10},maoDe=k=>{const m=MAO[k.replace('e','')];return !m?0:k.endsWith('e')?16-m:m},ladoDe=k=>{const m=maoDe(k);return m?(m===10?1:-1):k.endsWith('e')?-1:1};
const perto1=(v,c,a=.10,b=.09)=>suav(c-a,c-.015,v)*suav(c+b,c+.02,v);
// guarda alta: antebraços na frente do rosto
const cobre=(o,k)=>o.mais({1:[.10*k,0,0],2:[.16*k,0,0],4:[.18*k,0,0],6:[-.55*k,0,-.10*k],10:[-.55*k,0,.10*k],7:[-.55*k,0,0],11:[-.55*k,0,0]});
const GY=(x,z)=>chaoEm(x,z,H.p.y-.1).h;
const tira=q=>{const r=.45;for(const[b,ox,oz]of perto(q.x,q.z)){if(q.y-1>b.h-.5||q.y+.7<(b.y0||0))continue;const X=q.x-ox,Z=q.z-oz,e=[X-(b.x0-r),b.x1+r-X,Z-(b.z0-r),b.z1+r-Z];if(e.some(v=>v<=0))continue;const m=Math.min(...e),k=e.indexOf(m);if(k<2)q.x+=k?m:-m;else q.z+=k>2?m:-m}if(!LUG.n)for(const c of PERTO_.car){const U=c[2]?q.x-c[0]:q.z-c[1],W=c[2]?q.z-c[1]:q.x-c[0],eu=2.6-Math.abs(U),ew=1.3-Math.abs(W);if(eu<=0||ew<=0||q.y>2.6)continue;const m=Math.sign(W||1)*Math.min(ew,.12);if(c[2])q.z+=m;else q.x+=m}};
// carro ou parede no meio dos dois
const RU={d:1,x:0,z:0};const livre=(ax,az,bx,bz,y)=>{const n=8;for(let i=0;i<=n;i++){const x=mix(ax,bx,i/n),z=mix(az,bz,i/n);if(!LUG.n)for(const c of PERTO_.car){const U=Math.abs(c[2]?x-c[0]:z-c[1]),W=Math.abs(c[2]?z-c[1]:x-c[0]);if(U<2.4&&W<1.05&&y<2)return 0}for(const[b,ox,oz]of perto(x,z)){if(y+.8>b.h||y+1.5<(b.y0||0))continue;if(x-ox>b.x0-.2&&x-ox<b.x1+.2&&z-oz>b.z0-.2&&z-oz<b.z1+.2)return 0}}return 1};
// ele salta por cima e cai do lado certo
const pulaPara=(e,a)=>{const w0=Math.atan2(e.p.x-H.p.x,e.p.z-H.p.z);let m=null;for(let i=0;i<9;i++){const w=w0+(i%2?1:-1)*Math.ceil(i/2)*.7,x=H.p.x+Math.sin(w)*2.3,z=H.p.z+Math.cos(w)*2.3;if(livre(H.p.x,H.p.z,x,z,H.p.y)){m=[x,z];break}}if(!m)return 0;a.s='salto';a.t=0;a.o=[e.p.x,e.p.y,e.p.z];a.m=m;som.em(e.p,()=>som.vento(.4),20);return 1};
const SUP=[1,2,3,4,5,6,7,8,9,10,11,12];
const po=(q,n=6,f=1)=>{for(let i=0;i<n;i++)solta(q.x+R(-.25,.25),q.y+.06,q.z+R(-.25,.25),R(-1.4,1.4)*f,R(.2,.9)*f,R(-1.4,1.4)*f,R(.16,.32),.28,R(.5,.9),2.2,0)};
const gesto=(k)=>GOLPES[k];
// força de cada ninja: manda mais longe e demora mais para a gente levantar
const forcaDe=e=>e?.chefe?1.6:e?.est_%3===2?1.3:e?.est_%3===1?1:.75;
// levantar (gravado): de barriga para baixo, mão no chão, joelho e sobe olhando; de costas, senta apoiado na mão e sobe
const ERG=1.15,ergue=(t,g)=>{const k=suav(.80,1,t),c=g?'erg':'ers';return{A:{[c]:1-k,box:k},tempo:{[c]:(g?mix(.16,1,t):mix(.06,1,t))*.999}}};
// queda girando: o rosto vira, o corpo roda, as mãos acham o chão e ele escorrega
const TOMB=.50,cai_=(c,t,g)=>g?{A:{['tomba'+(c<0?'e':'')]:1},tempo:{['tomba'+(c<0?'e':'')]:cl(t/TOMB,0,.999)},tr:22}:{A:t<.12?{apanha:.6,ers:.4}:{ers:1},tempo:{apanha:.4,ers:0},tr:t<.12?16:9};
// pulo do golpe: o pé empurra o chão, o corpo sobe, acerta e cai
const salto_=(k,v)=>{const g=GOLPES[k];if(!g?.f||!perna(k))return 0;const t0=g.c-.24,t1=g.c+.24,t=(v-t0)/(t1-t0);return t<=0||t>=1?0:.52*4*t*(1-t)};
// joelho dobra antes de subir e na volta ao chão
const dobra_=(k,v)=>{const g=GOLPES[k];if(!g?.f||!perna(k))return 0;return .55*suav(g.c-.40,g.c-.30,v)*(1-suav(g.c-.28,g.c-.20,v))+.7*suav(g.c+.16,g.c+.26,v)*(1-suav(g.c+.34,g.c+.46,v))};
const estilo=e=>ESTILO[(e.est_??=Math.floor(Math.random()*3))%3];
const guardaA=(e,pac)=>({s:'guarda',t:0,pac,k:V()});
export function comeca(e,ataca=0){if(DU.on||!pode()||!e||e.morto||e.segura||e.calma||H.leva||H.civil||H.nado||LUG.n===2||H.est==='livre')return 0;const g=chaoEm(H.p.x,H.p.z,H.p.y+.6).h,ge=chaoEm(e.p.x,e.p.z,e.p.y+.2).h;if(H.p.y-g>3.2||Math.abs(ge-g)>1.6)return 0;
 DU.on=1;DU.h={s:'guarda',t:0,k:V(),buf:ataca?0:1,i:0,cad:um(CAD),foge:0};DU.def=.15;DU.pos=0;DU.out=R(2,3.4);DU.ap=E.pula;DU.ag=1;DU.av=E.voa;H.est='livre';H.duelo=DU;H.mort=H.parf=H.giro=H.tor=0;H.carga=0;H.mira_=0;H.tur=0;H.livre=passo;H.mov=corpoH;H.fixa=0;CAM.solto=9;
 pega(e,ataca);DU.lado=CAM.limpa?.({a:1.1,p:0,d:.2,f:0},e)===false?-lado():lado();return 1}
const lado=()=>vo(CAM.yaw-Math.atan2(H.p.x-DU.e.p.x,H.p.z-DU.e.p.z))<0?-1:1;
function pega(e,ataca){DU.e=e;DU.a=guardaA(e,ataca?0:R(.5,1));DU.def=e.chefe?.62:.46;e.modo=0;e.tonta=0;e.v.set(0,0,0);e.segura=corpoE;H.ga=e.alvo}
const volta_=e=>{e.at.raiz.visible=true;quieta(e.at);e.segura=null;e.modo=0;e.tonta=0;const o=e.at;o.preso=1;o.semPe=0;o.tempo=null;o.ritmo=0;o.tr=11;o.giro.position.set(0,.95,0);o.giro.rotation.set(0,0,0)};
export function sai(est='chao'){if(!DU.on)return;DU.on=0;H.duelo=null;quieta(he);const e=DU.e;if(e&&e.segura===corpoE&&!e.q)volta_(e);DU.e=null;H.livre=H.pose=H.mov=null;if(H.est==='livre'){H.est=est;H.t=0}H.dor=0;H.pouso=0;H.cor=0;H.pulos=0;H.ant.golpe=E.golpe;H.ant.pula=E.pula;H.ant.voa=E.voa;H.ale=0;CAM.xd=0;if(est==='voo'){H.sp=26;H.v.y=14}}
const proximo=()=>VESPAS.filter(e=>e.tipo==='ninja'&&!e.morto&&!e.calma&&!e.segura&&!e.q&&e.p.distanceTo(H.p)<15&&Math.abs(e.p.y-1.02-H.p.y)<1.6).sort((a,b)=>a.p.distanceTo(H.p)-b.p.distanceTo(H.p))[0];
// ---- o herói leva: de qualquer inimigo, tiro ou pedra
function leva(n,dx,dz,tipo,s,cai,fo=1){const h=DU.h;h.gira=cai&&(tipo==='cabeca'||tipo==='reto'||tipo==='lado')?1:0;h.r0=H.rumo;pancada(he,tipo,s,cai?1.35:.85+.25*fo);h.fo=fo;h.q=0;H.vida=Math.max(0,H.vida-n);H.tf=0;DU.n.levei++;h.s=cai?'cai':'apanha';h.t=0;h.tipo=tipo;h.sd=s;h.buf=0;h.i=0;h.cad=um(CAD);h.k.set(dx,0,dz).multiplyScalar(cai?4.2+2.6*fo:2.2+.9*fo);h.vy=cai?(h.gira?1.5+.5*fo:2.9+.8*fo):0;h.no=0;H.ale=0;if(cai)H.inv=1.5;DU.zo=cai?.55:.28;p.copy(H.p).setY(H.p.y+(tipo==='barriga'?1.0:1.45));brilho(p,cai?1.9:1.15);faisca(p,cai?10:5,5,3,.035,.3);som.golpe(cai?1:.7,cai?1:0);CAM.treme+=cai?.085:.045;TEMPO.para=Math.max(TEMPO.para,cai?.09:.055);H.forca=Math.max(H.forca,.3)}
H.golpeado=(n,dx,dz,f)=>{if(!DU.on)return 0;if(H.inv>0||DU.h.s==='cai'||DU.h.s==='levanta')return 1;const l=Math.hypot(dx,dz)||1;leva(n,dx/l,dz/l,Math.random()<.5?'cabeca':'peito',Math.random()<.5?1:-1,n>=8||f>1,1.15);return 1};
const sentido=()=>{u.set(DU.e.p.x-H.p.x,0,DU.e.p.z-H.p.z);const d=u.length();if(d<.05)u.set(Math.sin(H.rumo),0,Math.cos(H.rumo));else u.multiplyScalar(1/d);l.set(u.z,0,-u.x);return d};
// ---- golpe do herói
function bateH(){const h=DU.h,a=DU.a,e=DU.e,fim=e.hp<=2&&h.i>0;let k=h.cad[h.i%h.cad.length];const sx=E.y>.5;if(h.i===0&&sx)k=um(['g3','g5','g3e']);if(fim)k=um(['f1','f3','f5','f7','f10','f6e','f11','b5']);h.fim=fim||h.i===h.cad.length-1;h.s='golpe';h.t=0;h.g=k;h.hit=0;h.buf=0;h.i++;som.vento(.18);
 // quem repete demais encontra a guarda fechada
 if(!e.q&&(a.s==='guarda'||a.s==='reage'&&a.t>.16)&&DU.pos<=0&&!fim&&Math.random()<DU.def){a.s='bloqueia';a.t=0;a.esq=Math.random()<.42?(Math.random()<.5?1:-1):0;a.eq=um(['aba','rec','rec']);if(a.esq)a.k.copy(u).multiplyScalar(4.2).addScaledVector(l,a.esq*3)}}
function impacto(D,g){const h=DU.h,a=DU.a,e=DU.e,Rk=g.al+e.r,fo=g.f||h.fim;if(D>Rk+(a.s==='bloqueia'?2:.95)||e.morto||a.s==='salto'){h.i=0;return}p.copy(e.p).setY(e.p.y+.42).addScaledVector(u,-.25);
 if(a.s==='bloqueia'&&a.esq){DU.n.bloq++;som.vento(.4);h.s='aparado';h.t=.14;h.i=0;h.cad=um(CAD);a.s='avisa';a.t=.14;a.cb=um(estilo(e));a.i=0;H.avisa?.(e.p,.34);return}
 if(a.s==='bloqueia'){DU.n.bloq++;DU.def=e.chefe?.45:.30;pancada(he,'peito',1,.22);faisca(p,9,5,3,.04,.28);brilho(p,.7);som.golpe(.4,1);TEMPO.para=.04;CAM.treme+=.02;h.s='aparado';h.t=0;h.i=0;h.cad=um(CAD);h.k.copy(u).multiplyScalar(-2.6);a.k.copy(u).multiplyScalar(1.2);a.s='avisa';a.t=.20;a.cb=um(estilo(e));a.i=0;H.avisa?.(e.p,.30);return}
 // trocação: quem já está golpeando pode aguentar e acertar também
 const dur=(a.s==='golpe'&&!a.hit)&&Math.random()<(e.chefe?.75:.5),n=(fo?2:1)+(DU.pos>0?1:0);DU.pos=0;DU.n.dei++;DU.def=Math.min(.92,DU.def+.17);e.lev=0;const S=TEMPO.para;e.alvo.acerta(n,u.clone(),g.l);H.ga=e.alvo;TEMPO.para=Math.max(S,fo?.10:.065);DU.zo=fo?.5:.22;pancada(e.at,tipoDe(h.g),ladoDe(h.g),(fo?1.35:1)*(e.chefe?.8:1)*(dur?.5:1));if(e.morto){TEMPO.le=.13;h.i=0;return}e.v.set(0,0,0);e.tonta=0;e.modo=0;if(dur)return;
 if(fo){const ti=tipoDe(h.g),gi=ti==='cabeca'||ti==='reto'||ti==='lado'?1:0;a.s='cai';e.q={t:0,vy:gi?2.0:ti==='queixo'?4.6:3.4,k:u.clone().multiplyScalar(e.chefe?3.6:gi?4.6:5.8),r:Math.atan2(-u.x,-u.z),no:0,gi,c:ladoDe(h.g)};h.i=0;h.cad=um(CAD)}else{a.s='reage';a.t=0;a.tipo=tipoDe(h.g);a.sd=-ladoDe(h.g);a.k.copy(u).multiplyScalar(3.4)}}
// ---- um passo do duelo (corre junto com a física do herói)
function passo(dt){const e=DU.e,h=DU.h,a=DU.a,go=E.golpe&&!DU.ag,pu=E.pula&&!DU.ap,voa=E.voa&&!DU.av;DU.ag=E.golpe;DU.ap=E.pula;DU.av=E.voa;H.ale=Math.max(0,(H.ale||0)-dt);H.inv=Math.max(0,H.inv-dt);DU.pos=Math.max(0,DU.pos-dt);DU.def=Math.max(e?.chefe?.5:.34,DU.def-dt*.04);
 if(HIST.filme||HIST.caido||H.vida<=0){sai();return}if(voa&&h.s!=='cai'){sai('voo');return}
 if(!e||e.morto||!VESPAS.includes(e)||a.s==='cai'){if(h.s!=='golpe'||h.t>gesto(h.g).d-.12){const n=proximo();if(n){pega(n,Math.random()<.5);DU.a.pac=Math.min(DU.a.pac,.55)}else if(!e||!VESPAS.includes(e)||e.morto){const w=VESPAS.some(e=>e.q&&!e.morto);if(!w||h.s==='guarda'&&h.t>.5){sai();return}}else if(!e.q){a.s='guarda';a.t=0;a.pac=R(.1,.5);e.segura=corpoE}}if(!DU.on)return}
 const D=sentido(),A=DU.a,X=DU.e;if(D>8&&!X.q){sai();return}h.t+=dt;A.t+=dt;H.ga=X.morto?null:X.alvo;const m=Math.hypot(E.x,E.y),fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw),dx=fx*E.y-fz*E.x,dz=fz*E.y+fx*E.x,fr=dx*u.x+dz*u.z,la=dx*l.x+dz*l.z;
 if(go)h.buf=.45;else h.buf=Math.max(0,h.buf-dt);const vivo=!X.morto&&A.s!=='cai';let vx=0,vz=0,A_={box:1},rit=0,tempo=null,arf=0,rol=0,tr=12,pe=1;h.anda=0;
 // desvio: vale em guarda, no meio do próprio golpe e para escapar de um combo
 if(pu&&(h.s==='guarda'||h.s==='golpe'||h.s==='aparado'||h.s==='defende'||h.s==='apanha'&&h.t>.20)){h.s='esquiva';h.t=0;h.eq=Math.abs(la)>.35?0:um(['abc','abc','aba','rec']);h.sd=Math.abs(la)>.2?Math.sign(la):Math.random()<.5?1:-1;H.inv=.50;h.i=0;som.vento(.45);if(!h.eq)po(H.p,4)}
 if(h.s==='guarda'){vx=(l.x*la+u.x*fr)*2.9;vz=(l.z*la+u.z*fr)*2.9;if(m<.2){if(D>2.15)vx+=u.x*1.7,vz+=u.z*1.7;else if(D<1.4)vx-=u.x*1.6,vz-=u.z*1.6}if(D<1.25&&fr>0){vx-=u.x*fr*2.9;vz-=u.z*fr*2.9}h.foge=fr<-.72?h.foge+dt:0;if(h.foge>.55){sai();return}const v=Math.hypot(vx,vz);if(v>.35){h.anda=1;A_={anda:.75,box:.25};rit=v/1.41*(fr<-.3||m<.2&&D<1.4?-1:1)}if(h.buf>0&&vivo&&D<4.6){bateH()}}
 if(h.s==='golpe'){const g=gesto(h.g),rk=g.al+(X.r||.6);const t0=h.t;h.v=h.t*.84;{const q=dobra_(h.g,h.v);A_={[h.g]:1-q,agacha:q}}tempo={[h.g]:h.v/g.d};tr=30;pe=perna(h.g)?0:.7;if(!h.hit){const k=cl((D-rk)*13,-3,10);vx=u.x*k;vz=u.z*k}if(!h.hit&&h.v>=g.c){h.hit=1;impacto(D,g)}if(h.s==='golpe'){if(h.hit&&h.v>g.c+(g.f?.42:.20)&&h.buf>0&&!X.morto&&DU.a.s!=='cai'&&D<3.6)bateH();else if(h.v>=g.d){h.s='guarda';h.t=0;if(h.buf<=0)h.i=0}}}
 else if(h.s==='aparado'){A_={box:.6,abre:.4};arf=-.10*suav(.38,0,h.t);tr=16;if(h.t>.40){h.s='guarda';h.t=0}}
 else if(h.s==='defende'){A_={['varre'+(h.om===6?'e':'')]:1};tempo={varre:cl(h.t/.36,0,.999),varree:cl(h.t/.36,0,.999)};tr=26;if(h.t>.34){h.s='guarda';h.t=.1}}
 else if(h.s==='apanha'){const v=h.k.length();A_=v>.9?{box:.45,anda:.55}:{box:1};rit=-v/1.41;tr=14;if(h.t>.34+.14*h.fo){h.s='guarda';h.t=0}}
 else if(h.s==='esquiva'&&h.eq){const du=h.eq==='abc'?.80:.62,k=h.t/du;A_={[h.eq+(h.sd<0?'e':'')]:1};tempo={[h.eq+(h.sd<0?'e':'')]:cl(k,0,.999)};tr=24;pe=1;const f=h.eq==='rec'?-1.5*(1-k):D>1.35?1.2:-.3;vx=u.x*f+l.x*h.sd*.7;vz=u.z*f+l.z*h.sd*.7;if(h.buf>0&&h.t>.30&&vivo&&D<3)bateH();else if(k>=1){h.s='guarda';h.t=0}}
 else if(h.s==='esquiva'){const k=1-h.t/.44;vx=l.x*h.sd*7.5*k-u.x*1.2*k;vz=l.z*h.sd*7.5*k-u.z*1.2*k;A_={ginga:.5,guarda:.5};rol=-h.sd*.42*Math.sin(cl(h.t/.44,0,1)*PI);arf=.20*Math.sin(cl(h.t/.44,0,1)*PI);tr=20;pe=.4;if(h.t>.44){h.s='guarda';h.t=0}}
 else if(h.s==='cai'||h.s==='levanta'){const g=chaoEm(H.p.x,H.p.z,H.p.y+.6).h,gi=h.gira;pe=0;if(h.s==='cai'){const c=cai_(h.sd,h.t,gi);A_=c.A;tempo=c.tempo;tr=c.tr;h.vy-=17*dt;H.p.y=Math.max(g,H.p.y+h.vy*dt);if(gi)H.rumo=H.rv=h.r0-h.sd*2.5*suav(0,.55,h.t);
   if(H.p.y<=g&&h.t>.15&&!h.no){if(!h.q&&!gi){h.q=1;h.vy=1.5+.5*h.fo;h.k.multiplyScalar(.6);H.p.y=g+.002;pancada(he,'barriga',1,.35)}else h.no=h.t;som.pouso(h.no?.18:.4);po(H.p,h.no?7:16,h.no?1:1.6);CAM.treme+=h.no?.01:.045}if(h.no){if(gi&&h.k.lengthSq()>.4&&Math.random()<dt*30)po(H.p,2);if(pu&&h.t>h.no+.15)h.no-=.22;if(h.t>h.no+.22+.55*h.fo+(gi?.12:0)){h.s='levanta';h.t=0;h.r0=H.rumo;H.inv=1.35;h.ac=vivo&&!X.q&&A.s!=='salto'&&Math.random()<.7?1:0}}}
  else{const t=cl(h.t/ERG,0,1),c=ergue(t,gi);A_=c.A;tempo=c.tempo;tr=t<.1?9:16;pe=suav(.6,.9,t);if(gi)H.rumo=H.rv=h.r0+vo(Math.atan2(u.x,u.z)-h.r0)*suav(.05,.62,t);if(t>=1){h.s='guarda';h.t=0}
   // mal ficou de pé e o outro já vem: ele passa por baixo do golpe e fica com a vez
   if(h.ac&&vivo&&t>.46){h.ac=0;A.s='avisa';A.t=.02;A.cb=[um(['b3','b8','b4','g3'])];A.i=0;A.lev=1;A.eq=0}}}
 if(h.s==='levanta'&&A.lev&&A.s==='golpe'&&A.v>GOLPES[A.g].c-.17||h.s==='guarda'&&A.lev&&A.s==='golpe'&&A.v>GOLPES[A.g].c-.17&&!A.hit){A.lev=0;h.s='esquiva';h.eq='abc';h.sd=ladoDe(A.g);h.t=.10;H.inv=.6;som.vento(.4)}
 // ---- o inimigo
 if(vivo&&DU.e===X){const cm=X.chefe?1.3:1;let ax=0,az=0;A.anda=0;const caido=h.s==='cai'||h.s==='levanta';
  if(A.s==='salto'){const t=cl(A.t/.62,0,1),k=t*t*(3-2*t);X.p.x=mix(A.o[0],A.m[0],k);X.p.z=mix(A.o[2],A.m[1],k);X.p.y=mix(A.o[1],GY(A.m[0],A.m[1])+1.02,k)+Math.sin(t*PI)*1.9;if(t>=1){A.s='guarda';A.t=0;A.pac=R(.1,.4);p.copy(X.p).setY(X.p.y-1);po(p,8,1.2);som.em(X.p,()=>som.pouso(.22),20)}}
  else if(A.s==='guarda'&&(A.vb=(A.vb||0)-dt)<0&&(A.vb=.25,D>.6&&!livre(H.p.x,H.p.z,X.p.x,X.p.z,H.p.y))&&pulaPara(X,A));
  else if(A.s==='guarda'){A.pac-=dt*(caido?.4:1);A.vl=(A.vl??R(-1,1));if(Math.random()<dt*.8)A.vl=R(-1,1);const q=caido?3.0:2.05,f=cl((D-q)*2.2,-1.7,3.2);ax=-u.x*f+l.x*A.vl*1.1;az=-u.z*f+l.z*A.vl*1.1;const v=Math.hypot(ax,az);if(v>.35){A.anda=v*(f<-.3?-1:1)}A.sm=(A.sm??R(2,5))-dt;if(A.pac<0&&!caido&&pode()&&A.sm<0&&!X.chefe&&LUG.n!==7&&Math.random()<.55&&some_(X,A));else if(A.pac<0&&!caido&&pode()&&h.s!=='esquiva'){A.s='avisa';A.t=0;A.cb=um(estilo(X));A.i=0;H.avisa?.(X.p,.52);som.em(X.p,()=>som.vento(.3),20)}}
  else if(A.s==='avisa'){const f=cl((D-1.7)*4,-1,5);ax=-u.x*f;az=-u.z*f;if(A.t>.44){A.s='golpe';A.v=0;A.hit=0;A.g=A.cb[0];H.ale=Math.max(H.ale,GOLPES[A.g].c/.8+.06)}}
  else if(A.s==='golpe'){const g=GOLPES[A.g],rk=g.al+.55;A.v+=dt*.80;if(!A.hit){const f=cl((D-rk)*12,-2,7.5);ax=-u.x*f;az=-u.z*f}if(!A.hit&&A.v>=g.c){A.hit=1;const ult=A.i===A.cb.length-1;if(H.inv>0){DU.n.desvio++;A.s='aberto';A.t=0;A.du=1.05;A.fu=1;DU.pos=1.25;h.i=0;TEMPO.le=Math.max(TEMPO.le,.10);if(!HIST.dicaD){HIST.dicaD=1;HIST.radio_?.('Davi','Ele ficou aberto. Agora!',3)}}else if(D>rk+.85||caido||!pode()){A.s='aberto';A.t=0;A.du=.45}else if(H.guarda?.(1,-u.x,-u.z)){A.s='reage';A.t=0;A.tipo='peito';A.sd=1;A.k.copy(u).multiplyScalar(3)}else if(!ult&&h.s==='guarda'&&h.t>.22&&Math.random()<.46){h.s='defende';h.t=0;h.oa=maoDe(A.g);h.om=h.oa===10?6:10;H.vida=Math.max(0,H.vida-1);h.k.copy(u).multiplyScalar(-1.6);p.copy(H.p).setY(H.p.y+1.35).addScaledVector(u,.3);brilho(p,.6);faisca(p,6,4,3,.03,.22);som.golpe(.35,1);TEMPO.para=.035}else leva((ult?11:4.6)*cm,-u.x,-u.z,tipoDe(A.g),ladoDe(A.g),ult,forcaDe(X))}
   else if(A.hit&&A.s==='golpe'){const ult=A.i===A.cb.length-1;if(!ult&&A.v>g.c+.20){A.i++;A.g=A.cb[A.i];A.v=0;A.hit=0;H.ale=Math.max(H.ale,GOLPES[A.g].c/.8+.04)}else if(A.v>=g.d){A.s='aberto';A.t=0;A.du=.40}}}
  else if(A.s==='aberto'){if(A.t>A.du){A.s='guarda';A.t=0;A.pac=R(.25,.75);if(!X.chefe&&!caido&&Math.random()<.24&&livre(X.p.x,X.p.z,X.p.x-u.x*-2.6,X.p.z-u.z*-2.6,H.p.y)){A.s='recuo';A.o=[X.p.x,X.p.y,X.p.z];A.m=[X.p.x+u.x*2.6,X.p.z+u.z*2.6];p.copy(X.p).setY(X.p.y-1);po(p,6);som.em(X.p,()=>som.vento(.4),20)}}}
  // some na fumaça e volta por trás
  else if(A.s==='some'){const o=X.at;if(A.t>.10&&A.s2===0){A.s2=1;fumo_(X.p,26);o.raiz.visible=false;som.em(X.p,()=>som.vento(.8),24)}if(A.t>.55&&A.s2===1){A.s2=2;X.p.set(A.m[0],GY(A.m[0],A.m[1])+1.02,A.m[1]);fumo_(X.p,22);o.raiz.visible=true;o.corte?.();o.rv=o.rumo=Math.atan2(H.p.x-X.p.x,H.p.z-X.p.z);A.s='avisa';A.t=-.12;A.cb=um(estilo(X));A.i=0;DU.lado=lado();H.avisa?.(X.p,.62);som.em(X.p,()=>som.tiro(.4),20)}}
  // mortal para trás: ganha distância
  else if(A.s==='recuo'){const t=cl(A.t/.60,0,1);X.p.x=mix(A.o[0],A.m[0],t);X.p.z=mix(A.o[2],A.m[1],t);X.p.y=mix(A.o[1],GY(A.m[0],A.m[1])+1.02,t)+Math.sin(t*PI)*.95;if(t>=1){A.s='guarda';A.t=0;A.pac=R(.2,.7);p.copy(X.p).setY(X.p.y-1);po(p,8,1.2);som.em(X.p,()=>som.pouso(.2),20)}}
  else if(A.s==='reage'){if(A.t>.46){A.s='guarda';A.t=0;A.pac=R(0,.18)}}
  else if(A.s==='bloqueia'){if(A.t>.50){A.s='guarda';A.t=0;A.pac=.1}}
  if(A.s!=='salto'&&A.s!=='recuo'){A.k.multiplyScalar(Math.exp(-5.5*dt));X.p.x+=(ax+A.k.x)*dt;X.p.z+=(az+A.k.z)*dt;tira(X.p);X.p.y=mix(X.p.y,GY(X.p.x,X.p.z)+1.02,ex(13,dt))}}
 h.k.multiplyScalar(Math.exp(-(h.s==='cai'&&!h.no?1.2:5.5)*dt));H.v.set(vx+h.k.x,0,vz+h.k.z);const px=H.p.x,pz=H.p.z;H.p.x+=H.v.x*dt;H.p.z+=H.v.z*dt;const y=H.p.y;bate(dt);H.p.y=y;{const g=chaoEm(H.p.x,H.p.z,H.p.y+.6).h;if(g>H.p.y+.9){H.p.x=px;H.p.z=pz}else if(h.s!=='cai')H.p.y=mix(H.p.y,g,ex(14,dt));H.piso=g;if(H.p.y-g>3.2){sai('ar');return}}
 if(h.s!=='cai'&&!(h.s==='levanta'&&h.gira))H.rumo=H.rv=H.rumo+vo(Math.atan2(u.x,u.z)-H.rumo)*ex(h.s==='golpe'?20:12,dt);H.pose={A:A_,rit,tempo,arf,rol,tr,pe,punho:1};
 // enquanto um luta, outro tenta pelo lado
 if((DU.out-=dt)<0){DU.out=R(2.8,4.8);if(!caiuH(h)&&pode()){const o=VESPAS.filter(x=>x!==DU.e&&x.tipo==='ninja'&&!x.morto&&!x.modo&&!x.segura&&!x.calma&&!(x.tonta>0)&&x.p.distanceTo(H.p)<13)[0];if(o){o.modo='investe';o.bo=-.1;H.avisa?.(o.p,.85);som.em(o.p,()=>som.tiro(.45),20)}}}}
const caiuH=h=>h.s==='cai'||h.s==='levanta';
function corpoH(o,dt=1/60){const h=DU.h;if(!h)return;const A=DU.a,X=DU.e,q=h.s==='cai'||h.s==='levanta';if(h.s==='golpe'){const y=salto_(h.g,h.v||0);if(y){o.raiz.position.y+=y;o.raiz.updateMatrixWorld(true)}}if(h.anda)o.sobre('box',SUP,.95,U.uT.value%1.5);molas(o,dt,!q);
 if(h.s==='golpe'&&X&&X.at&&!X.q&&A.s!=='some'){const m=maoDe(h.g),g=GOLPES[h.g];if(m&&!(A.s==='bloqueia'&&A.esq))punho(o,m,X.at,tipoDe(h.g),perto1(h.v,g.c)*.95)}
 if(h.s==='defende'&&X?.at){const k=suav(0,.06,h.t)*suav(.30,.17,h.t);if(h.oa)apara(o,h.om,X.at,h.oa,k,(h.om===6?1:-1)*.16*suav(.04,.2,h.t));else cobre(o,k)}
 // caído de frente: a mão no chão e o rosto que procura o outro
 if(h.s==='levanta'&&h.gira){const k=suav(.0,.2,h.t/ERG)*suav(1,.7,h.t/ERG);o.mais({3:[-.16*k,0,0],4:[-.22*k,0,0]})}}
const fumo_=(q,n)=>{for(let i=0;i<n;i++)solta(q.x+R(-.35,.35),q.y+R(-.95,.7),q.z+R(-.35,.35),R(-1.5,1.5),R(-.3,1.5),R(-1.5,1.5),R(.3,.6),.32,R(.4,.8),1.8,0)};
function some_(X,A){const f=[[-u.x,-u.z],[l.x,l.z],[-l.x,-l.z]].map(([x,z])=>[H.p.x+x*1.95,H.p.z+z*1.95]).find(([x,z])=>livre(H.p.x,H.p.z,x,z,H.p.y)&&Math.abs(GY(x,z)-H.p.y)<.9);A.sm=R(5,9);if(!f)return 0;A.s='some';A.t=0;A.s2=0;A.m=f;return 1}
// ---- corpo do ninja que está no duelo
function corpoE(e,dt){if(DU.a?.s!=='some'&&DU.e===e)e.at.raiz.visible=true;const o=e.at,a=DU.e===e?DU.a:null,sy=a&&a.s==='golpe'?salto_(a.g,a.v):0;if(e.q){quedaE(e,dt);return}if(!DU.on||!a){volta_(e);return}const X=o.X_,G=e.chefe&&(e.est_%2||!0)?'box':e.est_%3===2?'nine':'nin';let A={[G]:1},tempo=null,rit=0,pe=1,tr=12;X.uQ.value=a.s==='avisa'||a.s==='golpe'&&!a.hit?3:1;
 o.punho=G==='box'||a.s==='golpe'||a.s==='avisa'?1:.15;
 if(a.anda){A={anda:.6,[G]:.4};rit=a.anda/1.41}
 if(a.s==='avisa'){const k=suav(.10,.42,a.t);A={agacha:.35*k,[G]:1-.35*k};tr=14}else if(a.s==='golpe'){const q=dobra_(a.g,a.v);A={[a.g]:1-q,agacha:q};tempo={[a.g]:a.v/GOLPES[a.g].d};tr=28;pe=!perna(a.g)}else if(a.s==='aberto'){A=a.du>.6?{cai3:.35,[G]:.65}:{[G]:1};tr=9}else if(a.s==='reage'){const v=a.k.length();A=v>.9?{anda:.55,box:.45}:{box:1};rit=-v/1.41;tr=14}else if(a.s==='bloqueia'){if(a.esq){const c=a.eq+(a.esq<0?'e':'');A={[c]:1};tempo={[c]:cl(a.t/.52,0,.999)};tr=24}else{const c=DU.h.om_=maoDe(DU.h.g)===10?'varree':'varre';A={[c]:1};tempo={[c]:cl((a.t+.03)/.42,0,.999)};tr=26}}else if(a.s==='some'){A={agacha:1};tr=20}else if(a.s==='recuo'){const t=a.t/.6;A=t<.16?{agacha:.6,salta:.4}:t<.78?{mortal:1}:{pousa:1};tr=16;pe=0}else if(a.s==='salto'){const t=a.t/.62;A=t<.25?{agacha:.6,salta:.4}:t<.72?{salta:.5,abre:.5}:{pousa:1};tr=14;pe=0}
 o.A=A;o.tempo=tempo;o.ritmo=rit;o.tr=tr;o.preso=0;o.semPe=pe?0:1;o.la.visible=false;const r=Math.atan2(H.p.x-e.p.x,H.p.z-e.p.z);o.rumo=o.rv=o.rv+vo(r-o.rv)*ex(a.s==='golpe'?16:10,dt);o.grita=a.s==='golpe'||a.s==='reage'?.8:0;
 o.raiz.position.set(e.p.x,e.p.y-1.02+sy,e.p.z);o.mov=()=>{o.raiz.position.set(e.p.x,e.p.y-1.02+sy,e.p.z);if(a.s==='recuo'){const t=suav(.10,.86,a.t/.6);o.giro.rotation.set(-6.2832*t,0,0)}else o.giro.rotation.x=0;if(a.anda&&a.s!=='reage')o.sobre(G,SUP,.95,U.uT.value%1.5);o.raiz.updateMatrixWorld(true);molas(o,dt,pe);
  if(a.s==='golpe'){const m=maoDe(a.g),k=perto1(a.v,GOLPES[a.g].c)*.95;if(m&&DU.h&&DU.h.s!=='esquiva'&&DU.h.s!=='cai'&&DU.h.s!=='levanta')punho(o,m,he,tipoDe(a.g),k)}
  if(a.s==='bloqueia'&&!a.esq&&DU.h){const ob=maoDe(DU.h.g),om=ob===10?6:10,k=suav(0,.08,a.t)*suav(.40,.22,a.t);if(ob)apara(o,om,he,ob,k,(om===6?1:-1)*.16*suav(.05,.24,a.t));else cobre(o,k)}}}
// cai de costas, fica um instante no chão, rola e levanta
function quedaE(e,dt){const q=e.q,o=e.at;q.t+=dt;q.vy-=17*dt;q.k.multiplyScalar(Math.exp(-(q.no?7:1.1)*dt));const px=e.p.x,pz=e.p.z;e.p.addScaledVector(q.k,dt);tira(e.p);let g=GY(e.p.x,e.p.z);if(g>e.p.y+.4){e.p.x=px;e.p.z=pz;q.k.set(0,0,0);g=GY(px,pz)}e.p.y=Math.max(g+1.02,e.p.y+q.vy*dt);if(e.p.y<=g+1.03&&q.t>.15&&!q.no){if(!q.qk){q.qk=1;q.vy=1.9;q.k.multiplyScalar(.6)}else q.no=q.t;p.set(e.p.x,g,e.p.z);po(p,16,1.6);som.em(e.p,()=>som.pouso(.35),20)}
 const L=q.no?q.t-q.no:0,du=(e.chefe?.3:mix(1.3,.35,cl(e.hp/(e.hp0||8),0,1))),t=q.no?cl((L-du)/(ERG*.86),0,1):0,c=t>0?ergue(t,q.gi):cai_(q.c||1,q.t,q.gi);if(q.gi)q.r2=t>0?q.r2+vo(Math.atan2(H.p.x-e.p.x,H.p.z-e.p.z)-q.r2)*ex(5,dt):q.r-(q.c||1)*2.5*suav(0,.55,q.t);o.A=c.A;o.tempo=c.tempo;o.tr=c.tr||(t<.1?9:16);o.ritmo=0;o.preso=0;o.semPe=1;o.punho=0;o.rumo=o.rv=q.gi?q.r2:q.r;o.la.visible=false;o.X_.uQ.value=.6;o.mov=()=>{o.raiz.position.set(e.p.x,e.p.y-1.02,e.p.z);o.giro.position.set(0,.95,0);o.giro.rotation.set(0,0,0);molas(o,dt,0);o.raiz.updateMatrixWorld(true)};if(t>=1){e.q=null;e.v.set(0,0,0);if(DU.e!==e)volta_(e)}}
// câmera de lado, na altura do peito: os dois inteiros no quadro
const brilho=(p,k)=>brilha(p,k*Math.min(1,Math.max(.35,camD_(p)/5.5)));const camD_=p=>CAM.pos_?CAM.pos_.distanceTo(p):5.5;
let cl_t=0;const livreCam=s=>{const e=DU.e,w=Math.atan2(H.p.x-e.p.x,H.p.z-e.p.z)+s*1.12,m=[(H.p.x+e.p.x)/2,(H.p.z+e.p.z)/2];let n=0;for(const r of[2.4,3.6]){const x=m[0]+Math.sin(w)*r,z=m[1]+Math.cos(w)*r;n+=CAM.tapado?.(x,z,1.5)||0;if(!LUG.n)for(const c of PERTO_.car||[])if(Math.abs(c[0]-x)<(c[2]?1.5:3)&&Math.abs(c[1]-z)<(c[2]?3:1.5))n+=1;for(const o of VESPAS)if(o!==e&&!o.morto&&Math.hypot(o.p.x-x,o.p.z-z)<1.1)n+=.8}return n};
export function cameraDuelo(dt){if(!DU.on||!DU.e)return;if((cl_t-=dt)<0){cl_t=.5;const n=livreCam(DU.lado);if(n>.6&&livreCam(-DU.lado)<n-.5){DU.lado*=-1;cl_t=2.4}}U.uOb.value.set((H.p.x+DU.e.p.x)/2,H.p.y+1.1,(H.p.z+DU.e.p.z)/2,1);const e=DU.e,X=H.p.x-e.p.x,Z=H.p.z-e.p.z,d=Math.hypot(X,Z);CAM.xd=mix(CAM.xd||0,(DU.h.s==='golpe'||DU.a.s==='golpe'?-2.35:-1.95)-(DU.zo>0?.55:0),ex(DU.zo>0?11:3,dt));DU.zo=Math.max(0,(DU.zo||0)-dt);if(CAM.solto>.6&&d>.7){CAM.yaw+=vo(Math.atan2(X,Z)+DU.lado*1.12-CAM.yaw)*ex(2.6,dt);CAM.pit=mix(CAM.pit,.05,ex(2.2,dt))}}
