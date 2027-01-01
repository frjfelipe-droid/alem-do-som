// carros: carroceria em curvas (sem quinas finas), detalhes desenhados no material em medidas reais
import {T,liga,cl,mix,suav} from './base.js';
const curva=P=>z=>{// passa pelos pontos com inclinação suave
 if(z<=P[0][0])return P[0][1];const n=P.length;if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const s=k=>(P[k+1][1]-P[k][1])/(P[k+1][0]-P[k][0]),m=k=>k===0?s(0):k===n-1?s(n-2):s(k-1)*s(k)<=0?0:2/(1/s(k-1)+1/s(k)),h=P[i+1][0]-P[i][0],t=(z-P[i][0])/h,a=t*t*(3-2*t),b=t*(1-t);return mix(P[i][1],P[i+1][1],a)+h*b*((1-t)*m(i)-t*m(i+1))};
export const MODELOS=[// L: meio comprimento, W: meia largura, topo: linha do capô e da mala, teto: linha do teto, ci: altura da cintura
 {n:'seda',L:2.36,W:.93,r:.335,e:[1.42,-1.40],ci:.965,tb:.36,topo:[[-2.36,.84],[-2.24,.955],[-1.7,1.0],[0,.965],[.95,.94],[1.65,.855],[2.12,.755],[2.36,.62]],teto:[[-1.84,.93],[-1.72,.99],[-.98,1.37],[-.5,1.445],[0,1.455],[.28,1.415],[1.10,.95],[1.2,.90]],a:[1.10,.95,.28,1.415],c:[-1.72,.99,-.98,1.37],p:[-.13,-.98],h:1.455},
 {n:'suv',L:2.32,W:.96,r:.375,e:[1.42,-1.36],ci:1.07,tb:.27,topo:[[-2.32,.92],[-2.22,1.05],[-1.6,1.075],[0,1.06],[.95,1.045],[1.65,.985],[2.1,.885],[2.32,.72]],teto:[[-2.24,1.0],[-2.16,1.09],[-1.93,1.55],[-1.62,1.69],[-.6,1.735],[0,1.735],[.22,1.68],[.98,1.06],[1.08,1.0]],a:[.98,1.06,.22,1.68],c:[-2.16,1.09,-1.93,1.55],p:[-.18,-1.22],h:1.735},
 {n:'hatch',L:2.04,W:.89,r:.32,e:[1.27,-1.25],ci:.965,tb:.33,topo:[[-2.04,.84],[-1.95,.97],[-1.4,.99],[0,.965],[.85,.95],[1.45,.875],[1.85,.77],[2.04,.63]],teto:[[-1.98,.93],[-1.92,1.0],[-1.55,1.36],[-1.2,1.47],[-.4,1.515],[.05,1.505],[.28,1.45],[1.0,.955],[1.1,.90]],a:[1.0,.955,.28,1.45],c:[-1.92,1.0,-1.55,1.36],p:[-.22,-1.16],h:1.51}];
export function geraCarro(M,det){const P=[],Q=[],I=[],yT=curva(M.topo),yR=curva(M.teto),f=det>0?1:0,lo=det<0;// Q: parte (0 lata, 1 cabine, 2 roda, 3 fundo, 4 retrovisor, 5 placa de táxi) e lado da roda
 const larg=z=>{const t=Math.abs(z)/M.L;return M.W*(1-.045*t*t-.13*suav(.72,1.02,t)**2)};
 const malha=(R,parte,fecha)=>{const k=P.length/3,n=R[0].length;for(const r of R)for(const p of r){P.push(...p);Q.push(parte)}for(let i=0;i<R.length-1;i++)for(let j=0;j<n-(fecha?0:1);j++){const j1=(j+1)%n,a=k+i*n+j,b=k+i*n+j1,c=k+(i+1)*n+j1,d=k+(i+1)*n+j;I.push(a,b,c,a,c,d)}};
 const esp=h=>[...h,...h.slice(1,-1).reverse().map(p=>[-p[0],p[1],p[2]])];// meia seção -> anel
 {// lata
  const nz=f?40:lo?6:12,R=[],sec=z=>{const w=larg(z),y1=yT(z),t=Math.abs(z)/M.L,y0=.21+.10*suav(.7,1,t),h=[],ns=f?10:lo?2:3,nt=f?5:lo?1:2,rf=.055;h.push([0,y0,z],[w*.80,y0,z]);
    for(let i=0;i<=ns;i++){const s=i/ns,y=mix(y0+.03,y1-rf,s),q=(y-.60)/.42;let x=w*(1-.075*q*q-(s>.74?.03*((s-.74)/.26)**2:0)-(s<.12?.02:0));if(f)for(const e of M.e){const d=Math.hypot(z-e,y-M.r);x+=.022*Math.exp(-(((d-M.r-.06)/.055)**2))}h.push([x,y,z])}
    const xt=h.at(-1)[0];h.push([xt-.016,y1-rf*.38,z],[xt-.05,y1,z]);for(let i=1;i<=nt;i++){const s=1-i/nt,x=(xt-.05)*s;h.push([x,y1+.035*(1-s*s),z])}return h};
  const Z=[];for(let i=0;i<=nz;i++){const t=i/nz*2-1;Z.push(M.L*(f?t*(1-.10*(1-t*t)):t))}
  const ponta=(sg)=>{const b=sec(sg*M.L),cy=.52,r=[];for(const[e,dz]of f?[[.985,.030],[.93,.062],[.72,.085],[.36,.098],[.001,.10]]:[[.93,.05],[.001,.09]])r.push(esp(b.map(([x,y])=>[x*e,cy+(y-cy)*e,sg*(M.L+dz)])));return r};
  for(const z of Z)R.push(esp(sec(z)));const A=[...ponta(-1).reverse(),...R,...ponta(1)];for(const r of A)for(const p of r)p[2]-=Math.sign(p[2])*.20*suav(1.2,M.L,Math.abs(p[2]))*(p[0]/M.W)**2;malha(A,0,1)}
 {// cabine
  const T0=M.teto,z0=T0[0][0],z1=T0.at(-1)[0],nz=f?30:lo?6:9,R=[],zc=(z0+z1)/2;for(let i=0;i<=nz;i++){const z=mix(z0,z1,i/nz),y1=yR(z),yb=M.ci-.10,h=[],w=y=>larg(z*.8)-.075-Math.max(0,y-M.ci)*M.tb,ns=f?6:3,nt=f?6:2,rf=Math.min(.075,Math.max(.01,(y1-yb)*.3));for(let j=0;j<=ns;j++){const y=mix(yb,y1-rf,j/ns);h.push([w(y),y,z])}const xt=w(y1-rf);if(f)h.push([xt-rf*.25,y1-rf*.42,z]);h.push([xt-rf*.85,y1-.004,z]);for(let j=1;j<=nt;j++){const s=1-j/nt;h.push([(xt-rf*.85)*s,y1+.03*(1-s*s),z])}
   const l=[...h,...h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])];for(const p of l)p[2]-=.17*p[0]*p[0]*(z-zc);R.push(l)}malha(R,1,0)}
 {// fundo escuro: caixa de roda e assoalho
  const x=M.W-.30,y0=.27,y1=.70,a=M.L-.50,k=P.length/3;for(const[X,Y,Z]of[[-x,y0,-a],[x,y0,-a],[x,y1,-a],[-x,y1,-a],[-x,y0,a],[x,y0,a],[x,y1,a],[-x,y1,a]]){P.push(X,Y,Z);Q.push(3)}for(const[a_,b,c,d]of[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]])I.push(k+a_,k+b,k+c,k+a_,k+c,k+d)}
 {// rodas: pneu, flanco e calota rebaixada
  const n=f?24:lo?7:9,r=M.r,pr=f?[[-.10,.62],[-.11,.93],[-.085,.995],[.075,.995],[.105,.94],[.108,.72],[.085,.69],[.045,.66],[.065,.20],[.080,.13],[.082,.001]]:[[-.08,1],[.09,.99],[.10,.70],[.065,.001]];for(const s of[1,-1])for(const e of M.e){const R=[];for(const[dx,q]of pr){const l=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2*s;l.push([s*(M.W-.155+dx),r+Math.cos(a)*r*q,e+Math.sin(a)*r*q])}R.push(l)}malha(R,2,1)}}
 const elip=(cx,cy,cz,a,b,c,parte,u,v)=>{const R=[];for(let i=0;i<=v;i++){const t=i/v*Math.PI,l=[];for(let j=0;j<u;j++){const p=j/u*Math.PI*2,q=x=>Math.sign(x)*Math.abs(x)**.6;l.push([cx+a*q(Math.sin(t))*q(Math.cos(p)),cy-b*q(Math.cos(t)),cz+c*q(Math.sin(t))*q(-Math.sin(p))])}R.push(l)}malha(R,parte,1)};
 if(f){const z=mix(M.a[0],M.a[2],.13),y=M.ci+.075;for(const s of[1,-1]){elip(s*(M.W+.075),y,z,.095,.062,.055,4,12,8);elip(s*(M.W-.04),y-.045,z,.07,.018,.03,4,6,4)}}
 if(M.n==='seda')elip(0,M.h+.10,-.25,.27,.075,.085,5,f?14:8,f?8:4);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('aP',new T.Float32BufferAttribute(Q,1));{const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(!(Math.hypot(N.getX(i),N.getY(i),N.getZ(i))>.5))N.setXYZ(i,0,1,0)}
 const m=2e2;g.setAttribute('iC',new T.InstancedBufferAttribute(new Float32Array(m*3),3));g.setAttribute('iL',new T.InstancedBufferAttribute(new Float32Array(m*3),3));return g}
const lista=a=>a.map(v=>v.toFixed(4)).join();
// iC: cor da pintura; iL: faróis acesos, táxi, sorteio
export const matCarro=M=>{const v4=a=>({value:new T.Vector4(...a)});return liga(new T.MeshStandardMaterial(),{k:'carro3',nev:1,u:{jA:v4(M.a),jC_:v4(M.c),jM:v4([M.L,M.W,M.r,M.ci]),jE:v4([...M.e,...M.p]),jH:v4([M.h,M.tb,0,0])},
 vp:`attribute float aP;attribute vec3 iC,iL;flat varying float vP;flat varying vec3 vC,vL;flat varying float vRo;flat varying vec3 vCam;flat varying vec2 vFw;varying vec3 vO,vON;uniform vec4 jH;`,
 v:`vP=aP;vC=iC;vL=iL;vO=position;vON=normal;{mat4 im=modelMatrix*instanceMatrix;vRo=dot(im[3].xyz,im[2].xyz);{vec3 d=cameraPosition-im[3].xyz;vCam=vec3(dot(d,im[0].xyz),d.y,dot(d,im[2].xyz));vFw=im[2].xz;}if(aP>4.5&&iL.y<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
 fp:`flat varying float vP;flat varying vec3 vC,vL;flat varying float vRo;flat varying vec3 vCam;flat varying vec2 vFw;varying vec3 vO,vON;uniform highp sampler2DArray uCor,uNor,uOrm;uniform vec4 jA,jC_,jM,jE,jH;float gR,gM,gRef;vec3 gN;
 float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 float dt(float d){float w=fwidth(d)*.75+1e-5;return 1.-smoothstep(-w,w,d);}
 float fr_(float d,float w){float f=fwidth(d)*.75+1e-5;return (1.-smoothstep(w-f,w+f,abs(d)))*min(1.,w/f*1.4);}
 // letras e números de placa em sete traços
 float letra(vec2 p,float s){vec2 f=fract(p);float n=floor(hs(vec3(floor(p.x),s*97.,3.))*7.99);vec2 q=(f-.5)*vec2(1.25,1.1);if(max(abs(q.x)-.36,abs(q.y)-.5)>0.)return 0.;float a=step(.36,q.y),g=step(q.y,-.36),m=step(abs(q.y),.075),l=step(q.x,-.20),r=step(.20,q.x),c=step(0.,q.y);float o=max(l*step(.5,mod(n+c*2.,3.)),r*step(.5,mod(n+1.+c,4.)));o=max(o,a*step(1.5,mod(n+3.,5.)));o=max(o,g*step(.5,mod(n,3.)));return max(o,m*step(.5,mod(n+1.,4.)));}
 float reta(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(d.y,-d.x));}`,
 cor:`{vec3 p=vO,n=normalize(vON+vec3(0.,1e-4,0.));float L=jM.x,Wd=jM.y,rr=jM.z,ci=jM.w,ax=abs(p.x),la=smoothstep(.45,.62,abs(n.x)),fre=step(0.,p.z);vec3 tx=texture(uCor,vec3(p.zy*.55+p.xx*.3,20.)).rgb;float gr=dot(tx,vec3(.33));
  vec3 c=vC;gR=.09+.14*gr;gM=0.;gRef=3.3;gN=vec3(0.);xAO=mix(.30,1.,smoothstep(.12,.62,p.y));float preto=0.,vid=0.;
  if(vP<.5){// lata
   vec2 s=p.zy;float df=length(s-vec2(jE.x,rr)),dr=length(s-vec2(jE.y,rr)),da=min(df,dr);if(da<rr+.055&&ax>Wd-.33)discard;
   float se=0.;float y1=ci-.02,pb=jE.z,pc=jE.w,pf=jA.x-.17;// portas
   float dentro=la*step(.27,p.y)*step(rr+.085,da);se=max(se,dentro*fr_(p.z-pf-.05*(p.y-.6),.0042));se=max(se,dentro*fr_(p.z-pb,.0042));se=max(se,dentro*fr_(p.z-pc-.10*(p.y-.6),.0042));se=max(se,la*fr_(p.y-.285,.0042)*step(p.z,pf)*step(pc,p.z));
   float to=smoothstep(.6,.8,n.y);se=max(se,to*fr_(ax-(Wd-.155-.06*max(0.,p.z-1.)),.004)*step(jA.x-.08,p.z));se=max(se,to*fr_(ax-(Wd-.17),.004)*step(p.z,jC_.x+.03));
   float fz=step(L-.30,abs(p.z))*(1.-la*.0);se=max(se,fre*fz*fr_(p.y-.685*ci/.965+.10*ax*ax,.004)*step(ax,Wd-.18));se=max(se,(1.-fre)*fz*fr_(p.y-.56,.004));
   se=max(se,la*fr_(length(s-vec2(jE.y+.18,ci-.16))-.075,.0035));
   // vincos da lateral
   gN.y+=la*((1.-smoothstep(.0,.03,abs(p.y-(ci-.17)-.02*p.z)))*.22-(1.-smoothstep(.0,.05,abs(p.y-.44+.03*p.z)))*.16);
   for(int i=0;i<2;i++){float zc=i==0?pb+.20:pc+.22;float d=bx(s-vec2(zc-.02,ci-.115),vec2(.085,.013),.012);float so=la*(1.-smoothstep(.0,.03,d));c*=1.-.5*so;float a=la*dt(d);gR=mix(gR,.16,a);c=mix(c,c*1.2+.02,a);gN.y+=a*(p.y-(ci-.115))*30.;}
   preto=max(preto,dt(p.y-.265)*step(.3,ax));preto=max(preto,la*dt(da-rr-.072));c*=1.-.85*se;gR=mix(gR,.7,se);
   if(vL.y>.5){float b=la*step(abs(p.y-.62),.045);vec2 q=floor(s*vec2(22.,22.));c=mix(c,mix(vec3(.012),vec3(.55),mod(q.x+q.y,2.)),b*step(rr+.10,da));}
   float fx_=smoothstep(.10,.30,abs(n.z));
   if(p.z>L-.62){// frente
    vec2 q=vec2(ax,p.y);float gy=.545*ci/.965;float g=bx(q-vec2(0.,gy),vec2(.40+.10*(p.y-gy),.095),.04),a=dt(g)*fx_;float bar=smoothstep(.25,.45,abs(fract(p.y*34.)-.5))*smoothstep(.12,.2,abs(fract(p.x*16.)-.5)+.12);c=mix(c,mix(vec3(.004),vec3(.05),bar),a);gR=mix(gR,.35,a);gRef=mix(gRef,1.+bar,a);float cr=fr_(g,.008)*fx_;c=mix(c,vec3(.45),cr);gM=max(gM,cr);gR=mix(gR,.12,cr);
    float em=dt(length((q-vec2(0.,gy))*vec2(.8,1.))-.045)*fx_;c=mix(c,vec3(.6),em);gM=max(gM,em);gR=mix(gR,.1,em);
    float li=bx(q-vec2(0.,.335),vec2(.60,.052),.03);a=dt(li)*fx_;c=mix(c,vec3(.006),a);gR=mix(gR,.6,a);
    float yc=ci-.305+.12*(ax-.5),fa=bx(q-vec2(Wd-.19,yc),vec2(.215,.058-.03*(1.-smoothstep(.45,.75,ax))),.03);a=dt(fa)*step(L-.52,p.z);if(a>.01){vec2 m=vec2(ax-(Wd-.24),p.y-yc);float l1=length(m)-.038,l2=length(m-vec2(.115,.006))-.032,ln=min(l1,l2);vec3 lc=mix(vec3(.05),vec3(.32),smoothstep(.0,.03,ln));c=mix(c,lc,a);gR=mix(gR,.06,a);gRef=mix(gRef,4.,a);float bo=(1.-smoothstep(-.022,.012,ln));float drl=fr_(p.y-yc-.047+.01*smoothstep(.6,.8,ax),.006);xE+=a*(vec3(1.,.95,.86)*(bo*5.5+drl*2.2+.10)*vL.x+vec3(.05)*bo);float bd=fr_(fa,.006);c*=1.-.7*bd;}
    float pq=bx(vec2(p.x,p.y-.44),vec2(.20,.052),.01);a=dt(pq)*fx_*step(0.,p.z);vec2 pt=vec2((p.x+.17)/.34*7.,(p.y-.405)/.06);float tt=step(0.,pt.x)*step(pt.x,7.)*step(0.,pt.y)*step(pt.y,1.)*letra(pt,vL.z);c=mix(c,mix(vec3(.55,.56,.55),vec3(.02),tt),a);gR=mix(gR,.4,a);gRef=mix(gRef,1.,a);}
   if(p.z<-L+.52){// traseira
    vec2 q=vec2(ax,p.y);float yc=ci-.175,la_=bx(q-vec2(Wd-.20,yc),vec2(.235,.075),.03),fi=bx(q-vec2(0.,yc+.02),vec2(.7,.013),.008),a=dt(min(la_,fi))*step(p.z,-L+.42)*max(fx_,la);float gom=.55+.45*abs(sin(ax*70.))*abs(sin(p.y*90.));float an=max(fr_(la_+.022,.009),dt(fi));c=mix(c,vec3(.17,.006,.006)*gom,a);gR=mix(gR,.07,a);gRef=mix(gRef,3.,a);xE+=a*vec3(1.,.045,.025)*(.05+vL.x*(.40*gom+3.2*an));float re_=dt(bx(q-vec2(Wd-.33,yc-.03),vec2(.05,.022),.008));c=mix(c,vec3(.5),a*re_);xE*=1.-.8*re_*a;
    float pq=bx(vec2(p.x,p.y-ci+.33),vec2(.20,.052),.01);a=dt(pq)*fx_;vec2 pt=vec2((p.x+.17)/.34*7.,(p.y-ci+.36)/.06);float tt=step(0.,pt.x)*step(pt.x,7.)*step(0.,pt.y)*step(pt.y,1.)*letra(pt,vL.z);c=mix(c,mix(vec3(.55,.56,.55),vec3(.02),tt),a);xE+=a*vec3(.25,.23,.2)*vL.x*(1.-tt);gRef=mix(gRef,1.,a);
    preto=max(preto,dt(p.y-.37)*step(ax,.62)*fx_);float ex=length(vec2(ax-.52,(p.y-.30)*1.35))-.045;float eg=fr_(ex,.008)*fx_;c=mix(c,vec3(.5),eg);gM=max(gM,eg);gR=mix(gR,.15,eg);}
  }else if(vP<1.5){// cabine: vidros, colunas e teto
   float dA=reta(p.zy,jA.xy,jA.zw),dC=reta(p.zy,jC_.zw,jC_.xy),te=jH.x-.075-.035*p.z*p.z;float lado=smoothstep(.55,.70,abs(n.x));
   float g=min(min(p.y-ci-.012,te-p.y),min(dA*-1.-.065,dC*-1.-.075));float pil=min(abs(p.z-jE.z)-.032,abs(p.z-jE.w)-.022);float gl=(1.-dt(g))*lado;float cro=fr_(g,.011)*lado;
   float xl=Wd-.075-(p.y-ci)*jH.y-.085;float gf=min(min(p.y-ci-.015,xl-ax),jA.w-.012-p.y),gt=min(min(p.y-jC_.y-.02,xl-.02-ax),jC_.w-.02-p.y);float fv=(1.-dt(gf))*(1.-lado)*step(.2,n.z),tv=(1.-dt(gt))*(1.-lado)*step(n.z,-.12);
   float moldura=max(fr_(gf-.0,.014)*(1.-lado)*step(.2,n.z),fr_(gt,.014)*(1.-lado)*step(n.z,-.12));vid=max(gl,max(fv,tv));float pp=gl*dt(pil);
   if(vid>.01){vec3 rd=normalize(p-vCam);float t=.34/max(.25,abs(dot(rd,n)));vec3 q=p+rd*t;float ban=0.;for(int i=0;i<2;i++){float zc=i==0?.02:-.92;vec2 e=vec2((q.z-zc+.35*(q.y-ci))*1.,q.y-ci-.02);float d=bx(e,vec2(.09,.18),.07);d=min(d,bx(e-vec2(-.02,.25),vec2(.05,.07),.04));ban=max(ban,(1.-smoothstep(-.02,.02,d))*step(.10,abs(q.x))*step(abs(q.x),.62));}
    vec3 dn=mix(vec3(.028,.027,.026),vec3(.004),ban);dn+=vec3(.06,.045,.03)*smoothstep(.1,.35,q.y-ci)*(1.-ban)*.5;c=mix(c,dn,vid);gR=mix(gR,.045,vid);gRef=mix(gRef,3.6,vid);}
   c=mix(c,vec3(.006),max(pp,moldura*.9));vid*=1.-pp;gR=mix(gR,.25,pp);c=mix(c,vec3(.42),cro);gM=max(gM,cro);gR=mix(gR,.14,cro);
   float cal=(1.-lado)*step(.8,n.y)*fr_(ax-(Wd-.30),.008);c*=1.-.7*cal;
  }else if(vP<2.5){// roda
   vec2 q=vec2(p.z-(p.z>0.?jE.x:jE.y),p.y-rr);float r=length(q)/rr,fo=step(.5,abs(n.x)+step(r,.70));float a=atan(q.x,q.y)-vRo/rr*(1.);
   if(r>.695){float bl=step(.985,r);c=vec3(.011)*(1.+.5*sin(r*160.)*step(r,.93));c*=1.-.55*bl*step(.55,fract(a*11.+step(.0,p.x)*.5+abs(p.x)*6.));gR=.82;gRef=.6;}
   else{float k=vL.z<.5?5.:10.,s=abs(fract(a/6.2832*k)-.5)*2.;float larga=mix(.62,.34,smoothstep(.15,.62,r))*(k>6.?.8:1.);float ra=smoothstep(larga+.05,larga-.05,s);ra=max(ra,(1.-smoothstep(.18,.20,r)));ra=max(ra,smoothstep(.61,.635,r));float cv_=(1.-smoothstep(.045,.05,abs(r-.12)))*step(.35,abs(fract(a/6.2832*5.)-.5)*2.)*.0;
    c=mix(vec3(.010),mix(vec3(.42,.43,.45),vec3(.07),step(.72,vL.z)),ra);float dis=(1.-smoothstep(.48,.50,r))*(1.-ra);c=mix(c,vec3(.10),dis);gM=max(ra,dis*.7)*.85;gR=mix(.5,.22,ra);gN.xy+=0.;gRef=mix(.3,2.,ra);xAO*=mix(.35,1.,ra)*(1.-.35*smoothstep(.3,.62,abs(s-larga)<.1?.62:.3));c*=1.-.6*(1.-smoothstep(.04,.045,r))*0.;if(r<.07)c=vec3(.05);}
  }else if(vP<3.5){c=vec3(.004);gR=.95;gRef=0.;xAO=.2;}
  else if(vP<4.5){xAO=1.;float es=step(n.z,-.75);c=mix(c,vec3(.02),es);gM=es*.9;gR=mix(gR,.05,es);preto=step(p.y,ci+.035);}
  else{c=vec3(.6,.45,.05);float tx_=step(abs(p.y-jH.x-.10),.035)*step(ax,.2);xE+=vec3(1.,.72,.25)*(.55+1.9*tx_*step(.35,fract(p.x*14.)));gR=.4;}
  c=mix(c,vec3(.010),preto);gR=mix(gR,.55,preto);gRef=mix(gRef,.8,preto);
  // gotas de chuva paradas na lata e no vidro
  if(vP<1.5&&preto<.5&&uDia<5.5){vec2 q=(la>.5?p.zy:p.xz)*mix(46.,30.,vid);vec2 id=floor(q),f=fract(q)-.5;float h=hs(vec3(id,1.+vP));vec2 o=(vec2(hs(vec3(id,4.)),hs(vec3(id,5.)))-.5)*.5;f-=o;float rd=.10+.24*h,d=length(f)/rd,lod=(1.-smoothstep(.15,.55,max(fwidth(q.x),fwidth(q.y))));float go=step(.45,hs(vec3(id,9.)))*step(d,1.)*lod;gN+=(la>.5?vec3(0.,f.y,f.x):vec3(f.x,0.,f.y))/rd*go*.85;gR=mix(gR,.05,go);}
  diffuseColor.rgb=c;}`,
 rug:'float roughnessFactor=clamp(gR,.045,1.);',met:'float metalnessFactor=clamp(gM,0.,1.);',nor:'normal=normalize(normal+mat3(viewMatrix)*vec3(gN.x*vFw.y+gN.z*vFw.x,gN.y,gN.z*vFw.y-gN.x*vFw.x)*.5);',
 luz:'reflectedLight.indirectSpecular*=gRef;reflectedLight.directSpecular*=min(gRef,1.6);'})};
