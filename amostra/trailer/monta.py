# monta o trailer: cenas filmadas por testes/trailer.js + textos (cart.js) + trilha (musica.py)
import cv2,numpy as np,subprocess,os,sys
S=os.environ['S']+'/tr/';W,H=1920,1080;h=816;y0=(H-h)//2;F=25
# início, quadros, cena, primeiro quadro, velocidade
C=[(75,'campus',0),(60,'lindo',0),(75,'nasce',0),(45,'buraco',0),(45,'queda',0),(60,'planta',0),(45,'noitefre',0),(15,'noitevoo',15),(60,'vale',0),(60,'zcara',0),(45,'ceifa2',0),(45,'rainha',0),(45,'sentcu',0),(45,'regente',0),
 (60,'rem4',0),(60,'diafre',0),(60,'luta2',0),(60,'raj',0),(55,'rem2',0),(15,'rem1',10),(30,'noitevoo',0),(90,'furo',0),(50,'vai',0),(90,'prom',0),(90,'aug',0),(60,'amo',0),(360,'menu',0)]
TX=[('t1',18,72),('t2',138,206),('t3',303,358),('t4',423,478),('t5',483,538),('q1',1206,1284),('q2',1296,1374),('nome',1680,1800),('sub',1705,1800)]
IM={k:cv2.imread(f'{S}ct/{k}.png',-1).astype(np.float32)/255 for k,_,_ in TX}
FL={360:.55,720:.8,1440:.7,1680:.55};N=1800
def cena(n):
    t=0
    for l,c,o in C:
        if n<t+l:return c,o+n-t,n-t,l
        t+=l
def quadro(n):
    c,k,p,l=cena(n);d=f'{S}{os.environ.get("P","fi")}/{c}/';q=k
    while q>0 and not os.path.exists(d+f'{q:04d}.jpg'):q-=1
    i=cv2.imread(d+f'{q:04d}.jpg')
    if i is None:i=np.zeros((680,1600,3),np.uint8);cv2.putText(i,c,(600,340),0,3,(90,90,90),5)
    i=cv2.resize(i,(W,h),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)/255
    g=cv2.GaussianBlur(i,(0,0),1.2);i=i+(i-g)*.18
    # entrada do preto nas partes calmas
    e=1.
    if n<25:e=n/25
    if 1200<=n<1440 and p<10:e=p/10
    if 1200<=n<1440 and l-p<8:e=min(e,(l-p)/8)
    if n>1774:e=(N-1-n)/25
    f=sum(v*np.exp(-(n-t)/4.) for t,v in FL.items() if 0<=n-t<30)
    i=np.clip(i*max(e,0)*(1+f*.9)+f*.16,0,1)
    o=np.zeros((H,W,3),np.float32);o[y0:y0+h]=i
    for t,a,b in TX:
        if a<=n<b:
            m=IM[t];z=min(1,(n-a)/9,(b-n)/7 if b<N else 1)
            if t=='nome':z=min(1,(n-a)/14);s=1.10-.10*(1-np.exp(-(n-a)/16))-.0
            else:s=1+.012*(n-a)/(b-a)
            if n>1774:z*=(N-1-n)/25
            m=cv2.warpAffine(m,np.float32([[s,0,W/2*(1-s)],[0,s,(690 if t=='nome' else H/2)*(1-s)]]),(W,H),flags=cv2.INTER_LINEAR)
            A=m[...,3:]*max(z,0);o=o*(1-A)+m[...,:3]*A
    return (np.clip(o,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='foto':
        L=[cv2.resize(quadro(int(x)),(480,270)) for x in sys.argv[3:]];L+=[np.zeros_like(L[0])]*(-len(L)%4)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]))
    else:
        from concurrent.futures import ProcessPoolExecutor
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i',S+(os.environ.get('SOM') or 'musica.wav'),'-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',sys.argv[1]],stdin=subprocess.PIPE)
        with ProcessPoolExecutor(4) as ex:
            for f in ex.map(quadro,range(N),chunksize=12):p.stdin.write(f.tobytes())
        p.stdin.close();p.wait()
