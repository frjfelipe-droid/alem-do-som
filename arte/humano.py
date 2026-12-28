# Lê a base humana CC0 (MakeHuman, pacote npm ara3d-data) e monta um corpo vestido, com pesos e expressões.
import gzip,json,struct,os,numpy as np
A=os.environ.get('ARA','/tmp/ara3d-data/package/assets')+'/'
_c={}
def pack(f):
    if f not in _c:
        d=gzip.decompress(open(A+f,'rb').read());n=struct.unpack('<I',d[4:8])[0];h=json.loads(d[8:8+n]);o=8+n;r={}
        T={'Uint32Array':'<u4','Uint16Array':'<u2','Uint8Array':'u1','Float32Array':'<f4','Int32Array':'<i4','Int16Array':'<i2'}
        for a in h['arrays']:r[a['name']]=np.frombuffer(d,T[a['type']],a['length'],o+a['offset'])
        _c[f]=(h['meta'],r)
    return _c[f]
BM,B=pack('base.pack')
P0=B['positions'].reshape(-1,3).astype(float)
def alvo(n,dst,w):
    m,t=pack('targets.pack');a,l,e=m['targets'][n];s=slice(a,a+l);i=np.cumsum(t['idx'][s].astype(np.int64))
    d=[((t[c+'lo'][s].astype(int)|(t[c+'hi'][s].astype(int)<<8))) for c in'xyz'];d=np.stack([np.cumsum(np.where(q>32767,q-65536,q)) for q in d],1);d=((d+32768)%65536-32768)*e
    dst[i]+=d*w
def macro(o):
    """o: g 0 mulher..1 homem, id 0..1 (0.5 jovem adulto), musc, peso, alt 0..1, raca {african,asian,caucasian}"""
    v=P0.copy();T=pack('targets.pack')[0]['targets'];g=o['g'];a=o['id'];mu=o.get('musc',.5);we=o.get('peso',.5);hi=o.get('alt',.5);ra=o.get('raca',{'caucasian':1.})
    G={'male':g,'female':1-g};I={}
    if a<.5:
        q=(a-.1875)/(.5-.1875)
        if a<.1875:I={'baby':1-a/.1875,'child':a/.1875}
        else:I={'child':1-q,'young':q}
    else:I={'young':1-(a-.5)*2,'old':(a-.5)*2}
    M={'maxmuscle':max(0,mu*2-1),'minmuscle':max(0,1-mu*2)};M['averagemuscle']=1-sum(M.values())
    W={'maxweight':max(0,we*2-1),'minweight':max(0,1-we*2)};W['averageweight']=1-sum(W.values())
    H={'maxheight':max(0,hi*2-1),'minheight':max(0,1-hi*2)}
    def ap(n,w):
        if w>1e-4 and n in T:alvo(n,v,w)
    for gk,gw in G.items():
        for ik,iw in I.items():
            for rk,rw in ra.items():ap(f'macrodetails/{rk}-{gk}-{ik}',gw*iw*rw)
            for mk,mw in M.items():
                for wk,ww in W.items():
                    ap(f'macrodetails/universal-{gk}-{ik}-{mk}-{wk}',gw*iw*mw*ww)
                    for hk,hw in H.items():ap(f'macrodetails/height/{gk}-{ik}-{mk}-{wk}-{hk}',gw*iw*mw*ww*hw)
    for n,w in o.get('alvos',{}).items():
        if n not in T:raise SystemExit('alvo não existe: '+n)
        alvo(n,v,w)
    return v
def juntas(v):return{k:v[i].mean(0) for k,i in BM['joints'].items()}
def proxy(f,v):
    m,p=pack(f);r=p['refs'].reshape(-1,3);w=p['weights'].reshape(-1,3);of=p['offsets'].reshape(-1,3);s=np.array([1. if q is None else abs(v[q[0]][k]-v[q[1]][k])/q[2] for k,q in enumerate(m.get('scale') or [None]*3)])
    return (v[r]*w[...,None]).sum(1)+of*s,(r,w)
def faces(p):
    fv,fu=p['faceVerts'].astype(int),p['faceUVs'].astype(int);n=p['faceSizes'].astype(int) if 'faceSizes' in p else np.full(len(fv)//4,4);k=0;R=[]
    if (n==4).all() :
        q=fv.reshape(-1,4);u=fu.reshape(-1,4);return[(a[:3] if a[3]==a[0] or a[3]==a[2] else a,b[:3] if a[3]==a[0] or a[3]==a[2] else b) for a,b in zip(q,u)]
    st=len(fv)//len(n)
    if st*len(n)==len(fv) and n.sum()!=len(fv):return[(fv[i*st:i*st+c],fu[i*st:i*st+c]) for i,c in enumerate(n)]
    for c in n:R.append((fv[k:k+c],fu[k:k+c]));k+=c
    return R
BON=[b['name'] for b in BM['bones']]
def pesos():
    W=np.zeros((len(P0),len(BON)),np.float32);of=B['wOff']
    r=np.repeat(np.arange(len(P0)),np.diff(of));W[r,B['wBone']]=B['wVal'];s=W.sum(1,keepdims=True);return W/np.where(s>0,s,1)
