# trilha do trailer do dono (cortes3.py): começa quase sem nada, cala antes de cada frase, cresce na luta, some e volta no fim. musica3.py saida.wav
import os,sys
A_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,A_)
from cortes3 import I as Q,L as LL,N as NQ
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
# ---- ele no chão: chuva, um grave e quatro notas
f=Q['chao'];cordas(26,q_(f),q_(238),.13,2.5,.5,260);coracao(f+30,6,.34,17)
for d,m in((20,62),(62,65),(104,64),(150,57),(190,62)):pano(m,q_(f+d),.20,4,.1)
cordas(50,q_(f+110),q_(125),.06,2,.4,900);reverso(Q['a1'],1.3,.30)
# ---- todo poder / ele voa
batida(Q['a1']+6,.95);reverso(Q['mao'],.9,.34)
f=Q['mao'];braam(f,.85,26,2.2)
for i,a in enumerate((D,Bb,F)):ostinato(kq(f+10+i*60),a,.09+.035*i);acorde(a,f+10+i*60,2.3,.7+.15*i)
melodia(f+10,((60,69,55),(120,74,70)),.7)
for i in range(6):tambor(q_(f+70+i*20),.30+.08*i,62,.9,.25*(-1)**i)
reverso(Q['a2'],.8,.30)
# ---- tem um preço / os idosos / a cidade
batida(Q['a2']+6,1.05);f=Q['idosos'];cordas(38,q_(f),q_(140),.11,1,.5,420)
for d,m in((6,77),(36,76),(66,72),(100,69)):pano(m,q_(f+d),.22,3.6,-.1)
for m,p in((62,-.4),(65,.3)):cordas(m,q_(f+30),q_(110),.05,1.6,.5,1500,p)
reverso(Q['ruina'],1.1,.36);f=Q['ruina'];braam(f,.9,25,2.4);braam(f+82,.8,22,2.2)
for a,d in((A,0),(Bb,82)):acorde(a,f+d,3.0,.8)
f=Q['c1'];coracao(f+4,3,.5,15);cordas(26,q_(f),q_(86),.14,.5,.3,300);reverso(Q['ronin'],.8,.42)
# ---- os inimigos, uma pancada para cada um; a cada um o som sobe um degrau
for i,(k,m) in enumerate(zip(('ronin','brasa','justo','zangao','masc','regente','senti'),(26,22,25,26,24,22,21))):
    f=Q[k];braam(f,.95+.05*i,m,1.7);ostinato(kq(f),(m+24,m+27 if m!=22 else m+28,m+31),.10+.014*i)
    for j in range(4):tambor(q_(f+j*16.5),.5 if j%2==0 else .32,70,.7,.3*(-1)**j)
    cordas(m+36+7,q_(f),q_(60),.03+.006*i,.5,.2,3000,.3)
reverso(Q['c2'],.7,.35);f=Q['c2'];cordas(26,q_(f),q_(78),.16,.3,.3,320);coracao(f+2,2,.6,15);sobe(q_(f),q_(78),.34)
# ---- correm
f=Q['correm'];braam(f,1.05,26,1.8)
for i,a in enumerate((D,Bb,Gm,A)):ostinato(kq(f+i*60),a,.17);acorde(a,f+i*60,2.3,.9)
for i in range(32):tambor(q_(f+i*7.5),.20+.30*(i%4==0),84 if i%4 else 58,.4,.35*(-1)**i)
braam(f+150,.95,22,2);reverso(Q['a3'],1.0,.36)
# ---- esperança: piano, depois cordas que abrem
batida(Q['a3']+6,.55);pano(69,q_(Q['a3']+20),.2);pano(74,q_(Q['a3']+46),.2)
f=Q['abracos'];PR=[Bb,F,Cc,D,Bb,F,Cc]
for i,a in enumerate(PR):acorde(a,f+i*58,2.5,.40+.10*i)
for i,m in enumerate((74,77,81,79,77,72,76,79,77,81,84,81,82,86)):pano(m,q_(f+4+i*29),.22,3.4,.12*(-1)**i)
for i in range(4):tambor(q_(Q['treino']+i*59),.32+.06*i,58,1.2)
melodia(Q['treino'],((0,77,55),(58,79,55),(118,81,80)),.55);reverso(Q['a4'],1.0,.34)
# ---- luta
batida(Q['a4']+6,1.0);f=Q['chegam'];cordas(26,q_(f),q_(126),.16,.5,.3,320);ostinato(kq(f),D,.10);ostinato(kq(f+60),Bb,.15)
for i in range(8):tambor(q_(f+i*15),.35+.06*i,54,1,.2*(-1)**i)
reverso(Q['luta'],.9,.5);f=Q['luta']
for i,a in enumerate((D,Bb,F,Cc,A)):
    if i<4:ostinato(kq(f+i*60),a,.20);acorde(a,f+i*60,2.25,1.15,1)
    if i<4:
        for j in range(8):tambor(q_(f+i*60+j*7.5),.65 if j in(0,3,6) else .3,64,.6,.3*(-1)**j)
melodia(f,((0,74,44),(48,77,42),(93,81,50),(145,82,40)),1)
for k,v in(('luta',1.2),('ceifa',.9),('raj',.95),('sent',1.0)):braam(Q[k],v);prato(q_(Q[k]),.12)
reverso(Q['soco']+22,.6,.3);f=Q['c3'];cordas(26,q_(f),q_(78),.16,.3,.3,320);coracao(f+2,2,.65,15);sobe(q_(f),q_(78),.42)
# ---- os lugares: o tema inteiro
batida(Q['a5']+6,1.1);reverso(Q['fazenda'],.9,.5);f=Q['fazenda'];PR=[D,Bb,F,Cc,Bb,A]
for i,a in enumerate(PR):
    g=f+i*62;ostinato(kq(g),a,.17);acorde(a,g,2.4,1.1,1);prato(q_(g),.08)
    for j in(0,3,6,7):tambor(q_(g+j*7.75),.6,60,.9,.2*(-1)**j)
melodia(f,((0,74,58),(62,77,58),(124,81,90),(216,79,30),(248,82,58),(310,81,60)),1.1);braam(f,1.05)
# ---- telhado: só os dois e o céu
f=Q['telhado'];cordas(38,q_(f),q_(246),.10,1.6,.5,420)
for i,m in enumerate((81,77,76,72,74,69,77,81)):pano(m,q_(f+4+i*29),.25,3.8,.1*(-1)**i)
for i,a in enumerate((Bb,F,Cc,D)):acorde(a,f+14+i*58,2.5,.35+.12*i)
coro(74,q_(f+150),3.6,.08);reverso(Q['a6'],.9,.25);batida(Q['a6']+6,.8);coracao(Q['a6']+24,2,.4,14)
# ---- o cerco até o fim: silêncio, as espadas descem, e a energia sai (quadro 375 da cena)
f=Q['c4'];B0=f+127;cordas(26,q_(f),q_(122),.17,.6,.1,340);coracao(f+4,4,.7,14);sobe(q_(f),q_(112),.5)
for i in range(16):tambor(q_(f+50+i*4),.14+.045*i,86,.35)
braam(B0,1.45,26,3);prato(q_(B0),.2,3.2);acorde(D,B0,3.2,1.5,1);melodia(B0,((0,74,40),(42,81,44)),1.1)
# ---- a Terra e o nome
f=Q['menu'];pr=[(50,54,57),(47,50,54),(43,47,50),(45,49,52)]
for m,p in zip((26,38,50,57),(0,0,-.3,.3)):cordas(m,q_(f),q_(118),.09,1.8,.3,900,p)
for m in(62,66,69):coro(m,q_(f),q_(118),.05)
batida(f,.8);pano(74,q_(f+15),.22);pano(78,q_(f+45),.22);pano(81,q_(f+75),.24);braam(f+110,.9,26,2.2);NM=NQ-130
for i in(0,1):
    g=f+110+i*56;a=pr[i+1];acorde(a,g,2.25,1.2,1)
    for p in(0,1.5,2,3):tambor(q_(g)+p*B,.55,66,.8)
melodia(f+110,((0,78,28),(28,83,28),(56,81,28),(84,79,18)),1.1);reverso(NM,1.4,.45);braam(NM,1.35,26,3);prato(q_(NM),.18,3.4)
for m,p in zip((38,50,54,57,62,66,69,74),(0,-.3,.3,-.5,.5,-.2,.2,0)):metal(m,q_(NM),3.6,.085,p);cordas(m+12,q_(NM),4,.05,.03,1.2,3600,-p);coro(m+12 if m<60 else m,q_(NM),3.8,.055,p)
exec(m2[m2.index('def sala'):m2.index('mus=sala()')])
mus=sala();lim=np.percentile(np.abs(mus),99.75);gate=np.ones(N)
# silêncio de verdade antes de cada frase e de cada volta
for a,b in [(Q[k]-9,Q[k]+5) for k in('a1','a2','a3','a4','a5','a6')]+[(Q['ronin']-8,Q['ronin']-1),(Q['p1'],Q['correm']-1),(Q['luta']-9,Q['luta']-1),(Q['soco']+23,Q['c3']),(Q['fazenda']-9,Q['fazenda']-1),(B0-15,B0-1),(Q['p2']+4,Q['menu']-1),(NM-14,NM-1)]:
    i,j=int(q_(a)*R),int(q_(b)*R);n=int(.07*R);gate[i:j]=0;gate[i:i+n]=np.linspace(1,0,n)**2;gate[j:j+220]=np.linspace(0,1,220)
mus*=gate[:,None];sec[:]=0;mol[:]=0
# o que fica dentro do silêncio: chuva, fogo, coração, o soco
chuva(Q['chao']-20,Q['a1']+4,.10);chuva(Q['idosos'],Q['ruina'],.055);chuva(Q['c1'],Q['ronin'],.07);chuva(Q['c2'],Q['p1'],.07);chuva(Q['correm'],Q['a3']-4,.05);chuva(Q['chegam'],Q['luta']-6,.09);chuva(Q['c3'],Q['a5']-6,.08);chuva(Q['c4'],Q['p2']+4,.09)
for a,b in(('ruina','ronin'),('correm','a3'),('c3','a5'),('c4','p2')):fogo(Q[a],Q[b]-4,.10)
coracao(Q['p1']+6,1,.6,15);soco(q_(Q['soco']+22),1.5);estouro(q_(Q['soco']+22),.6);coracao(Q['soco']+34,1,.45,14)
for k in range(2):entulho(q_(Q['ruina']+30+k*70),2.2,.3)
entulho(q_(Q['correm']+170),2.4,.3)
out=mus+sala();out=np.stack([filt(out[:,i],28,'high') for i in(0,1)],1);out/=lim;out=np.tanh(out*1.15)*.88;f=int(1.2*R);out[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(sys.argv[1],R,(out*32767).astype(np.int16))
db=lambda a,b:round(20*np.log10(np.sqrt((out[int(q_(a)*R):int(q_(b)*R)]**2).mean())+1e-6),1)
print({k:db(Q[k],Q[k]+LL[k]) for k in Q},'pico',abs(out).max().round(2))
