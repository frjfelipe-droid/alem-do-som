# relevo fino do rosto: poros, linhas da testa, rugas entre as sobrancelhas, pés de galinha, sulco do nariz à boca e lábios.
# Os poros ficam no programa da placa (REGIAO, gente.js): na textura viravam riscos onde ela estica.
# Tudo é desenhado no espaço da cabeça (em distâncias entre os olhos) e gravado como mapa de normais na textura da pele.
import numpy as np,cv2
def posicoes(P,HA,LA):
    """posição de cada ponto da textura"""
    O=np.full((HA,LA,3),np.nan,'f4');U=P.uv*[LA,HA]-.5
    for t in P.T:
        a,b,c=U[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2;x0=max(x0,0);y0=max(y0,0);x1=min(x1,LA);y1=min(y1,HA)
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9 or x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;u=1-v-w;m=(u>-.15)&(v>-.15)&(w>-.15)
        q=u[...,None]*P.p[t[0]]+v[...,None]*P.p[t[1]]+w[...,None]*P.p[t[2]];s=O[y0:y1,x0:x1];n=m&(np.isnan(s[...,0])|((u>0)&(v>0)&(w>0)));s[n]=q[n]
    return O
def ruido(x,y,z,f,s=0):
    p=np.stack([x,y,z],-1)*f+s*17.3;i=np.floor(p);r=p-i;r=r*r*(3-2*r);S=0.
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=np.sin((i[...,0]+a)*127.1+(i[...,1]+b)*311.7+(i[...,2]+c)*74.7)*43758.5453;h=h-np.floor(h);S=S+h*np.abs(1-a-r[...,0])*np.abs(1-b-r[...,1])*np.abs(1-c-r[...,2])
    return S
def linha(d,l):return -np.exp(-(d/l)**2)+.45*np.exp(-((np.abs(d)-l*2.1)/(l*1.3))**2)
def relevo(P,HA,LA,oy,oz,dz,my,idade=.3,bravo=0.,forca=1.,homem=1,tam=None):
    O=posicoes(P,HA,LA);ok=~np.isnan(O[...,0]);O=np.nan_to_num(O);X=O[...,0]/dz;x=np.abs(X);y=(O[...,1]-oy)/dz;z=(O[...,2]-oz)/dz;fr=np.clip((z+.75)/.45,0,1);g=lambda a,b,c,d:np.exp(-((x-a)/c)**2-((y-b)/d)**2);h=np.zeros((HA,LA));on=ruido(X,y,z,2.2)-.5;I=idade
    for k,b in enumerate((.62,.79,.95,1.10)):h+=(.002+.040*I)*linha(y-b-.05*np.sin(x*2.6+k)-.05*on,.017+.010*I)*np.clip((.95-x)/.35,0,1)*fr*(.35+1.1*ruido(X,y,z,3.1,k))# testa
    vi=.055+.07*(y-.25)+.02*on;h+=(.001+.036*I+.13*bravo)*linha(x-vi,.022)*np.exp(-((y-.33)/.17)**2)*fr;h+=(-.045*bravo*g(.0,.12,.16,.045)+.06*bravo*g(.20,.34,.15,.09))*fr# entre as sobrancelhas
    for a in(-.38,-.12,.14,.40):# canto dos olhos
        dx=x-.80;h+=(.0005+.038*I)*linha(y+.02-a*dx-.02*np.sin(dx*9),.013)*np.clip(dx/.08,0,1)*np.clip((.42-dx)/.2,0,1)*fr
    h+=(.004+.058*I)*linha(y+.29+.30*(x-.45)**2-.10*(x-.45),.026)*np.exp(-((x-.42)/.24)**2)*fr# bolsa dos olhos
    t=np.clip((-.62-y)/(abs(my)-.50),0,1.25);h+=(.080*max(I-.14,0)+.02*bravo)*linha(x-(.27+.36*t**1.15),.030+.02*t)*np.clip((-.60-y)/.10,0,1)*np.clip((y-my+.12)/.20,0,1)*fr# nariz até a boca
    h+=(.001+.055*I+.02*bravo)*linha(x-(.40+.10*np.clip(my-y,0,1)),.03)*np.clip((my-.05-y)/.08,0,1)*np.clip((y-my+.55)/.2,0,1)*fr
    la=np.clip(1-((x/.44)**2+((y-my)/.17)**2),0,1);h+=.012*np.sqrt(la)*np.sin(X*70+4*on)*(.4+.6*ruido(X,y,z,9))# lábios
    e=lambda A,ax:np.linalg.norm(np.gradient(A,axis=ax),axis=-1);mx=cv2.GaussianBlur(np.where(ok,e(O,1),0).astype('f4'),(0,0),2);mY=cv2.GaussianBlur(np.where(ok,e(O,0),0).astype('f4'),(0,0),2);md=np.median(mx[ok]);pr=np.clip(1.9-np.maximum(mx,mY)/md*.62,0,1);mx=np.clip(mx,md*.5,md*3);mY=np.clip(mY,md*.5,md*3)
    po=np.clip(ruido(X,y,z,26)*1.5-.62,0,1);lz=np.clip(1-la*4,0,1);tz=.45+.9*g(.0,-.45,.35,.5)+.8*g(.42,-.60,.26,.3)
    h+=-(.017 if homem else .009)*po*tz*lz*pr*np.clip(I*1.6-.25,0,.8)
    h+=(.012*I)*linha(((y*2.2+.6*np.abs(X)**1.4)%1.)-.5,.06)*(y<-2.6)*fr
    h*=dz*forca*.72;h=np.where(ok,h,0)
    # normal no espaço da textura: metros por ponto medidos na própria malha
    den=cv2.erode(ok.astype('uint8'),np.ones((5,5),'uint8'));gx=np.clip(np.gradient(h,axis=1)/mx,-1.2,1.2)*den;gy=np.clip(np.gradient(h,axis=0)/mY,-1.2,1.2)*den
    n=np.stack([-gx,gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);N=((n*.5+.5)*255).round().astype('uint8')[...,::-1]
    om=np.clip(1+cv2.GaussianBlur((h/dz).astype('f4'),(0,0),1.6)*2.4,.66,1.08);return N,om
def cicatriz(P,AT,NP,oy,dz):# corte antigo que passa pela sobrancelha e desce na bochecha
    O=np.nan_to_num(posicoes(P,*AT.shape[:2]),nan=9.);x=O[...,0]/dz;y=(O[...,1]-oy)/dz;d=x-(-.50-.16*(y)+.02*np.sin(y*14));m=np.exp(-(d/.022)**2)*np.clip((.62-y)/.1,0,1)*np.clip((y+.95)/.15,0,1)*(np.abs(y)>.13)*(O[...,2]>.03);m=m[...,None]
    AT=np.clip(AT*(1-.55*m)+np.array([128,138,186.])*.55*m,0,255).astype('uint8');g=np.gradient(m[...,0]);n=NP[...,::-1].astype(float)/127.5-1;n[...,0]+=g[1]*3;n[...,1]-=g[0]*3;n/=np.linalg.norm(n,axis=-1,keepdims=True);return AT,((n*.5+.5)*255).round().astype('uint8')[...,::-1]
