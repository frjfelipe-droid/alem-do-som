// ele atravessa os prédios da cidade: rombo na parede, tijolos, vidro, poeira, sala por dentro e o rombo da saída (pedido do dono)
// só o pedaço da cidade com rombo usa o material que recorta: recortar em tudo pesaria no iPhone
import {T,LUG,PX,PZ,cl,mix,suav,liga} from './base.js';
import {H,E,CAM,chaoEm} from './heroi.js';
import {Malha,OPC,matCid,perto} from './cidade.js';
import {quebraPerto,pedra,semMarca} from './vento.js';
import {assusta} from './vida.js';
import {som} from './som.js';
import {tipoDe,CASCA,mobilia,preparaMobilia,prontaMobilia,limpaMobilia,espalhaMobilia,passoMobilia} from './mobilia.js';
import {montaFumo,passoFumo,fumo} from '../dia/src/fumo.js';
const R=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=new T.Quaternion(),m4=new T.Matrix4(),s=V(),a=V(),b=V();
const NF=8,BUR=Array.from({length:NF},()=>new T.Vector4(0,-999,0,0)),X={uBur:{value:BUR},uNB:{value:0}};export const FU={vezes:0,n:X.uNB,bur:BUR,ras:0,perto};
const TER=4.2,AND=3;
// distância até a borda do buraco, quebrada em tijolos
const FP=`uniform vec4 uBur[${NF}];uniform int uNB;float rombo(vec3 p){float m=9.;for(int i=0;i<${NF};i++){if(i>=uNB)break;vec4 b=uBur[i];vec3 d=p-b.xyz;float l=dot(d,d);if(l>b.w*b.w*3.6)continue;float fi=floor(p.y/.16);vec2 q=vec2(floor((p.x+p.z+mod(fi,2.)*.21)/.42),fi);float r=b.w*(.72+.275*hs(vec3(q,3.))+.28*hs(vec3(floor(q/3.),7.)));m=min(m,sqrt(l)-r);}return m;}`;
const matFur=liga(new T.MeshStandardMaterial({color:0xffffff,roughness:.7}),{...OPC,k:'cidF',u:X,fp:OPC.fp+FP,cor:'float rB=rombo(vWP);if(rB<0.)discard;'+OPC.cor+'diffuseColor.rgb*=mix(1.,.45+.5*rn(vWP.xy*3.+vWP.z*3.),1.-smoothstep(0.,1.5,rB));'});
const matSala=liga(new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide}),{...OPC,k:'sala',u:X,fp:OPC.fp+FP+'varying vec4 vLz;',vp:OPC.vp+'attribute vec4 aLz;varying vec4 vLz;',v:OPC.v+'vLz=aLz;',cor:'if(rombo(vWP)<0.)discard;'+OPC.cor.replace('so&&vWP.y>3.','false'),
 luz:'{vec2 g=(vLz.xy-(floor(vLz.xy/5.)+.5)*5.)/5.;float w=.34+.66*exp(-dot(g,g)*7.);w*=.55+.45*clamp(1.-vLz.z*.10,0.,1.);reflectedLight.indirectDiffuse=diffuseColor.rgb*vec3(1.,.70,.42)*w*1.15*ap(vWP)*xAO+diffuseColor.rgb*vec3(.05,.065,.09);reflectedLight.indirectSpecular*=.12;}'});
// ---- tijolos que voam
let cena,NT,tij,tr;const PE=[];let ip=0;const SALA=[null,null,null],BO=[];
export function preparaFuro(o){cena=o.cena;tr=o;montaFumo(cena);preparaMobilia(cena,o.leve);NT=o.leve?60:110;
 tij=new T.InstancedMesh(new T.BoxGeometry(1,1,1),liga(new T.MeshStandardMaterial(),{k:'tijo',vp:'varying vec3 vQ,vQn;',v:'vQ=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vQn=normal;',fp:'uniform highp sampler2DArray uCor;varying vec3 vQ,vQn;',cor:'{vec2 e=abs(vQn.y)>.5?vQ.xz:abs(vQn.x)>.5?vQ.zy:vQ.xy;diffuseColor.rgb=texture(uCor,vec3(e*.9,15.)).rgb*2.2+.12;xAO=.85;}',rug:'float roughnessFactor=.93;'}),NT+NF*22);
 tij.setColorAt(0,new T.Color(1,1,1));tij.castShadow=tij.receiveShadow=true;tij.frustumCulled=false;tij.count=1;tij.setMatrixAt(0,m4.makeTranslation(0,-500,0));cena.add(tij);
 // compila os dois materiais antes de jogar
 const g=sala({x0:0,x1:9,z0:0,z1:9,h:20,s:1,e:1},0,0,9,3,3,V(1,0,0),0);const p=new T.Mesh(g.geometry,matFur);p.position.y=-300;g.position.y=-300;cena.add(p);pre=[p,g];H.fura=fura}
let pre=null;
export function prontoFuro(){if(!pre)return;for(const o of pre){cena.remove(o);SALA[SALA.indexOf(o)]=null}pre[0].geometry.dispose();pre=null;prontaMobilia();tij.count=0;tij.visible=false}
let atual=null,nb=0,ult=0;const CRUZ=[];
export function limpaFuro(){X.uNB.value=0;nb=0;atual=null;H.tunel=null;H.den.clear();CRUZ.length=0;for(const o of PE)if(o)o.vi=0;BO.length=0;FU.ras=0;limpaMobilia();for(let i=0;i<3;i++)if(SALA[i]&&!pre?.includes(SALA[i])){cena.remove(SALA[i]);SALA[i].geometry.dispose();SALA[i]=null}if(tr)passaMat()}
// chamado quando o corpo encosta numa parede; devolve verdadeiro se ele passa
function fura(p,ox,oz,n,v){if(LUG.n||p.bx||tr.filme()){return false}if(atual&&atual.p===p&&atual.ox===ox&&atual.oz===oz)return true;if(H.est!=='voo')return false;if(!H.tunel&&(!E.voa||v<21||H.leva||H.civil||H.p.y>p.h-1.2))return false;
 const x=n[0]?(n[0]<0?p.x0:p.x1)+ox:H.p.x,z=n[1]?(n[1]<0?p.z0:p.z1)+oz:H.p.z,y=Math.max(H.p.y+.9,1.5),seg=!!H.tunel;
 // a direção de quem já vem por dentro não muda; de fora, meio termo entre a reta e o rumo dele
 const t=seg?H.tunel.clone():V(-n[0],0,-n[1]).addScaledVector(V(H.v.x,0,H.v.z).multiplyScalar(1/Math.max(8,H.v.length())),.5).normalize();
 atual={p,ox,oz,t:0};H.den.add(p);CRUZ.push(atual);H.tunel=t;rombo(p,x,y,z,n,1,H.v.length(),seg);sala(p,ox,oz,y,x,z,t,FU.vezes%3);H.sp=Math.max(30,H.sp*(seg?.94:.82));H.v.copy(t).multiplyScalar(H.sp);H.ga=null;FU.vezes++;return true}
const TOM=[[.80,.42,.32],[.74,.36,.26],[.62,.60,.58],[.55,.60,.66]];
function rombo(p,x,y,z,n,en,vel,manso){const f=cl(vel/70,.4,1),r=mix(1.9,2.7,f),k0=nb%NF;BUR[k0].set(x,y,z,r);nb++;X.uNB.value=Math.min(NF,nb);const lx=n[0]?0:1,lz=n[0]?1:0,co=TOM[p.e??1]||TOM[1];
 // pontas quebradas presas na borda: dão espessura à parede
 for(let i=0;i<22;i++){const an=i/22*6.283+R()*.2,rr=r*(.90+R()*.24),u=Math.cos(an)*rr,Y=y+Math.sin(an)*rr;BO[k0*22+i]=Y<.2||Y>p.h?null:{p:V(x+lx*u-n[0]*.12,Y,z+lz*u-n[1]*.12),q:new T.Quaternion().setFromEuler(new T.Euler((R()-.5)*.5,(n[0]?Math.PI/2:0)+(R()-.5)*.4,(R()-.5)*.6)),s:V(.30+R()*.35,.12+R()*.16,.30+R()*.12),c:co.map(v=>v*(.55+R()*.5))}}
 const np=Math.round(NT*(manso?.25:.45));for(let i=0;i<np;i++){const fora=en>0?R()<.42:R()<.92,di=fora?1:-1,u=(R()*2-1)*r*.8,w=(R()*2-1)*r*.8,vv=fora?(en>0?3+R()*9:8+R()*22*f):8+R()*20*f,gr=i%6===0;PE[ip]={p:V(x+lx*u+n[0]*di*.4,Math.max(.3,y+w),z+lz*u+n[1]*di*.4),v:V(n[0]*di*vv+lx*u*(1.5+R()*3),w*1.6+1+R()*6,n[1]*di*vv+lz*u*(1.5+R()*3)),e:V(R()-.5,R()-.5,R()-.5).normalize(),r:R()*6,w:(R()-.5)*22,s:gr?V(.35+R()*.4,.26+R()*.3,.16+R()*.1):V(.22,.08,.11).multiplyScalar(1.2+R()*.5),c:co.map(v=>v*(.6+R()*.5)),vi:4.5+R()*3};ip=(ip+1)%NT}
 for(let i=0;i<(manso?14:30);i++){const an=R()*6.283,rr=Math.sqrt(R())*r,u=Math.cos(an)*rr,w=Math.sin(an)*rr,di=en>0?(i%5<3?1:-1):1,v0=en>0?2+R()*7:5+R()*14;fumo(x+lx*u+n[0]*di*.6,Math.max(.4,y+w),z+lz*u+n[1]*di*.6,n[0]*di*v0+lx*u*1.6,w*.9+R()*1.5,n[1]*di*v0+lz*u*1.6,.6+R()*.9,1.5+R()*1.6,0,.55,2.0)}
 for(let i=0;i<14;i++){const u=(R()*2-1)*r,w=(R()*2-1)*r,di=en>0&&i%2?-1:1;pedra(x+lx*u,y+w,z+lz*u,n[0]*di*(3+R()*12)+lx*u*2,w+R()*5,n[1]*di*(3+R()*12)+lz*u*2,.03+R()*.09,2.2,0)}
 quebraPerto(a.set(x+n[0]*.5,y,z+n[1]*.5),5,5,b.set(n[0]*en*16,0,n[1]*en*16));semMarca(x,y,z,r*1.25+.7);espalhaMobilia(window.TIPO_||tipoDe(p,piso(p,y)),x,y,z,n,r,en,vel,manso);if(y<16)assusta(x,z,1);
 const t=performance.now();if(t-ult>90){ult=t;a.set(x,y,z);som.em(a.clone(),()=>{som.explode((manso?.4:.65)+.3*f);som.pouso(.8)},26)}CAM.treme+=(manso?.03:.07)*f;if(en>0&&!manso)tr.lento(.22);passaMat()}
// ---- o andar por dentro: tábua, tijolo, colunas, estantes, mesas e lustres
// piso do andar em que ele entra
const piso=(p,y)=>{const y0=p.y0||0,l=y-1.2-y0;return y0?y0+.05+Math.max(0,Math.floor(l/AND))*AND:l<TER?.2:TER+Math.floor((l-TER)/AND)*AND};
function sala(p,ox,oz,y,px,pz,t,i){const y0=piso(p,y),y1=Math.min(p.h-.15,Math.max(y0+4.4,y0<1?TER+AND-.2:y0+2*AND-.2)),m=new Malha(),e=.16,x0=p.x0+e,x1=p.x1-e,z0=p.z0+e,z1=p.z1-e,W=x1-x0,D=z1-z0,sd=p.s||1,ti=l=>[l,l,0,sd%97],tp=FU.tipo=window.TIPO_||tipoDe(p,y0),C=CASCA[tp],fe=[.34,.35,.38];
 m.topo(x0,z0,x1,z1,y0,ti(C.ch),C.cc,2.6);m.quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,-1,0],[0,0,W/3,0,W/3,D/3,0,D/3],ti(15),[.9,.88,.86]);const h=(y1-y0)/3;
 m.quad([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[1,0,0],[0,0,D/3,0,D/3,h,0,h],ti(C.pa),C.pc);m.quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[-1,0,0],[0,0,D/3,0,D/3,h,0,h],ti(C.pa),C.pc);m.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,1],[0,0,W/3,0,W/3,h,0,h],ti(C.pa),C.pc);m.quad([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[0,0,-1],[0,0,W/3,0,W/3,h,0,h],ti(C.pa),C.pc);
 // nada no caminho dele
 const fora=(x,z,r)=>{const X=x+ox-px,Z=z+oz-pz,f=X*t.x+Z*t.z;return Math.hypot(X-t.x*f,Z-t.z*f)>r},lus=[];
 for(let x=x0+2.5;x<x1-1;x+=5)for(let z=z0+2.5;z<z1-1;z+=5){lus.push([x,z]);m.caixa(x-.02,x+.02,y1-.7,y1,z-.02,z+.02,14,fe);m.quad([x-.34,y1-.72,z-.34],[x+.34,y1-.72,z-.34],[x+.34,y1-.72,z+.34],[x-.34,y1-.72,z+.34],[0,-1,0],[0,0,1,0,1,1,0,1],[-3,-3,0,0],[2.1,1.35,.72]);m.topo(x-.36,z-.36,x+.36,z+.36,y1-.70,ti(14),fe)}
 for(let x=x0+5;x<x1-2;x+=5)for(let z=z0+5;z<z1-2;z+=5)if(fora(x,z,2.2)){m.cil(x,y0,y1-.3,z,.13,14,fe,9);m.cil(x,y1-.3,y1,z,.13,14,fe,9,.3)}
 for(let x=x0+5;x<x1-2;x+=5)m.caixa(x-.1,x+.1,y1-.3,y1,z0,z1,14,fe,1);
 mobilia(m,tp,x0,x1,z0,z1,y0,fora);
 const g=m.geo(),P=g.attributes.position,L=new Float32Array(P.count*4);for(let k=0;k<P.count;k++){L[k*4]=P.getX(k)-x0;L[k*4+1]=P.getZ(k)-z0;L[k*4+2]=y1-P.getY(k)}g.setAttribute('aLz',new T.BufferAttribute(L,4));
 const o=new T.Mesh(g,matSala);o.receiveShadow=true;o.position.set(ox,0,oz);if(SALA[i]){cena.remove(SALA[i]);SALA[i].geometry.dispose()}SALA[i]=o;o.px=px;o.pz=pz;cena.add(o);return o}
// só quem tem rombo por perto troca de material
const toca=(cx,cz,hx,hz)=>{for(let i=0;i<X.uNB.value;i++){const c=BUR[i];if(Math.abs(c.x-cx)<hx+5&&Math.abs(c.z-cz)<hz+5)return true}return false};
function passaMat(){for(const l of tr.quad){const m=!LUG.n&&toca(l.position.x,l.position.z,PX/4,PZ/4)?matFur:matCid;for(const f of l.levels)f.object.material=m}for(const d of tr.det)d.material=!LUG.n&&toca(d.position.x+d.cx,d.position.z+d.cz,d.hx,d.hz)?matFur:matCid}
let tm=0;export function passoFuro(dt){if(!tr||pre)return;passoFumo(dt,tr.cam,H.p);if(LUG.n){if(X.uNB.value||H.tunel)limpaFuro();tij.visible=false;return}
 if(X.uNB.value&&(tm-=dt)<0){tm=.4;passaMat();for(let i=0;i<3;i++){const o=SALA[i];if(o)o.visible=Math.hypot(o.px-H.p.x,o.pz-H.p.z)<260}}
 // rastro: a poeira que ele carrega ao sair
 if(FU.ras>0){FU.ras-=dt;if(H.v.lengthSq()>60&&R()<dt*46)fumo(H.p.x+(R()-.5)*.7,H.p.y+.6+R(),H.p.z+(R()-.5)*.7,H.v.x*.08,.3,H.v.z*.08,.3+R()*.35,1.2+R()*1.1,0,.2+.16*FU.ras,1.4,1)}
 if(atual){const{p,ox,oz}=atual,x=H.p.x-ox,z=H.p.z-oz;atual.t+=dt;const d=[p.x0-x,x-p.x1,p.z0-z,z-p.z1];let k=0;for(let i=1;i<4;i++)if(d[i]>d[k])k=i;
  if(d[k]>.05&&atual.t>.04){const n=[[-1,0],[1,0],[0,-1],[0,1]][k];rombo(p,k<2?(k?p.x1:p.x0)+ox:H.p.x,Math.max(1.5,H.p.y+.9),k<2?H.p.z:(k===3?p.z1:p.z0)+oz,n,-1,H.sp);atual=null;H.tunel=null;if(H.est==='voo'){H.t=1.2;H.sp=Math.min(80,H.sp+10)}FU.ras=1.8}
  else if(atual.t>3||H.est!=='voo'){atual=null;H.tunel=null}}
 // parou lá dentro: sai para o lado mais perto, para não ficar preso em parede fechada
 for(let i=CRUZ.length-1;i>=0;i--){const c=CRUZ[i],{p,ox,oz}=c,x=H.p.x-ox,z=H.p.z-oz;if(c===atual)continue;if(x<p.x0-1||x>p.x1+1||z<p.z0-1||z>p.z1+1||H.p.y>p.h){CRUZ.splice(i,1);if(!CRUZ.some(d=>d.p===p))H.den.delete(p)}}
 let n=0;const co=new T.Color();for(const o of PE){if(!o||o.vi<=0)continue;o.vi-=dt;o.v.y-=19*dt;o.p.addScaledVector(o.v,dt);if(o.v.y<0){const g=chaoEm(o.p.x,o.p.z,o.p.y+.6).h+o.s.y*.5;if(o.p.y<g){o.p.y=g;if(o.v.y<-1.5){o.v.y*=-.24;o.w*=.5}else{o.v.y=0;o.w*=.3}o.v.x*=.6;o.v.z*=.6}}o.r+=o.w*dt;const k=Math.min(1,o.vi*2)*suav(1,3,o.p.distanceTo(tr.cam.position));tij.setMatrixAt(n,m4.compose(o.p,q.setFromAxisAngle(o.e,o.r),s.copy(o.s).multiplyScalar(Math.max(.001,k))));tij.setColorAt(n++,co.setRGB(...o.c))}
 for(const o of BO)if(o&&o.p.distanceToSquared(tr.cam.position)<16000){tij.setMatrixAt(n,m4.compose(o.p,o.q,o.s));tij.setColorAt(n++,co.setRGB(...o.c))}
 passoMobilia(dt,tr.cam);tij.count=n;tij.visible=n>0;if(n){tij.instanceMatrix.needsUpdate=true;tij.instanceColor.needsUpdate=true}}
