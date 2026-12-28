# camadas extras do vale (capítulo 3), no mesmo formato das fachadas: 25 telha, 26 tábua, 27 madeira escura, 28 rocha, 29 terra arada,
# 30 paralelepípedo, 31 seixo do rio, 32 muro de pedra, 33 ferrugem, 34 estrada de terra, 35 reboco, 36 barro
# uso: python3 vale_texturas.py   (baixa do Poly Haven, CC0, o que faltar em escaneadas/)
import json,subprocess,os,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))+'/';E=D+'escaneadas/'
N=['clay_roof_tiles_02','weathered_planks','old_planks_02','rock_face_03','farm_soil','cobblestone_floor_08','dry_river_pebbles','rustic_stone_wall','rusty_metal_02','red_laterite_soil_stones','painted_plaster_wall','brown_mud_03']
def um(n):
    if os.path.exists(E+n+'_a.jpg'):return
    d=json.loads(subprocess.check_output(['curl','-sf','-A','claude-code','https://api.polyhaven.com/files/'+n]))
    for k,s in(('Diffuse','d'),('nor_gl','n'),('arm','a')):
        u=d[k]['1k']['jpg']['url'];assert u.startswith('https://dl.polyhaven.org/'),u
        subprocess.run(['curl','-sf','--retry','2','-A','claude-code','-o',f'{E}{n}_{s}.jpg',u],check=True)
with ThreadPoolExecutor(6) as e:list(e.map(um,N))
le=lambda n,k,t:cv2.resize(cv2.imread(f'{E}{n}_{k}.jpg'),(t,t),interpolation=cv2.INTER_AREA)
def grava(a,L,q):cv2.imwrite(f'{D}../amostra/arte/{a}.webp',np.vstack(L),[cv2.IMWRITE_WEBP_QUALITY,q])
grava('val_cor',[le(n,'d',512) for n in N],80);grava('val_nor',[le(n,'n',512) for n in N],82)
o=[]
for n in N:a=le(n,'a',256);a[...,0]=0;o.append(a)
grava('val_orm',o,78)
