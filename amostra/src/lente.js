// acabamento de cinema usado pelo jogo e pela cidade de dia: reflexo do sol na lente e desfoque para onde a câmera andou
// precisa de: sl (sol na tela e força), as, uTar
export const LENTE=`// reflexo do sol na lente: brilho em volta, raios finos, risco deitado e marcas fracas do outro lado
 float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
 vec3 lente(vec2 q){vec2 A=vec2(as,1.),a=(q-sl.xy)*A;float r=length(a),an=atan(a.y,a.x);vec3 c=vec3(1.,.80,.55)*(.34*exp(-r*7.)+.055*exp(-r*1.9));float ra=pow(abs(cos(an*3.+.35)),70.)+.55*pow(abs(cos(an*4.-.9)),130.);c+=vec3(1.,.88,.70)*ra*.42*exp(-r*6.5);c+=vec3(.50,.70,1.)*.34*exp(-abs(a.y)*150.)*exp(-abs(a.x)*2.1);
  vec2 e=vec2(.5)-sl.xy;for(int i=0;i<6;i++){float f=float(i),k=i==0?.55:i==1?.82:i==2?1.28:i==3?1.55:i==4?1.86:2.25,R=i==0?.018:i==1?.034:i==2?.022:i==3?.060:i==4?.030:.095;float d=hx((q-(sl.xy+e*k))*A)/R;vec3 t=i==0?vec3(1.,.6,.3):i==1?vec3(.35,.8,.5):i==2?vec3(.9,.45,.25):i==3?vec3(.30,.55,1.):i==4?vec3(.9,.8,.4):vec3(.45,.40,.9);c+=t*(1.-smoothstep(.90,1.,d))*(.30+.70*smoothstep(.35,1.,d))*.050;}
  float an2=length((q-(sl.xy+e*2.))*A),b=(an2-.36)/.030;c+=(vec3(.5)+.5*cos(b*1.6+vec3(0.,2.1,4.2)))*exp(-b*b*.5)*.014;
  // fim de tarde: véu quente, anel grosso de arco-íris, anel fino laranja e discos claros
  if(uTar>.5){c*=1.25;c+=vec3(1.,.42,.13)*(.055*exp(-r*1.5)+.15*exp(-r*4.));vec2 g=(q-(sl.xy+e*1.10))*A;float d=length(g),w=(d-.43)/.034,ld=.35+.65*smoothstep(-.4,.5,dot(g/max(d,.01),normalize(e*A+1e-4)));c+=(vec3(.55)+.5*cos(w*1.7+vec3(.3,2.3,4.3)))*exp(-w*w*.6)*.035*ld;w=(d-.375)/.004;c+=vec3(1.,.45,.14)*exp(-w*w)*.02*ld;
   d=length((q-(sl.xy+e*.60))*A);w=(d-.150)/.0045;c+=vec3(1.,.50,.16)*(exp(-w*w)*.06+(1.-smoothstep(.14,.152,d))*.018);d=length((q-(sl.xy+e*1.72))*A);c+=vec3(.95,.62,.34)*(1.-smoothstep(.195,.205,d))*(.022+.03*smoothstep(.12,.2,d));d=length((q-(sl.xy+e*2.15))*A);c+=vec3(.45,.75,.62)*(1.-smoothstep(.078,.084,d))*.05;}return c;}`;
// precisa de: mI, mP, mC, mS, mH, as
export const ANDA=`// desfoque de cinema: para onde cada ponto do cenário andou desde o quadro anterior. Distância estimada (rua e fachadas), sem ler profundidade
 vec2 anda(vec2 q){vec4 f=mI*vec4(q*2.-1.,1.,1.);vec3 r=normalize(f.xyz/f.w-mC);float h=max(max(abs(r.x),abs(r.z)),.05),d=min(24./h,mH/max(-r.y,.004));d=clamp(d,3.,150.);vec4 a=mP*vec4(mC+r*d,1.);if(a.w<.05)return vec2(0.);vec2 m=(q-(a.xy/a.w*.5+.5))*mS;float l=length(m*vec2(as,1.));return m*min(1.,.085/max(l,1e-4));}`;
// conta quanto do sol aparece (prédio na frente apaga o reflexo)
export const VLENTE=`uniform sampler2D t;uniform vec3 sl;uniform float as;varying vec2 u;varying float fl;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);fl=0.;if(sl.z>.001){for(int i=0;i<13;i++){float a=float(i)*2.4,r=.0022*sqrt(float(i));vec3 c=textureLod(t,sl.xy+vec2(cos(a),sin(a))*r*vec2(1./as,1.),0.).rgb;float l=max(c.r,max(c.g,c.b));if(l>3.5)fl+=min((l-3.5)/5.,1.);}fl*=sl.z/13.;}}`;
