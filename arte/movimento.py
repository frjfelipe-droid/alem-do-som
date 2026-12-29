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
def pose(nome,tronco=0,cur=0,cab=0,rx=0,y=.95,**d):
    """tronco: inclinação do quadril; cur: curva da coluna; cab: cabeça; d: bE bE2 mE pE pE2 fE (E/D) direções no espaço do corpo"""
    W=[None]*NB;W[0]=R.from_euler('x',tronco,degrees=True);W[1]=W[0]*R.from_euler('x',cur*.5,degrees=True);W[2]=W[1]*R.from_euler('x',cur*.5,degrees=True);W[3]=W[2]*R.from_euler('x',cab*.4,degrees=True);W[4]=W[3]*R.from_euler('x',cab*.6,degrees=True)
    for s,o,p,x in(('E',5,13,1),('D',9,17,-1)):
        def di(k,pad):v=np.array(d.get(k+s,pad),float);v[0]*=x;return v
        u=di('b',(.25,-1,.05));W[o]=W[2]*mini(np.array([x*1.,0,0]),np.array([x*1.,max(-.1,u[1]*.35/np.linalg.norm(u)),u[2]*.25/np.linalg.norm(u)]))
        a=J[o+2]-J[o+1];W[o+1]=W[2]*mini(a,u);a2=J[o+3]-J[o+2];v=di('a',u*[x,1,1]);W[o+2]=W[2]*mini(u,v)*mini(a,u) if True else 0
        W[o+2]=W[2]*mini((mini(a,u)).apply(a2),v)*mini(a,u);W[o+3]=W[o+2]*R.from_euler('x',d.get('m'+s,0),degrees=True)
        c=di('c',(.03,-1,0));l=J[p+1]-J[p];W[p]=W[0]*mini(l,c);l2=J[p+2]-J[p+1];k=di('k',c*[x,1,1]);W[p+1]=W[0]*mini(mini(l,c).apply(l2),k)*mini(l,c);W[p+2]=W[p+1]*R.from_euler('x',d.get('p'+s,0),degrees=True);W[p+3]=W[p+2]*R.from_euler('x',d.get('t'+s,0),degrees=True)
    Q=[R.from_quat(q.as_quat()[None]) for q in locais(W)];grava(nome,Q,np.array([[0,y,0]]),0,0,0)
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
# sentado: coxa na horizontal, canela na vertical, mãos nas coxas (o jogo põe o quadril na altura do assento)
pose('senta',-6,14,4,y=.55,bE=(.18,-1,.30),aE=(-.10,-.42,1),bD=(.18,-1,.30),aD=(-.10,-.42,1),mE=18,mD=18,cE=(.16,-.10,1),kE=(.03,-1,.06),cD=(.16,-.10,1),kD=(.03,-1,.02),pE=-2,pD=-2)
pose('senta2',4,24,-2,y=.55,bE=(.22,-.86,.62),aE=(-.16,-.42,.98),bD=(.22,-.86,.62),aD=(-.16,-.42,.98),mE=10,mD=10,cE=(.26,-.08,1),kE=(.0,-1,-.06),cD=(.26,-.08,1),kD=(.0,-1,.14),pE=0,pD=0)
pose('beira',30,22,-34,y=.50,bE=(.30,-1,.55),aE=(-.05,-1,.30),bD=(.40,-1,.10),aD=(-.05,-.75,.65),mE=-20,mD=10,cE=(.40,.12,1),kE=(.0,-1,-.30),cD=(.42,-.30,1),kD=(.05,-.80,-.85),pE=8,pD=42)
buf=bytearray();cab={'nb':NB,'dt':DT,'c':{}}
for k,c in CL.items():
    o=len(buf);buf+=np.round(c['q']*32767).astype('<i2').tobytes();o2=len(buf);buf+=c['p'].astype('<f4').tobytes();cab['c'][k]=dict(n=len(c['q']),l=c['laco'],v=c['vel'],q=o,p=o2)
h=json.dumps(cab,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'{SAI}/mov.bin','wb').write(struct.pack('<I',len(h))+h+buf);print(len(buf)//1024,'KB')
