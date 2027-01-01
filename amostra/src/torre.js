// prédio destruído: o topo arrancado, andares e pilares à mostra, janelas estouradas, brasa na beirada e fogo por dentro. Usado no trailer e nas ruínas
import {T,liga} from './base.js';
import {TRI,NOR} from './portal.js';
import {mergeGeometries as junta} from 'three/addons/utils/BufferGeometryUtils.js';
const AN=3.5;let MA=null;
function geo(w,h,d){const L=[],cx=(a,b,c,x,y,z)=>{const g=new T.BoxGeometry(a,b,c);g.translate(x,y,z);L.push(g)};
 cx(w,h,.32,0,h/2,d/2);cx(w,h,.32,0,h/2,-d/2);cx(.32,h,d,w/2,h/2,0);cx(.32,h,d,-w/2,h/2,0);
 for(let y=AN;y<h;y+=AN)cx(w-.3,.30,d-.3,0,y,0);
 for(const x of[-.5,-.17,.17,.5])for(const z of[-.5,0,.5])cx(.55,h,.55,x*(w-1.6),h/2,z*(d-1.6));
 // paredes de dentro, para não ver através do prédio inteiro
 cx(w*.5,h,.2,-w*.1,h/2,0);cx(.2,h,d*.5,w*.12,h/2,-d*.1);
 const g=junta(L);g.deleteAttribute('uv');return g}
function mat(){return MA||(MA=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{k:'torreQ',vp:'varying vec3 vQ,vQN,vC;',v:'vQ=position;vQN=normal;vC=vec3(float(gl_InstanceID)*0.+modelMatrix[3].x,0.,modelMatrix[3].z);',fp:TRI+'varying vec3 vC;float xH=0.,gJ=0.;uniform vec3 uDi;',cor:`{vec3 p=vQ,n=abs(vQN);float se=vC.x*.137+vC.z*.071;
 // linha da quebra: cai para um lado, com degraus por andar
 float q=rn(p.xz*.11+se)*.62+rn(p.xz*.42+se*3.)*.26+rn(p.xz*1.7)*.12;float al=uDi.y*(.42+.62*q)+(rn(vec2(p.x+p.z,p.y)*.8+se)-.5)*2.6;if(p.y>al)discard;float bd=al-p.y;
 // mordidas na parede
 float mo=rn(vec2(p.x+p.z*1.3,p.y*.8)*.16+se*2.)*.7+rn(vec2(p.x-p.z,p.y)*.6+se)*.3,fa=step(.5,max(n.x,n.z))*step(.5*uDi.x-.4,max(abs(p.x),abs(p.z)*uDi.x/uDi.z));
 if(fa>.5&&mo>.66)discard;float bm=fa*smoothstep(.56,.66,mo);
 float u=n.x>.5?p.z:p.x;vec2 j=vec2(fract(u/2.6+.5)-.5,fract(p.y/3.5)-.56);vec2 id=vec2(floor(u/2.6+.5),floor(p.y/3.5));float ja=fa*step(abs(j.x),.31)*step(abs(j.y),.27),h=hs(vec3(id,se));
 if(ja>.5){float ca=rn(vec2(u,p.y)*3.+h*9.);if(h>.34||ca<.45)discard;gJ=1.;}
 float l=dot(tq(p*.34,vQN,17.),vec3(.33)),m=dot(tq(p*.11+2.,vQN,24.),vec3(.33));vec3 c=tq(p*.30,vQN,6.)*mix(vec3(.62,.50,.44),vec3(.50,.52,.56),step(.5,fract(se)));if(fa<.5)c=vec3(.20,.19,.185)*(.5+l*1.3);
 float cai=fa*(1.-smoothstep(.0,.35,abs(j.x)))*smoothstep(.2,.5,j.y)*.8;c*=2.1*(.45+.9*m)*(1.-.82*max(max(cai*step(h,.99),bm),1.-smoothstep(.0,3.2,bd)));// fuligem
 float mo2=smoothstep(.27,.31,abs(j.y))*0.+fa*(step(abs(j.x),.36)*step(abs(j.y),.33)-ja);c*=1.+mo2*.35;
 if(gJ>.5)c=vec3(.012,.015,.018);diffuseColor.rgb=c;xAO=.55+.45*l;
 float br=(1.-smoothstep(.0,.35,bd))+fa*smoothstep(.635,.66,mo);xE+=vec3(2.2,.34,.05)*br*smoothstep(.55,.85,rn(p.xy*1.9+p.zz)+.15*sin(uT*1.7+p.x))*.8;
 // fogo lá dentro: a luz laranja bate no teto e nos pilares
 if(fa<.5){float fg=smoothstep(.55,.80,rn(vec2(floor(p.y/3.5)*3.7+se,floor(p.x/5.)*1.9+floor(p.z/5.)*5.3)*.9));xE+=vec3(1.5,.36,.06)*fg*(.35+.65*l)*(.75+.25*sin(uT*9.+p.y)*sin(uT*5.3+p.x))*.55;}
 xH=l*.05;}`,rug:'float roughnessFactor=mix(.92,.12,gJ);',nor:NOR}))}
// o={w,h,d,p:[x,y,z],r:giro,inc:[x,z] tombo}
export function torre(cena,o){const m=mat().clone();m.onBeforeCompile=mat().onBeforeCompile;const di=new T.Vector3(o.w,o.h,o.d),ob=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{ob(s,r);s.uniforms.uDi={value:di}};m.customProgramCacheKey=()=>'torreQ';
 const g=new T.Mesh(geo(o.w,o.h,o.d),m);g.castShadow=g.receiveShadow=true;g.position.set(...o.p);g.rotation.set(o.inc?.[0]||0,o.r||0,o.inc?.[1]||0,'YXZ');cena.add(g);return g}
