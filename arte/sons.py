#!/usr/bin/env python3
"""Pacote de sons da amostra -> amostra/arte/sons.bin
Uso: python3 -I arte/sons.py PASTA_JOGO PASTA_SFX
 PASTA_JOGO = game-sound-effects/package/public/sounds (npm, sons CC0 de Kenney, OpenGameArt e FSD50K)
 PASTA_SFX  = @fastmotion/sfx/package/sounds (npm, sons CC0)
A trilha e o zumbido das abelhas são compostos aqui. Precisa de numpy, scipy e ffmpeg."""
import sys,os,subprocess,json,struct,tempfile
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
J,F=sys.argv[1:3];R=44100;AQ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','amostra','arte','sons.bin')
rng=np.random.default_rng(7)
def le(f):
    p=f'{J}/{f}.mp3'
    if not os.path.exists(p):p=f'{F}/{f}.flac'
    if not os.path.exists(p):sys.exit('FALTA: '+f)
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def fil(x,t,f,n=2):return sosfilt(butter(n,f,t,fs=R,output='sos'),x)
def apara(x,mx=None):
    a=np.abs(x);l=a.max()*.02;i=np.flatnonzero(a>l);x=x[max(0,i[0]-60):i[-1]+400]
    if mx and len(x)>mx*R:x=x[:int(mx*R)].copy()
    n=min(len(x)//4,int(.05*R));x=x.copy();x[-n:]*=np.linspace(1,0,n)**2;return x
def pico(x,v=.8):return x*v/np.abs(x).max()
def laco(x,s,ini=.3,rms=.12,cruza=1.0):
    """laço sem emenda: cruza o fim com o começo; sobra .12 s no fim para o recuo do mp3"""
    x=x[int(ini*R):];L=int(s*R);C=int(cruza*R);x=x[:L+C];L=len(x)-C;y=x[:L].copy();t=np.linspace(0,1,C)
    y[:C]=y[:C]*np.sin(t*np.pi/2)+x[L:]*np.cos(t*np.pi/2);return cheio(y,rms)
def cheio(y,rms):
    y=y*rms/np.sqrt((y**2).mean());p=np.abs(y).max()
    if p>.9:y=np.tanh(y/.9)*.9
    return y
S={}
def um(k,*fs,mx=None,v=.8,f=None):
    for i,n in enumerate(fs):
        x=apara(le(n),mx);x=f(x) if f else x;S[f'{k}{i}']=(pico(x,v),0)
K='impact-sounds/';O='opengameart/';Z='freesound/';C='sci-fi-sounds/'
for a,b in(('asf','concrete'),('gra','grass'),('nev','snow'),('mad','wood')):um('p_'+a,*[f'{K}footstep_{b}_00{i}'for i in range(5)])
um('soco',*[f'{K}impactPunch_heavy_00{i}'for i in range(4)]);um('metal',*[f'{K}impactMetal_heavy_00{i}'for i in range(4)],f'{C}impactMetal_002')
um('baque',*[f'{K}impactSoft_heavy_00{i}'for i in range(3)]);um('pedra',O+'ground_slam-1',O+'ground_slam-4',C+'explosionCrunch_000')
um('vidro',K+'impactGlass_heavy_001',K+'impactGlass_heavy_004',K+'impactGlass_medium_002',Z+'porcelain-2');um('caco',K+'impactGlass_light_000',K+'impactGlass_light_002',K+'impactGlass_light_003')
um('bum',C+'explosionCrunch_003',C+'explosionCrunch_004',C+'lowFrequency_explosion_000');um('grave','booms-and-bass/boom-hit-strong','cinematic-hits/cinematic-drum-big','cinematic-hits/cinematic-slam-big')
um('ar','whooshes/whoosh-fast-medium','whooshes/whoosh-medium-hard','whooshes/whoosh-slow-hard','whooshes/whoosh-medium-soft','swishes-and-zips/swish-medium')
um('pano','rpg-audio/cloth1','rpg-audio/cloth2','rpg-audio/cloth3','foley/foley-fabric-slide');um('tiro',C+'laserSmall_001',C+'laserSmall_003');um('campo',C+'forceField_001')
um('trov',O+'thunder-1','cinematic-hits/cinematic-thunder-massive',mx=5);um('agua',O+'splash-1',O+'splash-3',O+'splash-5');um('asa',O+'wing_flap-1',O+'wing_flap-2')
um('galo',Z+'rooster-1',mx=2.4);um('gali',Z+'chicken-1',Z+'chicken-2',Z+'chicken-3');um('cao',O+'dog-1',O+'dog-2',O+'dog-5');um('vaca',O+'cow-1');um('sapo',O+'frog-1',O+'frog-2');um('coruja',Z+'owl-2',mx=3)
um('folha',O+'leaves-1',O+'leaves-3',O+'leaves-5');um('rega',O+'sprinkle-1',mx=1.4);um('buz',O+'car_horn-1',f=lambda x:fil(x,'low',1500));um('partida',O+'car_start-1');um('ranger','rpg-audio/creak1','rpg-audio/creak2')
um('cor',O+'heartbeat-1');um('desl','digital/digital-power-down');um('liga','digital/digital-power-up');um('brilho','shimmers/shimmer-long-soft','shimmers/shimmer-medium-bright');um('radio','digital/digital-blip-subtle');um('toque','interface/click-tap-soft');um('sinal','notifications/notification-success-soft')
um('susto',Z+'gasp-1',v=.5)
def L_(k,x):S[k]=(x,1)
L_('transito',laco(le(Z+'traffic-3'),9.5,1.5));L_('chuva',laco(le(O+'rain-2'),8,.6));L_('rio',laco(le(O+'water_flow-2'),6.5,.5));L_('mata',laco(fil(le(O+'forest-1'),'high',500),12.5,.5,.07));L_('grilo',laco(le(O+'crickets-2'),12.5,.5,.06))
L_('vento',laco(le(O+'wind-4'),12,1));L_('fogo',laco(le(O+'campfire-1'),9,1));L_('povo',laco(le(O+'crowd-1'),12,1));L_('motor',laco(le(Z+'generator-2'),5,2))
# abelha-robô: asas (dente de serra que treme) e um fio de motor
n=3*R;t=np.arange(n)/R;ph=lambda f,d,r:2*np.pi*(f*t+d*np.sin(2*np.pi*r*t)/r/2/np.pi*1)
w=sum(np.sin(k*ph(174,9,7)+k)/k**.8 for k in range(1,16))+.6*sum(np.sin(k*ph(181,7,5))/k for k in range(1,12))
w*=.75+.25*np.sin(2*np.pi*29*t);w+=.35*np.sin(ph(1392,30,3))+.18*np.sin(ph(2088,40,4));L_('abelha',cheio(fil(w,'low',3800),.15))
# ---- trilha: 8 compassos, 80 bpm, ré menor; três camadas que somam conforme a tensão, mais a viola do vale
B=60/80;N=int(8*4*B*R);T8=8*4*B
hz=lambda m:440*2**((m-69)/12)
AC=[(38,[62,65,69,72]),(34,[62,65,70,74]),(41,[60,65,69,72]),(36,[60,64,67,72]),(38,[62,65,69,76]),(34,[62,65,70,74]),(43,[62,67,70,74]),(45,[61,64,69,73])]
def poe(y,x,at,g=1.):
    i=int(at*R)%N;k=np.arange(len(x));np.add.at(y,(i+k)%N,x*g)# o que passa do fim volta para o começo: laço perfeito
def env(n,a,r):
    e=np.ones(n);A=int(a*R);D=min(int(r*R),n);e[:A]=np.linspace(0,1,A)**1.5;e[-D:]*=np.linspace(1,0,D)**1.5;return e
def corda(f,d,a=.35,r=.9,br=1800):
    n=int((d+r)*R);t=np.arange(n)/R;x=np.zeros(n)
    for c in(-7,-2,3,8):
        g=f*2**(c/1200);v=2*np.pi*g*t+.0035*g*np.sin(2*np.pi*(4.7+c*.05)*t+c)/1.0+rng.random()*6
        x+=sum(np.sin(k*v)/k for k in range(1,max(2,int(min(18,9000/g)))))
    return fil(x*env(n,a,r),'low',br)/6
def piano(f,d=2.6,g=1):
    n=int(d*R);t=np.arange(n)/R;x=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(1.1+k*.8)*(f/300)**.35)/k**1.5 for k in range(1,9));x[:200]*=np.linspace(0,1,200);h=fil(rng.normal(size=n),'low',900)*np.exp(-t*60)*.10
    x[-2000:]*=np.linspace(1,0,2000);return(x+h)*g*.5
def viola(f,d=2.2,g=1,br=.45):# Karplus-Strong
    n=int(d*R);p=int(R/f);b=fil(rng.uniform(-1,1,p),'low',3800);y=np.zeros(n);y[:p]=b
    for i in range(p,n,p):
        s=y[i-p:i];q=.5*(s+np.roll(s,1))*br+s*(1-br);m=min(p,n-i);y[i:i+m]=(q*.9965)[:m]
    y[-3000:]*=np.linspace(1,0,3000);return fil(y,'high',90)*g
ir=rng.normal(size=int(2.4*R))*np.exp(-np.arange(int(2.4*R))/R*2.6);ir=fil(fil(ir,'low',3600),'high',220);ir/=np.sqrt((ir**2).sum())
def sala(y,k):
    w=fftconvolve(np.concatenate([y,y]),ir)[N:2*N];return y+w*k
# calma: cordas longas e piano esparso
y=np.zeros(N)
for i,(b,ac) in enumerate(AC):
    for m in ac[:3]:poe(y,corda(hz(m-12 if m>67 else m),4*B,.9,1.3,1900),i*4*B,.17)
    poe(y,corda(hz(b),4*B,.6,1.2,420),i*4*B,.30)
mel=[(0,81),(1.5,77),(3,76),(4,74),(7,77),(8,79),(10,77),(11,76),(12,72),(14,74),(16,81),(17.5,84),(19,81),(20,82),(23,77),(24,79),(25.5,82),(27,81),(28,76),(30,73)]
for at,m in mel:poe(y,piano(hz(m),2.8),at*B,.60)
for i,(b,ac) in enumerate(AC):poe(y,piano(hz(b+12),3),i*4*B,.30)
L_('m_calma',cheio(sala(y,.45),.10))
# tensão: cordas curtas em colcheias e baixo que pulsa
y=np.zeros(N)
for i,(b,ac) in enumerate(AC):
    for k in range(8):
        m=[ac[0],ac[2],ac[1],ac[2],ac[3],ac[2],ac[1],ac[2]][k];poe(y,corda(hz(m),.10,.018,.20,3800),(i*4+k*.5)*B,(.5 if k%4==0 else .34))
    for k in(0,1.5,3):poe(y,corda(hz(b),.35,.02,.4,520),(i*4+k)*B,.75)
    poe(y,corda(hz(ac[1]+12),4*B,1.4,1.2,2600),i*4*B,.10)
L_('m_tensa',cheio(sala(y,.30),.11))
# ação: tambores, metais graves
y=np.zeros(N)
def tambor(f,d,g):
    n=int(d*R);t=np.arange(n)/R;return(np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*30))/30))*np.exp(-t*5/d)+fil(rng.normal(size=n),'low',1400)*np.exp(-t*45)*.5)*g
for i in range(8):
    for k,f,g in((0,52,1),(.75,74,.45),(1.5,52,.7),(2,60,.85),(2.75,74,.45),(3.25,74,.5),(3.5,60,.65)):poe(y,tambor(f,.7,g),(i*4+k)*B,.9)
    if i%4==3:
        for k in range(4):poe(y,tambor(84-k*6,.4,.55),(i*4+3+k*.25)*B,.8)
    for k in range(16):n=int(.05*R);poe(y,fil(rng.normal(size=n),'high',6000)*np.exp(-np.arange(n)/R*90),(i*4+k*.25)*B,.10 if k%2 else .17)
    b,ac=AC[i]
    for m in(b,b+12,ac[2]-12):poe(y,np.tanh(corda(hz(m),1.1*B,.05,.6,1700)*2.2),(i*4)*B,.30);poe(y,np.tanh(corda(hz(m),.5*B,.04,.3,1100)*2.2),(i*4+2.5)*B,.22)
L_('m_acao',cheio(sala(y,.22),.12))
# vale: viola caipira dedilhada em ré maior, com cordas ao fundo
y=np.zeros(N);AV=[(38,[62,66,69,74]),(43,[62,67,71,74]),(38,[62,66,69,74]),(45,[61,64,69,73]),(47,[62,66,71,74]),(43,[62,67,71,74]),(45,[61,64,69,76]),(38,[62,66,69,74])]
for i,(b,ac) in enumerate(AV):
    poe(y,viola(hz(b+12),3),i*4*B,.75);poe(y,viola(hz(b+19),2.4),(i*4+2)*B,.5)
    for k,j in enumerate((0,2,3,1,2,3,2,1)):
        if k==0:continue
        poe(y,viola(hz(ac[j]),2.0),(i*4+k*.5+(.012 if k%2 else 0))*B,.42+.10*rng.random())
    for m in ac[:3]:poe(y,corda(hz(m),4*B,1.2,1.4,900),i*4*B,.07)
for at,m in((2,78),(3,81),(4,83),(6.5,81),(8,78),(12,76),(14,73),(16,78),(18,81),(20,83),(22,86),(24,85),(26,81),(28,78)):poe(y,viola(hz(m),2.4,1,.3),at*B,.55)
L_('m_vale',cheio(sala(y,.30),.10))
# ---- junta tudo
D=b'';I={}
with tempfile.TemporaryDirectory() as d:
    for k,(x,l) in S.items():
        a=len(x)/R
        if l:x=np.concatenate([x,x[:int(.25*R)]])
        p=d+'/a.mp3';br='96k' if k.startswith('m_') else '72k' if l else '80k'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,'-map_metadata','-1',p],input=x.astype(np.float32).tobytes(),check=True)
        b=open(p,'rb').read();I[k]=[len(D),len(b)]+([round(a,5)] if l else []);D+=b
h=json.dumps(I,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(AQ,'wb').write(struct.pack('<I',len(h))+h+D);print(len(S),'sons',round(len(D)/1e6,2),'MB',round(sum(len(x)for x,_ in S.values())/R),'s')
