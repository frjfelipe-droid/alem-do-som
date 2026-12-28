# Oito plantas em pé (milho, girassol, trigo, capim alto, samambaia, flores, café, taboa), modeladas e renderizadas no Blender.
# Usada por mundo.py: atlas2(globals()) -> imagem 1024x1024 com 4x2 quadros de 256x512 (base da planta embaixo)
import math,numpy as np,cv2
def atlas2(M):
    cena,mat,VER,obj,rende,rg=[M[k] for k in('cena','mat','VER','obj','rende','rg')];Folhas=M['Folhas']
    class P(Folhas):
        def arco(s,p,a,L,W,cai,mi,z=0,n=9,pont=.8,dobra=.18):
            """folha comprida que sai no ângulo a e cai com o peso"""
            b=len(s.v);x,y=p;d=a;h=L/n;S=1 if math.cos(a)>=0 else -1
            for i in range(n+1):
                t=i/n;w=W*min(1,t*5+.35)*(1-t**2.2)**pont;c,q=math.cos(d),math.sin(d)
                for k in(-1,0,1):s.v.append((x-q*w*k,y+c*w*k,z+math.sin(t*2.5)*.12+abs(k)*w*dobra))
                x+=c*h;y+=q*h;d-=S*cai*(.4+1.4*t)/n
            for i in range(n):
                for k in(0,1):f=b+i*3+k;s.F.append((f,f+1,f+4,f+3));s.m.append(mi)
        def bola(s,p,rx,ry,mi,z=.5,n=12):
            b=len(s.v);s.v.append((p[0],p[1],z+rx*.7));s.v+=[(p[0]+rx*math.cos(k*6.2832/n),p[1]+ry*math.sin(k*6.2832/n),z) for k in range(n)]
            for k in range(n):s.F.append((b,b+1+k,b+1+(k+1)%n));s.m.append(mi)
    A=np.zeros((1024,1024,4),'uint8');vd=lambda *l:[mat(VER(*c)) for c in l]
    def fim(k,f,ms):
        obj(f.v,f.F,f.m,ms);X,Y=(k%4)*256,(k//4)*512;A[Y:Y+512,X:X+256]=rende(f'planta{k}')
    # 0 milho
    r=rg(21);cena(256,512,1,2);f=P();f.galho((0,-1,0),(.01,.80,0),.020,6)
    for i in range(13):
        t=i/12;y=-.86+1.52*t;S=1 if i%2 else -1;a=math.pi/2-S*(.55+.25*r.random());f.arco((0,y),a,.62*(1-.35*abs(t-.45)*2)+r.random()*.08,.030,2.3+r.random()*.7,int(r.integers(0,5)),z=.05+r.random()*.3)
    for i in range(9):f.arco((.01,.78),math.pi/2+(i-4)*.16,.20+r.random()*.03,.008,.35,7,z=.2)
    for S,y in((1,-.12),(-1,.06)):
        a=math.pi/2-S*.38
        for q in(-.035,0,.035):f.arco((S*.03+q*.6,y),a+q*5,.26,.034,.1,5,z=.55)
        f.arco((S*.115,y+.22),a,.09,.018,.8,8,z=.6)
    fim(0,f,vd((88,.62,.46),(94,.66,.40),(82,.58,.54),(98,.62,.36),(76,.56,.56),(78,.46,.66),(80,.50,.46),(46,.50,.74),(24,.62,.42)))
    # 1 girassol
    r=rg(22);cena(256,512,1,2);f=P();f.arco((0,-1),math.pi/2,1.66,.018,.06,6)
    for i in range(9):
        y=-.72+1.10*i/8;S=1 if i%2 else -1;a=math.pi/2-S*(1.0+r.random()*.3);L=.36-.11*i/8;e=(math.cos(a)*.10,y+math.sin(a)*.10);f.galho((0,y,.1),(*e,.1),.007,6);f.folha(e,a-S*.25,L,.115-.03*i/8,int(r.integers(0,5)),.05,z=.1+r.random()*.3)
    for an,n,L in((.0,21,.275),(.15,19,.235)):
        for k in range(n):f.folha((0,.66),an+k*6.2832/n+(r.random()-.5)*.12,L+r.random()*.025,.034,7+k%2,.03,z=.55+an,dobra=.12)
    f.bola((0,.66),.135,.135,9,.80,20);f.bola((0,.66),.075,.075,10,.90,16);fim(1,f,vd((92,.60,.44),(98,.64,.38),(86,.58,.50),(104,.60,.34),(80,.54,.54),(90,.5,.5),(84,.50,.44),(46,.92,.97),(38,.94,.92),(24,.70,.26),(30,.62,.38)))
    # 2 trigo maduro
    r=rg(23);cena(256,512,1,2);f=P()
    for i in range(46):
        x=(r.random()*2-1)*.40;L=1.25+r.random()*.42;a=math.pi/2-(x*.22+(r.random()-.5)*.16);z=r.random()*.8;f.arco((x*.85,-1),a,L,.0065,.10,int(r.integers(0,3)),z=z,pont=.1);ex,ey=x*.85+math.cos(a)*L,-1+math.sin(a)*L
        for j in range(8):
            for S in(1,-1):f.folha((ex+j*.004*np.sign(x),ey-.16+j*.030),math.pi/2-S*.42,.058,.0125,3+int(r.integers(0,3)),.0,z=z+.05)
        for q in(-.12,0,.12):f.galho((ex,ey+.05,z),(ex+q*.7,ey+.21,z),.0016,5)
    for i in range(24):f.arco(((r.random()*2-1)*.36,-1),math.pi/2+(r.random()-.5)*.8,.6+r.random()*.5,.011,1.5,int(r.integers(0,3)),z=r.random()*.5)
    fim(2,f,vd((52,.50,.72),(48,.52,.66),(60,.46,.64),(42,.58,.84),(38,.60,.76),(46,.48,.92)))
    # 3 capim alto com pendões
    r=rg(24);cena(256,512,1,2);f=P()
    for i in range(78):x=(r.random()*2-1)*.17;f.arco((x,-1),math.pi/2-x*2.2-(r.random()-.5)*.55,1.0+r.random()*.62,.0125,1.1+r.random()*1.1,int(r.integers(0,5)),z=r.random()*.7)
    for i in range(9):
        x=(r.random()*2-1)*.14;a=math.pi/2-x*1.6-(r.random()-.5)*.2;L=1.40+r.random()*.24;f.arco((x,-1),a,L,.005,.08,5,z=.5,pont=.1);ex,ey=x+math.cos(a)*L,-1+math.sin(a)*L
        for j in range(34):t=j/33;f.folha((ex-(1-t)*.0+math.cos(a)*(t-.6)*.34,ey+math.sin(a)*(t-.6)*.34),a+(r.random()-.5)*1.1,.07*(1-.5*t),.0065,6+j%2,0,z=.6)
    fim(3,f,vd((82,.52,.52),(88,.56,.44),(70,.48,.60),(94,.54,.38),(60,.44,.64),(56,.40,.62),(42,.26,.86),(36,.30,.78)))
    # 4 samambaia (baixa e aberta)
    r=rg(25);cena(256,512,1,2);f=P()
    for i in range(15):
        a=math.pi/2+(i-7)*.17+(r.random()-.5)*.1;L=.95+r.random()*.35-abs(i-7)*.045;x,y,d=0.,-.98,a;S=1 if math.cos(a)>=0 else -1;n=26;z=.1+r.random()*.6
        for j in range(n):
            t=j/n;x2,y2=x+math.cos(d)*L/n,y+math.sin(d)*L/n;f.galho((x,y,z),(x2,y2,z),.005*(1-t)+.0015,5);w=.15*math.sin(math.pi*min(1,.12+t*.92))**.8
            for s_ in(1,-1):f.folha((x2,y2),d-s_*(1.25-.35*t),w,.0115,int(r.integers(0,5)),0,z=z+.02)
            x,y=x2,y2;d-=S*(.6+abs(i-7)*.10)*(.3+1.5*t)/n
    fim(4,f,vd((96,.62,.46),(102,.66,.40),(90,.60,.54),(108,.62,.35),(86,.56,.58),(70,.5,.40)))
    # 5 flores do campo
    r=rg(26);cena(256,512,1,2);f=P()
    for i in range(52):x=(r.random()*2-1)*.24;f.arco((x,-1),math.pi/2-x*1.8-(r.random()-.5)*.6,.65+r.random()*.75,.011,1.0,int(r.integers(0,4)),z=r.random()*.4)
    for i in range(20):
        x=(r.random()*2-1)*.24;a=math.pi/2-x*1.1-(r.random()-.5)*.22;L=.95+r.random()*.78;ex,ey=x+math.cos(a)*L,-1+math.sin(a)*L;ex=max(-.40,min(.40,ex));f.galho((x,-1,.4),(ex,ey,.4),.0055,4);c=i%4;z=.5+r.random()*.3
        if c==3:
            for j in range(16):f.folha((ex,ey-.20+j*.016),math.pi/2+(1.1 if j%2 else -1.1),.045*(1.2-j/16),.012,8,0,z=z)
        else:
            m=(9,8,11)[c];n=m;Lp=(.062,.075,.055)[c]
            for j in range(n):f.folha((ex,ey),j*6.2832/n+i,Lp,(.013,.028,.012)[c],5+c,.01,z=z,dobra=.08)
            f.bola((ex,ey),.021,.021,9,z+.05,10)
    fim(5,f,vd((86,.56,.48),(94,.60,.40),(78,.54,.54),(100,.58,.36),(90,.5,.42),(50,.05,.98),(6,.86,.90),(46,.90,.96),(268,.56,.80),(42,.90,.80)))
    # 6 pé de café (arbusto com frutos vermelhos)
    r=rg(27);cena(256,512,1,2);f=P();f.galho((0,-1,-.2),(0,.6,-.2),.022,5)
    for i in range(26):
        y=-.80+1.48*i/25;S=1 if i%2 else -1;L=.44*math.sin(math.pi*min(1,.26+.70*(i/25)))**.8;a=(.25+.35*r.random())
        for t in np.linspace(.12,1,8):
            x=S*L*t;yy=y+math.sin(a)*L*t*.6-t*t*.07;z=r.random()*.5
            for u in(1,-1):f.folha((x,yy),(0 if S>0 else math.pi)+u*(.75+r.random()*.4),.145,.034,int(r.integers(0,5)),.03,z=z)
            if r.random()<.42:
                for q in range(4):f.bola((x+(r.random()-.5)*.05,yy+(r.random()-.5)*.04),.015,.016,6+int(r.random()<.25),.75,9)
    fim(6,f,vd((112,.62,.36),(118,.66,.30),(106,.58,.42),(122,.62,.26),(100,.54,.48),(30,.45,.35),(4,.88,.78),(52,.75,.75)))
    # 7 taboa (beira d'água)
    r=rg(28);cena(256,512,1,2);f=P()
    for i in range(34):x=(r.random()*2-1)*.24;f.arco((x,-1),math.pi/2-x*.7-(r.random()-.5)*.2,1.25+r.random()*.62,.015,.25+r.random()*.5,int(r.integers(0,4)),z=r.random()*.5)
    for i in range(7):
        x=(i-3)*.075+(r.random()-.5)*.03;L=1.35+r.random()*.4;f.galho((x,-1,.55),(x*1.3,-1+L,.55),.006,4);n=8
        for q in range(n):f.bola((x*1.3-.0,-1+L-.24+q*.028),.021,.022,5,.6,10)
        f.galho((x*1.3,-1+L,.6),(x*1.3,-1+L+.10,.6),.003,4)
    fim(7,f,vd((90,.50,.46),(98,.54,.40),(80,.48,.54),(104,.50,.36),(70,.44,.56),(24,.62,.34)))
    a=A[...,3]>40;B=A[...,:3].astype('f4');acc=B*a[...,None];w=a.astype('f4');R=B.copy();ok=a.copy()
    for s_ in(3,9,31):
        g=cv2.GaussianBlur(acc,(0,0),s_);gw=cv2.GaussianBlur(w,(0,0),s_);n=(~ok)&(gw>.004);R[n]=(g/np.maximum(gw,1e-4)[...,None])[n];ok|=n
    A[...,:3]=np.clip(R,0,255);return A
