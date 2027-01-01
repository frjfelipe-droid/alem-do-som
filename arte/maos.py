# Mãos: dobra cada dedo nas juntas de verdade do corpo base (MakeHuman, CC0) e grava as formas em arte/maos.bin.
# uso: ARA=<assets> python3 maos.py [foto.png]   formas: solta, punho, aberta, teia
import os,sys,json,struct,numpy as np;from scipy.optimize import minimize
D=os.path.dirname(os.path.abspath(__file__));ARG=sys.argv[1:];sys.argv=sys.argv[:1]
s0=open(os.path.join(D,'gente_amostra.py')).read().replace("exec(compile(s,'gente_amostra','exec'))","");G={'__file__':os.path.join(D,'gente_amostra.py')};exec(s0,G);s1=G['s'];exec(compile(s1[:s1.index('MORF=[')],'g','exec'),G)
B,BON,IB,W0=G['B'],G['BON'],G['IB'],G['W0'];E_=G['elenco'].E
un=lambda a:a/np.linalg.norm(a)
g=np.radians
def gira(x,c,ax,t):
    t=np.asarray(t)[...,None];d=x-c;C,S=np.cos(t),np.sin(t);return c+d*C+np.cross(ax,d)*S+ax*(d@ax)[...,None]*(1-C)
def dobra(x,w,f,an,jun=0.,ax3=None):
    """x pontos, w [n,3] pesos do dedo f; an ângulos das 3 juntas; jun fecha os dedos lado a lado"""
    W=np.cumsum(w[:,::-1],1)[:,::-1];d=un(JO[f,1]-JO[f,0]);ax=un(AX-d*(AX@d))
    for j in(2,1,0):
        a=ax
        x=gira(x,JO[f,j],a,W[:,j]*an[j])
        if j==0 and jun:
            m=un(JO[2,1]-JO[2,0]);t=np.arcsin(np.clip(np.dot(np.cross(d-pa*(d@pa),m-pa*(m@pa)),pa),-1,1));x=gira(x,JO[f,0],pa,W[:,0]*t*jun)
    return x
def polegar(x,w,q):
    W=np.cumsum(w[:,::-1],1)[:,::-1];d=un(JO[0,2]-JO[0,1]);ax=un(np.cross(d,un(JO[0,3]-JO[0,2])+pa*.5))
    x=gira(x,JO[0,2],ax,W[:,2]*q[4]);x=gira(x,JO[0,1],ax,W[:,1]*q[3]);r=np.array(q[:3]);n=np.linalg.norm(r)+1e-9;return gira(x,JO[0,0],r/n,W[:,0]*n)
def forma(an,jun,pol):
    Y=X.copy();P=JO.copy()
    for f in range(1,5):
        Y=dobra(Y,DW[:,f],f,an[f-1],jun)
        P[f]=dobra(P[f],np.array([[0,0,0],[1,0,0],[0,1,0],[0,0,1.]]),f,an[f-1],jun)
    if jun==1:# punho: os dedos se encostam, sem vão entre eles
        la=un(AX);m=[((P[f,1]+P[f,2])/2)@la for f in range(5)];sg=np.sign(m[4]-m[2])
        for f,al in((1,-.0178),(3,.0168),(4,.0322)):
            k=(m[2]+sg*al-m[f])*la;W=np.cumsum(DW[:,f][:,::-1],1)[:,::-1];Y+=(W[:,:1]*.45+W[:,1:2]*.55)*k;P[f]+=np.array([[0],[.45+.3],[1],[1]])*k
    return Y,P,pol
PT=np.array([[0,0,0],[1,0,0],[0,1,0],[0,0,1.]])
def junto(an,jun,pol):
    Y,P,_=forma(an,jun,None);P0_=polegar(JO[0].copy(),PT,pol);P[0]=P0_;return polegar(Y,DW[:,0],pol),P
g=np.radians
Q0=None
def refaz(nome):
    '''formas da mão de uma pessoa do elenco'''
    global X,DW,TRI,JO,pa,AX,wr,el,Q0
    o=dict(E_[nome]);o={**E_[o['base']],**o} if 'base' in o else o
    v=G['macro'](o);M,J=G['postura'](v);pv=G['lbs'](v,W0,M)
    def jp(n,q='head'):
        i=IB[n];P=J[n+'____'+q];k=i if q=='tail' else IB[G['PB'][n]];return M[k][:3,:3]@P+M[k][:3,3]
    F=[q[0] for q in G['faces'](B) if max(q[0])<13380]
    esc=.1;wr=jp('wrist.L');el=jp('lowerarm01.L')
    dedo=np.zeros((len(pv),5,3))
    for f in range(5):
        for j in range(3):dedo[:,f,j]=W0[:,IB[f'finger{f+1}-{j+1}.L']]
    dw=dedo.sum((1,2));mw=sum(W0[:,IB[n]] for n in BON if n.endswith('.L') and ('metacarpal' in n or n.startswith('wrist')))
    use=np.nonzero((dw+mw>.02)&(np.arange(len(pv))<13380))[0]
    X=(pv[use]-wr)*esc;DW=dedo[use];TRI=[];mp={a:i for i,a in enumerate(use)}
    for q in F:
        if all(a in mp for a in q):
            k=[mp[a] for a in q];TRI.append(k[:3]);
            if len(k)==4:TRI.append([k[0],k[2],k[3]])
    TRI=np.array(TRI)
    JO=np.array([[(jp(f'finger{f+1}-{j+1}.L')-wr)*esc for j in range(3)]+[(jp(f'finger{f+1}-3.L','tail')-wr)*esc] for f in range(5)])
    dir_=un(JO[2,1]-JO[2,0]*1.0+un(JO[2,0])*.02);pa=un(np.cross(JO[1,0],JO[4,0]));AX=un(np.cross(un(JO[2,0]),-pa))
    # para que lado a palma olha: os dedos já vêm um pouco dobrados para ela
    if np.dot(JO[2,3]-JO[2,0]*(np.linalg.norm(JO[2,3])/np.linalg.norm(JO[2,0])),pa)<0:pa=-pa
    AX=un(np.cross(un(JO[2,0]),pa))# girar + em volta deste eixo leva o dedo para a palma
    # os dedos já vêm meio dobrados do corpo base: desconta essa dobra para cada junta chegar ao ângulo certo
    an_=lambda a,b:np.arccos(np.clip(un(a)@un(b),-1,1));JA=np.array([[np.arcsin(np.clip(un(JO[f,1]-JO[f,0])@pa,-1,1)),an_(JO[f,1]-JO[f,0],JO[f,2]-JO[f,1]),an_(JO[f,2]-JO[f,1],JO[f,3]-JO[f,2])] for f in range(1,5)])
    ate=lambda L:[g(a)-JA[i] for i,a in enumerate(L)]
    PUN=ate([[76,100,52],[80,101,54],[82,101,54],[84,99,52]])
    def ikPolegar():
        _,P,_=forma(PUN,1,None)
        # o polegar atravessa por fora da falange do meio do indicador e do médio
        fora=un(pa-AX*(pa@AX));pr=un(P[1,0]);mi=lambda f,k:P[f,1]*(1-k)+P[f,2]*k
        # a ponta deita sobre a falange do meio do médio; a junta fica sobre o indicador
        a=mi(1,.45)+fora*.0165-un(P[2,0]-P[1,0])*.006;b=mi(2,.45)+fora*.0135-un(P[2,0]-P[1,0])*.002
        d=un(JO[0,2]-JO[0,1]);ax=un(np.cross(d,un(JO[0,3]-JO[0,2])+pa*.5));d3=un(JO[0,3]-JO[0,2]);pad=un(np.cross(ax,d3));R4=np.r_[JO[0],[JO[0,3]+pad*.01]];W4=np.r_[PT,[[0,0,1.]]]
        lt=un(un(P[2,1]-P[1,1])+.25*pr)
        def cu(q):
            p=polegar(R4.copy(),W4,q);e=np.sum((p[2]-a)**2)*.35+np.sum((p[3]-b)**2)*1.4;e3=un(p[3]-p[2])
            return e*1e4+2.5*(1+un(p[4]-p[3])@fora)+2.*(1-e3@lt)+.01*np.sum(np.array(q[:3])**2)+1.5*max(0,-q[3])**2+3*max(0,-q[4])**2+3*max(0,q[3]-1.1)**2+3*max(0,q[4]-.95)**2
        return min((minimize(cu,np.random.default_rng(i).normal(0,.5,5),method='Nelder-Mead',options=dict(maxiter=6000,xatol=1e-4,fatol=1e-6)) for i in range(12)),key=lambda r:r.fun)
    if Q0 is None:Q0=ikPolegar().x
    qp=Q0
    SO=ate([[20,24,14],[24,28,16],[28,31,18],[31,33,19]])
    AB=ate([[4,8,5],[5,9,5],[7,10,6],[9,11,6]])
    FO={'solta':junto(SO,.25,qp*np.array([.10,.10,.10,.12,.18])),'punho':junto(PUN,1,qp),'aberta':junto(AB,0,qp*np.array([-.12,-.12,-.12,-.1,-.2])),'teia':junto([AB[0],PUN[1],PUN[2],AB[3]],0,qp*np.array([-.1,-.1,-.1,0,0]))}
    return X,FO,TRI,un(wr-el)
SAIDA=os.environ.get('SAI') or os.path.join(D,'../amostra/arte')
if __name__=='__main__':
    from scipy.spatial import cKDTree
    ELENCO=['fant','davi','ronin','ronin2','helix','capanga','livia','augusto','helena','zefa','nilo','tiao','marlene','caio','rui','marina','anna','maestro','musico','musica','est1','est2','est3','crianca','zangao'];RE=[];DE={}
    for nome in ELENCO:
        X,FO,TRI,d=refaz(nome);tm=(X@d).max();m=[(np.percentile(cKDTree(r[1]/r[4]).query(X/tm)[0]*tm*1000,95),i) for i,r in enumerate(RE) if nome not in('davi','ronin','ronin2','helix','capanga') or len(r[2])>1]
        if m and min(m)[0]<1.0:DE[nome]=min(m)[1]
        else:DE[nome]=len(RE);RE.append((nome,X,FO if nome in('fant','davi','ronin','ronin2','helix','capanga') else {'solta':FO['solta']},d,tm))
        print(nome,'usa',RE[DE[nome]][0],m and round(min(m)[0],2))
        if nome=='fant':F0=FO
    e=.000006;n=len(X);h={'n':n,'e':e,'de':DE,'r':[{'f':list(r[2]),'dir':r[3].tolist()} for r in RE]};b=b''.join(np.round(a/e).astype('<i2').tobytes() for r in RE for a in [r[1]]+[y-r[1] for y,_ in r[2].values()]);assert max(np.abs(r[1]).max() for r in RE)/e<32000
    t=json.dumps(h,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(os.path.join(SAIDA,'maos.bin'),'wb').write(struct.pack('<I',len(t))+t+b);print(n,len(RE),'mãos',len(b)//1024,'KB');FO=F0 if not os.environ.get('QUEM') else refaz(os.environ['QUEM'])[1]
    if ARG:
        import bpy;bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;k=0
        ma=bpy.data.materials.new('p');ma.use_nodes=True;ma.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.33,.24,1)
        uz=un(wr-el);ux=un(AX);uy=np.cross(uz,ux)
        for i,(nm,(Y,P)) in enumerate((k,v) for k,v in FO.items() if not os.environ.get('SO') or k in os.environ['SO']):
            for l,an in enumerate((0,90,180,270) if not os.environ.get('SO') else(0,-40,40,90)):
                Z=np.c_[Y@ux,Y@uy,-(Y@uz)]*10;c,s=np.cos(np.radians(an)),np.sin(np.radians(an));Z=np.c_[Z[:,0]*c-Z[:,1]*s+l*1.5,Z[:,0]*s+Z[:,1]*c,Z[:,2]-i*2.1]
                me=bpy.data.meshes.new('m');me.from_pydata(Z.tolist(),[],TRI.tolist());me.materials.append(ma);me.shade_smooth();ob=bpy.data.objects.new('m',me);sc.collection.objects.link(ob)
                mo=ob.modifiers.new('s','SUBSURF');mo.render_levels=1
        w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.28,.33,1)
        l=bpy.data.lights.new('l','SUN');l.energy=3.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.8,.3,.6);sc.collection.objects.link(lo)
        ca=bpy.data.cameras.new('c');ca.type='ORTHO';ca.ortho_scale=6.4 if os.environ.get('SO') else 8.6;co_y=-1 if os.environ.get('SO') else -4;co=bpy.data.objects.new('c',ca);co.location=(2.3 if co_y>-2 else 3,-20,co_y);co.rotation_euler=(np.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
        sc.render.engine='CYCLES';sc.cycles.samples=12;sc.render.resolution_x=1000;sc.render.resolution_y=1000 if co_y<-2 else 420;sc.render.filepath=ARG[0];bpy.ops.render.render(write_still=True)
