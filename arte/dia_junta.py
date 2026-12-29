# junta as peças de dia_modulos.py e as texturas lisas em três fitas (cor, relevo, sombra/brilho) e prepara o céu
# uso: python3 dia_junta.py <texturas> <modulos> <ceu.hdr> <saida>
import sys,cv2,numpy as np,json,os
TX,MO,CE,OUT=sys.argv[1:5];N=512
MODS=['verm','creme','escuro','ferro','verde','pedra','amar','grade','vidro','lojaA','lojaB','porta','rolo','cega','cegaB']
# nome, ganho de cor, saturação
LISAS=[('bitumen',(1.15,1.12,1.1),.5),('gravel_concrete',(1.55,1.5,1.42),.6),('clean_asphalt',(1.12,1.12,1.15),.5),('concrete_pavement',(1.45,1.42,1.36),.7),('blue_metal_plate',(1.6,1.6,1.6),.05),('wood_planks_grey',(1.5,1.15,.85),1.2),('leafy_grass',(.62,.92,.36),1.0),('stadium_limestone_gravel_floor',(1.05,1.0,.92),.9),('white_plaster_02',(1.25,1.22,1.15),.7),('red_bricks_02',(1,1,1),1),('asphalt_02',(1.0,1.0,1.02),.4)]
le=lambda f:cv2.imread(f)[:,:,::-1].astype(np.float32)/255
L=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);G=lambda c:np.where(c<.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
C,R,O=[],[],[]
for m in MODS:
    C.append(le(f'{MO}/{m}_cor.png'));R.append(le(f'{MO}/{m}_nor.png'));O.append(le(f'{MO}/{m}_orm.png'))
for n,g,s in LISAS:
    red=lambda a:cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
    c=L(red(le(f'{TX}/{n}_d.jpg')));l=(c*[.3,.59,.11]).sum(2,keepdims=True);C.append(G(np.clip((l+(c-l)*s)*g,0,1)).astype(np.float32))
    r=red(le(f'{TX}/{n}_n.jpg')).copy();r[:,:,2]=0;R.append(r);o=np.ones((N,N,3),np.float32);o[:,:,0]=red(le(f'{TX}/{n}_a.jpg'))[:,:,0] if os.path.exists(f'{TX}/{n}_a.jpg') else 1;o[:,:,1]=red(le(f'{TX}/{n}_r.jpg'))[:,:,0];O.append(o)
from PIL import Image
for k,F,q in(('cor',C,82),('nor',R,84),('orm',O,62)):Image.fromarray((np.clip(np.vstack(F),0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/dia_{k}.webp',quality=q,method=6)
# céu: metade de cima e um pouco do horizonte; guarda raiz da luz (até 4), com o azul menos roxo
h=cv2.imread(CE,-1)[:,:,::-1];a=h.shape[0];h=h[:int(a*.53)]/.55;l=(h*[.3,.59,.11]).sum(2,keepdims=True)
b=np.clip((h[:,:,2:]-h[:,:,:1])/np.maximum(h[:,:,2:],1e-3),0,1);h=h*(1+b*np.array([-.10,.16,.02]));y,x=np.mgrid[0:h.shape[0],0:h.shape[1]]
s=np.unravel_index(cv2.GaussianBlur(l[:,:,0].astype(np.float32),(0,0),3).argmax(),h.shape[:2]);print('sol',s[0]/a*180,'graus do alto; x',s[1]/h.shape[1])
v=np.sqrt(np.clip(h,0,4)/4);v=cv2.resize(v.astype(np.float32),(4096,1086),interpolation=cv2.INTER_AREA);Image.fromarray((v*255+.5).astype(np.uint8)).save(f'{OUT}/dia_ceu.webp',quality=86,method=6)
json.dump(json.load(open(f'{MO}/modulos.json')),open(f'{OUT}/modulos.json','w'),separators=(',',':'))
