# montagem com pausas dramáticas (par de musica2.py): cena, preto, texto no preto, batida. Usa o filtro e a saída de monta.py
# monta2.py saida.mp4 | foto saida.jpg quadros...
import sys,os,numpy as np,monta as M
P=None
M.C=[(30,P,0),(60,'campus',5),(15,P,0),(45,'lindo',5),(60,P,0),(75,'nasce',0),(15,P,0),(45,'buraco',0),(45,'queda',0),(30,P,0),(60,P,0),(60,'planta',0),(60,'vale',0),(45,'noitefre',0),(15,'noitevoo',15),(60,P,0),
 (45,'ceifa2',0),(45,'rainha',0),(45,'sentcu',0),(45,'regente',0),(60,'zcara',0),(60,P,0),(45,'diafre',5),(45,'luta2',0),(52,'raj',4),(53,'rem4',0),(45,'rem2',5),(30,'rem1',8),(30,'noitevoo',0),(90,'furo',0),(60,P,0),
 (75,'aug',5),(45,P,0),(90,'prom',0),(60,'amo',0),(50,'vai',0),(40,P,0),(360,'menu',0)]
M.TX=[('t1',152,206),('t2',422,477),('t3',662,717),('t5',1549,1587),('nome',2070,2190),('sub',2096,2190)]
M.N=sum(c[0] for c in M.C);assert M.N==2190
M.FL={30:.25,105:.25,300:.3,720:.5,765:.45,810:.45,855:.45,1020:.8,1065:.3,1110:.3,1179:.35,1200:.6,1260:.4,1320:.5,2070:.6}
ENT={30:14,210:6,480:12,1470:16,1590:12,1830:30}   # entra devagar do preto
SAI={90:10,390:0,1680:0,1545:12,1790:0}
cena0=M.cena;im0=M.cv2.imread
def cena(n):
    r=cena0(n);return r if r[0] else ('_preto',0,r[2],r[3])
M.cena=cena
M.cv2.imread=lambda p,*a:np.zeros((M.h,M.W,3),np.uint8) if '/_preto/' in p else im0(p,*a)
ex0=os.path.exists;M.os.path.exists=lambda p:True if '/_preto/' in str(p) else ex0(p)
def escurece(n,p=0,l=0):
    e=1.
    for f,d in ENT.items():
        if f<=n<f+d:e=min(e,(n-f+1)/d)
    for f,d in SAI.items():
        if d and f-d<=n<f:e=min(e,(f-n)/d)
    if n>2164:e=(2189-n)/25
    return e
M.escurece=escurece
if __name__=='__main__':M.principal()
