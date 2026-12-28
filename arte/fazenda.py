# Bichos, trator, móveis e ferramentas do sítio do Augusto e da Helena -> amostra/arte/fazenda.bin
# Tudo original: bichos em volumes fundidos (campo de distância), objetos em caixas arredondadas, tornos e tubos. uso: python3 fazenda.py
# uv.x = material/16 (0 pelo, 1 pena, 2 couro e borracha, 3 metal pintado, 4 aço, 5 madeira, 6 tecido, 7 brilhante, 8 palha, 9 aceso, 10 parede de tábua), uv.y = parte/16 (o que se mexe)
import numpy as np,struct,json,os,sys
from math import pi,sin,cos,atan2
D=os.path.dirname(os.path.abspath(__file__));SAI=D+'/../amostra/arte/fazenda.bin';buf=bytearray();H={};A=np.array
def put(a):
    while len(buf)%4:buf.append(0)
    k=len(buf);buf.extend(a.tobytes());return k
def guarda(n,L):
    p=np.concatenate([l[0] for l in L]);no=np.concatenate([l[1] for l in L]);c=np.concatenate([l[2] for l in L]);uv=np.concatenate([l[3] for l in L]);F=[];k=0
    for l in L:F.append(l[4]+k);k+=len(l[0])
    F=np.concatenate(F);assert len(p)<65536,n;lo=p.min(0);sp=float((p.max(0)-lo).max());no=no/np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-6)
    H[n]=dict(nv=len(p),ni=int(F.size),lo=lo.round(4).tolist(),hi=p.max(0).round(4).tolist(),sp=sp,p=put(np.round((p-lo)/sp*65535).astype('<u2')),n=put(np.round(no*127).astype('i1')),u=put(np.round(uv*65535).astype('<u2')),c=put(np.round(np.clip(c,0,4)*63).astype('u1')),i=put(F.ravel().astype('<u2')))
    print(n,len(p),'vértices',len(F),'triângulos',(p.max(0)-lo).round(2))
def fim(V,N,F,cor,mat,par=0,m=None):
    V=A(V,float);N=A(N,float);F=A(F,int).reshape(-1,3)
    if m is not None:V=V@m[0].T+m[1];N=N@m[0].T
    C=np.tile(A(cor,float),(len(V),1)) if np.ndim(cor)==1 else A(cor,float)
    # vira triângulo que ficou ao contrário da normal
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);r=(f*N[F].sum(1)).sum(1)<0;F[r]=F[r][:,[0,2,1]]
    a=np.linalg.norm(f,axis=1)>1e-10;return V,N,C,np.tile([(mat+.5)/16,(par+.5)/16],(len(V),1)),F[a]
def rot(x=0,y=0,z=0):
    X=A([[1,0,0],[0,cos(x),-sin(x)],[0,sin(x),cos(x)]]);Y=A([[cos(y),0,sin(y)],[0,1,0],[-sin(y),0,cos(y)]]);Z=A([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]]);return Y@X@Z
def cx(s,p,cor,mat,r=.02,g=(0,0,0),par=0):# caixa de cantos arredondados; s = tamanho inteiro
    h=A(s,float)/2;r=min(r,h.min()*.98);V=[];N=[];F=[]
    for e in range(3):
        a,b=(e+1)%3,(e+2)%3
        for sg in(-1,1):
            k=len(V);ta=[-h[a],-h[a]+r,h[a]-r,h[a]];tb=[-h[b],-h[b]+r,h[b]-r,h[b]]
            for x in ta:
                for y in tb:
                    q=np.zeros(3);q[e]=sg*h[e];q[a]=x;q[b]=y;c=np.clip(q,-(h-r),h-r);n=q-c;n/=np.linalg.norm(n);V.append(c+n*r);N.append(n)
            for i in range(3):
                for j in range(3):q=k+i*4+j;F+=[[q,q+4,q+1],[q+1,q+4,q+5]]
    return fim(V,N,F,cor,mat,par,(rot(*g),A(p,float)))
def torno(P,p,cor,mat,s=24,g=(0,0,0),par=0,a0=0,a1=2*pi):# perfil (raio, altura) girado em volta de y
    V=[];N=[];F=[]
    for (r0,y0),(r1,y1) in zip(P[:-1],P[1:]):
        k=len(V);d=A([y1-y0,-(r1-r0)]);l=np.hypot(*d)
        if l<1e-7:continue
        d/=l
        for i in range(s+1):
            a=a0+(a1-a0)*i/s;S,C=sin(a),cos(a);V+=[[S*r0,y0,C*r0],[S*r1,y1,C*r1]];N+=[[S*d[0],d[1],C*d[0]]]*2
        for i in range(s):q=k+i*2;F+=[[q,q+2,q+1],[q+1,q+2,q+3]]
    return fim(V,N,F,cor,mat,par,(rot(*g),A(p,float)))
def cil(r,h,p,cor,mat,s=20,g=(0,0,0),par=0,b=.008):b=min(b,r*.4,h*.4);return torno([(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],p,cor,mat,s,g,par)
def tubo(P,r,cor,mat,s=8,par=0,fecha=0):
    P=A(P,float);n=len(P);V=[];N=[];F=[];up=A([0,1,0.])
    for i in range(n):
        t=P[(i+1)%n if fecha else min(i+1,n-1)]-P[i-1 if fecha or i else 0];t/=np.linalg.norm(t);u=np.cross(up if abs(t[1])<.93 else A([1.,0,0]),t);u/=np.linalg.norm(u);v=np.cross(t,u);q=r[i] if np.ndim(r) else r
        for j in range(s+1):a=2*pi*j/s;d=u*cos(a)+v*sin(a);V.append(P[i]+d*q);N.append(d)
    for i in range(n if fecha else n-1):
        for j in range(s):q=i*(s+1)+j;w=((i+1)%n)*(s+1)+j;F+=[[q,w,q+1],[q+1,w,w+1]]
    return fim(V,N,F,cor,mat,par)
def curva(P,n=20):# passa pelos pontos (Catmull-Rom)
    P=A(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for t in np.linspace(0,len(P)-1.0001,n):i=int(t);f=t-i;a,b,c,d=Q[i:i+4];o.append(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    return o
# ---- ruído para manchas e pelo
def rui(p,s=0):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f)
    def h(q):n=(q[:,0]*374761393+q[:,1]*668265263+q[:,2]*2147483647+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffff)/65535
    o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+h(i+[a,b,c])*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return o
# ---- bichos: cones arredondados fundidos -> malha
def bicho(nome,B,passo,k,alvo,pinta,extra=[]):
    from skimage.measure import marching_cubes
    import bpy
    T=[]
    for b in B:
        T.append(b)
        if b[0][0]>1e-6 or b[1][0]>1e-6:m=lambda v:(-v[0],v[1],v[2]);T.append((m(b[0]),m(b[1]),*b[2:4],b[4]+(1 if b[4] in(1,3) else 0),*b[5:]))
    ps=A([t[0] for t in T]+[t[1] for t in T]);rm=max(max(t[2],t[3]) for t in T);lo=ps.min(0)-rm-3*passo;hi=ps.max(0)+rm+3*passo;n=np.ceil((hi-lo)/passo).astype(int)
    G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*passo for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype('f4')
    def dist(p):
        d=None;E=[]
        for a,b,ra,rb,pa,*es in T:
            a=A(a,'f4');b=A(b,'f4');e=A(es[0] if es else (1,1,1),'f4');q=(p-a)/e;u=(b-a)/e;l=max(float(u@u),1e-9);t=np.clip(q@u/l,0,1);x=(np.linalg.norm(q-t[:,None]*u,axis=1)-(ra+(rb-ra)*t))*e.min();E.append(x)
            if d is None:d=x
            else:h=np.clip(.5+.5*(d-x)/k,0,1);d=d*(1-h)+x*h-k*h*(1-h)
        return d,np.stack(E)
    d=np.concatenate([dist(g)[0] for g in np.array_split(G,max(1,len(G)//400000))]).reshape(n);v,f,_,_=marching_cubes(d,0);v=v*passo+lo
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('b');me.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,alvo/len(f))
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=A([list(x.co) for x in e.vertices]);f=A([list(t.vertices) for t in e.loop_triangles])
    h=passo*.8;N=np.stack([dist((v+np.eye(3)[i]*h).astype('f4'))[0]-dist((v-np.eye(3)[i]*h).astype('f4'))[0] for i in range(3)],1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);E=dist(v.astype('f4'))[1];par=A([t[4] for t in T])[E.argmin(0)];C,mt=pinta(v,N,par)
    x=fim(v,N,f,C,0);x[3][:,0]=(mt+.5)/16;x[3][:,1]=(par+.5)/16;guarda(nome,[x]+extra)
mis=lambda a,b,t:A(a)*(1-t[:,None])+A(b)*t[:,None]
def su(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# partes: 0 corpo; 1 e 2 pernas da frente; 3 e 4 de trás; 5 cabeça e pescoço; 6 rabo; 7 asas
def olhos(x,y,z,r,par=5):return[torno([(r*sin(a),-r*cos(a)) for a in np.linspace(0,pi,9)],(s*x,y,z),(.03,.02,.015),7,12,par=par) for s in(-1,1)]
def vaca(v,N,par):
    n=rui(v*[2.4,2.8,2.1]+3,1)*.7+rui(v*7.+9,2)*.3;t=su(.50,.53,n);t=np.where(par==5,su(.36,.39,n)*(1-su(1.28,1.38,v[:,2])*su(.09,.03,np.abs(v[:,0]))),t);C=mis((.72,.68,.60),(.030,.024,.022),t);f=rui(v*60,3)*.22+.86;C=C*f[:,None]
    mu=su(1.50,1.60,v[:,2]);C=mis((1,1,1),(1,1,1),mu)*C*(1-mu[:,None])+A((.42,.24,.20))*mu[:,None];ud=su(.80,.70,v[:,1])*su(.19,.12,np.abs(v[:,0]))*su(.75,.6,np.abs(v[:,2]+.48))*(par==0);C=C*(1-ud[:,None])+A((.60,.33,.27))*ud[:,None];ca=su(.075,.055,v[:,1]);C=C*(1-ca[:,None])+A((.05,.04,.035))*ca[:,None];ch=(v[:,1]>1.60)&(par==5)&(np.abs(v[:,0])>.09);C[ch]=(.30,.25,.18);ab=(par==6)&(v[:,1]<.62);C[ab]=(.06,.05,.05);ta=su(.35,0,v[:,1])*.45;C=C*(1-ta[:,None])+A((.20,.13,.08))*ta[:,None]
    return C,np.where((ca>.5)|(mu>.6)|ch,2,0)
E1=(1,1,1)
bicho('vaca',[((0,1.02,-.72),(0,1.06,.55),.35,.33,0),((0,.93,-.35),(0,.96,.35),.37,.33,0,(.95,1,1)),((.15,1.14,-.86),(.12,1.10,-.70),.21,.22,0),((.12,1.05,.55),(.10,1.12,.62),.24,.22,0),((0,1.36,.42),(0,1.30,.60),.10,.14,0),((0,1.16,.70),(0,1.40,1.12),.23,.155,5,(.8,1,1)),((0,.98,.72),(0,1.16,1.10),.14,.06,5,(.4,1,1)),((0,1.44,1.17),(0,1.25,1.46),.145,.088,5),((0,1.23,1.48),(0,1.17,1.57),.094,.092,5),((.13,1.47,1.13),(.33,1.42,1.10),.035,.045,5,(1,1,.45)),((.33,1.42,1.10),(.38,1.38,1.10),.045,.02,5,(1,1,.45)),((.09,1.55,1.13),(.17,1.68,1.14),.030,.020,5),((.17,1.68,1.14),(.16,1.78,1.17),.020,.008,5),
 ((.20,.92,.52),(.20,.50,.54),.125,.062,1),((.20,.50,.54),(.20,.14,.52),.058,.045,1),((.20,.12,.53),(.20,.035,.56),.050,.062,1),((.21,1.00,-.80),(.23,.62,-.68),.19,.095,3),((.23,.62,-.68),(.22,.44,-.88),.085,.055,3),((.22,.44,-.88),(.22,.14,-.84),.050,.045,3),((.22,.12,-.82),(.22,.035,-.79),.050,.062,3),((0,.68,-.46),(0,.72,-.52),.155,.14,0),((.06,.56,-.42),(.06,.50,-.42),.022,.016,0),((0,1.27,-1.02),(0,1.10,-1.13),.045,.032,6),((0,1.10,-1.13),(0,.62,-1.15),.030,.020,6),((0,.62,-1.15),(0,.46,-1.16),.042,.018,6)],.022,.055,5200,vaca,olhos(.118,1.445,1.275,.022))
def galo(cor,cor2):
    def f(v,N,par):
        n=rui(v*[40,26,34],4);C=mis(cor,cor2,su(.35,.75,n*.6+.4*su(.30,.16,v[:,1])));C=np.where((par==6)[:,None],A(cor2)*(.6+.6*n[:,None]),C);cr=(par==5)&(v[:,1]>.468)|(par==5)&(v[:,1]<.422)&(v[:,2]>.168);C[cr]=(.55,.035,.02);bi=(par==5)&(v[:,2]>.196)&~cr;C[bi]=(.55,.34,.08);pe=v[:,1]<.115;C[pe]=(.52,.36,.10);return C,np.where(cr|bi|pe,2,1)
    return f
GA=[((0,.215,-.05),(0,.225,.05),.095,.098,0),((0,.19,.03),(0,.215,.09),.075,.070,0),((0,.25,-.09),(0,.34,-.175),.070,.045,6,(.55,1,1)),((0,.34,-.175),(0,.40,-.215),.045,.012,6,(.45,1,1)),((0,.275,.085),(0,.385,.130),.060,.036,5),((0,.385,.130),(0,.435,.148),.036,.031,5),((0,.445,.150),(0,.446,.160),.033,.030,5),((0,.440,.186),(0,.432,.222),.014,.003,5),((0,.478,.135),(0,.486,.165),.016,.013,5,(.42,1,1)),((0,.482,.170),(0,.470,.188),.012,.008,5,(.42,1,1)),((.009,.412,.180),(.009,.396,.182),.010,.009,5,(.6,1,1)),((.092,.235,.035),(.088,.225,-.11),.055,.022,7,(.42,1,1)),((.045,.145,0),(.046,.115,.012),.040,.014,1),((.046,.115,.012),(.048,.018,.004),.0095,.0085,1),((.048,.012,.006),(.048,.008,.062),.0085,.005,1),((.048,.012,.006),(.080,.008,.045),.0085,.005,1),((.048,.012,.006),(.020,.008,.045),.0085,.005,1),((.048,.012,.002),(.048,.008,-.030),.0085,.005,1)]
bicho('galinha',GA,.0058,.014,2600,galo((.42,.13,.035),(.17,.045,.015)),olhos(.0295,.452,.168,.0065))
bicho('galinhab',GA,.0058,.014,2600,galo((.80,.77,.70),(.60,.56,.48)),olhos(.0295,.452,.168,.0065))
def cao(v,N,par):
    n=rui(v*[60,30,60],5);C=mis((.50,.255,.090),(.60,.34,.14),n);cl=np.clip(su(.05,-.6,N[:,1])*(par==0)*.8+(par==5)*su(.80,.845,v[:,2])*.35*su(.60,.55,v[:,1]),0,1);C=C*(1-cl[:,None])+A((.74,.56,.36))*cl[:,None];pt=su(.10,.05,v[:,1])*.7;C=C*(1-pt[:,None])+A((.76,.62,.45))*pt[:,None];na=(par==5)&(v[:,2]>.868)&(v[:,1]>.548);C[na]=(.02,.016,.015);co=np.abs(v[:,2]-.545+.55*(v[:,1]-.62))<.017;C[co&(par==5)]=(.55,.04,.03);return C,np.where(na,7,np.where(co&(par==5),2,0))
bicho('cachorro',[((0,.47,-.24),(0,.48,.22),.118,.128,0,(.88,1,1)),((0,.44,.10),(0,.45,.28),.135,.115,0,(.85,1,1)),((.055,.46,-.30),(.05,.48,-.24),.095,.10,0),((0,.50,.33),(0,.65,.56),.098,.070,5),((0,.665,.59),(0,.655,.66),.082,.070,5),((0,.640,.70),(0,.605,.83),.052,.034,5),((0,.602,.83),(0,.600,.85),.034,.031,5),((0,.612,.872),(0,.610,.878),.014,.012,5),((.052,.72,.575),(.088,.785,.575),.034,.028,5,(1,1,.45)),((.088,.785,.575),(.122,.745,.610),.028,.012,5,(1,1,.55)),((.085,.42,.24),(.088,.26,.215),.062,.036,1),((.088,.26,.215),(.088,.05,.235),.030,.023,1),((.088,.030,.245),(.088,.025,.275),.028,.022,1),((.09,.44,-.32),(.095,.29,-.26),.085,.045,3),((.095,.29,-.26),(.092,.17,-.385),.038,.024,3),((.092,.17,-.385),(.092,.04,-.36),.023,.021,3),((.092,.030,-.345),(.092,.024,-.315),.027,.021,3),((0,.53,-.36),(0,.66,-.50),.034,.030,6),((0,.66,-.50),(0,.79,-.47),.030,.026,6),((0,.79,-.47),(0,.82,-.39),.026,.010,6)],.0105,.026,4600,cao,olhos(.044,.672,.702,.0125))
# ---- trator antigo, vermelho e gasto
VM=(.46,.035,.018);PT=(.030,.029,.028);CZ=(.20,.20,.20);AC=(.42,.41,.39);BG=(.62,.56,.42);MD=(.30,.17,.085);L=[]
def roda(x,y,z,R,w,ar,par):
    s=1 if x>0 else -1;g=(0,0,-pi/2);P=[(ar,-w*.40),(R*.80,-w*.5),(R*.93,-w*.46),(R*.965,-w*.32),(R*.97,0),(R*.965,w*.32),(R*.93,w*.46),(R*.80,w*.5),(ar,w*.40)];o=[torno(P,(x,y,z),PT,2,40,g,par),torno([(0,s*-.02),(ar*.30,s*-.02),(ar*.42,s*.05),(ar*.86,s*.02),(ar*.93,s*w*.30),(ar*1.03,s*w*.42),(ar*1.03,s*-w*.42),(ar*.9,s*-w*.42),(ar*.80,0),(0,0)],(x,y,z),BG,3,32,g,par),cil(ar*.20,.20,(x+s*.06,y,z),CZ,4,16,g,par)]
    for i in range(6):a=i/6*2*pi;o.append(cil(.016,.05,(x+s*.045,y+cos(a)*ar*.31,z+sin(a)*ar*.31),AC,4,6,g,par))
    n=22 if R>.6 else 0
    for i in range(n):
        for q in(-1,1):a=(i+(q>0)*.5)/n*2*pi;o.append(cx((w*.54,.055,.045),(x+q*w*.235,y+cos(a)*R*.975,z+sin(a)*R*.975),PT,2,.012,(a,0,0),par));V=o[-1][0];d=V-A([x,y,z]);b=a+(d[:,0]*q)*.55-0;c0,s0=np.cos(b-a),np.sin(b-a);yy=d[:,1]*c0-d[:,2]*s0;zz=d[:,1]*s0+d[:,2]*c0;o[-1]=(np.c_[d[:,0],yy,zz]+A([x,y,z]),*o[-1][1:])
    if not n:
        for q in(-.25,0,.25):o.append(torno([(R*.965,-.012),(R*.995,-.008),(R*.995,.008),(R*.965,.012)],(x+q*w,y,z),PT,2,40,g,par))
    return o
for s in(-1,1):L+=roda(s*.74,.76,-.72,.76,.36,.40,1);L+=roda(s*.56,.40,1.12,.40,.19,.21,2)
L+=[cx((.50,.40,1.28),(0,1.06,.86),VM,3,.07),cx((.40,.40,1.15),(0,.70,.86),CZ,4,.03),cx((.36,.46,.90),(0,.74,-.42),CZ,4,.04),cil(.13,1.36,(0,.76,-.72),CZ,4,20,(0,0,pi/2)),cx((.94,.09,.12),(0,.42,1.12),CZ,4,.02),cx((.12,.30,.16),(0,.56,1.14),CZ,4,.02),cx((.46,.44,.05),(0,.98,1.515),(.07,.07,.07),4,.02),cx((.56,.055,.16),(0,.70,1.52),VM,3,.02),cx((.30,.05,.62),(0,.52,-.12),MD,5,.01),cx((.5,.05,.40),(0,.62,-.20),CZ,4,.01)]
for i in range(9):L.append(cx((.40,.014,.03),(0,.81+i*.043,1.538),AC,4,.005))
for s in(-1,1):
    L+=[torno([(0,0),(.085,0),(.10,.02),(.098,.09),(.05,.13),(0,.14)],(s*.30,1.12,1.49),VM,3,20,(-pi/2,0,0)),torno([(.082,.0),(.06,.018),(0,.026)],(s*.30,1.12,1.49),(1.5,1.35,1.0),7,20,(pi/2,0,0)),cx((.012,.045,.95),(s*.254,1.18,.88),(.70,.68,.62),3,.005),cx((.02,.05,.62),(s*.46,.62,-.08),CZ,4,.01)]
    for i in range(5):L.append(cx((.012,.022,.20),(s*.254,.955+i*.034,1.12),PT,4,.004))
    # para-lama curvo
    k=[];n=14;R=.86
    for i in range(n+1):a=-1.35+i/n*2.0;k.append((0,cos(a)*R,sin(a)*R))
    V=[];N=[];F=[]
    for i,q in enumerate(k):
        for w,dz in((-.19,0),(.19,0),(.19,-.05),(-.19,-.05)):e=1+dz/R;V.append((s*.74+w,.76+q[1]*e,-.72+q[2]*e));N.append((0,q[1]/R*(1 if not dz else -1),q[2]/R*(1 if not dz else -1)))
    for i in range(n):
        for j in(0,2):q=i*4+j;F+=[[q,q+1,q+4],[q+1,q+5,q+4]]
    L.append(fim(V,N,F,VM,3));V=[];N=[];F=[]
    for i,q in enumerate(k):
        for w in(-.19,.19):
            for e in(1,1-.05/R):V.append((s*.74+w,.76+q[1]*e,-.72+q[2]*e));N.append((np.sign(w),0,0))
    for i in range(n):
        for j in(0,2):q=i*4+j;F+=[[q,q+1,q+4],[q+1,q+5,q+4]]
    L.append(fim(V,N,F,VM,3));L.append(tubo(curva([(s*.36,1.08,-.62),(s*.44,1.0,-.70),(s*.55,1.30,-.98)],8),.018,CZ,4))
L+=[torno([(0,0),(.17,0),(.215,.035),(.225,.10),(.21,.105),(.19,.05),(0,.03)],(0,1.13,-.80),PT,2,24),cx((.36,.20,.05),(0,1.28,-1.0),PT,2,.03,(-.18,0,0)),cx((.06,.34,.06),(0,.97,-.80),CZ,4,.01),tubo([(0,.98,.20),(0,1.40,-.22)],.024,CZ,4),tubo([(sin(a)*.195,1.41+cos(a)*.14,-.225+cos(a)*.135) for a in np.linspace(0,2*pi,28,endpoint=False)],.014,PT,2,8,0,1),cil(.045,.05,(0,1.41,-.225),PT,2,14,(-.80,0,0)),tubo([(.13,1.22,1.02),(.13,1.86,1.02)],.030,(.16,.10,.07),4,12),tubo([(.13,1.40,1.02),(.13,1.72,1.02)],.052,(.19,.12,.085),4,14),cil(.036,.012,(.13,1.875,1.035),(.16,.10,.07),4,12,(.5,0,0)),cil(.045,.06,(-.08,1.28,.62),CZ,4,14),cx((.10,.12,.10),(0,.62,-1.02),CZ,4,.02),tubo([(-.15,.45,-1.0),(-.16,.42,-1.40)],.022,CZ,4),tubo([(.15,.45,-1.0),(.16,.42,-1.40)],.022,CZ,4),tubo([(-.30,.42,-1.40),(.30,.42,-1.40)],.022,CZ,4)]
for a in(0,2.1,4.2):L.append(tubo([(0,1.41,-.225),(sin(a)*.19,1.41+cos(a)*.137,-.225+cos(a)*.132)],.009,AC,4,6))
for x,z in((.10,.02),(-.09,.05)):L.append(tubo(curva([(x,.95,z),(x,1.18,z-.05),(x*1.4,1.30,z-.13)],7),.009,AC,4,6));L.append(torno([(.019*sin(a),-.019*cos(a)) for a in np.linspace(0,pi,7)],(x*1.4,1.31,z-.135),PT,7,10))
guarda('trator',L)
# ---- móveis do quarto
BR=(.62,.56,.46);TC=[(.52,.10,.07),(.75,.68,.55),(.13,.24,.36),(.62,.42,.14),(.20,.33,.20)]
L=[]
for z,h in((-1.02,1.10),(1.02,.72)):
    for s in(-1,1):L+=[torno([(.045,0),(.045,h-.10),(.062,h-.08),(.062,h-.04),(.04,h-.02),(.058,h+.03),(.035,h+.075),(0,h+.085)],(s*.48,0,z),MD,5,16)]
    L.append(cx((.90,.12,.045),(0,h-.13,z),MD,5,.015))
    for i in range(5):L.append(cx((.10,h-.52,.026),(-.34+i*.17,(h+.20)/2,z),MD,5,.008))
for s in(-1,1):L.append(cx((.045,.17,2.0),(s*.47,.36,0),MD,5,.012))
L.append(cx((.90,.20,1.96),(0,.47,0),(.80,.76,.68),6,.07))
P=[];N=[];C=[];F=[];nx,nz=26,34# colcha de retalhos que cai dos lados
def pano(u,w):x=(u-.5)*1.32;y=.60+.018*sin(w*21+u*5)+.012*sin(u*17-w*9);e=abs(x)-.455;return ((np.sign(x)*(.455+.045*(1-np.exp(-max(e,0)*9)))if e>0 else x)+.012*sin(w*34)*(e>0),y-max(e,0)*1.25-.02*(e>0),-.42+w*1.44)
for j in range(nz+1):
    for i in range(nx+1):P.append(pano(i/nx,j/nz));a=A(pano(i/nx+.01,j/nz))-A(pano(i/nx-.01,j/nz));b=A(pano(i/nx,j/nz+.01))-A(pano(i/nx,j/nz-.01));n=np.cross(b,a);N.append(n/np.linalg.norm(n))
V=[];M=[];
for j in range(nz):
    for i in range(nx):
        k=len(V);q=[j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1];V+=[P[e] for e in q];M+=[N[e] for e in q];c=A(TC[(i//4*3+j//4*7+(i//4)*(j//4))%5])*(1 if (i%4 and j%4) else .82);C+=[c]*4;F+=[[k,k+1,k+2],[k+1,k+3,k+2]]
L.append(fim(V,M,F,A(C),6));th=np.linspace(0,pi,11)
L.append(fim(*(lambda S,t:([(.30*np.sign(cos(a))*abs(cos(a))**.6*sin(b)**.6 if sin(b)>0 else 0,.66+.075*np.sign(cos(b))*abs(cos(b))**.8,-.74+.19*np.sign(sin(a))*abs(sin(a))**.6*sin(b)**.6) for b in t for a in S],[(cos(a)*sin(b)*.6,cos(b),sin(a)*sin(b)*.6) for b in t for a in S],[[j*25+i,j*25+i+1,(j+1)*25+i] for j in range(10) for i in range(24)]+[[j*25+i+1,(j+1)*25+i+1,(j+1)*25+i] for j in range(10) for i in range(24)]))(np.linspace(0,2*pi,25),th),(.80,.78,.72),6));guarda('cama',L)
L=[cx((1.15,1.95,.50),(0,1.03,0),MD,5,.02),cx((1.27,.07,.60),(0,2.03,.01),MD,5,.02),cx((1.23,.12,.56),(0,.10,.01),MD,5,.02)]
for s in(-1,1):L+=[cx((.52,1.68,.03),(s*.27,1.04,.26),(.34,.20,.10),5,.012),cx((.38,.66,.02),(s*.27,1.42,.278),(.27,.15,.075),5,.02),cx((.38,.66,.02),(s*.27,.64,.278),(.27,.15,.075),5,.02),cil(.018,.03,(s*.045,1.04,.29),(.5,.36,.12),4,12,(pi/2,0,0))]
guarda('armario',L)
def cad(cor):
    o=[cx((.42,.035,.40),(0,.45,0),cor,5,.012)]
    for x in(-.18,.18):o+=[tubo([(x,0,.17),(x,.45,.16)],.018,cor,5),tubo([(x,0,-.19),(x,.46,-.17),(x,.92,-.23)],.018,cor,5)]
    for y in(.62,.74,.86):o.append(cx((.36,.055,.018),(0,y,-.195-(y-.46)*.08),cor,5,.006))
    for a,b in(((-.18,.22,.165),(.18,.22,.165)),((-.18,.18,-.18),(-.18,.18,.17)),((.18,.18,-.18),(.18,.18,.17))):o.append(tubo([a,b],.011,cor,5,6))
    return o
guarda('cadeira',cad((.12,.26,.30)))
L=[cx((.46,.04,.40),(0,.60,0),MD,5,.012),cx((.40,.15,.34),(0,.50,0),MD,5,.01),cil(.014,.03,(0,.50,.185),(.5,.36,.12),4,10,(pi/2,0,0))]
for x in(-.17,.17):
    for z in(-.14,.14):L.append(tubo([(x,0,z),(x,.5,z)],[.014,.022],MD,5))
guarda('criado',L)
L=[cx((1.5,.05,.85),(0,.76,0),MD,5,.012)]
for x in(-.65,.65):
    for z in(-.33,.33):L.append(cx((.075,.74,.075),(x,.37,z),MD,5,.01))
for z in(-.33,.33):L.append(cx((1.25,.10,.03),(0,.68,z),MD,5,.006))
guarda('mesa',L)
# lampião: base, vidro, chama e alça
L=[torno([(0,0),(.075,0),(.080,.012),(.078,.055),(.045,.075),(.045,.095),(.055,.10),(.055,.11),(0,.11)],(0,0,0),(.30,.06,.03),3,20),torno([(.040,.11),(.056,.16),(.058,.19),(.040,.25),(.034,.27)],(0,0,0),(2.0,1.25,.5),9,20),torno([(.040,.27),(.055,.275),(.045,.30),(.030,.32),(.030,.34),(0,.345)],(0,0,0),(.30,.06,.03),3,18),tubo([(-.062,.10,0),(-.070,.19,0),(-.055,.29,0)],.004,AC,4,6),tubo([(.062,.10,0),(.070,.19,0),(.055,.29,0)],.004,AC,4,6),tubo([(sin(a)*.075,.29+cos(a)*.14,0) for a in np.linspace(-pi/2,pi/2,12)],.004,AC,4,6)];guarda('lampiao',L)
VD=(.10,.25,.17)
L=[torno([(0,.01),(.105,.01),(.11,0),(.115,.01),(.105,.25),(.075,.27),(.06,.272)],(0,0,0),VD,3,24),tubo(curva([(0,.05,.09),(0,.12,.22),(0,.30,.36)],8),[.028-.0014*i for i in range(8)],VD,3,12),torno([(.018,0),(.055,.045),(.05,.052),(0,.045)],(0,.30,.36),VD,3,16,(.70,0,0)),tubo(curva([(0,.25,.05),(0,.40,.02),(0,.41,-.10),(0,.24,-.17),(0,.10,-.112)],16),.010,VD,3,8)];guarda('regador',L)
L=[tubo([(0,0,0),(0,1.45,0)],[.017,.014],(.42,.27,.14),5,10),cx((.20,.15,.008),(0,.05,.10),AC,4,.003,(1.15,0,0)),cil(.024,.06,(0,.02,.0),CZ,4,12)];guarda('enxada',L)
L=[torno([(0,.01),(.17,.01),(.18,0),(.185,.01),(.235,.26),(.245,.27),(.245,.285),(.225,.285),(.17,.05),(0,.04)],(0,0,0),(.42,.27,.12),8,26)]
for y in(.05,.10,.15,.20,.25):L.append(torno([(.186+.052*y/.26,-.012),(.199+.052*y/.26,0),(.186+.052*y/.26,.012)],(0,y,0),(.50,.34,.16),8,26))
rg=np.random.default_rng(4)
for i in range(15):# espigas dentro do cesto
    a=rg.random()*6.28;r=rg.random()**.5*.13;q=(sin(a)*r,.24+rg.random()*.09,cos(a)*r);g=(pi/2+rg.random()*.5-.25,rg.random()*6.28,0);L+=[torno([(0,-.10),(.020,-.09),(.025,-.03),(.022,.05),(.008,.10),(0,.105)],q,(.80,.52,.10),7,9,g),torno([(.012,-.12),(.029,-.07),(.031,-.02),(.034,.02)],q,(.30,.40,.12),6,8,g)]
guarda('cesto',L)
L=[torno([(0,-.10),(.020,-.09),(.025,-.03),(.022,.05),(.008,.10),(0,.105)],(0,0,0),(.80,.52,.10),7,12),torno([(.012,-.125),(.029,-.07),(.031,-.02),(.036,.03)],(0,0,0),(.30,.42,.12),6,10)];guarda('espiga',L)
# chapéu de palha
L=[torno([(.092,.0),(.094,.045),(.086,.085),(.060,.104),(.020,.098),(0,.094)],(0,0,0),(.62,.46,.22),8,30),torno([(.0955,.004),(.0965,.030),(.0935,.031)],(0,0,0),(.13,.055,.03),2,30),torno([(.092,.0),(.130,-.010),(.168,-.004),(.186,.010),(.187,.015),(.168,.004),(.130,-.003),(.092,.006)],(0,0,0),(.62,.46,.22),8,34),torno([(.186,.010),(.168,-.007),(.130,-.014),(.090,-.004)],(0,0,0),(.46,.33,.15),8,34)]
for l in L:l[0][:,2]*=1.16;l[0][:,1]+=.018*(l[0][:,0]/.187)**2*(np.hypot(l[0][:,0],l[0][:,2])>.11)
guarda('chapeu',L)
# pipa com rabiola (partes 6: balança)
S=.42;V=[(0,S*1.15,0),(S,.10,0),(0,-S*1.25,0),(-S,.10,0),(0,.10,.05)];o=[]
for (a,b),c in zip(((0,1),(1,2),(2,3),(3,0)),((.78,.05,.03),(.92,.62,.05),(.05,.28,.62),(.92,.62,.05))):
    t=[V[a],V[b],V[4]];n=np.cross(A(t[1])-A(t[0]),A(t[2])-A(t[0]));n=n*np.sign(n[2] or 1)
    for q in(1,-1):o.append(fim([A(x)-A([0,0,.002])*(q<0) for x in t],[n*q]*3,[[0,1,2]],c,6))
o+=[tubo([(0,S*1.15,-.01),(0,-S*1.25,-.01)],.006,(.5,.36,.2),5,6),tubo([(-S,.10,-.01),(0,.12,.03),(S,.10,-.01)],.006,(.5,.36,.2),5,6)]
for i in range(9):
    y=-S*1.25-.16*(i+.5);o.append(tubo([(0,y+.09,0),(0,y-.09,0)],.004,(.8,.8,.75),6,5,6))
    for s in(-1,1):
        for q in(1,-1):o.append(fim([(0,y,0),(s*.11,y+.045,0),(s*.11,y-.045,0)],[(0,0,q)]*3,[[0,1,2]],[(.78,.05,.03),(.92,.62,.05),(.05,.28,.62)][i%3],6,6))
guarda('pipa',o)
# cata-vento de bombear água: torre e roda (parte 1 gira em z)
ZN=(.46,.47,.46);T=[];h=9.0
for x in(-1,1):
    for z in(-1,1):T.append(tubo([(x*.95,0,z*.95),(x*.14,h,z*.14)],.035,ZN,4,6))
for k in range(5):
    a=.95-.81*k/5;b=.95-.81*(k+1)/5;y0=h*k/5;y1=h*(k+1)/5
    for (i,j),(m,n) in((((-1,-1)),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):T+=[tubo([(i*a,y0,j*a),(m*b,y1,n*b)],.012,ZN,4,5),tubo([(i*b,y1,j*b),(m*b,y1,n*b)],.018,ZN,4,5)]
T+=[cil(.10,.55,(0,h+.12,.05),CZ,4,14,(pi/2,0,0)),tubo([(0,h+.1,-.1),(0,h+.1,-1.5)],.02,ZN,4,6),cx((.02,.62,.85),(0,h+.12,-1.75),(.55,.08,.05),3,.005),tubo([(0,h,0),(0,0,0)],.018,ZN,4,6)];c=h+.12
for i in range(18):
    a=i/18*2*pi;S,C=sin(a),cos(a);t=[(S*r+C*w*.5*q,c+C*r-S*w*.5*q,.36+q*w*.24) for r,w in((.45,.16),(1.30,.38)) for q in(-1,1)];n=np.cross(A(t[1])-A(t[0]),A(t[2])-A(t[0]))
    for q in(1,-1):T.append(fim(t,[n*q]*4,[[0,1,2],[1,3,2]],(.62,.63,.60),4,1))
for r in(.55,1.18):T.append(tubo([(sin(a)*r,c+cos(a)*r,.36) for a in np.linspace(0,2*pi,30,endpoint=False)],.014,ZN,4,6,1,1))
for i in range(6):a=i/6*2*pi;T.append(tubo([(0,c,.36),(sin(a)*1.25,c+cos(a)*1.25,.36)],.013,ZN,4,5,1))
T.append(cil(.09,.18,(0,c,.36),CZ,4,14,(pi/2,0,0),1));guarda('catavento',T)
# pedra grande para o treino de força
from numpy.random import default_rng
def pedra(v,N,par):n=rui(v*3,7)*.6+rui(v*11,8)*.4;C=mis((.20,.18,.155),(.36,.34,.30),n);m=su(.35,.8,N[:,1])*su(.45,.62,rui(v*4+9,9));C=C*(1-m[:,None])+A((.13,.17,.06))*m[:,None];return C,np.full(len(v),11)
bicho('pedra',[((-.35,.55,-.1),(.35,.62,.15),.55,.60,0,(1,.9,1)),((.1,.75,-.25),(-.2,.8,.2),.42,.40,0),((-.5,.35,.3),(.55,.35,-.3),.38,.40,0)],.05,.09,900,pedra)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(SAI,'wb').write(struct.pack('<I',len(h))+h+buf);print(len(buf)//1024,'KB')
