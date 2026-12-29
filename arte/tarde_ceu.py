# céu do fim de tarde: kloppenheim_06_puresky (Poly Haven, CC0), aquecido perto do sol. uso: python3 tarde_ceu.py <ceu.hdr> <saida.webp>
import sys,cv2,numpy as np
from PIL import Image
h=cv2.imread(sys.argv[1],-1)[:,:,::-1].astype(np.float32);a,w=h.shape[:2];h=h[:int(a*.53)];l=(h*[.3,.59,.11]).sum(2,keepdims=True)
s=np.unravel_index(cv2.GaussianBlur(l[:,:,0].astype(np.float32),(0,0),6).argmax(),h.shape[:2]);print('sol',90-s[0]/a*180,'graus; x',s[1]/w)
y,x=np.mgrid[0:h.shape[0],0:w].astype(np.float32);el=np.radians(90-y/a*180);az=(x-s[1])/w*2*np.pi;e0=np.radians(11.)
d=np.sin(el)*np.sin(e0)+np.cos(el)*np.cos(e0)*np.cos(az);d=np.clip(d,-1,1)[...,None];el=el[...,None]
q=np.clip((d+.45)/1.45,0,1)**1.35*np.exp(-np.clip(el,0,2)*.95)+.40*np.exp(-np.clip(el,0,2)*5.);q=np.clip(q,0,1)
lu=l/(1+l*.22);quente=lu*np.array([1.75,.70,.25])*.62+.10*np.array([1.5,.7,.3]);frio=(l+(h-l)*.72)*np.array([.50,.60,.70])*.62
c=frio*1.5*(1-q)+quente*1.45*q;c+=np.array([1.5,.52,.13])*(.42*np.clip(d,0,1)**9)
v=np.sqrt(np.clip(c,0,4)/4);v=cv2.resize(v.astype(np.float32),(4096,1086),interpolation=cv2.INTER_AREA);Image.fromarray((v*255+.5).astype(np.uint8)).save(sys.argv[2],quality=86,method=6)
