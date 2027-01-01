# junta o trailer do dono (cortes3.py) com o filtro de cinema de monta.py.  monta3.py saida.mp4 | foto saida.jpg quadros...
import sys,os,numpy as np,monta as M
from cortes3 import C,I,L,N
M.C=[(l,(p,s) if s else None,o) for k,l,s,o,p in C];M.N=N
M.TX=[(k,I[k]+10,I[k]+L[k]-6) for k in('a1','a2','a3','a4','a5','a6')]+[('nome',N-130,N),('sub',N-102,N)]
M.FL={I['soco']+22:.0,I['c4']+127:.5,N-130:.6}
SUAVE={'chao':22,'mao':6,'idosos':16,'correm':8,'abracos':22,'treino':8,'amigos':8,'fazenda':12,'telhado':14,'c1':6,'c2':6,'c3':6,'menu':30}
FIM={'chao':16,'mao':5,'idosos':8,'ruina':6,'c1':4,'c2':9,'correm':8,'amigos':14,'telhado':22,'c3':5,'cidade':8}
cena0,im0,ex0=M.cena,M.cv2.imread,os.path.exists
def cena(n):
    c,q,p,l=cena0(n);M.AT=c
    return ('_preto',0,p,l) if c is None else (f'../{c[0]}/{c[1]}',q,p,l)
M.cena=cena
def le(p,*a):
    if '/_preto/' in p:return np.zeros((M.h,M.W,3),np.uint8)
    i=im0(p,*a)
    if i is not None and '/fi2k/' in p and '/menu/' not in p:i=pesa(i)
    return i
# cenas filmadas antes do clima pesado: a mesma cor, sombra azul petróleo e luz quente
def pesa(i):
    i=i.astype(np.float32)/255;l=(i@M.LB)[...,None];i=l+(i-l)*.74;i=i*(1-.45)+.45*(i*i*(3-2*i))
    s=np.clip(1-l*2,0,1);k=np.clip(l*1.6-.35,0,1);i=i*.90+s*np.float32([.020,.012,-.004])+k*np.float32([-.085,-.012,.045])
    return (np.clip(i,0,1)*255).astype(np.uint8)
M.cv2.imread=le;M.os.path.exists=lambda p:True if '/_preto/' in str(p) else ex0(p)
def escurece(n,p=0,l=0):
    e=1.
    for k,d in SUAVE.items():
        if I[k]<=n<I[k]+d:e=min(e,(n-I[k]+1)/d)
    for k,d in FIM.items():
        f=I[k]+L[k]
        if f-d<=n<f:e=min(e,(f-n)/d)
    return min(e,(N-1-n)/25) if n>N-26 else e
M.escurece=escurece
if __name__=='__main__':M.principal()
