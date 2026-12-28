# camadas extras da universidade (grama, madeira, piso, terra) no mesmo formato das fachadas: cor, relevo e AO/rugosidade
# uso: python3 campus_texturas.py   (lê escaneadas/, Poly Haven CC0, e grava em ../amostra/arte)
import cv2,numpy as np,os
D=os.path.dirname(os.path.abspath(__file__));N=['leafy_grass','wood_floor','interior_tiles','dirt_floor']
def le(n,k,t):return cv2.resize(cv2.imread(f'{D}/escaneadas/{n}_{k}.jpg'),(t,t),interpolation=cv2.INTER_AREA)
def grava(a,L,q):cv2.imwrite(f'{D}/../amostra/arte/{a}.webp',np.vstack(L),[cv2.IMWRITE_WEBP_QUALITY,q])
grava('cam_cor',[le(n,'d',512) for n in N],82);grava('cam_nor',[le(n,'n',512) for n in N],84)
o=[]
for n in N:
    a=le(n,'a',256);a[...,0]=0;o.append(a)   # azul = máscara de pintura (nenhuma)
grava('cam_orm',o,80)
