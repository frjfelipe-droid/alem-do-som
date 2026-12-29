# Movimentos gravados (CMU Mocap, livre para uso) -> amostra/arte/mov.bin, no esqueleto de 23 ossos.
# uso: python3 movimento.py <cmu_2020.h5> <humanoid_CMU_V2020.xml>
import sys,os,json,struct,numpy as np,h5py,xml.etree.ElementTree as ET
from scipy.spatial.transform import Rotation as R,Slerp
D=os.path.dirname(os.path.abspath(__file__));SAI=os.path.join(D,'../amostra/arte')
b=open(f'{SAI}/fant.bin','rb').read();n=struct.unpack('<I',b[:4])[0];J=np.array(json.loads(b[4:4+n])['j'])
PAI=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,15,0,17,18,19,4,4];NB=21
FIL={0:1,1:2,2:3,3:4,5:6,6:7,7:8,9:10,10:11,13:14,14:15,15:16,17:18,18:19,19:20}
CM=['root','lowerback','thorax','lowerneck','head','lclavicle','lhumerus','lwrist','lhand','rclavicle','rhumerus','rwrist','rhand','lfemur','ltibia','lfoot','ltoes','rfemur','rtibia','rfoot','rtoes']
nm=[];pa=[];ps=[];qs=[]
def w(e,p):
    for c in e.findall('body'):
        i=len(nm);nm.append(c.get('name'));pa.append(p);ps.append(np.array(list(map(float,(c.get('pos') or '0 0 0').split()))));q=list(map(float,(c.get('quat') or '1 0 0 0').split()));qs.append(R.from_quat([q[1],q[2],q[3],q[0]]));w(c,i)
w(ET.parse(sys.argv[2]).getroot().find('worldbody'),-1)
RR=[];RP=[]
for i,p in enumerate(pa):
    if p<0:RR.append(R.identity());RP.append(np.zeros(3))
    else:RR.append(RR[p]*qs[i]);RP.append(RP[p]+RR[p].apply(ps[i]))
ix={k:i for i,k in enumerate(nm)}
def mini(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);d=a@b
    return R.identity() if s<1e-6 else R.from_rotvec(c/s*np.arctan2(s,d))
AJ=[]
def dirCM(a,b):return RP[ix[b]]-RP[ix[a]]
D_={6:('lhumerus','lradius'),7:('lradius','lwrist'),8:('lhand','lfingers'),10:('rhumerus','rradius'),11:('rradius','rwrist'),12:('rhand','rfingers'),13:('lfemur','ltibia'),14:('ltibia','lfoot'),15:('lfoot','ltoes'),17:('rfemur','rtibia'),18:('rtibia','rfoot'),19:('rfoot','rtoes')}
for i in range(NB):
    if i in D_:
        f=FIL.get(i);d=J[f]-J[i] if f else J[i]-J[PAI[i]];AJ.append(mini(d,dirCM(*D_[i])))
    else:AJ.append(R.identity())
AJ[16]=AJ[15];AJ[20]=AJ[19]
C=R.from_euler('x',-90,degrees=True);H=h5py.File(sys.argv[1],'r');DT=.03
def fk(Q,pos):# Q lista de rotações locais (T,), pos (T,3) do quadril
    W=[Q[0]];P=[pos]
    for i in range(1,NB):p=PAI[i];W.append(W[p]*Q[i]);P.append(P[p]+W[p].apply(J[i]-J[p]))
    return W,P
def locais(W):return [W[0]]+[W[PAI[i]].inv()*W[i] for i in range(1,NB)]
def pega(k,a,b):
    g=H['CMU_'+k]['walkers/walker_0'];q=np.array(g['body_quaternions']).reshape(31,4,-1)[:,:,a:b+1];x=np.array(g['body_positions']).reshape(31,3,-1)[:,:,a:b+1]
    W=[]# no arquivo os corpos vêm sem o 'root' até a cabeça (o 1º, lhipjoint, é solidário a ele); dos ombros em diante o índice bate
    for i,c in enumerate(CM):
        o=ix[c];r=q[o if o>16 else max(0,o-1)].T;W.append(C*R.from_quat(r[:,[1,2,3,0]])*RR[o].inv()*AJ[i])
    pr=C.apply(x[0].T);fw=C.apply(x[ix['lfemur']-1].T-x[ix['rfemur']-1].T);an=np.arctan2(fw[:,0].mean(),fw[:,2].mean())# lateral
    gir=R.from_euler('y',-(an-np.pi/2));W=[gir*i for i in W];pr=gir.apply(pr);es=(J[13][1]-J[15][1])/(.4049+.4157);return W,pr*es,es
def pe(P,W):# ponto mais baixo dos pés (calcanhar e ponta)
    L=[]
    for f,t in((15,16),(19,20)):
        cal=np.array([J[f][0],0,J[f][2]-.04])-J[f];pon=np.array([J[t][0],0,J[t][2]+.04])-J[t];L+=[(P[f]+W[f].apply(cal))[:,1],(P[t]+W[t].apply(pon))[:,1]]
    return np.min(L,0)
CL={}
def suave(y,s=2):
    k=np.exp(-.5*(np.arange(-6,7)/s)**2);k/=k.sum();return np.convolve(np.pad(y,6,mode='edge'),k,'valid')
def grava(nome,Q,pos,laco,vel=0,cola=True):
    W,P=fk(Q,pos);m=pe(P,W)
    if cola:pos=pos.copy();pos[:,1]-=suave(m) if cola==1 else m.min()
    q=np.stack([x.as_quat() for x in Q],1)
    for t in range(1,len(q)):q[t]*=np.sign((q[t]*q[t-1]).sum(-1,keepdims=True)+1e-9)
    CL[nome]=dict(q=q,p=pos,laco=int(laco),vel=round(float(vel),3));print(f'{nome:9s} {len(q)} quadros  v {vel:.2f}  quadril {pos[:,1].min():.2f}..{pos[:,1].max():.2f}')
def ciclo(nome,k,a,b,anda=True,cola=1):
    W,p,es=pega(k,a,b);T=b-a;Q=locais(W);u=np.arange(T+1)/T;
    if anda:# alinha o rumo com o deslocamento
        d=p[-1]-p[0];gi=R.from_euler('y',-np.arctan2(d[0],d[2]));Q[0]=gi*Q[0];p=gi.apply(p)
    for i in range(NB):
        e=(Q[i][T].inv()*Q[i][0]).as_rotvec();Q[i]=Q[i]*R.from_rotvec(np.outer(u-.5,e))# reparte a emenda
    v=(p[-1]-p[0])/(T*DT);pos=p-p[0]-np.outer(u,p[-1]-p[0]);pos[:,[0,2]]-=pos[:,[0,2]].mean(0);pos[:,1]+=p[0,1]
    Q=[x[:T] for x in Q];pos=pos[:T];grava(nome,Q,pos,1,np.hypot(v[0],v[2]) if anda else 0,cola)
def trecho(nome,k,a,b,cola=2):
    W,p,_=pega(k,a,b);pos=p.copy();pos[:,0]-=p[0,0];pos[:,2]-=p[0,2];pos[:,[0,2]]*=0;grava(nome,locais(W),pos,0,0,cola)
def parado(k,a0,a1,L):# melhor emenda numa gravação parada
    x=np.array(H['CMU_'+k]['walkers/walker_0/body_positions']).reshape(31,3,-1).transpose(2,0,1);m=(9e9,0,0);a1=min(a1,len(x)-1)
    for a in range(a0,a1-L,3):
        for b in range(a+L,min(a1,a+int(L*1.5)),2):
            e=np.linalg.norm(x[a]-x[b],axis=1).mean()+np.linalg.norm(np.diff(x[a:b,[0,15,20,27]],axis=0),axis=2).mean()*4+np.abs(x[a:b,[21,28],2]-x[a:b,[17,24],2]+.55).mean()
            if e<m[0]:m=(e,a,b)
    return m
ciclo('anda','035_06',24,62);ciclo('anda2','016_15',75,114);ciclo('anda3','035_33',72,110);ciclo('trota','035_18',16,43,cola=2);ciclo('corre','016_46',10,33,cola=2)
e,KP,a,b=min((*(lambda m:(m[0],k,m[1],m[2]))(parado(k,20,1400,110)),) for k in('015_04','029_12','029_13','032_11','040_12','031_08','016_01','013_41') if 'CMU_'+k in H);print('parado',e,KP,a,b);ciclo('parado',KP,a,b,False,1)
e,a,b=parado('026_07',30,1500,150);print('parado2',e,a,b);ciclo('parado2','026_07',a,b,False,1)
# parado: na gravação o braço direito fica erguido; ele passa a espelhar o esquerdo, com meia volta de atraso
for k in('parado','parado2'):
    q=CL[k]['q'];n=len(q)
    for d,e in((9,5),(10,6),(11,7),(12,8)):q[:,d]=np.roll(q[:,e]*[1,-1,-1,1],n//2,0)
trecho('salta','016_04',28,46);trecho('pousa','013_41',63,98);trecho('agacha','013_41',34,37)
# ---- poses montadas: direção de cada parte do corpo (x esquerda, y cima, z frente)
def monta(tronco=0,cur=0,cab=0,rx=0,y=.95,gy=0,ty=0,z=0,rz=0,gir=0,**d):
    """tronco: inclinação do quadril; cur: curva da coluna; cab: cabeça; gy/ty: giro do quadril e do tronco (positivo leva o ombro direito à frente); d: bE bE2 mE pE pE2 fE (E/D) direções no espaço do corpo; mundo=1 deixa as pernas no espaço do mundo"""
    ey=lambda g:R.from_euler('y',g,degrees=True);ex=lambda g:R.from_euler('x',g,degrees=True)
    W=[None]*NB;W[0]=ey(gy)*R.from_euler('z',rz,degrees=True)*ex(tronco)*ey(gir);W[1]=W[0]*ey(ty*.45)*ex(cur*.5);W[2]=W[1]*ey(ty*.55)*ex(cur*.5);vi=max(-70,min(70,-(ty+(gy+180)%360-180)))*.9;W[3]=W[2]*ey(vi*.45)*ex(cab*.4);W[4]=W[3]*ey(vi*.55)*ex(cab*.6)
    M=W[0] if not d.get('mundo') else R.identity()
    for s,o,p,x in(('E',5,13,1),('D',9,17,-1)):
        def di(k,pad):v=np.array(d.get(k+s,pad),float);v[0]*=x;return v
        tb=W[2].inv() if d.get('mundo') else R.identity();u=tb.apply(di('b',(.25,-1,.05)));W[o]=W[2]*mini(np.array([x*1.,0,0]),np.array([x*1.,max(-.1,u[1]*.35/np.linalg.norm(u)),u[2]*.25/np.linalg.norm(u)]))
        a=J[o+2]-J[o+1];W[o+1]=W[2]*mini(a,u);a2=J[o+3]-J[o+2];v=tb.apply(di('a',di('b',(.25,-1,.05))*[x,1,1]))
        W[o+2]=W[2]*mini((mini(a,u)).apply(a2),v)*mini(a,u);W[o+3]=W[o+2]*ex(d.get('m'+s,0))
        inv=W[0].inv() if d.get('mundo') else R.identity();c=inv.apply(di('c',(.03,-1,0)));l=J[p+1]-J[p];W[p]=W[0]*mini(l,c);l2=J[p+2]-J[p+1];k=inv.apply(di('k',di('c',(.03,-1,0))*[x,1,1]));W[p+1]=W[0]*mini(mini(l,c).apply(l2),k)*mini(l,c);W[p+2]=W[p+1]*ex(d.get('p'+s,0));W[p+3]=W[p+2]*ex(d.get('t'+s,0))
    return locais(W),np.array([0,y,z])
def pose(nome,*a,**d):
    q,p=monta(*a,**d);grava(nome,[R.from_quat(x.as_quat()[None]) for x in q],p[None],0,0,0)
GRAV=[]
def golpe(nome,base,chaves,laco=0):
    """vários quadros-chave: (segundos, {o que muda em relação à base}); os números passam de um a outro sem trancos"""
    GRAV.append((nome,base,chaves))
    from scipy.interpolate import PchipInterpolator,CubicSpline
    K=[{**base,**c} for _,c in chaves];T_=[t for t,_ in chaves];n=int(round(T_[-1]/DT));t=np.arange(n if laco else n+1)*DT;U={}
    for k in sorted({k for c in K for k in c}):
        v=np.array([np.array(c[k],float)/(np.linalg.norm(c[k]) if np.ndim(c[k]) else 1) if k in c else 0 for c in K]);U[k]=(CubicSpline(T_,v,bc_type='periodic') if laco else PchipInterpolator(T_,v))(np.minimum(t,T_[-1]))
    Q=[];P=[]
    for i in range(len(t)):q,p=monta(**{k:(v[i] if v.ndim>1 else float(v[i])) for k,v in U.items()});Q.append(q);P.append(p)
    grava(nome,[R.from_quat(np.stack([q[b].as_quat() for q in Q])) for b in range(NB)],np.array(P),laco,0,0)
# voo: corpo quase deitado; um punho à frente
pose('voa',78,-14,-46,bE=(.12,1,.22),aE=(-.06,1,.12),bD=(.42,-.9,.12),aD=(.22,-1,.10),cE=(.05,-1,-.02),kE=(.04,-1,-.10),cD=(.04,-1,.20),kD=(.05,-1,-.24),pE=58,pD=54)
pose('turbo',84,-10,-52,bE=(.20,-1,-.10),aE=(.10,-1,.04),bD=(.20,-1,-.10),aD=(.10,-1,.04),cE=(.045,-1,-.02),kE=(.03,-1,-.08),cD=(.045,-1,.03),kD=(.03,-1,-.12),pE=62,pD=62)
pose('plana',4,-4,6,bE=(.30,-1,-.04),aE=(.16,-1,.20),bD=(.30,-1,-.04),aD=(.16,-1,.20),cE=(.10,-1,.10),kE=(.05,-1,-.22),cD=(.07,-.92,.42),kD=(.03,-.96,-.40),pE=36,pD=40)
pose('cai',12,-6,-6,bE=(.40,-.82,.12),aE=(.22,-.52,.74),bD=(.44,-.86,-.12),aD=(.26,-.62,.62),cE=(.16,-.82,.52),kE=(.08,-.92,-.42),cD=(.12,-1,.06),kD=(.05,-.72,-.70),pE=30,pD=34)
pose('mergulha',158,-14,-34,bE=(.34,-1,-.22),aE=(.20,-1,-.05),bD=(.34,-1,-.22),aD=(.20,-1,-.05),cE=(.05,-1,-.05),kE=(.03,-1,-.20),cD=(.05,-1,.16),kD=(.04,-1,-.30),pE=58,pD=56)
pose('mortal',20,58,30,bE=(.26,-.86,.62),aE=(-.10,-.72,.62),bD=(.26,-.86,.62),aD=(-.10,-.72,.62),cE=(.10,.42,1),kE=(.03,-1,-.42),cD=(.10,.42,1),kD=(.03,-1,-.42),pE=28,pD=28)
# acrobacia: encolhe, abre e procura o chão; no parafuso o corpo vai esticado com os braços cruzados
pose('abre',-8,-14,-10,bE=(.24,-1,-.20),aE=(.12,-1,.10),bD=(.24,-1,-.20),aD=(.12,-1,.10),cE=(.07,-1,.10),kE=(.04,-1,-.16),cD=(.06,-1,-.06),kD=(.03,-1,-.34),pE=46,pD=50)
pose('busca',12,10,10,bE=(.32,-.92,.22),aE=(.12,-.60,.78),bD=(.34,-.94,.10),aD=(.14,-.70,.68),cE=(.12,-.92,.42),kE=(.06,-1,-.12),cD=(.11,-.96,.26),kD=(.05,-1,-.26),pE=16,pD=22)
pose('parafuso',-2,-4,6,bE=(.10,-.80,.62),aE=(-.80,.10,.52),bD=(.10,-.92,.48),aD=(-.80,.30,.42),cE=(.02,-1,.02),kE=(.01,-1,-.06),cD=(.02,-1,.05),kD=(.01,-1,-.10),pE=56,pD=56)
# golpes no ar, carregar alguém no colo e quem é carregado
pose('soco',18,16,-14,rx=0,bE=(.10,-.10,1),aE=(-.06,.02,1),bD=(.55,-.60,-.55),aD=(.30,.10,.95),cE=(.10,-.72,.70),kE=(.04,-.75,-.66),cD=(.10,-1,-.35),kD=(.05,-.80,-.60),pE=30,pD=44)
pose('chute',-30,10,26,bE=(.75,-.45,.10),aE=(.35,-.05,.85),bD=(.80,-.35,-.25),aD=(.45,.10,.80),cE=(.06,-.02,1),kE=(.03,-.02,1),cD=(.14,-.45,.90),kD=(.05,-.85,-.55),pE=-6,pD=30)
pose('gancho',-8,-14,-18,bE=(.45,-.80,-.30),aE=(.25,-.15,.95),bD=(.12,1,.25),aD=(-.04,1,.16),cE=(.08,-1,.10),kE=(.04,-1,-.30),cD=(.08,-.60,.80),kD=(.04,-.90,-.45),pE=46,pD=34)
pose('leva',-6,0,4,bE=(.16,-.90,.42),aE=(-.18,-.02,1),bD=(.16,-.90,.42),aD=(-.18,-.02,1))
pose('colo',-50,24,26,bE=(.30,-.90,.40),aE=(-.55,.10,.80),bD=(.75,-.30,.55),aD=(.10,.45,.90),cE=(.07,-.42,.90),kE=(.03,-.95,-.32),cD=(.06,-.52,.86),kD=(.03,-.88,-.48),pE=34,pD=30)
pose('sobe',-4,-12,-14,bE=(.05,1,.55),aE=(-.03,1,.24),bD=(.20,-1,-.16),aD=(.10,-1,.12),cE=(.05,-1,.04),kE=(.03,-1,-.10),cD=(.06,-.82,.55),kD=(.03,-1,-.35),pE=50,pD=44)
pose('freia',2,4,8,bE=(.28,-.96,-.06),aE=(.14,-.78,.60),bD=(.30,-.96,-.02),aD=(.16,-.84,.50),cE=(.12,-.82,.56),kE=(.05,-1,.02),cD=(.09,-.95,.28),kD=(.04,-.95,-.32),pE=6,pD=22)
# luta no ar: guarda fechada; vilão: apontando e com as mãos para trás
pose('guarda',10,12,-12,bE=(.24,-.70,.60),aE=(-.14,.66,.74),bD=(.28,-.86,.22),aD=(-.10,.62,.78),cE=(.10,-.74,.66),kE=(.05,-.94,-.42),cD=(.12,-1,-.08),kD=(.05,-.80,-.66),pE=30,pD=44)
pose('aponta',2,-4,-4,bE=(.34,-.92,-.30),aE=(-.50,-.62,-.50),bD=(.22,.02,1),aD=(.10,.06,1),cE=(.09,-1,.06),kE=(.06,-1,-.02),cD=(.09,-1,-.06),kD=(.06,-1,-.10))
pose('altivo',-3,-6,2,bE=(.34,-.92,-.30),aE=(-.50,-.62,-.50),bD=(.34,-.92,-.30),aD=(-.50,-.62,-.50),cE=(.10,-1,.03),kE=(.07,-1,-.02),cD=(.10,-1,-.02),kD=(.07,-1,-.06))
# ---- golpes com preparo, impacto e volta. O impacto é o segundo indicado em GOLPES (heroi.js)
GU=dict(mundo=1,y=.95,tronco=10,cur=12,cab=-12,gy=0,ty=8,bE=(.24,-.70,.60),aE=(-.14,.66,.74),bD=(.28,-.86,.22),aD=(-.10,.62,.78),cE=(.10,-.74,.66),kE=(.05,-.94,-.42),cD=(.12,-1,-.08),kD=(.05,-.80,-.66),pE=30,pD=44)
golpe('ginga',GU,[(0,{}),(.36,dict(ty=2,tronco=13,y=.92,bE=(.22,-.62,.68),aE=(-.10,.72,.66),bD=(.30,-.92,.14),aD=(-.14,.70,.70),cD=(.12,-1,.04))),(.72,dict(ty=12,tronco=8,y=.97,bE=(.30,-.78,.50),aE=(-.18,.58,.80),bD=(.24,-.78,.36),aD=(-.06,.66,.74),cE=(.10,-.82,.56))),(1.08,dict(ty=5,tronco=12,y=.94,bE=(.26,-.66,.62),aE=(-.12,.74,.66),kD=(.05,-.70,-.74))),(1.44,{})],1)
# jab de esquerda, direto de direita, chute lateral, gancho, joelhada
golpe('g1',GU,[(0,{}),(.09,dict(ty=26,tronco=4,bE=(.34,-.80,-.10),aE=(-.10,.40,.92))),(.18,dict(ty=-34,tronco=20,cab=-18,bE=(.04,-.02,1),aE=(-.04,.02,1),bD=(.34,-.90,.02),cE=(.10,-.60,.80),cD=(.12,-.95,-.36))),(.24,dict(ty=-36,tronco=21,cab=-18,bE=(.04,.0,1),aE=(-.04,.02,1),bD=(.34,-.90,.02),cE=(.10,-.60,.80),cD=(.12,-.95,-.36))),(.48,{})])
golpe('g2',GU,[(0,{}),(.13,dict(gy=-14,ty=-34,tronco=2,bD=(.62,-.40,-.72),aD=(.16,.26,.95),bE=(.12,-.34,.92),aE=(-.10,.50,.86))),(.24,dict(gy=22,ty=40,tronco=24,cab=-20,bD=(.02,.0,1),aD=(-.06,.02,1),bE=(.44,-.80,-.36),aE=(.04,.30,.95),cE=(.10,-.50,.88),kE=(.04,-.95,-.30),cD=(.10,-.84,-.62),kD=(.05,-.86,-.52))),(.31,dict(gy=25,ty=43,tronco=25,cab=-20,bD=(.0,.0,1),aD=(-.08,.02,1),bE=(.46,-.80,-.40),aE=(.04,.30,.95),cE=(.10,-.50,.88),kE=(.04,-.95,-.30),cD=(.10,-.84,-.62),kD=(.05,-.86,-.52))),(.58,{})])
GM={**GU,'mundo':1}
golpe('g3',GM,[(0,{}),(.15,dict(gy=-26,ty=14,tronco=2,cD=(.40,-.30,.62),kD=(.20,-.50,-.85),bE=(.30,-.55,.72),bD=(.60,-.66,-.10),aD=(.10,.20,.95))),(.29,dict(gy=64,ty=-30,tronco=-12,rz=26,cur=4,cab=-4,cD=(-.06,.16,1),kD=(-.10,.20,1),pD=62,bE=(.40,-.50,.70),aE=(-.20,.60,.75),bD=(.92,-.30,-.40),aD=(.60,-.40,-.10),cE=(.04,-1,-.10),kE=(.03,-1,-.24))),(.36,dict(gy=74,ty=-32,tronco=-12,rz=27,cur=4,cab=-4,cD=(-.10,.17,1),kD=(-.18,.18,1),pD=62,bE=(.40,-.50,.70),aE=(-.20,.60,.75),bD=(.92,-.30,-.46),aD=(.60,-.40,-.10),cE=(.04,-1,-.10),kE=(.03,-1,-.24))),(.50,dict(gy=30,ty=0,cD=(.16,-.50,.70),kD=(.06,-.80,-.40),pD=40)),(.68,{})])
golpe('g4',GU,[(0,{}),(.16,dict(gy=-12,ty=-32,tronco=30,cur=22,cab=-34,y=.86,bD=(.30,-.95,-.34),aD=(.06,-.30,.95),cE=(.12,-.46,.90),kE=(.05,-.90,-.60),cD=(.14,-.80,.40),kD=(.05,-.70,-.86))),(.28,dict(gy=16,ty=34,tronco=-10,cur=-14,cab=-6,y=1.02,bD=(.02,.42,.92),aD=(-.06,1,.30),bE=(.42,-.90,-.24),aE=(.10,.10,1),cE=(.08,-1,.12),kE=(.04,-1,-.12),cD=(.08,-1,-.26),kD=(.04,-1,-.44))),(.37,dict(gy=20,ty=38,tronco=-15,cur=-18,cab=-10,y=1.05,bD=(.04,.80,.62),aD=(-.04,1,.06),bE=(.46,-.90,-.30),aE=(.12,.0,1),cE=(.08,-1,.10),kE=(.04,-1,-.14),cD=(.08,-1,-.30),kD=(.04,-1,-.48))),(.64,{})])
golpe('g5',GM,[(0,{}),(.13,dict(gy=-24,ty=-16,tronco=16,bE=(.30,-.60,.60),cE=(.12,-.50,.86),kE=(.04,-.92,-.50))),(.25,dict(gy=6,ty=20,tronco=-6,cur=16,cab=-4,bE=(.30,.30,.92),aE=(.0,.10,1),bD=(.32,.24,.92),aD=(.0,.06,1),cD=(.06,.24,1),kD=(.03,-.80,-.50),pD=50,cE=(.05,-1,-.14),kE=(.03,-1,-.28))),(.32,dict(gy=6,ty=14,tronco=-10,cur=22,cab=0,bE=(.34,-.40,.86),aE=(.10,-.50,.80),bD=(.36,-.40,.86),aD=(.12,-.50,.80),cD=(.05,.32,1),kD=(.03,-.76,-.40),pD=50,cE=(.05,-1,-.16),kE=(.03,-1,-.30))),(.60,{})])
# finais: chute giratório, marretada com as duas mãos, soco de corpo inteiro
golpe('f1',GM,[(0,{}),(.16,dict(gy=70,ty=30,tronco=12,cur=18,bE=(.30,-.66,.60),bD=(.30,-.66,.60),cE=(.10,-.90,.30),cD=(.10,-.90,.30),kD=(.04,-.90,-.50))),(.32,dict(gy=205,ty=36,tronco=16,rz=-10,cur=10,bE=(.60,-.60,.30),bD=(.80,-.40,.10),cE=(.05,-1,-.06),cD=(.05,-.40,.70),kD=(.03,-.60,-.40))),(.42,dict(gy=300,ty=-14,tronco=-14,rz=-14,cur=0,cab=0,bE=(.80,-.36,-.20),aE=(.60,-.40,.30),bD=(.95,-.10,-.30),aD=(.80,-.20,.10),cE=(.05,-1,-.12),kE=(.03,-1,-.30),cD=(.04,.26,1),kD=(.02,.28,1),pD=40)),(.50,dict(gy=326,ty=-20,tronco=-14,rz=-10,cur=0,cab=0,bE=(.80,-.36,-.20),aE=(.60,-.40,.30),bD=(.95,-.10,-.40),aD=(.80,-.20,.10),cE=(.05,-1,-.12),kE=(.03,-1,-.30),cD=(-.16,.24,1),kD=(-.24,.20,1),pD=40)),(.70,dict(gy=352,ty=0,cD=(.10,-.70,.46),kD=(.05,-.86,-.50))),(.90,dict(gy=360))])
golpe('f2',GU,[(0,{}),(.24,dict(ty=0,tronco=-16,cur=-26,cab=6,y=1.06,bE=(.12,.98,-.10),aE=(-.30,.50,-.80),bD=(.12,.98,-.10),aD=(-.30,.50,-.80),cE=(.08,-.80,.40),kE=(.04,-.60,-.86),cD=(.08,-.80,.40),kD=(.04,-.60,-.86))),(.32,dict(ty=0,tronco=-19,cur=-30,cab=6,y=1.08,bE=(.10,.98,-.18),aE=(-.32,.40,-.86),bD=(.10,.98,-.18),aD=(-.32,.40,-.86),cE=(.08,-.80,.40),kE=(.04,-.60,-.86),cD=(.08,-.80,.40),kD=(.04,-.60,-.86))),(.43,dict(ty=0,tronco=38,cur=30,cab=-34,y=.88,bE=(-.02,-.24,.97),aE=(-.20,-.20,.96),bD=(-.02,-.24,.97),aD=(-.20,-.20,.96),cE=(.10,-.70,.60),kE=(.04,-.90,-.50),cD=(.12,-1,-.36),kD=(.05,-.90,-.50))),(.54,dict(ty=0,tronco=46,cur=36,cab=-40,y=.84,bE=(.0,-.62,.78),aE=(-.18,-.66,.70),bD=(.0,-.62,.78),aD=(-.18,-.66,.70),cE=(.10,-.70,.60),kE=(.04,-.90,-.50),cD=(.12,-1,-.36),kD=(.05,-.90,-.50))),(.92,{})])
golpe('f3',GU,[(0,{}),(.26,dict(gy=-30,ty=-46,tronco=-4,cur=0,cab=0,bD=(.70,-.10,-.90),aD=(.10,.36,.90),bE=(.06,-.10,1),aE=(-.04,.10,1),cE=(.10,-.40,.92),kE=(.04,-.90,-.44),cD=(.10,-.98,-.20),kD=(.05,-.70,-.80))),(.34,dict(gy=-34,ty=-50,tronco=-6,cur=0,cab=0,bD=(.72,-.06,-.95),aD=(.12,.36,.90),bE=(.06,-.10,1),aE=(-.04,.10,1),cE=(.10,-.40,.92),kE=(.04,-.90,-.44),cD=(.10,-.98,-.20),kD=(.05,-.70,-.80))),(.44,dict(gy=30,ty=50,tronco=40,cur=6,cab=-34,bD=(.0,.06,1),aD=(-.08,.04,1),bE=(.60,-.60,-.70),aE=(.30,-.30,.40),cE=(.08,-.94,.20),kE=(.04,-.80,-.70),cD=(.08,-.90,-.62),kD=(.04,-.92,-.50),pD=60)),(.56,dict(gy=34,ty=54,tronco=44,cur=6,cab=-36,bD=(-.02,.06,1),aD=(-.10,.04,1),bE=(.62,-.60,-.74),aE=(.30,-.30,.40),cE=(.08,-.94,.20),kE=(.04,-.80,-.70),cD=(.08,-.90,-.62),kD=(.04,-.92,-.50),pD=60)),(.92,{})])
# finais novos. GB: pernas presas ao tronco (para os mortais e o corpo deitado)
GB={**GU,'mundo':0};EN=dict(bE=(.30,-.70,.62),aE=(-.10,-.50,.80),bD=(.30,-.70,.62),aD=(-.10,-.50,.80),cE=(.10,.40,1),kE=(.03,-1,-.40),cD=(.10,.40,1),kD=(.03,-1,-.40))
# mortal para a frente e calcanhar de cima para baixo
golpe('f4',GB,[(0,{}),(.10,dict(tronco=35,cur=24,**EN)),(.24,dict(tronco=205,cur=50,cab=20,y=1.10,**EN)),(.37,dict(tronco=330,cur=20,cab=0,y=1.12,bE=(.80,.10,.40),aE=(.60,.20,.60),bD=(.80,.10,.40),aD=(.60,.20,.60),cE=(.08,-.80,-.30),kE=(.03,-.70,-.80),cD=(.03,.72,.80),kD=(.02,.74,.74),pD=20)),(.46,dict(tronco=382,cur=26,cab=-20,y=.98,bE=(.80,-.10,-.50),aE=(.60,-.10,-.20),bD=(.80,-.10,-.50),aD=(.60,-.10,-.20),cE=(.08,-.80,-.40),kE=(.03,-.70,-.90),cD=(.02,-.34,1),kD=(.02,-.40,1),pD=0)),(.56,dict(tronco=390,cur=30,cab=-24,y=.92,bE=(.80,-.20,-.60),aE=(.60,-.10,-.20),bD=(.80,-.20,-.60),aD=(.60,-.10,-.20),cE=(.08,-.80,-.40),kE=(.03,-.70,-.90),cD=(.02,-.55,.92),kD=(.02,-.60,.90),pD=0)),(.93,dict(tronco=370))])
# mortal para trás com chute para o alto
golpe('f5',GB,[(0,{}),(.20,dict(tronco=30,cur=30,y=.78,bE=(.30,-.90,-.60),aE=(.10,-.70,.10),bD=(.30,-.90,-.60),aD=(.10,-.70,.10),cE=(.10,-.60,.70),kE=(.04,-.80,-.70),cD=(.10,-.60,.70),kD=(.04,-.80,-.70))),(.36,dict(tronco=-40,cur=-26,cab=16,y=1.06,bE=(.50,.80,.10),aE=(.40,.80,.10),bD=(.50,.80,.10),aD=(.40,.80,.10),cE=(.06,-1,.0),kE=(.03,-.80,-.40),cD=(.05,-.60,.80),kD=(.03,-.50,.85))),(.46,dict(tronco=-104,cur=-16,cab=20,y=1.16,bE=(.70,.60,.10),aE=(.60,.60,.20),bD=(.70,.60,.10),aD=(.60,.60,.20),cE=(.06,-.86,.40),kE=(.03,-.70,-.60),cD=(.03,-.04,1),kD=(.02,.0,1),pD=50)),(.62,dict(tronco=-215,cur=34,cab=24,y=1.14,**EN)),(.78,dict(tronco=-318,cur=20,cab=0,y=1.02,cE=(.10,-.70,.60),cD=(.10,-.90,.10))),(.93,dict(tronco=-350))])
# gancho que sobe em parafuso
golpe('f6',GM,[(0,{}),(.22,dict(gy=-40,ty=-34,tronco=26,cur=24,cab=-26,y=.72,bD=(.34,-.95,-.30),aD=(.10,-.60,.80),cE=(.14,-.50,.86),kE=(.05,-.86,-.66),cD=(.14,-.62,.60),kD=(.05,-.70,-.90))),(.38,dict(gy=120,ty=20,tronco=0,cur=-6,cab=-4,y=1.04,bD=(.06,.60,.70),aD=(-.04,1,.20),bE=(.30,-.90,.10),aE=(-.20,-.60,.60),cE=(.05,-1,.05),cD=(.05,-1,-.10))),(.46,dict(gy=230,ty=24,tronco=-6,cur=-12,cab=-14,y=1.22,bD=(.06,1,.20),aD=(-.02,1,.04),bE=(.26,-.96,.0),aE=(-.10,-.80,.40),cE=(.04,-1,.0),kE=(.03,-1,-.10),cD=(.06,-.70,.64),kD=(.03,-1,-.40),pE=50,pD=40)),(.66,dict(gy=325,ty=10,tronco=-6,cur=-10,cab=-10,y=1.20,bD=(.08,1,.10),aD=(-.02,1,.04),bE=(.40,-.90,.0),aE=(.10,-.80,.40),cE=(.04,-1,.0),kE=(.03,-1,-.16),cD=(.06,-.86,.40),kD=(.03,-1,-.40),pE=50,pD=40)),(.93,dict(gy=360))])
# dois pés no peito, corpo deitado no ar
golpe('f7',GB,[(0,{}),(.24,dict(tronco=-34,cur=34,cab=20,y=1.02,bE=(.50,-.60,.40),aE=(.20,-.30,.90),bD=(.50,-.60,.40),aD=(.20,-.30,.90),cE=(.08,.55,.90),kE=(.03,-.80,-.70),cD=(.08,.55,.90),kD=(.03,-.80,-.70))),(.34,dict(tronco=-52,cur=36,cab=24,y=1.04,bE=(.60,-.40,.40),aE=(.30,-.10,.90),bD=(.60,-.40,.40),aD=(.30,-.10,.90),cE=(.08,.62,.80),kE=(.03,-.74,-.70),cD=(.08,.62,.80),kD=(.03,-.74,-.70))),(.45,dict(tronco=-78,cur=-8,cab=22,y=1.02,bE=(.86,.30,-.10),aE=(.70,.60,.0),bD=(.86,.30,-.10),aD=(.70,.60,.0),cE=(.06,-1,.06),kE=(.02,-1,.05),cD=(.06,-1,.06),kD=(.02,-1,.05),pE=-10,pD=-10)),(.58,dict(tronco=-82,cur=-10,cab=24,y=1.0,bE=(.86,.40,-.10),aE=(.70,.70,.0),bD=(.86,.40,-.10),aD=(.70,.70,.0),cE=(.05,-1,.04),kE=(.02,-1,.03),cD=(.05,-1,.04),kD=(.02,-1,.03),pE=-10,pD=-10)),(.93,{})])
# martelo: gira com os dois braços abertos e acerta com as costas do punho
golpe('f8',GM,[(0,{}),(.18,dict(gy=-70,ty=-40,tronco=14,cur=14,y=.86,bD=(.40,-.60,.70),aD=(-.50,-.20,.70),bE=(.40,-.60,.70),aE=(-.50,-.20,.70),cE=(.16,-.70,.50),cD=(.16,-.90,.10))),(.34,dict(gy=120,ty=-30,tronco=8,cur=4,y=.98,bD=(1,-.10,.20),aD=(.70,.0,.60),bE=(1,-.10,.10),aE=(.90,-.10,.30),cE=(.08,-1,.06),cD=(.20,-.80,-.20),kD=(.10,-.70,-.70))),(.45,dict(gy=262,ty=-16,tronco=4,cur=0,y=1.0,rz=6,bD=(1,.05,.05),aD=(1,.05,.0),bE=(1,-.20,-.20),aE=(.90,-.20,.10),cE=(.10,-1,.10),cD=(.30,-.80,-.10),kD=(.16,-.80,-.60))),(.58,dict(gy=318,ty=-6,tronco=6,y=.98,bD=(1,.0,-.20),aD=(1,.0,-.20),bE=(1,-.20,-.10),aE=(.80,-.20,.30),cE=(.10,-1,.10),cD=(.26,-.86,.10),kD=(.12,-.80,-.50))),(.93,dict(gy=360))])
# palma dupla: junta tudo ao lado do quadril e empurra
golpe('f9',GU,[(0,{}),(.26,dict(gy=-30,ty=-44,tronco=16,cur=16,cab=-16,y=.80,bD=(.36,-.80,-.50),aD=(-.10,-.20,.90),bE=(-.30,-.70,.40),aE=(-.80,-.30,.30),mE=-50,mD=-50,cE=(.16,-.40,.92),kE=(.05,-.92,-.50),cD=(.18,-.90,-.20),kD=(.06,-.70,-.80))),(.36,dict(gy=-34,ty=-48,tronco=18,cur=18,cab=-18,y=.78,bD=(.38,-.80,-.56),aD=(-.10,-.20,.90),bE=(-.34,-.70,.36),aE=(-.86,-.30,.26),mE=-60,mD=-60,cE=(.16,-.40,.92),kE=(.05,-.92,-.50),cD=(.18,-.90,-.20),kD=(.06,-.70,-.80))),(.45,dict(gy=6,ty=4,tronco=26,cur=-6,cab=-22,y=.88,bD=(.04,.0,1),aD=(-.06,.06,1),bE=(.04,.0,1),aE=(-.06,.06,1),mE=-80,mD=-80,cE=(.10,-.50,.88),kE=(.04,-.96,-.30),cD=(.12,-.86,-.60),kD=(.05,-.88,-.50))),(.62,dict(gy=8,ty=4,tronco=29,cur=-8,cab=-24,y=.87,bD=(.03,.02,1),aD=(-.05,.08,1),bE=(.03,.02,1),aE=(-.05,.08,1),mE=-80,mD=-80,cE=(.10,-.50,.88),kE=(.04,-.96,-.30),cD=(.12,-.86,-.62),kD=(.05,-.88,-.52))),(.93,{})])
# joelhada voadora: puxa com os braços e sobe
golpe('f10',GM,[(0,{}),(.24,dict(gy=-10,ty=10,tronco=24,cur=16,cab=-20,y=.80,bE=(.30,.50,.90),aE=(.10,.60,.80),bD=(.30,.50,.90),aD=(.10,.60,.80),cE=(.12,-.60,.80),kE=(.04,-.80,-.60),cD=(.12,-.94,-.40),kD=(.05,-.60,-.90))),(.45,dict(gy=10,ty=-14,tronco=-10,cur=30,cab=4,y=1.18,bE=(.40,-.60,.20),aE=(.10,-.20,.90),bD=(.40,-.60,.20),aD=(.10,-.20,.90),cE=(.05,-1,-.24),kE=(.03,-.90,-.60),pE=50,cD=(.04,.50,1),kD=(.02,-.80,-.30),pD=50)),(.58,dict(gy=12,ty=-16,tronco=-14,cur=30,cab=4,y=1.20,bE=(.44,-.70,.0),aE=(.14,-.30,.90),bD=(.44,-.70,.0),aD=(.14,-.30,.90),cE=(.05,-1,-.28),kE=(.03,-.90,-.60),pE=50,cD=(.04,.62,.90),kD=(.02,-.80,-.20),pD=50)),(.93,{})])
# cotovelo girando
golpe('f11',GM,[(0,{}),(.20,dict(gy=60,ty=36,tronco=14,cur=14,y=.88,bD=(.30,-.20,.90),aD=(-.90,.20,.30),bE=(.20,-.20,.90),aE=(-.90,.0,.30),cE=(.12,-.80,.40),cD=(.12,-.80,.40))),(.36,dict(gy=210,ty=10,tronco=10,cur=6,y=.98,bD=(.80,.0,.60),aD=(-.80,.10,.60),bE=(.70,-.40,.40),aE=(-.30,-.10,.90),cE=(.08,-1,.10),cD=(.20,-.70,.20),kD=(.08,-.70,-.70))),(.45,dict(gy=300,ty=-26,tronco=8,cur=0,rz=-8,y=1.0,bD=(1,.06,.20),aD=(-.90,.16,.30),bE=(.60,-.50,-.20),aE=(.10,-.10,.90),cE=(.12,-.90,.30),cD=(.24,-.86,-.10),kD=(.10,-.80,-.56))),(.58,dict(gy=332,ty=-20,tronco=10,cur=4,rz=-6,y=.98,bD=(1,.0,.0),aD=(-.90,.10,.30),bE=(.60,-.50,-.10),aE=(.10,-.10,.90),cE=(.12,-.90,.30),cD=(.24,-.86,.0),kD=(.10,-.80,-.56))),(.93,dict(gy=360))])
# broca: corpo deitado, punhos à frente, girando em volta de si mesmo
golpe('f12',GB,[(0,{}),(.20,dict(tronco=40,cur=24,cab=-20,gir=-60,y=.92,**EN)),(.34,dict(tronco=80,cur=-6,cab=-44,gir=130,y=1.0,bE=(.10,1,.20),aE=(-.10,1,.10),bD=(.10,1,.20),aD=(-.10,1,.10),cE=(.05,-1,.0),kE=(.03,-1,-.10),cD=(.05,-1,.0),kD=(.03,-1,-.10),pE=58,pD=58)),(.45,dict(tronco=84,cur=-8,cab=-46,gir=400,y=1.0,bE=(.06,1,.14),aE=(-.08,1,.06),bD=(.06,1,.14),aD=(-.08,1,.06),cE=(.04,-1,-.02),kE=(.03,-1,-.08),cD=(.04,-1,-.02),kD=(.03,-1,-.08),pE=60,pD=60)),(.66,dict(tronco=80,cur=-6,cab=-40,gir=640,y=1.0,bE=(.10,1,.20),aE=(-.10,1,.10),bD=(.10,1,.20),aD=(-.10,1,.10),cE=(.05,-1,.0),kE=(.03,-1,-.16),cD=(.05,-1,.0),kD=(.03,-1,-.30),pE=56,pD=56)),(.80,dict(tronco=40,cur=10,cab=-20,gir=708,y=.96)),(.93,dict(gir=720))])
# versões espelhadas de todos os golpes
_g=golpe
for _n,_b,_c in list(GRAV):
    if _n[0] in 'gf' and _n[1:].isdigit():
        _tr=lambda d:{(k[:-1]+('D' if k[-1]=='E' else 'E') if k[-1] in 'ED' else k):(-v if k in('gy','ty','rz','gir') else v) for k,v in d.items()}
        _g(_n+'e',_tr(_b),[(t,_tr(c)) for t,c in _c])
pose('cai2',-22,-10,18,ty=14,bE=(.80,.20,.36),aE=(.50,.50,.60),bD=(.90,-.20,-.10),aD=(.60,.30,.40),cE=(.16,-.60,.80),kE=(.08,-.90,-.30),cD=(.14,-.94,-.10),kD=(.05,-.60,-.86),pE=30,pD=40)
pose('cai3',34,14,-26,ty=-18,rz=8,bE=(.70,-.40,.50),aE=(.40,-.10,.90),bD=(.86,-.10,-.40),aD=(.60,.10,.20),cE=(.20,-.90,.30),kE=(.08,-.80,-.70),cD=(.14,-.50,.70),kD=(.05,-.90,-.50),pE=36,pD=24)
# investida com o braço armado e apanhar
pose('arma',58,-8,-40,gy=-12,ty=-26,bD=(.60,-.30,-.90),aD=(.10,.20,.96),bE=(.10,.30,.95),aE=(-.06,.30,.95),cE=(.08,-.80,.56),kE=(.04,-.80,-.62),cD=(.05,-1,-.10),kD=(.04,-1,-.34),pE=50,pD=58)
golpe('apanha',GU,[(0,{}),(.08,dict(tronco=-20,cur=-26,cab=30,ty=22,bE=(.80,-.40,.40),aE=(.40,.10,.90),bD=(.86,-.36,.10),aD=(.50,-.10,.80),cE=(.10,-.40,.90),kE=(.04,-.90,-.30),cD=(.10,-.60,.70),kD=(.05,-.90,-.40))),(.20,dict(tronco=-8,cur=16,cab=-10,ty=14,bE=(.60,-.70,.30),aE=(.10,.10,.95),bD=(.64,-.76,.10),aD=(.10,.10,.95),cE=(.10,-.56,.80),cD=(.10,-.80,.44))),(.45,{})])
# caído: de quatro no chão e com um joelho no chão, mão apoiada
pose('quatro',74,16,-10,mundo=1,y=.47,bE=(.16,-1,.16),aE=(.10,-1,.10),bD=(.16,-1,.10),aD=(.10,-1,.06),mE=-60,mD=-60,cE=(.10,-1,.10),kE=(.05,-.06,-1),cD=(.10,-1,.02),kD=(.05,-.06,-1),pE=40,pD=40)
pose('joelho',44,34,16,mundo=1,y=.50,ty=16,bE=(.16,-.74,.64),aE=(-.22,-.30,.90),bD=(.14,-1,.26),aD=(.06,-1,.12),mD=-55,cE=(.16,.07,1),kE=(.04,-1,-.10),cD=(.12,-1,.10),kD=(.04,-.05,-1),pD=36)
# sentado: coxa na horizontal, canela na vertical, mãos nas coxas (o jogo põe o quadril na altura do assento)
pose('senta',-6,14,4,y=.55,bE=(.18,-1,.30),aE=(-.10,-.42,1),bD=(.18,-1,.30),aD=(-.10,-.42,1),mE=18,mD=18,cE=(.16,-.10,1),kE=(.03,-1,.06),cD=(.16,-.10,1),kD=(.03,-1,.02),pE=-2,pD=-2)
pose('senta2',4,24,-2,y=.55,bE=(.22,-.86,.62),aE=(-.16,-.42,.98),bD=(.22,-.86,.62),aD=(-.16,-.42,.98),mE=10,mD=10,cE=(.26,-.08,1),kE=(.0,-1,-.06),cD=(.26,-.08,1),kD=(.0,-1,.14),pE=0,pD=0)
pose('beira',30,22,-34,y=.50,bE=(.30,-1,.55),aE=(-.05,-1,.30),bD=(.40,-1,.10),aD=(-.05,-.75,.65),mE=-20,mD=10,cE=(.40,.12,1),kE=(.0,-1,-.30),cD=(.42,-.30,1),kD=(.05,-.80,-.85),pE=8,pD=42)
buf=bytearray();cab={'nb':NB,'dt':DT,'c':{}}
for k,c in CL.items():
    o=len(buf);buf+=np.round(c['q']*32767).astype('<i2').tobytes();o2=len(buf);buf+=c['p'].astype('<f4').tobytes();cab['c'][k]=dict(n=len(c['q']),l=c['laco'],v=c['vel'],q=o,p=o2)
h=json.dumps(cab,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'{SAI}/mov.bin','wb').write(struct.pack('<I',len(h))+h+buf);print(len(buf)//1024,'KB')
