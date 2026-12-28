// carregamento, texturas PBR em camadas e a luz dos postes
import * as T from 'three';
export {T};
export const BX=84,BZ=66,NX=8,NZ=10,PX=BX*NX,PZ=BZ*NZ,RUA=10,PASSEIO=4;// quarteirões; RUA = meia largura até a fachada
export const cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,suav=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},volta=(d,p)=>d-p*Math.round(d/p);
export const hash=(a,b=0,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,2246822519);return((h^(h>>>13))>>>0)/4294967296};
export const sorte=s=>{let n=0;return(a=0,b=1)=>a+(b-a)*hash(s,++n,7)};
let feito=0,total=1;export const carga={v:0};const P=[];
export const baixa=async(u,tipo)=>{total++;const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);const x=await r[tipo]();feito++;carga.v=feito/total;return x};
export async function pacote(u){const b=await baixa(u,'arrayBuffer'),n=new DataView(b).getUint32(0,true);return{h:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b:b.slice(4+n)}}
export async function camadas(u,srgb){const bl=await baixa(u,'blob'),im=await createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),w=im.width,n=im.height/w,c=document.createElement('canvas');c.width=w;c.height=w*4;const x=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(w*w*4*n);
 for(let i=0;i<n;i+=4){x.clearRect(0,0,w,w*4);x.drawImage(im,0,-i*w);const k=Math.min(4,n-i);D.set(x.getImageData(0,0,w,w*k).data,i*w*w*4)}
 im.close();c.width=c.height=0;const t=new T.DataArrayTexture(D,w,w,n);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
export async function foto(u,srgb,flip=false){const bl=await baixa(u,'blob'),im=await createImageBitmap(bl,{colorSpaceConversion:'none'}),t=new T.Texture(im);t.flipY=flip;t.colorSpace=srgb?T.SRGBColorSpace:'';t.anisotropy=8;t.needsUpdate=true;return t}
// ---- postes: um a cada 22 m, dos dois lados de cada rua
export const POSTES=[];{const o=RUA-PASSEIO+.55;
 for(const s of[-1,1]){for(let i=0;i<3;i++)POSTES.push({x:s*o,z:RUA+4+i*19+(s>0?6:0),r:s>0?-1:1,e:0});for(let i=0;i<3;i++)POSTES.push({x:RUA+7+i*25-(s>0?5:0),z:s*o,r:s>0?-1:1,e:1})}}
export const ALTP=5.15;
export const U={uT:{value:0},uLuz:{value:null},uRef:{value:null},uRefK:{value:0},uRes:{value:new T.Vector2(1,1)},uCor:{value:null},uNor:{value:null},uOrm:{value:null},uHer:{value:new T.Vector3(0,-99,0)},uPul:{value:0}};
export function luzes(){const w=84,h=66,d=20,H=30,A=new Uint16Array(w*h*d*4),f=T.DataUtils.toHalfFloat;let k=0;
 for(let y=0;y<d;y++)for(let z=0;z<h;z++)for(let x=0;x<w;x++){const X=(x+.5)/w*BX,Z=(z+.5)/h*BZ,Y=(y/(d-1))**1.6*H;let a=0,vx=0,vy=0,vz=0;
  for(const p of POSTES){const dx=volta(p.x+p.r*(p.e?0:.45)-X,BX),dz=volta(p.z+p.r*(p.e?.45:0)-Z,BZ),dy=ALTP-Y,r2=dx*dx+dz*dz+dy*dy+.35;if(r2>1100)continue;const r=Math.sqrt(r2),I=30/r2*(dy>0?1:.42+.58*Math.exp(dy*.9))*suav(33,20,r);a+=I;vx+=I*dx/r;vy+=I*dy/r;vz+=I*dz/r}
  const fx=Math.max(0,Math.abs(volta(X,BX))),fz=Math.abs(volta(Z,BZ)),vit=.85*Math.exp(-Math.max(0,Y-1)*.45)*(Math.exp(-Math.max(0,RUA-fx)*.42)*(fx<RUA+.5?1:0)+Math.exp(-Math.max(0,RUA-fz)*.42)*(fz<RUA+.5?1:0));a+=vit;
  A[k++]=f(vx);A[k++]=f(vy);A[k++]=f(vz);A[k++]=f(a)}
 const t=new T.Data3DTexture(A,w,h,d);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uLuz.value=t}
export const GLV='varying vec3 vWP;',GLVF='vWP=(modelMatrix*QQ vec4(transformed,1.)).xyz;';
export const GLF=`varying vec3 vWP;uniform highp sampler3D uLuz;uniform float uT,uPul;uniform vec3 uHer;
const vec3 CPOSTE=vec3(1.,.60,.27);
float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(vec3(i,1.)),hs(vec3(i+vec2(1,0),1.)),f.x),mix(hs(vec3(i+vec2(0,1),1.)),hs(vec3(i+1.,1.)),f.x),f.y);}
vec4 luzEm(vec3 p){float y=pow(clamp(p.y/30.,0.,1.),.625);vec4 l=texture(uLuz,vec3(p.x/${BX}.,p.z/${BZ}.,y*.95+.025));return l*(1.-smoothstep(20.,30.,p.y));}
// luz dos postes: difusa + brilho (rugosidade PBR)
void luzRua(vec3 p,vec3 n,vec3 v,vec3 alb,float rg,float f0,float ao,inout vec3 dif,inout vec3 esp){vec4 l=luzEm(p+n*.35);float m=length(l.xyz)+1e-4;vec3 d=l.xyz/m;float E=l.a*.20*ao+max(0.,dot(n,l.xyz))*.85;dif+=alb*CPOSTE*E*.62;vec3 h=normalize(d+v);float a=max(rg*rg,.02),nh=max(dot(n,h),0.),q=nh*nh*(a*a-1.)+1.,D=a*a/(3.14*q*q),fr=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.);esp+=CPOSTE*m*min(D,30.)*fr*.30*max(dot(n,d),0.)*ao;
 float dh=length(p-uHer);dif+=alb*vec3(.08,.42,.9)*uPul*max(0.,.35+.65*dot(n,normalize(uHer-p)))/(1.+dh*dh*.35);}
`;
// neblina noturna: azul no alto, brilho quente perto do chão
export const NEBL=`#ifdef USE_FOG
{float d=vFogDepth;vec3 dv=normalize(vWP-cameraPosition);float f=1.-exp(-pow(d*fogDensity,1.35));float b=exp(-max(vWP.y,0.)*.018);vec3 c=mix(vec3(.020,.046,.066),vec3(.105,.074,.052),b*.72)*(1.+.5*smoothstep(.3,-.05,dv.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,c,clamp(f,0.,1.));}
#endif`;
// aplica a luz dos postes e a neblina em qualquer material padrão
export function liga(m,o={}){const k=o.k||'x';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader=GLV+(o.vp||'')+'\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_INSTANCING\n vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\n vWP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n'+(o.v||''));
  let f=s.fragmentShader;const t=(a,b)=>{if(!f.includes(a))throw new Error('trecho '+a);f=f.replace(a,b)};
  t('#include <common>','#include <common>\n'+GLF+(o.fp||'')+'vec3 xE=vec3(0.);float xAO=1.;vec3 xN;');
  if(o.cor)t('#include <map_fragment>',o.cor);if(o.rug)t('#include <roughnessmap_fragment>',o.rug);if(o.nor)t('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.nor);
  t('#include <aomap_fragment>',`#include <aomap_fragment>
  {vec3 wN=normalize((vec4(normal,0.)*viewMatrix).xyz),wV=normalize(cameraPosition-vWP);reflectedLight.indirectDiffuse*=xAO;reflectedLight.indirectSpecular*=mix(1.,xAO,.8);luzRua(vWP,wN,wV,diffuseColor.rgb*(1.-metalnessFactor),roughnessFactor,mix(.04,.6,metalnessFactor),xAO,reflectedLight.directDiffuse,reflectedLight.directSpecular);${o.luz||''}}`);
  t('#include <opaque_fragment>','outgoingLight+=xE;'+(o.fim||'')+'\n#include <opaque_fragment>');t('#include <fog_fragment>',NEBL);s.fragmentShader=f};m.customProgramCacheKey=()=>k;return m}
// versão leve para longe: junta os vértices de cada cubinho
export function leve(g,cel){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U_=g.attributes.uv,I=g.index.array,M=new Map(),id=new Uint32Array(P.count),p=[],n=[],c=[],u=[],k=[];for(let i=0;i<P.count;i++){const lz=C&&C.getX(i)>1.2?1:0,nn=[N.getX(i),N.getY(i),N.getZ(i)],ax=nn.reduce((a,v,j)=>Math.abs(v)>Math.abs(nn[a])?j:a,0),ch=[0,1,2].map(j=>Math.round(P.array[i*3+j]/cel)).join()+','+ax+(nn[ax]>0)+lz+(C?Math.round(C.getX(i)*3)+'_'+Math.round(C.getZ(i)*3):'');let t=M.get(ch);if(t==null){t=p.length/3;M.set(ch,t);p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(...nn);u.push(U_.getX(i),U_.getY(i));if(C)c.push(C.getX(i),C.getY(i),C.getZ(i));k.push(1)}else for(let j=0;j<3;j++){p[t*3+j]=(p[t*3+j]*k[t]+P.array[i*3+j])/(k[t]+1)}k[t]++;id[i]=t}
 const ix=[],V=new Set();for(let i=0;i<I.length;i+=3){const a=id[I[i]],b=id[I[i+1]],d=id[I[i+2]];if(a===b||b===d||a===d)continue;const h=[a,b,d].sort((x,y)=>x-y).join();if(V.has(h))continue;V.add(h);ix.push(a,b,d)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(C)o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.setIndex(ix);return o}
export function geo(p,h,o={}){const g=new T.BufferGeometry(),b=p.b,n=h.nv,q=new Uint16Array(b,h.p,n*3),v=new Float32Array(n*3);for(let i=0;i<n*3;i++)v[i]=q[i]/65535*h.sp+h.lo[i%3];g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,h.n,n*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,h.u,n*2),2,true));
 if(h.c!=null){const c=new Uint8Array(b,h.c,n*3),w=new Float32Array(n*3);for(let i=0;i<n*3;i++)w[i]=c[i]/63;g.setAttribute('color',new T.BufferAttribute(w,3))}
 g.setIndex(new T.BufferAttribute(new Uint16Array(b,h.i,h.ni),1));return g}
