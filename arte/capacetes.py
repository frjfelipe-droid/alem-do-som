# quatro capacetes esculpidos (desenho próprio). A forma grande vai na malha; sulcos, frestas e linhas de luz vão num mapa por direção.
# trabalho em milímetros a partir da linha dos olhos, no tamanho do rosto do Davi; quem tem cabeça menor é só escala.
# mapa: vermelho e verde = quanto a normal vira em relação à malha (raiz quadrada, para o metal não fazer degraus); azul = tipo do ponto
from herois import *
from scipy.ndimage import maximum_filter,gaussian_filter as gf,zoom,map_coordinates
NT=1024;F0,F1=-68,90;C0=np.array([0,5.,38.]);ESC=95.
SX=J[21][0]/.028;YE=J[21][1];ZE=J[21][2]
def de(P):return np.stack([P[...,0]*.001*SX,YE+P[...,1]*.001*SX,ZE+(P[...,2]-125)*.001*SX],-1)
def dirs(n):
    t=np.radians(np.linspace(0,180,n))[None,:];f=np.radians(np.linspace(F0,F1,n))[:,None];return np.stack(np.broadcast_arrays(np.sin(t)*np.cos(f),np.sin(f),np.cos(t)*np.cos(f)),-1)
def cabeca_(n=72):# distância do centro até a pele, na pose de repouso
    D=dirs(n);R=np.zeros((n,n));c=de(C0)
    for i in range(n):
        for j in range(n):
            d=D[i,j];q=CT.ray_cast(Vector(c+d*.25),Vector(-d),.25)
            if q[0] is not None:R[i,j]=(.25-q[3])*1000/SX
    return R
def volume(perf,n=256,e=2.3):# perfil por altura: (y, meia largura, frente, trás, z do meio)
    pf=np.array(sorted(perf),float);from scipy.interpolate import PchipInterpolator as PI
    fs=[PI(pf[:,0],pf[:,k],extrapolate=True) for k in(1,2,3,4)];D=dirs(n);lo=np.zeros((n,n));hi=np.full((n,n),230.);a,b=pf[0,0],pf[-1,0]
    for _ in range(26):
        m=(lo+hi)/2;P=C0+D*m[...,None];y=np.clip(P[...,1],a,b);w,zf,zb,zc=[f(y) for f in fs];z=P[...,2]-zc;l=np.where(z>0,zf-zc,zc-zb);d=np.where((P[...,1]>a)&(P[...,1]<b),(np.abs(P[...,0])/np.maximum(w,.5))**e+(np.abs(z)/np.maximum(l,.5))**e,9.);lo=np.where(d<1,m,lo);hi=np.where(d<1,hi,m)
    return gf(lo,(1.6,1.6),mode=('nearest','mirror'))
def lados(R,ks):# seção reta entre os ângulos dados: faces em lâmina
    n=R.shape[1];t=np.linspace(0,180,n);O=R.copy();ks=sorted(ks)
    for a,b in zip(ks,ks[1:]):
        ia,ib=np.interp([a,b],t,np.arange(n));ra=map_coordinates(R,[np.arange(n),np.full(n,ia)],order=1)[:,None];rb=map_coordinates(R,[np.arange(n),np.full(n,ib)],order=1)[:,None];k=(t>=a)&(t<=b);x=np.radians(t[k]);A,B=np.radians(a),np.radians(b);O[:,k]=ra*rb*np.sin(B-A)/(ra*np.sin(x-A)+rb*np.sin(B-x))
    return O
class Tela:# desenho aberto: s = volta da cabeça (0 frente, 149 orelha), y = altura
    def __init__(o,R):
        o.R=zoom(R,NT/R.shape[0],order=3,mode='nearest',grid_mode=False)[:NT,:NT];o.D=dirs(NT);P=C0+o.D*o.R[...,None];o.s=np.broadcast_to(np.linspace(0,math.pi*ESC,NT)[None,:],(NT,NT));o.y=P[...,1];o.h=np.zeros((NT,NT));o.t=np.full((NT,NT),2);o.P=P
    def linha(o,L,fecha=False):# distância até a linha quebrada
        L=[tuple(map(float,p)) for p in L];L=L+[L[0]] if fecha else L;d=np.full((NT,NT),1e9)
        for(a,b),(c,e) in zip(L,L[1:]):
            u,v=c-a,e-b;k=np.clip(((o.s-a)*u+(o.y-b)*v)/(u*u+v*v),0,1);d=np.minimum(d,np.hypot(o.s-a-k*u,o.y-b-k*v))
        return d
    def dentro(o,L):# distância com sinal: negativa por dentro. Polígonos que tocam s=0 seguem do outro lado
        L=[(-9. if p[0]<=0 else p[0],p[1]) for p in L];d=o.linha(L,True);c=np.zeros((NT,NT),bool);n=len(L)
        for i in range(n):
            (a,b),(e,f)=L[i],L[(i+1)%n]
            if b!=f:c^=((b>o.y)!=(f>o.y))&(o.s<(e-a)*(o.y-b)/(f-b)+a)
        return np.where(c,-d,d)
    def sulco(o,L,w=.8,p=1.6,fecha=False,tipo=1,ch=.9):
        if fecha:L=[(-9. if q[0]<=0 else q[0],q[1]) for q in L]
        d=o.linha(L,fecha);o.h-=p*(1-ss(w,w+ch,d))
        if tipo is not None:o.t=np.where(d<w+.15,tipo,o.t)
        return d
    def chapa(o,L,alt,ch=1.6):o.h+=alt*(1-ss(-ch,0,o.dentro(L)))
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def disco(T,s,y,r,pr):# peça redonda no ouvido: pr = [(raio, altura)]
    d=np.hypot(T.s-s,T.y-y);a=np.array(pr,float);k=1-ss(r-.8,r+.4,d);T.h=np.where(d<r+.4,T.h*(1-k)+k*np.interp(d,a[:,0],a[:,1]),T.h);return d
CRANIO=[(127,3,44,34,39),(124,26,68,8,38),(114,50,98,-24,36),(96,68,124,-46,34),(70,80,146,-59,32),(40,86,157,-64,32),(10,88,160,-62,33),(-20,86,160,-55,34)]
def cinza():# chefe: cenho pesado, nariz em cunha, boca em chapas
    R=volume(CRANIO+[(-50,79,157,-44,36),(-80,67,154,-30,40),(-104,50,152,-16,44),(-122,34,146,0,48),(-136,20,130,20,52)],e=2.25);T=Tela(R);s,y=T.s,T.y
    T.h+=7.5*np.exp(-(T.linha([(0,11),(14,13),(34,24),(58,25),(80,12)])/7.5)**2)-1.6*np.exp(-(T.linha([(5,40),(7,18)])/4.2)**2)-3.4*np.exp(-(T.linha([(16,40),(42,40),(72,62)])/5)**2)
    T.h-=7*np.exp(-((s-70)/22)**2-((y+50)/26)**2)-4*np.exp(-(T.linha([(52,-16),(84,-8),(118,4)])/9)**2)
    ny=np.clip((9-y)/42,0,1);H=(4+15*ny)*ss(-41,-30,y)*ss(16,4,y);T.h=np.maximum(T.h,np.clip(H-np.maximum(0,s-(2.5+4*ny))*(1.30-.35*ny),-9,99)+0*T.h)
    T.chapa([(0,-41),(17,-41),(36,-34),(44,-42),(38,-60),(24,-62),(14,-60),(0,-60)],4.2);T.chapa([(0,-63),(14,-63),(24,-65),(37,-63),(39,-82),(27,-88),(16,-85),(0,-85)],4.4);T.chapa([(0,-88),(15,-88),(26,-92),(30,-114),(22,-128),(0,-130)],6.5,3)
    for L in([(0,-61.5),(14,-61.5),(24,-63.5),(38,-61.5)],[(0,-86.5),(15.5,-86.5),(27,-90),(41,-83.5),(38,-61.5)],[(11,-1),(17,-22),(45,-39),(38,-61.5)],[(45,-39),(78,-24),(112,2),(140,10)],[(41,-83.5),(72,-70),(104,-34)]):T.sulco(L,.75,2.0)
    te=(np.abs((s*.45)%2-1)<.55)&(np.abs(T.linha([(4,-61.5),(14,-61.5)]))<2.1);T.h-=np.where(te,1.4,0)
    f=T.linha([(118,-14),(96,-40),(66,-80)]);T.h-=8*(1-ss(2.2,5.5,f));T.t=np.where(f<2.8,1,T.t)
    a=[(88,34),(98,66),(132,86),(178,80),(200,50),(190,20),(150,12),(110,16)];T.h+=2.2*(1-ss(-9,0,T.dentro(a)));T.sulco(a,.7,2.2,True);T.sulco([(190,20),(215,8),(298,8)],.7,2);T.sulco([(140,10),(160,-6),(298,-14)],.7,2)
    olho(T,[(12,-3),(19,7),(42,14),(57,9),(52,-7),(40,-13),(22,-10)],5.0,9);return T,[(0,-124),(30,-122),(60,-96),(104,-66),(150,-58),(200,-48),(298,-46)]
def olho(T,L,borda,fundo):# abertura com parede para dentro
    d=T.dentro(L);T.h+=1.6*np.exp(-((d-1.5)/2.2)**2);T.h-=fundo*(1-ss(-borda,.4,d));T.t=np.where(d<-borda+.6,0,np.where(d<-.4,3,T.t))
def rubro_v():# ninja de elite: visor em lâminas, sem olhos
    R=volume(CRANIO[:4]+[(70,81,150,-59,32),(40,87,166,-64,32),(10,88,173,-62,33),(-20,85,175,-55,34),(-50,74,172,-44,38),(-80,58,166,-28,44),(-104,40,160,-10,50),(-122,25,153,10,56),(-134,16,142,30,60)],e=2.1);R=lados(R,[-0.,9.,30.,56.,84.]);T=Tela(R);s,y=T.s,T.y
    v=[(0,101),(30,104),(58,92),(78,60),(96,34),(126,20),(132,2),(108,-8),(84,-40),(40,-92),(17,-120),(0,-121)];d=T.dentro(v);T.h+=4.2*(1-ss(-2.4,0,d))-2.4;T.t=np.where(d>-.6,3,2);T.h-=1.8*(1-ss(.4,1.6,np.abs(d-.8)));T.t=np.where(np.abs(d-.8)<.9,1,T.t)
    for L in([(150,78),(196,58),(298,56)],[(178,2),(230,-8),(298,-10)],[(120,-28),(96,-58),(58,-98)],[(66,108),(96,82),(120,52)]):T.sulco(L,.8,2)
    a=[(116,-34),(98,-50),(74,-82),(92,-78),(118,-56)];T.h-=6*(1-ss(-2.6,0,T.dentro(a)));T.t=np.where(T.dentro(a)<-1.4,1,T.t)
    T.sulco([(122,-42),(106,-66),(82,-90)],1.2,-1.6,tipo=4);T.sulco([(112,64),(128,46),(156,44),(170,56)],1.4,-1.4,tipo=4)
    d=disco(T,149,-4,24,[(0,3),(9,3),(10,6),(14,6),(15,9),(21,9),(24,5)]);T.t=np.where(d<24,3,T.t);T.t=np.where(np.abs(d-9.6)<.9,1,T.t);T.sulco([(141,-4),(157,-4)],1.2,1.8)
    T.chapa([(0,-114),(14,-114),(20,-126),(12,-134),(0,-134)],3.4);k=T.dentro([(0,-114),(14,-114),(20,-126),(12,-134),(0,-134)])<0;T.t=np.where(k,3,T.t)
    return T,[(0,-129),(20,-126),(56,-104),(100,-76),(150,-60),(200,-50),(298,-48)]
def vazio_v():# agente: um ovo preto afilado, sem nada
    R=volume(CRANIO[:4]+[(70,82,154,-60,32),(40,88,171,-65,32),(10,88,177,-63,33),(-20,84,176,-55,35),(-50,72,170,-44,40),(-80,55,161,-28,46),(-104,37,152,-10,52),(-122,22,145,12,58),(-134,14,136,34,62)],e=2.0);T=Tela(R);s,y=T.s,T.y
    v=[(0,100),(34,103),(70,94),(84,74),(80,58),(98,44),(112,6),(98,-40),(52,-98),(20,-124),(0,-125)];d=T.dentro(v);T.t=np.where(d>0,3,2);T.h-=1.5*(1-ss(.3,1.4,np.abs(d)));T.t=np.where(np.abs(d)<.55,1,T.t);T.h+=1.2*ss(0,3,d)
    for L in([(116,74),(122,30),(118,-20),(96,-62)],[(182,40),(190,-10),(176,-54)],[(182,40),(240,52),(298,52)],[(118,-20),(98,-32)],[(190,-10),(298,-16)]):T.sulco(L,.6,1.6)
    d=disco(T,152,2,27,[(0,7.5),(6,7),(12,4.5),(15.5,.5),(16.5,-1),(18,5.5),(23,6.5),(27,1.5)]);T.t=np.where(d<27,3,T.t);T.t=np.where(np.abs(d-16.3)<1.2,1,T.t)
    return T,[(0,-129),(22,-126),(56,-104),(100,-78),(150,-62),(200,-52),(298,-50)]
def linhas():# Justiceiro: metal polido em planos, linhas de luz
    R=volume(CRANIO+[(-50,80,160,-44,36),(-80,68,158,-30,40),(-104,52,156,-14,44),(-122,38,152,2,48),(-136,30,144,16,52)],e=2.5);R=lados(R,[0.,17.,40.,66.,96.,130.,180.]);T=Tela(R);s,y=T.s,T.y
    m=[(0,20),(12,17),(20,-2),(33,-20),(27,-74),(22,-130),(0,-130)];T.h+=(5.5+5*np.clip((14-y)/70,0,1)*ss(-150,-60,y))*(1-ss(-3,0,T.dentro(m)))
    T.h+=2.6*(1-ss(0,1.4,s-1.0))*ss(-60,-10,-np.abs(y+4)-6)*0-2.0*np.clip(1-s/11,0,1)*ss(4,-60,y)*ss(-126,-110,y)
    T.chapa([(0,22),(14,24),(40,30),(66,24),(76,34),(62,52),(28,58),(10,42),(0,40)],4.2,3);T.chapa([(36,-22),(62,-14),(84,-18),(76,-62),(52,-104),(32,-122),(36,-74)],3.4,2.5);T.chapa([(92,-6),(134,2),(140,-36),(106,-66),(84,-74),(88,-40)],3,2.5);T.chapa([(84,40),(112,70),(150,84),(190,70),(196,26),(150,14),(106,16)],3,3);T.chapa([(0,64),(22,76),(40,116),(0,122)],3,3)
    for L in([(0,43),(10,45),(27,61),(47,120)],[(66,55),(84,86),(112,106)],[(79,36),(81,12),(74,-4)],[(38,-76),(34,-124)],[(86,-42),(82,-74),(56,-106)],[(200,70),(200,20),(180,-6),(142,-2)],[(200,40),(298,40)],[(196,0),(298,-8)]):T.sulco(L,.7,2.2)
    for L in([(0,62),(23,74),(42,118)],[(59,17),(70,30),(80,38),(108,72),(148,88)],[(58,-10),(70,-28),(68,-58),(47,-98)],[(142,-38),(172,-30),(192,-2)]):
        T.sulco(L,1.9,1.4,tipo=1,ch=.8);d=T.linha(L);T.t=np.where(d<1.05,4,T.t)
    e=[(15,-4),(20,5),(38,9),(55,7),(50,-6),(32,-9)];d=T.dentro(e);T.h+=1.2*np.exp(-((d-1)/1.6)**2);T.h-=5*(1-ss(-3.2,.2,d));T.t=np.where(d<-3.2,5,np.where(d<-2.2,1,np.where(d<-.3,3,T.t)))
    d=disco(T,151,-14,15,[(0,3),(8,3),(9,5.5),(13,5.5),(15,2)]);T.sulco([(146,-14),(156,-14)],1.,1.6);return T,[(0,-126),(26,-126),(56,-102),(100,-72),(150,-60),(200,-48),(298,-46)]
def sentinela_v():# sentinela: casco liso e comprido, fenda de cima a baixo que vira a boca do calor
    R=volume([(134,3,40,34,38),(130,24,64,8,38),(118,48,94,-24,36),(98,67,120,-46,34),(70,79,142,-59,32),(40,85,156,-64,32),(10,86,165,-62,33),(-20,82,170,-55,34),(-50,72,170,-44,38),(-80,56,166,-28,44),(-104,40,158,-10,50),(-124,28,148,10,56),(-138,18,136,30,60)],e=2.2);R=lados(R,[8.,40.,74.]);T=Tela(R);s,y=T.s,T.y
    T.h+=5*np.exp(-(T.linha([(9,30),(30,24),(62,34),(92,26)])/6.5)**2)-5*np.exp(-(T.linha([(16,2),(44,8),(74,18)])/8)**2)
    T.h+=3.4*(1-ss(-2.2,0,T.dentro([(0,120),(15,112),(17,40),(24,18),(21,-24),(11,-62),(14,-96),(0,-100)])))
    e=[(0,78),(1.7,70),(2.2,22),(9.5,8),(11,-16),(6,-36),(2.2,-52),(1.6,-84),(0,-88)];d=T.dentro(e);T.h+=1.8*np.exp(-((d-2)/2.2)**2);T.h-=7*(1-ss(-2.6,.2,d));T.t=np.where(d<-1.5,5,np.where(d<-.2,1,T.t))
    for k in range(4):# respiros em leque ao lado da fenda
        L=[(27+k*3,-16-k*15),(58-k*2,-2-k*15)];q=T.linha(L);T.h-=4.5*(1-ss(1.2,3.2,q));T.t=np.where(q<1.1,4,np.where(q<1.9,1,T.t))
    for L in([(17,40),(44,52),(70,92),(66,130)],[(24,18),(60,22),(96,44),(128,40)],[(21,-24),(26,-70),(14,-96)],[(68,-64),(84,-20),(112,4),(128,10)],[(44,-100),(60,-66),(84,-20)],[(170,30),(196,60),(298,64)],[(172,-24),(204,-14),(298,-16)]):T.sulco(L,.8,2.2)
    T.chapa([(96,44),(128,40),(124,66),(98,96),(76,100)],2.6,2.4);T.t=np.where(T.dentro([(84,-20),(112,4),(150,-20),(118,-44),(80,-66),(62,-68)])<0,np.where(T.t==2,3,T.t),T.t)
    d=disco(T,150,8,26,[(0,2),(7,2),(8,6),(13,6),(14,9),(20,10),(26,3)]);T.t=np.where(d<26,3,T.t);T.t=np.where(np.abs(d-10.5)<1.1,4,T.t)
    return T,[(0,-130),(20,-128),(56,-104),(100,-76),(150,-60),(200,-50),(298,-48)]
MODOS=dict(cinza=cinza,rubro_v=rubro_v,vazio_v=vazio_v,linhas=linhas,sentinela_v=sentinela_v)
def capacete(nome,alvo=17000):
    import bpy,bmesh,cv2
    T,bx=MODOS[nome]();bx=np.array(bx,float);Rh=zoom(maximum_filter(cabeca_(192),3,mode='nearest'),NT/192,order=1)[:NT,:NT];Rh=np.pad(Rh,((0,NT-Rh.shape[0]),(0,NT-Rh.shape[1])),mode='edge')
    vis=T.t>0;f=np.where(vis,Rh+3.2,0);R=T.R+T.h;fora=gf(np.maximum(0,f-R),14,mode=('nearest','mirror'));print(nome,'pele acima do capacete, mm:',round(float(np.maximum(0,f-R)[T.y>-90].max()),1))
    k=np.maximum(0,f-R);k=np.maximum(k*.0,fora*1.7);R=R+k;R=np.maximum(R,np.where(vis,gf(Rh,1.5,mode=('nearest','mirror'))+1.6,0));y=C0[1]+T.D[...,1]*R;lim=np.interp(T.s,bx[:,0],bx[:,1]);corta=y<lim
    # normal da peça toda e da malha lisa; o mapa guarda a diferença
    def normal(R):
        P=C0+T.D*R[...,None];Q=np.concatenate([P[:,3:0:-1]*[-1,1,1],P,P[:,-2:-5:-1]*[-1,1,1]],1);n=nz(np.cross(np.gradient(Q,axis=1),np.gradient(Q,axis=0)))[:,3:-3];return n*np.sign((n*T.D).sum(-1,keepdims=True)+1e-9)
    Rs=gf(R,(1.2,1.2),mode=('nearest','mirror'));n1=normal(Rs);Rl=gf(R,(13,13),mode=('nearest','mirror'));n0=normal(Rl)
    an=lambda n:(np.arctan2(n[...,0],n[...,2]),np.arcsin(np.clip(n[...,1],-1,1)));a1,e1=an(n1);a0,e0=an(n0);da=(a1-a0+pi_)%(2*pi_)-pi_;da*=ss(1.0,.75,np.abs(T.D[...,1]));co=lambda d:np.clip(127.5+127.5*np.sign(d)*np.sqrt(np.abs(d)/(pi_/2)),0,255)
    cu=np.clip((Rs-gf(Rs,5,mode=('nearest','mirror')))*22,-18,18);tp=np.choose(T.t,[0,48,150,102,200,255]).astype(float);tp=np.where((T.t==2)|(T.t==3),tp+cu,tp)
    im=np.stack([tp,co(e1-e0),co(da)],-1).round().astype(np.uint8)[::-1];from PIL import Image;Image.fromarray(im[...,::-1]).save(R_+f'/arte/m_{nome}.webp',lossless=True,quality=80,method=5)
    # malha: grade fina, tira aberturas e o que passa da borda, depois simplifica no Blender
    q=3;ix=np.arange(0,NT,q);ix[-1]=NT-1;sub=lambda A:A[np.ix_(ix,ix)];P=sub(C0+T.D*gf(R,(1.0,1.0),mode=('nearest','mirror'))[...,None]);L_=sub(np.repeat(lim[...,None],1,-1))[...,0];m=len(ix);tt=sub(T.t[...,None])[...,0];cc=sub(corta[...,None])[...,0]
    # a última fileira encosta na linha da borda
    G=[];bm=bmesh.new();V={}
    def v(i,j,s_):
        c=(i if i<m-1 else m-1,j if i<m-1 else 0,1 if j in(0,m-1) or i==m-1 else s_)
        if c not in V:
            p=P[i,j].copy()
            if cc[i,j] and i+1<m:
                a,b=P[i,j],P[min(i+1,m-1),j];u=np.clip((L_[i,j]-a[1])/max(1e-6,b[1]-a[1]),0,1);p=a+(b-a)*u
            V[c]=bm.verts.new((p[0]*c[2] if j not in(0,m-1) else 0,p[1],p[2]))
        return V[c]
    for s_ in(1,-1):
        for i in range(m-1):
            for j in range(m-1):
                if (cc[i,j] and cc[i+1,j]) or (cc[i,j+1] and cc[i+1,j+1]) or max(tt[i,j],tt[i+1,j],tt[i,j+1],tt[i+1,j+1])==0:continue
                f_=[];[f_.append(x) for x in(v(i,j,s_),v(i,j+1,s_),v(i+1,j+1,s_),v(i+1,j,s_)) if x not in f_]
                if len(f_)>2:
                    try:bm.faces.new(f_)
                    except ValueError:pass
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(nome);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(ob)
    n=sum(len(f.vertices)-2 for f in me.polygons);d=ob.modifiers.new('d','DECIMATE');d.ratio=alvo/n;d.use_symmetry=True;d.symmetry_axis='X';e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();P=np.array([w.co for w in e.vertices]);I=np.array([t.vertices for t in e.loop_triangles])
    d=nz(P-C0);tj=np.degrees(np.arctan2(np.abs(d[:,0]),d[:,2]))/180*(NT-1);fi=(np.degrees(np.arcsin(np.clip(d[:,1],-1,1)))-F0)/(F1-F0)*(NT-1);N=nz(np.stack([map_coordinates(n0[...,k],[fi,tj],order=1,mode='nearest') for k in range(3)],-1));N[:,0]*=np.where(P[:,0]<0,-1,1);N[np.abs(P[:,0])<.05,0]=0
    junta(de(P),N,I,6,[(4,1)],1.,.5)
    # avesso: casca de dentro com borda dobrada
    ed={};[ed.__setitem__(tuple(sorted(k_)),ed.get(tuple(sorted(k_)),0)+1) for t in I for k_ in((t[0],t[1]),(t[1],t[2]),(t[2],t[0]))];bo=[k_ for k_,c in ed.items() if c==1];A=[];Nn=[]
    for a,b in bo:
        p,r=P[a],P[b];g=nz(C0-(p+r)/2)*4.0;w=nz(np.cross(r-p,g));A+=[p,r,p+g,r+g];Nn+=[w]*4
    A=np.array(A);M_=A.reshape(-1,4,3).mean(1);k=np.arange(0,len(A),4);junta(de(A),Nn,np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k+1,k+3,k+2],1)]),7,[(4,1)],.3,.5)
    print(nome,'triângulos',len(I),'bordas',len(bo))
pi_=math.pi
