# deixa pescoço, braços e mãos no tom do rosto (a textura do corpo era mais clara e acinzentada).
# python3 arte/tom_pele.py tiao zefa caio est3 musico   Só quem tem pele escura: nas pessoas claras as mãos ficam vermelhas.
# Roda uma vez por pessoa, depois de gente_amostra.py; quem já passou fica marcado com "tom".
import json,struct,sys,os,numpy as np,cv2
PASTA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','amostra','arte')
K=.62 # quanto do caminho até o rosto
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def faz(n):
    f=os.path.join(PASTA,n+'.bin');b=open(f,'rb').read();c=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+c]);B=b[4+c:]
    if h.get('tom') or 'pele' not in h.get('t',{}):return print(n,'já feito ou sem pele')
    o,l=h['t']['pele'];im=cv2.imdecode(np.frombuffer(B,'u1',l,o),-1);H,W=im.shape[:2];lin=(im[:,:,:3]/255.)**2.2
    V=[];me={}
    for k in('cabeca','corpo'):
        m=h['m'].get(k)
        if not m or m['mat']!='pele':continue
        nv=m['nv'];g=lambda t,q,z:np.frombuffer(B,t,z,q)
        p=g('<u2',m['p'],nv*3).reshape(-1,3)/65535*m['sp']+np.array(m['lo']);u=g('<u2',m['u'],nv*2).reshape(-1,2)/65535*[W,H]
        si=g('u1',m['si'],nv*4).reshape(-1,4);sw=g('u1',m['sw'],nv*4).reshape(-1,4)/255.;I=g('<u2',m['i'],m['ni']).reshape(-1,3)
        cor=lin[np.clip(u[:,1].astype(int),0,H-1),np.clip(u[:,0].astype(int),0,W-1)];V.append((p,u,si,sw,I,cor))
    J=h['j'];P=np.vstack([v[0] for v in V]);C=np.vstack([v[5] for v in V]);SI=np.vstack([v[2] for v in V]);SW=np.vstack([v[3] for v in V]);ma=SI[np.arange(len(SI)),SW.argmax(1)]
    ro=(ma==4)&(P[:,1]>J[4][1]+.03)&(P[:,2]>J[4][2]+.03);alvo=np.median(C[ro],0)
    # cada osso tem a sua cor de pele; junta os que são da mesma parte
    G=np.ones((40,3))
    for gr in([3],[0,1,2],[5,6,9,10],[7,11],[8,12],[13,17],[14,18],[15,16,19,20]):
        s=np.isin(ma,gr)
        if s.sum()<15:continue
        q=np.median(C[s],0);a=np.clip((alvo/np.maximum(q,1e-4))**K,.35,1.25)
        for i in gr:G[i]=a
    if (ma==3).sum()>=15:G[4]=G[3]
    mapa=np.zeros((H,W,3),np.float32);tem=np.zeros((H,W),np.uint8)
    for p,u,si,sw,I,_ in V:
        w=sw/np.maximum(sw.sum(1,keepdims=True),1e-6);g=(G[np.minimum(si,39)]*w[:,:,None]).sum(1)
        q=1-sm(J[4][1]-.055,J[4][1]+.012,p[:,1]);q=np.where(np.abs(p[:,0])>.16,1,q)[:,None];g=1+(g-1)*q
        for t in I:
            a=u[t];x0,y0=np.floor(a.min(0)).astype(int)-1;x1,y1=np.ceil(a.max(0)).astype(int)+1
            if x1-x0>W/3 or y1-y0>H/3:continue
            x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1);X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
            d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
            if abs(d)<1e-6:continue
            r=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d;s=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d
            k=(r>-.12)&(s>-.12)&(r+s<1.12)
            if not k.any():continue
            r=np.clip(r,0,1);s=np.clip(s,0,1);v=g[t[0]]*(1-r-s)[...,None]+g[t[1]]*r[...,None]+g[t[2]]*s[...,None]
            mapa[y0:y1+1,x0:x1+1][k]=v[k];tem[y0:y1+1,x0:x1+1][k]=1
    # a beirada dos pedaços cresce um pouco, para não aparecer linha
    dd,lb=cv2.distanceTransformWithLabels(1-tem,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(tem==1);L=np.zeros((lb.max()+1,2),int);L[lb[ys,xs]]=np.stack([ys,xs],1);per=(dd<14);q=L[lb];cheio=np.where(per[...,None],mapa[q[...,0],q[...,1]],1)
    cheio=cv2.blur(cheio.astype(np.float32),(5,5));s_=(np.clip(lin*cheio,0,1)**(1/2.2)*255+.5).astype(np.uint8)
    if im.shape[2]==4:s_=np.dstack([s_,im[:,:,3]])
    nv=cv2.imencode('.webp',s_,[cv2.IMWRITE_WEBP_QUALITY,90])[1].tobytes()
    # a figura nova vai no fim; o lugar da antiga fica com as outras no mesmo ponto
    nv+=b'\0'*(-len(nv)%4);dif=l+(-l%4);prox=min([v[0] for v in h['t'].values() if v[0]>o]+[v for m in h['m'].values() for k,v in m.items() if isinstance(v,int) and k in('p','n','u','si','sw','a','i') and v>o]+[x for m in h['m'].values() for e in(m.get('mo') or []) for x in e[2:4] if x>o]+[len(B)])
    d=len(nv)-(prox-o);assert d%4==0 or True
    if d%4:nv+=b'\0'*(4-d%4);d=len(nv)-(prox-o)
    B2=B[:o]+nv+B[prox:];mv=lambda x:x+d if x>o else x
    for k in h['t']:h['t'][k][0]=mv(h['t'][k][0])
    h['t']['pele']=[o,len(nv)]
    for m in h['m'].values():
        for k in('p','n','u','si','sw','a','i'):
            if k in m:m[k]=mv(m[k])
        for e in(m.get('mo') or []):e[2]=mv(e[2]);e[3]=mv(e[3])
    h['tom']=1;j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f,'wb').write(struct.pack('<I',len(j))+j+B2)
    print(n,'ok',len(b),'->',4+len(j)+len(B2),'ganho braço',G[7].round(2),'mão',G[8].round(2))
for n in sys.argv[1:]:faz(n)
