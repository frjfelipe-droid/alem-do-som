# junta o trailer com narração (cortes4.py) em Full HD: câmera parada, cor de cinema leve, legenda na faixa preta, nome que acende com a luz.  NOVAS=g4 python3 monta4.py saida.mp4 | foto saida.jpg quadros...
import cv2,numpy as np,subprocess,os,sys,json
from cortes4 import C,I,L,N,VO
S=os.environ['S']+'/tr/';W,H,h=1920,1080,816;y0=(H-h)//2;F=25
IM={k[:-4]:cv2.resize(cv2.imread(S+'ct4/'+k,-1),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255 for k in os.listdir(S+'ct4') if k.endswith('.png')}
LB=np.float32([.0722,.7152,.2126]);RG=np.random.default_rng(7);GR=[cv2.GaussianBlur(RG.normal(0,1,(h+64,W+64)).astype(np.float32),(0,0),.8) for _ in range(5)];GR=[g/g.std() for g in GR]
_y,_x=np.mgrid[0:h,0:W].astype(np.float32);VI=1-.09*np.clip((((_x/W-.5)*1.55)**2+((_y/h-.5)*1.15)**2)*1.9-.12,0,1)[...,None]
CL={};n_=0
for c in C:
    for i in range(c[1]):CL[n_+i]=(c,i)
    n_+=c[1]
FL={I['soco']+22:.5,I['c4']+95:.5,N-132:.55}
ENT={'ch1':24,'id':8,'ab1':14,'menu':20,'tel':6};SAI={'ch3':12,'am':10,'tel2':12,'id':6,'m2':4,'c3':4}
def pesa(i):# cenas antigas: a mesma cor pesada das novas
    l=(i@LB)[...,None];i=l+(i-l)*.74;i=i*.55+.45*(i*i*(3-2*i));s=np.clip(1-l*2,0,1);k=np.clip(l*1.6-.35,0,1);return np.clip(i*.92+s*np.float32([.020,.012,-.004])+k*np.float32([-.07,-.010,.038]),0,1)
def rosto(i):# soco: a luz do poste deixava a pele laranja
    l=(i@LB)[...,None];a=np.clip((i[...,2:]-i[...,:1]-.22)/.35,0,1);o=l+(i-l)*(1-.42*a);o=o*np.float32([1.06,1.0,.97]);return np.clip(o,0,1)
def filme(i,n):
    q=cv2.resize(i,(W//4,h//4),interpolation=cv2.INTER_AREA);l=q@LB;b=cv2.GaussianBlur(q*np.clip((l-.68)/.32,0,1)[...,None],(0,0),16)
    i=i+cv2.resize(b,(W,h),interpolation=cv2.INTER_LINEAR)*np.float32([.07,.09,.13]);i=i*1.06/(1+np.maximum(i*1.06-.86,0)*.45);l=(i@LB)[...,None];i=l+(i-l)*(1.08-.08*np.clip(l,0,1))
    i=i+np.clip(1-l*2.4,0,1)**2*np.float32([.014,.005,-.007])+np.clip(l*1.5-.45,0,1)*np.float32([-.026,.003,.018]);i=np.clip(i,0,1);i=(i*.80+.20*(i*i*(3-2*i)))*VI
    r=np.random.default_rng(n);y,x=r.integers(0,64,2);return i+(GR[n%5][y:y+h,x:x+W]*(.011-.006*np.clip(l[...,0],0,1)))[...,None]
def cola(o,m,z):
    A=m[...,3:]*z;return o*(1-A)+m[...,:3]*A
def quadro(n):
    (k,l,s,o,p),j=CL[n];out=np.zeros((H,W,3),np.float32)
    if s:
        i=cv2.imread(f'{S}{p}/{s}/{o+j:04d}.jpg')
        if i is None:print('FALTA',k,o+j);i=np.zeros((h,W,3),np.uint8)
        if i.shape[1]!=W:i=cv2.resize(i,(W,h),interpolation=cv2.INTER_AREA if i.shape[1]>W else cv2.INTER_LANCZOS4)
        i=i.astype(np.float32)/255
        if p=='fi2k' and s!='menu':i=pesa(i)
        if s=='rem4':i=rosto(i)
        i=i+(i-cv2.GaussianBlur(i,(0,0),1.1))*.28;i=filme(i,n);e=1.
        if k in ENT:e=min(e,(j+1)/ENT[k])
        if k in SAI:e=min(e,(l-j)/SAI[k])
        if n>N-26:e=min(e,(N-1-n)/25)
        f=sum(v*np.exp(-(n-t)/3.5) for t,v in FL.items() if 0<=n-t<25);out[y0:y0+h]=np.clip(i*max(e,0)*(1+f*.8)+f*.14,0,1)
    for q,(a,b,f,_) in enumerate(VO):
        d=int((b-a)*25)+4
        if f<=n<f+d:out=cola(out,IM[f'v{q}'],min(1,(n-f+1)/5,(f+d-n)/6))
    if n>=N-132:# o nome acende da esquerda para a direita, com um risco de luz
        t=n-(N-132);fim=max(0,min(1,(N-1-n)/25));X=-200+2400*(1-(1-min(1,t/34))**2);m=IM['nome'].copy();m[...,3]*=np.clip((X-np.arange(W))/260,0,1)[None];gl=np.exp(-((np.arange(W)-X)/120)**2)[None,:,None];m[...,:3]=np.clip(m[...,:3]+gl*.8,0,1);sc=1.05-.05*(1-np.exp(-t/30))
        m=cv2.warpAffine(m,np.float32([[sc,0,W/2*(1-sc)],[0,sc,690*(1-sc)]]),(W,H));out=cola(out,m,fim)
        br=fim*.85*np.exp(-max(0,t-22)/16)
        if br>.02:yy=np.arange(H)[:,None];xx=np.arange(W)[None];out+=(br*np.exp(-((yy-693)/3.2)**2)*np.exp(-np.abs(xx-X)/330)+br*.8*np.exp(-(((yy-693)/36)**2+((xx-X)/46)**2)))[...,None]*np.float32([1,.86,.62])
        if t>58:out=cola(out,IM['sub'],min(1,(t-58)/14)*fim)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='foto':
        o=[cv2.resize(quadro(int(x)),(960,540)) for x in sys.argv[3:]];o+=[o[0]*0]*(-len(o)%3);cv2.imwrite(sys.argv[2],np.vstack([np.hstack(o[i:i+3]) for i in range(0,len(o),3)]))
    else:
        from concurrent.futures import ProcessPoolExecutor
        cv2.setNumThreads(1);p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i',S+os.environ.get('SOM','m4.wav'),'-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
        with ProcessPoolExecutor(4) as ex:
            for f in ex.map(quadro,range(N),chunksize=10):p.stdin.write(f.tobytes())
        p.stdin.close();p.wait()
