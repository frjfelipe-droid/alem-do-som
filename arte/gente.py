# Gera fonte/arte/<nome>.bin: malha com pesos, expressões, sombra assada no Blender e texturas.
# uso: python3 gente.py [nomes...]   (ARA=pasta assets do pacote npm ara3d-data)
import sys,os;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
from humano import *
import elenco,cv2,bpy
SAI=os.path.join(D,'../fonte/arte');os.makedirs(SAI,exist_ok=True);TX=A+'textures/'
CAT={o['id']:o for k in('outfits','hair','shoes','eyebrows','eyelashes','skins','eyes','teeth') for o in json.load(open(A+'catalog.json'))[k]}
W0=pesos();IB={n:i for i,n in enumerate(BON)};PB={b['name']:b['parent'] for b in BM['bones']}
# ---- ossos do jogo: 0 quadril 1 tronco 2 cabeça 3/4 braço E 5/6/7 perna E 8/9 braço D 10/11/12 perna D 13/14 olhos
K={'root':{0:1},'spine05':{0:1},'spine04':{0:.5,1:.5},'spine03':{1:1},'neck01':{1:.65,2:.35},'neck02':{1:.35,2:.65},'neck03':{1:.1,2:.9},'head':{2:1}}
for s,o in(('L',0),('R',5)):
    K.update({f'pelvis.{s}':{0:1},f'clavicle.{s}':{1:1},f'shoulder01.{s}':{1:.5,3+o:.5},f'upperarm01.{s}':{3+o:1},f'lowerarm01.{s}':{4+o:1},f'upperleg01.{s}':{5+o:1},f'lowerleg01.{s}':{6+o:1},f'foot.{s}':{7+o:1}})
def grupo(n):
    while n not in K:n=PB[n]
    return K[n]
GB=np.zeros((len(BON),15),np.float32)
for i,n in enumerate(BON):
    for k,w in grupo(n).items():GB[i,k]=w
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;s=np.linalg.norm(c)
    if s<1e-8:return np.eye(3)
    k=c/s;Q=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+Q*s+Q@Q*(1-d)
def eixo(k,t):
    k=k/np.linalg.norm(k);Q=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+Q*np.sin(t)+Q@Q*(1-np.cos(t))
def postura(v):
    """transformações que levam a pose em A da base à pose de descanso do jogo"""
    J=juntas(v);h=lambda n:J[n+'____head'];t=lambda n:J[n+'____tail'];M={}
    alvoD={};
    for s,x in(('L',1),('R',-1)):
        alvoD[f'upperarm01.{s}']=(h(f'lowerarm01.{s}'),np.array([.085*x*1.05,-.285,.002]));alvoD[f'lowerarm01.{s}']=(h(f'wrist.{s}'),np.array([.035*x,-.25,.045]))
        alvoD[f'upperleg01.{s}']=(h(f'lowerleg01.{s}'),np.array([.016*x,-.40,.010]));alvoD[f'lowerleg01.{s}']=(h(f'foot.{s}'),np.array([.012*x,-.43,-.030]));alvoD[f'foot.{s}']=(None,None)
    def m(n):
        if n in M:return M[n]
        P=m(PB[n]) if PB[n] else np.eye(4);R=P[:3,:3];c=P[:3,:3]@h(n)+P[:3,3];L=np.eye(3)
        if n in alvoD:
            if n.startswith('foot'):L=R.T
            else:
                e,d=alvoD[n];L=R.T@rot(R@(e-h(n)),d)@R if True else L
        if n.startswith('finger'):
            s=n[-1];f=int(n[6]);j=int(n[8]);wr=h(f'wrist.{s}');pa=np.cross(h(f'finger2-1.{s}')-wr,h(f'finger5-1.{s}')-wr)*(1 if s=='L' else -1);pa/=np.linalg.norm(pa)
            d=t(n)-h(n);ax=np.cross(d,-pa);a=[.10,.30,.34,.38,.44][f-1]*(1 if j>1 else .75)*(.6 if f==1 else 1);L=eixo(ax,a)
        G=np.eye(4);G[:3,:3]=R@L;G[:3,3]=c-G[:3,:3]@h(n);M[n]=G;return G
    for n in BON:m(n)
    return np.stack([M[n] for n in BON]),J
def lbs(v,W,M):
    H=np.c_[v,np.ones(len(v))];o=np.zeros_like(v);
    for b in np.nonzero(W.max(0)>0)[0]:o+=W[:,b:b+1]*(H@M[b].T)[:,:3]
    return o
def pesoP(rw):
    r,w=rw;w=np.clip(w,0,None);w=w/np.maximum(w.sum(1,keepdims=True),1e-6);return (W0[r]*w[...,None]).sum(1)
def le(f,al=False):
    i=cv2.imread(TX+f,-1)
    if al and i.shape[2]==3:i=np.dstack([i,np.full(i.shape[:2],255,'uint8')])
    return i if al else i[...,:3]
def ilhas(F):
    p={}
    def f(x):
        while p.setdefault(x,x)!=x:p[x]=p[p[x]];x=p[x]
        return x
    for _,u in F:
        a=f(int(u[0]))
        for q in u[1:]:p[f(int(q))]=a
    return np.array([f(int(u[0])) for _,u in F])
def tri(F):
    V=[];U=[]
    for a,b in F:
        for k in range(1,len(a)-1):V.append((a[0],a[k],a[k+1]));U.append((b[0],b[k],b[k+1]))
    return np.array(V),np.array(U)
def normais(v,T):
    n=np.zeros_like(v);c=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);
    for k in range(3):np.add.at(n,T[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
class Peca:
    def __init__(s,v,mor,W,F,uv,mat):
        s.mat=mat;T,U=tri(F);s.nv=normais(v,T);p=T.ravel().astype(np.int64)*1000003+U.ravel();_,i,inv=np.unique(p,return_index=True,return_inverse=True);s.vi=T.ravel()[i];s.ui=U.ravel()[i];s.T=inv.reshape(-1,3).astype(np.uint32)
        s.p=v[s.vi];s.n=s.nv[s.vi];s.uv=uv.reshape(-1,2)[s.ui].astype(float);s.W=W[s.vi];s.m=[d[s.vi] for d in mor];s.ao=np.ones(len(s.p))
def junta(L):
    r=L[0];o=0;A_=dict(p=[],n=[],uv=[],W=[],ao=[],T=[],m=[[] for _ in r.m])
    for q in L:
        for k in('p','n','uv','W','ao'):A_[k].append(getattr(q,k))
        A_['T'].append(q.T+o);o+=len(q.p)
        for i,d in enumerate(q.m):A_['m'][i].append(d)
    for k in('p','n','uv','W','ao','T'):setattr(r,k,np.concatenate(A_[k]))
    r.m=[np.concatenate(x) for x in A_['m']];return r
def assa(PS):
    """sombra de contato por vértice, calculada pelo Cycles"""
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=48;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.22;O=[]
    for q in PS:
        me=bpy.data.meshes.new('m');me.from_pydata([(a[0],-a[2],a[1]) for a in q.p.tolist()],[],q.T.tolist());me.polygons.foreach_set('use_smooth',[True]*len(q.T));c=me.color_attributes.new('ao','FLOAT_COLOR','POINT');me.color_attributes.active_color=c
        o=bpy.data.objects.new('m',me);sc.collection.objects.link(o);m=bpy.data.materials.new('m');me.materials.append(m);O.append(o)
        if q.mat in('fios','olho'):o.visible_diffuse=False;o.hide_render=q.mat=='olho'
    for o,q in zip(O,PS):
        if q.mat=='olho':continue
        for x,qx in zip(O,PS):x.select_set(x is o);x.hide_render=qx.mat=='olho' or(qx.mat=='fios' and q.mat!='fios')
        bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');a=np.zeros(len(q.p)*4,'f4');o.data.color_attributes['ao'].data.foreach_get('color',a);q.ao=np.clip(a.reshape(-1,4)[:,0],0,1)
def menos(P,k):
    """reduz triângulos no Blender, guardando os dados do vértice mais próximo"""
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('d');me.from_pydata(P.p.tolist(),[],P.T.tolist());o=bpy.data.objects.new('d',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=k
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([q.co[:] for q in e.vertices]);T=np.array([t.vertices[:] for t in e.loop_triangles],dtype='uint32');i=np.concatenate([((P.p[None]-v[a:a+256,None])**2).sum(2).argmin(1) for a in range(0,len(v),256)])
    P.p=v;P.T=T;P.n=P.n[i];P.uv=P.uv[i];P.W=P.W[i];P.ao=P.ao[i];P.m=[d[i] for d in P.m];return P
def lum(i):return i[...,:3].astype(float)@[.114,.587,.299]
def tinge(i,cor,mask=None,forca=1.):
    """recolore mantendo o relevo claro/escuro"""
    i=i.astype(float);L=lum(i);m=np.ones(L.shape,bool) if mask is None else mask>0;me=max(20,np.median(L[m]) if m.any() else 128);k=np.clip(L/me,.25,1.9)[...,None]
    t=np.array(cor[::-1],float)*k;t=np.where(t>255,255-(255*255/np.maximum(t,1))*.0,t);o=i[...,:3]*(1-forca)+np.clip(t,0,255)*forca;o=np.where(m[...,None],o,i[...,:3]);return np.dstack([o,i[...,3]]) if i.shape[2]==4 else o
def limpaLogo(i):
    """apaga logotipos: troca cor destoante pelo tecido em volta"""
    h=cv2.cvtColor(i,cv2.COLOR_BGR2LAB).astype(float);b=cv2.medianBlur(i,5);bg=cv2.GaussianBlur(cv2.resize(cv2.medianBlur(cv2.resize(i,(256,256),interpolation=3),31),i.shape[1::-1]),(0,0),6)
    d=np.linalg.norm(h-cv2.cvtColor(bg,cv2.COLOR_BGR2LAB).astype(float),axis=2);m=(d>16).astype('uint8');m=cv2.dilate(m,np.ones((7,7)));m=cv2.GaussianBlur(m.astype(float),(0,0),2)[...,None];return (i*(1-m)+bg*m).astype('uint8')
def padrao(t,h,w,cp,cor):
    y,x=np.mgrid[0:h,0:w].astype(float);r=np.random.default_rng(4)
    if t=='listra':m=((y/w*36)%1<.42).astype(float)
    elif t=='xadrez':
        a=((x/w*30)%1<.5)*.5+((y/w*30)%1<.5)*.5;f=(((x/w*30)%1-.5).__abs__()<.05)|(((y/w*30)%1-.5).__abs__()<.05);m=np.where(f,.0,a*.85)
    elif t=='bolinha':
        g=48;X=x/w*g;Y=y/w*g;X=X+(np.floor(Y)%2)*.5;m=(np.hypot(X%1-.5,Y%1-.5)<.19).astype(float)
    elif t=='flor':
        m=np.zeros((h,w),'f4')
        for _ in range(900):
            cx,cy,a,s=r.random()*w,r.random()*h,r.random()*6.3,w*(.0035+r.random()*.004)
            for k in range(5):cv2.ellipse(m,(int(cx+np.cos(a+k*1.257)*s),int(cy+np.sin(a+k*1.257)*s)),(int(s*.8),int(s*.5)),np.degrees(a+k*1.257),0,360,1.,-1,cv2.LINE_AA)
            cv2.circle(m,(int(cx),int(cy)),int(s*.4),.35,-1,cv2.LINE_AA)
    return cv2.GaussianBlur(m,(0,0),1.)[...,None]*1.
def mascara(F,uv,cl,n,h,w):
    U=uv.reshape(-1,2);M=np.zeros((h,w),'uint8')
    for (a,b),c in zip(F,cl):
        if c==n:cv2.fillConvexPoly(M,np.round(np.c_[U[b][:,0]*w,(1-U[b][:,1])*h]).astype('int32'),255)
    return cv2.dilate(M,np.ones((9,9)))
MORF=[('pisca',['eye-left-closure','eye-right-closure'],1.),('boca',['mouth-open'],.62),('sorri',['mouth-corner-puller'],.85),('triste',['mouth-depression'],.7),('sobe',['eyebrows-left-inner-up','eyebrows-right-inner-up'],.9),('brava',['eyebrows-left-down','eyebrows-right-down'],.9),('medo',['eye-left-opened-up','eye-right-opened-up','eyebrows-left-up','eyebrows-right-up'],.7)]
def pessoa(nome):
    o=dict(elenco.E[nome]);tr=o.get('traje')
    if 'base' in o:o={**elenco.E[o['base']],**o}
    v=macro(o);ra=max(o['raca'],key=o['raca'].get);mo=[]
    for _,L,k in MORF:
        x=v.copy()
        for l in L:alvo(f'expression/units/{ra}/{l}',x,k)
        mo.append(x)
    M,J=postura(v);fem=o['g']<.5;fr='female' if fem else 'male'
    idd='old' if o['id']>.78 else 'middleage' if o['id']>.6 else 'young';sk=f"skin_{idd}_{'african' if o['pele']=='negra' else 'caucasian'}_{fr}.jpg"
    hd=lambda n:J[n+'____head']
    # posições das juntas já na pose do jogo
    def jp(n):
        i=IB[n];P=hd(n);pi=IB[PB[n]] if PB[n] else i;return M[pi][:3,:3]@P+M[pi][:3,3]
    PS=[];corpoF=[q for q in faces(B) if max(q[0])<13380];apaga=set()
    def add(arq,mat,peso=None,ref=False):
        m,p=pack(arq);pv,rw=proxy(arq,v);mm=[proxy(arq,x)[0] for x in mo] if mat in('olho','fios') else [pv]*len(mo);W=pesoP(rw) if peso is None else np.tile(peso,(len(pv),1))
        F=faces(p);q=(lbs(pv,W,M),[lbs(x,W,M) if x is not pv else None for x in mm],W@GB,F,p['uvs'],mat);
        if not ref:apaga.update(p['deleteVerts'].tolist())
        d=[(a-q[0]) if a is not None else np.zeros_like(q[0]) for a in q[1]];return Peca(q[0],d,q[2],F,p['uvs'],mat),F,pv
    HE=np.eye(len(BON),dtype='f4')[IB['head']]
    vest=[];tex={}
    if not tr:
        c=CAT[o['roupa']];P,F,pv=add(c['file'],'roupa');uv=pack(c['file'])[1]['uvs'];im=le(c['material']['diffuse']);im=cv2.resize(im,(1024,1024),interpolation=3)
        if o['roupa'] in('male_casualsuit02','male_casualsuit04','female_casualsuit01'):im=limpaLogo(im)
        # classe por ilha: 1 tronco, 3 calça/saia, 2 camisa de dentro
        il=ilhas(F);cl=np.zeros(len(F),int);yq=J['upperleg01.L____head'][1]
        for u in np.unique(il):
            k=np.nonzero(il==u)[0];ys=np.concatenate([pv[F[i][0]][:,1] for i in k]);cl[k]=3 if ys.min()<yq-1.6 and ys.mean()<yq+.2 else 1
        if o['roupa']==elenco.J:
            red=cv2.resize(le(c['material']['diffuse']),(1024,1024),interpolation=3).astype(int);U=uv.reshape(-1,2)
            for u in np.unique(il):
                k=np.nonzero(il==u)[0]
                if cl[k[0]]==1:
                    cc=np.array([red[min(1023,int((1-U[F[i][1]][:,1].mean())*1024)),min(1023,int(U[F[i][1]][:,0].mean()*1024))] for i in k]).mean(0)
                    if cc[2]>cc[1]*1.18:cl[k]=2
        if o['roupa']==elenco.MA:
            g=cv2.resize(le(c['material']['diffuse']),(1024,1024),interpolation=3).astype(int);U=uv.reshape(-1,2)
            for u in np.unique(il):
                k=np.nonzero(il==u)[0];cc=np.array([g[min(1023,int((1-U[F[i][1]][:,1].mean())*1024)),min(1023,int(U[F[i][1]][:,0].mean()*1024))] for i in k]).mean(0);cl[k]=1 if cc.min()>200 else 3
        f=im.astype(float)
        for n,cr in((1,o.get('c1')),(2,o.get('c2')),(3,o.get('c3'))):
            if cr is None:continue
            mk=mascara(F,uv,cl,n,1024,1024)
            if not mk.any():continue
            base=f.copy()
            if o['roupa'] in(elenco.CA,elenco.BL,elenco.J) and (n==2 or (n==1 and o['roupa']!=elenco.J)):# tira a risca original
                g=lum(cv2.bilateralFilter(im,9,60,9));g=cv2.GaussianBlur(cv2.medianBlur(im,15),(0,0),5)*.8+30;base=np.dstack([lum(g)]*3)
            t=tinge(base,cr,mk,1.);
            if n==1 and o.get('pad'):pm=padrao(o['pad'],1024,1024,None,None);t2=tinge(base,o['cp'],mk,1.);t=t*(1-pm)+t2*pm
            f=np.where(mk[...,None]>0,t,f)
        roupa=np.clip(f,0,255).astype('uint8');nm=le(c['material']['normal']) if 'normal' in c['material'] else np.full((1024,1024,3),(255,128,128),'uint8');nm=cv2.resize(nm,(1024,1024),interpolation=3)
        if o.get('jaleco'):# alonga a barra do casaco
            y0=jp('upperleg01.L')[1];q=P.p[:,1];mk=np.isin(P.vi,np.unique(np.concatenate([F[i][0] for i in np.nonzero(cl==1)[0]])))&(np.abs(P.p[:,0])<2.6);d=np.clip((y0+1.6-q)/2.6,0,1)*mk;P.p[:,1]-=d*2.9;P.p[:,0]*=1+d*.10;P.p[:,2]*=1+d*.12
        s=CAT[o['sap']];Q,F2,_=add(s['file'],'roupa');sx=cv2.resize(le(s['material']['diffuse']),(256,256),interpolation=3);sx=np.clip(tinge(sx,o['cs']),0,255).astype('uint8');sn=cv2.resize(le(s['material']['normal']),(256,256),interpolation=3) if 'normal' in s['material'] else np.full((256,256,3),(255,128,128),'uint8')
        T=np.zeros((1280,1024,3),'uint8');T[:1024]=roupa;T[1024:,:256]=sx;N=np.zeros((1280,1024,3),'uint8');N[:]=(255,128,128);N[:1024]=nm;N[1024:,:256]=sn
        P.uv=np.c_[P.uv[:,0],(1-P.uv[:,1])*.8];Q.uv=np.c_[Q.uv[:,0]*.25,.8+(1-Q.uv[:,1])*.2];tex['roupa']=(T,80);tex['roupaN']=(cv2.resize(N,(512,640),interpolation=3),82);vest=[P,Q]
    # pele: separa cabeça e resto
    WG=W0@GB;pv=lbs(v,W0,M);md=[lbs(x,W0,M)-pv for x in mo];uvb=B['uvs'];yc=J['neck01____head'][1]
    vis=[q for q in corpoF if not apaga.intersection(map(int,q[0]))];cab=[];cor=[]
    for q in vis:(cab if WG[q[0]][:,2].min()>.02 else cor).append(q)
    if tr:
        nk=(M[IB['neck01']][:3,:3]@J['neck02____head']+M[IB['neck01']][:3,3]);gola=lambda q:(pv[q[0]].mean(0)-nk)@np.array([0,1.,.30])<.05;cor=[q for q in corpoF if gola(q)];cab=[q for q in corpoF if not gola(q)]
    T_=le(sk);med=np.array([np.median(T_[900:1150,1650:1900,k]) for k in range(3)]);alv=np.array(elenco.PELE[o['pele']][::-1],float);T_=T_.astype(float)*(alv/med);R_=T_[...,2]-T_[...,1];nr=alv[2]-alv[1];ex=np.clip(R_-nr*1.25,0,None)*(.45 if fem else .62);T_[...,2]-=ex*.75;T_[...,1]+=ex*.25;T_[...,0]+=ex*.12;T_=np.clip(T_,0,255).astype('uint8')
    H=[Peca(pv,md,WG,cab,uvb,'pele')];Bd=[Peca(pv,[d*0 for d in md],WG,cor,uvb,'traje' if tr else 'pele')] if cor else []
    # atlas da pele por ilhas de uv
    U=uvb.reshape(-1,2);cx=[];AL=[(q,H[0],1.) for q in [cab]]+([(cor,Bd[0],.42)] if Bd and not tr else [])
    for F,P,es in AL:
        il=ilhas(F)
        for u in np.unique(il):
            i=np.unique(np.concatenate([F[k][1] for k in np.nonzero(il==u)[0]]));a=U[i].min(0);b=U[i].max(0);cx.append([P,i,a,b,es if es<1 or len(i)>900 else .3])
    cx.sort(key=lambda c:-(c[3]-c[2])[1]*c[4]);LA=1024;X=Y=hl=0;pos=[]
    for c in cx:
        w=int((c[3]-c[2])[0]*2048*c[4])+8;h=int((c[3]-c[2])[1]*2048*c[4])+8
        if X+w>LA:X=0;Y+=hl;hl=0
        pos.append((X,Y,w,h));X+=w;hl=max(hl,h)
    HA=int(np.ceil((Y+hl)/128)*128);AT=np.zeros((HA,LA,3),'uint8');AT[:]=np.median(T_.reshape(-1,3),0)
    for c,(X,Y,w,h) in zip(cx,pos):
        P,i,a,b,es=c;x0=a[0]*2048-4/es;y0=(1-b[1])*2048-4/es;Mt=np.array([[es,0,-x0*es],[0,es,-y0*es]]);AT[Y:Y+h,X:X+w]=cv2.warpAffine(T_,Mt,(w,h),flags=cv2.INTER_AREA if es<1 else 1,borderMode=cv2.BORDER_REPLICATE);k=np.isin(P.ui,i);uu=U[P.ui[k]]
        P.uv[k]=np.c_[(X+(uu[:,0]*2048-x0)*es)/LA,(Y+((1-uu[:,1])*2048-y0)*es)/HA]
    # barba por fazer pintada na própria pele
    td,_,_=add(CAT['teeth_base']['file'],'olho',None,True);bb=o.get('barba',0);olE=jp('eye.L');olD=jp('eye.R');oy=(olE[1]+olD[1])/2;oz=olE[2];dz=np.linalg.norm(olE-olD);bo=td.p[np.argsort(-td.p[:,2])[:200]].mean(0);my=(bo[1]-oy)/dz
    def zonaBarba(p):
        x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;z=(p[:,2]-oz)/dz;bx=np.clip((-.62-.55*np.clip(x-.35,0,1)*0-y+.45*np.clip(x-.45,0,.8))/.22,0,1);bq=np.clip((np.hypot(x/.50,(y-my+.02)/.17)-1)/.35,0,1);return bx*np.clip((y+2.45)/.35,0,1)*np.clip((z+1.35)/.5,0,1)*np.where(z>-.35,bq,1)
    if o.get('cab') or o.get('crespo'):
        p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;zc=(p[:,2]-oz)/dz;Lh=np.interp(zc,[-3.2,-2.1,-1.75,-1.3,-.75,-.25,.2],[-1.0,-.9,-.35,.10,.45,1.0,1.12]);z=np.clip((y-Lh-.05)/.2,0,1)*(1-((x>1.17)&(zc<-1.0)&(zc>-2.0)&(y<.42)&(y>-.9)));mk=np.zeros((HA,LA),'f4')
        for t in H[0].T:
            if z[t].max()>0:cv2.fillConvexPoly(mk,np.round(H[0].uv[t]*[LA,HA]).astype('int32'),float(z[t].mean()))
        mk=cv2.GaussianBlur(mk,(0,0),7)[...,None]*.88;g=lum(AT)[...,None];AT=np.clip(AT*(1-mk)+np.array(elenco.COR[o['cor']][::-1],float)*np.clip(g/max(np.median(g[mk[...,0]>.6]) if (mk>.6).any() else 1,1),.6,1.4)*.75*mk,0,255).astype('uint8')
    if bb:
        z=zonaBarba(H[0].p);mk=np.zeros((HA,LA),'f4')
        for t in H[0].T:
            if z[t].max()>0:cv2.fillConvexPoly(mk,np.round(H[0].uv[t]*[LA,HA]).astype('int32'),float(z[t].mean()))
        mk=cv2.GaussianBlur(mk,(0,0),5);r=np.random.default_rng(1).random((HA,LA)).astype('f4');r=cv2.GaussianBlur(r,(0,0),.8);r=(r-r.min())/(r.max()-r.min());lab=np.array(elenco.COR[o['cor']][::-1],float);kk=(mk*min(1,.25+bb*.6)*(.35+.65*(r>.5)))[...,None]*.75;kk*=(1-np.clip((AT[...,2:3].astype(float)-AT[...,1:2]-AT[...,1:2]*.62)/30,0,1)*.8);AT=np.clip(AT*(1-kk)+(lab*.6+AT*.25)*kk,0,255).astype('uint8')
    tex['pele']=(AT,84)
    # olhos e dentes
    e=Peca(*(lambda r:(r[0],r[1],r[2],r[3],r[4],'olho'))((lambda P=None:(lambda pvv,rw,p:(lbs(pvv,np.tile(HE,(len(pvv),1)),M),[np.zeros((len(pvv),3))]*len(mo),np.where((pvv[:,0]>0)[:,None],np.eye(15)[13],np.eye(15)[14]),[q for q in faces(p) if not(p['uvs'].reshape(-1,2)[q[1]][:,0].min()>.86 and p['uvs'].reshape(-1,2)[q[1]][:,1].max()<.14)],p['uvs']))(*proxy('proxies/eyes_high-poly.pack',v),pack('proxies/eyes_high-poly.pack')[1]))()))
    te=cv2.resize(le(CAT[o['olho']]['material']['diffuse']),(512,512),interpolation=3);tt=cv2.resize(le(CAT['teeth_base']['material']['diffuse']),(256,256),interpolation=3);tt=tt.astype(float);gm=np.clip((tt[...,2]/np.maximum(tt[...,1],1)-1.55)/.5,0,1)[...,None];tt=np.array([176,196,204])*np.clip(lum(tt)[...,None]/190,.86,1.05)*(1-gm)+tt*gm*.8;tt=np.clip(cv2.GaussianBlur(tt,(0,0),.7),0,255).astype('uint8');T2=np.zeros((512,768,3),'uint8');T2[:,:512]=te;T2[:256,512:]=tt;e.uv=np.c_[e.uv[:,0]*2/3,1-e.uv[:,1]];td.uv=np.c_[2/3+td.uv[:,0]/3,(1-td.uv[:,1])*.5];tex['olho']=(T2,84)
    # fios: cabelo, sobrancelha, cílios, barba
    td=menos(td,.22)
    FI=[];CR=[];TF=np.zeros((1024,1024,4),'uint8');cc=elenco.COR[o['cor']]
    if o.get('crespo'):
        p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;z=(p[:,2]-oz)/dz;Lh=np.interp(z,[-3.2,-2.1,-1.75,-1.3,-.75,-.25,.2],[-1.0,-.9,-.35,.10,.45,1.0,1.12]);zz=np.clip((y-Lh)/.16,0,1);zz*=1-((x>1.17)&(z<-1.0)&(z>-2.0)&(y<.42)&(y>-.9));CR.append((zz,o['crespo']))
    if o.get('cab') and not o.get('crespo'):
        c=CAT[o['cab']];P,F,_=add(c['file'],'fios',None,True);i=cv2.resize(le(c['material']['diffuse'],True),(768,768),interpolation=3);al=i[...,3]>60;L=lum(i);md=np.median(L[al]);hp=L-cv2.GaussianBlur(L,(0,0),9);sd=max(3.,hp[al].std());k=np.clip(.62*(L/max(md,12))**.6+.42+.30*np.clip(hp/sd,-1.6,2.4),.25,2.6);t=np.dstack([np.clip(np.array(cc[::-1])*k[...,None],0,255),i[...,3]]);
        TF[:768,:768]=np.clip(t,0,255).astype('uint8');TF[:768,:768,3]=i[...,3];P.uv=np.c_[(P.uv[:,0]%1.0000001)*.75,(1-P.uv[:,1]%1.0000001)*.75];FI.append(P)
    c=CAT[o['sob']];P,_,_=add(c['file'],'fios',None,True);i=cv2.resize(le(c['material']['diffuse'],True),(256,256),interpolation=3);i[...,:3]=np.clip(np.array(cc[::-1])*(.8 if o['cor'] in('branco','grisalho') else 1.3),0,255);i[...,3]=np.clip(i[...,3].astype(float)*(.75 if fem else 1.15),0,255);TF[:256,768:]=i;P.uv=np.c_[.75+P.uv[:,0]*.25,(1-P.uv[:,1])*.25];FI.append(P)
    c=CAT['eyelashes01'];P,_,_=add(c['file'],'fios',None,True);i=cv2.resize(le(c['material']['diffuse'],True),(256,256),interpolation=3);i[...,:3]=(20,24,32) if o['cor'] not in('branco','grisalho') else (84,92,104);i[...,3]=np.clip(i[...,3]*(.95 if fem and o['id']<.7 else .62),0,255);TF[256:512,768:]=i;P.uv=np.c_[.75+P.uv[:,0]*.25,.25+(1-P.uv[:,1])*.25];FI.append(P)
    def casca(z,alt,n,dens,cr=False):# barba e bigode: camadas de fios
        P0_=H[0];k=np.nonzero((z[P0_.T].min(1)>.04))[0]
        if not len(k):return
        i,inv=np.unique(P0_.T[k],return_inverse=True)
        for c in range(n):
            q=object.__new__(Peca);q.mat='fios';h=(c+.6)/n*alt;q.p=P0_.p[i]+(P0_.n[i]+[0,0 if cr else -.55*h/alt,0])*h*np.clip(z[i]*1.6,0,1)[:,None];q.n=P0_.n[i];q.W=P0_.W[i];q.m=[d[i] for d in P0_.m];q.ao=np.ones(len(i));q.T=inv.reshape(-1,3).astype('uint32');x=P0_.p[i]
            q.uv=np.c_[np.clip(.752+.246*np.abs(((np.arctan2(x[:,0],x[:,2]-oz+dz*1.2)*1.6)%2)-1),.752,.998),.505+.24*np.clip((oy-x[:,1])/dz/2.5,0,1)];
            if cr:
                a1=np.arctan2(x[:,0],x[:,2]-oz+dz*1.6);el=(x[:,1]-oy)/dz;q.uv=np.c_[.752+.246*np.abs((a1*2.2)%2-1),.752+.246*np.abs((el*1.1+5)%2-1)];q.ao=np.full(len(i),.45+.55*c/n)
            FI.append(q)
        if cr:
            r=np.random.default_rng(5);g=np.zeros((256,256),'f4')
            for _ in range(int(dens)):
                x,y=r.random()*256,r.random()*256;cv2.ellipse(g,(int(x),int(y)),(int(2+r.random()*4),int(2+r.random()*3)),r.random()*180,0,int(200+r.random()*160),float(.5+r.random()*.5),2,cv2.LINE_AA)
            TF[768:,768:,:3]=np.clip(np.array(cc[::-1])*(.6+.6*g[...,None]),0,255);TF[768:,768:,3]=np.clip(g*300,0,255);return
        r=np.random.default_rng(3);g=np.zeros((256,256),'f4')
        for _ in range(int(dens)):
            x,y=r.random()*256,r.random()*256;l=8+r.random()*16;a=(r.random()-.5)*.7;cv2.line(g,(int(x),int(y)),(int(x+np.sin(a)*l),int(y+np.cos(a)*l)),float(.45+r.random()*.55),1,cv2.LINE_AA)
        TF[512:768,768:,:3]=np.clip(np.array(cc[::-1])*(.55+.6*g[...,None]),0,255);TF[512:768,768:,3]=np.clip(g*330,0,255)
    for zz,al in CR:casca(zz,al,7,1500,True)
    if bb>=.7:casca(np.maximum(0,zonaBarba(H[0].p)-.25)*1.33,.16,5,1500)
    if o.get('bigode'):
        p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;z=(p[:,2]-oz)/dz;casca(np.clip(1-np.abs(y-my-.27+.42*x*x)/.13,0,1)*np.clip((.50-x)/.14,0,1)*(z>.1),.13,6,2200)
    tex['fios']=(TF,82)
    PC=[H[0]]+Bd+vest+[e,td]+FI
    # escala: quadril a 0,93 m, pés no chão
    ho=jp('upperleg01.L')[1];mi=min(P.p[:,1].min() for P in PC);es=.93/(ho-mi)
    for P in PC:P.p=(P.p-[0,mi,0])*es;P.m=[d*es for d in P.m]
    jj=lambda n:((jp(n)-[0,mi,0])*es).round(4).tolist();q=jj('upperleg01.L')
    JG=[[0,.98,0],[0,1.1,jj('spine03')[2]],jj('neck03')]+[jj('upperarm01.L'),jj('lowerarm01.L'),jj('upperleg01.L'),jj('lowerleg01.L'),jj('foot.L'),jj('upperarm01.R'),jj('lowerarm01.R'),jj('upperleg01.R'),jj('lowerleg01.R'),jj('foot.R'),jj('eye.L'),jj('eye.R')]
    assa(PC);MM={'cabeca':H[0],'olho':junta([e,td]),'fios':junta(FI)}
    if Bd:MM['corpo']=Bd[0]
    if vest:MM['roupa']=junta(vest)
    buf=bytearray();hj={'j':JG,'m':{},'t':{},'morf':[m[0] for m in MORF],'alt':round(max(P.p[:,1].max() for P in PC),3)}
    def put(a):
        while len(buf)%4:buf.append(0)
        k=len(buf);buf.extend(a.tobytes());return k
    for n,P in MM.items():
        lo=P.p.min(0);sp=max((P.p.max(0)-lo).max(),1e-6);i4=np.argsort(-P.W,1)[:,:4];w4=np.take_along_axis(P.W,i4,1);w4=w4/w4.sum(1,keepdims=True);wq=np.round(w4*255).astype(int);wq[:,0]+=255-wq.sum(1)
        d={'mat':P.mat,'nv':len(P.p),'ni':P.T.size,'lo':lo.round(5).tolist(),'sp':float(sp),'p':put(np.round((P.p-lo)/sp*65535).astype('<u2')),'n':put(np.round(P.n*127).astype('i1')),'u':put(np.round(np.clip(P.uv,0,1)*65535).astype('<u2')),'si':put(i4.astype('u1')),'sw':put(wq.astype('u1')),'a':put(np.round(P.ao*255).astype('u1')),'i':put(P.T.ravel().astype('<u2') if len(P.p)<65536 else 1/0)}
        if n in('cabeca','olho','fios'):
            d['mo']=[]
            for x in P.m:
                k=np.nonzero(np.abs(x).max(1)>1e-4)[0];s=float(max(np.abs(x).max(),1e-6));d['mo'].append([len(k),s,put(k.astype('<u2')),put(np.round(x[k]/s*127).astype('i1'))])
        hj['m'][n]=d
    for n,(im,q) in tex.items():ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]);hj['t'][n]=[put(np.frombuffer(b.tobytes(),'u1')),len(b)]
    h=json.dumps(hj,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'{SAI}/{nome}.bin','wb').write(struct.pack('<I',len(h))+h+buf)
    print(nome,len(buf)//1024,'KB',{n:(len(P.p),len(P.T)) for n,P in MM.items()},{n:hj['t'][n][1]//1024 for n in tex},'alt',hj['alt'],flush=True)
if __name__=='__main__':
    for n in sys.argv[1:] or elenco.E:pessoa(n)
