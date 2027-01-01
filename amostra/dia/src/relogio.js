// troca de roupa pelo relógio: ele ergue o pulso, a câmera vem por cima do ombro até o mostrador e o menu abre; ao sair, tudo volta
import {T,cl,mix,suav,liga} from '../../src/base.js';
import {H,CAM} from '../../src/heroi.js';
import {maosEm} from '../../src/molejo.js';
export const RE={k:0,on:0,tp:0,liv:0,pt:new T.Vector3(),ok:0};
let G=null,he=null,cam=null,tela=null,r0=0,est='chao',t0=0,lz=null;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),P0=new T.Vector3(),Q0=new T.Quaternion(),X=new T.Vector3(1,0,0);let F0=50,vol=0;
const volta=v=>v-6.28318*Math.round(v/6.28318);
// relógio: pulseira, caixa e o mostrador que acende; as três partes vêm do mesmo material
const uAc={value:0},uGi={value:0};
function relogio(){const P=[],I=[],K=[];const anel=(r,h,ex,k,n=40,rx=1)=>{const b0=P.length/3,S=[[r,-h],[r+ex,-h*.92],[r+ex,h*.92],[r,h]];for(let i=0;i<=n;i++){const w=i/n*6.28318;S.forEach(([R,y],j)=>{P.push(Math.cos(w)*R*rx,y,Math.sin(w)*R);K.push(k,j/3,i/n)})}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const u=b0+i*4+j;I.push(u,u+4,u+1,u+1,u+4,u+5)}};
 anel(.0285,.0105,.0035,0,44,.86);
 const caixa=(z0,z1,l,k)=>{const n=40,b0=P.length/3;const Q=[[l,z0],[l,z1-.0016],[l*.93,z1],[0,z1]];for(let i=0;i<=n;i++){const w=i/n*6.28318,sq=1/Math.pow(Math.pow(Math.abs(Math.cos(w)),5)+Math.pow(Math.abs(Math.sin(w)),5),.2);Q.forEach(([R,z],j)=>{P.push(Math.cos(w)*R*sq*.92,Math.sin(w)*R*sq,z);K.push(k,j/3,R/l)})}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const u=b0+i*4+j;I.push(u,u+4,u+1,u+1,u+4,u+5)}};caixa(.024,.0385,.0195,1);caixa(.0384,.0388,.0165,2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aK',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.Mesh(g,liga(new T.MeshStandardMaterial({side:T.DoubleSide,metalness:.9}),{k:'relogio',u:{uAc,uGi},vp:'attribute vec3 aK;varying vec3 vK;varying vec3 vRp;',v:'vK=aK;vRp=position;',fp:'varying vec3 vK;varying vec3 vRp;uniform float uAc,uGi;',cor:`{float e=rn(vRp.xy*900.);vec3 c=vK.x<.5?vec3(.035,.042,.052)*(.8+.4*e)*(1.-.45*smoothstep(.75,1.,abs(sin(vK.z*75.)))):vec3(.42,.46,.50)*(.85+.3*e);if(vK.x>1.5){vec2 p=vRp.xy/.0165;float r=length(p),w=atan(p.y,p.x);c=vec3(.004,.012,.018);float an=(1.-smoothstep(.0,.05,abs(r-.80)))*step(.5,fract(w*.955+uGi)),me=(1.-smoothstep(.0,.05,abs(r-.52)))*.6,v=(1.-smoothstep(.03,.09,abs(abs(p.x)*1.25+p.y*.62-.12)))*step(r,.44)*step(-.36,p.y);xE+=vec3(.16,.62,1.)*(an+me+v*1.3)*(.35+2.4*uAc);}diffuseColor.rgb=c;}`,rug:'float roughnessFactor=vK.x<.5?.62:vK.x>1.5?.10:.24;',met:'float metalnessFactor=vK.x<.5?0.:vK.x>1.5?0.:1.;'}));m.castShadow=true;m.frustumCulled=false;m.visible=false;return m}
export function abreRelogio(o,k,te){he=o;cam=k;tela=te;if(!G)G=relogio();o.B[7].add(G);G.position.copy(o.B[8].position).multiplyScalar(.90);RE.on=1;RE.ok=1;RE.tp=0;RE.fim=null;est=H.est;t0=H.t;r0=H.rumo;P0.copy(cam.position);Q0.copy(cam.quaternion);F0=cam.fov;vol=CAM.yaw;RE.s=1;const no=est==='chao';H.est='livre';H.v.set(0,0,0);H.mort=H.parf=H.giro=H.tor=0;H.ga=null;H.livre=()=>{H.v.set(0,0,0)};H.pose=no?{A:{parado:1},tr:60}:{A:{plana:1},tr:60,arf:0};RE.ar=!no;H.cam=camera}
// fecha: a câmera volta e o jogo segue de onde estava; f roda no fim
export function fechaRelogio(f){if(!RE.on){f?.();return}RE.on=0;RE.fim=f||null}
const solta=()=>{H.livre=H.pose=null;H.est=est==='chao'?'chao':est==='voo'?'voo':'ar';H.t=est==='voo'?2:0;if(H.cam===camera)H.cam=null;if(G)G.visible=false;RE.ok=0;const f=RE.fim;RE.fim=null;f?.()};
export const largaRelogio=()=>{if(RE.ok){RE.on=0;RE.fim=null;RE.k=0;solta()}};
export function tocaDedo(){RE.tp=.42}
export function passoRelogio(dt){if(!RE.ok)return;if(H.est!=='livre'||H.cam!==camera){RE.on=0;RE.k=0;solta();return}RE.k=cl(RE.k+(RE.on?dt/.80:-dt/.50),0,1);RE.tp=Math.max(0,RE.tp-dt);uGi.value+=dt*(.12+0);uAc.value+=((RE.on?.45:0)+(RE.tp>.1&&RE.tp<.26?1:0)-uAc.value)*(1-Math.exp(-14*dt));
 // de costas para a câmera: ela passa por cima do ombro
 const al=vol+Math.PI;H.rumo+=volta((RE.on?al:H.rumo)-H.rumo)*(1-Math.exp(-9*dt));if(!RE.on&&RE.k<=0)solta()}
const suave=u=>u*u*(3-2*u);
// esquerda na frente do peito, mostrador para os olhos; o indicador da direita só chega para tocar
function bracos(k){const o=he,l=suave(suav(.05,.70,k));if(l<=0)return;maosEm(o,[[6,2,[.010,.115,.300],[.85,-.9,0],[-1,.10,.04],[0,-.62,-.78]]],l);
 const to=RE.tp>0?Math.sin(Math.min(1,(.42-RE.tp)/.36)*Math.PI):0;if(to>0)maosEm(o,[[10,2,[mix(.20,.115,to),mix(-.02,.215,to),mix(.16,.235,to)],[.95,-.75,-.1],[-.82,-.48,.30],[-.10,-.86,-.50]]],suav(0,.45,to))}
function camera(cm,dt,te){const l=suave(cl(RE.k,0,1)),o=he;bracos(RE.k);G.scale.setScalar(o.pulso_||1);o.raiz.updateMatrixWorld(true);G.visible=RE.k>.05;o.B[4].getWorldPosition(P1);
 // o mostrador fica virado para os olhos
 {const f=a.copy(o.B[8].position).normalize();o.B[7].getWorldQuaternion(q).invert();G.getWorldPosition(RE.pt);b.copy(P1).setY(P1.y+.12).sub(RE.pt).normalize().applyQuaternion(q);b.addScaledVector(f,-b.dot(f)).normalize();c.crossVectors(f,b);G.quaternion.setFromRotationMatrix(M.makeBasis(c,f,b))}
 // por cima do ombro esquerdo, até perto do relógio
 const r=H.rumo,sx=Math.cos(r),sz=-Math.sin(r),fx=Math.sin(r),fz=Math.cos(r),u=suave(suav(.55,1,RE.k)),la=mix(.40,.27,u),fr=mix(-.34,.02,u),al=mix(.26,.15,u);b.set(P1.x+sx*la+fx*fr,P1.y+al,P1.z+sz*la+fz*fr);
 cm.up.set(0,1,0);cm.position.copy(b);cm.lookAt(RE.pt);q2.copy(cm.quaternion);cm.position.lerpVectors(P0,b,l);cm.quaternion.slerpQuaternions(Q0,q2,l);cm.fov=mix(F0,te>1?34:46,l);cm.updateProjectionMatrix();cm.updateMatrixWorld()}
const P1=new T.Vector3(),M=new T.Matrix4();
export {G as RELOGIO};
