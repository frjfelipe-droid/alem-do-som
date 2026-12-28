# carro sedã: lataria por seções, cabine com vidros e colunas, rodas com aro. Cor por vértice (1,1,1 = pintura)
import math,numpy as np
VID=(.045,.06,.075);PR=(.03,.03,.032);PT=(1,1,1);AR=(.42,.43,.45);CR=(.55,.56,.58)
I=np.interp
def malha():
    V=[];N=[];C=[];F=[]
    def grade(P,cor,fora=None):
        P=np.array(P,float);a,b,_=P.shape;du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);n=np.cross(dv,du);n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-9)
        cen=P.mean((0,1))
        if ((n*np.array(fora)).sum() if fora else ((P-cen)*n).sum())<0:n=-n
        for i in range(a-1):
            for j in range(b-1):
                k=len(V);c=cor(i,j,(P[i,j]+P[i+1,j+1])/2)
                for q in((i,j),(i,j+1),(i+1,j+1),(i+1,j)):V.append(P[q]);N.append(n[q]);y=P[q][1];s=.45+.55*min(1,max(0,(y-.18)/.45));C.append([x*s for x in c] if max(c)<=1 else c)
                g=np.cross(V[k+1]-V[k],V[k+2]-V[k])@n[i,j]
                F.extend([(k,k+1,k+2),(k,k+2,k+3)] if g>0 else [(k,k+2,k+1),(k,k+3,k+2)])
    ro=[-.40,-.36,-.28,-.15,0,.15,.28,.36,.40];Z=np.array(sorted([-2.18,-2.14,-2.0,-1.9,-.6,-.1,.4,.85,1.86,2.0,2.12,2.17]+[1.35+a for a in ro]+[-1.38+a for a in ro]))
    top=lambda z:I(z,[-2.18,-2.1,-1.9,-1.5,-1.1,.9,1.2,1.7,2.0,2.17],[.70,.93,.98,1.0,.97,.93,.90,.82,.74,.58]);bot=lambda z:I(z,[-2.18,-1.95,1.95,2.17],[.30,.20,.20,.28]);larg=lambda z:I(z,[-2.18,-2.1,-1.8,-.8,.6,1.6,1.95,2.12,2.17],[.66,.78,.87,.90,.90,.87,.80,.70,.60])
    def secao(z):
        t,b,w=top(z),bot(z),larg(z);m=b+(t-b)*.62;P=[(w*.90,b),(w*.985,b+.05),(w*.997,b+.16),(w,b+.27),(w,b+.38),(w*.995,max(m,b+.45)),(w*.965,t-.06),(w*.90,t-.012),(w*.55,t+.018),(0,t+.028)];P=P+[(-x,y) for x,y in P[-2::-1]];P.append(P[0]);return[(x,y,z) for x,y in P]
    def cb(i,j,p):
        x,y,z=abs(p[0]),p[1],p[2]
        if y<.30:return PR
        if z>2.06 and .56<y<.72 and x>.36:return(3.,2.9,2.5)
        if z<-2.08 and .70<y<.92 and x>.34:return(1.5,.05,.04)
        if min(math.hypot(z-1.35,y-.33),math.hypot(z+1.38,y-.33))<.385 and x>.7:return PR
        return PT
    grade([secao(z) for z in Z],cb)
    # frente e traseira: grade regular, com farol, grade, placa e para-choque
    for z,s in((2.17,1),(-2.18,-1)):
        P=secao(z)[:8];ys=[.0,.16,.30,.46,.60,.74,.88,1.];b,t=bot(z),top(z)+.02;xs=np.linspace(-1,1,13);G=[]
        for h in ys:
            y=b+(t-b)*h;w=float(I(y,[p[1] for p in P[:7]],[p[0] for p in P[:7]]));G.append([(x*w,y,z+s*(.055*(1-x*x)*(1-(2*h-1)**4)+(.03 if h<.45 else 0)*(1-x**6))) for x in xs])
        def cf(i,j,p,s=s):
            x=abs(p[0]);
            if i==0:return PR
            if s>0:
                if i in(4,5) and x>.36:return(3.,2.9,2.5)
                if i in(4,5):return(.05,.05,.055) if j%2 else(.12,.12,.13)
                if i==1 and x<.42:return PR
            else:
                if i in(5,6) and x>.33:return(1.5,.05,.04)
                if i==3 and x<.22:return CR
                if i==1:return PR
            return PT
        grade(G,cf,(0,0,s))
    # cabine: base larga, teto estreito
    A=np.linspace(0,1,13)
    def anel(h):
        r=[];ztf,ztb=I(h,[0,1],[1.12,.22]),I(h,[0,1],[-1.62,-.92]);w=I(h,[0,1],[.80,.60]);yb=.93;y=yb+.52*h
        for k in range(28):
            a=k/27*2*math.pi;c,s=math.cos(a),math.sin(a);e=.34;x=w*abs(s)**e*(1 if s>=0 else -1);zz=(ztf+ztb)/2+(ztf-ztb)/2*abs(c)**e*(1 if c>=0 else -1);r.append((x,y-(.012*(abs(x)/w)**2),zz))
        return r
    def cc(i,j,p):
        a=(j+.5)/27*2*math.pi;x,z=p[0],p[2]
        if i in(0,4):return PT
        if j%27 in(3,4,9,10,16,17,22,23):return PT if j in(3,4,22,23,9,10,16,17) else VID
        if abs(z+.28)<.07 and abs(x)>.5:return PR
        return VID
    HN=[0,.10,.35,.62,.88,1.]
    grade([anel(h) for h in HN],cc);t=anel(1.);m=np.mean(t,0);grade([[(m[0]+(p[0]-m[0])*k,p[1]+.045*(1-k*k),m[2]+(p[2]-m[2])*k) for p in t] for k in(1.,.8,.45,.02)],lambda i,j,p:PT,(0,1,0))
    # rodas: pneu, aro de cinco raios, sombra da caixa
    for sx in(1,-1):
        for z in(1.35,-1.38):
            pr=[(.62,.22),(.62,.30),(.655,.325),(.80,.325),(.845,.305),(.85,.235),(.825,.225),(.80,.20),(.79,.06),(.80,.004)]
            grade([[(sx*(x+.075),.325+r*math.sin(k/20*2*math.pi),z+r*math.cos(k/20*2*math.pi)) for k in range(21)] for x,r in pr],lambda i,j,p:PR if i<5 else CR if i==5 else(AR if j%4<2 or i==8 else(.05,.05,.055)))
        # espelho e friso
        grade([[(sx*(.80+.13*u),1.0+.075*math.sin(k/8*6.283),.80+.055*math.cos(k/8*6.283)*(1-.2*u)) for k in range(9)] for u in(0,.3,1)],lambda i,j,p:PT)
    return np.array(V),np.array(N),np.array(C,float),np.array(F)
