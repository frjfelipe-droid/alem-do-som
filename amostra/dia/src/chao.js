// chão da ilha: rua, calçada, parque e a beira do rio
import {T,U,liga} from '../../src/base.js';
import {PX,PZ,LX,RUZ,AVE,NIV,COL} from './planta.js';
import {Mal,TX,CAM} from './predios.js';
const GRA=`vec3 grama(vec2 w,float gr){vec2 q=mat2(.8,.6,-.6,.8)*w;vec3 c=texture(dCor,vec3(q/2.3,21.)).rgb*.6+texture(dCor,vec3(w/5.1,21.)).rgb*.6;float l=dot(c,vec3(.33));c=mix(c,vec3(l)*vec3(.78,1.28,.42),.45)*(.55+.72*gr);return c*mix(vec3(.42,.47,.40),vec3(.60,.50,.34),smoothstep(.58,.85,rn(w*.19+4.)));}`;
const SEC=`uniform highp sampler2DArray dCor,dNor,dOrm;${GRA}flat varying float vK;varying vec3 vNw;float gRg;vec2 gNr;
float ave(float x){float a=min(abs(x-${AVE[0]}.),abs(x-${AVE[1]}.));return min(a,min(abs(x-${AVE[2]}.),abs(x-${AVE[3]}.)));}`;
const COR=`{vec2 w=vWP.xz;vec2 l=vec2(w.x-${PX}.*floor(w.x/${PX}.),w.y-${RUZ}.*floor(w.y/${RUZ}.));float ax=ave(l.x),az=abs(l.y-9.);vec3 c;vec3 n;vec3 o;float gr=rn(w*.13)*.6+rn(w*.51)*.4,fi=rn(w*2.7)*.5+rn(w*7.)*.5;gRg=.9;
 if(vK<.5){// rua: asfalto gasto, remendos, óleo no meio da faixa e pintura descascada
  c=texture(dCor,vec3(w/3.1,17.)).rgb;n=texture(dNor,vec3(w/3.1,17.)).rgb;vec3 c2=texture(dCor,vec3(w/4.3+.3,25.)).rgb;float re=smoothstep(.56,.60,rn(floor(w/vec2(2.7,4.1))*7.1+3.)*step(.12,fract(w.x/2.7))*step(.05,fract(w.y/4.1)));c=mix(c,c2*.85,smoothstep(.42,.66,gr));c=mix(c,vec3(.040,.040,.043),re*.45);n=mix(n,texture(dNor,vec3(w/4.3+.3,25.)).rgb,smoothstep(.42,.66,gr));
  float na=step(az,5.),nx=step(ax,7.);float fx=nx>.5&&na<.5?l.x:l.y;float lat=nx>.5?abs(abs(ax-2.4)-.0):abs(az-2.);c*=1.-.22*(1.-smoothstep(.2,1.3,lat))*(.5+gr);c*=.80+.42*fi*gr+.1;
  float p=0.;if(nx>.5&&az>5.2){// avenida
    float s=step(abs(fract(vWP.x/1.15)-.5),.27);p=max(p,s*step(5.7,az)*step(az,8.5)*step(ax,6.6));p=max(p,step(abs(az-9.9),.2)*step(ax,6.8));if(az>11.)p=max(p,step(ax,.065)*step(fract(l.y/9.),.36));if(az>11.)p=max(p,step(abs(ax-4.75),.05));}
  else if(na>.5&&ax>7.2){float s=step(abs(fract(vWP.z/1.15)-.5),.27);p=max(p,s*step(7.8,ax)*step(ax,10.4)*step(az,4.6));p=max(p,step(abs(ax-11.6),.2)*step(az,4.8));}
  p*=smoothstep(.16,.44,fi*.6+gr*.55);c=mix(c,vec3(.52,.51,.48),p*.86);gRg=mix(.86,.62,p);gNr=(n.rg-.5)*2.*1.1;
  // junto do meio-fio, sujeira
  float mf=min(abs(ax-7.)+(1.-nx)*9.,abs(az-5.)+(1.-na)*9.);c*=mix(.62,1.,smoothstep(0.,.8,mf));}
 else if(vK<1.5){// calçada de placas
  c=texture(dCor,vec3(w/3.,18.)).rgb;n=texture(dNor,vec3(w/3.,18.)).rgb;c=mix(c,vec3(dot(c,vec3(.33))),.4)*(.70+.5*gr);c*=.86+.2*fi;vec2 g=floor(w/1.5);c*=.88+.24*hs(vec3(g,5.));float ch=smoothstep(.70,.76,rn(w*5.3)*rn(w*1.3+9.)*1.6);c*=1.-.20*ch;gNr=(n.rg-.5)*2.;gRg=.85;}
 else if(vK<2.5){// gramado com terra nos cantos
  vec2 q=mat2(.8,.6,-.6,.8)*w;c=grama(w,gr);n=texture(dNor,vec3(q/2.3,21.)).rgb;gNr=(n.rg-.5)*2.6;}
 else if(vK<3.5){c=texture(dCor,vec3(w/2.6,22.)).rgb*(.62+.35*gr);n=texture(dNor,vec3(w/2.6,22.)).rgb;gNr=(n.rg-.5)*2.;}
 else{// muro do cais e meio-fio
  vec2 q=abs(vNw.x)>.5?vWP.zy:vWP.xy;c=texture(dCor,vec3(q/2.4,22.)).rgb*(.55+.35*gr);n=texture(dNor,vec3(q/2.4,22.)).rgb;gNr=(n.rg-.5)*2.;float um=(1.-smoothstep(-.9,.6,vWP.y));c*=mix(vec3(1.),vec3(.25,.30,.20),um);gRg=mix(.85,.4,um);}
 diffuseColor.rgb=c;xAO=1.;}`;
export const matChao=liga(new T.MeshStandardMaterial(),{k:'diaC',u:TX,vp:'attribute float aK;flat varying float vK;varying vec3 vNw;',v:'vK=aK;vNw=normal;',fp:SEC,cor:COR,rug:'float roughnessFactor=gRg;',nor:'{vec3 nn=normalize(vNw),tg=abs(nn.y)>.7?vec3(1.,0.,0.):normalize(vec3(nn.z,0.,-nn.x)),bt=abs(nn.y)>.7?vec3(0.,0.,-1.):vec3(0.,1.,0.);normal=normalize((viewMatrix*vec4(normalize(nn+tg*gNr.x+bt*gNr.y),0.)).xyz);}'});
const PE=[];
export function montaChao(cena){const P=[],N=[],K=[],I=[],q=(a,b,c,d,n,k)=>{const i=P.length/3;P.push(...a,...b,...c,...d);for(let e=0;e<4;e++){N.push(...n);K.push(k)}I.push(i,i+1,i+2,i,i+2,i+3)},h=(x0,x1,z0,z1,y,k)=>q([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],k),
  ilha=(x0,x1,z0,z1,k)=>{const y=.16,c=.5;/* calçada com os cantos cortados */const V=[[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]];h(x0+c,x1-c,z0,z1,y,k);h(x0,x0+c,z0+c,z1-c,y,k);h(x1-c,x1,z0+c,z1-c,y,k);for(const[a,b,o]of[[V[7],V[0],[x0+c,z0+c]],[V[1],V[2],[x1-c,z0+c]],[V[3],V[4],[x1-c,z1-c]],[V[5],V[6],[x0+c,z1-c]]])q([o[0],y,o[1]],[b[0],y,b[1]],[a[0],y,a[1]],[o[0],y,o[1]],[0,1,0],k);for(let i=0;i<8;i++){const a=V[i],b=V[(i+1)%8],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);q([b[0],0,b[1]],[a[0],0,a[1]],[a[0],y,a[1]],[b[0],y,b[1]],[dz/l,0,-dx/l],4)}};
 h(34,297,0,PZ,0,0);
 // parques e passeio dos dois lados
 for(const[a,b,c,d,e]of[[0,10,10,31,38],[319,330,319,300,293]]){h(a,b,0,PZ,.16,1);h(Math.min(c,d),Math.max(c,d),0,PZ,.16,2);h(Math.min(d,e),Math.max(d,e),0,PZ,.16,1)}for(const x of[38,293])q(x===38?[x,0,PZ]:[x,0,0],x===38?[x,0,0]:[x,0,PZ],x===38?[x,.16,0]:[x,.16,PZ],x===38?[x,.16,PZ]:[x,.16,0],[x===38?1:-1,0,0],4);
 q([0,-6,0],[0,-6,PZ],[0,.16,PZ],[0,.16,0],[-1,0,0],4);q([LX,-6,PZ],[LX,-6,0],[LX,.16,0],[LX,.16,PZ],[1,0,0],4);
 for(let c=0;c<3;c++)for(let r=0;r<5;r++){const x0=[52,132,213][c],x1=[118,199,279][c];ilha(x0,x1,r*RUZ+14,r*RUZ+RUZ+4,1)}
 // praça: gramado com caminhos em cruz
 {const X=COL[1],Z=2*RUZ+18,y=.18;const C=(x0,x1,z0,z1,k,yy=y)=>h(X+x0,X+x1,Z+z0,Z+z1,yy,k);for(const[a,b]of[[3,24],[33,54]])for(const[c,d]of[[4,28],[38,62]])C(a,b,c,d,2,.24);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aK',new T.Float32BufferAttribute(K,1));g.setIndex(I);g.computeBoundingSphere();
 // guarda-corpo do cais e bancos de pedra
 const m=new Mal(),fe=[.10,.105,.11];for(const x of[.35,LX-.35]){for(const y of[.55,.85,1.18])m.vg([x,y,0],[x,y,PZ],y>1?.035:.018,CAM.metal,fe);for(let z=0;z<PZ;z+=3)m.vg([x,.16,z],[x,1.2,z],.032,CAM.metal,fe)}const gg=m.geo();gg.computeBoundingSphere();
 return{g,gg,poe(matP){for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){const o=new T.Mesh(g,matChao);o.receiveShadow=true;o.userData={a,b};cena.add(o);PE.push(o);if(Math.abs(a)<2&&Math.abs(b)<2){const r=new T.Mesh(gg,matP);r.castShadow=b===0;r.userData={a,b,r:1};cena.add(r);PE.push(r)}}}}}
// tufos de grama em volta da câmera, só onde há gramado; abrem com quem passa e balançam no vento
let tufo;export function montaGrama(cena,leve){const N=leve?5200:10000,La=leve?26:32,P=[],K=[],I=[],h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};for(let b=0;b<6;b++){const a=b*1.05+h(b,1),r=.02+.10*h(b,2),cx=Math.sin(a*2.3)*r,cz=Math.cos(a*2.3)*r,w=.007+.004*h(b,3),t=.10+.09*h(b,4),i=P.length/3,le=.05+.07*h(b,5),dx=Math.cos(a),dz=Math.sin(a);for(const[u,y]of[[1,0],[.75,.55]])for(const s of[-1,1]){const l=le*y*y;P.push(cx+dx*s*w*u-dz*l,t*y,cz+dz*s*w*u+dx*l);K.push(y)}P.push(cx-dz*le,t,cz+dx*le);K.push(1);I.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)}
 const g=new T.InstancedBufferGeometry(),S=new Float32Array(N*4),n=new Float32Array(P.length);for(let i=0;i<n.length;i+=3)n[i+1]=1;for(let i=0;i<S.length;i++)S[i]=Math.random();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('aY',new T.Float32BufferAttribute(K,1));g.setAttribute('s',new T.InstancedBufferAttribute(S,4));g.setIndex(I);g.instanceCount=N;
 const m=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{k:'tufo',u:TX,vp:`attribute float aY;attribute vec4 s;uniform float uT;uniform vec3 uHer;varying float vY;varying vec3 vR;const float La=${La}.;`,fp:`uniform highp sampler2DArray dCor;varying float vY;varying vec3 vR;${GRA}`,cor:'{float gr=rn(vR.xy*.13)*.6+rn(vR.xy*.51)*.4;diffuseColor.rgb=grama(vR.xy,gr)*mix(.55,1.75,vY)*(.8+.4*vR.z);}',rug:'float roughnessFactor=.8;',nor:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*0.);',luz:'reflectedLight.indirectSpecular*=.15;reflectedLight.directSpecular*=.2;reflectedLight.directDiffuse+=diffuseColor.rgb*uSoC*vec3(1.2,1.1,.6)*pow(max(dot(-wV,uSol),0.),3.)*vY*solLonge(vWP+uSol*2.)*.8;'});
 const b=m.onBeforeCompile;m.onBeforeCompile=x=>{b(x);x.vertexShader=x.vertexShader.replace('#include <begin_vertex>',`vec2 rz=mod(s.xy*La-cameraPosition.xz,La)-La*.5+cameraPosition.xz;float X=rz.x-${PX}.*floor(rz.x/${PX}.),Z=rz.y-${PZ}.*floor(rz.y/${PZ}.);vec2 pc=vec2(X-${COL[1]}.,Z-${2*RUZ+18}.);float yb=.16,ok=max(step(10.15,X)*step(X,30.85),step(300.15,X)*step(X,318.85));if(max(step(3.15,pc.x)*step(pc.x,23.85),step(33.15,pc.x)*step(pc.x,53.85))*max(step(4.15,pc.y)*step(pc.y,27.85),step(38.15,pc.y)*step(pc.y,61.85))>.5){ok=1.;yb=.24;}
 float D=length(rz-cameraPosition.xz),es=ok*(.75+.7*s.z)*(1.-smoothstep(La*.34,La*.49,D+s.w*2.));float ca=cos(s.w*6.28),sa=sin(s.w*6.28);vec3 transformed=position*es;transformed.xz=mat2(ca,sa,-sa,ca)*transformed.xz;vec2 fo=rz-uHer.xz;float dh=length(fo)+.01,em=exp(-dh*dh*1.6)*(1.-smoothstep(.8,2.4,uHer.y-yb));transformed.xz+=(fo/dh*em*.20+vec2(sin(uT*1.7+rz.x*.7+rz.y*.4),cos(uT*1.4+rz.y*.6))*.018)*aY*aY*es;transformed.y*=1.-.6*em;transformed+=vec3(rz.x,yb,rz.y);vY=aY;vR=vec3(rz,s.z);`)};
 tufo=new T.Mesh(g,m);tufo.frustumCulled=false;tufo.receiveShadow=true;cena.add(tufo)}
export function andaChao(C){if(tufo){const x=((C.x%PX)+PX)%PX,z=((C.z%PZ)+PZ)%PZ,k=(a,b)=>x>a-16&&x<b+16;tufo.visible=C.y<11&&(k(10,31)||k(300,319)||k(COL[1]+3,COL[1]+54)&&z>2*RUZ+6&&z<2*RUZ+96)}const ia=Math.round((C.x-165)/PX),ib=Math.round((C.z-PZ/2)/PZ);for(const o of PE){o.position.set((ia+o.userData.a)*PX,0,(ib+o.userData.b)*PZ);if(o.userData.r)o.visible=C.y<60}}
