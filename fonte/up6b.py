r(" if(CINE)CINE.cm(cQ,CINE.t);"," if(TEST&&self.CAMT){cam.position.copy(self.CAMT[0]);_m.lookAt(self.CAMT[0],self.CAMT[1],up);cQ.setFromRotationMatrix(_m)}if(CINE)CINE.cm(cQ,CINE.t);")
r("cam.near=CINE?","cam.near=TEST&&self.CAMT?.05:CINE?")
r("cam.fov=cf;","cam.fov=TEST&&self.CAMT?(self.CAMT[2]||32):cf;const cf_=cam.fov;")
r("const t=Math.tan(cf*PI/360);skyU","const t=Math.tan(cf_*PI/360);skyU")
r("G={PH,","G={ator,") if False else None

# ---------- mundo ----------
r("uBr:{value:0},uBp","uBr:{value:0},uWet:{value:0},uSnw:{value:0},uNub:{value:0},uSub:{value:0},uNeb:{value:0},uBp")
r("uniform vec4 uBp;uniform vec3 uBc;uniform vec3 uSun;","uniform vec4 uBp;uniform vec3 uBc;uniform vec3 uSun;uniform float uWet,uSnw,uSub;")
r("gl_FragColor.rgb=gl_FragColor.rgb*vE+vI;`","gl_FragColor.rgb=gl_FragColor.rgb*vE+vI;{float dF=distance(vWP,cameraPosition);if(uSub>.5){gl_FragColor.rgb=mix(vec3(.008,.115,.15)*(.35+vST.g*.9),gl_FragColor.rgb*exp(-dF*vec3(.115,.030,.022)),exp(-dF*.052));}else if(uNub>.02&&length(vWP)<13200.){vec3 fc=vAm*vec3(.80,.86,.92)*1.05;float fd=1.-exp(-dF*(.00016+.0011*uNub*uNub));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fd*uNub*.9);}}`")
r("uH:{value:800},uL","uH:{value:800},uFl:{value:0},uL")
r("uniform float uH;varying vec4 vC;","uniform float uH,uFl;varying vec4 vC;")
r("vC.a*=smoothstep(3.,22.,-m.z)*.85+.02;","vC.a*=mix(smoothstep(3.,22.,-m.z)*.85+.02,smoothstep(.15,1.6,-m.z),uFl);")
# na história não aparecem sentinelas nem anéis do voo livre
r("if(O.h>4&&O.h<330","if(LG.treino.d.distanceTo(_v)*RE>650&&LG.deserto.d.distanceTo(_v)*RE>900&&O.h>4&&O.h<330")
r("want=c?106:26","want=OD.on&&[LG.treino,LG.deserto].some(k=>k.d.distanceTo(_v.copy(H.p).normalize())*RE<700)?0:c?106:26")
r("else if(livre&&","else if(livre&&!OD.on&&")
r("else if(altc<2400&&!DEST&&rnd()<.04)","else if(altc<2400&&!DEST&&!OD.on&&rnd()<.04)")
r("directLight.color*=vST'","directLight.color*=vST*(1.-.80*uNub)'")
# neve e chuva sobre materiais comuns
r("'#include <color_fragment>\\n'+(o.c||'')","'#include <color_fragment>\\n'+(o.c||'')+(/^(bld|frag|set|tree|house|lamp|carro|rock|grass)$/.test(o.k||'')?'if(uSnw>.01){float sU=dot(normalize(vSnN),normalize(vUp));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.94),smoothstep(.25,.75,sU+'+(/tree|grass/.test(o.k)?'.55*vRP.y':'0.')+')*uSnw*.92);}if(uWet>.01)diffuseColor.rgb*=1.-.28*uWet;':'')")
r("varying vec3 vE,vI,vST,vAm,vWP,vUp,vRP;`+(o.vp||'')","varying vec3 vE,vI,vST,vAm,vWP,vUp,vRP,vSnN;`+(o.vp||'')")
r("varying vec3 vE,vI,vST,vAm,vWP,vUp,vRP;\\n'+(o.fp||'')","varying vec3 vE,vI,vST,vAm,vWP,vUp,vRP,vSnN;\\n'+(/uniform sampler2D uN/.test(o.fp||'')?'':'uniform float uNub;')+(o.fp||'')")
r("vRP=position;vWP=(modelMatrix*wA).xyz;","vRP=position;{vec4 nn=vec4(normal,0.);\n #ifdef USE_INSTANCING\n nn=instanceMatrix*nn;\n #endif\n vSnN=(modelMatrix*nn).xyz;}vWP=(modelMatrix*wA).xyz;")
# fundo do mar de verdade perto da câmera e malha de água
r("const r=R+(e?max(O.h,0):O.h);","const r=R+(e&&n.l<5?max(O.h,0):O.h);if(O.h<mnh)mnh=O.h;")
r("const nw=!n.m;let g=nw?","const nw=!n.m;const agua=e&&n.l>=5&&mnh<1.2;let g=nw?")
r("build(n){const F=","build(n){let mnh=1e9;const F=")
r("g.boundingSphere=new T.Sphere(V(),sqrt(rad)+sk);n.dirty=false}","g.boundingSphere=new T.Sphere(V(),sqrt(rad)+sk);n.dirty=false;if(agua&&!n.w){const q=new T.BufferGeometry(),W=new Float32Array(NV*NV*3);for(let j=0,k=0;j<NV;j++)for(let i=0;i<NV;i++,k++){fdir(n.f,n.u+(cl(i,1,NV-2)-1)*st,n.v+(cl(j,1,NV-2)-1)*st,_v);const sk2=i<1||j<1||i>NV-2||j>NV-2?n.sz*.004:0;W[k*3]=_v.x*(RE-sk2)-C.x;W[k*3+1]=_v.y*(RE-sk2)-C.y;W[k*3+2]=_v.z*(RE-sk2)-C.z}q.setAttribute('position',new T.BufferAttribute(W,3));q.setAttribute('normal',g.attributes.normal);q.setAttribute('aD',g.attributes.aD);q.setIndex(cIdx);q.boundingSphere=new T.Sphere(V(),n.sz);n.w=new T.Mesh(q,marM);n.w.renderOrder=6.5;n.w.receiveShadow=true;n.m.add(n.w)}}")
r("scene.remove(n.m);n.m.geometry.dispose()","scene.remove(n.m);n.m.geometry.dispose();n.w?.geometry.dispose()")
r("return this.id?r:max(r,0)};const a=h(0,0)","return this.id||fundo?r:max(r,0)};const a=h(0,0)");r(" mesh(p){"," mesh(p,fundo){")
r("else if(h<=0.03){gW=1.;","else if(h<=0.03&&length(cameraPosition)<13400.&&gF<1600.){vec3 sd=mix(vec3(.46,.38,.26),vec3(.20,.22,.20),smoothstep(3.,28.,-h));k=sd*(.75+va*.8);k=mix(k,vec3(.10,.13,.09),smoothstep(.55,.7,b.r)*smoothstep(4.,14.,-h)*.6);float ca=pow(1.-abs(tri(q/7.+uT*.03,w).r-tri(q/7.-uT*.035,w).g),9.);k*=1.+ca*1.6*exp(h*.09);}\n else if(h<=0.03){gW=1.;")
# dunas
r("h+=n3(X/21,Y/21,Z/21)*1.6*s;","{const dz=samp(dry,lon,lat);if(dz>.35&&mm<.4){const q=ss(.35,.75,dz)*s*(1-mm*2.2),wv_=a*3+c*.6,u=(X*.62+Y*.28+Z*.73)/118+wv_,v=abs(sin(u)),d1=pow(1-v,1.6);h+=q*(d1*17*(.55+b*.8)+pow(1-abs(sin(u*3.1+c*2)),2)*2.2)}}h+=n3(X/21,Y/21,Z/21)*1.6*s;")
r("k=mix(sd,gs,smoothstep(.18,.42,m));","{float du=1.-smoothstep(.18,.34,m);float rp=sin(dot(q,vec3(1.9,.8,2.3))+tri(q/16.,w).r*11.);sd*=1.+.16*rp*du*nr;gB+=vec3(.9,.3,1.)*cos(dot(q,vec3(1.9,.8,2.3))+tri(q/16.,w).r*11.)*.16*du*nr;}k=mix(sd,gs,smoothstep(.18,.42,m));")
r("k=mix(k,vec3(.80,.84,.90)*(1.+va*.12),sn);","sn=max(sn,uSnw*smoothstep(.45,.75,sl+va*.12)*(1.-vSc*.7));k=mix(k,vec3(.80,.84,.90)*(1.+va*.12),sn);")
r("k=mix(k,vec3(.085,.085,.09)*(1.+va*.5),vD4.w);","k=mix(k,vec3(.085,.085,.09)*(1.+va*.5),vD4.w);k*=1.-.35*uWet;gR=mix(gR,mix(.45,.08,smoothstep(.5,.62,b.g)),uWet*smoothstep(.93,.99,sl));")
# nuvens fechadas
r("return smoothstep(.55,.78,a*.72+b*.36);}","return smoothstep(.55-.42*uNub,.78-.22*uNub,a*.72+b*.36);}") 
r("const TRI=`uniform sampler2D uN;uniform float uT;","const TRI=`uniform sampler2D uN;uniform float uT;uniform float uNub;")
# plataformas planas e tamanhos de cidade
r("for(const k of F.crat){const q=hypot(x-k.x,y-k.y,z-k.z)*RE/k.r;","for(const k of F.pl||[]){const q=hypot(x-k.d.x,y-k.d.y,z-k.d.z)*RE;if(q<k.r*1.7){const w=1-ss(k.r,k.r*1.7,q);h=mix(h,k.h,w)}}for(const k of F.crat){const q=hypot(x-k.x,y-k.y,z-k.z)*RE/k.r;")
r("this.F={city:id?[]:CITY,","this.F={pl:id?[]:PLAT,city:id?[]:CITY,")
r("return{city:F.city.filter(","return{pl:F.pl.filter(k=>ok(k.d,k.r*1.7)),city:F.city.filter(")
r("const DOME=[","const PLAT=[];\nconst DOME=[")
r("const em={city:[],","const em={pl:[],city:[],")
r("['Sydney',150.9,-33.8]].map(([n,a,b])=>({n,d:ll(a,b),h:0}))","['Sydney',150.9,-33.8],['São Paulo',-53.2,-22.3],['Atenas',23.6,38.3],['Madri',-3.8,40.4],['Reykjavik',-20.5,64.2,.5],['Vila Serena',-41.9,-17.6,.27],['Ouro Velho',-46.3,-19.6,.34],['Marrakech',-7.2,31.2,.55],['Zermatt',8.4,46.9,.24],['Siwa',26.4,28.2,.26]].map(([n,a,b,t])=>({n,d:ll(a,b),h:0,t:t||1}))")
r("if(d>555)continue;add(x,y,35,.5,35,0x8f8d88);if(hypot(x+23,y)<552)","const Rc=555*c.t;if(d>Rc)continue;add(x,y,35,.5,35,c.t<.4?0x7d7a5e:0x8f8d88);if(hypot(x+23,y)<552*c.t)")
r("if(hypot(x,y+23)<552)add(x,y+23,35,.3,11,0x3a3b3e);if(i>0&&i<4&&j>-4&&j<0){","if(hypot(x,y+23)<552*c.t)add(x,y+23,35,.3,11,0x3a3b3e);if(c.t>.8&&i>0&&i<4&&j>-4&&j<0){")
r("const k=1-d/560,big=r()<k*k*1.1&&!(i>3&&i<9&&j>-7&&j<1);","const k=1-d/560,big=c.t>.8&&r()<k*k*1.1&&!(i>3&&i<9&&j>-7&&j<1);if(c.t<.8){for(const[a,b]of[[-9,-9],[9,-9],[-9,9],[9,9]])if(r()<(c.t<.4?.72:.9)){const w=8+r()*4,h=c.t<.4?3.6+r()*1.6:5+r()*(c.t>.45?14:6);c.vt=c.vt||[];add(x+a,y+b,w,h,8+r()*4,pal[r()*12|0]);c.vt.push(L.length-1)}continue}")
r("if(hypot(x,y)>550)continue;P.push(","if(hypot(x,y)>550*c.t)continue;P.push(")
r("if(hypot(i,j)*46>550)return;","if(hypot(i,j)*46>550*c.t)return;")
s=s.replace("302500-a.l*a.l","302500*c.t*c.t-a.l*a.l");r("a.l=(cl(l,-11,11)+.5)*46;","a.l=(cl(l,-floor(11*c.t),floor(11*c.t))+.5)*46;")
# telhados nas casas pequenas
r("scene.add(m);c.m=m;c.o=o;","scene.add(m);if(c.vt){const rs=new T.Shape([new T.Vector2(-.56,0),new T.Vector2(.56,0),new T.Vector2(0,.32)]),rg=new T.ExtrudeGeometry(rs,{depth:1.12,bevelEnabled:false}).translate(0,0,-.56);const I=new T.InstancedMesh(rg,OBJ[4].material,c.vt.length);{const n=rg.attributes.position.count;rg.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3))}c.vt.forEach((k,i)=>{const b=L[k];I.setMatrixAt(i,_m.compose(V().copy(b.p).addScaledVector(b.u,b.h-.02),b.q,V(b.w,b.w,b.d)));I.setColorAt(i,cc.setHex([0xa0452a,0x8a3b26,0xb5603a,0x6b4a3a][i%4]))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.position.copy(o);scene.add(I);c.tel=I}c.m=m;c.o=o;")
r("for(const[I]of c.dec||[])I.visible=d<2600&&!gone}","for(const[I]of c.dec||[])I.visible=d<2600&&!gone;if(c.tel)c.tel.visible=c.m.visible;if(c.pir===undefined&&c.n==='Cairo'&&d<5000)piramides()}")
r("cape.visible=!fp;bodyM.visible=true;","cape.visible=!fp&&!OD.civ;bodyM.visible=!OD.civ;")

# sol, nebulosa e raios
r("s+=uSI*vec3(1.,.95,.88)*(smoothstep(.99986,.99991,mu)*45.+pow(max(mu,0.),2600.)*1.6+pow(max(mu,0.),180.)*.05);","""{float hzS=1.-smoothstep(-.02,.34,dot(normalize(cameraPosition),uSun));float an=acos(min(mu,1.)),R=mix(.0165,.027,hzS*uAt),x=an/R;vec3 X=normalize(cross(uSD,vec3(.31,.9,.2))),Y=cross(uSD,X);float th=atan(dot(d,Y),dot(d,X));float ld=sqrt(max(0.,1.-x*x));float gr=texture2D(uN,vec2(dot(d,X),dot(d,Y))*9.).r;vec3 disc=mix(vec3(1.,.62,.30),vec3(1.,.96,.88),ld)*(26.+22.*ld)*(.9+.2*gr)*smoothstep(1.03,.97,x);float ry=.55+.45*sin(th*7.+texture2D(uN,vec2(th*.159,.3)).r*9.)*sin(th*11.+1.7);vec3 cor=vec3(1.,.86,.62)*(exp(-x*.55)*1.5+exp(-x*.16)*(.16+.22*ry)+.05/(1.+x*x*.012));s+=uSI*(disc+cor)*(1.-uNub*.93);}
 if(uNeb>.001){vec3 w=pow(abs(d),vec3(4.));w/=w.x+w.y+w.z;vec3 p=d*.55;
 #define T3(a) (texture2D(uN,(a).zy)*w.x+texture2D(uN,(a).xz)*w.y+texture2D(uN,(a).xy)*w.z)
 vec4 a=T3(p+.1),b2=T3(p*2.3+a.rgb*.22),c2=T3(p*6.1+b2.rgb*.18);float ne=smoothstep(.40,.86,a.r*.6+b2.g*.38+c2.b*.14),dk=smoothstep(.50,.72,b2.r*.62+c2.g*.42);vec3 nk=mix(vec3(.10,.03,.26),vec3(.85,.16,.32),smoothstep(.35,.7,a.g));nk=mix(nk,vec3(.08,.52,.80),smoothstep(.45,.75,b2.b));nk=mix(nk,vec3(1.25,.78,.42),smoothstep(.62,.9,ne*b2.g*1.7));s+=uNeb*nk*ne*(1.-dk*.8)*(.55+1.5*c2.r*b2.g);}""")
r("varying vec3 vD;uniform sampler2D uN;uniform vec3 uSD;uniform float uSI;","varying vec3 vD;uniform sampler2D uN;uniform vec3 uSD;uniform float uSI,uNub,uNeb,uSub;")
r("gl_FragColor=vec4(s*E+I,1.);${TM}}`}));sky.frustumCulled","vec3 oC=s*E+I;if(length(cameraPosition)<13200.){float ov=dot(I,vec3(.33));oC=mix(oC,vec3(ov)*vec3(.80,.87,.95)*.62+vec3(.012),uNub*.86);}if(uSub>.5)oC=vec3(.008,.115,.15)*(.25+dot(I,vec3(.8)));gl_FragColor=vec4(oC,1.);${TM}}`}));sky.frustumCulled")
# passo do herói: nadar, cenários
r("H.gh=g;let bx=altc<450&&!body.id?boxAt(H.p,.3):null;","H.gh=g;H.fundo=!body.id&&g<=.05&&altc<60?body.mesh(H.p,1):g;if(H.st==='swim'){nadar(rdt,dt,altc);return}if(H.fundo<-1.2&&altc<.7&&(H.st==='slam'||H.st==='fall'||H.st==='land'||(H.st==='fly'&&(fwd.dot(up)<-.22||I.dn||H.v.dot(up)<-14))||(H.st==='ground'&&H.v.length()<22))){entraAgua();nadar(rdt,dt,altc);return}{const c=altc<450?setPiso(H.p):null;if(c!==null){g=max(g,altc+c);H.gh=g}}let bx=altc<450&&!body.id?boxAt(H.p,.3):null;")
r("H.gh=g2;alt=a2-g2;","if(a2<450){const c=setPiso(H.p);if(c!==null)g2=max(g2,a2+c)}H.gh=g2;alt=a2-g2;")
r("function step(rdt,dt){","""function entraAgua(){const v=H.v.length();if(H.st==='ground'&&v<22&&v>.1)H.v.multiplyScalar(.5);splash(H.p.clone(),cl(.35+v*.02,.4,3.6),v>5?V().copy(H.v).normalize():null);H.st='swim';H.sub=false;H.swT=0;shake=max(shake,min(.8,v*.003))}
function nadar(rdt,dt,altc){const up=H.up,lv=mareH(H.p,clock)*.95;H.swT+=dt;const fd=body.mesh(H.p,1);H.fundo=fd;const prof=lv-altc,mv=min(1,hypot(I.mx,I.my));des.copy(fwd).multiplyScalar(I.my).addScaledVector(rgt,I.mx);const sup=prof<1.75&&!I.dn&&!(I.my>.2&&fwd.dot(up)<-.35);if(sup)des.addScaledVector(up,-des.dot(up));const vm=I.bo?95:7.5;if(I.bo&&mv<.1)des.copy(fwd);des.multiplyScalar(vm).addScaledVector(up,(I.up-I.dn)*(I.bo?40:7));H.v.lerp(des,1-exp(-(I.bo?1.6:2.4)*dt));if(sup&&!I.up)H.v.addScaledVector(up,(prof-1.32)*9*dt-H.v.dot(up)*2*dt);else if(!mv&&!I.dn&&!I.bo)H.v.addScaledVector(up,.9*dt);
 H.p.addScaledVector(H.v,dt);let a=H.p.distanceTo(body.c)-RE;const f2=body.mesh(H.p,1);if(a<f2+.15){H.p.addScaledVector(up,f2+.15-a);a=f2+.15;const vn=-H.v.dot(up);if(vn>0)H.v.addScaledVector(up,vn);if(vn>30&&rnd()<.5)dust(H.p,up,4,6,2,COL.areia,2)}
 H.sub=lv-a>1.5;H.alt=max(0,a);H.alt0=a;H.sp=H.v.length();H.M=0;H.gh=0;H.air=1;
 if((I.up&&a>lv-1.1&&H.swT>.4)||(a>lv+.2&&H.v.dot(up)>4)){const v=H.v.length();H.st='fly';H.sub=false;H.v.addScaledVector(up,I.up?12:2);H.p.addScaledVector(up,.9);splash(H.p.clone(),cl(.5+v*.02,.5,3),null);I.upT=0;I.upP=0}
 else if(f2>-.95&&a>f2-.2&&lv-f2<1.15){H.st='ground';H.sub=false;H.p.addScaledVector(up,max(0,f2-a));H.v.addScaledVector(up,-H.v.dot(up))}
 const sp=H.v.length(),fast=ss(.8,4,sp),dv=V().copy(H.v).normalize(),fh=V().copy(fwd).addScaledVector(up,-fwd.dot(up)).normalize();const y=V().copy(up),z=V().copy(fh);if(fast>0){y.lerp(H.sub||sp>12?dv:_w.copy(dv).addScaledVector(up,.35).normalize(),fast*.92);z.multiplyScalar(1-fast).addScaledVector(up,-fast)}y.normalize();const x=V().crossVectors(y,z).normalize();z.crossVectors(x,y);hero.quaternion.slerp(_q.setFromRotationMatrix(_m.makeBasis(x,y,z)),1-exp(-5*dt));
 if(sp>45)pose('fly',dt,6);else{const k=clock*(2.2+sp*.45),A=.35+fast*.65;POSE.crawl={0:[.02],1:[-.05,sin(k)*.22*fast],2:[-.45*fast],3:[-1.5-sin(k)*1.35*A,0,.25],4:[-.35-.4*max(0,cos(k))],8:[-1.5+sin(k)*1.35*A,0,-.25],9:[-.35-.4*max(0,-cos(k))],5:[sin(k*2.1)*.30],6:[.25+.2*sin(k*2.1+1)],7:[.8],10:[-sin(k*2.1)*.30],11:[.25-.2*sin(k*2.1+1)],12:[.8]};pose('crawl',dt,9)}}
function step(rdt,dt){""")
r("const h=max(body.id?-99:0,body.hAt(cam.position))+(fp?.2:.7);","const h=(H.st==='swim'?(H.sub?body.mesh(cam.position,1):max(nivel(cam.position)+.25,0)):max(body.id?-99:0,body.hAt(cam.position)))+(fp?.2:H.st==='swim'?.35:.7);")
r(" camInit=false;const a=cam.position"," if(!fp&&!OD.film)setCam(foc,cam.position);camInit=false;const a=cam.position")
r("const wat=()=>!body.id&&H.gh<=.05;","const wat=()=>!body.id&&H.fundo<-.2;")
r("clock+=dt;U.uT.value=clock;","clock+=dt;U.uT.value=clock;OD.antes?.(dt,rdt);")
r("updGrass();lum();","updGrass();updClima(dt,rdt);updAgua(dt,rdt);for(const s of SETS)s.g.visible=!gone&&!s.off&&cam.position.distanceTo(s.p)<s.vis;OD.depois?.(dt,rdt);lum();")
r("const PLAT=[];","const PLAT=[],OD={civ:false,film:null,teto:false,luz:1};")
r("for(const c of CITY){c.h=cl(earthH(c.d.x,c.d.y,c.d.z,em),7,70)}","for(const c of CITY){c.h=cl(earthH(c.d.x,c.d.y,c.d.z,em),7,c.t<.4?110:70)}preparaMundo(em);")

r("if(q<1000){const w=1-ss(600,1000,q);h=mix(h,k.h,w);ct=max(ct,1-ss(560,640,q))}","const Ct=k.t;if(q<1000){const w=1-ss(600*Ct+20,1000*Ct+60,q);h=mix(h,k.h,w);ct=max(ct,1-ss(560*Ct+6,600*Ct+18,q))}")
r("if(q<k.r*1.7){const w=1-ss(k.r,k.r*1.7,q);h=mix(h,k.h,w)}","if(q<k.r*1.7){const w=1-ss(k.r,k.r*1.7,q);h=mix(h,k.h,w);if(q<(k.n==='casa'?27:k.n==='campus'?108:k.n==='ponte'?90:k.r))O.pl=1}")
r("for(const k of F.pl||[])","O.pl=0;for(const k of F.pl||[])")
r("O.c<.01&&!O.s)","O.c<.01&&!O.s&&!O.pl)")
r("if(h<3||O.c>.02)continue;","if(h<3||O.c>.02||O.pl)continue;")
r("if(h<3||O.c>.01||","if(h<3||O.c>.01||O.pl||")
# regras da história dentro do passo
r("H.v.addScaledVector(up,body.id?13:9);H.jh=altc","H.v.addScaledVector(up,OD.on&&!body.id?(OD.pode('pulo')?(I.bo?38:24):4.3):body.id?13:9);H.jh=altc")
r("else if(H.st==='fall')takeoff(6)}","else if(H.st==='fall'&&OD.pode('voo'))takeoff(6)}")
r("if(I.upT>.28)takeoff(14)","if(I.upT>.28&&OD.pode('voo'))takeoff(14)")
r("if(I.im){I.im=0;if((","if(I.im){I.im=0;if(OD.pode('voo')&&(")
r("H.v.add(des);if(I.bo)takeoff(5)","H.v.add(des);if(I.bo&&OD.pode('voo'))takeoff(5)")
r("if(I.bo&&fwd.dot(up)>.38)takeoff(30)","if(I.bo&&fwd.dot(up)>.38&&OD.pode('voo'))takeoff(30)")
r("let t=mv*(body.id?7:13);if(I.bo){","let t=mv*(body.id?7:OD.on?3.4:13);if(I.bo&&!OD.pode('vel'))t=mv*7.2;else if(I.bo&&!(OD.on&&mv<.1&&s<1&&OD.teto)){")
r("vn>45)){","vn>(OD.on?60:45))){")
r("updLaser(dt,rdt){const on=I.fire&&play&&!CINE&&","updLaser(dt,rdt){const on=I.fire&&play&&!CINE&&!OD.film&&OD.pode('laser')&&")
r("if(play&&!CINE){if(H.stun","if(play&&!CINE&&!OD.film){if(H.stun")
r("cQ.setFromRotationMatrix(_m)}if(CINE)","cQ.setFromRotationMatrix(_m)}if(OD.film)OD.film.cm(cQ);if(CINE)")
r("cam.fov=TEST&&self.CAMT?(self.CAMT[2]||32):cf;","cam.fov=TEST&&self.CAMT?(self.CAMT[2]||32):OD.film?OD.film.fv:cf;")
r("const cf_=cam.fov;","const cf_=cam.fov;")
r("cam.near=TEST&&self.CAMT?.05:CINE?","cam.near=TEST&&self.CAMT?.05:OD.film?.06:CINE?")
r("const D=!play?","const D=OD.teto?OD.teto:OD.civ&&play&&sp<25?3.9:!play?")
r("lum();updSound","lum();OD.luzes?.();updSound")
r("const tg=DEST?","const tg=OD.mk?OD.mk():DEST?")
r("$('fim').hidden&&$('des').hidden&&$('his').hidden;","$('fim').hidden&&$('des').hidden&&$('his').hidden&&!OD.film;")
r("max(act,LZ.a*.6,","max(act,OD.ten||0,LZ.a*.6,")
r("PLAT=[],OD={civ:false,","PLAT=[],OD={on:false,POD:{},pode:k=>!OD.on||!!OD.POD[k],civ:false,")
r("if(OD.film)OD.film.cm(cQ);","if(OD.film)OD.film.cm(cQ);")
r("bodyM.visible=!OD.civ;","bodyM.visible=!OD.civ&&!OD.film;if(OD.film)cape.visible=false;")
r("capOn=false;livre=true;clearEnt();DLG.q=[]","capOn=false;livre=true;OD.sai?.();clearEnt();DLG.q=[]")
r("function startCap(i,tp){","function startCap(i,tp){OD.sai?.();")
r("if((e.code==='Escape'||e.code==='KeyP')&&!CINE){","if(e.code==='KeyF'){OD.acao_?.();return}if(e.code==='KeyG'){OD.energia?.(1);return}if((e.code==='Escape'||e.code==='KeyP')&&!CINE){")
r("addEventListener('keyup',e=>{key[e.code]=0;","addEventListener('keyup',e=>{key[e.code]=0;if(e.code==='KeyG')OD.energia?.(0);")
# menu
r("<h1>Além do Som</h1>","<h1>O Despertar</h1>")
r("<p>Uma máquina na Lua está apagando todos os sons da Terra. Só um herói faz barulho suficiente para vencer.</p>","<p>Um acidente, um buraco negro e uma segunda chance. Viva a história de Davi em 8 capítulos, com cenas de filme e jogo.</p>")
r('<div class="row" id="go" hidden>','<div class="row" id="go" hidden><button class="b m" id="oC" hidden>Continuar</button><button class="b m" id="oN">Novo jogo</button>')
r('<button class="b m" id="gC" hidden>Continuar</button><button class="b m" id="gF">Começar a história</button>','<button class="b" id="gC" hidden>Continuar</button><button class="b" id="gF">História de Kairo</button>')
r('Voo livre</button></div>','Voo livre</button><button class="b" id="oS">Configurações</button><button class="b" id="oR">Créditos</button></div>')
r("b.textContent=`Continuar no capítulo ${capS+1}`;$('gF').classList.remove('m')","b.textContent=`Kairo: capítulo ${capS+1}`")
r('<div id="aju" class="scr" hidden>','<div id="cred" class="scr" hidden><h2>Créditos</h2><p>História original de Felipe. Jogo feito com Three.js, Jolt Physics, Recast Navigation, meshoptimizer e FastNoise Lite. Personagens, música e sons criados para este jogo.</p><div class="row"><button class="b" id="crX">Voltar</button></div></div><div id="cine" hidden><i class="c1"></i><div class="c2"><p id="cF"></p><div id="cE" class="row"></div></div><button id="cP">Pular cena</button></div><div id="fd"></div><div id="cart"></div><div id="aju" class="scr" hidden>')
r('<div id="mk"></div>','<div id="mk"></div><div id="odb"></div><button id="bA" hidden></button><div id="en" hidden><i></i></div>')
r('<button id="bT">Turbo</button>','<button id="bT">Turbo</button><button id="bE" hidden>Energia</button>')
r('<h3>Capítulos</h3><div class="row" id="cps"></div>','<h3>O Despertar</h3><div class="row" id="ocs"></div><div class="row" id="ote" style="margin-top:10px"><button class="b" id="oW">Clima: automático</button><button class="b" id="oH">Hora: dia</button><button class="b" id="oT">Roupa: traje de Kairo</button><button class="b" id="oM">Menu inicial</button></div><h3>História de Kairo</h3><div class="row" id="cps"></div>')
r("<li>Espaço subir, C descer, E impacto</li>","<li>Espaço subir ou pular, C descer ou mergulhar, E impacto</li><li>F falar e usar, G energia (segure para absorver, toque para soltar)</li>")
r("#aju{z-index:12;","""#cine{position:fixed;inset:0;z-index:7;pointer-events:none}#cine .c1{position:absolute;left:0;right:0;top:0;height:9vh;background:#000}#cine .c2{position:absolute;left:0;right:0;bottom:0;min-height:17vh;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px max(18px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));gap:8px;pointer-events:auto}#cF{margin:0;text-align:center;font-size:clamp(16px,2.6vw,23px);line-height:1.28;max-width:58ch;min-height:1.3em}#cF b{color:#ffb163;font-weight:600}#cE{justify-content:center}#cE .b{min-height:44px;padding:8px 18px}#cP{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(1.4vh,env(safe-area-inset-top));height:44px;padding:0 14px;pointer-events:auto;color:#d5dce4;font-size:15px}
#fd{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:6}#cart{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;opacity:0;transition:opacity .9s}#cart.v{opacity:1}#cart small{font-size:18px;color:#ffb163;font-weight:600}#cart b{font-size:clamp(38px,8vw,84px);line-height:1;font-weight:700;letter-spacing:-.01em;text-shadow:0 2px 30px #000}#cart span{font-size:clamp(16px,2.6vw,22px);max-width:40ch;margin-top:12px;color:#e4e9ef}
#odb{position:absolute;left:max(14px,env(safe-area-inset-left));top:calc(max(12px,env(safe-area-inset-top)) + 40px);width:min(46vw,260px);font-size:15px;line-height:1.25}#bA{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 52px);min-height:48px;padding:0 22px;border-radius:24px;background:var(--or);color:#180b00;font-weight:700;font-size:17px;text-shadow:none}#en{position:absolute;left:max(14px,env(safe-area-inset-left));top:calc(max(12px,env(safe-area-inset-top)) + 34px);width:84px;height:4px;border-radius:2px;background:rgba(0,0,0,.4);overflow:hidden}#en i{display:block;height:100%;background:#59d0ff;transform-origin:left}#act #bE{right:108px;bottom:176px;border-color:#59d0ff}
.od #pts,.od #cmb,.od #mis,.od #ei,.od.civ #spd{display:none!important}.od #hp{margin-top:0!important}.od #odb{top:calc(max(12px,env(safe-area-inset-top)) + 14px)}.od #en{top:calc(max(12px,env(safe-area-inset-top)) + 8px)}body.cine #hud{opacity:0;pointer-events:none}body.cine #hud *{pointer-events:none!important}body.cine #exp{z-index:9;height:40px;top:max(1vh,env(safe-area-inset-top))}.limpo #odb{opacity:.75}#cred{z-index:12;background:rgba(5,9,15,.95);justify-content:center}#cred>*{width:100%;max-width:620px;margin-inline:auto}
#aju{z-index:12;""")

r("hold('bL',()=>I.fire=1,()=>I.fire=0);","hold('bL',()=>I.fire=1,()=>I.fire=0);hold('bE',()=>OD.energia(1),()=>OD.energia(0));")
r("$('gD').onclick=()=>{full();openDest()}","""const iniOD=async i=>{full();if($('ini').hidden===false||!play){start()}else pause(false);capOD(i)};$('oN').onclick=()=>{OD.save={cap:0,rel:{},esc:{},fim:0};grava();iniOD(0)};$('oC').onclick=()=>iniOD(min(7,OD.save.at||0));if(OD.save.at>0||OD.save.fim){const b=$('oC');b.hidden=false;b.textContent=OD.save.fim?'Rever o último capítulo':`Continuar: capítulo ${OD.save.at+1}`;$('oN').classList.remove('m')}$('oR').onclick=()=>{$('cred').hidden=false};$('crX').onclick=()=>{$('cred').hidden=true};$('oS').onclick=()=>{$('pau').hidden=false;$('pR').textContent='Voltar'};
CAPS.forEach((c,i)=>{const b=document.createElement('button');b.className='b';b.textContent=`${i+1}. ${c.t}`;b.onclick=()=>{$('pau').hidden=true;iniOD(i)};$('ocs').append(b)});const WM=['auto','limpo','chuva','tempestade','neve','areia'],WN=['automático','limpo','chuva','tempestade','neve','areia'];let wi=0;$('oW').onclick=()=>{wi=(wi+1)%6;WX.modo=WM[wi];$('oW').textContent='Clima: '+WN[wi]};const HM_=['dia','tarde','por','noite','amanhecer'],HN=['dia','tarde','pôr do sol','noite','amanhecer'];let hi=0;$('oH').onclick=()=>{hi=(hi+1)%5;setHora(HM_[hi],{d:H.up.clone()});$('oH').textContent='Hora: '+HN[hi]};const TJ=['kairo','casual','fantasma'],TN=['traje de Kairo','casual','O Fantasma'];$('oT').onclick=()=>{if(OD.on)return;const k=(TJ.indexOf(OD.traje)+1)%3;OD.traje=TJ[k];$('oT').textContent='Roupa: '+TN[k]};$('oM').onclick=()=>location.reload();OD.traje='kairo';
$('gD').onclick=()=>{full();openDest()}""")
r("$('pR').onclick=()=>pause(false);","$('pR').onclick=()=>{$('pR').textContent='Continuar';if(!play){$('pau').hidden=true;return}pause(false)};")
