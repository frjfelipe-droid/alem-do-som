"""Refaz o balanço dos braços nos ciclos de andar e correr de mov.bin: cada braço acompanha a perna do lado oposto, o cotovelo fecha na frente e abre atrás.
uso: python3 bracos.py <humanoid_CMU_V2020.xml>"""
import sys,re,os,json,struct,numpy as np
A=os.path.dirname(os.path.abspath(__file__));t=open(A+'/movimento.py').read();t=re.sub(r"H=h5py\.File\(sys\.argv\[1\],'r'\)","H=None",t);xml=sys.argv[1]
sys.argv=['','',xml];__file__=A+'/movimento.py';exec(t[:t.index("\nciclo('anda'")])
p=f'{SAI}/mov.bin';b=open(p,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=bytearray(b[4+n:])
# amplitude e centro do ombro, cotovelo médio e quanto varia, abertura (graus)
P=dict(anda=(21,-3,20,9,8),anda2=(19,-2,17,8,8),anda3=(23,-3,22,9,8),trota=(33,-9,78,14,12),corre=(46,-10,92,20,13))
for k,(AM,CE,CO,VC,AB) in P.items():
    e=h['c'][k];N=e['n'];q=np.frombuffer(bytes(B[e['q']:e['q']+N*NB*8]),'<i2').reshape(N,NB,4)/32767.;Q=[R.from_quat(q[:,i]) for i in range(NB)]
    def coxa(i):v=(Q[0]*Q[i]).apply([0,-1,0]);return np.arctan2(v[:,2],-v[:,1])
    w=np.exp(-2j*np.pi*np.arange(N)/N);fe,fd=(np.angle((coxa(i)*w).sum()) for i in(13,17));d=np.angle(np.exp(1j*(fe-fd)));meio=fe-(d-np.pi*np.sign(d))/2 # as duas coxas em oposição exata
    fase={13:meio,17:meio+np.pi};u=2*np.pi*np.arange(N)/N;ex=lambda a:R.from_euler('x',np.asarray(a)[:,None],degrees=True)
    for o,c,x in((5,17,1),(9,13,-1)):
        f=np.cos(u+fase[c]);f2=np.cos(u+fase[c]-.35);al=np.radians(CE+AM*f);co=np.radians(CO+VC*f2)
        for i in range(N):
            ab=np.radians(AB-4*f[i]);U_=np.array([x*np.sin(ab),-np.cos(al[i])*np.cos(ab),np.sin(al[i])*np.cos(ab)]);g=al[i]+co[i];de=np.radians(-6-10*max(0,f2[i])*(CO/90));F=np.array([x*np.sin(ab*.4+de),-np.cos(g),np.sin(g)]);F/=np.linalg.norm(F)
            cl=mini(np.array([x*1.,0,0]),np.array([x*1.,-.06,.05*f[i]]));a=J[o+2]-J[o+1];a2=J[o+3]-J[o+2];br=mini(a,U_);an=mini(br.apply(a2),F)*br;ma=an*R.from_euler('x',8+6*f2[i],degrees=True)
            for z,r in((o,cl),(o+1,cl.inv()*br),(o+2,br.inv()*an),(o+3,an.inv()*ma)):
                v=r.as_quat();v*=np.sign((v*q[i-1,z]).sum()+1e-9) if i else 1;q[i,z]=v
    B[e['q']:e['q']+N*NB*8]=np.round(q*32767).astype('<i2').tobytes();print(k,N,'coxas',round(float(np.degrees(d))))
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(p,'wb').write(struct.pack('<I',len(j))+j+B)
