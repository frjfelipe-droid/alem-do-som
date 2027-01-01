# trilha do trailer com narração (cortes4.py): quase nada no começo, cala para a voz, bate junto com cada corte, para antes do nome. VOZ=narração.wav musica4.py saida.wav
import os,sys
A_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,A_)
from cortes4 import I as Q,L as LL,N as NQ,VO
src=open(A_+'/musica.py').read();ini,resto=src.split('# A 0-5',1);exec(ini.replace('T=72',f'T={NQ}/25'))
ost=resto.split('# B 6-11',1)[0];exec(ost[ost.index('def ostinato'):]);exec(resto[resto.index('def soco'):resto.index("for l in os.environ")])
m2=open(A_+'/musica2.py').read();exec(m2[m2.index('q_=lambda'):m2.index('# ---- 1')])
kq=lambda f:q_(f)/C
def chuva(a,b,v):
    n=int(q_(b-a)*R);x=filt(rg.standard_normal(n),[700,6500],'band')*env(n,1.2,.5)
    for p in(-.7,.7):poe(np.roll(x,int(900*(p>0))),q_(a),v,p,.3)
    for i in range(int(q_(b-a)*9)):
        m=int(.03*R);t=q_(a)+rg.random()*q_(b-a);poe(np.sin(2*np.pi*(900+1800*rg.random())*np.arange(m)/R)*np.exp(-np.arange(m)/R*160),t,v*.9*rg.random(),rg.random()*1.6-.8,.3)
def fogo(a,b,v):
    n=int(q_(b-a)*R);poe(filt(rg.standard_normal(n),[60,420],'band')*env(n,.5,.4)*(1+.5*np.sin(np.arange(n)/R*5.1)),q_(a),v*1.6,0,.3)
    for i in range(int(q_(b-a)*14)):
        m=int(.012*R);poe(rg.standard_normal(m)*np.exp(-np.arange(m)/R*400),q_(a)+rg.random()*q_(b-a),v*1.4*rg.random()**2,rg.random()*1.6-.8,.4)
def acorde(a,f,d,v,met=0):
    t=q_(f);cordas(a[0]-12,t,d,.16*v,.3,.6,500)
    for m,p in zip(a,(-.5,0,.5)):
        cordas(m+12,t,d,.06*v,.4,.6,2400,p);coro(m+12,t,d,.06*v,-p)
        if met:metal(m,t,d*.95,.10*v,p)
def melodia(f,notas,v):
    for dd,m,d in notas:
        metal(m-12,q_(f+dd),q_(d),.13*v,-.1,.03);cordas(m,q_(f+dd),q_(d),.10*v,.06,.3,4000,.25);coro(m-12,q_(f+dd),q_(d),.06*v)

E=Q
def compasso(f,v,cheio=1):# 60 quadros de bateria de luta: grave no 1 e no 3, resposta no meio
    for j,(a,p) in enumerate(((1,52),(0,0),(.45,72),(.7,58),(0,0),(.9,54),(.45,76),(.6,62))):
        if a and (cheio or j in(0,5)):tambor(q_(f+j*7.5),a*v,p,.9,.22*(-1)**j)
# ---- caído na chuva
f=Q['ch1'];cordas(26,q_(f),q_(185),.14,2.2,.5,260);coracao(f+24,5,.36,17);reverso(Q['k1'],1.2,.30)
for d,m in((8,62),(60,65),(120,57)):pano(m,q_(f+d),.22,4.5,.1)
# ---- todo poder tem um preço
f=Q['m1'];braam(f,.9,26,2.4)
for i,a in enumerate((D,Bb)):ostinato(kq(f+i*60),a,.07+.04*i);acorde(a,f+i*60,2.4,.6+.3*i)
melodia(Q['m2'],((0,74,55),),.8);braam(Q['m2'],.55,22,1.6);batida(Q['k2'],.8)
f=Q['id'];cordas(38,q_(f),q_(78),.11,.8,.5,420);pano(77,q_(f+6),.22,3.6);pano(76,q_(f+42),.22,3.6);reverso(Q['ru'],.9,.36)
f=Q['ru'];braam(f,.95,25,2.3);acorde(A,f,2.6,.8);f=Q['c1'];cordas(26,q_(f),q_(52),.16,.4,.2,320);coracao(f+2,1,.6,15);sobe(q_(f),q_(50),.34);reverso(Q['ronin'],.8,.42)
# ---- os inimigos: um corte, uma pancada; entra a batida
for i,(k,m) in enumerate(zip(('ronin','brasa','justo','zangao','masc','regente','senti'),(26,26,22,22,25,25,21))):
    f=Q[k];braam(f,.85+.06*i,m,1.4);ostinato(kq(f),(m+24,m+27,m+31),.11+.014*i,);cordas(m+43,q_(f),q_(44),.03+.007*i,.3,.15,3000,.3)
    for j,a in enumerate((.6,.25,.45,.5,.25,.5)):tambor(q_(f+j*7.5),a*(1+.05*i),(56,78,70,58,78,64)[j],.7,.28*(-1)**j)
f=Q['c2'];cordas(26,q_(f),q_(42),.17,.1,.1,320);sobe(q_(f),q_(42),.42)
# ---- correm
f=Q['r1'];braam(f,1.05,26,1.8);PR=(D,Bb,A)
for i in range(3):
    if f+i*45<Q['ab1']-4:ostinato(kq(f+i*45),PR[i],.18);acorde(PR[i],f+i*45,1.8,.95)
for i in range(18):tambor(q_(f+i*7.5),.22+.34*(i%4==0),84 if i%4 else 58,.4,.35*(-1)**i)
braam(Q['r3'],1,22,1.9)
# ---- esperança
f=Q['ab1'];PR=(Bb,F,Cc,D,Bb)
for i,a in enumerate(PR):acorde(a,f+i*52,2.3,.34+.13*i)
for i,m in enumerate((74,77,81,79,77,81,84,82,81,86)):pano(m,q_(f+2+i*26),.23,3.4,.12*(-1)**i)
for i,k in enumerate(('ab2','ab3','tr','am')):tambor(q_(Q[k]),.30+.1*i,58,1.2)
melodia(Q['tr'],((0,77,48),(50,81,56)),.7);reverso(Q['k4'],.8,.34);batida(Q['k4'],.9)
# ---- tempos difíceis: a luta
f=Q['cg1'];cordas(26,q_(f),q_(108),.16,.5,.2,320);ostinato(kq(f),D,.10);ostinato(kq(f+55),Bb,.16)
for i in range(7):tambor(q_(f+i*15),.35+.07*i,54,1,.2*(-1)**i)
reverso(Q['sam'],.9,.5);f=Q['sam']
for i,(k,a) in enumerate(zip(('sam','neb','sent'),(D,Bb,Cc))):
    g=Q[k];ostinato(kq(g),a,.21);acorde(a,g,LL[k]/25,1.2,1);braam(g,1.05+.06*i,a[0]-24 if a[0]>45 else 26,1.3);prato(q_(g),.14)
compasso(f,1.05);compasso(f+60,1.1);melodia(f,((0,74,42),(45,82,42),(90,79,28)),1.1);braam(Q['soco'],.7,25,.8);reverso(Q['soco']+22,.6,.3)
# ---- precisamos encontrar força: só um fio de som
f=Q['c3'];cordas(38,q_(f),q_(86),.09,1,.3,420);coracao(f+4,3,.5,14)
for d,m in((8,62),(38,65),(64,69)):pano(m,q_(f+d),.2,3.6)
sobe(q_(f+40),q_(48),.40)
# ---- juntos: o tema inteiro, um lugar a cada pancada
f=Q['fazenda'];PR=(D,Bb,F,Cc,Bb,A)
for i,(k,a) in enumerate(zip(('fazenda','campus','campo','vila','represa','cidade'),PR)):
    g=Q[k];ostinato(kq(g),a,.16);acorde(a,g,LL[k]/25+.1,1.15,1);prato(q_(g),.09);braam(g,.5+.08*i,a[0]-24 if a[0]>45 else a[0]-12,1.1)
    for j,v in((0,.7),(8.5,.35),(17,.5),(25.5,.55)):tambor(q_(g+j),v,58,.9,.2*(-1)**int(j))
melodia(f,((0,74,34),(36,77,34),(70,81,66),(138,82,34),(172,81,32)),1.1)
f=Q['tel'];cordas(38,q_(f),q_(118),.10,.4,.5,420)
for i,m in enumerate((81,77,74,69,77)):pano(m,q_(f+4+i*23),.25,3.6,.1*(-1)**i)
for i,a in enumerate((Bb,F)):acorde(a,f+2+i*56,2.4,.45+.15*i)
reverso(Q['k6'],.8,.25);batida(Q['k6'],.7)
# ---- o fim da câmera lenta: a energia sai no quadro 225 da cena
f=Q['c4'];B0=f+95;cordas(26,q_(f),q_(90),.15,.5,.1,340);coracao(f+2,3,.6,14);sobe(q_(f+20),q_(62),.5)
for i in range(10):tambor(q_(f+44+i*4),.16+.06*i,86,.35)
braam(B0,1.5,26,3);prato(q_(B0),.2,3.2);acorde(D,B0,3.2,1.5,1);melodia(B0,((0,74,40),(42,81,40)),1.1);compasso(B0,1.1)
# ---- a Terra, a voz sozinha, e o nome
f=Q['menu']
for m,p in zip((26,38,50,57),(0,0,-.3,.3)):cordas(m,q_(f),q_(120),.07,1.6,.3,900,p)
for m in(62,66,69):coro(m,q_(f),q_(120),.04)
M1=f+128;NM=NQ-132;braam(M1,1.1,26,2.2);pr=((47,50,54),(43,47,50))
acorde(pr[0],M1,(NM-M1)/25-.5,1.2,1);compasso(M1,.9);melodia(M1,((0,78,26),(28,83,22)),1.1);reverso(NM,1.0,.45);braam(NM,1.4,26,3);prato(q_(NM),.18,3.4)
for m,p in zip((38,50,54,57,62,66,69,74),(0,-.3,.3,-.5,.5,-.2,.2,0)):metal(m,q_(NM),3.4,.085,p);cordas(m+12,q_(NM),3.8,.05,.03,1.2,3600,-p);coro(m+12 if m<60 else m,q_(NM),3.6,.055,p)
exec(m2[m2.index('def sala'):m2.index('mus=sala()')])
mus=sala();lim=np.percentile(np.abs(mus),99.7);gate=np.ones(N)
for a,b in [(Q['k1']+12,Q['m1']-1),(Q['k2']+6,Q['id']),(Q['ronin']-7,Q['ronin']-1),(Q['k3']-1,Q['r1']-1),(Q['k4']+10,Q['cg1']-1),(Q['sam']-7,Q['sam']-1),(Q['soco']+23,Q['c3']),(Q['k5']-1,Q['fazenda']-1),(Q['k6']+10,Q['c4']),(B0-12,B0-1),(Q['k7']+3,Q['menu']),(M1-10,M1-1),(NM-12,NM-1)]:
    i,j=int(q_(a)*R),int(q_(b)*R);n=min(int(.07*R),j-i);gate[i:j]=0;gate[i:i+n]=np.linspace(1,0,n)**2;gate[j:j+220]=np.linspace(0,1,220)
mus*=gate[:,None];sec[:]=0;mol[:]=0
chuva(Q['p0'],Q['k1']+4,.10);chuva(Q['id'],Q['ru'],.05);chuva(Q['c1'],Q['ronin'],.07);chuva(Q['c2'],Q['k3'],.07);chuva(Q['r1'],Q['ab1']-4,.05);chuva(Q['cg1'],Q['sam']-6,.09);chuva(Q['c3'],Q['k5'],.07);chuva(Q['c4'],Q['k7']+2,.08)
for a,b in(('ru','ronin'),('r1','ab1'),('sam','sent'),('c3','k5'),('c4','k7')):fogo(Q[a],Q[b]-3,.09)
coracao(Q['k3']+4,1,.6,15);soco(q_(Q['soco']+22),1.5);estouro(q_(Q['soco']+22),.6);coracao(Q['soco']+34,1,.45,14);entulho(q_(Q['ru']+16),2,.3);entulho(q_(Q['r3']+6),1.8,.3)
ef=sala();mus=mus/lim;ef=ef/lim
# ---- a narração por cima: limpa, com um pouco de sala; a trilha abaixa enquanto ela fala
from scipy.signal import resample_poly
r,v=wavfile.read(os.environ['VOZ']);v=v.astype(float)/32768;v=v if v.ndim==1 else v.mean(1);assert r==R,r
fala=np.zeros(N+R*3);baixa=np.zeros(N)
for a,b,f,_ in VO:
    x=v[int(a*R):int(b*R)].copy();n=int(.012*R);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);x=filt(x,75,'high');x/=np.sqrt((x[np.abs(x)>.02]**2).mean());i=int(q_(f)*R);fala[i:i+len(x)]+=x
    vz=np.nonzero(np.abs(x)>.1)[0];i0,i1=i+vz[0],min(N,i+vz[-1]);baixa[max(0,i0-int(.12*R)):i1+int(.15*R)]=1
fala=np.tanh(fala*.62)/.62*.30# nivela
ir=rg.standard_normal(int(1.5*R))*np.exp(-np.arange(int(1.5*R))/R*5.2);ir=filt(ir,[250,4200],'band');ir/=np.sqrt((ir**2).sum());ec=fftconvolve(fala,ir)[:N]*.16
k=int(.16*R);baixa=np.convolve(baixa,np.hanning(k)/np.hanning(k).sum(),'same')
out=np.tanh((mus+ef)*1.15)*.84*(1-.66*baixa)[:,None]+(fala[:N]*1.25+ec)[:,None]
out=np.stack([filt(out[:,i],28,'high') for i in(0,1)],1);out=np.tanh(out*1.05)/np.tanh(1.05)*.92;f=int(1.2*R);out[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(sys.argv[1],R,(out.clip(-1,1)*32767).astype(np.int16))
db=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(q_(a)*R):int(q_(b)*R)]**2).mean())+1e-6),1)
print({k:db(out,Q[k],Q[k]+LL[k]) for k in Q},'pico',abs(out).max().round(2));so=out-(fala[:N]*1.25)[:,None]
print('voz sobre a trilha (dB):',[round(db(fala[:N]*1.25,f+3,f+(b-a)*25-10)-db(mus*(1-.66*baixa)[:,None]*.84,f+3,f+(b-a)*25-10),1) for a,b,f,_ in VO])
