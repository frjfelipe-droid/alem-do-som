# baixa as superfícies escaneadas do Poly Haven (todas CC0) para arte/escaneadas/
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'escaneadas');os.makedirs(D,exist_ok=True)
L='leafy_grass dirt_floor rock_face_03 sand_01 asphalt_04 concrete_wall_007 painted_plaster_wall brick_wall_006 wood_floor clay_roof_tiles_02 interior_tiles rough_linen'.split()
def um(n):
    d=json.loads(subprocess.check_output(['curl','-sf','-A','claude-code','https://api.polyhaven.com/files/'+n]))
    for k,s in(('Diffuse','d'),('nor_gl','n'),('arm','a')):
        u=d[k]['1k']['jpg']['url'];assert u.startswith('https://dl.polyhaven.org/'),u
        subprocess.run(['curl','-sf','--retry','2','-A','claude-code','-o',f'{D}/{n}_{s}.jpg',u],check=True)
    return n
with ThreadPoolExecutor(6) as e:print(*e.map(um,L))
