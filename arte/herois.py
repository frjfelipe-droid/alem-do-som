# peças do Rubro (desenho do dono) e da armadura Titã, moldadas sobre o corpo de amostra/arte/fant.bin
# uso: python3 arte/herois.py [rubro|tita]   -> amostra/dia/arte/<nome>.bin
import json,struct,sys,os,math,bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import Delaunay
R_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','amostra')
b=open(R_+'/arte/'+os.environ.get('BASE','fant')+'.bin','rb').read();n0=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n0]);D=b[4+n0:];J=np.array(H['j'],float)
def malha(k):
    m=H['m'][k];n=m['nv'];p=np.frombuffer(D,np.uint16,n*3,m['p']).reshape(-1,3)/65535*m['sp']+np.array(m['lo'])
    si=np.frombuffer(D,np.uint8,n*4,m['si']).reshape(-1,4);sw=np.frombuffer(D,np.uint8,n*4,m['sw']).reshape(-1,4)
    return p,np.frombuffer(D,np.uint16,m['ni'],m['i']).reshape(-1,3),si,sw
BP,BI,BS,BW=malha('corpo');CP,CI,_,_=malha('cabeca');
if os.environ.get('BASE') and 'roupa' in H['m']:# quem usa roupa: as peças assentam sobre ela
    _p,_i,_s,_w=malha('roupa');BI=np.concatenate([BI,_i.astype(int)+len(BP)]);BP=np.concatenate([BP,_p]);BS=np.concatenate([BS,_s]);BW=np.concatenate([BW,_w])
osso=BS[np.arange(len(BS)),BW.argmax(1)]
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def bvh(sel):
    f=BI[np.isin(osso[BI],sel).all(1)];return BVHTree.FromPolygons([Vector(p) for p in BP],[tuple(int(i) for i in t) for t in f])
def borra(R,s,per=(False,True)):
    from scipy.ndimage import gaussian_filter1d as g
    for ax in(0,1):R=g(R,s[ax],axis=ax,mode='wrap' if per[ax] else 'nearest')
    return R
def lança(tr,o,d,dmax):
    h=tr.ray_cast(Vector(o+d*dmax),Vector(-d),dmax)
    return dmax-h[3] if h[0] is not None else np.nan
def enche(R):
    x=np.arange(R.shape[1])
    for l in R:
        k=~np.isnan(l)
        if k.sum()>3:l[~k]=np.interp(x[~k],x[k],l[k],period=len(x))
    y=np.arange(R.shape[0])
    for c in R.T:
        k=~np.isnan(c)
        if k.any():c[~k]=np.interp(y[~k],y[k],c[k])
    return R
class Tab:# tabela de raios em volta de um eixo (u ao longo, f em graus)
    def __init__(s,tr,ori,dir_,u0,u1,dmax,suave=(1.2,1.6),nu=44,nf=72):
        s.o,s.d,s.u0,s.u1=ori,dir_,u0,u1;R=np.full((nu,nf),np.nan)
        for i in range(nu):
            u=u0+(u1-u0)*i/(nu-1)
            for j in range(nf):R[i,j]=lança(tr,ori(u),dir_(j/nf*2*np.pi),dmax)
        s.R=borra(enche(R),suave);s.nu,s.nf=nu,nf
    def r(s,u,f):
        a=np.clip((u-s.u0)/(s.u1-s.u0)*(s.nu-1),0,s.nu-1.001);c=(f/(2*np.pi)*s.nf)%s.nf;i=int(a);j=int(c)%s.nf;x=a-i;y=c-int(c);k=(j+1)%s.nf;R=s.R
        return (R[i,j]*(1-y)+R[i,k]*y)*(1-x)+(R[i+1,j]*(1-y)+R[i+1,k]*y)*x
    def P(s,u,f,h):return s.o(u)+s.d(f)*(s.r(u,f)+h)
def membro(a,c,sel,u0=0,u1=1,dmax=.17,su=(1.3,2.2)):# f: 0 fora, 90 frente, 180 dentro, 270 atrás
    A,C=J[a],J[c];e=nz(C-A);x=np.array([1.,0,0]);x=nz(x-e*x.dot(e));z=np.array([0,0,1.]);z=nz(z-e*z.dot(e)-x*z.dot(x))
    return Tab(bvh(sel),lambda u:A+(C-A)*u,lambda f:x*np.cos(f)+z*np.sin(f),u0,u1,dmax,su)
tor=Tab(bvh([0,1,2,3,5,9]),lambda y:np.array([0,y,.018]),lambda f:np.array([np.sin(f),0,np.cos(f)]),.80,1.47,.34,(1.4,1.8),60,96)# f: 0 frente, 90 lado
bra=membro(6,7,[5,6,7],-.1,1.05);ant=membro(7,8,[7,8],-.05,1.0);cox=membro(13,14,[13,14],0,1.02,.2);can=membro(14,15,[14,15],-.05,1.02)
CT=BVHTree.FromPolygons([Vector(p) for p in CP],[tuple(int(i) for i in t) for t in CI]);CC=np.array([0,1.612,.040]) if not os.environ.get("BASE") else np.array([0,J[21][1]-.005,J[21][2]-.085])
def cab_tab(suave):# u: volta da frente (0) por cima (90) até atrás (180); f: para o lado
    U=np.radians(np.linspace(-80,250,90));F=np.radians(np.linspace(-86,86,60));R=np.array([[lança(CT,CC,cdir(u,f),.3) for f in F] for u in U]);R=enche(R);R=borra(R,suave,(False,False))
    return U,F,R
cdir=lambda u,f:np.array([np.sin(f),np.cos(f)*np.sin(u),np.cos(f)*np.cos(u)])
class Cab:
    def __init__(s,suave,forma=None):s.U,s.F,s.R=cab_tab(suave);s.forma=forma
    def r(s,u,f):
        a=np.clip((u-s.U[0])/(s.U[-1]-s.U[0])*89,0,88.99);c=np.clip((f-s.F[0])/(s.F[-1]-s.F[0])*59,0,58.99);i,j=int(a),int(c);x,y=a-i,c-j;R=s.R;v=(R[i,j]*(1-y)+R[i,j+1]*y)*(1-x)+(R[i+1,j]*(1-y)+R[i+1,j+1]*y)*x
        return v+(s.forma(u,f) if s.forma else 0)
    def P(s,u,f,h):return CC+cdir(u,f)*(s.r(u,f)+h)
class Esf:# ombreira: elipsoide solto. u: de baixo (-90) para cima (90); f: 0 fora, 90 frente
    def __init__(s,c,r,rot=0):s.c,s.e=np.array(c),np.array(r);s.a=math.radians(rot)
    def P(s,u,f,h):
        p=np.array([np.cos(u)*np.cos(f),np.sin(u),np.cos(u)*np.sin(f)])*(s.e+h);c,k=math.cos(s.a),math.sin(s.a);return s.c+np.array([p[0]*c-p[1]*k,p[0]*k+p[1]*c,p[2]])
    def r(s,u,f):return .09
# ---- montagem
VP,VN,VS,VW,VA,IX=[],[],[],[],[],[]
def junta(p,n,i,mat,peso,borda,sem,esp=False):
    global VP
    p=np.asarray(p,float);n=nz(np.asarray(n,float));i=np.asarray(i,int).reshape(-1,3);borda=np.broadcast_to(borda,len(p))
    for m in([1,-1] if esp else[1]):
        q=p*[m,1,1];w=n*[m,1,1];k=i if m>0 else i[:,::-1]
        # vira a face para o lado da normal
        fn=np.cross(q[k[:,1]]-q[k[:,0]],q[k[:,2]]-q[k[:,0]]);ru=(fn*(w[k].sum(1))).sum(1)<0;k=np.where(ru[:,None],k[:,::-1],k)
        o=sum(len(x) for x in VP);W=np.zeros((len(p),4));S=np.zeros((len(p),4),int)
        pe=peso(p) if callable(peso) else peso
        for e,(bo,v) in enumerate(pe):
            if m<0 and 5<=bo<=8:bo+=4
            elif m<0 and 13<=bo<=16:bo+=4
            S[:,e]=bo;W[:,e]=v
        VP.append(q);VN.append(w);VS.append(S);VW.append(W);VA.append(np.stack([np.full(len(p),mat),borda,np.full(len(p),sem)],1));IX.append(k+o)
sem_=[0]
def semente():sem_[0]+=1;return (sem_[0]*.6180339)%1
def densa(Q,pa):
    o=[]
    for a,c in zip(Q,np.roll(Q,-1,0)):
        k=max(1,int(np.ceil(np.linalg.norm(c-a)/pa)))
        o+= [a+(c-a)*t/k for t in range(k)]
    return np.array(o)
def dentro(Q,P):
    x,y=P[:,0],P[:,1];r=np.zeros(len(P),bool);a=Q;c=np.roll(Q,-1,0)
    for(x0,y0),(x1,y1) in zip(a,c):
        k=(y0>y)!=(y1>y);r^=k&(x<(x1-x0)*(y-y0)/(y1-y0+1e-12)+x0)
    return r
def dist(Q,P):
    d=np.full(len(P),9.);
    for a,c in zip(Q,np.roll(Q,-1,0)):
        e=c-a;t=np.clip(((P-a)@e)/(e@e+1e-12),0,1);d=np.minimum(d,np.linalg.norm(P-a-t[:,None]*e,axis=1))
    return d
def encolhe(Q,k):# desloca o contorno para dentro
    ar=np.sum(Q[:,0]*np.roll(Q[:,1],-1)-np.roll(Q[:,0],-1)*Q[:,1]);s=1 if ar>0 else -1;e=nz(np.roll(Q,-1,0)-Q);n=np.stack([-e[:,1],e[:,0]],1)*s;m=np.roll(n,1,0)+n;l=np.maximum((m*m).sum(1),.5);return Q+m/l[:,None]*2*k
def canto(Q,r,k=3):# arredonda os cantos
    if r<=0:return Q
    o=[]
    for a,c,d in zip(np.roll(Q,1,0),Q,np.roll(Q,-1,0)):
        x=min(r,.45*np.linalg.norm(a-c));y=min(r,.45*np.linalg.norm(d-c));p=c+nz(a-c)*x;q=c+nz(d-c)*y
        for t in np.linspace(0,1,k+1):o.append((1-t)**2*p+2*t*(1-t)*c+t*t*q)
    return np.array(o)
def placa(S,pts,h,mat,peso,esp=True,bis=.004,base=-.006,passo=.016,graus=True,cx=None,arr=0,lomba=None):
    """placa blindada: contorno em (u,f) sobre a superfície S, com topo, bisel e lateral. lomba(x,y 0..1)-> altura extra"""
    Q=np.array(pts,float);esc=np.array([1.,1.])
    if graus and not isinstance(S,Tab):Q=np.radians(Q)
    else:Q[:,1]=np.radians(Q[:,1])
    m=Q.mean(0);du=1e-3;esc[0]=np.linalg.norm(S.P(m[0]+du,m[1],h)-S.P(m[0]-du,m[1],h))/(2*du);esc[1]=np.linalg.norm(S.P(m[0],m[1]+du,h)-S.P(m[0],m[1]-du,h))/(2*du)
    Q=canto(Q*esc,arr);A=densa(Q,passo);B=encolhe(A,bis);Qb=B
    lo,hi=B.min(0),B.max(0);g=np.stack(np.meshgrid(np.arange(lo[0],hi[0],passo),np.arange(lo[1],hi[1],passo)),-1).reshape(-1,2);g=g+(np.random.RandomState(3).rand(*g.shape)-.5)*passo*.15
    if len(g):g=g[dentro(Qb,g)];
    if len(g):g=g[dist(Qb,g)>passo*.55]
    T=np.concatenate([B,g]) if len(g) else B;tr=Delaunay(T,qhull_options='QJ').simplices;c=T[tr].mean(1);tr=tr[dentro(Qb,c)]
    e1=T[tr[:,1]]-T[tr[:,0]];e2=T[tr[:,2]]-T[tr[:,0]];ar=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]);tr=tr[ar>1e-8]
    F=lambda Z,k:np.array([S.P(z[0]/esc[0],z[1]/esc[1],k+(lomba((z[0]-lo[0])/(hi[0]-lo[0]),(z[1]-lo[1])/(hi[1]-lo[1])) if lomba and k>=h-bis*1.01 else 0)) for z in Z])
    pt=F(T,h);n=np.zeros_like(pt);fn=np.cross(pt[tr[:,1]]-pt[tr[:,0]],pt[tr[:,2]]-pt[tr[:,0]]);cm=F(T.mean(0)[None],h+.05)[0]-pt.mean(0);s=np.sign((fn@cm))
    fn=fn*s[:,None]
    for e in range(3):np.add.at(n,tr[:,e],fn)
    sm=semente();junta(pt,n,tr,mat,peso,np.minimum(dist(Qb,T)/.025,1),sm,esp)
    a1=F(A,h-bis);a0=F(A,base);b1=pt[:len(B)];cen=pt.mean(0)
    def tira(x,y,bo):
        k=len(x);nn=np.zeros((k,3));j=np.arange(k);j2=(j+1)%k;f=np.cross(x[j2]-x[j],y[j]-x[j]);out=x-cen;f*=np.sign((f*(x-cen)).sum(1))[:,None]
        # canto vivo: cada lado com a sua normal
        p=np.concatenate([x[j],x[j2],y[j],y[j2]]);nn=np.concatenate([f]*4);i=np.concatenate([np.stack([j,j+k,j+2*k],1),np.stack([j+k,j+3*k,j+2*k],1)]);junta(p,nn,i,mat,peso,bo,sm,esp)
    # sinal do bisel: soma um pouco da normal de cima
    tira(a1,b1,0);tira(a0,a1,0);return pt.mean(0)
def eixos(d,cima=(0,1,0)):
    d=nz(np.array(d,float));x=np.cross(np.array(cima,float),d);x=nz(x) if np.linalg.norm(x)>1e-3 else np.array([1.,0,0]);return x,np.cross(d,x),d
def torno(perfil,c,d,mat,peso,esp=True,n=28,sx=1,sy=1,suave=False,cima=(0,1,0)):# perfil: (raio, altura) ou (raio, altura, material)
    x,y,z=eixos(d,cima);c=np.array(c,float);a=np.arange(n+1)/n*2*np.pi;an=(np.cos(a)[:,None]*x*sx+np.sin(a)[:,None]*y*sy);sm=semente()
    for k in range(len(perfil)-1):
        (r0,h0),(r1,h1)=perfil[k][:2],perfil[k+1][:2];mt=perfil[k+1][2] if len(perfil[k+1])>2 else mat;p=np.concatenate([c+an*r0+z*h0,c+an*r1+z*h1]);t=np.array([r1-r0,h1-h0]);nn=an*t[1]-z*t[0];nn=nz(nn)
        # perfil da borda (de fora para dentro) sobe: a normal aponta para fora
        i=np.arange(n);i=np.concatenate([np.stack([i,i+1,i+n+1],1),np.stack([i+1,i+n+2,i+n+1],1)]);N=np.concatenate([nn,nn])
        junta(p,N,i,mt,peso,.5 if r1<.001 or r0<.001 else .25,sm,esp)
def domo(r,h,n=5):return[(r*math.cos(t),h*math.sin(t)) for t in np.linspace(0,math.pi/2,n)]
def caixa(c,ex,ey,ez,t,mat,peso,esp=True,bis=.004,af=(1,1)):# caixa com cantos chanfrados; ez é para fora; af afina o topo
    c=np.array(c,float);E=[nz(np.array(v,float)) for v in(ex,ey,ez)];sm=semente();P={}
    f=[]
    def pt(sx,sy,sz,e):# e: eixo da face
        k=[af[0] if sz>0 else 1,af[1] if sz>0 else 1,1];v=[sx*(t[0]*k[0]-(bis if e!=0 else 0)),sy*(t[1]*k[1]-(bis if e!=1 else 0)),sz*(t[2]-(bis if e!=2 else 0))];return c+E[0]*v[0]+E[1]*v[1]+E[2]*v[2]
    def poli(q):
        q=np.array(q);n=np.cross(q[1]-q[0],q[2]-q[0]);n=n*np.sign(n@(q.mean(0)-c));junta(q,np.tile(n,(len(q),1)),[[0,i,i+1] for i in range(1,len(q)-1)],mat,peso,.0 if len(q)<4 or bis>np.linalg.norm(q[1]-q[0])/2 else .3,sm,esp)
    for e in range(3):
        a,d=[k for k in range(3) if k!=e]
        for s in(1,-1):
            q=[]
            for u,v in((1,1),(1,-1),(-1,-1),(-1,1)):
                g=[0,0,0];g[e]=s;g[a]=u;g[d]=v;q.append(pt(*g,e))
            poli(q)
        for u in(1,-1):
            for v in(1,-1):# arestas
                q=[]
                for s,f_ in((1,a),(-1,a),(-1,d),(1,d)):
                    g=[0,0,0];g[e]=s;g[a]=u;g[d]=v;q.append(pt(*g,f_))
                poli(q)
    for sx in(1,-1):
        for sy in(1,-1):
            for sz in(1,-1):poli([pt(sx,sy,sz,e) for e in range(3)])
def fita(pts,nor,larg,esp_,mat,peso,esp=True,fecha=False):# correia: pontos, normais para fora, meia largura, espessura
    P=np.array(pts,float);N=nz(np.array(nor,float));k=len(P);t=nz(np.roll(P,-1,0)-np.roll(P,1,0)) if fecha else nz(np.gradient(P,axis=0));l=nz(np.cross(t,N));sm=semente();e=esp_
    pr=[(-1,0),(-1,.7),(-.88,1),(.88,1),(1,.7),(1,0)];s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
    for(a0,b0),(a1,b1) in zip(pr[:-1],pr[1:]):
        p=np.concatenate([P+l*larg*a0+N*e*b0,P+l*larg*a1+N*e*b1]);d=l*larg*(a1-a0)+N*e*(b1-b0);nn=nz(np.cross(t,d));nn=nn*np.sign((nn*(l*(a0+a1)+N*(.6 if b0+b1>1.2 else .01))).sum(1))[:,None];i=np.arange(k if fecha else k-1);j=(i+1)%k;junta(p,np.concatenate([nn,nn]),np.concatenate([np.stack([i,j,i+k],1),np.stack([j,j+k,i+k],1)]),mat,peso,.4 if a0==-.88 else .0,sm,esp)
def casca(S,U,F,h,mat,peso,esp=False):# malha contínua sobre a superfície
    P=np.array([[S.P(u,f,h(u,f) if callable(h) else h) for f in F] for u in U]);du=np.gradient(P,axis=0);df=np.gradient(P,axis=1);n=nz(np.cross(du,df));c=P.mean((0,1));n=n*np.sign((n*(P-c)).sum(-1,keepdims=True));a,d=len(U),len(F);i=[(x*d+y) for x in range(a-1) for y in range(d-1)];i=np.array(i);junta(P.reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),mat,peso,1,semente(),esp)
def sup(S,u,f,h=0):# ponto e normal na superfície
    e=.004;p=S.P(u,f,h);a=S.P(u+e,f,h)-S.P(u-e,f,h);d=S.P(u,f+e*4,h)-S.P(u,f-e*4,h);n=nz(np.cross(a,d));c=S.o(u) if hasattr(S,'o') else(CC if isinstance(S,Cab) else S.c);return p,n*np.sign(n@(p-c))
rd=math.radians
def ptor(p):# pesos do tronco pela altura
    y=p[:,1];a=np.clip((y-.96)/.10,0,1);c=np.clip((y-1.10)/.12,0,1);return[(0,1-a),(1,a*(1-c)),(2,a*c)]
rig=lambda *k:[(i,1/len(k)) for i in k]
def grava(nome,pasta='dia/arte'):
    P=np.concatenate(VP);N=np.concatenate(VN);S=np.concatenate(VS);W=np.concatenate(VW);A=np.concatenate(VA);I=np.concatenate(IX)
    # sombra de contato: raios curtos contra as próprias peças e o corpo
    t=BVHTree.FromPolygons([Vector(p) for p in np.concatenate([P,BP])],[tuple(map(int,f)) for f in np.concatenate([I.astype(int),BI.astype(int)+len(P)])]);rs=np.random.RandomState(5);V=nz(rs.normal(size=(20,3)));ao=np.zeros(len(P));ch={}
    for i in range(len(P)):
        k=(tuple(np.round(P[i],4)),tuple(np.round(N[i],1)))
        if k not in ch:
            o=Vector(P[i]+N[i]*.0015);q=0
            for d in V:
                d=nz(d+N[i]*1.02);h=t.ray_cast(o,Vector(d),.07)
                if h[0] is not None:q+=1-h[3]/.07
            ch[k]=1-q/len(V)
        ao[i]=ch[k]
    # funde vértices iguais
    ch=np.concatenate([np.round(P*2e4),np.round(N*60),A[:,:1],np.round(A[:,1:]*200),S],1);_,pr,inv=np.unique(ch,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);I=inv[I];P,N,S,W,A,ao=[x[pr] for x in(P,N,S,W,A,ao)];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];assert len(P)<65535,len(P)
    lo=P.min(0);sp=float((P-lo).max());by=[((P-lo)/sp*65535).round().astype('<u2').tobytes(),(N*127).round().astype('i1').tobytes(),S.astype('u1').tobytes(),(W*255).round().astype('u1').tobytes(),np.stack([A[:,0],A[:,1]*255,A[:,2]*255,np.clip(ao,0,1)*255],1).round().astype('u1').tobytes(),I.astype('<u2').tobytes()];pos=[];cor=b''
    for x in by:
        cor+=b'\0'*(-len(cor)%4);pos.append(len(cor));cor+=x
    h=json.dumps({'nv':len(P),'ni':int(I.size),'lo':lo.round(5).tolist(),'sp':sp,'o':pos}).encode();h+=b' '*(-len(h)%4);open(f'{R_}/{pasta}/{nome}.bin','wb').write(struct.pack('<I',len(h))+h+cor);print(nome,'vértices',len(P),'triângulos',I.size//3,'KB',len(cor)//1024)
A_=nz(np.array([.1956,-.6531,.7315]));N_=np.array([.7503,.4937,.2402]);L_=nz(np.cross(N_,A_));N_=nz(np.cross(A_,L_));MA=J[8]
def esfera_mao(t,l,k):return MA+A_*t+L_*l+N_*k
# materiais do Rubro: 0 couro preto, 1 azul, 2 vermelho, 3 lente branca, 4 fivela de metal, 5 correia, 6 borracha, 7 branco do emblema
def rubro():
    cab=Cab((5,4));cb=[(4,1)]
    # máscara lisa: cobre o rosto todo e entra no queixo
    U=np.radians(np.linspace(-78,226,64));F=np.radians(np.linspace(-84,84,34));casca(cab,U,F,.0085,0,cb)
    p,n=sup(cab,rd(4),rd(24),.0085)
    ol=np.array([.0385,1.624,0]);u=rd(4);
    for f in np.linspace(5,45,120):# ponto da máscara na frente do olho
        q=cab.P(math.asin(np.clip((ol[1]-CC[1])/(cab.r(0,rd(f))*math.cos(rd(f))),-1,1)),rd(f),.0085)
        if q[0]>=ol[0]:p=q;break
    d=nz(np.array([.34,.03,1.]));c=p-d*.004
    torno([(.0385,-.012),(.0385,.0055),(.0365,.0078),(.0340,.0078),(.0325,.0060)],c,d,1,cb,n=40)
    torno([(.0325,.0060,0),(.0300,.0050,0)],c,d,0,cb,n=40)
    torno([(r,.0048+z) for r,z in domo(.0300,.0060,6)],c,d,3,cb,n=40)
    # fones: aro azul, disco escuro e haste
    p,n=sup(cab,rd(2),rd(80),.004);n=nz(np.array([1,.02,-.05]));c=np.array([p[0]-.004,1.606,.030])
    torno([(.034,-.014),(.034,.010),(.031,.0135),(.025,.0135),(.0235,.0105)],c,n,1,cb,n=32,sy=1.18);torno([(.0235,.0105),(.014,.0105),(.012,.0145),(0,.0155)],c,n,0,cb,n=32,sy=1.18)
    # gola alta aberta na frente
    an=np.linspace(rd(16),rd(344),44);G=[]
    for h,o in((-.004,.004),(.024,.000),(.054,.008),(.060,.0115),(.054,.0155),(.024,.0095),(-.004,.012)):G.append([[math.sin(a)*(.061+o),1.470+h+.016*(1-math.cos(a))/2,.027+math.cos(a)*(.060+o)] for a in an])
    G=np.array(G);n=nz(np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)));q=G.shape;i=np.array([(x*q[1]+y) for x in range(q[0]-1) for y in range(q[1]-1)]);cc=np.array([0,1.5,.027]);mid=G.mean(0);n=n*np.sign((n*(G-mid)).sum(-1,keepdims=True));junta(G.reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+q[1]],1),np.stack([i+1,i+q[1]+1,i+q[1]],1)]),0,[(2,.45),(3,.55)],.6,semente())
    # peito vermelho com o anel, ombreiras azuis
    placa(tor,[(1.418,-22),(1.405,0),(1.418,22),(1.436,46),(1.400,64),(1.335,72),(1.262,60),(1.222,30),(1.206,0),(1.222,-30),(1.262,-60),(1.335,-72),(1.400,-64),(1.436,-46)],.0100,2,ptor,esp=False,bis=.0035,passo=.013,graus=False,arr=.012)
    # costas: placa vermelha com o mesmo símbolo (a teia é desenhada no material)
    placa(tor,[(1.440,128),(1.428,180),(1.440,232),(1.395,248),(1.315,250),(1.235,226),(1.172,192),(1.160,180),(1.172,168),(1.235,134),(1.315,110),(1.395,112)],.0095,2,ptor,esp=False,bis=.0035,passo=.013,graus=False,arr=.012)
    placa(tor,[(1.200,-4),(1.200,4),(1.005,4),(1.005,-4)],.0045,8,ptor,esp=False,bis=.001,passo=.01,graus=False)
    om=Esf((.186,1.392,.012),(.070,.066,.074),-14);pe=[(6,.55),(5,.25),(2,.2)]
    placa(om,[(-28,-86),(-40,-45),(-46,0),(-40,45),(-28,86),(22,100),(62,80),(74,0),(62,-80),(22,-100)],.004,1,pe,bis=.003,passo=.014,arr=.01)
    placa(om,[(-31,-80),(-43,-40),(-48,0),(-43,40),(-31,80),(-22,80),(-33,40),(-38,0),(-33,-40),(-22,-80)],.007,0,pe,bis=.0015,passo=.012)
    for f in(-62,0,62):
        q=om.P(rd(-32 if f==0 else -24),rd(f),.0045);n=nz(q-om.c);torno([(.0055,0),(.0055,.0025),(.004,.004),(0,.0045)],q,n,4,pe,n=12)
    # correias do peito, cruzando por baixo do braço, com fivelas
    def correia(L,h,w,mat=5,pw=ptor):
        P,N=[],[]
        L=np.array(L,float);t=np.linspace(0,1,len(L));T=np.linspace(0,1,44);y=np.interp(T,t,L[:,0]);f=np.interp(T,t,L[:,1])
        for k in range(4):y[1:-1]=(y[:-2]+2*y[1:-1]+y[2:])/4;f[1:-1]=(f[:-2]+2*f[1:-1]+f[2:])/4
        for a,c in zip(y,f):
            p,n=sup(tor,a,rd(c),h);P.append(p);N.append(n)
        fita(P,N,w,.0055,mat,pw);return np.array(P),np.array(N)
    P,N=correia([(1.445,42),(1.40,38),(1.33,37),(1.26,41),(1.19,50),(1.14,66),(1.11,88),(1.09,112),(1.085,145),(1.085,180)],.0115,.0170)
    for k in(8,15,20):
        t=nz(P[k+1]-P[k-1]);caixa(P[k]+N[k]*.0075,np.cross(t,N[k]),t,N[k],(.0215,.0085 if k!=15 else .013,.0045),4 if k!=15 else 6,rig(2),bis=.002)
    p,n=sup(tor,1.085,math.pi,.0165);caixa(p,[1,0,0],[0,1,0],n,(.024,.022,.005),4,rig(1),esp=False,bis=.003)
    # cinto, fivela redonda e bolsas
    pc=[(0,.75),(1,.25)];P=[];N=[]
    for f in np.linspace(0,2*np.pi,60,endpoint=False):
        p,n=sup(tor,.985-.012*math.cos(f),f,.010);n[1]=0;P.append(p);N.append(n)
    fita(P,N,.0225,.007,5,pc,esp=False,fecha=True);p,n=sup(tor,.973,0,.014)
    torno([(.040,-.012),(.040,.007),(.037,.010),(.031,.010),(.0295,.0075),(.022,.0075),(.0205,.0115),(.015,.0125),(0,.013)],p,[0,.03,1],4,pc,esp=False,n=36)
    for f,t in((33,(.019,.026,.014)),(58,(.024,.034,.020)),(92,(.027,.040,.022)),(128,(.024,.034,.020)),(160,(.022,.028,.016))):
        p,n=sup(tor,.965-.012*math.cos(rd(f)),rd(f),.014);n=nz(n*[1,0,1]);x=np.cross([0,1,0],n);caixa(p+n*t[2]*.8-[0,.006,0],x,[0,1,0],n,t,0,pc,bis=.006,af=(.94,.94));caixa(p+n*t[2]*1.55+[0,t[1]*.48-.006,0],x,[0,1,0],n,(t[0]*1.03,t[1]*.46,t[2]*.30),5,pc,bis=.003);caixa(p+n*(t[2]*1.92)+[0,t[1]*.10-.006,0],x,[0,1,0],n,(.0055,.007,.0022),4,pc,bis=.001)
    # correia solta, caindo do cinto para a coxa esquerda
    P,N=[],[]
    for t in np.linspace(0,1,24):
        y=.965-.105*t;f=rd(12+62*t);p,n=sup(tor,y,f,.018+.012*t);P.append(p);N.append(n)
    fita(P,N,.0145,.005,5,lambda q:[(0,1-.45*np.clip((.96-q[:,1])/.1,0,1)),(13,.45*np.clip((.96-q[:,1])/.1,0,1))],esp=False);caixa(P[13]+N[13]*.006,nz(P[14]-P[12]),np.cross(nz(P[14]-P[12]),N[13]),N[13],(.010,.018,.004),4,rig(0),esp=False,bis=.002)
    # antebraço azul com cintas
    placa(ant,[(.30,-112),(.24,-40),(.24,40),(.30,112),(.86,104),(.90,30),(.90,-30),(.86,-104)],.010,1,rig(7),bis=.003,passo=.015,arr=.008)
    placa(ant,[(.36,-24),(.36,24),(.80,18),(.80,-18)],.0135,1,rig(7),bis=.002,passo=.014,arr=.004)
    def anel(T,u,h,w,mat,os,n=36,e=.005,esp=True):
        P,N=[],[]
        for f in np.linspace(0,2*np.pi,n,endpoint=False):
            p,q=sup(T,u,f,h);P.append(p);N.append(q)
        fita(P,N,w,e,mat,rig(os),esp=esp,fecha=True);return P,N
    for u in(.34,.80):
        P,N=anel(ant,u,.0095,.0085,5,7);caixa(P[4]+N[4]*.006,np.cross(nz(P[5]-P[3]),N[4]),nz(P[5]-P[3]),N[4],(.0105,.009,.003),4,rig(7),bis=.0015)
    # coxa direita: três cintas e o estojo; joelheiras e caneleiras
    n0=len(VP)
    for u in(.30,.44,.56):
        P,N=anel(cox,u,.009,.0125,5 if u!=.44 else 1,13,44);
        for k in(5,16):caixa(P[k]+N[k]*.006,nz(P[k+1]-P[k-1]),np.cross(nz(P[k+1]-P[k-1]),N[k]),N[k],(.009,.0145,.0035),4,rig(13),bis=.0015)
    p,n=sup(cox,.42,rd(8),.012);e=nz(J[14]-J[13]);caixa(p+n*.018,np.cross(e,n),e,n,(.030,.068,.018),0,rig(13),bis=.006,af=(.9,.95));caixa(p+n*.030-e*.045,np.cross(e,n),e,n,(.031,.020,.009),5,rig(13),bis=.003)
    placa(can,[(-.05,52),(-.05,128),(.06,140),(.17,116),(.22,90),(.17,64),(.06,40)],.013,0,[(14,.8),(13,.2)],bis=.004,passo=.014,arr=.012)
    placa(can,[(.30,48),(.27,90),(.30,132),(.72,122),(.78,90),(.72,58)],.010,1,rig(14),bis=.003,passo=.015,arr=.008)
    # dorso da luva
    for t,l in((.062,-.026),(.066,-.004),(.064,.018)):caixa(esfera_mao(t,l,.022),L_,A_,N_,(.0085,.014,.0045),0,rig(8),bis=.0025)
    caixa(esfera_mao(.030,-.002,.0215),L_,A_,N_,(.026,.018,.005),1,rig(8),bis=.003)
# materiais da armadura: 0 grafite, 1 vermelho, 2 aço claro, 3 luz (visor, peito), 4 bocal quente, 5 borracha, 6 âmbar, 7 vidro escuro
def tita():
    def testa(u,f):# capacete com quinas: rosto em cunha, topo alto e nuca cheia
        a=math.degrees(u);x=abs(math.degrees(f));return .006*math.exp(-((a+38)/22)**2)*(1-x/70 if x<70 else 0)+.010*math.exp(-((a-95)/40)**2)+.004*math.exp(-((x-55)/16)**2)
    cab=Cab((4,3.4),testa);cb=[(4,1)];U=np.radians(np.linspace(-79,228,60));F=np.radians(np.linspace(-84,84,32));casca(cab,U,F,.010,0,cb)
    # máscara: queixo, faces, testa em cunha e visor em V baixo
    placa(cab,[(-58,-17),(-62,0),(-58,17),(-30,22),(-13,9),(-15,0),(-13,-9),(-30,-22)],.021,0,cb,esp=False,bis=.003,passo=.011,lomba=lambda x,y:.007*max(0,1-abs(y-.5)*2.6))
    placa(cab,[(-54,20),(-26,25),(-9,14),(-4,50),(-16,66),(-44,56)],.019,1,cb,bis=.003,passo=.011)
    placa(cab,[(-7,2),(-3,48),(6,50),(8,34),(1,2)],.0125,3,cb,bis=.001,passo=.007)
    placa(cab,[(-9,-1.6),(-9,1.6),(2,1.6),(2,-1.6)],.0165,0,cb,esp=False,bis=.002,passo=.007)
    placa(cab,[(4,1.5),(12,36),(12,54),(40,50),(70,28),(74,1.5)],.0185,0,cb,bis=.003,passo=.013,lomba=lambda x,y:.004*(1-y))
    placa(cab,[(6,-9),(3.5,0),(6,9),(30,13),(80,11),(128,9),(138,0),(128,-9),(80,-11),(30,-13)],.027,1,cb,esp=False,bis=.003,passo=.013,lomba=lambda x,y:.010*max(0,1-abs(y-.5)*3.2)*min(1,x*3))
    placa(cab,[(78,14),(74,30),(48,53),(70,64),(130,58),(160,40),(168,10),(134,12)],.0165,0,cb,bis=.003,passo=.014)
    placa(cab,[(172,-24),(166,0),(172,24),(204,34),(216,0),(204,-34)],.0165,1,cb,esp=False,bis=.003,passo=.014)
    p,n=sup(cab,rd(12),rd(80),.004);c=np.array([p[0]-.002,1.612,.028]);n=nz(np.array([1,.05,-.1]))
    torno([(.036,-.016),(.036,.008),(.032,.012),(.026,.012),(.024,.008),(.013,.008),(.012,.0105),(0,.011)],c,n,2,cb,n=8);caixa(c+n*.006+np.array([0,.040,-.022]),[0,.25,1],[0,1,-.35],n,(.010,.040,.005),1,cb,bis=.003,af=(.5,.8))
    # pescoço em anéis
    for k in range(5):
        y=1.468+k*.0125;torno([(.066-.0012*k,-.0055),(.0695-.0012*k,-.002),(.0695-.0012*k,.002),(.066-.0012*k,.0055)],[0,y,.022+k*.0022],[0,1,.12],5,[(2,.6-k*.12),(3,.4+k*.12)],esp=False,n=30)
    placa(tor,[(1.448,150),(1.452,180),(1.448,210),(1.40,215),(1.385,180),(1.40,145)],.030,1,ptor,esp=False,bis=.004,graus=False)
    # peito: duas asas vermelhas, lâminas de aço e a luz em V no meio
    pei=lambda x,y:.016*math.sin(math.pi*min(1,max(0,x)))**.8
    placa(tor,[(1.440,9),(1.452,34),(1.425,60),(1.352,74),(1.286,62),(1.232,33),(1.196,7),(1.300,13),(1.372,17)],.026,1,ptor,bis=.005,passo=.015,graus=False,lomba=pei)
    placa(tor,[(1.418,28),(1.408,50),(1.352,60),(1.322,46),(1.352,26)],.040,1,ptor,bis=.004,passo=.014,graus=False,lomba=pei)
    placa(tor,[(1.312,23),(1.300,46),(1.284,44),(1.262,30),(1.268,18)],.037,0,ptor,bis=.003,passo=.014,graus=False,lomba=pei)
    for k in range(3):placa(tor,[(1.300-.012*k,27),(1.296-.012*k,42),(1.291-.012*k,42),(1.295-.012*k,27)],.0465,5,ptor,bis=.001,passo=.01,graus=False,lomba=pei)
    placa(tor,[(1.438,-7),(1.438,7),(1.372,14.5),(1.302,11),(1.190,4.5),(1.176,0),(1.190,-4.5),(1.302,-11),(1.372,-14.5)],.030,0,ptor,esp=False,bis=.004,passo=.013,graus=False)
    placa(tor,[(1.386,10.5),(1.372,12),(1.262,1.6),(1.236,0),(1.268,0),(1.290,1.2)],.0355,3,ptor,bis=.001,passo=.007,graus=False)
    placa(tor,[(1.425,-3),(1.425,3),(1.395,5),(1.355,0),(1.395,-5)],.036,2,ptor,esp=False,bis=.002,passo=.01,graus=False)
    # flancos e abdômen em lâminas
    placa(tor,[(1.280,68),(1.330,82),(1.300,104),(1.180,100),(1.105,82),(1.150,52),(1.215,42)],.016,2,ptor,bis=.004,passo=.016,graus=False)
    placa(tor,[(1.120,48),(1.090,86),(1.020,92),(1.010,54),(1.060,40)],.014,0,ptor,bis=.004,passo=.016,graus=False)
    for k,(y1,y0) in enumerate(((1.180,1.128),(1.122,1.070),(1.064,1.012))):
        placa(tor,[(y1,1.2),(y1+.012,27-k*2),(y0+.016,36-k*2),(y0,1.2)],.017-.001*k,0 if k!=1 else 1,ptor,bis=.0035,passo=.014,graus=False,lomba=lambda x,y:.004*(1-y))
    # costas
    placa(tor,[(1.440,112),(1.440,146),(1.372,168),(1.200,176),(1.150,150),(1.230,118),(1.330,102)],.020,1,ptor,bis=.004,passo=.017,graus=False)
    for k in range(6):placa(tor,[(1.150-.030*k,166),(1.156-.030*k,180),(1.150-.030*k,194),(1.128-.030*k,192),(1.130-.030*k,180),(1.128-.030*k,168)],.016,2 if k%2 else 0,ptor,esp=False,bis=.003,graus=False)
    placa(tor,[(1.120,112),(1.135,158),(1.020,160),(1.010,112)],.013,0,ptor,bis=.004,passo=.017,graus=False)
    # quadril
    placa(tor,[(1.004,-22),(1.000,0),(1.004,22),(.950,18),(.885,6),(.872,0),(.885,-6),(.950,-18)],.023,1,rig(0),esp=False,bis=.004,passo=.014,graus=False,lomba=lambda x,y:.008*max(0,1-abs(y-.5)*2.6))
    placa(tor,[(1.002,26),(1.004,78),(.965,84),(.930,62),(.945,30)],.018,0,rig(0),bis=.004,passo=.015,graus=False);placa(tor,[(1.004,84),(1.004,140),(.950,140),(.940,90)],.018,2,rig(0),bis=.004,passo=.016,graus=False);placa(tor,[(1.004,146),(1.004,180),(1.004,214),(.930,205),(.905,180),(.930,155)],.020,1,rig(0),esp=False,bis=.004,passo=.016,graus=False)
    # ombreiras em três lâminas
    om=Esf((.192,1.400,.012),(.086,.080,.092),-12);pe=[(6,.55),(5,.25),(2,.2)]
    placa(om,[(-6,-92),(-12,0),(-6,92),(34,104),(70,70),(76,0),(70,-70),(34,-104)],.010,1,pe,bis=.005,passo=.017,lomba=lambda x,y:.010*x);placa(om,[(16,-34),(14,34),(44,40),(58,0),(44,-40)],.026,0,pe,bis=.004,passo=.015);placa(om,[(-12,-86),(-18,0),(-12,86),(-30,70),(-38,0),(-30,-70)],.007,0,[(6,.75),(5,.25)],bis=.004,passo=.016);placa(om,[(-36,-62),(-43,0),(-36,62),(-56,46),(-62,0),(-56,-46)],.002,1,[(6,.9),(5,.1)],bis=.004,passo=.016)
    q=om.P(rd(2),rd(52),.012);n=nz(q-om.c);torno([(.013,0),(.013,.005),(.010,.0065),(.009,.0035),(0,.0035)],q,n,6,pe,n=16)
    # braço, cotovelo, antebraço com escudo e punho
    placa(bra,[(.50,-70),(.46,0),(.50,70),(.86,60),(.93,0),(.86,-60)],.016,0,rig(6),bis=.004,passo=.015);placa(bra,[(.55,95),(.55,250),(.88,245),(.88,100)],.010,5,rig(6),bis=.003,passo=.016)
    p,n=sup(ant,.0,rd(-20),0);n=nz(n);torno([(.036,-.03),(.036,.014),(.031,.020),(.022,.020),(.020,.016),(0,.017)],J[7]+n*.022,n,2,[(7,.6),(6,.4)],n=10)
    placa(ant,[(.10,-95),(.06,0),(.10,95),(.84,88),(.90,0),(.84,-88)],.016,0,rig(7),bis=.004,passo=.016);placa(ant,[(.12,100),(.12,258),(.84,264),(.84,96)],.013,5,rig(7),bis=.003,passo=.017)
    placa(ant,[(-.02,-26),(-.10,0),(-.02,30),(.30,52),(.78,46),(.94,8),(.94,-8),(.78,-42),(.30,-48)],.034,1,rig(7),bis=.006,passo=.016,lomba=lambda x,y:.010*(1-x)+.006*max(0,1-abs(y-.5)*3));placa(ant,[(.24,-10),(.24,14),(.66,12),(.66,-8)],.050,0,rig(7),bis=.003,passo=.015);placa(ant,[(.30,-1),(.30,4),(.60,4),(.60,-1)],.0525,6,rig(7),bis=.0008,passo=.01)
    torno([(.046,-.010),(.050,-.006),(.050,.006),(.046,.010)],J[8]-A_*.004,A_,2,[(8,.5),(7,.5)],n=18)
    caixa(esfera_mao(.044,-.002,.024),L_,A_,N_,(.036,.034,.008),1,rig(8),bis=.005,af=(.86,.9))
    for l in(-.030,-.011,.008,.027):caixa(esfera_mao(.088,l,.020),L_,A_,N_,(.0080,.013,.0065),0,rig(8),bis=.0025)
    torno([(.021,-.008),(.021,.004),(.017,.006),(.015,.002)],esfera_mao(.050,-.002,-.018),-N_,2,rig(8),n=16);torno([(.015,.002),(0,.002)],esfera_mao(.050,-.002,-.018),-N_,3,rig(8),n=16)
    # coxas, joelhos, canelas
    placa(cox,[(.16,10),(.10,60),(.22,118),(.60,128),(.84,104),(.84,62),(.62,4)],.022,1,rig(13),bis=.005,passo=.018,lomba=lambda x,y:.008*math.sin(math.pi*min(1,max(0,y))));placa(cox,[(.30,58),(.28,96),(.60,100),(.68,78),(.58,54)],.036,0,rig(13),bis=.004,passo=.017);placa(cox,[(.12,-58),(.10,0),(.58,-4),(.80,-40),(.70,-72),(.30,-78)],.020,0,rig(13),bis=.005,passo=.018);placa(cox,[(.20,-86),(.72,-80),(.78,-130),(.34,-140)],.014,2,rig(13),bis=.004,passo=.018)
    placa(can,[(-.10,58),(-.13,90),(-.10,122),(.04,142),(.13,112),(.17,90),(.13,68),(.04,38)],.034,1,[(14,.75),(13,.25)],bis=.005,passo=.014,lomba=lambda x,y:.012*max(0,1-abs(y-.5)*2.2));torno([(.034,-.02),(.034,.010),(.029,.015),(.018,.015),(.016,.011),(0,.011)],sup(can,.0,rd(0),0)[0],[1,0,0],2,[(14,.5),(13,.5)],n=10)
    placa(can,[(.16,36),(.21,90),(.16,144),(.50,156),(.86,128),(.90,90),(.86,52),(.50,24)],.024,1,rig(14),bis=.005,passo=.018,lomba=lambda x,y:.012*max(0,1-abs(y-.5)*2.4));placa(can,[(.30,74),(.28,90),(.30,106),(.66,100),(.72,90),(.66,80)],.044,0,rig(14),bis=.003,passo=.015)
    placa(can,[(.12,-20),(.12,-160),(.52,-166),(.84,-140),(.84,-40),(.52,-14)],.018,0,rig(14),bis=.005,passo=.018)
    for f in(-52,-128):
        p,n=sup(can,.34,rd(f),.016);torno([(.021,-.052),(.027,-.040),(.027,.030),(.023,.044),(.0,.046)],p+n*.006,[0,1,0],2,rig(14),n=14);torno([(.021,-.052),(.017,-.052),(.012,-.030),(0,-.030)],p+n*.006,[0,1,0],4,rig(14),n=14)
    # botas: cano, peito do pé, bico e sola
    torno([(.060,-.012),(.066,-.004),(.066,.010),(.058,.018)],J[15]+[0,.035,-.006],[0,1,0],2,[(15,.6),(14,.4)],n=18);an=J[16]-J[15];x=nz(np.cross([0,1,0],an));z=nz(np.array([an[0],0,an[2]]));c=J[15]*[1,0,1]
    caixa(c+z*.062+[0,.012,0],x,z,[0,1,0],(.057,.148,.0125),5,rig(15),bis=.005);caixa(c+z*.050+[0,.056,0],x,z,[0,1,0],(.056,.080,.036),0,rig(15),bis=.012,af=(.74,.72));caixa(c+z*.160+[0,.040,0],x,z,[0,1,0],(.055,.054,.022),1,[(15,.35),(16,.65)],bis=.010,af=(.80,.74));caixa(c-z*.056+[0,.050,0],x,z,[0,1,0],(.047,.030,.034),1,rig(15),bis=.008,af=(.86,.7));caixa(c+z*.088+[0,.088,0],x,z,nz(np.array([0,1,.45])),(.030,.040,.008),1,rig(15),bis=.004,af=(.7,.9))
    torno([(.020,0),(.020,.006),(.016,.006),(.012,-.004),(0,-.004)],c-z*.02+[0,-.001,0],[0,-1,0],4,rig(15),n=16)
    # mochila de voo: casco, dois tubos de mísseis e dois propulsores
    z0=tor.P(1.30,math.pi,0)[2]-.018;caixa([0,1.315,z0-.036],[1,0,0],[0,1,0],[0,0,-1],(.098,.112,.040),0,rig(2),esp=False,bis=.016,af=(.72,.80));caixa([0,1.330,z0-.080],[1,0,0],[0,1,0],[0,0,-1],(.046,.070,.012),1,rig(2),esp=False,bis=.006,af=(.7,.8));caixa([0,1.330,z0-.0925],[1,0,0],[0,1,0],[0,0,-1],(.004,.044,.002),3,rig(2),esp=False,bis=.001)
    e=nz(np.array([.30,1.,-.18]));g=np.array([.112,1.330,z0-.044]);x=nz(np.cross(e,[0,0,1]));k=np.cross(x,e);caixa(g+e*.040,x,e,-k,(.040,.108,.036),1,rig(2),bis=.012,af=(.80,.88))
    for a in(-.018,.018):torno([(.0145,.0),(.0145,.010),(.0115,.012),(.0105,-.004),(0,-.004)],g+e*.146+x*a-k*0,e,2,rig(2),n=14);torno([(.0095,-.003),(.0060,.006),(0,.012)],g+e*.146+x*a,e,6,rig(2),n=12)
    torno([(.026,-.02),(.034,.0),(.040,.044),(.034,.046),(.024,.018),(0,.018)],g-e*.066,-e,2,rig(2),n=20);torno([(.030,.030),(.022,.014),(0,.014)],g-e*.066,-e,4,rig(2),n=20)
    placa_asa=[np.array(v,float) for v in((.148,1.42,z0-.05),(.232,1.50,z0-.105),(.250,1.47,z0-.112),(.168,1.30,z0-.062))]
    m=np.mean(placa_asa,0);n=nz(np.cross(placa_asa[1]-placa_asa[0],placa_asa[3]-placa_asa[0]))
    for s,mt in((1,1),(-1,0)):
        t=[q+n*.004*s for q in placa_asa];junta(t,[n*s]*4,[[0,1,2],[0,2,3]],mt,rig(2),.1,.4,True)
    for i in range(4):
        a,b_=placa_asa[i],placa_asa[(i+1)%4];nn=nz(np.cross(b_-a,n));nn=nn*np.sign(nn@(a-m));junta([a+n*.004,b_+n*.004,a-n*.004,b_-n*.004],[nn]*4,[[0,1,2],[1,3,2]],2,rig(2),0,.4,True)
# robô de treino: um olho, casco facetado e três asas. Material igual ao da armadura; tudo no osso 0
def robo():
    q=rig(0);torno([(0,-.30),(.20,-.27),(.40,-.12),(.44,.02),(.38,.12),(.30,.16)],[0,0,0],[0,1,0],0,q,esp=False,n=10);torno([(.30,.16),(.28,.23),(.14,.30),(0,.31)],[0,0,0],[0,1,0],2,q,esp=False,n=10)
    torno([(.20,.32),(.20,.42),(.17,.45),(.145,.43)],[0,0,0],[0,-.05,1],2,q,esp=False,n=20);torno([(r,.41+z) for r,z in domo(.145,.05,5)],[0,0,0],[0,-.05,1],6,q,esp=False,n=20)
    for a in(90,210,330):
        c,s=math.cos(rd(a+90)),math.sin(rd(a+90));d=np.array([c,0,s]);x=np.array([-s,0,c]);caixa(d*.56,x,d,[0,1,0],(.06,.20,.035),0,q,esp=False,bis=.02,af=(.7,1));torno([(.17,-.05),(.20,-.03),(.20,.05),(.17,.06),(.16,.0),(.05,.0),(.04,.05),(0,.05)],d*.86,[0,1,0],1,q,esp=False,n=18)
    caixa([0,-.36,.05],[1,0,0],[0,0,1],[0,-1,0],(.05,.16,.05),5,q,esp=False,bis=.012);torno([(.03,0),(.03,.16),(.018,.17),(.018,.1)],[0,-.37,.20],[0,0,1],2,q,esp=False,n=12)
if __name__=='__main__':
    q=sys.argv[1:] or['rubro','tita']
    if 'rubro' in q:rubro();grava('rubro')
    for n,f in(('tita',tita),('robo',robo)):
        if n in q or(n=='robo' and 'tita' in q):
            for l in(VP,VN,VS,VW,VA,IX):l.clear()
            f();grava(n)
