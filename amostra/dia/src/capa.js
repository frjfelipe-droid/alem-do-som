// capa curta de tecido: malha de pontos presos aos ombros, com vento, peso e o corpo por baixo
import {T,U,cl,liga} from '../../src/base.js';
import {cobre,CO} from './corpo.js';
const C=9,L=13,N=C*L,P=[],O=[],W=.46,HH=.90,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),a=V(),b=V(),d=V(),e=V(),f=V(),g=V(),pe=V(),dx=V(),up=V(),tr=V(),hp=V(),ve=V();let geo,ini=0,ac=0;
export const CAPA={o:null};let raj=0;
export function montaCapa(cena){geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3));const uv=[],I=[];for(let j=0;j<L;j++)for(let i=0;i<C;i++){uv.push(i/(C-1),j/(L-1));P.push(V());O.push(V());if(i<C-1&&j<L-1){const k=j*C+i;I.push(k,k+C,k+1,k+1,k+C,k+C+1)}}geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(I);
 const mt=liga(new T.MeshStandardMaterial({side:T.DoubleSide}),{k:'capa',vp:'varying vec2 vQ;',v:'vQ=uv;',fp:'varying vec2 vQ;',cor:'{vec2 t=vQ*vec2(190.,300.);float tr=.5+.25*sin(t.x*3.14)*1.+.25*sin(t.y*3.14);float bd=min(min(vQ.x,1.-vQ.x)*.46,(1.-vQ.y)*.90);diffuseColor.rgb=mix(vec3(.0045,.0075,.015),vec3(.010,.016,.030),tr*.6+.4*rn(vQ*9.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.05,.085),(1.-smoothstep(.014,.017,bd))*smoothstep(.007,.010,bd));xAO=gl_FrontFacing?.95:.6;}',rug:'float roughnessFactor=.62;'});
 cobre(mt,'capa');const o=new T.Mesh(geo,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;cena.add(o);CAPA.o=o}
export function passoCapa(dt,he,H,chao){const B=he.B;he.raiz.updateMatrixWorld(true);a.setFromMatrixPosition(B[6].matrixWorld);b.setFromMatrixPosition(B[10].matrixWorld);pe.setFromMatrixPosition(B[0].matrixWorld);e.addVectors(a,b).multiplyScalar(.5);up.copy(e).sub(pe).normalize();dx.copy(b).sub(a).normalize();tr.crossVectors(up,dx).normalize();// costas
 // o lado das costas é o contrário de para onde o corpo olha
 d.set(0,0,1).transformDirection(he.corpo.matrixWorld);if(tr.dot(d)>0)tr.negate();
 const larg=a.distanceTo(b)*.46;
 const fixa=(i,v)=>{const t=i/(C-1)*2-1;return v.copy(e).addScaledVector(dx,t*larg).addScaledVector(up,.035-.02*t*t).addScaledVector(tr,.125-.035*t*t)};
 if(!ini||hp.distanceToSquared(H.p)>36||P[N-1].distanceToSquared(e)>4+hp.distanceToSquared(H.p)*2){ini=1;hp.copy(H.p);for(let j=0;j<L;j++)for(let i=0;i<C;i++){fixa(i,P[j*C+i]).addScaledVector(up,-j*HH/(L-1));O[j*C+i].copy(P[j*C+i])}}
 // acompanha o corpo em voo rápido: anda junto e sente só o vento
 raj=.5+.5*Math.sin(U.uT.value*.7+Math.sin(U.uT.value*.31)*2);const h=1/90;ac=Math.min(ac+dt,.05);const n=Math.floor(ac/h);ac-=n*h;f.copy(H.p).sub(hp);hp.copy(H.p);const vr=g.copy(f).divideScalar(Math.max(dt,1e-3)),sp=Math.min(90,vr.length());ve.lerp(vr,1-Math.exp(-14*dt));for(let k=0;k<N;k++){P[k].add(f);O[k].add(f)}
 const T_=U.uT.value,mo=CO.mol,k2=.020*Math.min(1,14/Math.max(sp,1)),fo=cl(sp*.9,0,34),al=HH/(L-1),lg=W/(C-1);
 for(let s=0;s<n;s++){for(let k=C;k<N;k++){const p=P[k],o=O[k],i=k%C,j=k/C|0;g.copy(p).sub(o).multiplyScalar(.965);o.copy(p);const t=T_*6+s*.05;p.add(g);const w=h*h,y=j/(L-1),vf=Math.min(1,sp/40);// ondas que descem da gola até a barra: mais rápidas e mais fundas quanto maior o vento
   const ond=Math.sin(t*(1.6+1.5*vf)-j*.95+i*.55)*.62+Math.sin(t*(3.1+2.2*vf)-j*1.5-i*.9)*.40+Math.sin(t*.9+i*.8)*.35,gi=raj*(1-.55*mo)*(1-vf);p.y-=9.8*w*(sp>12?.35:1)*(1+.7*mo);if(sp>.4)p.addScaledVector(ve,-fo/Math.max(sp,1)*w);const am=(2.6+3.4*gi+fo*.42)*ond*(.25+1.1*y)*(1-.55*mo);p.addScaledVector(tr,(am+1.2+5.2*gi*y-fo*.10)*w);p.addScaledVector(dx,Math.sin(t*1.3-j*.7)*(.8+2.2*gi+fo*.14)*y*w*(1-.5*mo));p.x+=Math.sin(T_*1.3+j*.4)*.5*w}
  for(let i=0;i<C;i++)fixa(i,P[i]);
  for(let it=0;it<5;it++){const li=(k,l,r)=>{const p=P[k],q=P[l];g.copy(q).sub(p);const D=g.length();if(D<1e-5)return;const u=(D-r)/D,fk=k<C?0:1,fl=l<C?0:1,s=fk+fl;if(!s)return;p.addScaledVector(g,u*fk/s);q.addScaledVector(g,-u*fl/s)};for(let j=0;j<L;j++)for(let i=0;i<C;i++){const k=j*C+i,ab=lg*(.80+.34*j/(L-1));if(i<C-1)li(k,k+1,ab);if(j<L-1)li(k,k+C,al)}
   // corpo: cilindro do quadril aos ombros e pernas
   for(let k=C;k<N;k++){const p=P[k];g.copy(p).sub(pe);const t=g.dot(up);if(t<-.95||t>.62)continue;const pr=g.dot(tr),mi=(t>0?.125:.13)+.012;if(pr<mi)p.addScaledVector(tr,mi-pr);const c=chao(p.x,p.z)+.03;if(p.y<c)p.y=c}}}
 const q=geo.attributes.position.array;for(let k=0;k<N;k++){q[k*3]=P[k].x;q[k*3+1]=P[k].y;q[k*3+2]=P[k].z}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}
