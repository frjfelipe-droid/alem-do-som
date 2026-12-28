// vento e empurrão das plantas (entra antes dos materiais)
const NEMP=14,uEmp={value:Array.from({length:NEMP},()=>new T.Vector4())};U.uEmp=uEmp;U.uVen={value:1};
const EMPG=`uniform vec4 uEmp[${NEMP}];uniform float uT,uVen;
vec3 emp(vec3 p,vec3 up,float y){vec3 o=vec3(0.);for(int i=0;i<${NEMP};i++){vec4 e=uEmp[i];if(e.w<.01)continue;vec3 d=p-e.xyz;float v=dot(d,up);d-=up*v;float l=length(d),f=smoothstep(e.w,e.w*.2,l)*smoothstep(3.4,1.4,abs(v));o+=d/max(l,.06)*f*.85*y-up*f*.62*y;}float m=length(o);return o*min(1.,y*1.05/max(m,.001));}
vec3 vento(vec3 p,float y){float r=sin(p.x*.055+p.z*.045+uT*1.15)*.5+.5,t=uT*2.3+p.x*.7+p.z*.5;return vec3(.8,.0,.6)*y*(.05+.16*r*r)*uVen+vec3(sin(t),0.,cos(t*.83))*y*.035;}
`;
const vEmp=`{vec3 rz=vec3(0.);float al=1.;
#ifdef USE_INSTANCING
rz=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;al=length(instanceMatrix[1].xyz);
#endif
float y=max(position.y,0.)*al,k=smoothstep(uLg,uLg*.62,distance(rz,cameraPosition));vec3 q=mix(rz,vWP,.55);vWP+=(vento(rz,y)+emp(q,vUp,y))*min(1.,position.y*1.2+.15);vWP-=vUp*(1.-k)*al*1.02;gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);}`;
U.uLg={value:62};
