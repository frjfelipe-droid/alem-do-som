# luz: neblina volumétrica com raios de sol, luz rebatida, reflexos no molhado, foco que respeita os rostos
r("uNeb:{value:0},","uNeb:{value:0},uTe:{value:0},")
r("const uTe={value:0};","const uTe=U.uTe;")
r("const env=(()=>{","const PATS=[];let env_atual=null;const env=(()=>{")
r("function patch(m,o={}){m.optO=o;","function patch(m,o={}){if(typeof PATS_!=='undefined')PATS_.push(m);m.optO=o;")
r("const PATS=[];","const PATS=PATS_;")
r("const TM='\\n#include <tonemapping_fragment>","const PATS_=[];const TM='\\n#include <tonemapping_fragment>")
# textura escaneada: aspereza no canal azul
r("gSl=(r.xy*2.-1.)*k;gOc=mix(1.,clamp(r.z*1.7,.35,1.12),min(k,1.));","gSl=(r.xy*2.-1.)*k;gOc=1.;gAs=r.z;gAk=1.;")
r("vec2 gD0,gD1,gSl=vec2(0.);float gOc=1.;","vec2 gD0,gD1,gSl=vec2(0.);float gOc=1.,gAs=1.,gAk=0.;\n#define ASPERO\n")
r("al/2.4+floor(ou/.75)*.37","al/2.4+floor(ou/1.35)*.37")
r("vec2(ou/(fi?3.1:.75)+.1","vec2(ou/(fi?3.1:1.35)+.1")
# molhado com poças e máscara de reflexo (vai no canal alfa, lido pelo pós)
r("'#include <roughnessmap_fragment>\\n'+(o.r||'')","'#include <roughnessmap_fragment>\\n'+(o.r||'')+(/^(bld|set|terr|tel|carro|rock)$/.test(o.k||'')?`{float uP_=dot(normalize(vSnN),normalize(vUp));\n#ifdef ASPERO\nroughnessFactor=mix(roughnessFactor,gAs*(roughnessFactor<.5?roughnessFactor*1.4:1.),gAk*exp(-distance(vWP,cameraPosition)/120.)*${o.k==='bld'?'(1.-gGl)':o.k==='set'?'step(.2,roughnessFactor)*(1.-gMe)':o.k==='terr'?'(1.-min(uSnw+gW,1.))*.6':'(1.-uSnw)'});\n#endif\nif(uWet>.01){float pc=0.;${o.k==='bld'||o.k==='terr'?'if(uP_>.93){vec3 w=pow(abs(normalize(vUp)),vec3(4.));w/=w.x+w.y+w.z;vec4 z=tri(vWP/13.,w);pc=smoothstep(.50,.60,z.r*.7+z.g*.3)*uWet;}':''}float mo_=uWet*(1.-uTe);${o.k==='set'?'if(vM>1.5&&vM<3.5)mo_=0.;':''}roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.55,.04,pc),mo_*smoothstep(-.1,.5,uP_+.35));diffuseColor.rgb*=1.-.45*pc*mo_;gPc=pc*mo_;}}`:'')")
r("uniform float uWet,uSnw,uSub;varying","uniform float uWet,uSnw,uSub,uTe;float gPc=0.;varying")
r("'#include <normal_fragment_maps>\\n'+(o.n||'')","'#include <normal_fragment_maps>\\n'+(o.n||'')+'\\nif(gPc>.01)normal=normalize(mix(normal,normalize((viewMatrix*vec4(vUp,0.)).xyz),gPc*.94));'")
r("}else if(uNub>.02&&length(vWP)<13200.){","}else if(uNub>.02&&length(vWP)<13200.&&dF>300.){")
r("fd*uNub*.9);}}`)","fd*uNub*.9*smoothstep(300.,1200.,dF));}${/^(bld|set|terr|carro|anel|placa)$/.test(o.k||'')?'gl_FragColor.a=1.-smoothstep(.56,.05,roughnessFactor)*(1.-smoothstep(140.,320.,dF));':''}}`)")
# luz que o chão iluminado devolve para cima
r("outgoingLight+=diffuseColor.rgb*vAm*(.62+.38*dot(normal,uV));","outgoingLight+=diffuseColor.rgb*vAm*(.62+.38*dot(normal,uV));outgoingLight+=diffuseColor.rgb*vST*vec3(1.,.90,.74)*(.5-.5*dot(normal,uV))*max(dot(vUp,uSun),0.)*.42*(1.-.85*uNub)*(1.-.8*uTe);")
# água: escreve "espelho" no alfa
r("{roughness:.1,transparent:true,side:T.DoubleSide,depthWrite:true}","{roughness:.1,transparent:true,side:T.DoubleSide,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.ZeroFactor}")
# ---------- pós
r("void main(){vec3 P=vp(u);float z=-P.z;if(z>140.||p.x<0.){gl_FragColor=vec4(1.);return;}","uniform sampler2D t;void main(){vec3 P=vp(u);float z=-P.z;if(z>140.||p.x<0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}")
r("gl_FragColor=vec4(mix(clamp(1.-o/12.*2.6,0.,1.),1.,smoothstep(60.,140.,z)),0.,0.,1.);}',{p:{value:new T.Vector2()},","vec3 g=vec3(0.);float R2=clamp(z*.32,.8,5.);vec2 r2=min(vec2(.5*R2/(z*fv.x),.5*R2/(z*fv.y)),vec2(.30));for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,t0=r0*1.7+float(i)*2.39996;vec2 q=u+vec2(cos(t0),sin(t0))*sqrt(f)*r2;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 S=vp(q)-P;float l=length(S);g+=min(texture2D(t,q).rgb,vec3(3.))*max(dot(S,N)/max(l,1e-4)-.08,0.)*smoothstep(R2*1.8,R2*.3,l);}float fz=smoothstep(60.,140.,z);gl_FragColor=vec4(g/10.*(1.-fz),mix(clamp(1.-o/12.*2.6,0.,1.),1.,fz));}',{t:{value:null},p:{value:new T.Vector2()},")
r("float z=lz(u),s=0.,w=0.;","float z=lz(u),w=0.;vec4 s=vec4(0.);")
r("s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(w>0.?s/w:1.),1.);}","s+=texture2D(t,q)*k;w+=k;}gl_FragColor=w>0.?s/w:texture2D(t,u);}")
r("uniform float fd,fa,ar;","uniform float fd,fe,fa,ar;")
r("clamp((z>fd?(z-fd)/z:(fd-z)/max(z,.05)*.8)*fa,0.,1.)","clamp((z>fd?(z-fd)/z:z<fe?(fe-z)/max(z,.05)*.22:0.)*fa,0.,1.)")
r("fd:{value:5},fa:","fd:{value:5},fe:{value:4},fa:")
VO=r"""
 const RUT=new T.Matrix3(),cU={cp:{value:V()},cr:{value:RUT}};
 const voM=new T.ShaderMaterial({uniforms:{...U,...cm,...cU,uFd:{value:0},uFs:{value:40},uFh:{value:0},uFk:{value:0},uNr:{value:0},uFc:{value:V(1,1,1)},E1:{value:V()},E2:{value:V()},sm:{value:null},sx:{value:new T.Matrix4()},sh:{value:0},np:{value:12}},depthTest:false,depthWrite:false,
 vertexShader:ATG+'uniform vec3 cp;varying vec2 u;varying vec3 vS,vA;void main(){u=position.xy*.5+.5;vS=sunT(cp);float el=dot(normalize(cp),uSun);vA=max(uSL,.05)*mix(vec3(.016,.024,.046),vec3(.70,.72,.78),smoothstep(-.12,.35,el))+vec3(.012);gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`#include <packing>
varying vec2 u;varying vec3 vS,vA;`+pix+`uniform vec3 cp,uSun,uFc,E1,E2,uBc;uniform vec4 uBp;uniform mat3 cr;uniform float uFd,uFs,uFh,uFk,uNr,uT,uNub,uSub,uTe,sh;uniform int np;uniform sampler2D sm,uN;uniform mat4 sx;
float luz(vec3 p){if(sh<.5)return 1.;vec3 q=(sx*vec4(p,1.)).xyz;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;return step(q.z-.0004,unpackRGBAToDepth(texture2D(sm,q.xy)));}
float ru(vec3 p,float h){vec2 a=vec2(dot(p,E1),dot(p,E2));return texture2D(uN,a/95.+vec2(uT*.006,h/60.)).r*.62+texture2D(uN,a/27.+vec2(uT*.018+h/21.,uT*.004)).g*.38;}
void main(){vec3 P=vp(u);float ln=length(P);vec3 d=cr*(P/ln);float D=min(ln,7000.),D1=min(D,uTe>.5?22.:uSub>.5?45.:150.);float mu=dot(d,uSun),g=.72,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);float ph=.42+.40*min(hg,9.);float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 L=vec3(0.);float Tr=1.,pt=0.;float n=float(np);vec3 S=vS*(1.-.9*uNub);
 for(int i=0;i<18;i++){if(i>=np)break;float f=(float(i)+r)/n,t=D1*pow(f,1.6),f2=D1*pow((float(i)+1.)/n,1.6),dt=f2-pt;pt=f2;vec3 p=cp+d*t;float h=length(p)-12000.;float li=luz(p);float nr=smoothstep(uNr*.55,uNr*1.25+.4,t);
  if(uSub>.5){vec3 q=p-uSun*(h/max(dot(normalize(p),uSun),.2));vec2 a=vec2(dot(q,E1),dot(q,E2));float c=texture2D(uN,a/9.+uT*.012).r*texture2D(uN,a/6.-uT*.016).g;L+=vec3(.10,.46,.50)*S*li*pow(c*2.1,4.)*.05*dt*exp(-t*.05)*exp(min(h,0.)*.045)*nr;continue;}
  if(uTe>.5){L+=S*li*ph*.0075*dt*(.5+ru(p*4.,h))*nr;}
  else{float m=ru(p,h),de=uFd*exp(-max(h-uFh,0.)/uFs)*(.25+1.5*smoothstep(.25,.75,m));de+=uFk*.030*exp(-max(h-uFh,0.)/1.1)*smoothstep(.45,.70,ru(p*2.2+E1*uT*-9.,h));de*=nr;float e=exp(-de*dt);L+=Tr*(1.-e)*uFc*(S*li*ph*.62+vA*.72);Tr*=e;}
  {vec3 b=uBp.xyz-p;float w=uBp.w;L+=Tr*uBc*.010*dt*nr/(1.+dot(b,b)/(w*w)*3.)*step(D1,60.+w*0.+100.);}}
 if(uSub<.5&&uTe<.5&&D>D1)for(int i=0;i<5;i++){float a=(float(i)+r)/5.,b=(float(i)+1.)/5.,t=D1+(D-D1)*a*a,f2=D1+(D-D1)*b*b,dt=f2-pt;pt=f2;vec3 p=cp+d*t;float h=length(p)-12000.;float de=uFd*.55*exp(-max(h-uFh,0.)/uFs)*(.4+1.1*ru(p*.25,h));float e=exp(-de*dt);L+=Tr*(1.-e)*uFc*(S*ph*.55+vA*.75);Tr*=e;}
 gl_FragColor=vec4(min(L,vec3(6.)),Tr);}`});
 const srM=mk('varying vec2 u;uniform sampler2D t,uN;uniform vec2 p;uniform vec3 uv_;uniform float uT,uWet;'+pix+'void main(){gl_FragColor=vec4(0.);float m=1.-texture2D(t,u).a;if(m<.05)return;vec3 P=vp(u);float z=-P.z;if(z>420.)return;vec3 a=vp(u+vec2(p.x,0.))-P,b=P-vp(u-vec2(p.x,0.)),c=vp(u+vec2(0.,p.y))-P,d=P-vp(u-vec2(0.,p.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy)),V=P/z;V=normalize(P);float up=dot(N,uv_);if(up>.75)N=normalize(mix(N,uv_,.7));if(up>.6){vec2 w=vec2(P.x/z,-1./max(z,.5))*14.;vec4 r=texture2D(uN,w*.21+uT*.02),r2=texture2D(uN,w*.11-uT*.013);N=normalize(N+vec3(r.r-.5,0.,r2.g-.5)*.09*(m>.9?1.:uWet*.35));}float nv=max(-dot(V,N),0.);float F=(.05+.95*pow(1.-nv,5.))*m;if(F<.012)return;vec3 R=reflect(V,N);float r0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 O=P+N*(.02+z*.004);float s=.10+z*.012,l=s*r0,pl=0.;vec2 q;for(int i=0;i<22;i++){vec3 S=O+R*l;if(S.z>-.2)return;q=(S.xy/(-S.z*fv))*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return;float e=-S.z-lz(q);if(e>0.){if(e<s*2.2+.25){float A=pl,B=l;for(int j=0;j<5;j++){float M=(A+B)*.5;S=O+R*M;q=(S.xy/(-S.z*fv))*.5+.5;if(-S.z>lz(q))B=M;else A=M;}vec2 g=smoothstep(vec2(0.),vec2(.10),q)*smoothstep(vec2(0.),vec2(.10),1.-q);float k=F*g.x*g.y*smoothstep(.2,-.3,R.z);gl_FragColor=vec4(min(texture2D(t,q).rgb,vec3(6.))*k,k);return;}}pl=l;l+=s;s*=1.24;}}',{t:{value:null},uN:U.uN,uT:U.uT,uWet:U.uWet,p:{value:new T.Vector2()},uv_:{value:V()},...cm});
 let voA=null,voB=null,srA=null,srB=null,fe_=4;
"""
r("\n let aoA=null,aoB=null,",VO+" let aoA=null,aoB=null,")
r("uniform sampler2D t,b,r,ao,df;uniform float dk,bl,","uniform sampler2D t,b,r,ao,df,vo,sr;uniform float dk,vk,sk,bl,")
r("a*=mix(vec3(.10,.09,.12),vec3(1.),texture2D(ao,u).r);","{vec4 g=texture2D(ao,u);float l=dot(a,vec3(.3,.59,.11));vec3 al=a/(l+.22);a*=mix(vec3(.10,.09,.12),vec3(1.),g.a);a+=g.rgb*mix(vec3(.5),al,.75)*.42;}if(sk>0.){vec4 s=texture2D(sr,u);a=a*(1.-s.a)+s.rgb;}if(vk>0.){vec4 v=texture2D(vo,u);a=a*v.a+v.rgb;}")
r("df:{value:null},dk:{value:0}}","df:{value:null},dk:{value:0},vo:{value:null},sr:{value:null},vk:{value:0},sk:{value:0}}")
r("[A,aoA,aoB,dfA,","[A,aoA,aoB,dfA,voA,voB,srA,srB,")
r("dfA=rt(a,b)}","dfA=rt(a,b);srA=rt(a,b);srB=rt(a,b);const c=qMode==='auto'&&prA<1.05?1:0;voA=rt(a>>c,b>>c);voB=rt(a>>c,b>>c)}")
r("pass(aoM,aoA);","aoM.uniforms.t.value=A.texture;pass(aoM,aoA);")
r("pass(blM,aoB);","pass(blM,aoB);{const fr=qMode==='auto'&&prA<1.05,f=fin.uniforms,v=voM.uniforms;cU.cp.value.copy(cam.position);RUT.setFromMatrix4(cam.matrixWorld);v.uFd.value=ARN.d;v.uFs.value=ARN.s;v.uFh.value=ARN.h;v.uFk.value=ARN.k;v.uNr.value=ARN.nr=OD.film?mix(ARN.nr,max(1,FAR_),.2):mix(ARN.nr,1.2,.1);v.uFc.value.copy(ARN.cor);v.E1.value.copy(wUv.uE.value);v.E2.value.copy(wUv.uNn.value);v.sm.value=sun.shadow.map?.texture||null;v.sh.value=sun.castShadow&&sun.shadow.map?1:0;v.sx.value.copy(sun.shadow.matrix);v.np.value=fr?7:qMode==='alta'?18:12;f.vk.value=body.id||gone?0:1;if(f.vk.value){pass(voM,voA);blM.uniforms.t.value=voA.texture;blM.uniforms.p.value.set(1/voA.width,1/voA.height);pass(blM,voB);f.vo.value=voB.texture}f.sk.value=fr||U.uSub.value>.5||body.id?0:1;if(f.sk.value){srM.uniforms.t.value=A.texture;srM.uniforms.p.value.set(1/A.width,1/A.height);srM.uniforms.uv_.value.copy(H.up).transformDirection(cam.matrixWorldInverse);pass(srM,srA);blM.uniforms.t.value=srA.texture;blM.uniforms.p.value.set(1/srA.width,1/srA.height);pass(blM,srB);f.sr.value=srB.texture}}")
r("dfM.uniforms.fd.value=foc_;","{const q=min(1,.25);{const n=min(d,PER_)-.45,l=max(d,FAR_)+.45;fe_=n<fe_?n:mix(fe_,n,q);fd_=l>fd_||l<fd_*.5?l:mix(fd_,l,q)}dfM.uniforms.fe.value=fe_;dfM.uniforms.fd.value=fd_}")
r("let voA=null,","let fd_=6,voA=null,")
r("function focoF(){let b=1e9,d=0;","let PER_=5,FAR_=5;function focoF(){let b=1e9,d=0;PER_=1e9;FAR_=0;")
r("const k=hypot(_v.x,_v.y*.6)+z*.09","PER_=min(PER_,z);if(z<11)FAR_=max(FAR_,z);const k=hypot(_v.x,_v.y*.6)+z*.09")
r("a+=vec3(1.,.86,.66)*g*.016*su.z","a+=vec3(1.,.86,.66)*g*.011*su.z")
r("updClima(dt,rdt);updAgua(dt,rdt);","updClima(dt,rdt);updAgua(dt,rdt);updAr(dt,rdt);")

r("vcMat('carro',{","vcMat('carro',{env,")
# o sol entra pelas janelas e portas de vidro
r("x.castShadow=x.receiveShadow=true;x.frustumCulled=false;this.g.add(x)","x.castShadow=x.receiveShadow=true;x.customDepthMaterial=setD;x.frustumCulled=false;this.g.add(x)")
r("class Set3{","const setD=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});setD.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\\nattribute float aM;varying float vM;').replace('#include <begin_vertex>','#include <begin_vertex>\\nvM=aM;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\\nvarying float vM;').replace('void main() {','void main() {if(vM>11.5||(vM>4.5&&vM<5.4))discard;')};\nclass Set3{")
r("clouds.visible=!gone;","clouds.visible=!gone&&U.uSub.value<.5;")
# medidor de foco para os testes: rostos na tela que estariam borrados
r("let PER_=5,FAR_=5;","let PER_=5,FAR_=5;const foraFoco=()=>{const u=post.dbg?.();if(!u||!OD.film||!u.dk)return'';let t='';for(const a of atores){if(!a.visible||a.parent!==scene)continue;_v.copy(a.olho());const z=_v.distanceTo(cam.position);_v.project(cam);if(_v.z>1||abs(_v.x)>1||abs(_v.y)>.9||z>11)continue;if(z<u.fe||z>u.fd)t+=`${a.nome||a.o?.n||'?'} z${z.toFixed(2)} fora de ${u.fe.toFixed(2)}-${u.fd.toFixed(2)} ok${a.ok} x${_v.x.toFixed(2)} y${_v.y.toFixed(2)}; `}return t};/*post.dbg*/")
r(" return{set(w,h,e){on=ok&&e;"," return{dbg:()=>({fe:dfM.uniforms.fe.value,fd:dfM.uniforms.fd.value,dk:fin.uniforms.dk.value}),set(w,h,e){on=ok&&e;")
# menu no celular em pé: o título fica abaixo do botão Expandir e o texto tem fundo mais escuro
r("#ini h1{font-size:clamp(","@media (max-width:560px) and (orientation:portrait){#ini{background:linear-gradient(rgba(4,8,14,.35),rgba(4,8,14,.62) 45%,rgba(4,8,14,.88))!important;padding-top:84px!important;box-sizing:border-box}}\n#ini h1{font-size:clamp(")
r("meshoptimizer e FastNoise Lite.","meshoptimizer e FastNoise Lite. Texturas escaneadas do Poly Haven e corpos do MakeHuman (domínio público, CC0), preparados no Blender.")
