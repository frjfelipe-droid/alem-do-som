# relevo, plantações, vegetação que se abre e fauna
r('// ---------- céu ----------\nconst skyU',open('a_campo0.js').read()+'\n// ---------- céu ----------\nconst skyU')
r("h+=n3(X/21,Y/21,Z/21)*1.6*s;if(h<1.2)h=1.2}","h+=relevoChao(X,Y,Z,s,a,b,samp(dry,lon,lat),mm);h+=n3(X/21,Y/21,Z/21)*1.6*s;if(h<1.2)h=1.2}")
r(" O.h=h;O.m=m;O.t=t;O.c=ct;O.s=sc;O.k="," O.f=0;if(F.pl&&h>2.5&&h<260&&!ct&&!O.pl&&t>.3){const k=tal_(x,y,z);if(k&&sc<.3){O.f=k;m=k===3?.35:k===2?.52:k===1?.72:.6;sc=max(sc,min(TA.u,1-TA.u,TA.v,1-TA.v)<.03?.5:.42)}}\n O.h=h;O.m=m;O.t=t;O.c=ct;O.s=sc;O.k=")
r("(k.n==='casa'?27:k.n==='campus'?108:k.n==='ponte'?90:k.r))O.pl=1","(k.n==='casa'?27:k.n==='campus'?108:k.n==='ponte'?90:k.n==='treino'?82:k.n==='deserto'?70:k.r))O.pl=k.n==='treino'&&q>5||k.n==='deserto'&&q>4?2:1")
r("f('casa',vs,265,40,85,vs.h)","f('casa',vs,265,40,58,vs.h)")
r("f('campus',sp,-760,120,150,sp.h)","f('campus',sp,-760,120,118,sp.h)")
r("longe('treino',vs,-520,-420,130)","longe('treino',vs,-520,-420,130).r=92")
# chão das roças: terra de perto, cor da lavoura de longe
r("vec3(.15,.115,.085),c.g),vSc*.85);","vec3(.15,.115,.085),c.g),vSc*.85*mix(1.,exp(-dc/45.),smoothstep(.56,.50,vSc)));")
# mais árvores, em bosques
r("key*128","key*512");r("+120+n","+500+n");r("(P.id?14:108)","(P.id?14:250)");r("if(n>104||","if(n>243||")
r("*.9*(.35+1.1*ss(-.25,.35,n3(d.x*70,d.y*70,d.z*70)))+.03)","*.9*(.16+1.25*ss(-.12,.32,n3(d.x*70,d.y*70,d.z*70)))+.08)")
r("diffuseColor.rgb*=.75+.5*vRP.y;'}),4200)","diffuseColor.rgb*=.75+.5*vRP.y;'}),7600)")
# cor diferente em cada árvore, e ipês floridos (o tamanho serve de sorteio: é igual de perto e de longe)
TOM="{float tz=length(instanceMatrix[1].xyz);vTn=vec2(fract(tz*3.717),fract(tz*7.93));}"
CORT="{float ip=step(.90,vTn.x)*step(8.,vTz)*step(diffuseColor.b*1.15,diffuseColor.g)*%s;float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb*=mix(vec3(.80,.86,.80),vec3(1.28,1.12,.86),vTn.y);diffuseColor.rgb=mix(diffuseColor.rgb,(vTn.y>.5?vec3(1.05,.70,.06):vec3(.85,.30,.52))*(.35+lu*4.2),ip*.9);}"
r("v:'vAO=aO;vGr=3.;\\n#ifdef USE_INSTANCING\\nvGr=length(instanceMatrix[1].xyz);","v:'vAO=aO;vGr=3.;vTn=vec2(0.);\\n#ifdef USE_INSTANCING\\nvGr=length(instanceMatrix[1].xyz);"+TOM)
r("arvS.vp+='uniform float uT,uNub;';","arvS.vp+='uniform float uNub;varying vec2 vTn;'+EMPG;arvS.v=arvS.v.replace('vWP+=d;','vWP+=d;{float yb=vRP.y*vGr;if(vGr<3.)vWP+=emp(vWP,vUp,min(yb,1.3)*.55);}');arvS.c+=`"+CORT.replace('vTz','vGr')%"step(.5,vAO+.2)"+"`;")
r("arvS.fp='varying float vAO,vGr;","arvS.fp='varying vec2 vTn;varying float vAO,vGr;")
r("{k:'arvL',vp:'uniform vec4 uLod;',v:lodV,","{k:'arvL',vp:'uniform vec4 uLod;varying vec2 vTn;varying float vTz;',fp:'varying vec2 vTn;varying float vTz;',v:lodV+'vTn=vec2(0.);vTz=0.;{vTz=length(instanceMatrix[1].xyz);"+TOM+"}',")
r("c:'diffuseColor.rgb*=.72+.42*vRP.y;'}","c:`diffuseColor.rgb*=.72+.42*vRP.y;"+CORT%"step(.28,vRP.y)"+"`}")
# grama antiga dá lugar à nova; a dos cenários também se abre
r("{k:'grass',v:'{float k=smoothstep(50.,30.,distance(vWP,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(vWP-vUp*(1.-k)*1.4+vec3(1.,0.,1.)*sin(uT*2.2+vWP.x*.7)*.06*position.y,1.);}',vp:'uniform float uT;'","{k:'grass',v:vEmp,vp:EMPG+'uniform float uLg;'")
r("function updGrass(){","function updGrass(){if(typeof VG!=='undefined'&&VG.ok)return;")
r("updGrass();updClima","updGrass();updCampo(dt,rdt);updEmp(dt,rdt);FAU.up(dt,rdt);updClima")
r("|arv|arvL|tel)$/","|arv|arvL|tel|plant)$/");r("/tree|grass|arv/.test","/tree|grass|arv|plant/.test")
r("imgT(buf,B0+h.t.folhas[0],h.t.folhas[1],1),","imgT(buf,B0+h.t.folhas[0],h.t.folhas[1],1).then(async t=>{NAT.pla=await imgT(buf,B0+h.t.plantas[0],h.t.plantas[1],1);return t}),")
r("longe('deserto',si,-1900,-300,240,1,900)","longe('deserto',si,-1900,-300,240,1,900).r=100")
