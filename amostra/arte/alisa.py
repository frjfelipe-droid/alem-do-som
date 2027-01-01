# tira o tremor das gravações de movimento em mov.bin: emenda sem degrau nos que se repetem e sem vibração de quadro em quadro.
# rodar uma vez, por último (depois de movimento.py, poses.py, endireita.py e luta.py). python3 alisa.py [entrada] [saida]
import json,struct,sys,os,numpy as np
A=os.path.dirname(os.path.abspath(__file__));E=sys.argv[1] if len(sys.argv)>1 else A+'/mov.bin';Sa=sys.argv[2] if len(sys.argv)>2 else E
b=open(E,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);d=bytearray(b[4+n:])
if h.get('liso'):sys.exit('já foi alisado')
RAPIDO={'soco','chute','gancho','k1','k2','sk1','sk2','c1','c2','ras','arrasta','varre','tomba'}|{f'b{i}' for i in range(1,9)}|{f'g{i}' for i in range(1,6)}|{f'f{i}' for i in range(1,13)}
def alisa(x,s,l):
    N=len(x);r=min(int(s*3+1),N-1);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();i=np.arange(N)[:,None]+np.arange(-r,r+1)
    if l:return (x[i%N]*k[None,:,None]).sum(1)
    v=x[i.clip(0,N-1)].copy();a=i<0;z=i>=N;v[a]=2*x[0]-x[-i[a]];v[z]=2*x[-1]-x[2*(N-1)-i[z]];return (v*k[None,:,None]).sum(1)
def a2(x,l):
    y=np.concatenate([x[-2:],x,x[:2]]) if l else x
    return np.abs(y[2:]-2*y[1:-1]+y[:-2]).max() if len(y)>2 else 0
for k,c in h['c'].items():
    N=c['n'];l=c['l']
    if N<5:continue
    q=np.frombuffer(d,np.int16,N*84,c['q']).reshape(N,21,4)/32767.;p=np.frombuffer(d,np.float32,N*3,c['p']).reshape(N,3).astype(float)
    for t in range(1,N):q[t][(q[t]*q[t-1]).sum(1)<0]*=-1
    q=q.reshape(N,-1);a=a2(p,l)*1000,a2(q,l)*114.6;base=k[:-1] if k.endswith('e') and k[:-1] in h['c'] else k;s=.75 if base in RAPIDO else 1.35
    L=[]
    for x in(p,q):
        if l:
            sg=np.ones(x.shape[1])
            if x is q:
                w=np.repeat(np.sign((x[0].reshape(21,4)*x[-1].reshape(21,4)).sum(1)+1e-9),4);sg=w
            if (sg<0).any():# volta pelo outro lado da esfera: esse osso fica sem emenda
                e=np.where(sg<0,0,x[0]-x[-1]-(x[1]-x[0]+x[-1]-x[-2])/2)
            else:e=x[0]-x[-1]-(x[1]-x[0]+x[-1]-x[-2])/2
            x=x+e*((np.arange(N)+.5)/N-.5)[:,None]
            y=alisa(x,s,1);y=np.where(sg<0,alisa(x,s,0),y)
        else:y=alisa(x,s,0)
        L.append(y)
    p,q=L;q=q.reshape(N,21,4);q/=np.linalg.norm(q,axis=2,keepdims=True)
    if k in('anda','anda2','anda3','trota','corre','boxe','parado','nin','joelho','b1','soco','cai2','ras'):print('%-8s quadril mm %.1f -> %.1f  giro graus %.1f -> %.1f'%(k,a[0],a2(p,l)*1000,a[1],a2(q.reshape(N,-1),l)*114.6))
    d[c['q']:c['q']+N*168]=np.round(q*32767).clip(-32767,32767).astype('<i2').tobytes();d[c['p']:c['p']+N*12]=p.astype('<f4').tobytes()
h['liso']=1;t=json.dumps(h,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(Sa,'wb').write(struct.pack('<I',len(t))+t+d)
