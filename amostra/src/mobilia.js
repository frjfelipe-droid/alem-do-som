// o que tem dentro de cada prédio e o que voa quando ele quebra a parede (pedido do dono): papéis, cadeiras, cadernos, camas, lençóis, tevês, geladeiras, livros
import {T,U,LUG,cl,mix,suav,liga} from './base.js';
import {Malha,OPC} from './cidade.js';
import {chaoEm} from './heroi.js';
const R=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4(),s=V(),a=V();
const BR=[3.3,3.6,4.2],FE=[.34,.35,.38],MA=[.95,.8,.62],PRE=[.05,.05,.06],TEC=[3.4,3.8,4.2];
const cx=(m,x,y,z,x0,x1,y0,y1,z0,z1,l,c)=>m.caixa(x+x0,x+x1,y+y0,y+y1,z+z0,z+z1,l,c,1);
// cada móvel é desenhado com a base em (x,y,z) e a frente para +z ou -z (f)
const M={
 cadeira(m,x,y,z,f=1,c=[.5,.9,1.9]){cx(m,x,y,z,-.24,.24,.42,.49,-.23,.23,18,c);cx(m,x,y,z,-.22,.22,.58,1.02,f>0?-.25:.20,f>0?-.20:.25,18,c);cx(m,x,y,z,-.03,.03,.10,.42,-.03,.03,14,FE);cx(m,x,y,z,-.27,.27,.05,.10,-.03,.03,14,FE);cx(m,x,y,z,-.03,.03,.05,.10,-.27,.27,14,FE);cx(m,x,y,z,-.03,.03,.45,.62,f>0?-.26:.22,f>0?-.22:.26,14,FE);for(const i of[-1,1])cx(m,x,y,z,i*.27-.02,i*.27+.02,.62,.66,-.16,.14,14,FE)},
 mesa(m,x,y,z,f=1){cx(m,x,y,z,-.8,.8,.70,.745,-.4,.4,22,MA);for(const[A,B]of[[-.76,-.36],[.72,-.36],[-.76,.32],[.72,.32]])cx(m,x,y,z,A,A+.04,0,.7,B,B+.04,14,FE);cx(m,x,y,z,.40,.74,.12,.62,-.3,.3,17,[1.2,1.25,1.4]);monitor(m,x-.1,y+.745,z-.14*f,f);cx(m,x,y,z,-.62,-.40,.745,.785,.02,.30,17,BR);cx(m,x,y,z,.42,.62,.745,.80,-.2,.08,18,[2.6,.5,.4]);cx(m,x,y,z,-.32,.14,.745,.76,f*.16-.07,f*.16+.07,14,PRE)},
 cama(m,x,y,z,f=1,c=[1.1,.35,.35]){cx(m,x,y,z,-.95,.95,.0,.30,-1.05,1.05,22,MA);cx(m,x,y,z,-.92,.92,.30,.55,-1.02,1.02,18,[6,5.8,5.4]);const p=f>0?-1:1;cx(m,x,y,z,-.95,.95,.54,.60,Math.min(-p*1.03,p*.35),Math.max(-p*1.03,p*.35),18,c);cx(m,x,y,z,-.97,.97,.0,1.15,p>0?1.05:-1.13,p>0?1.13:-1.05,22,MA);for(const i of[-.46,.46])cx(m,x+i,y,z+p*.72,-.34,.34,.55,.69,-.21,.21,18,[7,6.9,6.6])},
 criado(m,x,y,z){cx(m,x,y,z,-.24,.24,0,.52,-.2,.2,22,MA);cx(m,x,y,z,-.03,.03,.52,.78,-.03,.03,14,FE);m.cil(x,y+.76,y+1.02,z,.16,-3,[1.5,.95,.5],10,.11)},
 tv(m,x,y,z,f=1){cx(m,x,y,z,-.62,.62,.0,.72,-.03,.03,14,PRE);const w=f*.034,A=[x-.59*f,y+.03,z+w],B=[x+.59*f,y+.03,z+w];m.quad(A,B,[B[0],y+.69,z+w],[A[0],y+.69,z+w],[0,0,f],[0,0,1,0,1,1,0,1],[-3,-3,0,0],[.12,.28,.55])},
 rack(m,x,y,z,f=1){cx(m,x,y,z,-.9,.9,0,.45,-.2,.2,22,MA);M.tv(m,x,y+.5,z,f)},
 geladeira(m,x,y,z,f=1){cx(m,x,y,z,-.36,.36,.04,1.78,-.34,.34,17,TEC);const w=f*.345;for(const[A,B]of[[.08,1.12],[1.16,1.74]]){cx(m,x,y,z,-.35,.35,A,B,Math.min(w,w+f*.03),Math.max(w,w+f*.03),17,BR);cx(m,x,y,z,-.30,-.26,A+.1,Math.min(B-.05,A+.55),Math.min(w+f*.03,w+f*.07),Math.max(w+f*.03,w+f*.07),14,[1.4,1.4,1.5])}},
 sofa(m,x,y,z,f=1,c=[.7,1.3,1.1]){cx(m,x,y,z,-1,1,.08,.44,-.42,.42,18,c);cx(m,x,y,z,-1,1,.44,.88,f>0?-.42:.22,f>0?-.22:.42,18,c);for(const i of[-1,1])cx(m,x,y,z,i*.93-.1,i*.93+.1,.08,.64,-.42,.42,18,c);for(const i of[-.45,.45])cx(m,x+i,y,z,-.42,.42,.44,.52,f>0?-.2:-.4,f>0?.4:.2,18,c.map(v=>v*1.25))},
 estante(m,x,y,z,livros=1){for(let j=0;j<4;j++){cx(m,x,y,z,-1,1,.08+j*.5,.12+j*.5,-.18,.18,22,MA);if(j<4)for(let c=-.95;c<.9;){const w=livros?.03+R()*.045:.12+R()*.22,h=livros?.24+R()*.12:.16+R()*.22;if(R()<.88)cx(m,x,y,z,c,c+w,.12+j*.5,.12+j*.5+h,-.14,.10,18,[.5+R()*4,.4+R()*2.4,.4+R()*2.6]);c+=w+(livros?.006:.04)}}for(const c of[-1.03,1])cx(m,x,y,z,c,c+.03,0,2.05,-.18,.18,22,MA)},
 balcao(m,x,y,z){cx(m,x,y,z,-1.3,1.3,0,.95,-.3,.3,22,MA);cx(m,x,y,z,-1.35,1.35,.95,1.0,-.35,.35,17,[1.6,1.7,1.9]);cx(m,x,y,z,.3,.72,1,1.22,-.18,.16,14,PRE)},
 caixa(m,x,y,z){const w=.24+R()*.2,d=.2+R()*.2,g=.3+R()*.3;cx(m,x,y,z,-w,w,0,g,-d,d,24,[.9,.72,.52])}};
const monitor=(m,x,y,z,f)=>{cx(m,x,y,z,-.10,.10,0,.02,-.07,.07,14,PRE);cx(m,x,y,z,-.02,.02,.02,.14,-.02,.02,14,PRE);cx(m,x,y,z,-.28,.28,.12,.46,-.015,.015,14,PRE);const w=f*.018,A=x-.26*f,B=x+.26*f;m.quad([A,y+.14,z+w],[B,y+.14,z+w],[B,y+.44,z+w],[A,y+.44,z+w],[0,0,f],[0,0,1,0,1,1,0,1],[-3,-3,0,0],[.16,.30,.42])};
// que tipo de lugar é: escritório nos prédios de concreto e vidro; hotel ou apartamento nos de tijolo e reboco; embaixo, mercado
export const tipoDe=(p,y0)=>y0<1?'mercado':p.e>=2?'escritorio':(p.s||0)%2?'hotel':'casa';
export const CASCA={escritorio:{ch:18,cc:[1.1,1.25,1.5],pa:7,pc:[1.6,3.3,5]},hotel:{ch:18,cc:[2.2,.55,.5],pa:7,pc:[1.5,2.6,3.0]},casa:{ch:22,cc:[1,.92,.82],pa:6,pc:[.9,.8,.72]},mercado:{ch:23,cc:[1,1,1],pa:7,pc:[1.7,3.4,4.6]}};
// arruma o andar; ok(x,z,r) diz se o ponto está fora do caminho dele
export function mobilia(m,tipo,x0,x1,z0,z1,y,ok){const cor=[[.5,.9,1.9],[.35,.35,.4],[1.9,.6,.45]][Math.floor(R()*3)];const px=tipo==='hotel'?4.4:tipo==='mercado'?3.4:3,pz=tipo==='hotel'?4:tipo==='casa'?3.6:2.8;let k=0;for(let x=x0+1.7;x<x1-1.4;x+=px)for(let z=z0+1.5;z<z1-1.3;z+=pz){k++;if(!ok(x,z,2.5))continue;const f=k%2?1:-1;
  if(tipo==='escritorio'){if(k%7===0)M.estante(m,x,y,z);else{M.mesa(m,x,y,z,f);M.cadeira(m,x-.1,y,z+f*.75,-f,cor)}}
  else if(tipo==='hotel'){M.cama(m,x,y,z,1,cor);M.criado(m,x+1.3,y,z-.85);if(z+1.9<z1&&ok(x,z+1.8,1.6))M.rack(m,x,y,z+1.8,-1)}
  else if(tipo==='casa'){const t=k%5;if(t===0){M.geladeira(m,x-.9,y,z,f);M.balcao(m,x+.9,y,z)}else if(t===1){M.sofa(m,x,y,z-.6,1);M.rack(m,x,y,z+1.1,-1)}else if(t===2)M.estante(m,x,y,z);else if(t===3){M.cama(m,x,y,z);M.criado(m,x+1.25,y,z-.8)}else{M.mesa(m,x,y,z);M.cadeira(m,x,y,z+.7,-1,cor)}}
  else{if(k%6===0)M.balcao(m,x,y,z);else if(k%6===3){M.geladeira(m,x-.4,y,z,f);M.geladeira(m,x+.36,y,z,f)}else M.estante(m,x,y,z,0)}
  if(R()<.18&&ok(x+1.4,z+.9,2))M.caixa(m,x+1.4,y,z+.9)}}
// ---- as mesmas peças soltas, voando
const G={},K={cadeira:9,cama:3,tv:4,geladeira:3,travesseiro:9,livro:46,caixa:8,papel:120,lencol:6},LEVE={papel:1,lencol:1};
// o que sai de cada lugar, por rombo
const SAI={escritorio:{papel:52,cadeira:3,livro:12,tv:1},hotel:{cama:1,tv:1,lencol:2,travesseiro:4,cadeira:1,papel:4},casa:{geladeira:1,livro:14,tv:1,lencol:1,travesseiro:2,cadeira:1,papel:8},mercado:{caixa:4,geladeira:1,livro:6,papel:12}};
let cena;const L=[],mats=[];
export function preparaMobilia(ce,leve){cena=ce;
 const mo=liga(new T.MeshStandardMaterial({color:0xffffff,roughness:.7}),{...OPC,k:'mobi',v:OPC.v+'vNw=normalize(mat3(instanceMatrix)*normal);',cor:OPC.cor.replace('so&&vWP.y>3.','false')});
 const pf={k:'papel',vp:'attribute float aF;varying vec2 vP;varying float vF;uniform float uT;',fp:'varying vec2 vP;varying float vF;',cor:'{vec2 e=vP;float l=step(.62,fract(e.y*13.))*step(.10,e.x)*step(e.x,.55+.35*hs(vec3(floor(e.y*13.),vF,2.)))*step(.08,e.y)*step(e.y,.9);diffuseColor.rgb=mix(vec3(.80,.78,.72),vec3(.16,.17,.24),l*.75);if(vF>.8)diffuseColor.rgb*=vec3(1.,.86,.50);}',rug:'float roughnessFactor=.9;'};
 const mp=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{...pf,v:'vP=uv;vF=aF;'}),
 ml=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{k:'lencol',vp:'uniform float uT;varying vec2 vP;varying float vF;',fp:'varying vec2 vP;varying float vF;',v:'vP=uv;vF=fract(instanceMatrix[3].w);',cor:'{float d=rn(vP*vec2(5.,3.)+uT*1.3)*.6+rn(vP*vec2(11.,7.)-uT)*.4;diffuseColor.rgb=vec3(.74,.71,.65)*(.55+.6*d);float b=min(min(vP.x,1.-vP.x),min(vP.y,1.-vP.y));diffuseColor.rgb*=mix(.8,1.,step(.03,b));}',rug:'float roughnessFactor=.95;'});
 {const b=ml.onBeforeCompile;ml.onBeforeCompile=(sh,r)=>{b(sh,r);sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float t=uT*5.+instanceMatrix[0].x*3.;transformed.y+=sin(position.x*3.1+t)*.16+sin(position.z*2.3-t*1.3)*.20+sin((position.x+position.z)*5.+t*1.7)*.05;transformed.x*=.86+.10*sin(position.z*2.+t);}')}}
 const de=f=>{const m=new Malha();f(m);return m.geo()};const geos={cadeira:de(m=>M.cadeira(m,0,-.5,0)),cama:de(m=>M.cama(m,0,-.4,0)),tv:de(m=>M.tv(m,0,-.36,0)),geladeira:de(m=>M.geladeira(m,0,-.9,0)),travesseiro:de(m=>cx(m,0,0,0,-.33,.33,-.07,.07,-.2,.2,18,[7,6.9,6.6])),livro:de(m=>{cx(m,0,0,0,-.09,.09,-.022,.022,-.125,.125,18,[2.6,.6,.5]);cx(m,0,0,0,-.08,.095,-.016,.016,-.118,.118,17,BR)}),caixa:de(m=>cx(m,0,0,0,-.26,.26,-.2,.2,-.2,.2,24,[.9,.72,.52])),papel:new T.PlaneGeometry(.23,.31).rotateX(-Math.PI/2),lencol:new T.PlaneGeometry(1.9,2.2,9,10).rotateX(-Math.PI/2)};
 for(const k in K){const n=K[k]=leve?Math.ceil(K[k]*.5):K[k],o=new T.InstancedMesh(geos[k],k==='papel'?mp:k==='lencol'?ml:mo,n);if(k==='papel')o.geometry.setAttribute('aF',new T.InstancedBufferAttribute(new Float32Array(n).map(()=>R()),1));if(k==='livro')for(let i=0;i<n;i++)o.setColorAt(i,new T.Color().setHSL(R(),.45,.45+R()*.3));o.castShadow=k!=='papel';o.receiveShadow=true;o.frustumCulled=false;o.count=1;o.setMatrixAt(0,m4.makeTranslation(0,-500,0));cena.add(o);G[k]={o,i:0,P:Array(n).fill(null)};L.push(o)}}
export function prontaMobilia(){for(const o of L){o.count=0;o.visible=false}}
export function limpaMobilia(){for(const k in G)G[k].P.fill(null)}
// espalha as coisas do lugar pelo rombo: di 1 para fora, -1 para dentro
export function espalhaMobilia(tipo,x,y,z,n,r,en,vel,manso){const S=SAI[tipo];for(const k in S){const g=G[k],t=S[k]*(manso?.5:1);for(let j=0;j<t;j++){if(t<1&&R()>t)break;const le=LEVE[k],gr=k==='cama'||k==='geladeira',fo=en>0?R()<(gr?.75:.55):1,di=fo?1:-1,lx=n[0]?0:1,lz=n[0]?1:0,u=(R()*2-1)*r*.7,w=(R()*2-1)*r*.6,vv=(gr?5+R()*4:le?5+R()*12:5+R()*10)*(en>0?.75:1+vel/70);
   g.P[g.i]={p:V(x+lx*u+n[0]*di*(.6+R()),Math.max(.6,y+w),z+lz*u+n[1]*di*(.6+R())),v:V(n[0]*di*vv+lx*u*(1.5+R()*2.5),2+R()*(gr?3:6),n[1]*di*vv+lz*u*(1.5+R()*2.5)),e:V(R()-.5,R()-.5,R()-.5).normalize(),r:R()*6,w:(R()-.5)*(gr?5:le?7:14),vi:le?8+R()*6:6+R()*3,le,h:gr?.45:k==='cadeira'?.3:k==='tv'?.3:k==='caixa'?.2:.05,f:R()*9};g.i=(g.i+1)%g.P.length}}}
export function passoMobilia(dt,cam){for(const k in G){const g=G[k];let n=0;for(const o of g.P){if(!o||o.vi<=0)continue;o.vi-=dt;if(!o.no){
    if(o.le){// papel e lençol planam, balançando
     const l=k==='papel',e=Math.exp(-(l?1.9:1.5)*dt);o.v.x*=e;o.v.z*=e;o.v.y=mix(o.v.y,l?-1.5:-2.1,1-Math.exp(-2.2*dt));o.f+=dt*(l?3.4:1.8);o.p.x+=Math.sin(o.f)*dt*(l?1.5:.7);o.p.z+=Math.cos(o.f*.8)*dt*(l?1.3:.6)}else o.v.y-=18*dt;
    o.p.addScaledVector(o.v,dt);o.r+=o.w*dt;if(o.v.y<0){const c=chaoEm(o.p.x,o.p.z,o.p.y+.7).h+o.h;if(o.p.y<c){o.p.y=c;if(o.le||o.v.y>-2.5){o.no=1;o.rf=o.r}else{o.v.y*=-.22;o.v.x*=.55;o.v.z*=.55;o.w*=.4}}}}
   const kk=Math.max(.001,Math.min(1,o.vi*1.5)*suav(.9,2.6,o.p.distanceTo(cam.position)));
   if(o.le){// deitado no chão no fim; no ar, tomba para os lados
    o.de=mix(o.de||0,o.no?1:0,1-Math.exp(-9*dt));q.setFromAxisAngle(o.e,o.r);q2.setFromAxisAngle(a.set(0,1,0),o.f);q.slerp(q2,k==='lencol'?Math.max(.6,o.de):o.de)}else q.setFromAxisAngle(o.e,o.r);
   if(k==='lencol'&&o.no)s.set(kk,kk*.25,kk);else s.setScalar(kk);g.o.setMatrixAt(n++,m4.compose(o.p,q,s))}
  g.o.count=n;g.o.visible=n>0&&!LUG.n;if(n)g.o.instanceMatrix.needsUpdate=true}}
