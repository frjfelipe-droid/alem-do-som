// céu do menu: Terra enorme e escura embaixo, com as luzes das cidades, e o sol nascendo na beirada dela
import {T,U} from './base.js';
export const CM={uDi:{value:new T.Vector3(0,0,1)},uCe:{value:new T.Vector3(0,-1.064,0)},uSo:{value:1}};
export const matCeuMenu=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uT:U.uT,...CM},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:`uniform float uT,uSo;uniform vec3 uDi,uCe;varying vec3 d;
 float h3(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
 float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.07+11.7;a*=.5;}return s;}
 // luzes de cidade: pontinhos soltos; de longe viram um brilho só
 float luzes(vec3 p,float px){vec3 i=floor(p),f=fract(p)-.5;float h=h3(i);vec3 o=vec3(h3(i+3.),h3(i+5.),h3(i+7.))-.5;float r=length(f-o*.5),w=.10+px*.5;return mix(step(.62,h)*(.3+2.2*h3(i+11.))*smoothstep(w,w*.2,r)*(.0130/(w*w)),.09,smoothstep(.55,1.3,px));}
 void main(){vec3 v=normalize(d),c=vec3(0.);float cs=clamp(dot(v,uDi),-1.,1.),an=acos(cs),b=dot(-uCe,v),cc=dot(uCe,uCe)-1.,D=b*b-cc;bool t=D>0.&&b<0.;
  float pe=b>0.?length(uCe)+b:sqrt(max(cc+1.-b*b,0.)),pz=uSo*exp(-an*3.0),lj=uSo*exp(-an*9.);
  if(!t){float s=0.;vec3 q=v*150.,i=floor(q),f=fract(q)-.5;float h=h3(i);if(h>.975){float m=h3(i+11.);s=(1.-smoothstep(.0,.16,length(f-(vec3(h3(i+3.),h3(i+5.),h3(i+7.))-.5)*.6)))*(.10+1.3*m*m*m);}
   c+=vec3(.75,.86,1.)*s*(1.-.9*min(1.,pz*2.));
   float e=max(pe-1.,0.);// fio do ar: branco e azul perto do sol, some para os lados
   c+=(vec3(.20,.46,1.)*exp(-e*165.)*(.05+2.0*pz)+vec3(.75,.88,1.)*exp(-e*620.)*(.07+3.4*pz)+vec3(1.,.50,.20)*exp(-e*70.)*(.42*pz+.9*lj));
   c+=vec3(9.,8.2,7.)*uSo*(1.-smoothstep(.012,.022,an));}
  else{vec3 p=uCe*-1.+v*(-b-sqrt(D)),n=normalize(p);float l=-b-sqrt(D),mu=max(dot(n,-v),0.),px=l*.0012/max(mu,.12);vec3 m=n+vec3(uT*.00035,0.,uT*.0002);
   float ct=f3(m*5.2+2.7)+.35*f3(m*19.)-.17,ld=smoothstep(.47,.52,ct),nu=smoothstep(.44,.78,f3(m*vec3(11.,14.,7.)+f3(m*17.)*1.3)*.72+f3(m*47.)*.32);
   float pr=smoothstep(.50,.74,n3(m*13.+4.))*.8+smoothstep(.62,.82,n3(m*39.+9.))*.55,co=1.-smoothstep(.0,.09,abs(ct-.505));
   float pq=pr*pr*(.35+.65*smoothstep(.35,.7,n3(m*120.)));float lu=(luzes(m*330.,px*330.)*(.10+pq)+luzes(m*760.,px*760.)*pq*2.2)*(pq*1.5+co*.25)*ld;
   float fio=(1.-smoothstep(.0,.055,abs(n3(m*31.)-.5)))*smoothstep(.45,.7,n3(m*9.+4.))*ld;
   c=mix(vec3(.0028,.0050,.0105),vec3(.0060,.0070,.0085),ld)*(.8+.5*n3(m*90.));
   c+=vec3(1.,.56,.20)*(lu*2.6+fio*.05)*(1.-nu*.85);
   // nuvens: azul escuro na noite; perto do sol a luz rasante doura a crista
   float gz=1.-mu;float re=n3(m*52.+uDi*.35)-n3(m*52.-uDi*.35);c+=nu*(vec3(.016,.024,.040)+(vec3(1.,.60,.34)*pz*pz*.95+vec3(.30,.40,.62)*pz*.13)*(.45+1.4*max(re,0.)));
   c+=(1.-ld)*(1.-nu)*vec3(1.,.62,.34)*lj*lj*1.1;
   // ar visto de lado perto da beirada
   float a1=exp(-mu*9.),a2=exp(-mu*30.);c=c*(1.-.8*a1)+vec3(.10,.24,.60)*a1*(.03+.55*pz)+vec3(.65,.82,1.)*a2*(.04+1.9*pz)+vec3(1.,.55,.26)*a1*lj*1.5;c*=.75+.25*gz;}
  // clarão em volta do sol, por cima de tudo
  c+=uSo*(vec3(1.,.74,.44)*(1.5*exp(-an*26.)+.24*exp(-an*9.))+vec3(1.,.46,.17)*.060*exp(-an*3.6));
  gl_FragColor=vec4(min(c,vec3(12.)),1.);}`});
