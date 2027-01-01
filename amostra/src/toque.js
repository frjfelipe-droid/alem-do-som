// roupa e corpo que cedem ao toque: o pano afunda embaixo da mão e do braço de outra pessoa, dois peitos no abraço
// encostam num plano só (um não entra no outro) e o que passa do chão se espalha no piso. Os dados vão no espaço
// que sobra na textura de ossos de cada pessoa, sem custo para quem não está encostando em ninguém
import {T} from './base.js';
const BASE=26,NC=6,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3();
export const TOQUE=`#include <skinning_vertex>
#ifdef USE_SKINNING
{mat4 q0=getBoneMatrix(${BASE}.);if(q0[0].w>.5){vec3 P=(modelMatrix*vec4(transformed,1.)).xyz,N=normalize(mat3(modelMatrix)*objectNormal+1e-5);float aw=dot(step(4.5,skinIndex)*step(skinIndex,vec4(12.5)),skinWeight),kb=1.-smoothstep(.15,.65,aw);bool br=kb<.01,ca=skinIndex.x>2.5&&skinIndex.x<4.5||skinIndex.x>19.5;
 if(!br){if(q0[0].z>.5&&!ca){float e=dot(P,q0[1].xyz)-q0[1].w;if(e>-.03){float s=e+.03;P-=q0[1].xyz*(s-.03*(1.-exp(-s/.03)))*q0[0].z*kb;}}
  vec3 P0=P;if(!ca)for(int i=0;i<${NC};i++){if(float(i)>=q0[0].x)break;mat4 m=getBoneMatrix(float(${BASE+1}+i/2));vec4 A=i%2==0?m[0]:m[2],B=i%2==0?m[1]:m[3];vec3 ab=B.xyz-A.xyz;float h=clamp(dot(P-A.xyz,ab)/max(dot(ab,ab),1e-5),0.,1.);vec3 D=P-A.xyz-ab*h;float l=length(D),r=A.w;if(dot(N,D)<.35*l){if(l<r)P-=N*min((r-l)*1.15+.002,.07);}else if(l<r)P+=D/max(l,.004)*(r-l)*.5;float o=(l-r)/.042;if(o>0.&&o<1.)P+=N*.0065*sin(o*6.283)*(1.-o)*(.6+.4*sin(dot(P,vec3(61.,47.,53.))));}P=mix(P0,P,kb);}
 if(q0[0].y>-900.&&P.y<q0[0].y+.006){float u=q0[0].y+.006-P.y;P.y+=u;P.xz+=N.xz*min(u*.55,.05)+vec2(sin(P.z*43.),cos(P.x*39.))*min(u*.10,.006);}
 transformed=(inverse(modelMatrix)*vec4(P,1.)).xyz;}}
#endif
`;
const esq=o=>{if(o.sk_)return o.sk_;let s=null;o.raiz.traverse(m=>{if(!s&&m.isSkinnedMesh)s=m.skeleton});return o.sk_=s};
const dados=o=>{const s=esq(o);if(!s||!s.boneTexture||s.bones.length>BASE||s.boneMatrices.length<(BASE+1+NC/2)*16)return null;return s.boneMatrices};
export function solta_(o){const M=dados(o);if(M)M[BASE*16+3]=0}
// L: braços de quem encosta (ombro 6 ou 10); q: outra pessoa; plano: peito com peito; chao: altura do piso
export function sente(o,{q,bracos=[5,9],plano=0,chao=-999}={}){const M=dados(o);if(!M)return;let n=0;const k=BASE*16;if(q){for(const s of bracos){q.B[s+2].getWorldPosition(a);q.B[s+3].getWorldPosition(b);c.subVectors(b,a).normalize();const põe=(x,y,r)=>{const j=(BASE+1+(n>>1))*16+(n%2)*8;M[j]=x.x;M[j+1]=x.y;M[j+2]=x.z;M[j+3]=r;M[j+4]=y.x;M[j+5]=y.y;M[j+6]=y.z;M[j+7]=0;n++};põe(a,b,.046);d.copy(b).addScaledVector(q.maoD?.[s]||c,.12);põe(b,d,.030)}
  if(plano){o.B[2].getWorldPosition(a);q.B[2].getWorldPosition(b);c.subVectors(b,a).setY(0).normalize();const m=(a.x+b.x)/2*c.x+(a.z+b.z)/2*c.z;M[k+4]=c.x;M[k+5]=0;M[k+6]=c.z;M[k+7]=m-.004}}
 M[k]=n;M[k+1]=chao;M[k+2]=plano;M[k+3]=1}
