// personagens: malha com 23 ossos, mistura de movimentos gravados
import {botas,gola,mechas,matMecha,maos} from './veste.js';
import {nasceCorpo,molejo} from './molejo.js';
import {T,U,cl,mix,suav,liga,pacote,GLF} from './base.js';
export const PAI=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,15,0,17,18,19,4,4],NB=21;
export const MOV={};const q0=new T.Quaternion(),q1=new T.Quaternion(),v0=new T.Vector3();
export async function movimentos(u){const{h,b}=await pacote(u);for(const k in h.c){const c=h.c[k],q=new Int16Array(b,c.q,c.n*NB*4),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;const m=MOV[k]={n:c.n,l:c.l,v:c.v,q:f,p:new Float32Array(b,c.p,c.n*3),d:c.n*h.dt,f0:0};
  if(c.v){// fase: quadro em que a coxa esquerda está mais à frente
   let best=9;for(let t=0;t<c.n;t++){q0.fromArray(f,t*NB*4).multiply(q1.fromArray(f,(t*NB+13)*4));v0.set(0,-1,0).applyQuaternion(q0);if(-v0.z<best){best=-v0.z;m.f0=t/c.n}}}}}
const cache={};
async function tex(b,[o,n],srgb){const im=await createImageBitmap(new Blob([new Uint8Array(b,o,n)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
const TRAJE=j=>({k:'traje',u:{jO:{value:v(j[6])},jC:{value:v(j[7])},jP:{value:v(j[8])}},vp:'attribute float aO;varying float vAO;varying vec3 vR,vRN;',v:'vAO=aO;vR=position;vRN=normal;',fp:`uniform highp sampler2DArray uCor,uNor,uOrm;uniform vec3 jO,jC,jP,uTg0;uniform vec4 uTr0,uTr;uniform float uTy;varying float vAO;varying vec3 vR,vRN;
 vec4 tri(vec3 p,float l){vec3 w=pow(abs(vRN),vec3(4.));w/=w.x+w.y+w.z;return vec4(texture(uCor,vec3(p.zy,l)).rgb*w.x+texture(uCor,vec3(p.xz,l)).rgb*w.y+texture(uCor,vec3(p.xy,l)).rgb*w.z,(texture(uOrm,vec3(p.zy,l)).g*w.x+texture(uOrm,vec3(p.xz,l)).g*w.y+texture(uOrm,vec3(p.xy,l)).g*w.z));}
 float gA,gL,gMt;vec3 gC;float ln(float d,float w){float f=fwidth(d);return 1.-smoothstep(w,w+max(f,.0015),abs(d));}`,
 cor:`{vec3 p=vR,n=normalize(vRN+vec3(0.,1e-4,0.));float ax=abs(p.x),fr=smoothstep(-.15,.15,n.z),lat=smoothstep(.55,.8,abs(n.x));vec3 a=vec3(ax,p.yz);float br=step(jO.x+.012,ax)*step(.86,p.y);vec3 e1=normalize(jC-jO),e2=normalize(jP-jC);float t1=dot(a-jO,e1)/length(jC-jO),t2=dot(a-jC,e2)/length(jP-jC);float tr=1.-br,co=step(p.y,.955)*tr;
  // placas (distância com sinal: negativo é dentro) e sulcos entre elas
  float pl=9.,su=9.,cl_=step(.955,p.y)*tr;
  float ombro=length(a-jO-vec3(.022,.004,0.))-.088;
  float peito=max(max(1.250-.030*ax/.15-p.y,p.y-1.425-.05*ax),max(ax-.158,.020-ax));
  float gomo=9.;for(int i=0;i<3;i++){float yy=1.205-float(i)*.066;vec2 q=abs(vec2(ax-.052,p.y-yy+.10*ax*ax*4.))-vec2(.030-float(i)*.003,.0225);gomo=min(gomo,length(max(q+.010,0.))-.010);}
  float cost=max(max(abs(p.y-1.10-.55*(ax-.10))-.105,.098-ax),ax-.30);su=min(su,mix(9.,abs(fract((p.y-.60*ax)/.042)-.5)*.042,step(cost,-.004)*cl_*fr));
  float dors=max(max(1.16-p.y+.35*ax,p.y-1.43),max(ax-.165,.024-ax));
  float tq=mix(dors,min(peito,min(gomo,cost)),step(0.,n.z+.05));pl=mix(pl,tq,cl_);
  float cin=abs(p.y-.985)-.024;float fiv=max(abs(p.x)-.036,abs(p.y-.985)-.030)+.004;
  float cox=max(max(abs(p.y-.735-.10*(a.z))-.120,-(ax-.115)),-.010-n.x*sign(p.x)*.1);cox=max(abs(p.y-.735+.12*a.z)-.115,.35-n.x*sign(p.x));
  float joe=length((vec2(a.x-.148,p.y-.512))*vec2(1.,.80))-.050;joe=max(joe,-n.z*.05);
  float can=max(max(p.y-.435+.0*ax,.185-p.y),.10-n.z);float pant=max(max(p.y-.40,.21-p.y),n.z+.25);
  pl=mix(pl,min(min(cox*.5,joe),min(can*.5,pant*.5)),co*step(.16,p.y));
  float ant=max(max(.14-t2,t2-.84)*.20,-.35-n.y*1.);ant=max(max(.14-t2,t2-.84)*.20,-9.);pl=mix(pl,ant,br);pl=min(pl,ombro);
  float bota=step(p.y,.168)*tr,luva=br*step(.90,t2),cinto=step(cin,0.)*tr;
  su=min(su,br*step(.14,t2)*step(t2,.84)>.5?abs(fract(t2*3.4)-.5)*.070+step(.0,-n.y)*9.:9.);su=min(su,bota>.5?min(abs(p.y-.105+.25*max(0.,.05-p.z)),abs(p.y-.024)):9.);
  float in_=max(max(smoothstep(.0012,-.0012,pl),bota),max(luva,cinto));float bi=smoothstep(.0,-.0055,pl);// chanfro da borda
  vec4 m=tri(p*9.,18.),c=tri(p*5.5,19.);float gm=dot(m.rgb,vec3(.33)),gc=dot(c.rgb,vec3(.33));
  // malha em colmeia
  vec2 hp=(abs(n.z)>.62?p.xy:p.zy)*vec2(1.,1.)*230.;vec2 s_=vec2(1.,1.7320508),h1=mod(hp,s_)-s_*.5,h2=mod(hp-s_*.5,s_)-s_*.5,hh=dot(h1,h1)<dot(h2,h2)?h1:h2;hh=abs(hh);float hx=.5-max(hh.x,dot(hh,s_*.5)),hl=smoothstep(1.1,.35,fwidth(hp.x)+fwidth(hp.y)),he_=smoothstep(.02,.12,hx);
  vec3 km=vec3(.020,.031,.056)*(.55+.45*gm/.10)*mix(1.,mix(.45,1.15,he_),hl),kc=mix(vec3(.036,.046,.066),vec3(.026,.034,.050),step(.5,bota+luva))*(.45+.55*gc/.16);
  float tv=smoothstep(uTy+.02,uTy-.02,p.y);vec4 tr_=mix(uTr0,uTr,tv);vec3 tgl=mix(uTg0,uTg,tv);km=mix(km,tr_.rgb*(.55+.45*gm/.10)*mix(1.,mix(.45,1.15,he_),hl),tr_.a);kc=mix(kc,(kc*.42+tr_.rgb*.62)*(.45+.55*gc/.16),tr_.a);
  float g_=1.-smoothstep(.0008,.0030,su),jun=smoothstep(.0045,.0,abs(pl-.0015))*(1.-bota);
  gC=mix(km,kc,in_);gC*=1.-.80*max(g_*in_,jun*.9);gC*=mix(1.,1.18,bi*in_);gA=mix(.62,mix(.30,.40,gc*3.),in_);gA=mix(gA,.75,max(g_,jun));
  float sola=step(p.y,.024)*bota;gC=mix(gC,vec3(.012)*(.6+.8*step(.5,fract(p.z*60.))),sola);gA=mix(gA,.85,sola);
  float met=smoothstep(.0,-.003,fiv)*tr*step(0.,n.z);gC=mix(gC,vec3(.20,.21,.23),met);gA=mix(gA,.25,met);
  // energia: menos linhas, mais finas, dentro dos sulcos
  float L=0.;L=max(L,ln(ax-(.0125+max(0.,p.y-1.262)*.60),.0021)*step(0.,p.z-.012)*step(1.245,p.y)*step(p.y,1.418)*tr);
  L=max(L,ln(ax,.0026)*step(p.z,-.0)*step(1.05,p.y)*step(p.y,1.43));L=max(L,ln(p.z+.004,.0021)*step(.11,ax)*step(p.y,.90)*step(.62,p.y)*tr*step(0.,n.x*sign(p.x)));L=max(L,ln(p.z+.004,.0021)*step(p.y,.42)*step(.18,p.y)*tr*step(.3,n.x*sign(p.x)));
  L=max(L,ln(p.z-mix(jO.z,jC.z,t1),.0021)*step(.42,t1)*step(t1,1.)*step(0.,n.y)*br);float ra=length(vec2(p.x,p.y-1.318));float em=(ln(ra-.0265,.0024)+step(ra,.0105))*step(.05,p.z);float ani=smoothstep(.034,.031,ra)*step(.05,p.z);gC=mix(gC,vec3(.014),ani);L=mix(L,em,ani);L=max(L,ln(p.y-.172,.0019)*tr);L=max(L,br*ln((t2-.875)*.2,.0019));
  gL=clamp(L,0.,1.);xAO=mix(.35,1.,vAO)*(1.-.55*max(g_*in_,jun));diffuseColor.rgb=gC*mix(1.,.1,gL);xE+=mix(tgl,vec3(1.5,.78,.20),uOur)*uViv*gL*(1.5+.4*sin(uT*2.2-p.y*6.)+uPul*4.5);float h=mix(gm*1.6*.0011+he_*hl*.00045,gc*.0005+bi*.0022,in_)-g_*in_*.0016-jun*.0010;xN=vec3(h,0.,0.);gMt=met;}`,met:'float metalnessFactor=gMt;',
 rug:'float roughnessFactor=gA;',nor:`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(xN.x)*r1+dFdy(xN.x)*r2);normal=normalize(abs(d)*normal-g*1.0);}`,
 fim:'outgoingLight+=vec3(.05,.12,.18)*pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.)*(.25+.75*max(normal.y,0.));'});
// o mesmo traje fundido em bronze (estátua): placas e sulcos viram relevo
export const trajeBronze=(j,bron)=>{const t=TRAJE(j);return liga(new T.MeshStandardMaterial(),{...t,k:'trajeB',cor:t.cor+`{${bron.replace(/vQN/g,'vRN').replace(/vQ/g,'vR')}float q=dot(gC,vec3(.33));vec4 s=tri(vR*7.,17.);float h=dot(s.rgb,vec3(.33)),pa=smoothstep(.50,.10,vAO+(h-.5)*.6)+(1.-smoothstep(.006,.020,q))*.6;br=mix(br*(.55+.45*h+min(q*13.,.8)),vec3(.09,.21,.17),clamp(pa,0.,1.)*.6);diffuseColor.rgb=mix(br,vec3(.86,.62,.32),gL*.75);xE=vec3(0.);xN.x*=2.2;gA=mix(.34,.60,clamp(pa+h*.2,0.,1.));gMt=.88;}`})};
// tênis e calça vêm na mesma malha: acha os pedaços que tocam o chão e afina o cano, para a meia não furar a calça
function cano(p,I,J){const n=p.length/3,pai=new Int32Array(n).map((_,i)=>i),ach=i=>{while(pai[i]!==i)i=pai[i]=pai[pai[i]];return i},M=new Map();for(let i=0;i<n;i++){const k=[0,1,2].map(e=>Math.round(p[i*3+e]*4000)).join();if(M.has(k))pai[ach(i)]=ach(M.get(k));else M.set(k,i)}for(let i=0;i<I.length;i+=3){pai[ach(I[i])]=ach(I[i+1]);pai[ach(I[i+1])]=ach(I[i+2])}const alto=new Set();for(let i=0;i<n;i++){if(p[i*3+1]>.45)alto.add(ach(i))}
 for(let i=0;i<n;i++){const r=ach(i),y=p[i*3+1];if(alto.has(r)||y<.09||y>.45)continue;const j=J[p[i*3]>0?15:19],s=1-.34*suav(.09,.15,y);p[i*3]=j[0]+(p[i*3]-j[0])*s;p[i*3+2]=j[2]+(p[i*3+2]-j[2])*s}}
const v=a=>new T.Vector3(...a);
// relevo fino calculado na hora (altura em metros) e luz de cinema: contorno suave por trás e brilho de frente só nas cenas (uFil)
const OLHO=`{vec3 vv=normalize(vViewPosition),rr=reflect(-vv,normal);float b=clamp(dot(rr,normalize(vec3(-.38,.52,.76))),0.,1.);b*=b;b*=b;b*=b;b*=b;b*=b;b*=b;outgoingLight+=(uChv+uCon*.5+.05)*b*b*.9;}`;
const RELEVO=h=>`{float hh=${h};vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(d)*normal-g);}`;
const LUZF=(c,f)=>`{vec3 vv=normalize(vViewPosition);float nv=clamp(dot(normal,vv),0.,1.),r=1.-nv;float ct=r*r*r*smoothstep(-.35,.6,normal.y*.6+normal.x*uLad*.7);outgoingLight+=(diffuseColor.rgb*.8+.12)*uCon*ct*uFil*1.4;float kf=clamp(dot(normal,normalize(vec3(-uLad*.55,.42,.72))),0.,1.);outgoingLight+=diffuseColor.rgb*${c}*uChv*kf*kf*uFil*${f};}`;
const AO={vp:'attribute float aO;varying float vAO;',v:'vAO=aO;',fp:'varying float vAO;float gT=0.;'};
export const MECHAS=new Set(['fant','davi']);// quem tem o cabelo em mechas
export async function modelo(n){return cache[n]||(cache[n]=(async()=>{const{h,b}=await pacote(`arte/${n}.bin`),Tx={};await Promise.all(Object.keys(h.t).map(async k=>Tx[k]=await tex(b,h.t[k],k!=='roupaN')));const G={},M={};
 for(const k in h.m){const m=h.m[k],q=new Uint16Array(b,m.p,m.nv*3),p=new Float32Array(m.nv*3),g=new T.BufferGeometry();for(let i=0;i<p.length;i++)p[i]=q[i]/65535*m.sp+m.lo[i%3];if(k==='roupa')cano(p,new Uint16Array(b,m.i,m.ni),h.j);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,m.n,m.nv*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,m.u,m.nv*2),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,m.si,m.nv*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,m.sw,m.nv*4),4,true));g.setAttribute('aO',new T.BufferAttribute(new Uint8Array(b,m.a,m.nv),1,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,m.i,m.ni),1));G[k]=g;
  if(m.mo&&m.mo.some(o=>o[0]>0)){g.morphTargetsRelative=true;g.morphAttributes.position=m.mo.map(([c,s,oi,od])=>{const D=new Float32Array(m.nv*3),I=new Uint16Array(b,oi,c),d=new Int8Array(b,od,c*3);for(let i=0;i<c;i++)for(let e=0;e<3;e++)D[I[i]*3+e]=d[i*3+e]/127*s;return new T.BufferAttribute(D,3)})}
  if(!M[m.mat])M[m.mat]=m.mat==='traje'?liga(new T.MeshStandardMaterial(),TRAJE(h.j)):m.mat==='olho'?liga(new T.MeshStandardMaterial({map:Tx.olho,roughness:.08}),{k:'olho',fim:OLHO}):m.mat==='fios'?liga(new T.MeshStandardMaterial({map:Tx.fios,roughness:.55,alphaToCoverage:true,side:T.DoubleSide}),{k:'fios',...AO,cor:'#include <map_fragment>\nif(diffuseColor.a<.16)discard;diffuseColor.a=smoothstep(.12,.72,diffuseColor.a);',luz:'reflectedLight.directSpecular*=.35;reflectedLight.directDiffuse*=mix(.4,1.,vAO);'}):m.mat==='pele'?liga(new T.MeshStandardMaterial({map:Tx.pele,roughness:.5}),{k:'pele',...AO,luz:'xAO=vAO;{vec3 d=reflectedLight.directDiffuse*mix(.45,1.05,vAO),ab=max(diffuseColor.rgb,vec3(.02));float li=dot(d/ab,vec3(.45,.42,.13));d=mix(d,ab*li*vec3(1.05,.985,.90),.62);d/=1.+max(d.r,d.g)*1.15;reflectedLight.directDiffuse=d;}reflectedLight.indirectDiffuse*=mix(.4,1.,vAO);',rug:'float roughnessFactor=.46+.16*rn(vMapUv*820.);',nor:RELEVO('(rn(vMapUv*620.)*.6+rn(vMapUv*1500.)*.4)*.00022'),fim:'outgoingLight+=diffuseColor.rgb*vec3(.10,.03,.02)*min(luzEm(vWP).a,3.)*.3;'+LUZF('vec3(1.,.90,.80)','.55')}):liga(new T.MeshStandardMaterial({map:Tx.roupa,normalMap:Tx.roupaN,normalScale:new T.Vector2(1.1,-1.1),roughness:.86,side:T.DoubleSide}),{k:'roupa',...AO,cor:`#include <map_fragment>
  // tecido: trama fina de perto, manchas leves de uso e dobras
  {vec2 q=vMapUv*vec2(1024.,1280.)*.5;float px=max(fwidth(q.x),fwidth(q.y)),pe=1.-smoothstep(.25,.6,px);float tr=(sin(q.x*3.1416)*.5+.5)*.5+(sin(q.y*3.1416+floor(q.x)*3.1416)*.5+.5)*.5;gT=tr*pe;diffuseColor.rgb*=mix(1.,.80+.36*tr,pe*.8);diffuseColor.rgb*=.86+.24*rn(vMapUv*26.)+.10*rn(vMapUv*90.);}`,nor:RELEVO('gT*.00035+rn(vMapUv*vec2(34.,46.))*.0022'),fim:LUZF('vec3(1.)','.5'),luz:'reflectedLight.directDiffuse*=mix(.4,1.05,vAO);reflectedLight.directDiffuse/=1.+max(reflectedLight.directDiffuse.r,reflectedLight.directDiffuse.g)*1.1;reflectedLight.indirectDiffuse*=mix(.4,1.,vAO);'});m.M=M[m.mat]}
 // quem não tem pálpebra na malha fecha o olho com a cor da própria pele, lida ao lado do olho
 let pel=null;if(!(h.m.cabeca.mo?.[0]?.[0]>0)){const P=G.cabeca.attributes.position,uv=G.cabeca.attributes.uv,e=h.j[21];let bi=0,bd=9;for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-e[0],P.getY(i)-e[1]-.02,P.getZ(i)-e[2]-.01);if(d<bd){bd=d;bi=i}}const im=Tx.pele.image,c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(im,Math.min(im.width-4,uv.getX(bi)*im.width)|0,Math.min(im.height-4,uv.getY(bi)*im.height)|0,4,4,0,0,1,1);const d=x.getImageData(0,0,1,1).data;pel=new T.Color().setRGB(d[0]/255,d[1]/255,d[2]/255,T.SRGBColorSpace)}
 if(n==='fant'){botas(G.corpo);maos(G.corpo,h.j,1);G.gola=gola();h.m.gola={M:M.traje}}else if(G.corpo)maos(G.corpo,h.j);if(MECHAS.has(n)){G.mecha=mechas(G.fios,Tx.fios.image);h.m.mecha={M:matMecha()}}
 return{h,G,M,Tx,pel}})())}
export async function boneco(nome){const{h,G,Tx,pel}=await modelo(nome),J=h.j.map(v),B=J.map(()=>new T.Bone());PAI.forEach((p,i)=>{B[i].position.copy(J[i]);if(p>=0){B[i].position.sub(J[p]);B[p].add(B[i])}});
 const raiz=new T.Group(),giro=new T.Group(),corpo=new T.Group();raiz.add(giro);giro.add(corpo);corpo.add(B[0]);giro.position.y=.95;corpo.position.y=-.95;raiz.updateMatrixWorld(true);const FX=[],PU=[],pis={value:0};const sk=new T.Skeleton(B);for(const k in G){const m=new T.SkinnedMesh(G[k],k==='olho'&&pel?liga(new T.MeshStandardMaterial({map:Tx.olho,roughness:.08}),{k:'olhoP',u:{uPis:pis,uPel:{value:pel}},vp:'varying float vOl;varying vec3 vR;',v:'vOl=step(20.5,skinIndex.x);vR=position;',fp:'varying float vOl;uniform float uPis;uniform vec3 uPel;',cor:'#include <map_fragment>\nif(vOl>.5&&uPis>.5)diffuseColor.rgb=uPel*.82;',rug:'float roughnessFactor=vOl>.5&&uPis>.5?.6:.08;',fim:'if(!(vOl>.5&&uPis>.5))'+OLHO}):h.m[k].M);if(m.morphTargetInfluences)k==='corpo'?PU.push(m):FX.push(m);m.name=k;m.bind(sk,new T.Matrix4());m.castShadow=k!=='olho'&&k!=='fios'&&k!=='mecha';m.receiveShadow=true;m.frustumCulled=false;corpo.add(m)}
 const emo=[0,0,0,0,0,0,0];const o={mao:0,punho:0,nome,raiz,giro,corpo,B,J,w:{},t:{},fase:Math.random(),ac:new Float32Array(NB*4),alvo:null,ox:0,oy:0,incl:0,tor:0,resp:Math.random()*9,
  // ---- rosto: piscar, olhar e expressão. R={fecha,boca,sorri,triste,sobe,brava,medo}
  R:{},pi:1+Math.random()*3,pt:9,sx:0,sy:0,st:0,ex:0,ey:0,lx:0,ly:0,
  rosto(dt){this.pi-=dt;this.pt+=dt;if(this.pi<0){this.pi=Math.random()<.18?.22:1.6+Math.random()*3.8;this.pt=0}this.st-=dt;if(this.st<0){this.st=.5+Math.random()*2.2;this.sx=(Math.random()-.5)*.34;this.sy=(Math.random()-.5)*.16}
   if(PU.length){this.mao+=((this.punho||0)-this.mao)*Math.min(1,dt*13);for(const m of PU)m.morphTargetInfluences[0]=this.mao}
   const R=this.R,b=this.pt<.17?Math.sin(this.pt/.17*Math.PI):0,al=[Math.max(b,R.fecha||0),R.boca||0,Math.max(R.sorri||0,.15-.2*(R.triste||0)-.3*(R.brava||0)-.3*(R.medo||0)),R.triste||0,(R.sobe||0)*.72+Math.max(0,.88-(R.brava||0)*1.1),R.brava||0,Math.max(R.medo||0,.14-(R.brava||0)*.3)];for(let i=0;i<7;i++)emo[i]+=(al[i]-emo[i])*Math.min(1,dt*(i===0?34:i===1?18:6));pis.value=emo[0];for(const m of FX)for(let i=0;i<7;i++)m.morphTargetInfluences[i]=emo[i];
   const k=Math.min(1,dt*22);this.ex+=(cl(this.lx+this.sx*(this.lx||this.ly?.3:1),-.42,.42)-this.ex)*k;this.ey+=(cl(this.ly+this.sy*(this.lx||this.ly?.3:1),-.28,.28)-this.ey)*k;for(const i of[21,22])B[i].rotation.set(-this.ey,this.ex,0)},
  // ---- pés: presos onde pisam (sem deslizar) e na altura do chão de verdade
  pes:[{dx:0,dz:0,x:0,z:0,on:0,ja:0,h:0,pa:1},{dx:0,dz:0,x:0,z:0,on:0,ja:0,h:0,pa:1}],baixa:0,
  pisa(dt,chao,forca,abaixa=0){raiz.updateMatrixWorld(true);const y0=raiz.position.y;let me=0;const N=[[13,14,15],[17,18,19]];this.pes.forEach((f,k)=>{const c=pA[k].setFromMatrixPosition(B[N[k][2]].matrixWorld),bx=c.y-y0-J[15].y;const g=chao&&forca>0?cl(chao(c.x,c.z)-y0,-.34,.34)*suav(.30,.05,bx)*Math.min(1,forca):0;f.h+=(g-f.h)*(1-Math.exp(-16*dt));const vel=f.cx==null?9:Math.hypot(c.x-f.cx,c.z-f.cz)/Math.max(dt,.002);f.cx=c.x;f.cz=c.z;const to=bx<.034&&(f.on||vel<.75);if(!to)f.ja=0;if(!to||forca<.05)f.on=0;else if(!f.on&&!f.ja){f.on=f.ja=1;f.x=c.x+f.dx;f.z=c.z+f.dz}if(f.on){f.dx=f.x-c.x;f.dz=f.z-c.z;const l=Math.hypot(f.dx,f.dz);if(l>.30)f.on=0;else if(l>.075&&this.w.parado>.6&&this.pes[1-k].pa>=1){f.on=0;f.pa=0;f.sx=f.dx;f.sz=f.dz}}
   // parado e girando: dá um passinho em vez de arrastar o pé
   let sobe=0;if(f.pa<1){f.pa=Math.min(1,f.pa+dt/.24);const e=1-suav(0,1,f.pa);f.dx=f.sx*e;f.dz=f.sz*e;f.on=0;f.ja=f.pa<1?1:0;sobe=Math.sin(f.pa*Math.PI)*.05}else if(!f.on){const e=Math.exp(-13*dt);f.dx*=e;f.dz*=e}f.tx=c.x+f.dx*forca;f.tz=c.z+f.dz*forca;f.ty=c.y+f.h+sobe*forca;me=Math.min(me,f.h)});
   this.baixa+=(me-abaixa-this.baixa)*(1-Math.exp(-12*dt));if(Math.abs(this.baixa)>.002){B[0].position.y+=this.baixa;B[0].updateMatrixWorld(true)}this.pes.forEach((f,k)=>dobra(B[N[k][0]],B[N[k][1]],B[N[k][2]],f.tx,f.ty,f.tz))},
  // corte de cena: a pose nova vale já no primeiro quadro, sem sobra da antiga
  corte(){for(const k in this.w)delete this.w[k];for(const f of this.pes){f.on=f.ja=f.dx=f.dz=f.h=0;f.pa=1;f.cx=null}this.baixa=this.incl=this.tor=0;this.g=0;this.novo=1},
  solta(){for(const f of this.pes){f.pa=1;f.on=f.dx=f.dz=0;f.cx=null;f.h*=.8}this.baixa*=.8},
  // empurrõezinhos por cima do movimento gravado: {osso:[x,y,z]}
  mais(L){for(const k in L){const a=L[k];B[k].quaternion.multiply(q0.setFromEuler(eu.set(a[0],a[1],a[2],'XYZ')))}},
  // cobre alguns ossos com a pose de um clipe (carregar alguém, por exemplo)
  sobre(k,L,f){const q=MOV[k].q;for(const b of L)B[b].quaternion.slerp(q0.fromArray(q,b*4),f)},
  // alvos: {clipe:peso}; ritmo: ciclos por segundo; troca: velocidade da transição
  anima(dt,A,ritmo,troca=9,tempo){this.fase=((this.fase+dt*ritmo)%1+1)%1;this.resp+=dt;const w=this.w;for(const k in A)if(!(k in w)){w[k]=0;this.t[k]=0}let s=0;const k_=1-Math.exp(-troca*dt);for(const k in w){w[k]+=((A[k]||0)-w[k])*k_;if(w[k]<.004&&!A[k]){delete w[k];continue}s+=w[k];const c=MOV[k];if(!c.v)this.t[k]=c.l?(this.t[k]+dt)%c.d:Math.min(this.t[k]+dt,c.d)}
   const ac=this.ac;ac.fill(0);let px=0,py=0,pz=0,pri=true;for(const k in w){const c=MOV[k],a=w[k]/s,f=(tempo&&tempo[k]!=null?Math.min(Math.max(tempo[k],0)||0,.9999)*(c.n-1):c.v?((this.fase+c.f0)%1)*c.n:this.t[k]/c.d*(c.l?c.n:c.n-1)),i0=Math.min(c.n-1,Math.floor(f)),i1=c.l?(i0+1)%c.n:Math.min(c.n-1,i0+1),t=f-i0;
    for(let b=0;b<NB;b++){const x=(i0*NB+b)*4,y=(i1*NB+b)*4,z=b*4;let q=[0,0,0,0],d=c.q[x]*c.q[y]+c.q[x+1]*c.q[y+1]+c.q[x+2]*c.q[y+2]+c.q[x+3]*c.q[y+3],sg=d<0?-1:1;for(let e=0;e<4;e++)q[e]=c.q[x+e]*(1-t)+c.q[y+e]*t*sg;const l=Math.hypot(...q);d=ac[z]*q[0]+ac[z+1]*q[1]+ac[z+2]*q[2]+ac[z+3]*q[3];const m=(d<0?-1:1)*a/l;for(let e=0;e<4;e++)ac[z+e]+=q[e]*m}
    px+=mix(c.p[i0*3],c.p[i1*3],t)*a;py+=mix(c.p[i0*3+1],c.p[i1*3+1],t)*a;pz+=mix(c.p[i0*3+2],c.p[i1*3+2],t)*a}
   for(let b=0;b<NB;b++)B[b].quaternion.set(ac[b*4],ac[b*4+1],ac[b*4+2],ac[b*4+3]).normalize();B[0].position.set(px,py,pz);
   const r=Math.sin(this.resp*1.7)*.012;giraX(B[2],-r);giraX(B[6],r*.6);giraX(B[10],r*.6);if(this.incl||this.tor){giraZ(B[1],-this.incl*.35);giraZ(B[2],-this.incl*.3);q0.setFromAxisAngle(EY,this.tor);B[2].quaternion.multiply(q0)}
   if(this.ox||this.oy){for(const b of[3,4]){q0.setFromEuler(eu.set(this.oy*.5,this.ox*.5,0,'YXZ'));B[b].quaternion.multiply(q0)}}molejo(this,dt,s||1)}};o.inv=sk.boneInverses;nasceCorpo(o);
 return o}
// dobra de joelho por dois ossos: leva o tornozelo ao ponto pedido sem mudar a direção do pé
const pA=[new T.Vector3(),new T.Vector3()],A_=new T.Vector3(),B_=new T.Vector3(),C_=new T.Vector3(),D_=new T.Vector3(),n_=new T.Vector3(),m_=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),qp=new T.Quaternion(),qr=new T.Quaternion();
const an=(u,v)=>Math.acos(cl(u.dot(v)/Math.max(1e-6,u.length()*v.length()),-1,1));
const ab=new T.Vector3(),bc=new T.Vector3(),ac=new T.Vector3(),at=new T.Vector3(),me_=new T.Vector3(),na=new T.Quaternion(),rel=new T.Quaternion();
export function dobra(a,b,c,x,y,z){A_.setFromMatrixPosition(a.matrixWorld);B_.setFromMatrixPosition(b.matrixWorld);C_.setFromMatrixPosition(c.matrixWorld);D_.set(x,y,z);if(D_.distanceToSquared(C_)<4e-6)return;c.getWorldQuaternion(qp);ab.subVectors(B_,A_);bc.subVectors(C_,B_);ac.subVectors(C_,A_);at.subVectors(D_,A_);const l1=ab.length(),l2=bc.length(),d=cl(at.length(),Math.abs(l1-l2)+.02,(l1+l2)*.9995);n_.crossVectors(ac,ab);if(n_.lengthSq()<1e-7){a.getWorldQuaternion(qa);n_.set(-1,0,0).applyQuaternion(qa)}n_.normalize();
 const a0=an(ac,ab),b0=an(me_.copy(ab).negate(),bc),a1=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b1=Math.acos(cl((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));m_.crossVectors(ac,at);const g=an(ac,at),tem=m_.lengthSq()>1e-10;
 a.getWorldQuaternion(qa);b.getWorldQuaternion(qb);qr.setFromAxisAngle(n_,a1-a0);if(tem)qr.premultiply(q1.setFromAxisAngle(m_.normalize(),g));na.copy(qr).multiply(qa);rel.copy(qr).multiply(q1.setFromAxisAngle(n_,b1-b0)).multiply(qb);
 a.parent.getWorldQuaternion(q1);a.quaternion.copy(q1.invert().multiply(na));b.quaternion.copy(na.invert().multiply(rel));c.quaternion.copy(rel.invert().multiply(qp));a.updateMatrixWorld(true)}
const EX=new T.Vector3(1,0,0),EY=new T.Vector3(0,1,0),EZ=new T.Vector3(0,0,1),eu=new T.Euler();const giraX=(b,a)=>b.quaternion.multiply(q0.setFromAxisAngle(EX,a)),giraZ=(b,a)=>b.quaternion.multiply(q0.setFromAxisAngle(EZ,a));
