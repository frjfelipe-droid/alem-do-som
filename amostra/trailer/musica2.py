# trilha do trailer com pausas dramáticas: batida grave em cada corte, silêncio de verdade e volta com tudo. 100 bpm, tempos em quadros (25 por segundo)
# musica2.py saida.wav    os tempos são os mesmos da lista C de monta2.py
import os,sys
A_=os.path.dirname(os.path.abspath(__file__));src=open(A_+'/musica.py').read()
ini,resto=src.split('# A 0-5',1);exec(ini.replace('T=72','T=2190/25'))
ost=resto.split('# B 6-11',1)[0];exec(ost[ost.index('def ostinato'):])
exec(resto[resto.index('def soco'):resto.index("for l in os.environ")])
q_=lambda f:f/25
def braam(f,v=1,m=26,d=1.5):
    t=q_(f)
    for k,(a,g) in enumerate(((m,.30),(m+12,.24),(m+19,.13),(m+24,.10))):metal(a,t,d,v*g,(-.3,.3,-.5,.5)[k],.012)
    estouro(t,v*.95);tambor(t,v*.9,52,1.5)
def batida(f,v=1):
    t=q_(f);estouro(t,v*.8);tambor(t,v*.7,48,1.7);pano(26,t,v*.30,4);pano(38,t,v*.22,4)
def coracao(f,n,v=.5,p=15):
    for i in range(n):tambor(q_(f+i*p*2),v,44,.7);tambor(q_(f+i*p*2+8),v*.62,42,.6)
def reverso(f,d,v):  # puxa o ar antes da batida; termina exatamente em f
    sobe(q_(f)-d,d,v)
# ---- 1: quase nada. Uma nota, uma batida por cena
cordas(26,q_(30),15,.10,2.5,.3,260);cordas(38,q_(210),5.4,.10,2,.2,650)
for f in(30,105,150):batida(f,.72)
for f,m in((45,74),(75,69),(120,77),(135,76),(165,69),(188,74)):pano(m,q_(f),.19,3.4,.1)
batida(210,.95);reverso(210,.9,.16);cordas(50,q_(210),3,.07,.8,.2,1500);cordas(51,q_(240),1.8,.07,1,.1,1800)
batida(300,.95);coro(50,q_(300),3.4,.10);coro(57,q_(300),3.4,.06);tambor(q_(345),.9,50,1.4);reverso(390,1.7,.42)
for i in range(12):tambor(q_(345+i*3.75),.18+.05*i,90,.35)
# ---- 2: ele volta. O motivo nasce
braam(420,.9);pr=[D,Bb,F,Cc]
for i,k in enumerate(range(8,11)):
    a=pr[i];ostinato(k,a,.10+.03*i);cordas(a[0]-12,c(k),C,.14,.05,.2,600)
    for m,p in zip(a,(-.4,.1,.5)):cordas(m+12,c(k),C,.045+.01*i,.3,.3,2200,p)
    bate(k,.34+.12*i)
for k,m,d in((8,62,3),(8.75,65,1),(9,64,3),(9.75,67,1),(10,69,3.6)):metal(m-12,c(k),d*B,.10,-.2);metal(m,c(k),d*B,.06,.2)
braam(660,.9,22);ostinato(11,Bb,.17);bate(11,.5);reverso(720,1.5,.40)
# ---- 3: os inimigos, uma pancada para cada um
for f,m in((720,26),(765,22),(810,29),(855,25)):braam(f,1.05,m,1.45)
for k,a in((12,D),(13,Bb),(14,A)):ostinato(k,a,.18)
for i in range(12):
    for p in(0,.5):tambor(q_(720+i*15)+p*B,.55 if p==0 else .35,70,.7,.3*(-1)**i)
reverso(900,.9,.42)
# ---- 4: tudo
pr=[D,Bb,F,Cc,D]
def cheio(k0,k1,pr,mel,v=1):
    for i,k in enumerate(range(k0,k1)):
        a=pr[i%len(pr)];ostinato(k,a,.18*v);bate(k,.78*v,1);cordas(a[0]-24+(12 if a[0]<45 else 0),c(k),C,.20,.03,.15,500)
        for m,p in zip(a,(-.5,0,.5)):metal(m,c(k),C*.92,.09*v,p);cordas(m+24,c(k),C,.05,.1,.3,3800,-p);coro(m+12,c(k),C,.08,p)
    for k,m,d in mel:
        metal(m-12,c(k),d*B,.15,-.1,.03);cordas(m,c(k),d*B,.10,.06,.25,4200,.25);coro(m-12,c(k),d*B,.07)
cheio(17,24,[D,Bb,F,Cc,D,Bb,A],[(17,74,2.9),(17.75,77,.95),(18,77,1.9),(18.5,74,1.9),(19,81,2.9),(20,79,1.9),(20.5,81,1.9),(21,82,1.9),(21.5,81,1.9),(22,86,2.9),(22.75,85,.95),(23,86,1.9)])
for f,v in((1020,1.15),(1065,.8),(1110,.8),(1200,1.25),(1260,.95),(1290,.8),(1320,1.1)):braam(f,v);prato(q_(f),.12)
reverso(1020,.55,.30);reverso(1410,1.2,.30);entulho(q_(1344),2.4,.5)
# ---- 5: silêncio, piano
for k,m in enumerate([81,77,76,72,74,69,70,74]):pano(m,q_(1470+k*30),.25,3.6,.1*(-1)**k)
cordas(38,q_(1470),10.8,.085,1.5,.4,420);cordas(50,q_(1590),6,.05,2,.4,900)
for m,p in zip((62,65,69),(-.4,0,.4)):cordas(m,q_(1590),6,.055,3,.3,2000,p);coro(m,q_(1680),2.6,.05,p)
for f,v in((1470,.45),(1545,.6)):batida(f,v)
coracao(1590,5,.30,15);reverso(1790,2.2,.55)
for i in range(13):tambor(q_(1740+i*3.75),.16+.05*i,88,.35)
# ---- 6: a Terra e o nome
pr=[(50,54,57),(47,50,54),(43,47,50),(45,49,52)]
for m,p in zip((26,38,50,57),(0,0,-.3,.3)):cordas(m,q_(1830),4.6,.09,1.8,.3,900,p)
for m in(62,66,69):coro(m,q_(1830),4.6,.05)
batida(1830,.8);pano(74,q_(1845),.22);pano(78,q_(1875),.22);pano(81,q_(1905),.24)
braam(1950,.9,26,2.2);bate(32,0) if 0 else None
for i,f in enumerate((1950,2010)):
    a=pr[i+1];cordas(a[0]-12,q_(f),C,.20,.05,.2,500)
    for m,p in zip(a,(-.5,0,.5)):metal(m,q_(f),C*.95,.09,p);cordas(m+24,q_(f),C,.055,.2,.4,3800,-p);coro(m+12,q_(f),C,.09,p)
    for p in(0,1.5,2,3,3.5):tambor(q_(f)+p*B,.55,66,.8)
for f,m,d in((1950,78,1.9),(1980,83,1.9),(2010,81,1.9),(2040,79,1.0)):metal(m-12,q_(f),d*B,.14,0,.03);cordas(m,q_(f),d*B,.11,.06,.3,4200)
reverso(2055,1.6,.45)
braam(2070,1.35,26,3);prato(q_(2070),.18,3.4)
for m,p in zip((38,50,54,57,62,66,69,74),(0,-.3,.3,-.5,.5,-.2,.2,0)):metal(m,q_(2070),2.9,.085,p);cordas(m+12,q_(2070),3.2,.05,.03,1.5,3600,-p);coro(m+12 if m<60 else m,q_(2070),3.2,.055,p)
# golpes na imagem
def sala():
    n=int(3.0*R);q=np.arange(n)/R;o=sec.copy();g=np.random.default_rng(3)
    for ch in(0,1):
        ir=filt(g.standard_normal(n),5200)*np.exp(-q*2.3);ir[:int(.018*R)]=0;ir/=np.sqrt((ir**2).sum());w=fftconvolve(mol.sum(1)*.55+mol[:,ch]*.6,ir)[:N];o[:,ch]+=filt(w,140,'high')*.75
    return o
mus=sala();lim=np.percentile(np.abs(mus),99.7)
# silêncio de verdade: a música some em 60 ms e volta de uma vez
gate=np.ones(N)
for a,b in((90,104),(390,419),(900,1019),(1179,1199),(1410,1468),(1790,1829),(2055,2069)):
    i,j=int(q_(a)*R),int(q_(b)*R);n=int(.07*R);gate[i:j]=0;gate[i:i+n]=np.linspace(1,0,n)**2;gate[j:j+220]=np.linspace(0,1,220)
mus*=gate[:,None]
# o que se ouve dentro do silêncio: coração, o soco, o ar
sec[:]=0;mol[:]=0
coracao(0,1,.30);coracao(905,2,.62,15);tambor(q_(968),.5,44,.8);tambor(q_(998),.62,44,.8);reverso(1019,.5,.22)
soco(q_(1179),1.5);estouro(q_(1179),.55);coracao(1185,1,.5,15)
entulho(q_(1410),1.3,.30)
for l in os.environ.get('EF','').split():
    nm,*a=l.split(',');globals()[nm](*map(float,a))
out=mus+sala();out=np.stack([filt(out[:,i],28,'high') for i in(0,1)],1)
out/=lim;out=np.tanh(out*1.15)*.88;f=int(1.4*R);out[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(sys.argv[1],R,(out*32767).astype(np.int16))
db=lambda a,b:round(20*np.log10(np.sqrt((out[int(q_(a)*R):int(q_(b)*R)]**2).mean())+1e-6),1)
print({k:db(*v) for k,v in dict(calmo=(30,390),sil1=(395,418),volta=(420,720),inimigos=(720,900),sil2=(905,1015),tudo=(1020,1175),soco=(1180,1198),tudo2=(1200,1410),sil3=(1440,1466),piano=(1470,1740),sil4=(1795,1828),terra=(1830,2050),nome=(2070,2160)).items()})
