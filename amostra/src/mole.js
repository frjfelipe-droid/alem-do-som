// corpo solto: braços, pernas e cabeça de quem está desacordado pendem pelo peso e balançam com o passo de quem carrega
import {T,cl,mix} from './base.js';
import {maosEm} from './molejo.js';
const V=()=>new T.Vector3(),a=V(),b=V(),c=V(),d=V(),q=new T.Quaternion(),qw=new T.Quaternion(),qp=new T.Quaternion(),I=new T.Quaternion();
// gira o osso i para que o osso j aponte para a direção dir (no mundo), com força k
export function aponta(o,i,j,dir,k=1){const A=o.B[i],B=o.B[j];A.getWorldPosition(a);B.getWorldPosition(b).sub(a).normalize();q.setFromUnitVectors(b,c.copy(dir).normalize());q.slerp(I,1-k);A.getWorldQuaternion(qw).premultiply(q);A.parent.getWorldQuaternion(qp).invert();A.quaternion.copy(qp.multiply(qw));A.updateMatrixWorld(true)}
// pêndulo de cada parte: a base anda, a ponta atrasa
function balanca(o,n,p,dt,w,am){const L=o.pd??={},s=L[n]??={p:p.clone(),v:V(),x:V(),u:V()};if(!(dt>0))return s.x;d.copy(p).sub(s.p).divideScalar(dt);if(d.length()>14||p.distanceTo(s.p)>1){d.copy(s.v);s.u.set(0,0,0);s.x.set(0,0,0)}const m=Math.min(dt,.033);b.copy(d).sub(s.v).divideScalar(dt);if(b.length()>30)b.setLength(30);s.v.lerp(d,1-Math.exp(-14*dt));s.p.copy(p);s.u.addScaledVector(s.x,-w*w*m).addScaledVector(b,-am*m).multiplyScalar(Math.exp(-2.2*m));s.x.addScaledVector(s.u,m);if(s.x.length()>.55)s.x.setLength(.55);return s.x}
const D=V(),P=V(),G=(x=0,z=0)=>D.set(x,-1,z);
// L: lista de [osso, próximo, força, abre para fora, w do pêndulo]; f é a direção para onde a parte abre um pouco
export function pende(o,dt,L,f){o.raiz.updateMatrixWorld(true);for(const[i,j,k,ab=0,w=5.2,am=.05]of L){const x=balanca(o,i,o.B[i].getWorldPosition(P),dt,w,am);G(x.x+(f?f.x*ab:0),x.z+(f?f.z*ab:0));aponta(o,i,j,D,k)}}
export const cabecaMole=(o,dt,k=.5,f)=>{const x=balanca(o,4,o.B[4].getWorldPosition(P),dt,6,.06);o.raiz.updateMatrixWorld(true);const B=o.B[4];// eixo que sobe do pescoço ao alto da cabeça
 B.getWorldQuaternion(qw);b.set(0,1,0).applyQuaternion(qw);c.set(x.x+(f?f.x:0),-.55,x.z+(f?f.z:0)).normalize();q.setFromUnitVectors(b,c);q.slerp(I,1-cl(k,0,1));qw.premultiply(q);B.parent.getWorldQuaternion(qp).invert();B.quaternion.copy(qp.multiply(qw));B.updateMatrixWorld(true)};
// quem está no colo de alguém: canelas penduradas, braço de fora caído, cabeça que tomba. f é para longe de quem carrega
const vento=V(),F_=V();
export function noColo(o,dt,f,{braco=1,cab=.5,k=1}={}){F_.copy(f);pende(o,dt,[[13,14,.16*k,.5,4,.01],[17,18,.16*k,.5,4,.01],[14,15,.97*k,.06,5.6,.06],[18,19,.93*k,.16,5.1,.07]],F_);if(braco)pende(o,dt,[[10,11,.86*k*braco,.30,5,.05],[11,12,.92*k*braco,.10,6.4,.08]],F_);if(cab)cabecaMole(o,dt,cab*k,F_);o.mais({15:[.42*k,0,0],19:[.52*k,0,0],12:[.30*k*braco,0,0]})}
// desacordado e deitado de costas: pés caídos para fora, joelhos soltos, braços largados ao lado do corpo, cabeça de lado
export function deitado(o,dt,r=0){const s=Math.sin(r);o.mais({4:[.10,.42,.10],3:[.02,.10,.03],2:[.018*s,0,0],13:[-.10,.46,.10],14:[.20,0,0],15:[.50,0,.12],17:[-.03,-.60,-.07],18:[.07,0,0],19:[.58,0,-.14]});
 maosEm(o,[[6,0,[.17,.015,-.055],[1,.1,-.25],[.22,-1,-.05],[.25,0,1]],[10,0,[.27,.12,-.05],[1,-.3,-.25],[-.12,-1,.02],[-.1,0,-1]]])}
