"""Luta de verdade: tira de uma sessão de boxe e de gente se levantando do chão (CMU Mocap, uso livre) os movimentos do duelo
e põe em amostra/arte/mov.bin, com o par espelhado (nome + e). Rodar depois de endireita.py.
uso: python3 luta.py <cmu_2020.h5> <humanoid_CMU_V2020.xml>"""
import sys,os,json,struct,numpy as np
A=os.path.dirname(os.path.abspath(__file__));t=open(A+'/movimento.py').read();a=t.index("\nciclo('anda'");b=t.index("# ---- poses montadas");c=t.index("# voo: corpo quase deitado")
__file__=A+'/movimento.py';exec(t[:a]+'\n'+t[b:c])
def frente(W,p,k):# põe o quadro k (média de alguns) olhando para +z
    f=W[2][max(0,k-2):k+3].apply([0,0,1]).mean(0)*.6+W[4][max(0,k-2):k+3].apply([0,0,1]).mean(0)*.4;g=R.from_euler('y',-np.arctan2(f[0],f[2]));return [g*w for w in W],g.apply(p)
def lut(nome,k,a,b,fr=None,vel=1.,ret=1.,laco=0,passo=.35,cab=None,cola=1,mao=0):
    """fr: quadro que olha para a frente; vel: quanto acelera; ret: 1 tira todo o deslocamento em linha; passo: quanto do vaivém fica"""
    W,p,_=pega(k,a,b);n=len(p);W,p=frente(W,p,(fr-a) if fr is not None else n//2)
    if mao:# o punho chega bem no meio, à frente do corpo
        _,PP=fk(locais(W),p);m_=(PP[mao]-PP[0])[fr-a];g=R.from_euler('y',-np.arctan2(m_[0],max(.05,m_[2])) if m_[2]>.05 else -np.sign(m_[0])*1.2);W=[g*w for w in W];p=g.apply(p)
    u=np.linspace(0,1,n)[:,None];p=p-p[0];y=p[:,1].copy();q=p-u*p[-1]*ret;q[:,0]*=passo;q[:,2]*=passo;W0,p0,_=pega(k,a,a+1);q[:,1]=y+p0[0,1]
    Q=locais(W)
    if cab is not None:# olhar para o adversário: ergue a cabeça sem mexer no resto
        al=W[4].apply([0,0,1]);pt=np.degrees(np.arctan2(al[:,1],np.hypot(al[:,0],al[:,2])));d=np.clip(cab-pt,-8,42);d=np.convolve(np.pad(d,4,mode='edge'),np.ones(9)/9,'valid')
        for i,f in((3,.45),(4,.55)):Q[i]=Q[i]*R.from_rotvec(np.outer(np.radians(-d*f),[1.,0,0]))
    if laco:
        T=n-1;u1=np.arange(n)/T
        for i in range(NB):e=(Q[i][T].inv()*Q[i][0]).as_rotvec();Q[i]=Q[i]*R.from_rotvec(np.outer(u1-.5,e))
        q[:,1]+=(q[0,1]-q[-1,1])*(u1-.5);Q=[x[:T] for x in Q];q=q[:T];n=T
    if vel!=1:
        m=max(4,int(round((n-1)/vel))+1);s=np.linspace(0,n-1,m);q=np.stack([np.interp(s,np.arange(n),q[:,i]) for i in range(3)],1);Q=[Slerp(np.arange(n),x)(s) for x in Q]
    grava(nome,Q,q,laco,0,cola);C_=CL[nome]
    # espelho: troca esquerda e direita
    E=C_['q'].copy()*np.array([1,-1,-1,1]);tr=list(range(NB))
    for i in(5,6,7,8):tr[i]=i+4;tr[i+4]=i
    for i in(13,14,15,16):tr[i]=i+4;tr[i+4]=i
    CL[nome+'e']=dict(q=E[:,tr],p=C_['p']*np.array([-1,1,1]),laco=laco,vel=0)
B_='017_10'
lut('box',B_,101,152,125,laco=1,cab=-2)
# golpes: nome, trecho, quadro do impacto, velocidade
GP=[('b1',50,70,63,1.45,12),('b2',65,87,74,1.45,8),('b3',212,232,225,1.5,12),('b4',436,454,445,1.4,8),('b5',586,607,599,1.35,12),('b7',452,468,458,1.35,12),('b8',626,646,635,1.4,12)]
for n,a_,b_,i,v,m in GP:lut(n,B_,a_,b_,i,v,cab=-2,mao=m)
lut('abc',B_,194,240,225,1.55,cab=-2,mao=12);lut('aba',B_,386,414,400,1.35,cab=4);lut('rec',B_,284,306,296,1.3,cab=0)
lut('erg','139_16',64,128,126,1.55,cab=6,passo=.2);lut('ers','140_08',52,176,172,2.1,cab=4,passo=.2)
import re;exec(re.search(r'^GU=dict.*$',t,re.M).group(0))
# guarda do clã: base larga e baixa, mãos abertas girando uma em volta da outra
NI=dict(mundo=1,y=.74,tronco=8,cur=8,cab=-10,gy=-26,ty=-8,bE=(.30,-.42,.80),aE=(.06,.34,.94),bD=(.50,-.80,.20),aD=(-.30,.20,.90),mE=-38,mD=-30,cE=(.30,-.62,.76),kE=(.16,-1,-.16),cD=(.46,-.80,-.42),kD=(.22,-.92,-.50),pE=8,pD=20)
golpe('nin',NI,[(0,{}),(.45,dict(y=.71,ty=-2,gy=-22,bE=(.46,-.20,.78),aE=(.10,.62,.78),bD=(.34,-.90,.36),aD=(-.20,-.12,.95),tronco=11)),(.9,dict(y=.76,ty=10,gy=-28,bE=(.20,-.70,.66),aE=(-.24,.20,.94),bD=(.44,-.42,.70),aD=(-.10,.50,.86),tronco=7)),(1.35,dict(y=.72,ty=2,gy=-24,bE=(.14,-.62,.76),aE=(-.10,-.04,1),bD=(.62,-.50,.50),aD=(-.24,.66,.70),tronco=9)),(1.8,{})],1)
# apanhou de lado: gira, os braços ficam para trás e as mãos procuram o chão
golpe('tomba',{**GU,'mundo':1},[(0,{}),(.10,dict(tronco=-6,cur=6,cab=20,ty=30,bE=(.80,-.10,.30),aE=(.50,.10,.80),bD=(.90,.10,-.20),aD=(.70,.30,.30),y=.93)),(.26,dict(tronco=30,cur=24,cab=8,ty=22,y=.76,bE=(.86,.10,.50),aE=(.70,-.30,.50),bD=(.94,-.10,.10),aD=(.60,-.60,.40),cE=(.16,-.50,.84),kE=(.06,-.84,-.70),cD=(.20,-.90,-.20),kD=(.08,-.40,-.90))),(.42,dict(tronco=62,cur=20,cab=-6,ty=8,y=.52,bE=(.24,-1,.40),aE=(.12,-1,.20),bD=(.40,-.90,.50),aD=(.16,-1,.20),mE=-50,mD=-50,cE=(.14,-.80,.50),kE=(.05,-.30,-.95),cD=(.18,-.92,-.10),kD=(.06,-.12,-1),pE=30,pD=36)),(.54,dict(tronco=72,cur=16,cab=-14,ty=0,y=.45,bE=(.20,-1,.26),aE=(.10,-1,.14),bD=(.24,-1,.20),aD=(.10,-1,.10),mE=-60,mD=-60,cE=(.12,-1,.14),kE=(.05,-.06,-1),cD=(.14,-1,.02),kD=(.05,-.06,-1),pE=40,pD=40))])
# correr de ninja: braços para trás
pose('arrasta',14,10,-14,bE=(.30,-.62,-.86),aE=(.16,-.40,-1),bD=(.30,-.62,-.86),aD=(.16,-.40,-1),mE=10,mD=10)
# chutes de verdade, chute girando no ar, rolamento e estrela (mocap). pé: 15 esquerdo, 19 direito
KP=[('k1','086_01',906,946,928,1.45,19),('k2','086_03',1052,1094,1074,1.45,19),('sk1','090_06',92,150,None,1.25,15),('sk2','090_07',168,226,None,1.25,15)]
IMP={}
for n,k_,a_,b_,i,v,m in KP:
    if i is None:# o pé mais longe do quadril enquanto está alto
        W_,p_,_=pega(k_,a_,b_);_,P_=fk(locais(W_),p_);d_=np.hypot(*(P_[m]-P_[0])[:,[0,2]].T)*(P_[m][:,1]>P_[0][:,1]-.30);i=a_+int(d_.argmax())
    IMP[n]=(i-a_)/(b_-a_);lut(n,k_,a_,b_,i,v,cab=0,mao=m,cola=2 if n[0]=='s' else 1)
def anda_(nome,k,a,b,vel):# o corpo todo virado para onde vai; o deslocamento fica com o jogo
    W,p,_=pega(k,a,b);f=p[-1]-p[0];g=R.from_euler('y',-np.arctan2(f[0],f[2]));W=[g*w for w in W];p=g.apply(p);n=len(p);u=np.linspace(0,1,n)[:,None];q=p-p[0]-u*(p[-1]-p[0]);q[:,1]=p[:,1];m=max(4,int(round((n-1)/vel))+1);s=np.linspace(0,n-1,m);q=np.stack([np.interp(s,np.arange(n),q[:,i]) for i in range(3)],1);grava(nome,[Slerp(np.arange(n),x)(s) for x in locais(W)],q,0,0,2)
    c_=CL[nome];tr=list(range(NB))
    for i in(5,6,7,8,13,14,15,16):tr[i]=i+4;tr[i+4]=i
    CL[nome+'e']=dict(q=(c_['q']*np.array([1,-1,-1,1]))[:,tr],p=c_['p']*np.array([-1,1,1]),laco=0,vel=0)
anda_('rola','128_11',6,60,1.7);anda_('estr','049_06',50,97,1.5)
# espada: de cima para baixo e na horizontal; rasteira
golpe('c1',GU,[(0,{}),(.20,dict(ty=26,gy=14,tronco=-6,cur=-6,y=.95,bD=(.34,.86,-.10),aD=(.06,.50,-.84),bE=(.30,-.30,.90),aE=(.0,.20,.95))),(.33,dict(ty=-14,gy=-6,tronco=20,cur=10,y=.90,bD=(.10,.12,1),aD=(-.04,-.10,1),bE=(.50,-.70,.20),aE=(.20,-.10,.90))),(.44,dict(ty=-30,gy=-12,tronco=34,cur=16,y=.84,bD=(-.10,-.74,.66),aD=(-.30,-.86,.40),bE=(.60,-.60,-.20),aE=(.40,-.40,.60))),(.62,dict(ty=-16,tronco=20,y=.88,bD=(.10,-.80,.50),aD=(-.20,-.50,.80))),(.84,{})])
golpe('c2',GU,[(0,{}),(.19,dict(ty=52,gy=22,tronco=4,y=.90,bD=(.90,-.06,-.40),aD=(.70,.10,-.60),bE=(.20,-.40,.90),aE=(-.40,.10,.90))),(.32,dict(ty=-8,gy=0,tronco=12,cur=6,y=.88,bD=(.36,-.06,.92),aD=(.06,.0,1),bE=(.60,-.60,-.10),aE=(.40,.10,.70))),(.42,dict(ty=-50,gy=-20,tronco=12,cur=8,y=.88,bD=(-.50,-.12,.84),aD=(-.86,-.10,.40),bE=(.80,-.40,-.40),aE=(.60,-.10,.20))),(.60,dict(ty=-36,tronco=10,y=.90,bD=(-.24,-.40,.80),aD=(-.70,.10,.60))),(.82,{})])
golpe('ras',GU,[(0,{}),(.16,dict(y=.56,tronco=30,ty=34,gy=40,bE=(.60,-.80,.20),aE=(.20,-1,.10),cE=(.40,-.10,.90),kE=(.05,-.95,-.40),cD=(.80,-.45,-.30),kD=(.70,-.70,-.20))),(.32,dict(y=.44,tronco=34,ty=-10,gy=0,bE=(.70,-.90,.10),aE=(.20,-1,.0),cE=(.50,-.05,.86),kE=(.05,-.90,-.45),cD=(.20,-.30,.94),kD=(.06,-.26,.96),pD=-10)),(.46,dict(y=.46,tronco=32,ty=-40,gy=-60,bE=(.70,-.90,.10),aE=(.20,-1,.0),cE=(.50,-.10,.86),kE=(.05,-.92,-.42),cD=(.10,-.36,.90),kD=(.0,-.40,.90))),(.62,dict(y=.70,tronco=22,gy=-20,ty=-10)),(.82,{})])
for n in('c1','c2','ras'):
    c_=CL[n];tr=list(range(NB))
    for i in(5,6,7,8,13,14,15,16):tr[i]=i+4;tr[i+4]=i
    CL[n+'e']=dict(q=(c_['q']*np.array([1,-1,-1,1]))[:,tr],p=c_['p']*np.array([-1,1,1]),laco=c_['laco'],vel=0)
# defesa que varre o braço do outro para o lado
golpe('varre',GU,[(0,{}),(.10,dict(ty=-20,tronco=8,bD=(.10,-.40,.92),aD=(-.40,.80,.50),mD=-20)),(.20,dict(ty=26,tronco=6,bD=(.60,-.30,.76),aD=(.30,.86,.42),mD=-30,bE=(.30,-.90,.10))),(.40,{})])
for n in('nin','tomba','varre'):
    c_=CL[n];tr=list(range(NB))
    for i in(5,6,7,8,13,14,15,16):tr[i]=i+4;tr[i+4]=i
    CL[n+'e']=dict(q=(c_['q']*np.array([1,-1,-1,1]))[:,tr],p=c_['p']*np.array([-1,1,1]),laco=c_['laco'],vel=0)
for n,a_,b_,i,v,_ in GP:
    c_=CL[n];m=len(c_['q']);Q=[R.from_quat(c_['q'][:,j]) for j in range(NB)];W,P=fk(Q,c_['p']);k=int(round((i-a_)/(b_-a_)*(m-1)));e=max((np.hypot(*(P[h][s]-P[0][s])[[0,2]]),s,h) for h in(8,12) for s in range(max(0,k-3),min(m,k+4)))
    print(n,'dur',round((m-1)*DT,2),'impacto',round(e[1]*DT,2),'mão','E' if e[2]==8 else 'D','alcance',round(float(P[e[2]][e[1]][2]-P[0][e[1]][2]),2),'altura',round(float(P[e[2]][e[1]][1]),2),'lado',round(float(P[e[2]][e[1]][0]),2))
for n in('k1','k2','sk1','sk2','c1','c2','ras','rola','estr'):
    c_=CL[n];m=len(c_['q']);Q=[R.from_quat(c_['q'][:,j]) for j in range(NB)];W,P=fk(Q,c_['p']);J_=(12,) if n[0]=='c' else (15,19);k=int(round(IMP[n]*(m-1))) if n in IMP else None;e=max((np.hypot(*(P[h][s]-P[0][0])[[0,2]]) if P[h][s][1]>.05 else 0,s,h) for h in J_ for s in(range(max(0,k-2),k+3) if k else range(m)))
    print(n,'dur',round((m-1)*DT,2),'impacto',round(e[1]*DT,2),'osso',e[2],'alcance',round(float(P[e[2]][e[1]][2]-P[0][0][2]),2),'altura',round(float(P[e[2]][e[1]][1]),2),'lado',round(float(P[e[2]][e[1]][0]),2))
p=f'{SAI}/mov.bin';b=open(p,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=bytearray(b[4+n:])
for k,c in CL.items():
    q=np.round(c['q']*32767).astype('<i2').tobytes();o=c['p'].astype('<f4').tobytes();e=h['c'].get(k)
    if e and e['n']==len(c['q']):B[e['q']:e['q']+len(q)]=q;B[e['p']:e['p']+len(o)]=o;continue
    B+=b'\0'*(-len(B)%4);i=len(B);B+=q;j=len(B);B+=o;h['c'][k]=dict(n=len(c['q']),l=c['laco'],v=c['vel'],q=i,p=j)
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-(4+len(j))%4);open(p,'wb').write(struct.pack('<I',len(j))+j+B);print(len(B)//1024,'KB')
