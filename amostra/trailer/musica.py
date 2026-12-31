# trilha épica do trailer, toda sintetizada aqui: 72 s, 100 bpm (compasso = 2,4 s), ré menor
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
import sys,os
R=44100;B=60/100;C=4*B;T=72;N=int(T*R);rg=np.random.default_rng(7)
sec=np.zeros((N,2));mol=np.zeros((N,2))  # seco e o que vai para a sala
def filt(x,f,t='low',o=2):return sosfilt(butter(o,np.array(f)/(R/2),t,output='sos'),x)
def poe(x,t,v=1,pan=0,s=.35):
    i=int(t*R)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n<=0:return
    y=np.stack([x[:n]*np.cos((pan+1)*np.pi/4),x[:n]*np.sin((pan+1)*np.pi/4)],1)*v
    sec[i:i+n]+=y*(1-s*.5);mol[i:i+n]+=y*s
hz=lambda m:440*2**((m-69)/12)
def env(n,a,r):
    e=np.ones(n);a=max(1,min(int(a*R),n));r=max(1,min(int(r*R),n));e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e
def serra(f,n,voz=5,des=.006,vib=.004):
    t=np.arange(n)/R;x=np.zeros(n)
    for k in range(voz):
        d=(k/(max(1,voz-1))*2-1)*des;p=rg.random()*6.28;fase=2*np.pi*f*(1+d)*t+vib*f/5.2*np.sin(2*np.pi*5.2*t+p)*np.clip(t*1.5,0,1)
        h=1
        while h*f<9000 and h<34:x+=np.sin(h*fase+p*h)/h;h+=1
    return x/voz
def cordas(m,t,d,v,a=.25,r=.5,br=2600,pan=0):
    n=int((d+r)*R);x=filt(serra(hz(m),n),br)*env(n,a,r);poe(x,t,v,pan,.55)
def metal(m,t,d,v,pan=0,a=.06):
    n=int((d+.35)*R);x=serra(hz(m),n,4,.004,.003);e=env(n,a,.35);g=filt(x,500);b=filt(x,3200);k=np.clip(np.arange(n)/R/.35,0,1)**.7;x=np.tanh((g*(1-k*.6)+b*k)*2.2)*e;poe(x,t,v,pan,.5)
def coro(m,t,d,v,pan=0):
    n=int((d+.9)*R);x=serra(hz(m),n,6,.009,.009);y=sum(filt(x,[f*.88,f*1.12],'band')*g for f,g in((600,1),(1050,.7),(2500,.25)));poe(y*env(n,.5,.9),t,v*2.6,pan,.8)
def stac(m,t,v,pan=0):
    n=int(.22*R);x=filt(serra(hz(m),n,4,.007,0),3400)*np.exp(-np.arange(n)/R*15)*env(n,.006,.05);poe(x,t,v,pan,.35)
def tambor(t,v,f=62,d=.9,pan=0):
    n=int(d*R);q=np.arange(n)/R;x=np.sin(2*np.pi*(f*q+f*.9*(1-np.exp(-q*26))/26))*np.exp(-q*5.2/d);r=filt(rg.standard_normal(n),900)*np.exp(-q*42)*1.6;poe(np.tanh((x+r)*1.5),t,v,pan,.35)
def estouro(t,v=1):
    n=int(3.6*R);q=np.arange(n)/R;x=np.sin(2*np.pi*(30*q+38*(1-np.exp(-q*7))/7))*np.exp(-q*1.25);r=filt(rg.standard_normal(n),1500)*np.exp(-q*7);poe(np.tanh((x*1.4+r)*1.4),t,v*.85,0,.5)
def prato(t,v,d=2.4):
    n=int(d*R);q=np.arange(n)/R
    for p in(-.6,.6):poe(filt(rg.standard_normal(n),4200,'high')*np.exp(-q*2.0),t,v,p,.4)
def sobe(t,d,v):
    n=int(d*R);k=np.linspace(0,1,n);x=rg.standard_normal(n);y=filt(x,[500,2200],'band')*(1-k)+filt(x,2600,'high')*k;poe(y*k**2.6,t,v,0,.4)
    q=np.arange(n)/R;poe(np.sin(2*np.pi*(110*q+220*q*q/d))*k**3,t,v*.35,0,.5)
def pano(m,t,v,d=3.2,pan=0):
    n=int(d*R);q=np.arange(n)/R;f=hz(m);x=sum(np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*q)*np.exp(-q*(1.1+.55*h))/h**1.25 for h in range(1,12));poe(x*env(n,.004,.2),t,v,pan,.55)
D,Bb,F,Cc,Gm,A=(50,53,57),(46,50,53),(53,57,60),(48,52,55),(43,46,50),(45,49,52)
c=lambda k:k*C
# A 0-5 (compassos 0 a 5): escuro, piano e um pedal grave
for k in range(6):
    cordas(26,c(k),C,.16,.6,.8,300);cordas(38,c(k),C,.10,.8,.8,700)
for k,m in enumerate([74,69,77,76,72,69,74,69,77,81,79,76]):pano(m,k*C/2,.20,3.4,-.2+.4*(k%2))
for k in range(6):pano(38,c(k),.16,4)
for k in(2,3,4,5):
    for m,p in zip((62,65,69),(-.5,0,.5)):cordas(m+(-2 if k==4 else 0),c(k),C,.022*(k-1),.9,1.0,1500,p)
tambor(c(4),.35,48,1.6);tambor(c(5),.45,48,1.6);sobe(c(5),C,.20)
def ostinato(k,ac,v,o=12):
    r=ac[0]+o
    for i,s in enumerate((0,0,ac[1]-ac[0],0,ac[2]-ac[0],0,ac[1]-ac[0],0,0,0,ac[1]-ac[0],0,ac[2]-ac[0],ac[1]-ac[0],0,ac[2]-ac[0])):
        stac(r+s,c(k)+i*B/4,v*(1.25 if i%4==0 else .85),-.45);stac(r+s-12,c(k)+i*B/4,v*(1.2 if i%4==0 else .8),.45)
def bate(k,v,cheio=0):
    P=[0,1.5,2,3,3.5] if not cheio else [0,.75,1.5,2,2.5,3,3.25,3.5,3.75]
    for p in P:tambor(c(k)+p*B,v*(1 if p in(0,2) else .7),66 if p in(0,2) else 84,.8,rg.uniform(-.3,.3))
# B 6-11: o motivo nasce
pr=[D,Bb,F,Cc,D,Bb]
for i,k in enumerate(range(6,12)):
    a=pr[i];ostinato(k,a,.13+.015*i);cordas(a[0]-12,c(k),C,.15,.05,.2,600);bate(k,.42+.05*i)
    for m,p in zip(a,(-.4,.1,.5)):cordas(m+12,c(k),C,.045+.008*i,.2,.3,2200,p)
estouro(c(6),.9);estouro(c(10),.5)
for k,m,d in((8,62,3),(8.75,65,1),(9,64,3.4),(10,69,3),(10.75,67,1),(11,65,2)):metal(m-12,c(k),d*B,.10,-.2);metal(m,c(k),d*B,.05,.2)
sobe(c(11),C*.94,.30)
# C 12-19: tudo
pr=[D,Bb,F,Cc,Gm,D,Bb,A]
mel=[(12,74,2.9),(12.75,77,.95),(13,77,1.9),(13.5,74,1.9),(14,81,2.9),(14.75,79,.95),(15,79,1.9),(15.5,76,1.9),(16,74,1.9),(16.5,79,1.9),(17,77,2.9),(17.75,81,.95),(18,82,2.9),(18.75,81,.95),(19,81,3.3)]
for i,k in enumerate(range(12,20)):
    a=pr[i];ostinato(k,a,.17);bate(k,.72,1);cordas(a[0]-24+(12 if a[0]<45 else 0),c(k),C,.20,.03,.15,500)
    for m,p in zip(a,(-.5,0,.5)):metal(m,c(k),C*.92,.085,p);cordas(m+24,c(k),C,.05,.12,.3,3800,-p);coro(m+12,c(k),C,.07,p)
    if k%2==0:estouro(c(k),.75);prato(c(k),.10)
for k,m,d in mel:
    metal(m-12,c(k),d*B,.15,-.1,.03);cordas(m,c(k),d*B,.10,.06,.25,4200,.25);cordas(m+12,c(k),d*B,.04,.06,.25,5200,-.3);coro(m-12,c(k),d*B,.07)
sobe(c(19),C*.9,.34)
# D 20-23: silêncio, coração e piano (o "Obrigado, pai")
estouro(c(20),.55)
for k in range(20,24):
    for p in(0,.55):tambor(c(k)+p*B,.42 if p==0 else .28,44,.7)
    cordas(38 if k<22 else 34,c(k),C,.085,.8,.8,420)
for k,m in enumerate([81,77,76,72,74,69,70,74]):pano(m,c(20)+k*C/2,.24,3.6,.1*(-1)**k)
for m,p in zip((62,65,69),(-.4,0,.4)):cordas(m,c(22),2*C,.06,3.2,.2,2000,p);coro(m,c(22),2*C-.1,.05,p)
sobe(c(22.6),1.35*C,.42)
# E 24-29: a Terra e o nome, em ré maior
pr=[(50,54,57),(45,49,52),(47,50,54),(43,47,50),(50,54,57)]
for i,k in enumerate(range(24,28)):
    a=pr[i];cordas(a[0]-12,c(k),C,.20,.05,.2,500);bate(k,.55,0);
    for m,p in zip(a,(-.5,0,.5)):metal(m,c(k),C*.95,.09,p);cordas(m+24,c(k),C,.055,.2,.4,3800,-p);coro(m+12,c(k),C,.09,p)
for k,m,d in((24,74,2.9),(24.75,78,.95),(25,81,3.8),(26,78,1.9),(26.5,83,1.9),(27,81,1.9),(27.5,79,1.8)):metal(m-12,c(k),d*B,.14,0,.03);cordas(m,c(k),d*B,.11,.06,.3,4200);coro(m,c(k),d*B,.05)
estouro(c(24),1);prato(c(24),.14);estouro(c(26),.7);sobe(c(27),C*.95,.30)
estouro(c(28),1.15);prato(c(28),.16,3.2)
for m,p in zip((38,50,54,57,62,66,69,74),(0,-.3,.3,-.5,.5,-.2,.2,0)):metal(m,c(28),2.6,.075,p);cordas(m+12,c(28),3.0,.045,.05,1.4,3600,-p);coro(m+12 if m<60 else m,c(28),3.0,.05,p)
# efeitos no tempo da imagem: soco (carne e grave), vidro e entulho, vento de passagem, raio
def soco(t,v=1):
    n=int(.5*R);q=np.arange(n)/R;x=np.sin(2*np.pi*(55*q+60*(1-np.exp(-q*30))/30))*np.exp(-q*11)*1.3+filt(rg.standard_normal(n),[300,2600],'band')*np.exp(-q*38)*2.4;poe(np.tanh(x*2),t,v,0,.3)
def entulho(t,d,v):
    n=int(d*R);x=np.zeros(n)
    for _ in range(int(130*d)):
        i=int(rg.beta(1,2.4)*(n-4000));m=int(rg.uniform(400,3800));q=np.arange(m)/R;x[i:i+m]+=filt(rg.standard_normal(m),[rg.uniform(300,1500),rg.uniform(2500,8000)],'band')*np.exp(-q*rg.uniform(40,120))*rg.uniform(.3,1.4)
    poe(x,t,v,rg.uniform(-.2,.2),.35)
def vento(t,d,v,pan=0):
    n=int(d*R);k=np.linspace(-1,1,n);w=np.exp(-(k*2.6)**2);x=rg.standard_normal(n);poe((filt(x,[180,900],'band')+filt(x,[900,3200],'band')*w*.7)*w,t,v,pan,.35)
def raio(t,d,v):
    n=int(d*R);q=np.arange(n)/R;x=np.tanh(serra(92,n,3,.02,.0)*3+filt(rg.standard_normal(n),[800,5000],'band')*(.5+.5*np.sign(np.sin(2*np.pi*31*q)))*.8);poe(filt(x,4200)*env(n,.03,.25),t,v,.1,.4)
for l in os.environ.get('EF','').split():
    nm,*a=l.split(',');globals()[nm](*map(float,a))
# sala grande
n=int(3.0*R);q=np.arange(n)/R;out=sec.copy()
for ch in(0,1):
    ir=filt(rg.standard_normal(n),5200)*np.exp(-q*2.3);ir[:int(.018*R)]=0;ir/=np.sqrt((ir**2).sum());w=fftconvolve(mol.sum(1)*.55+mol[:,ch]*.6,ir)[:N];out[:,ch]+=filt(w,140,'high')*.75
out=np.stack([filt(out[:,i],28,'high') for i in(0,1)],1)
# aproxima as partes baixas das altas, sem estourar
out/=np.percentile(np.abs(out),99.7);out=np.tanh(out*1.15)*.86;f=int(1.6*R);out[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(sys.argv[1],R,(out*32767).astype(np.int16));print([round(20*np.log10(np.sqrt((out[int(a*R):int(b*R)]**2).mean())),1) for a,b in((0,14),(14.4,28),(28.8,48),(48,57),(57.6,67),(67,71))])
