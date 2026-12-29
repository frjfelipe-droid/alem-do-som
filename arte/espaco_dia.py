# Terra e Lua da cidade de dia. uso: python3 espaco_dia.py <pasta com earth_*_4096.jpg> <saida>
# Terra: Solar System Scope (CC BY 4.0, crédito na tela inicial). Lua: desenhada aqui (mares, crateras e raios), sem foto
import sys,numpy as np,cv2
from PIL import Image
E,O=sys.argv[1:3];ab=lambda f:np.asarray(Image.open(f'{E}/{f}').convert('RGB'))
Image.fromarray(ab('earth_day_4096.jpg')).save(f'{O}/terra.webp',quality=80,method=6)
n=ab('earth_night_4096.jpg').max(2);b=ab('earth_bump_roughness_clouds_4096.jpg');c=np.dstack([n,b[:,:,2],b[:,:,1]]);Image.fromarray(cv2.resize(c,(2048,1024),interpolation=cv2.INTER_AREA)).save(f'{O}/terra_b.webp',quality=78,method=6)
W,H=2048,1024;rg=np.random.default_rng(7);y,x=np.mgrid[0:H,0:W];la=np.pi/2-(y+.5)/H*np.pi;lo=(x+.5)/W*2*np.pi;P=np.dstack([np.cos(la)*np.cos(lo),np.sin(la),np.cos(la)*np.sin(lo)]).astype(np.float32)
def ru(P,f,s):
    q=P*f+s;i=np.floor(q).astype(np.int64);t=q-i;t=t*t*(3-2*t);r=0
    def h(a,b,c):
        k=(a*374761393+b*668265263+c*2147483647+s*9176)&0xffffffff;k=((k^(k>>13))*1274126177)&0xffffffff;return((k^(k>>16))&0xffff)/65535.
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):r=r+h(i[...,0]+dx,i[...,1]+dy,i[...,2]+dz)*np.where(dx,t[...,0],1-t[...,0])*np.where(dy,t[...,1],1-t[...,1])*np.where(dz,t[...,2],1-t[...,2])
    return r
fb=lambda f,s,o=5:sum(ru(P,f*2**k,s+k)*.5**(k+1) for k in range(o))
suav=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
mar=suav(.48,.57,fb(1.5,3)*.72+fb(5,9)*.28);alt=(fb(3,20,7)-.5)*.9*(1-.75*mar)+(fb(40,31,3)-.5)*.10;alt=alt.astype(np.float32);cor=(.62-.27*mar+(fb(9,40,6)-.5)*.34).astype(np.float32)
N=5200;v=rg.normal(size=(N,3));v/=np.linalg.norm(v,axis=1,keepdims=True);R=np.clip(.0045*rg.random(N)**(-1/1.75),0,.16);o=np.argsort(-R);v=v[o];R=R[o]
for k in range(N):
    c,r=v[k],R[k];a=np.arcsin(c[1]);e=r*2.6;y0=max(0,int((np.pi/2-a-e)/np.pi*H));y1=min(H,int((np.pi/2-a+e)/np.pi*H)+2);w=e/max(np.cos(min(abs(a)+e,1.5)),.03);l=np.arctan2(c[2],c[0])%(2*np.pi)
    xs=np.arange(W) if w>3 else np.arange(int((l-w)/2/np.pi*W),int((l+w)/2/np.pi*W)+2)%W
    ix=np.ix_(np.arange(y0,y1),xs);d=np.arccos(np.clip(P[ix]@c.astype(np.float32),-1,1))/r;m=mar[ix].mean()
    if m>.6 and r<.05 and k%3:continue
    f=min(1,.5+.5*(k%7)/6);z=np.where(d<1,(d*d-1)*.95+.22,.22*np.exp(-(d-1)*3.2))*f;z=np.maximum(z,-.55*f)
    if r>.045:z=z+.20*f*np.exp(-(d/.16)**2)
    alt[ix]+=(z*r*3.4*(d<2.6)).astype(np.float32);cor[ix]+=(.05*f*np.exp(-((d-1)/.25)**2)-.03*f*(d<.8)).astype(np.float32)
    if k in(9,14,22,31):  # crateras novas, com raios claros
        t=np.arctan2(P@np.cross(c,[.3,.8,.1]),P@np.cross(c,np.cross(c,[.3,.8,.1])));D=np.arccos(np.clip(P@c,-1,1))/r;g=np.abs(np.cos(t*5.5+k))**9+.7*np.abs(np.cos(t*8.5+1.3*k))**14;cor+=(.13*(.3+1.4*fb(6,50+k,3))*g*np.exp(-D*.17)*(D>1)+.16*np.exp(-(D/1.5)**2)).astype(np.float32)
co=np.maximum(np.cos(la),.06);gx=(np.roll(alt,-1,1)-np.roll(alt,1,1))/2*W/(2*np.pi)/co;gy=(np.roll(alt,-1,0)-np.roll(alt,1,0))/2*H/np.pi;gy[0]=gy[-1]=0;k=.55
Image.fromarray((np.clip(np.dstack([cor,.5+.5*np.tanh(gx*k),.5+.5*np.tanh(gy*k)]),0,1)*255+.5).astype(np.uint8)).save(f'{O}/lua.webp',quality=76,method=6)
