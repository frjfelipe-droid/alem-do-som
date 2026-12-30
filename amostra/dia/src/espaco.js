// sair da Terra: o ar rareia, a cidade some na névoa e a Terra vira um globo embaixo dele. Sem corte nem tela preta
import {T,U,LUG,cl,mix,suav,liga} from '../../src/base.js';
import {PX,PZ,NIV} from './planta.js';
import {TX} from './predios.js';
import {L as SOL,HR,CEUX} from './luz.js';
export const YE=900,RT=1800,RL=420;// altura em que troca; raio da Terra e da Lua (em metros do jogo)
const DM=9000,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const ES={on:0,a:0,k:0,T:V(),L:V(),chegou:0};let lua,esconde=[],cena,sol,W=V(),q=V();
const u={uEs:{value:0},uEk:{value:0},uTe:{value:V(0,-RT,0)},uTd:{value:null},uTn:{value:null},uMt:{value:new T.Matrix3()},uPx:{value:.002}};
CEUX.u=u;CEUX.fp=`uniform float uEs,uEk,uPx;uniform vec3 uTe;uniform sampler2D uTd,uTn;uniform mat3 uMt;
float h3(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+11.7;a*=.5;}return s;}
vec3 estrelas(vec3 v){vec3 c=vec3(0.);for(int k=0;k<3;k++){float s=70.+float(k)*85.;vec3 q=v*s,i=floor(q),f=fract(q)-.5;float h=h3(i+float(k)*19.);if(h>.962){vec3 o=vec3(h3(i+3.),h3(i+5.),h3(i+7.))-.5;float r=length(f-o*.6),m=h3(i+11.);m*=m;c+=mix(vec3(1.,.72,.48),vec3(.62,.78,1.),h3(i+13.))*(1.-smoothstep(0.,.15,r))*(.35+4.*m*m)*(.85+.15*sin(uT*2.+h*900.));}}
 float b=dot(v,normalize(vec3(.35,.62,-.62))),g=exp(-b*b*11.);if(g>.01){float n=f3(v*3.1),m=f3(v*7.3+4.);c+=mix(vec3(.10,.12,.21),vec3(.34,.22,.17),n)*g*smoothstep(.28,.72,n)*(.35+m)*1.1;c*=1.-.75*g*smoothstep(.48,.68,f3(v*4.7+9.));}return c;}
vec3 espaco(vec3 v){float R=${RT}.,ls=max(dot(v,uSol),0.);vec3 e=estrelas(v)+vec3(1.,.96,.90)*(smoothstep(.99955,.99975,ls)*18.+pow(ls,2200.)*2.4+pow(ls,260.)*.55+pow(ls,30.)*.07);
 vec3 o=-uTe;float b=dot(o,v),D2=dot(o,o),D=b*b-D2+R*R,pe=sqrt(max(D2-b*b,0.)),al=.045*R;if(b<0.){vec3 q=normalize(o-v*b);float so=dot(q,uSol),x=(pe-R)/al,at=x>0.?exp(-x*3.4):0.;e=e*(1.-at*.92)+mix(vec3(1.,.36,.10),vec3(.20,.50,1.15),smoothstep(-.06,.30,so))*at*smoothstep(-.26,.40,so)*1.5;}
 if(D>0.&&b<0.){float t=max(-b-sqrt(D),0.);vec3 n=normalize(o+v*t),m=uMt*n;vec2 q=vec2(atan(-m.z,m.x)/6.28319+.5,.5+asin(clamp(m.y,-1.,1.))/3.14159);float l=max(0.,log2(t*uPx/R/6.28319*float(textureSize(uTd,0).x)/max(.35,-dot(n,v))));vec3 c=textureLod(uTd,q,l).rgb;c=c*c*(.75+.45*c);vec3 w=textureLod(uTn,q,max(l-1.,0.)).rgb;float nu=smoothstep(.10,.85,textureLod(uTn,q+vec2(uT*.00012,0.),max(l-1.,0.)).g),di=dot(n,uSol),lz=smoothstep(-.10,.25,di)*(max(di,0.)*.9+.10);
  float ns=smoothstep(.10,.85,textureLod(uTn,q+vec2(.0012,.0008)+vec2(uT*.00012,0.),max(l,1.)).g);vec3 so=mix(vec3(1.35,.66,.32),vec3(1.12,1.06,1.),smoothstep(0.,.35,di));vec3 k=c*1.9*lz*so*(1.-.45*ns);vec3 h=normalize(uSol-v);float nh=max(dot(n,h),0.),mr=1.-smoothstep(.35,.6,w.b);k+=so*mr*(1.-nu)*(pow(nh,90.)*.55+pow(nh,18.)*.05)*step(0.,di)*2.;
  k=mix(k,vec3(.95,.97,1.)*so*(lz*1.25+.004),nu*.94);k+=vec3(1.,.62,.26)*w.r*w.r*1.7*(1.-.8*nu)*(1.-smoothstep(-.12,.06,di));float fr=clamp(1.+dot(n,v),0.,1.),dy=smoothstep(-.18,.35,di);k=mix(k,mix(vec3(.95,.36,.12),vec3(.24,.50,1.),smoothstep(-.05,.32,di))*dy*.95,fr*fr*.75+.05);e=k;}
 return e;}`;
// k do ar de cima: escurece ainda dentro da cidade
CEUX.m='if(uEk>.001||uEs>.001){c=mix(c,espaco(v),max(uEs,uEk*smoothstep(.02,.65,v.y)));}';
const img=(im,s)=>{const t=new T.Texture(im);t.flipY=false;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
const abre=async(f,w)=>createImageBitmap(await(await fetch('dia/arte/'+f)).blob(),{colorSpaceConversion:'none',imageOrientation:'flipY',...(w?{resizeWidth:w,resizeHeight:w/2,resizeQuality:'high'}:{})});
export async function montaEspaco(o){({cena,sol}=o);const[a,b,c]=await Promise.all([abre('terra.webp',o.leve?2048:0),abre('terra_b.webp'),abre('lua.webp')]);u.uTd.value=img(a);u.uTn.value=img(b);const tl=img(c);tl.anisotropy=4;for(const t of[u.uTd.value,u.uTn.value,tl])o.re.initTexture(t);
 // o Brasil fica embaixo da cidade: para cima (y) aponta para a latitude e a longitude dali
 {const la=-14*Math.PI/180,lo=-51*Math.PI/180,up=V(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)),no=V(0,1,0).addScaledVector(up,-up.y).normalize(),le=no.clone().cross(up);u.uMt.value.set(le.x,up.x,-no.x,le.y,up.y,-no.y,le.z,up.z,-no.z)}
 lua=new T.Mesh(new T.SphereGeometry(RL,128,96),liga(new T.MeshStandardMaterial({roughness:1}),{k:'lua',u:{...TX,uLu:{value:tl}},vp:'varying vec3 vO;',v:'vO=position;',fp:'uniform sampler2D uLu;uniform highp sampler2DArray dCor,dNor;varying vec3 vO;vec3 tl3(sampler2DArray t,vec3 p,vec3 w,float l){return texture(t,vec3(p.zy,l)).rgb*w.x+texture(t,vec3(p.xz,l)).rgb*w.y+texture(t,vec3(p.xy,l)).rgb*w.z;}vec4 gL;',
  cor:'{vec3 n=normalize(vO),w=abs(n);w*=w;w*=w;w/=w.x+w.y+w.z;vec2 q=vec2(atan(-n.z,n.x)/6.28319+.5,.5+asin(clamp(n.y,-1.,1.))/3.14159);float D=length(cameraPosition-vWP),l=max(0.,log2(D*.0016/420./6.28319*2048.));vec3 m=textureLod(uLu,q,l).rgb;gL.xy=(m.gb-.5)*2.;float pe=1.-smoothstep(30.,320.,D);vec3 a=tl3(dCor,vO/3.1,w,22.),b=tl3(dCor,vO/17.,w,22.);float d=mix(1.,dot(a,vec3(.33))/.34,.65*pe)*mix(1.,dot(b,vec3(.33))/.34,.45*(1.-smoothstep(200.,900.,D)));vec2 r=(tl3(dNor,vO/3.1,w,22.).rg-.5)*2.;gL.zw=r*pe*1.1;diffuseColor.rgb=vec3(.60,.585,.565)*m.r*m.r*1.75*clamp(d,.35,1.7);}',rug:'float roughnessFactor=1.;',
  nor:'{vec3 n=normalize(vO),e=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.)),s=cross(n,e);normal=normalize((viewMatrix*vec4(normalize(n-e*(gL.x*.9+gL.z*.6)+s*(gL.y*.9+gL.w*.6)),0.)).xyz);}',luz:'reflectedLight.indirectSpecular*=0.;reflectedLight.directSpecular*=0.;reflectedLight.indirectDiffuse=diffuseColor.rgb*vec3(.030,.036,.048);'}));lua.receiveShadow=true;lua.visible=false;lua.frustumCulled=false;cena.add(lua);
 // sem pontinhos soltos passando: pareciam neve (pedido do dono)
 }
// posição da Lua: do lado oposto ao sol, para ficar bem iluminada
function entra(H,fica){ES.on=1;ES.chegou=0;ES.T.set(H.p.x,H.p.y-RT-1,H.p.z);const a=Math.atan2(SOL.x,SOL.z)+2.25;ES.L.set(H.p.x+Math.sin(a)*3000,H.p.y+1500,H.p.z+Math.cos(a)*3000);lua.position.copy(ES.L);const F=new Set(fica);esconde=cena.children.filter(o=>o.visible&&!F.has(o)&&!o.isLight);for(const o of esconde)o.visible=false;lua.visible=true;U.uDia.value=7}
function sai(H){ES.on=0;H.p.set(H.p.x,YE-2,H.p.z);H.v.y=Math.min(H.v.y,-20);for(const o of esconde)o.visible=true;esconde=[];lua.visible=false;U.uDia.value=6}
const X=(x,z)=>{const dx=x-ES.L.x,dz=z-ES.L.z,r=RL*RL-dx*dx-dz*dz;return r>0?ES.L.y+Math.sqrt(r):-1e5};
export const chaoEspaco=(x,z,y)=>{const h=X(x,z);return y>ES.L.y?h:-1e5};
// a cada quadro, depois do voo. fica: o que continua à vista lá em cima. Devolve 1 quando troca de lugar
export function passoEspaco(dt,H,fica,A){let t=0;{const v=H.v.length();if(v>H.vmax)H.v.multiplyScalar(H.vmax/v)}if(!ES.on){if(H.p.y>YE){entra(H,fica());t=1}}else{q.copy(H.p).sub(ES.T);const d=q.length();
  if(d<RT-2){const y=H.p.y;sai(H);A&&A(H.p.y-y);t=1}
  else{q.divideScalar(d);if(d>RT+DM){H.p.copy(ES.T).addScaledVector(q,RT+DM);const v=H.v.dot(q);if(v>0)H.v.addScaledVector(q,-v)}
   q.copy(H.p).sub(ES.L);const l=q.length(),m=RL+.05;{/* freia ao chegar perto, para dar para pousar */const s=l-RL,v=H.v.length(),mx=16+Math.max(0,s)*.75;if(v>mx&&s<140&&(H.v.dot(q)<0||H.est!=='voo'))H.v.multiplyScalar(mix(1,mx/v,1-Math.exp(-9*dt)))}if(l<m&&l>1){q.divideScalar(l);if(H.p.y<=ES.L.y||q.y<.5||H.est==='voo'){H.p.copy(ES.L).addScaledVector(q,m);const v=H.v.dot(q);if(v<0)H.v.addScaledVector(q,-v)}ES.chegou=1}}}
 ES.a=ES.on?Math.max(0,H.p.distanceTo(ES.T)-RT):0;const y=ES.on?YE+ES.a:H.p.y;ES.y=y;u.uEk.value=suav(300,YE,y)*.72;u.uEs.value=ES.on?suav(0,520,ES.a):0;ES.k=suav(300,1300,y);return t}
// luz e câmera lá em cima (depois de passoTempo, antes de pintar)
export function luzEspaco(cam,H,alt){const y=ES.y;u.uPx.value=2*Math.tan(cam.fov*Math.PI/360)/Math.max(alt,200);cam.far=ES.on?16000:2600;cam.updateProjectionMatrix();if(!ES.on){if(y>380)U.uNeb.value+=42*suav(380,YE-30,y)**2;return}
 u.uTe.value.copy(ES.T).sub(cam.position);const k=u.uEs.value;U.uNeb.value=42*(1-suav(40,520,ES.a))**2;U.uHz.value.setRGB(...HR.hz);const s=suav(0,900,ES.a);sol.color.setRGB(mix(HR.cor[0],1,s),mix(HR.cor[1],.95,s),mix(HR.cor[2],.88,s));sol.intensity=mix(HR.f,4.6,s);U.uSoC.value.setRGB(mix(HR.sc[0],1.7,s),mix(HR.sc[1],1.6,s),mix(HR.sc[2],1.5,s));cena.environmentIntensity=mix(HR.am,.42,s);}
export const voltaCor=()=>sol.color.setRGB(...HR.cor);
