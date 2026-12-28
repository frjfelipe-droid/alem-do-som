# camadas extras do capítulo 4, no mesmo formato das do vale: 37 areia, 38 neve, 39 arenito
# uso: python3 final_texturas.py   (baixa do Poly Haven, CC0, o que faltar em escaneadas/)
import json,subprocess,os,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))+'/';E=D+'escaneadas/'
N=['sand_03','snow_02','sandstone_cracks']
def um(n):
    if os.path.exists(E+n+'_a.jpg'):return
    d=json.loads(subprocess.check_output(['curl','-sf','-A','claude-code','https://api.polyhaven.com/files/'+n]))
    for k,s in(('Diffuse','d'),('nor_gl','n'),('arm','a')):
        u=d[k]['1k']['jpg']['url'];assert u.startswith('https://dl.polyhaven.org/'),u
        subprocess.run(['curl','-sf','--retry','2','-A','claude-code','-o',f'{E}{n}_{s}.jpg',u],check=True)
with ThreadPoolExecutor(6) as e:list(e.map(um,N))
le=lambda n,k,t:cv2.resize(cv2.imread(f'{E}{n}_{k}.jpg'),(t,t),interpolation=cv2.INTER_AREA)
def grava(a,L,q):cv2.imwrite(f'{D}../amostra/arte/{a}.webp',np.vstack(L),[cv2.IMWRITE_WEBP_QUALITY,q])
grava('fin_cor',[le(n,'d',512) for n in N],80);grava('fin_nor',[le(n,'n',512) for n in N],82)
o=[]
for n in N:a=le(n,'a',256);a[...,0]=0;o.append(a)
grava('fin_orm',o,78)
