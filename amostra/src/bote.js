// o bote: agacha, empurra o chão, sai do chão abrindo os braços e desce no golpe. Um movimento só, sem parar no meio (pedido do dono).
// bote(o,f,w,{arma}): f de 0 a 1 (0 a .26 agacha, .26 sai do chão, .5 braços abertos, .74 golpe, .80 pé no chão, 1 guarda); w é a força
import {T,mix} from './base.js';
import {maosEm} from './molejo.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// curva suave que passa por todos os tempos: a mão nunca para de andar
const em=(K,f)=>{let i=0;while(i<K.length-2&&f>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0],u=cl((f-b[0])/h),u2=u*u,u3=u2*u,r=[];for(let j=1;j<b.length;j++){const m=(c[j]-a[j])/Math.max(1e-4,c[0]-a[0])*h,n=(d[j]-b[j])/Math.max(1e-4,d[0]-b[0])*h;r.push((2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*m+(-2*u3+3*u2)*c[j]+(u3-u2)*n)}return r};
// punho (para fora, acima, à frente do peito) | dedos | lâmina
const ESP=[[0,.10,-.12,.34,-.2,-.3,1,-.1,.8,.5],[.20,.24,-.30,.02,.2,-.9,.2,.2,.1,-.9],[.34,.34,.02,.10,.8,-.3,.3,.2,.5,-.8],[.50,.46,.34,-.06,.9,.5,.1,.15,.75,-.6],[.64,.10,.47,.04,-.1,.9,.3,0,.3,-.95],[.74,.04,-.08,.52,-.1,-.75,.65,0,.6,.8],[.84,.10,-.42,.30,0,-.9,-.2,0,-.3,.9],[1,.10,-.12,.34,-.2,-.3,1,-.1,.8,.5]];
const ESQ=[[0,.12,-.16,.30],[.20,.22,-.10,.26],[.34,.42,.06,.14],[.50,.50,.26,.02],[.62,.16,.46,.10],[.74,.06,-.10,.44],[.84,.10,-.40,.26],[1,.12,-.16,.30]];
const SOD=[[0,.08,.10,.27],[.20,.26,-.16,-.06],[.34,.40,.02,-.10],[.50,.46,.20,-.20],[.62,.32,.16,-.12],[.73,-.04,.22,.62],[.82,.00,.10,.50],[1,.08,.10,.27]];
const SOE=[[0,.07,.10,.33],[.20,.14,-.04,.34],[.34,.34,.10,.28],[.50,.47,.20,.12],[.62,.30,.12,.34],[.73,.20,-.16,.02],[.82,.16,-.02,.16],[1,.07,.10,.33]];
// tronco: dobra para a frente (+) e gira; joelho da frente e perna de trás
const TRO=[[0,.06,0],[.20,.42,-.30],[.34,-.06,-.22],[.50,-.30,-.34],[.62,-.24,-.20],[.74,.40,.26],[.84,.52,.20],[1,.06,0]];
const PER=[[0,0,0,0,0],[.20,0,0,0,0],[.32,-.35,.2,.40,.10],[.50,-1.15,1.45,.35,.95],[.64,-1.05,1.05,.30,1.05],[.78,-.60,.50,.20,.45],[.88,0,0,0,0],[1,0,0,0,0]];
const q=new T.Quaternion(),m=new T.Matrix4(),d=V(),f_=V(),p_=V(),a=V(),b=V();
// a segunda mão fecha no cabo, logo abaixo da primeira
export const noCabo=(o,k=1)=>{if(!o.la||k<.01)return;o.raiz.updateMatrixWorld(true);o.raiz.getWorldQuaternion(q).invert();const p=o.la.localToWorld(a.set(0,-.100,0)),x=o.la.localToWorld(b.set(0,1,0)).sub(o.la.localToWorld(f_.set(0,0,0))).normalize().applyQuaternion(q);p.sub(o.B[12].getWorldPosition(d)).applyQuaternion(q);const F=V(-.45,.10,1);F.addScaledVector(x,-F.dot(x)).normalize();const P=x.clone().cross(F);if(P.x>0)P.negate();p.addScaledVector(F,-.085).addScaledVector(P,-.026);maosEm(o,[[6,12,[p.x,p.y,p.z],[.8,-1,-.1],F.toArray(),P.toArray()]],k)};
export const corpoBote=f=>f<.22?{agacha:.8,guarda:.2}:f<.36?{salta:1}:f<.70?{salta:.4,abre:.6}:f<.79?{guarda:.6,salta:.4}:f<.90?{pousa:1}:{guarda:1};
export function bote(o,f,w=1,{arma=1,lado=1}={}){
 if(w<=.01)return;const t=em(TRO,f),l=em(PER,f),s=lado;
 o.mais({1:[t[0]*.45*w,t[1]*.30*s*w,0],2:[t[0]*.55*w,t[1]*.70*s*w,0],3:[-t[0]*.35*w,-t[1]*.5*s*w,0],4:[-t[0]*.35*w,-t[1]*.4*s*w,0],13:[l[0]*w,0,0],14:[l[1]*w,0,0],17:[l[2]*w,0,0],18:[l[3]*w,0,0]});
 if(arma){const k=em(ESP,f);d.set(k[6],k[7],k[8]).normalize();f_.set(k[3],k[4],k[5]);f_.addScaledVector(d,-f_.dot(d)).normalize();p_.copy(f_).cross(d);
  maosEm(o,[[10,2,[k[0],k[1],k[2]],[1,f>.55&&f<.70?.3:-.5,-.35],f_.toArray(),p_.toArray()]],w);
  const ju=f<.24?1-cl((f-.14)/.1):cl((f-.56)/.08),e=em(ESQ,f);// abre o braço de trás no ar e volta a segurar com as duas
  if(ju<.99)maosEm(o,[[6,2,e,[.8,-.7,-.3],[mix(.5,.9,ju),.2,.5],[0,-.8,.3]]],w*(1-ju));noCabo(o,ju*w)}
 else{const r=em(SOD,f),e=em(SOE,f),ab=Math.sin(Math.PI*cl((f-.26)/.44)),mao=(b_,v,x)=>[b_,2,v,[.8,-.75+.5*x,-.5],[mix(-.15,.75,ab*(1-x)),mix(.25,.2,x),mix(.9,.2,ab*(1-x))],[mix(-.6,0,x),-.8*x-.1,mix(.3,.2,x)]],go=cl((f-.62)/.10)*cl((.90-f)/.1);
  maosEm(o,[mao(s>0?10:6,r,go),mao(s>0?6:10,e,0)],w)}
}
