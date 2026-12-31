// a batida que se vê: no ponto do golpe a máscara afunda, uma onda corre pelo metal (ou pela pele), trincas se abrem e lascas saltam.
//   prepara(o) liga o efeito nos materiais da cabeça; vibra(o,ponto,dir,força,trinca) dá a pancada; passa(o,dt) faz a onda andar
import {T,U,cl} from './base.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=V(),d=V(),m4=new T.Matrix4(),R=(a,b)=>a+Math.random()*(b-a);
const VP=`uniform vec4 uBp,uBn,uBr;varying vec3 vBq;
float ondaB(vec3 p,float me){float r=length(p-uBp.xyz),t=uBr.x,f=smoothstep(.0,.045,t)*exp(-t*mix(3.4,2.3,me))*exp(-r*mix(8.,5.,me));return sin(r*mix(105.,150.,me)-t*mix(30.,62.,me))*f*uBn.w;}`;
const FP=`uniform vec4 uBp,uBn,uBr;uniform float uBm;varying vec3 vBq;
float ondaB(vec3 p,float me){float r=length(p-uBp.xyz),t=uBr.x,f=smoothstep(.0,.045,t)*exp(-t*mix(3.4,2.3,me))*exp(-r*mix(8.,5.,me));return sin(r*mix(105.,150.,me)-t*mix(30.,62.,me))*f*uBn.w;}
vec3 hB(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec3 trinca(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;vec3 id=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=hB(i+g+40.);float D=length(g+o-f);if(D<a){b=a;a=D;id=i+g;}else if(D<b)b=D;}return vec3(b-a,hB(id+91.).xy);}
float xTr=0.,xBo=0.;`;
const ZERO=()=>({uBp:{value:new T.Vector4()},uBn:{value:new T.Vector4()},uBr:{value:new T.Vector4(9,0,0,0)}});
const pat=(m,bt,me)=>{const a=m.material;if(!a?.onBeforeCompile||a.bat_)return;const b=a.clone(),um={value:me};b.bat_=1;b.onBeforeCompile=(s,r)=>{a.onBeforeCompile(s,r);Object.assign(s.uniforms,bt,{uBm:um});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VP).replace('#include <begin_vertex>',`#include <begin_vertex>
 vBq=position;if(position.y>1.44&&uBn.w>.001){vec3 e_=position-uBp.xyz;float r_=length(e_),h_=smoothstep(1.44,1.50,position.y),k_=exp(-uBr.x*${me?'5.':'2.6'});${me?'transformed+=(uBn.xyz*(exp(-r_*r_*520.)*.013+exp(-r_*r_*70.)*.002)*k_*uBn.w+objectNormal*ondaB(position,1.)*.0024)*h_;':`
 // pele: a bochecha afunda macio, vai com o soco e balança de volta, sem ondas no rosto nem no cabelo
 float s_=smoothstep(0.,.03,uBr.x),b_=exp(-uBr.x*5.)*cos(uBr.x*21.);transformed+=uBn.xyz*(exp(-r_*r_*300.)*.0085+exp(-r_*r_*60.)*.0060*b_)*max(b_*.4+k_*.6,-.3)*s_*uBn.w*h_;`}}`);
 let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+FP);
 // o relevo da onda e das trincas entra na luz
 f=f.replace('#include <lights_physical_fragment>',`if(uBm>.5&&vBq.y>1.44&&(uBn.w>.001||uBr.y>.01)){float h_=ondaB(vBq,uBm)*.0034*uBm;if(uBm>.5&&uBr.y>.01){float r_=length(vBq-uBp.xyz),ra_=uBr.y*.17;if(r_<ra_*1.3){vec3 t_=trinca(vBq*46.);float b_=smoothstep(ra_,ra_*.35,r_+t_.y*.02);float w_=max(fwidth(t_.x),.004);xTr=(1.-smoothstep(.035,.035+w_*1.5,t_.x))*b_;xBo=(1.-smoothstep(.035,.14,t_.x))*b_*(1.-xTr);h_+=(t_.y-.5)*.0032*b_-xTr*.002;if(uBr.y>.55&&r_<(uBr.y-.45)*.115&&t_.z>.34)discard;}}
 vec3 x_=dFdx(-vViewPosition),y_=dFdy(-vViewPosition),R1=cross(y_,normal),R2=cross(normal,x_);float D_=dot(x_,R1);vec3 g_=sign(D_)*(dFdx(h_)*R1+dFdy(h_)*R2);normal=normalize(max(abs(D_),1e-9)*normal-g_);}
 #include <lights_physical_fragment>`);
 f=f.replace('#include <opaque_fragment>','outgoingLight*=1.-.92*xTr;outgoingLight+=vec3(.20,.20,.21)*xBo*xBo*clamp(1.-uBr.x*.15,.4,1.);\n#include <opaque_fragment>');s.fragmentShader=f};
 const k=a.customProgramCacheKey();b.customProgramCacheKey=()=>k+'_bat'+me;m.material=b};
export function prepara(o){if(o.BT)return;o.BT=ZERO();const L=[];o.raiz.traverse(m=>{if(m.isMesh&&/^(cabeca|placa|fios|mecha|olho|capacete|upperMask|jawMesh)$/.test(m.name))L.push(m)});for(const m of L)pat(m,o.BT,/^(placa|capacete|upperMask|jawMesh)$/.test(m.name)?1:0)}
export const limpa=o=>{if(o.BT){o.BT.uBn.value.w=0;o.BT.uBr.value.set(9,0,0,0)}};
export const passa=(o,dt)=>{const b=o.BT;if(b&&b.uBn.value.w>0){b.uBr.value.x+=dt;if(b.uBr.value.x>2.6)b.uBn.value.w=0}};
// ponto do mundo mais perto da superfície do rosto
const nacabeca=(o,p)=>{const h=o.J[4],c=o.J[21];q.copy(p).applyMatrix4(m4.copy(o.B[4].matrixWorld).invert()).add(h);q.y=cl(q.y,c.y-.085,c.y+.07);d.set(q.x,q.y-c.y,q.z-(c.z-.055));const l=Math.hypot(d.x,d.z)||1,k=.088/l;q.x=d.x*k;q.z=c.z-.055+d.z*k*1.12;return q};
export function vibra(o,p,dir,f=1,tr=0){const b=o.BT;if(!b)return;nacabeca(o,p);b.uBp.value.set(q.x,q.y,q.z,0);d.copy(dir).transformDirection(m4);b.uBn.value.set(d.x,d.y,d.z,f);b.uBr.value.x=0;b.uBr.value.y=Math.min(1,b.uBr.value.y+tr)}
export const trincado=o=>o.BT?.uBr.value.y||0;
// ---- lascas da máscara: placas finas de metal, uma malha só para todos
const NL=56;let ML=null;const LA=[];const cor=new T.Color(),qt=new T.Quaternion(),eu=new T.Euler(),es=V();
export function preparaLascas(cena){const s=new T.Shape();s.moveTo(-.5,-.38);s.lineTo(.12,-.5);s.lineTo(.5,-.05);s.lineTo(.18,.46);s.lineTo(-.34,.30);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false});g.translate(0,0,-.05);ML=new T.InstancedMesh(g,new T.MeshStandardMaterial({metalness:.92,roughness:.30,envMapIntensity:1.6}),NL);ML.frustumCulled=false;ML.castShadow=true;ML.count=0;ML.setColorAt(0,cor.set(1,1,1));cena.add(ML)}
export function lascas(p,dir,n=12,c=[.4,.4,.42]){for(let i=0;i<n;i++){if(LA.length>=NL)LA.shift();const v=V(R(-1,1),R(-.4,1.3),R(-1,1)).multiplyScalar(R(.8,2.6)).addScaledVector(dir,R(.6,4.2));LA.push({p:p.clone().add(V(R(-.05,.05),R(-.06,.06),R(-.05,.05))),v,r:V(R(0,6),R(0,6),R(0,6)),w:V(R(-9,9),R(-9,9),R(-9,9)),s:R(.012,.036)*(i<3?1.35:1),t:0,c,y:p.y-1.75})}}
export function passaLascas(dt,chao){if(!ML)return;for(let i=LA.length-1;i>=0;i--){const l=LA[i];l.t+=dt;if(!l.no){l.v.y-=9.8*dt;l.p.addScaledVector(l.v,dt);l.r.addScaledVector(l.w,dt);if(l.v.y<0){const h=chao(l.p.x,l.p.z,l.p.y+.4)+.012;if(l.p.y<h){l.p.y=h;if(l.v.y<-1.4){l.v.y*=-.35;l.v.x*=.5;l.v.z*=.5;l.w.multiplyScalar(.5)}else{l.no=1;l.r.x=Math.PI/2;l.r.y=0}}}}if(l.t>7)LA.splice(i,1)}
 LA.forEach((l,i)=>{const s=l.s*Math.min(1,(7-l.t)*2);ML.setMatrixAt(i,m4.compose(l.p,qt.setFromEuler(eu.set(l.r.x,l.r.y,l.r.z)),es.set(s,s,s)));ML.setColorAt(i,cor.setRGB(...l.c))});ML.count=LA.length;if(LA.length){ML.instanceMatrix.needsUpdate=true;ML.instanceColor.needsUpdate=true}}
// ---- rastro da lâmina: o ar cortado, só durante o golpe
const FT=16,FI=[];let gr=null;const pa=V(),pb=V();
export function preparaRasto(cena){gr=new T.Group();for(let i=0;i<4;i++){const g=new T.BufferGeometry(),n=FT*2;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));const k=new Float32Array(n*2);for(let j=0;j<FT;j++){k[j*4]=k[j*4+2]=j/(FT-1);k[j*4+3]=1}g.setAttribute('uv',new T.BufferAttribute(k,2));const ix=[];for(let j=0;j<FT-1;j++)ix.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);g.setIndex(ix);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float a=(1.-u.x)*(1.-u.x)*u.y*u.y*k;gl_FragColor=vec4(vec3(.55,.62,.70)*a*.55,a);}'}));m.frustumCulled=false;m.visible=false;gr.add(m);FI.push({m,e:null,L:[],k:0,uso:0})}cena.add(gr);return gr}
export function corte(e,la,on){if(!gr)return;let f=FI.find(f=>f.e===e);if(!f){if(!on)return;f=FI.find(f=>!f.e);if(!f)return;f.e=e;f.L=[]}f.uso=.12;if(!on)return;la.updateWorldMatrix(true,false);f.k=1;f.L.unshift([pa.set(0,.30,0).applyMatrix4(la.matrixWorld).toArray(),pb.set(-.02,.92,0).applyMatrix4(la.matrixWorld).toArray()]);if(f.L.length>FT)f.L.length=FT}
export function passaRasto(dt){for(const f of FI){if(!f.e)continue;f.uso-=dt;if(f.uso<.10)f.k*=Math.exp(-9*dt);if(f.uso<-.35||f.L.length<1){f.e=null;f.m.visible=false;continue}const P=f.m.geometry.attributes.position,A=P.array;for(let j=0;j<FT;j++){const q=f.L[Math.min(j,f.L.length-1)];A.set(q[0],j*6);A.set(q[1],j*6+3)}P.needsUpdate=true;f.m.material.uniforms.k.value=f.k;f.m.visible=f.L.length>2}}
