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
const EXTRA_=12;// lugar guardado para as texturas do vale, que só chegam quando ele abre
export async function maisCamadas(re,t,u,n0){const im=await createImageBitmap(await baixa(u,'blob'),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),w=im.width,n=im.height/w,c=document.createElement('canvas');c.width=w;c.height=w*4;const x=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(w*w*4*n);for(let i=0;i<n;i+=4){x.clearRect(0,0,w,w*4);x.drawImage(im,0,-i*w);const k=Math.min(4,n-i);D.set(x.getImageData(0,0,w,w*k).data,i*w*w*4)}im.close();c.width=c.height=0;const s=new T.Data3DTexture(D,w,w,n);s.format=T.RGBAFormat;re.copyTextureToTexture(s,t,null,new T.Vector3(0,0,n0));s.dispose()}
export async function camadas(us,srgb){const ims=await Promise.all([us].flat().map(async u=>createImageBitmap(await baixa(u,'blob'),{premultiplyAlpha:'none',colorSpaceConversion:'none'}))),w=ims[0].width,n=ims.reduce((s,i)=>s+i.height/w,0)+EXTRA_,c=document.createElement('canvas');c.width=w;c.height=w*4;const x=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(w*w*4*n);let o=0;
 for(const im of ims){const m=im.height/w;for(let i=0;i<m;i+=4){x.clearRect(0,0,w,w*4);x.drawImage(im,0,-i*w);const k=Math.min(4,m-i);D.set(x.getImageData(0,0,w,w*k).data,(o+i)*w*w*4)}o+=m;im.close()}
 c.width=c.height=0;const t=new T.DataArrayTexture(D,w,w,n);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
export async function foto(u,srgb,flip=false){const bl=await baixa(u,'blob'),im=await createImageBitmap(bl,{colorSpaceConversion:'none'}),t=new T.Texture(im);t.flipY=flip;t.colorSpace=srgb?T.SRGBColorSpace:'';t.anisotropy=8;t.needsUpdate=true;return t}
// ---- postes: um a cada 22 m, dos dois lados de cada rua
export const POSTES=[];{const o=RUA-PASSEIO+.55;
 for(const s of[-1,1]){for(let i=0;i<3;i++)POSTES.push({x:s*o,z:RUA+4+i*19+(s>0?6:0),r:s>0?-1:1,e:0});for(let i=0;i<3;i++)POSTES.push({x:RUA+7+i*25-(s>0?5:0),z:s*o,r:s>0?-1:1,e:1})}}
export const ALTP=5.15;
export const U={uT:{value:0},uLuz:{value:null},uRef:{value:null},uRefK:{value:0},uRes:{value:new T.Vector2(1,1)},uCor:{value:null},uNor:{value:null},uOrm:{value:null},uHer:{value:new T.Vector3(0,-99,0)},uPul:{value:0},uCo:{value:null},uNeb:{value:1},uPas:{value:6},uApg:{value:new T.Vector4(0,0,0,0)},uVol:{value:-20},
 // outros lugares: uDia 0 cidade à noite, 1 universidade, 2 espaço, 3 vale. uPt/uPc: duas luzes soltas (posição, brilho no ar; cor). uSal: luz do teto do salão. uEng: o salão sendo engolido
 uDia:{value:0},uSol:{value:new T.Vector3(0,1,0)},uSoC:{value:new T.Color(1,.7,.4)},uHz:{value:new T.Color(.5,.4,.3)},uZe:{value:new T.Color(.1,.2,.4)},uPt:{value:[new T.Vector4(0,-99,0,0),new T.Vector4(0,-99,0,0)]},uPc:{value:[new T.Color(0,0,0),new T.Color(0,0,0)]},uSal:{value:new T.Color(0,0,0)},uEng:{value:0},uCra:{value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]}};
export const LUG={n:0,perto:null,chao:null,assento:null};// lugar em que o herói está
// salão do experimento (mesmas medidas aqui e em campus.js)
export const SAL={x:20,z0:-46,z1:0,h:14};
// apagão: uApg = centro (x,z), raio e força; uVol = raio em que a luz já voltou
export const APG=`uniform vec4 uApg;uniform float uVol;float ap(vec3 p){if(uApg.w<.001)return 1.;float d=length(p.xz-uApg.xy);float o=uApg.w*smoothstep(uApg.z,uApg.z-16.,d)*smoothstep(uVol-7.,uVol+1.,d);float e=(d-uVol)/7.,c=uVol>0.?exp(-e*e)*uApg.w*.55:0.;return 1.-o*.965+c;}float melZ(vec3 p){if(uApg.w<.001)return 0.;float d=length(p.xz-uApg.xy);return uApg.w*smoothstep(uApg.z+4.,uApg.z-30.,d)*smoothstep(uVol-9.,uVol+2.,d);}`;
export function luzes(){const w=84,h=66,d=20,H=30,A=new Uint16Array(w*h*d*4),f=T.DataUtils.toHalfFloat;let k=0;
 for(let y=0;y<d;y++)for(let z=0;z<h;z++)for(let x=0;x<w;x++){const X=(x+.5)/w*BX,Z=(z+.5)/h*BZ,Y=(y/(d-1))**1.6*H;let a=0,vx=0,vy=0,vz=0;
  for(const p of POSTES){const dx=volta(p.x+p.r*(p.e?0:.45)-X,BX),dz=volta(p.z+p.r*(p.e?.45:0)-Z,BZ),dy=ALTP-Y,r2=dx*dx+dz*dz+dy*dy+.35;if(r2>1100)continue;const r=Math.sqrt(r2),I=30/r2*(dy>0?1:.42+.58*Math.exp(dy*.9))*suav(33,20,r);a+=I;vx+=I*dx/r;vy+=I*dy/r;vz+=I*dz/r}
  const fx=Math.max(0,Math.abs(volta(X,BX))),fz=Math.abs(volta(Z,BZ)),vit=.34*Math.exp(-Math.max(0,Y-1)*.45)*(Math.exp(-Math.max(0,RUA-fx)*.42)*(fx<RUA+.5?1:0)+Math.exp(-Math.max(0,RUA-fz)*.42)*(fz<RUA+.5?1:0));a+=vit;
  A[k++]=f(vx);A[k++]=f(vy);A[k++]=f(vz);A[k++]=f(a)}
 const t=new T.Data3DTexture(A,w,h,d);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uLuz.value=t}
// luzes coloridas da cidade (vitrines, letreiros, arandelas, praças) num mapa de 1 m por ponto
const LC=new Float32Array(PX*PZ*3);
export function derrama(x,z,nx,nz,r,cor){const x0=Math.floor(x),z0=Math.floor(z),R=Math.ceil(r);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const dx=x0+i+.5-x,dz=z0+j+.5-z,d=Math.hypot(dx,dz);if(d>r)continue;const fr=nx||nz?suav(-1.1,.5,dx*nx+dz*nz):1,k=(1-d/r)**2/(1+d*d*.10)*fr;if(k<=0)continue;const o=((((z0+j)%PZ)+PZ)%PZ*PX+(((x0+i)%PX)+PX)%PX)*3;LC[o]+=cor[0]*k;LC[o+1]+=cor[1]*k;LC[o+2]+=cor[2]*k}}
export function coresProntas(){const D=new Uint8Array(PX*PZ*4);for(let i=0;i<PX*PZ;i++){for(let e=0;e<3;e++)D[i*4+e]=Math.min(255,Math.sqrt(Math.min(LC[i*3+e],4)/4)*255);D[i*4+3]=255}const t=new T.DataTexture(D,PX,PZ);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uCo.value=t}
export const GLV='varying vec3 vWP;',GLVF='vWP=(modelMatrix*QQ vec4(transformed,1.)).xyz;';
export const GLF=APG+`varying vec3 vWP;uniform highp sampler3D uLuz;uniform sampler2D uCo;uniform float uT,uPul,uNeb,uPas,uDia;uniform vec3 uHer,uSol,uSoC,uHz,uZe,uSal;uniform vec4 uPt[2];uniform vec3 uPc[2];
float salao(vec3 p){if(uDia>1.5)return 0.;return smoothstep(20.3,19.7,abs(p.x))*smoothstep(.3,-.3,p.z)*smoothstep(-46.3,-45.7,p.z)*smoothstep(14.2,13.6,p.y);}
const vec3 CPOSTE=vec3(1.,.665,.36);
float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(vec3(i,1.)),hs(vec3(i+vec2(1,0),1.)),f.x),mix(hs(vec3(i+vec2(0,1),1.)),hs(vec3(i+1.,1.)),f.x),f.y);}
vec4 luzEm(vec3 p){if(uDia>.5)return vec4(0.);float y=pow(clamp(p.y/30.,0.,1.),.625);vec4 l=texture(uLuz,vec3(p.x/${BX}.,p.z/${BZ}.,y*.95+.025));return l*(1.-smoothstep(20.,30.,p.y))*ap(p);}
vec3 corEm(vec3 p){if(uDia>.5)return vec3(0.);vec3 c=texture2D(uCo,p.xz/vec2(${PX}.,${PZ}.)).rgb;return c*c*4.*exp(-p.y*p.y*.022)*ap(p);}
// neblina com volume: soma a luz que atravessa o ar entre a câmera e o ponto
// brilho de uma luz solta no ar, somado ao longo do olhar
vec3 halo(vec4 q,vec3 c,vec3 v,float D){if(q.w<.0001)return vec3(0.);vec3 o=cameraPosition-q.xyz;float b=dot(o,v),h=sqrt(max(dot(o,o)-b*b,.05));return c*q.w*(atan((D+b)/h)-atan(b/h))/h;}
vec4 nevoa(vec3 p){vec3 v=p-cameraPosition;float D=length(v),L=min(D,52.);v/=max(D,.01);
 if(uDia>.5){vec3 s=halo(uPt[0],uPc[0],v,D)+halo(uPt[1],uPc[1],v,D);if(uDia>1.5&&uDia<2.5)return vec4(s,1.);float y=max(p.y,0.)*.5+max(cameraPosition.y,0.)*.5,o=uNeb*D*.0027*exp(-y*.028)*(1.-.75*salao(p)),a=max(dot(v,uSol),0.);a*=a;vec3 c=mix(uHz,uSoC*.55,a*a*.6*(uDia>2.5?.5:1.));return vec4(s+c*(1.-exp(-o)),exp(-o));}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(floor(uT*60.),64.),vec2(.06711056,.00583715)))),od=0.,a=0.;vec3 s=vec3(0.);
 for(int i=0;i<8;i++){float fi=float(i);if(fi>=uPas)break;float b=L*pow((fi+1.)/uPas,1.7),t=mix(a,b,.42+j*.16);vec3 q=cameraPosition+v*t;float y=max(q.y,0.),bn=smoothstep(.25,.8,rn(q.xz*.055+vec2(uT*.05,uT*.03)));float de=uNeb*smoothstep(1.5,9.,t)*(.0034*exp(-y*.022)+.0165*exp(-y*.42)*(.12+1.25*bn));float w=de*(b-a);vec4 l=luzEm(q);s+=(CPOSTE*(min(max(l.a-.55,0.),7.)*.36+.035)+corEm(q)*.26+vec3(.050,.082,.112))*w*exp(-od);od+=w;a=b;}
 float r=max(D-52.,0.),y=max(p.y,0.)*.6+max(cameraPosition.y,0.)*.4;float o2=uNeb*r*(.0013*exp(-y*.012)+.0030*exp(-y*.055));vec3 cl=mix(vec3(.030,.052,.072),vec3(.092,.086,.084),exp(-y*.022));s+=cl*(1.-exp(-o2))*exp(-od);return vec4(s,exp(-od-o2));}
// luz dos postes: difusa + brilho (rugosidade PBR)
void luzRua(vec3 p,vec3 n,vec3 v,vec3 alb,float rg,float f0,float ao,inout vec3 dif,inout vec3 esp){vec4 l=luzEm(p+n*.35);float m=length(l.xyz)+1e-4;vec3 d=l.xyz/m;float E=l.a*.20*ao+max(0.,dot(n,l.xyz))*.85;dif+=alb*CPOSTE*E*.62;{vec3 co=corEm(vec3(p.x+n.x*1.1,p.y,p.z+n.z*1.1));dif+=alb*co*(.62+.25*n.y);esp+=co*f0*3.*(1.-rg)*(1.-rg)*ao*pow(clamp(1.-dot(n,v),0.,1.),2.);// luz que volta do chão iluminado
 float ch=(.55-.45*n.y)*exp(-p.y*.16)*ao;dif+=alb*(CPOSTE*vec3(1.,.93,.85)*min(luzEm(vec3(p.x+n.x*1.5,.6,p.z+n.z*1.5)).a,3.)*.085+corEm(vec3(p.x+n.x*2.,0.,p.z+n.z*2.))*.22)*ch;}vec3 h=normalize(d+v);float a=max(rg*rg,.02),nh=max(dot(n,h),0.),q=nh*nh*(a*a-1.)+1.,D=a*a/(3.14*q*q),fr=f0+(1.-f0)*pow(clamp(1.-dot(v,h),0.,1.),5.);esp+=CPOSTE*m*min(D,30.)*fr*.30*max(dot(n,d),0.)*ao;
 float dh=length(p-uHer);dif+=alb*vec3(.08,.42,.9)*uPul*max(0.,.35+.65*dot(n,normalize(uHer-p)))/(1.+dh*dh*.35);
 if(uDia>.5){for(int i=0;i<2;i++){vec3 L=uPt[i].xyz-p;float r2=dot(L,L);L*=inversesqrt(max(r2,.01));vec3 c=uPc[i]/(1.+r2*.045);float nl=max(dot(n,L),0.);dif+=alb*c*(.18+.82*nl)*ao;vec3 H_=normalize(L+v);float n2=max(dot(n,H_),0.),q2=n2*n2*(a*a-1.)+1.;esp+=c*min(a*a/(3.14*q2*q2),30.)*f0*.8*nl*ao;}
  float sl=salao(p);if(sl>.01){vec2 g=abs(fract(p.xz/vec2(8.,7.6)+.5)-.5);float po=smoothstep(.75,.0,length(g)),d_=.50+.50*n.y;dif+=alb*uSal*sl*ao*(.22+d_*(.35+.75*po));vec3 r=reflect(-v,n);float tr=smoothstep(.30,.0,abs(fract((p.x+r.x*(13.-p.y)/max(r.y,.08))/8.+.5)-.5));esp+=uSal*sl*step(.08,r.y)*tr*(1.-rg)*(1.-rg)*(f0+(1.-f0)*.12*fr);}}}
`;
// neblina noturna: azul no alto, brilho quente perto do chão
export const NEBL=`#ifdef USE_FOG
{vec3 lm=gl_FragColor.rgb;{uvec3 q=floatBitsToUint(lm)&uvec3(0x7f800000u);if(q.x==0x7f800000u||q.y==0x7f800000u||q.z==0x7f800000u)lm=vec3(.02);}gl_FragColor.rgb=clamp(lm,0.,24.);vec4 nv=nevoa(vWP);gl_FragColor.rgb=gl_FragColor.rgb*nv.a+nv.rgb;}
#endif`;
// mel derramado: poças grossas no chão e escorridos nas paredes, com brilho de caramelo
const MEL=`{float M=melZ(vWP);if(M>.01){vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz),gn=normalize(cross(dFdx(vWP),dFdy(vWP)));float k,al,ch=step(.7,abs(gn.y));
 if(ch>.5){vec2 q=vWP.xz;float n=rn(q*.21+3.)*.55+rn(q*.62+uT*.012)*.32+rn(q*2.1)*.13;al=n-(1.02-.62*M);k=smoothstep(.0,.045,al);}
 else{bool lx=abs(gn.x)>abs(gn.z);float u=lx?vWP.z:vWP.x,ld=lx?step(0.,gn.x):2.+step(0.,gn.z),c=u*.62,i=floor(c),f=fract(c)-.5;float s0=hs(vec3(i,ld*3.+2.,1.)),y=vWP.y-.10*uT*(.4+s0),pe=9.+8.*s0,v=fract(y/pe+s0*7.),co=.18+.72*s0;float w=(.12+.26*hs(vec3(i,4.,s0)))*(1.+.25*sin(vWP.y*1.3+s0*20.));float e=smoothstep(co-.02,co+.10,v);float go=length(vec2(f*1.1,(v-co)*pe*.62))-w*1.15;al=max((w-abs(f))*e,-go*.8)-(1.-M)*.4;k=smoothstep(.0,.05,al)*step(.30,hs(vec3(i,9.,2.)))*smoothstep(46.,22.,vWP.y)*smoothstep(.55,.12,fwidth(c)*3.);}
 if(k>.003){float es=smoothstep(.0,.22,al);vec3 cm=mix(vec3(.36,.135,.010),vec3(.115,.030,.0025),es)*(.75+.5*rn(vWP.xz*1.7+vWP.y));diffuseColor.rgb=mix(diffuseColor.rgb,cm,k*.94);roughnessFactor=mix(roughnessFactor,.07,k);metalnessFactor*=1.-k;vec3 g=vec3(dFdx(al),dFdy(al),0.);vec3 ta=dFdx(-vViewPosition),tb=dFdy(-vViewPosition);vec3 bo=-(normalize(ta+1e-6)*g.x+normalize(tb+1e-6)*g.y)*smoothstep(.16,.0,al)*3.2;vec3 gv=normalize((viewMatrix*vec4(gn,0.)).xyz);normal=normalize(mix(normal,normalize(gv+clamp(bo,vec3(-.7),vec3(.7))),k));xE*=1.-.93*k;float fr=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);xM=k*(vec3(.055,.019,.0015)*(1.25-.9*es)+vec3(.26,.13,.03)*fr*.5);}}}`;
// aplica a luz dos postes e a neblina em qualquer material padrão
export function liga(m,o={}){const k=o.k||'x';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader=GLV+(o.vp||'')+'\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_INSTANCING\n vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\n vWP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n'+(o.v||''));
  let f=s.fragmentShader;const t=(a,b)=>{if(!f.includes(a))throw new Error('trecho '+a);f=f.replace(a,b)};
  t('#include <common>','#include <common>\n'+GLF+(o.fp||'')+'vec3 xE=vec3(0.);float xAO=1.;vec3 xN,xM=vec3(0.);');
  if(o.cor)t('#include <map_fragment>',o.cor);if(o.rug)t('#include <roughnessmap_fragment>',o.rug);if(o.met)t('#include <metalnessmap_fragment>',o.met);if(o.nor)t('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.nor+(o.apg?MEL:''));
  t('#include <aomap_fragment>',`#include <aomap_fragment>
  {vec3 wN=normalize((vec4(normal,0.)*viewMatrix).xyz),wV=normalize(cameraPosition-vWP);reflectedLight.indirectDiffuse*=xAO;if(uDia>.5){float si=mix(1.,.30,salao(vWP));reflectedLight.indirectDiffuse*=si;reflectedLight.indirectSpecular*=si;}reflectedLight.indirectSpecular*=mix(1.,xAO,.8);luzRua(vWP,wN,wV,diffuseColor.rgb*(1.-metalnessFactor),roughnessFactor,mix(.04,.6,metalnessFactor),xAO,reflectedLight.directDiffuse,reflectedLight.directSpecular);${o.luz||''}}`);
  t('#include <opaque_fragment>','outgoingLight=clamp(outgoingLight,vec3(0.),vec3(4.5));outgoingLight+=clamp(xE,vec3(0.),vec3(14.))'+(o.apg?'*ap(vWP)+xM':'')+';'+(o.fim||'')+'\n#include <opaque_fragment>');t('#include <fog_fragment>',NEBL);s.fragmentShader=f};m.customProgramCacheKey=()=>k;return m}
// versão leve para longe: junta os vértices de cada cubinho
export function leve(g,cel){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U_=g.attributes.uv,I=g.index.array,M=new Map(),id=new Uint32Array(P.count),p=[],n=[],c=[],u=[],k=[];for(let i=0;i<P.count;i++){const lz=C&&C.getX(i)>1.2?1:0,nn=[N.getX(i),N.getY(i),N.getZ(i)],ax=nn.reduce((a,v,j)=>Math.abs(v)>Math.abs(nn[a])?j:a,0),ch=[0,1,2].map(j=>Math.round(P.array[i*3+j]/cel)).join()+','+ax+(nn[ax]>0)+lz+(C?Math.round(C.getX(i)*3)+'_'+Math.round(C.getZ(i)*3):'');let t=M.get(ch);if(t==null){t=p.length/3;M.set(ch,t);p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(...nn);u.push(U_.getX(i),U_.getY(i));if(C)c.push(C.getX(i),C.getY(i),C.getZ(i));k.push(1)}else for(let j=0;j<3;j++){p[t*3+j]=(p[t*3+j]*k[t]+P.array[i*3+j])/(k[t]+1)}k[t]++;id[i]=t}
 const ix=[],V=new Set();for(let i=0;i<I.length;i+=3){const a=id[I[i]],b=id[I[i+1]],d=id[I[i+2]];if(a===b||b===d||a===d)continue;const h=[a,b,d].sort((x,y)=>x-y).join();if(V.has(h))continue;V.add(h);ix.push(a,b,d)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(C)o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.setIndex(ix);return o}
export function geo(p,h,o={}){const g=new T.BufferGeometry(),b=p.b,n=h.nv,q=new Uint16Array(b,h.p,n*3),v=new Float32Array(n*3);for(let i=0;i<n*3;i++)v[i]=q[i]/65535*h.sp+h.lo[i%3];g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,h.n,n*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,h.u,n*2),2,true));
 if(h.c!=null){const c=new Uint8Array(b,h.c,n*3),w=new Float32Array(n*3);for(let i=0;i<n*3;i++)w[i]=c[i]/63;g.setAttribute('color',new T.BufferAttribute(w,3))}
 g.setIndex(new T.BufferAttribute(new Uint16Array(b,h.i,h.ni),1));return g}
