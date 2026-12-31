# roupa e cabelo dos samurais do Véu. Desenho próprio, sobre o quimono e a calça da base CC0.
import numpy as np,cv2,copy
def corta(P,ok):
    """fica só com os triângulos em que todos os pontos passam"""
    T=P.T[ok[P.T].all(1)];i,inv=np.unique(T,return_inverse=True);P.T=inv.reshape(-1,3).astype(np.uint32)
    for k in('p','n','uv','W','ao','vi','ui'):
        if hasattr(P,k):setattr(P,k,getattr(P,k)[i])
    P.m=[d[i] for d in P.m];return P
def trama(h,w,p=5):
    y,x=np.mgrid[0:h,0:w];a=np.abs(((x+y*(1 if p else 1))%p)/p-.5)*2;b=np.abs(((x-y)%p)/p-.5)*2;return np.where((y//p)%2==0,a,b)
def quimono(o,P,F,pv,uv,im,yq):
    li=yq-2.35;ok=pv[:,1]>li-.42;F=[q for q in F if all(ok[list(map(int,q[0]))])];corta(P,ok[P.vi]);e=pv[P.vi][:,1]<li;P.p[e,1]+=(li-pv[P.vi][e,1]);y=pv[P.vi][:,1];a=np.clip((yq+.55-y)/1.2,0,1);d=P.p*[1,0,1]-[0,0,.15];d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);P.p+=d*(a*.62)[:,None]
    g=im.astype(float).mean(2);faixa=cv2.GaussianBlur(((im[...,1].astype(float)>165)).astype('f4'),(0,0),1.2)[...,None];a,b=[np.array(c[::-1],float) for c in o['ki']];r=np.random.default_rng(2);n=cv2.GaussianBlur(r.random((1024,1024)).astype('f4'),(0,0),9);n=(n-n.mean())/n.std()
    t=trama(1024,1024,6)[...,None];risc=(np.abs((np.mgrid[0:1024,0:1024][1]%14)/14-.5)*2)[...,None];cor=a*(.62+.55*t)*(1+.10*n[...,None])*(1-faixa)+b*(.45+.45*t+.30*risc)*(1+.07*n[...,None])*faixa
    o={k:v for k,v in o.items() if k not in('c1','c2','c3','pad')};return P,F,np.clip(cor,0,255).astype('uint8'),o
def calca(add,c,T,N,yq,le,ilhas,pack,Peca,lbs):
    P,F,pv=add(c['file'],'roupa');il=ilhas(F);y=pv[:,1];ok=np.zeros(len(pv),bool)
    for u in np.unique(il):
        k=np.nonzero(il==u)[0];ys=np.concatenate([y[F[i][0]] for i in k])
        if ys.min()<yq-1.6 and ys.mean()<yq+.2:
            for i in k:ok[list(map(int,F[i][0]))]=True
    corta(P,ok[P.vi]);y=P.p[:,1];b=y.min();a=yq+.3;t=np.clip((a-y)/(a-b),0,1);s=np.interp(t,[0,.12,.45,.66,.74,1],[.25,.75,1.35,1.15,.22,.10]);ang=np.arctan2(P.p[:,2],P.p[:,0]);w=s*(1+.22*np.sin(ang*0+P.p[:,2]*5.2+P.p[:,0]*3.1)*(t>.1)*(t<.7));P.p+=P.n*np.array([1,.15,1])*w[:,None]*.62;P.p[:,1]-=np.interp(t,[0,.5,.70,.78,1],[0,.15,.42,.05,0])
    v,nn=P.p,np.zeros_like(P.p)# normais novas
    q=np.cross(v[P.T[:,1]]-v[P.T[:,0]],v[P.T[:,2]]-v[P.T[:,0]]);_,iv=np.unique(np.round(v,4),axis=0,return_inverse=True);iv=iv.ravel();A=np.zeros((iv.max()+1,3))
    for k in range(3):np.add.at(A,iv[P.T[:,k]],q)
    nn=A[iv];P.n=nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    w_=512;tr=trama(256,w_,4);r=cv2.GaussianBlur(np.random.default_rng(4).random((256,w_)).astype('f4'),(0,0),7);r=(r-r.mean())/r.std();T[1024:,256:768]=np.clip(np.array([30,27,26.])*(.60+.55*tr+.10*r)[...,None],0,255)
    P.uv=np.c_[.25+.5*np.clip(P.uv[:,0],.004,.996),.8+(1-np.clip(P.uv[:,1],.004,.996))*.2];return P
def raspado(x,y,z):# faixa raspada da testa ao alto da cabeça
    return np.clip((.70-.12*np.clip(y-1,0,1)+.10*np.clip(.9-y,0,1)-x)/.10,0,1)*np.clip((z+2.15)/.12,0,1)
def cabelo(o,C,FI,TF,cc,oy,oz,dz,Peca):
    # textura: fios longos e brilhantes, no espaço que as mechas do jogo leem
    r=np.random.default_rng(8);g=np.full((768,768),.35,'f4')
    for _ in range(5200):
        x,y=r.random()*768,r.random()*900-60;l=60+r.random()*190;cv2.line(g,(int(x),int(y)),(int(x+(r.random()-.5)*12),int(y+l)),float(.15+r.random()*.85),1,cv2.LINE_AA)
    cor=np.array(cc[::-1],float);TF[:768,:768,:3]=np.clip(cor*(.35+1.5*g[...,None]),0,255);TF[:768,:768,3]=255
    p=C.p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;z=(p[:,2]-oz)/dz;Lh=np.interp(z,[-3.2,-2.1,-1.75,-1.3,-.75,-.25,.2],[-1.0,-.9,-.35,.10,.45,1.0,1.12]);k=np.clip((y-Lh+.02)/.16,0,1)*(1-((x>1.17)&(z<-1.0)&(z>-2.0)&(y<.42)&(y>-.9)))
    if o.get('raspa'):k=k*(1-raspado(x,y,z))
    f=np.nonzero(k[C.T].min(1)>.03)[0];i,inv=np.unique(C.T[f],return_inverse=True);n=5
    for c in range(n):
        q=object.__new__(Peca);q.mat='fios';h=(c+.7)/n*.17;q.p=C.p[i]+C.n[i]*(h*np.clip(k[i]*1.5,0,1)*dz/1.)[:,None]*1.;q.n=C.n[i];q.W=C.W[i];q.m=[d[i]*0 for d in C.m];q.ao=np.full(len(i),.45+.55*c/(n-1));q.T=inv.reshape(-1,3).astype('uint32')
        # o fio corre da testa para a nuca, subindo até o coque
        X=p[i,0]/dz;Y=y[i];Z=z[i];al=np.arctan2(X,(Y-.2))/3.1416;q.uv=np.c_[np.clip(.375+al*.37,.004,.746),np.clip(.36-Z*.17,.004,.746)];FI.append(q)
    # coque: sai do alto da nuca, sobe amarrado e dobra para a frente
    topo=lambda zz:(p[np.abs(z-zz)<.22][:,1].max() if (np.abs(z-zz)<.22).any() else p[:,1].max());yt=[(topo(a)-oy)/dz for a in(-2.35,-1.9,-1.35,-.75)]
    L=np.array([[0,yt[0]-.02,-2.45],[0,yt[0]+.26,-2.36],[0,yt[1]+.42,-2.08],[0,yt[1]+.46,-1.72],[0,yt[2]+.36,-1.30],[0,yt[2]+.27,-.95],[0,yt[3]+.22,-.62]] if o.get('raspa') else [[0,yt[0]-.05,-2.3],[0,yt[0]+.22,-2.34],[0,yt[0]+.50,-2.42],[0,yt[0]+.72,-2.62],[0,yt[0]+.66,-2.95],[0,yt[0]+.36,-3.16],[0,yt[0]+.0,-3.24]])
    R=[.44,.20,.33,.37,.38,.33,.20] if o.get('raspa') else [.44,.21,.31,.36,.36,.28,.10]
    u=np.linspace(0,1,26);e=np.linspace(0,1,len(L));from_=lambda a:np.interp(u,e,a);Q=np.stack([from_(L[:,j]) for j in range(3)],1)
    for _ in range(2):Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    Rr=from_(R);t=np.gradient(Q,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);b=np.array([1.,0,0]);an=np.linspace(0,2*np.pi,25);cab=C.W[np.argmax(p[:,1])]
    for c,es in enumerate((.86,1.)):
        G=np.array([[Q[j]+(b*np.sin(a)*1.12+np.cross(t[j],b)*np.cos(a)*.86)*Rr[j]*es*(1+.05*np.sin(a*9+j*.4)) for a in an] for j in range(len(u))]);cen=Q[:,None];nn=G-cen;nn=nn/np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-9);m,d=G.shape[:2];I=np.array([a*d+v for a in range(m-1) for v in range(d-1)]);q=object.__new__(Peca);q.mat='fios';q.p=G.reshape(-1,3)*dz+[0,oy,oz];q.n=nn.reshape(-1,3);q.T=np.concatenate([np.stack([I,I+1,I+d],1),np.stack([I+1,I+d+1,I+d],1)]).astype('uint32');nv=np.cross(q.p[q.T[:,1]]-q.p[q.T[:,0]],q.p[q.T[:,2]]-q.p[q.T[:,0]])
        if (nv*q.n[q.T[:,0]]).sum()<0:q.T=q.T[:,::-1]
        q.W=np.tile(cab,(len(q.p),1));q.m=[np.zeros_like(q.p) for _ in C.m];q.ao=np.full(len(q.p),.55+.45*c);UU,VV=np.meshgrid(np.linspace(.02,.70,d),np.linspace(.04,.70,m));q.uv=np.c_[UU.ravel(),VV.ravel()];FI.append(q)
def curto(o,C,FI,TF,cc,oy,oz,dz,Peca):
    """cabelo curto e espetado, com pontas caindo na testa: as mechas do jogo nascem destas camadas, do alto da cabeça para fora"""
    r=np.random.default_rng(12);g=np.full((768,768),.35,'f4')
    for _ in range(5200):
        x,y=r.random()*768,r.random()*900-60;l=40+r.random()*120;cv2.line(g,(int(x),int(y)),(int(x+(r.random()-.5)*26),int(y+l)),float(.15+r.random()*.85),1,cv2.LINE_AA)
    TF[:768,:768,:3]=np.clip(np.array(cc[::-1],float)*(.4+1.4*g[...,None]),0,255);TF[:768,:768,3]=255
    p=C.p;X=p[:,0]/dz;x=np.abs(X);y=(p[:,1]-oy)/dz;z=(p[:,2]-oz)/dz;Lh=np.interp(z,[-3.2,-2.1,-1.75,-1.3,-.75,-.25,.2],[-1.0,-.8,-.30,.05,.42,.92,1.02])+.09*np.sin(X*11)*(z>-.6)+.05*np.sin(X*23+1)*(z>-.6)
    k=np.clip((y-Lh+.04)/.14,0,1)*(1-((x>1.17)&(z<-1.0)&(z>-2.0)&(y<.42)&(y>-.9)));f=np.nonzero(k[C.T].min(1)>.03)[0];i,inv=np.unique(C.T[f],return_inverse=True);n=5;alto=np.clip((y[i]-.4)/1.2,0,1)
    for c in range(n):
        q=object.__new__(Peca);q.mat='fios';h=(c+.7)/n*(.10+.20*alto);q.p=C.p[i]+(C.n[i]+[0,0,.35]*alto[:,None])*(h*np.clip(k[i]*1.5,0,1)*dz)[:,None];q.n=C.n[i];q.W=C.W[i];q.m=[d[i]*0 for d in C.m];q.ao=np.full(len(i),.42+.58*c/(n-1));q.T=inv.reshape(-1,3).astype('uint32')
        a=X[i];b=z[i]+1.9;e=y[i]-1.9;R=np.sqrt(a*a+b*b+e*e);az=np.arctan2(a,b+1e-4)/np.pi;q.uv=np.c_[np.clip(.375+az*.37,.004,.746),np.clip(.03+R*.20,.004,.746)];FI.append(q)
# ---- barba e bigode fio por fio: cada pelo é uma lâmina fina que nasce na pele, cai e afina; a raiz é pintada na pele
def pelos(zona,C,AT,FI,TF,cc,oy,oz,dz,Peca,n=1000,comp=.17,larg=.0115,lado=0.,semente=3,junta_=0.,solta=.34,raiz=.62):
    from relevo_pele import posicoes
    r=np.random.default_rng(semente);O=np.nan_to_num(posicoes(C,*AT.shape[:2]),nan=9.);ok=np.abs(O[...,1]-oy)<4*dz;M=np.zeros(AT.shape[:2],'f4');M[ok]=zona(O[ok]);M=cv2.GaussianBlur(M,(0,0),2.2)
    g=cv2.GaussianBlur(r.random(AT.shape[:2]).astype('f4'),(0,0),.8);g=(g-g.min())/(g.max()-g.min());k=(M*raiz*(.55+.75*g)).clip(0,.85)[...,None];AT[...]=np.clip(AT*(1-k)+(np.array(cc[::-1],float)*.8+AT*.12)*k,0,255)
    co=np.random.default_rng(2).random((1,256,1))*.9+.45;v=np.linspace(.75,1.55,256)[:,None,None];TF[512:768,768:,:3]=np.clip((np.array(cc[::-1],float)+[7,8,10])*co*v,0,255);TF[512:768,768:,3]=255
    t=C.T;a,b,c=C.p[t[:,0]],C.p[t[:,1]],C.p[t[:,2]];zt=zona((a+b+c)/3)+zona(a)+zona(b)+zona(c);ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)*(zt>.02);
    if ar.sum()<=0:return
    f=r.choice(len(t),n*6,p=ar/ar.sum());u=r.random((n*6,2));m=u.sum(1)>1;u[m]=1-u[m];w=np.c_[1-u.sum(1),u];P=(w[:,:,None]*np.stack([a[f],b[f],c[f]],1)).sum(1);z=zona(P);s=np.nonzero(z>r.random(n*6)*.85+.06)[0][:n];f,w,P,z=f[s],w[s],P[s],z[s];n=len(s);I=t[f];N=(w[:,:,None]*C.n[I]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True);W=C.W[I[np.arange(n),w.argmax(1)]];D=[(w[:,:,None]*d[I]).sum(1) for d in C.m]
    X=P[:,0]/dz;ru=np.sin(X*31+P[:,1]/dz*19)*.16+np.sin(X*67+2)*.10;d=np.c_[np.clip(X*lado*3,-1.5,1.5)-junta_*X+ru+(r.random(n)-.5)*.34,-np.ones(n),np.zeros(n)];d-=N*(d*N).sum(1)[:,None];d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);L=comp*dz*(.55+.45*z)*(.72+.56*r.random(n));wd=larg*dz*(.75+.5*r.random(n));sd=np.cross(N,d);sd+=N*(r.random(n)-.5)[:,None]*1.2;sd/=np.linalg.norm(sd,axis=1,keepdims=True)
    V,UV,TT=[],[],[];uu=.755+.24*r.random(n)
    for j,(e,h) in enumerate(((0,1.),(.38,.92),(.74,.58),(1,0))):
        q=P-N*.0004+(d*e+N*(solta*e-.30*e*e*solta/.34)+np.array([0,-.12,0])*e*e)*L[:,None]
        for l in((1,-1) if j<3 else (0,)):V.append(q+sd*(wd*h*l*.5)[:,None]);UV.append(np.c_[uu,np.full(n,.506+.24*e)])
    k=np.arange(n);tr=lambda *i:np.stack([k+n*x for x in i],1);q=object.__new__(Peca);q.mat='fios';q.p=np.concatenate(V);q.T=np.concatenate([tr(0,1,2),tr(1,3,2),tr(2,3,4),tr(3,5,4),tr(4,5,6)]).astype('uint32');q.uv=np.concatenate(UV);q.n=np.tile(N,(7,1));q.W=np.tile(W,(7,1));q.m=[np.tile(x,(7,1)) for x in D];q.ao=np.repeat([.42,.42,.70,.70,.92,.92,1.],n);FI.append(q)
S_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def zbigode(x,y,z,my):# faixa fina que acompanha o lábio, falha no meio e afina nas pontas
    e=y-my-.27+.30*x*x+1.3*np.clip(x-.42,0,1);return np.exp(-(e/(.082-.05*np.clip(x-.2,0,.4)))**2)*S_(.60,.44,x)*(.35+.65*S_(.0,.07,x))*(z>-.1)
def zqueixo(x,y,z,my,tipo=1):
    a=S_(1.12,.55,np.hypot(x/.27,(y-my+.56)/.26))*S_(my-.21,my-.30,y);b=S_(1.1,.5,np.hypot(x/.055,(y-my+.27)/.07));c=np.exp(-((x-.56+.30*np.clip(my-.1-y,0,1))/.055)**2)*S_(my+.14,my+.02,y)*S_(my-.66,my-.5,y)*(tipo==2)*.8;return np.maximum(np.maximum(a,b*.7),c)*(z>-.35)
# ---- sobrancelha fio por fio, nascendo onde o desenho da base diz; o desenho fica só como sombra na pele
def sobrancelha(S,TF,FI,cc,oy,dz,Peca,fem=0):
    r=np.random.default_rng(6);AL=TF[:256,768:,3].astype(float).copy();al=AL/255
    t=S.T;a,b,c=S.p[t[:,0]],S.p[t[:,1]],S.p[t[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1);m=5200;f=r.choice(len(t),m,p=ar/ar.sum());u=r.random((m,2));k=u.sum(1)>1;u[k]=1-u[k];w=np.c_[1-u.sum(1),u];uv=(w[:,:,None]*S.uv[t[f]]).sum(1);x=np.clip(((uv[:,0]-.75)*1024).astype(int),0,255);y=np.clip((uv[:,1]*1024).astype(int),0,255);v=al[y,x];s=np.nonzero(v>.30+.5*r.random(m))[0][:(420 if fem else 560)];n=len(s)
    if n<40:return
    f,w=f[s],w[s];I=t[f];P=(w[:,:,None]*S.p[I]).sum(1);N=(w[:,:,None]*S.n[I]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True);W=S.W[I[np.arange(n),w.argmax(1)]];D=[(w[:,:,None]*d[I]).sum(1) for d in S.m]
    X=np.abs(P[:,0]);sg=np.sign(P[:,0]);q0,q1=np.quantile(X,[.02,.98]);e=np.clip((X-q0)/(q1-q0),0,1);yy=np.zeros(n)
    for k in range(8):
        g=(e>=k/8)&(e<=(k+1)/8)
        if g.sum()>3:o=P[g,1];yy[g]=(o-o.mean())/max(o.std(),1e-6)
    d=np.c_[sg*np.interp(e,[0,.25,.6,1],[.35,.9,1,1]),np.interp(e,[0,.25,.6,1],[1.,.55,.10,-.28])-.34*np.clip(yy,-1.4,1.4)*(e>.18)+(r.random(n)-.5)*.30,np.zeros(n)];d-=N*(d*N).sum(1)[:,None];d/=np.linalg.norm(d,axis=1,keepdims=True)
    L=dz*(.085 if fem else .105)*(.7+.6*r.random(n))*np.interp(e,[0,.3,1],[.8,1,.85]);wd=dz*(.0062 if fem else .0080)*(.75+.5*r.random(n));sd=np.cross(N,d)+N*(r.random(n)-.5)[:,None]*.8;sd/=np.linalg.norm(sd,axis=1,keepdims=True)
    if TF[512:768,768:,3].max()==0:
        co=np.random.default_rng(2).random((1,256,1))*.9+.45;z=np.linspace(.75,1.55,256)[:,None,None];TF[512:768,768:,:3]=np.clip((np.array(cc[::-1],float)+[7,8,10])*co*z,0,255);TF[512:768,768:,3]=255
    TF[:256,768:,3]=np.clip(cv2.GaussianBlur(AL.astype('f4'),(0,0),5)*.42,0,255).astype('uint8')
    V,UV=[],[];uu=.755+.24*r.random(n)
    for j,(g,h) in enumerate(((0,1.),(.5,.85),(1,0))):
        q=P+N*.0002+(d*g+N*(.16*g-.12*g*g))*L[:,None]
        for l in((1,-1) if j<2 else (0,)):V.append(q+sd*(wd*h*l*.5)[:,None]);UV.append(np.c_[uu,np.full(n,.506+.16*g)])
    k=np.arange(n);tr=lambda *i:np.stack([k+n*x for x in i],1);q=object.__new__(Peca);q.mat='fios';q.p=np.concatenate(V);q.T=np.concatenate([tr(0,1,2),tr(1,3,2),tr(2,3,4)]).astype('uint32');q.uv=np.concatenate(UV);q.n=np.tile(N,(5,1));q.W=np.tile(W,(5,1));q.m=[np.tile(x,(5,1)) for x in D];q.ao=np.repeat([.7,.7,.9,.9,1.],n);FI.append(q)
