// luz do dia: sol com sombra perto (mapa que segue o herói) e longe (mapa fixo da ilha inteira), céu fotografado e a luz que volta dos prédios
import {limpaCubo,T,U,MAIS,GLF,baixa} from '../../src/base.js';
import {PX,PZ,SOL,SOLT} from './planta.js';
export const L=new T.Vector3(...SOL);const HM=130,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const LZ={uCeu:{value:null},uSmb:{value:null},uVol3:{value:null},uChu:{value:0},uMol:{value:0},uNuT:{value:null},uNuK:{value:new T.Vector4(0,0,.62,0)},uSR:{value:new T.Vector4(SOL[0]/SOL[1],SOL[2]/SOL[1],Math.atan2(SOL[0],SOL[2]),.595)}};// uSR: quanto a sombra anda por metro de altura (xy), rumo do sol (z) e onde ele está na foto do céu (w)
export const NU=190,NUP=1536;// altura das nuvens e tamanho do desenho que se repete
export const CEU=`uniform sampler2D uCeu;
#ifndef SR_
#define SR_
uniform vec4 uSR;
#endif
vec3 ceuDe(vec3 v,float b){float t=acos(clamp(v.y,-1.,1.))/3.14159/.53;vec2 q=vec2(uSR.w+(atan(v.x,v.z)-uSR.z)/6.28319,1.-min(t,.94));q.x=fract(q.x);vec3 c=textureLod(uCeu,q,b).rgb;c=c*c*4.;return mix(c,mix(vec3(.40,.44,.49),vec3(.20,.235,.275),clamp(v.y*1.4,0.,1.)),uChu*.94);}`;
// sombra de longe: cada ponto desce pelo raio do sol até o chão e compara a altura de quem está no caminho
MAIS.fp=`
#ifndef SR_
#define SR_
uniform vec4 uSR;
#endif
uniform float uChu,uMol;uniform sampler2D uNuT;uniform vec4 uNuK;// nuvens: vento (xy), a partir de quanto há nuvem (z), força da sombra (w)
float nuv(vec2 p){return texture(uNuT,(p+uNuK.xy)/${NUP}.).r;}
float sombraNuv(vec3 p){if(p.y>${NU}.)return 1.;vec2 q=p.xz+uSR.xy*(${NU}.-p.y);return 1.-uNuK.w*smoothstep(uNuK.z,uNuK.z+.22,nuv(q));}
uniform highp sampler2DShadow uSmb;uniform highp sampler3D uVol3;
float solLonge(vec3 p){vec2 q=p.xz-uSR.xy*p.y;vec3 c=vec3(q/vec2(${PX}.,${PZ}.),1.-(p.y+.25)/${HM}.);if(p.y>${HM-1}.)return 1.;float s=0.;const vec2 e=vec2(.00022,.0003);s+=texture(uSmb,c+vec3(e.x,e.y,0.));s+=texture(uSmb,c+vec3(-e.x,e.y,0.));s+=texture(uSmb,c+vec3(e.x,-e.y,0.));s+=texture(uSmb,c+vec3(-e.x,-e.y,0.));return s*.25;}
vec4 volta3(vec3 p){float x=p.x-${PX}.*floor((p.x+124.)/${PX}.);vec3 q=vec3((x+24.)/384.,sqrt(clamp(p.y,0.,90.)/90.),p.z/${PZ}.);vec4 c=texture(uVol3,q);float f=smoothstep(-24.,-10.,x)*(1.-smoothstep(346.,360.,x))*(1.-smoothstep(70.,90.,p.y));c.rgb=c.rgb*c.rgb*2.;return mix(vec4(.10,.12,.13,1.),c,f);}`;
MAIS.luz=`if(uDia>5.5&&uDia<6.5){float lg=smoothstep(25.,32.,max(abs(vWP.x-uHer.x),abs(vWP.z-uHer.z)));float so=solLonge(vWP+wN*.3+uSol*uTar*mix(150.,.5,lg));so=mix(mix(1.,so,uTar),so,lg)*sombraNuv(vWP);reflectedLight.directDiffuse*=so;reflectedLight.directSpecular*=so;vec4 vo=volta3(vWP+wN*1.3);reflectedLight.indirectDiffuse*=.12+.95*vo.a;reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*vo.rgb*vec3(.86,.80,.72)*(1.-.72*uChu);reflectedLight.indirectSpecular*=mix(.30,1.,vo.a);{vec3 is=reflectedLight.indirectSpecular,di=reflectedLight.indirectDiffuse;reflectedLight.indirectSpecular=mix(is,vec3(dot(is,vec3(.33)))*vec3(.92,1.,1.08)*.72,uChu*.85);reflectedLight.indirectDiffuse=mix(di,di*vec3(1.02,.97,.90),uChu);}}`;
// molhado: o chão escurece, brilha, junta poças e as gotas fazem anéis nelas
MAIS.mat=`
#ifndef HEROI
if(uDia>5.5&&uMol>.01){vec3 wu=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float up=smoothstep(.45,.95,dot(normal,wu));vec2 w=vWP.xz;float D=length(vWP-cameraPosition);float po=up*smoothstep(.50,.66,rn(w*.21)*.62+rn(w*.83+7.)*.38)*smoothstep(.25,.9,uMol);diffuseColor.rgb*=1.-uMol*(.16+.30*up+.14*po);roughnessFactor=mix(roughnessFactor,mix(.40,.07,po),uMol*mix(.40,.95,up));normal=normalize(mix(normal,wu,po*.93));
 if(D<48.&&up>.5&&vWP.y<.6&&uChu>.05){vec2 g=vec2(0.);for(int i=0;i<2;i++){vec2 p=w*(i==0?2.6:3.7)+float(i)*5.3,c=floor(p);float h=hs(vec3(c,float(i)+2.)),t=fract(uT*(1.1+h*.5)+h*7.);vec2 f=fract(p)-.5-(vec2(h,fract(h*17.3))-.5)*.45;float d=length(f)+1e-4,e=(d-t*.42)*16.;g+=f/d*sin(clamp(e,-3.14,3.14))*exp(-e*e*.35)*(1.-t);}g*=uChu*(.05+.42*po)*(1.-smoothstep(18.,48.,D));normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);}}
#endif
`;
MAIS.u=LZ;
// tudo que muda entre o dia e o fim de tarde
export const CEUX={fp:'',m:'',u:{}};// o espaço entra aqui (espaco.js)
export const HORAS=[{sol:SOL,u:.595,hz:[.47,.62,.84],sc:[1.5,1.36,1.16],cor:[1,.90,.76],f:4.6,am:1.12,neb:1,ex:.92,nz:.63,ze:[.2,.42,.8]},{sol:SOLT,u:.6072,hz:[.30,.29,.33],sc:[2.5,.92,.26],cor:[1,.51,.21],f:7.4,am:2.3,neb:.50,ex:1.04,nz:.70,ze:[.24,.28,.40]}];
export let HR=HORAS[0];const LIDO=[];
export async function preparaLuz(re){await Promise.all(['dia','tarde'].map(async(n,i)=>{const[ct,vb]=await Promise.all([baixa(`dia/arte/${n}_ceu.webp`,'blob').then(b=>createImageBitmap(b,{colorSpaceConversion:'none',imageOrientation:'flipY'})),baixa(`dia/arte/${n}_luz.bin`,'arrayBuffer')]);
 const t=new T.Texture(ct);t.flipY=false;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;re.initTexture(t);
 const v=new T.Data3DTexture(new Uint8Array(vb),96,16,108);v.format=T.RGBAFormat;v.wrapR=T.RepeatWrapping;v.minFilter=v.magFilter=T.LinearFilter;v.needsUpdate=true;LIDO[i]={t,v,e:null}}));poeHora(0)}
// só as contas; quem chama refaz a sombra de longe e o reflexo
export function poeHora(n,s){HR=HORAS[n];const[x,y,z]=HR.sol;L.set(x,y,z);LZ.uSR.value.set(x/y,z/y,Math.atan2(x,z),HR.u);LZ.uCeu.value=LIDO[n].t;LZ.uVol3.value=LIDO[n].v;U.uTar.value=n;if(LIDO[n].s)LZ.uSmb.value=LIDO[n].s;U.uSol.value.copy(L);U.uSoC.value.setRGB(...HR.sc);U.uHz.value.setRGB(...HR.hz);U.uZe.value.setRGB(...HR.ze);s?.color.setRGB(...HR.cor);return LIDO[n]}
// fotografa as sombras da ilha uma vez, visto "do sol", já no desenho que se repete
export function sombraLonge(re,geos,leve){const w=leve?2048:4096,h=leve?1536:3072,rt=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false}),d=rt.depthTexture;d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;d.wrapS=d.wrapT=T.RepeatWrapping;
 const m=new T.ShaderMaterial({side:T.DoubleSide,colorWrite:false,vertexShader:`uniform vec2 o;uniform vec4 uSR;void main(){vec4 p4=vec4(position,1.);
#ifdef USE_INSTANCING
 p4=instanceMatrix*p4;
#endif
 vec3 p=p4.xyz;vec2 q=p.xz-uSR.xy*p.y+o;gl_Position=vec4(q/vec2(${PX}.,${PZ}.)*2.-1.,(1.-p.y/${HM}.)*2.-1.,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',uniforms:{o:{value:new T.Vector2()},uSR:LZ.uSR}});
 const c=new T.Scene(),k=new T.Camera();const L_=geos.map(g=>{const o=g.isInstancedMesh?g:new T.Mesh(g,m);o.frustumCulled=false;const a=o.material;o.material=m;c.add(o);return[o,a]});const ac=re.autoClear,sm=re.shadowMap.autoUpdate;re.shadowMap.autoUpdate=false;re.setRenderTarget(rt);re.clear();re.autoClear=false;const ni=1+Math.floor(HM*Math.abs(LZ.uSR.value.x)/PX),nj=1+Math.floor(HM*Math.abs(LZ.uSR.value.y)/PZ);for(let i=-ni;i<=ni;i++)for(let j=-nj;j<=nj;j++){m.uniforms.o.value.set(i*PX,j*PZ);re.render(c,k)}re.autoClear=ac;re.shadowMap.autoUpdate=sm;re.setRenderTarget(null);for(const[o,a]of L_){o.material=a;c.remove(o)}LZ.uSmb.value=LIDO[HORAS.indexOf(HR)].s=d}
// céu e as luzes da cena
export function montaCeu(cena){const s=new T.Mesh(new T.SphereGeometry(2200,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...U,...LZ,...CEUX.u},vertexShader:'varying vec3 d,vWP;void main(){d=position;vWP=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
 fragmentShader:GLF+MAIS.fp+CEU+CEUX.fp+`varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=ceuDe(v,0.);c=mix(c,c*c*1.25,.35);float l=max(dot(v,uSol),0.);c+=(1.-uChu)*mix(vec3(1.,.93,.80),vec3(1.,.56,.22),uTar)*(smoothstep(mix(.99990,.99972,uTar),mix(.99996,.99986,uTar),l)*16.+pow(l,900.)*1.6+pow(l,60.)*mix(.16,.42,uTar)+uTar*pow(l,9.)*.05);float h=1.-exp(-uNeb*1.7*exp(-max(v.y,0.)*14.));vec3 hz=mix(uHz,uSoC*.55,l*l*l*l*.3);c=mix(c,hz,h*step(-.5,v.y));${CEUX.m}gl_FragColor=vec4(min(c,vec3(20.)),1.);}`}));s.frustumCulled=false;s.renderOrder=-9;cena.add(s);
 const sol=new T.DirectionalLight(0xffffff,1);sol.color.setRGB(1,.90,.76);sol.intensity=4.6;sol.castShadow=true;sol.shadow.mapSize.setScalar(2048);sol.shadow.bias=-.00035;sol.shadow.normalBias=.035;const k=sol.shadow.camera;k.left=k.bottom=-34;k.right=k.top=34;k.near=20;k.far=340;cena.add(sol,sol.target);
 U.uSol.value.copy(L);U.uSoC.value.setRGB(1.5,1.36,1.16);U.uHz.value.setRGB(.47,.62,.84);U.uZe.value.setRGB(.2,.42,.8);return{s,sol}}
// o céu vira luz de ambiente e reflexo
export function ambiente(re,s,cena){const pm=new T.PMREMGenerator(re),c=new T.Scene(),cr=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:false}),cc=new T.CubeCamera(.3,4000,cr);const p=s.parent;c.add(s);s.position.set(0,0,0);
 // metade de baixo: cidade borrada, para o reflexo não ficar azul embaixo
 const b=new T.Mesh(new T.CylinderGeometry(60,60,26,48,1,true).translate(0,1,0),new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true}));{const q=b.geometry.attributes.position,k=new Float32Array(q.count*3);for(let i=0;i<q.count;i++){const a=Math.atan2(q.getX(i),q.getZ(i)),e=.5+.5*Math.sin(a*9)*Math.sin(a*4+1);const f=.5+.5*Math.cos(a-LZ.uSR.value.z+Math.PI),w=U.uTar.value?[.10+.85*f*e,.08+.36*f*e,.08+.10*f*e]:[.20+.16*e,.18+.13*e,.16+.10*e];k.set(w,i*3)}b.geometry.setAttribute('color',new T.BufferAttribute(k,3))}const f=new T.Mesh(new T.CircleGeometry(60,32).rotateX(-Math.PI/2).translate(0,-6,0),new T.MeshBasicMaterial({color:new T.Color(.12,.12,.12)}));c.add(b,f);
 cc.position.set(0,0,0);cc.update(re,c);cena.environment=LIDO[HORAS.indexOf(HR)].e=pm.fromCubemap(limpaCubo(re,cr)).texture;cena.environmentIntensity=HR.am;pm.dispose();cr.dispose();p.add(s)}
