# peças moldadas dos vilões, desenho próprio a partir das referências do dono.
# uso: python3 arte/viloes.py [veu1 veu2 brasa arcano justo maquina]   ou  BASE=helix python3 arte/viloes.py masc   ou  BASE=capanga ... sombra vazio
# materiais: 0 placa escura, 1 pano, 2 pano de cor, 3 luz, 4 metal da borda, 5 couro/borracha, 6 máscara clara, 7 vazio preto
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import herois as h
from herois import *
from capacetes import capacete
CB_=[(4,1)];pi=math.pi
def grade(G,mat,peso,borda=.5,fora=None,esp=False,corta=None):# malha de linhas e colunas, normais para fora
    G=np.array(G,float);n=nz(np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)));c=G.mean((0,1)) if fora is None else np.array(fora,float);n=n*np.sign((n*(G-c)).sum(-1).mean()+1e-9);a,d=G.shape[:2];i=np.array([x*d+y for x in range(a-1) for y in range(d-1) if not(corta and corta(x,y))]);junta(G.reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),mat,peso,borda,semente(),esp);return G
def tubo(pts,r,mat,peso,n=10,torc=0,esp=False,k=2):# corda ou chifre: r pode afinar; torc faz as voltas da corda
    P=np.array(pts,float);P=np.array([np.interp(np.linspace(0,1,len(P)*6),np.linspace(0,1,len(P)),P[:,i]) for i in range(3)]).T
    from scipy.ndimage import gaussian_filter1d as g
    Q=g(P,2.2,axis=0,mode='nearest');Q[0],Q[-1]=P[0],P[-1];t=nz(np.gradient(Q,axis=0));x=nz(np.cross(t,[.13,.21,.97]));y=np.cross(t,x);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]);R=r(s/s[-1]) if callable(r) else np.full(len(Q),r);a=np.arange(n+1)/n*2*pi;rows=[]
    for i in range(len(Q)):
        m=1+(.20*np.abs(np.cos(k*a/2+s[i]*torc)) if torc else 0);rows.append(Q[i]+(np.cos(a)*R[i]*m)[:,None]*x[i]+(np.sin(a)*R[i]*m)[:,None]*y[i])
    G=np.array(rows);nn=nz(G-Q[:,None]);a_,d=G.shape[:2];i=np.array([u*d+v for u in range(a_-1) for v in range(d-1)]);junta(G.reshape(-1,3),nn.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),mat,peso,.6,semente(),esp);return Q
def capuz(mat=1,ab=50,alto=.030,pico=.02,fundo=.0):# capuz aberto no rosto, com dobras e borda grossa
    f0=lambda u,f:0
    cab=Cab((7,6));U=np.linspace(-84,236,54);F=np.linspace(-88,88,45)
    def al(u,f):
        a,b=math.radians(u),math.radians(f);fr=max(0,1-abs(u-20)/50);nu=math.exp(-((u-150)/45)**2)
        aba=math.exp(-((u-36)/20)**2);return .021+alto*math.exp(-((u-75)/60)**2)*math.cos(b)**2+pico*nu*math.cos(b)**3+fundo*fr*math.cos(b)+aba*.026*math.cos(b)**.7+.012*abs(math.sin(b))**3*(1 if u<120 else max(0,1-(u-120)/50))+.016*math.exp(-((u-92)/16)**2)*math.exp(-(b/.35)**2)+.0035*math.sin(b*9+u*.06)*(1-math.cos(b)**4)+.0025*math.sin(u*.16+b*3)
    G=[[cab.P(math.radians(u),math.radians(f),al(u,f)) for f in F] for u in U]
    def corta(x,y):
        u,f=(U[x]+U[x+1])/2,(F[y]+F[y+1])/2;t=(u+84)/(24+84);return u<24 and abs(f)<ab*(.62+.38*math.sin(min(1,max(0,t))*pi*.75))
    grade(G,mat,CB_,corta=corta);G2=[[cab.P(math.radians(u),math.radians(f),al(u,f)-.007) for f in F] for u in U];G2=np.array(G2)
    # forro escuro por dentro
    n=nz(CC-G2);a,d=G2.shape[:2];i=np.array([x*d+y for x in range(a-1) for y in range(d-1) if not corta(x,y)]);junta(G2.reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),7,CB_,.5,semente())
    P=[];
    for u in np.linspace(-84,24,20):
        t=(u+84)/108;f=ab*(.62+.38*math.sin(t*pi*.75));P.append((u,f+2))
    L=[(u,f) for u,f in P]+[(27,f) for f in np.linspace(P[-1][1],-P[-1][1],14)[1:-1]]+[(u,-f) for u,f in P[::-1]]
    tubo([cab.P(math.radians(u),math.radians(f),al(u,f)-.002) for u,f in L],.0075,mat,CB_,8)
    return cab
def gola(mat=1,larg=1.0,baixo=1.345,dobras=1):# pano em volta do pescoço caindo nos ombros
    an=np.linspace(0,2*pi,73);G=[]
    for k,(y,m) in enumerate(((baixo,.0),(baixo+.045,.0),(1.425,.25),(1.455,.7),(1.482,1),(1.512,1),(1.534,1),(1.526,1))):
        row=[]
        for a in an:
            q=tor.P(min(y,1.465),a,.013+.006*larg+.005*dobras*math.sin(a*7+k*1.7));r=[.098,.094,.094,.080][min(3,max(0,k-4))];c=np.array([math.sin(a)*r,y+.006*math.sin(a*5+k*2)+.004*max(0,math.cos(a))*(k>4),.022+math.cos(a)*(r*.98)]);p=q*(1-m)+c*m
            if k<2:p=p+np.array([0,-.030*max(0,math.cos(a))**2*(1-k),0])
            row.append(p)
        G.append(row)
    grade(G,mat,lambda p:[(2,1-np.clip((p[:,1]-1.43)/.08,0,.7)),(3,np.clip((p[:,1]-1.43)/.08,0,.7))],fora=[0,1.40,.02])
def cinto(y=.985,w=.026,e=.007,mat=5,h_=.012):
    P,N=[],[]
    for f in np.linspace(0,2*pi,60,endpoint=False):
        p,n=sup(tor,y,f,h_);n[1]=0;P.append(p);N.append(n)
    fita(P,N,w,e,mat,[(0,.75),(1,.25)],fecha=True,esp=False)
def anel(T,u,h_,w,mat,os_,n=36,e=.005):
    P,N=[],[]
    for f in np.linspace(0,2*pi,n,endpoint=False):
        p,q=sup(T,u,f,h_);P.append(p);N.append(q)
    fita(P,N,w,e,mat,rig(os_),esp=True,fecha=True)
class Saia:# cone em volta do quadril: u=0 na cintura, 1 na barra
    def __init__(s,y0=1.0,y1=.62,ab=.10,pe=0):s.a,s.b,s.ab=y0,y1,ab
    def o(s,u):return np.array([0,s.a+(s.b-s.a)*u,.012])
    def r(s,u,f):return tor.r(max(.90,s.a+(s.b-s.a)*min(u,.2)),f)+s.ab*u
    def P(s,u,f,h_):return s.o(u)+np.array([np.sin(f),0,np.cos(f)])*(s.r(u,f)+h_)
def pperna(p):# o pano da saia segue o quadril em cima e as coxas embaixo
    t=np.clip((.93-p[:,1])/.34,0,1)*.62;d=np.clip(p[:,0]/.10*.5+.5,0,1);return[(0,1-t),(13,t*d),(17,t*(1-d))]
def saia(cortes,mat=1,y1=.62,ab=.10,borda=4,h_=.016,comp=1):# abas: (ângulo inicial, final)
    S=Saia(1.0,y1,ab)
    for f0,f1 in cortes:
        U=np.linspace(0,1,14);F=np.linspace(rd(f0),rd(f1),max(6,int(abs(f1-f0)/6)));m=(f0+f1)/2;w=abs(f1-f0)/2
        pt=lambda u,f:S.P(u*comp*(1-.10*abs((math.degrees(f)-m)/w)**2),f,h_+.006*math.sin(f*11+u*2)*u)
        G=np.array([[pt(u,f) for f in F] for u in U]);grade(G,mat,pperna,fora=[0,.85,.01]);n=nz(np.array([0,.85,.01])-G);a,d=G.shape[:2];i=np.array([x*d+y for x in range(a-1) for y in range(d-1)]);junta((G-nz(G-[0,.85,.01])*.004).reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),mat,pperna,.5,semente())
        if borda is not None:
            L=np.concatenate([G[:,0],G[-1,1:-1],G[::-1,-1]]);N=nz(L-np.array([0,.85,.01])*[1,0,1]-[0,1,0]*L);fita(L,N,.0065,.004,borda,pperna,esp=False)
def olhos(cab,mat=3,y=1.624,x=.034,w=11,hh=3.4,inc=6,al=.012):# fendas dos olhos
    placa(cab,[(6+inc*.2,24-w),(3.2,24),(6+inc,24+w),(6+hh+inc*.7,24+w*.5),(6+hh,24-w*.6)],al,mat,CB_,bis=.0008,passo=.005)
# rosto esculpido: a casca segue a cabeça e o relevo empurra para a frente (metros, a partir da linha dos olhos)
def rosto(alt=.012,mat=6,u1=62,f1=80,larg=1,sobr=.007,inc=.34,orb=.011,nariz=.016,maca=.006,fundo=.007,boca=0,queixo=.007,fino=.12,ex=None,suave=(8,7),n=(78,72),extra=None,u0=-84,borda=1):
    cab=Cab(suave);ye=J[21][1];ex=ex or J[21][0]+.002;U=np.radians(np.linspace(u0,u1,n[0]));F=np.radians(np.linspace(-f1,f1,n[1]))
    P=np.array([[cab.P(u,f,alt) for f in F] for u in U]);X,Y=P[...,0].copy(),P[...,1]-ye;A=np.abs(X);g=lambda a,m,q:np.exp(-((a-m)/q)**2);st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    linha=.0135+inc*(A-.018);D=np.zeros_like(X)
    D+=sobr*g(Y,linha,.0075)*st(.004,.014,A)*(1-st(.044,.066,A))                      # sobrancelha
    D-=orb*g(Y,linha-.0155,.0100)*g(A,ex,.0165)                                       # órbita
    D-=orb*.45*g(Y,.010,.012)*g(A,0,.010)                                             # raiz do nariz
    yn=np.clip((.014-Y)/.052,0,1);D+=nariz*(.25+.75*yn)*np.exp(-(A/(.0068+.0058*yn))**2)*st(.024,.006,Y)*st(-.0465,-.0375,Y)
    D+=nariz*.32*g(A,.0125,.0050)*g(Y,-.0335,.0060)                                   # asas do nariz
    D+=maca*g(A,.047,.017)*g(Y,-.024,.012)-fundo*g(A,.045,.014)*g(Y,-.058,.020)       # maçã e bochecha funda
    D+=queixo*g(A,0,.020)*g(Y,-.098,.014)-queixo*.55*g(A,0,.026)*g(Y,-.081,.0060)
    if boca:D+=boca*(.0062*g(A,0,.027)*g(Y,-.0640,.010)+.0040*g(A,0,.017)*g(Y,-.0575,.0040)+.0052*g(A,0,.018)*g(Y,-.0685,.0048)-.0062*g(A,0,.022)*g(Y,-.0628-6*A*A,.0017)-.0024*g(A,0,.0035)*g(Y,-.0510,.005)-.003*g(A,.0245,.004)*g(Y,-.0635,.005))
    if extra:D+=extra(A,Y,g,st)
    fr=st(.02,.07,P[...,2]-CC[2]);P[...,2]+=D*fr;P[...,0]*=1-fino*st(-.050,-.112,Y);P[...,0]*=larg
    from scipy.ndimage import gaussian_filter as gf
    cav=np.clip(.74+(D-gf(D,2.6))*140,.06,1);nn=nz(np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)));nn=nn*np.sign((nn*(P-CC)).sum(-1,keepdims=True));a,d=P.shape[:2];i=np.array([x*d+y for x in range(a-1) for y in range(d-1)])
    junta(P.reshape(-1,3),nn.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),mat,CB_,cav.reshape(-1),semente())
    # borda dobrada para dentro: a máscara tem espessura
    if borda:
        L=np.concatenate([P[-1],P[::-1,-1][1:],P[0,::-1][1:],P[1:,0][:-1]]);tubo(L[::3],.0022,mat,CB_,6)
    return cab
# ================= máscara de aço em placas: cantos vivos, faces retas, por cima do rosto da pessoa
# pontos em milímetros a partir da linha dos olhos (x para o lado, y para cima, z para a frente), medidos no rosto do Davi
PM=dict(a=(0,66,152),b=(30,76,143),c=(60,60,112),d=(76,30,70),e=(0,27,162),f=(20,17,163),g=(46,29,154),h=(69,25,116),e2=(0,9,157),f2=(15,8,154),g2=(43,16,146),h2=(62,9,121),
 p1=(12,-1,151),p4=(60,-6,122),p5=(41,-13,143),p6=(21,-10,148),n0=(0,-6,162),n1=(0,-33,178),n1s=(10,-35,170),n2=(0,-46,171),n2s=(18,-43,157),r=(52,-22,141),r2=(72,-12,100),s=(80,2,58),t=(54,-46,127),t2=(76,-40,72),
 m0=(0,-60,169),m1=(22,-60,161),m2=(43,-54,145),m3=(66,-46,104),m4=(78,-36,62),j0=(0,-62,168),j1=(22,-62,160),j2=(43,-56,144),j3=(66,-48,103),j4=(78,-38,61),
 k0=(0,-79,164),k1=(24,-81,160),c0=(0,-108,167),c1=(24,-110,161),c2=(40,-98,140),l=(69,-78,86),l2=(76,-66,58),u0=(0,-121,150),u1=(22,-121,144),u2=(42,-108,124))
PM.update(a=(0,66,154),b=(31,76,145),e=(0,26,171),f=(20,17,170),g=(47,30,160),h=(71,27,120),r=(54,-22,147),r2=(75,-13,102),t=(52,-46,125),n0=(0,-6,166),n1=(0,-33,182),n1s=(9,-35,172),c0=(0,-108,172),c1=(25,-110,166),k0=(0,-80,164),k1=(25,-81,160),j2=(45,-56,146),c2=(43,-98,143),l=(73,-78,88),e2=(0,7,158),f2=(15,5,155),g2=(43,13,147),h2=(63,8,121),p1=(12,-4,151),p5=(41,-12,143),p6=(21,-10,148))
# peças em quadros grandes; VIN: vincos que ficam vivos (o resto é chapa curva)
GRU=dict(cima='a.b.f.e b.g.f b.c.h.g c.d.h e.f.f2.e2 f.g.g2.f2 g.h.h2.g2 h.d.s.h2 h2.s.r2.p4 e2.f2.p1.n0 n0.p1.n2s.n1s n0.n1s.n1 n1.n1s.n2s.n2',
 face='n2.n2s.m1.m0 n2s.t.m2.m1 t.t2.m3.m2 t2.s.m4.m3 p1.p6.t.n2s p6.p5.r.t p5.p4.r2.r r.r2.t2.t r2.s.t2',
 mand='j0.j1.k1.k0 j1.j2.c2.k1 k0.k1.c1.c0 k1.c2.c1 j2.j3.l.c2 j3.j4.l2.l c0.c1.u1.u0 c1.c2.u2.u1 c2.l.u2')
VIN='a.e e.e2 e2.n0 n0.n1 n1.n2 n1.n1s n1s.n2s n0.n1s e.f f.g g.h h.d e2.f2 f2.g2 g2.h2 r.r2 r2.s p6.r r.t k1.c1 c1.c2 c0.c1 c2.l l.l2 j2.c2 k0.k1 k1.c2'
def facetada(muda={},grupos=GRU,rebite=1,vao=.5,chanfro=.9,vinco=VIN,folga=.0055,esp=.0034):
    import bpy,bmesh
    hx=os.environ.get('BASE')=='helix';p=dict(PM);p.update(muda);ye=J[21][1]
    def mm(v):
        x,y,z=v
        if hx:x*=.90;y*=(.86 if y<0 else .92);z=(z-60)*.95+45
        return Vector((x/1000,ye+y/1000,z/1000))
    p={k:mm(v) for k,v in p.items()};VI={frozenset(q.split('.')) for q in vinco.split()}
    for nome,F in grupos.items():
        bm=bmesh.new();V={}
        def v(k,s):
            q=p[k];c=(k,s if q.x>1e-6 else 1)
            if c not in V:V[c]=bm.verts.new((q.x*s,q.y,q.z))
            return V[c]
        for s in(1,-1):
            for f in F.split():
                k=f.split('.')
                try:bm.faces.new([v(q,s) for q in k])
                except ValueError:pass
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if sum(f.normal.dot(f.calc_center_median()-Vector(CC))*f.calc_area() for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        nm={q:k[0] for k,q in V.items()};cr=bm.edges.layers.float.new('crease_edge')
        for e in bm.edges:
            if frozenset(nm[q] for q in e.verts) in VI:e[cr]=1.
        me=bpy.data.meshes.new(nome);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(ob);m=ob.modifiers.new('u','SUBSURF');m.levels=m.render_levels=3;m.use_limit_surface=True
        e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();bm=bmesh.new();bm.from_mesh(e);bm.verts.ensure_lookup_table()
        # nunca encosta na pele: folga constante, suavizada
        nb=[[l.other_vert(q).index for l in q.link_edges] for q in bm.verts];D=np.zeros(len(bm.verts));Nn=[]
        for q in bm.verts:
            co,n,_,_=CT.find_nearest(q.co);u=(q.co-Vector(CC)).normalized();n=n if n.dot(u)>0 else u;a=(q.co-co).dot(n);h_=CT.ray_cast(q.co+u*.05,-u,.05);D[q.index]=max(0,folga-a if abs(a)<.03 else 0,(folga+.05-h_[3]) if h_[0] is not None else 0);Nn.append(u)
        for _ in range(10):D=np.maximum(D,np.array([.94*np.mean(D[k]) for k in nb]))
        for q in bm.verts:q.co+=Nn[q.index]*float(D[q.index])
        a=bmesh.ops.inset_region(bm,faces=bm.faces[:],thickness=vao/1000,use_even_offset=True,use_boundary=True)['faces'];bmesh.ops.delete(bm,geom=a,context='FACES')
        me=bpy.data.meshes.new(nome+'2');bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(nome+'2',me);bpy.context.collection.objects.link(ob)
        for f in me.polygons:f.use_smooth=True
        m=ob.modifiers.new('s','SOLIDIFY');m.thickness=esp;m.offset=-1;m.use_even_offset=False
        m=ob.modifiers.new('b','BEVEL');m.width=chanfro/1000;m.segments=2;m.limit_method='ANGLE';m.angle_limit=math.radians(15);m.harden_normals=True;m.material=1;me.materials.append(bpy.data.materials.new('a'));me.materials.append(bpy.data.materials.new('b'))
        e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();P=[];N=[];B=[]
        for t in e.loop_triangles:
            b=1. if e.polygons[t.polygon_index].material_index==1 else 0.
            for i,l in zip(t.vertices,t.loops):P.append(np.array(e.vertices[i].co));N.append(np.array(e.corner_normals[l].vector));B.append(b)
        junta(P,N,np.arange(len(P)).reshape(-1,3),6,CB_,np.array(B),1. if nome=='mand' else .2+.25*list(grupos).index(nome))
    if rebite:
        for k,d in(('d',(-4,2)),('s',(-6,-6)),('c',(-8,-4))):
            for s in(1,-1):
                q=p[k]+Vector((d[0]/1000,d[1]/1000,.02));u=np.array([1.,.1,.55]);o=Vector(np.array(q)+u*.05);h_=None
                T=BVHTree.FromPolygons([Vector(x) for x in np.concatenate(h.VP)],[tuple(map(int,x)) for x in np.concatenate(h.IX)]);h_=T.ray_cast(o,Vector(-nz(u)),.12)
                if h_[0] is None:continue
                c=np.array(h_[0]);n=np.array(h_[1]);c[0]*=s;n[0]*=s;torno([(0,.0016),(.0018,.0014),(.0028,.0002),(.0030,-.001)],c,n,6,CB_,esp=False,n=12)
OMB=[(6,.55),(5,.25),(2,.2)]
# ================= Véu Negro 1: capuz, faixa no rosto, cordas cruzadas
def veu1():
    cab=capuz(1,50,.030,.040);U=np.radians(np.linspace(-82,-3,26));F=np.radians(np.linspace(-70,70,34));casca(cab,U,F,lambda u,f:.011+.0016*math.sin(u*26+f*2)+.010*math.exp(-(math.degrees(f)/13)**2-((math.degrees(u)+8)/11)**2),1,CB_)
    U=np.radians(np.linspace(12,44,14));casca(cab,U,F,lambda u,f:.0085+.0012*math.sin(u*40+f*3),1,CB_);gola(1)
    for s in(1,-1):
        L=[(1.445,34*s),(1.38,24*s),(1.30,8*s),(1.20,-14*s),(1.10,-40*s),(1.02,-62*s)];tubo([tor.P(y,rd(f)%(2*pi),.020) for y,f in L],.0095,4,ptor,10,150)
    for s,y in((1,1.055),(-1,1.03)):
        p,n=sup(tor,y,rd(26 if s>0 else 40),.03);torno([(0,-.030),(.022,-.022),(.031,0),(.022,.022),(0,.030)],p,n,0,ptor,esp=False,n=18);torno([(.033,-.003),(.033,.003)],p,[0,1,0],2,ptor,esp=False,n=18)
    cinto(1.0,.036,.008,2);p,n=sup(tor,1.0,rd(-70)%(2*pi),.02)
    for k in(0,1):tubo([p,p+[-.02-.02*k,-.06,.01],p+[-.035-.03*k,-.17,.0],p+[-.03-.05*k,-.27,-.015]],lambda t:.016*(1-.3*t),2,pperna,8)
    om=Esf((.184,1.392,.010),(.062,.054,.066),-14);placa(om,[(18,-40),(12,0),(18,40),(34,44),(28,0),(34,-44)],.012,2,OMB,bis=.001,passo=.008)
    for u in(.18,.34,.50,.66,.82):anel(ant,u,.006,.0125,5 if u not in(.34,) else 2,7,28,.003)
    placa(ant,[(.22,-60),(.18,0),(.22,60),(.80,50),(.86,0),(.80,-50)],.013,0,rig(7),bis=.003,passo=.015)
    for u in(.52,.64,.76,.88):anel(can,u,.006,.018,5 if u!=.52 else 2,14,30,.004)
# ================= Véu Negro 2: máscara clara, capuz e placas
def veu2():
    cab=capuz(1,60,.030,.046);sm=lambda A,Y,g,st:-.0050*g(Y,-.0660+13*A*A,.0022)*st(.040,.030,A)+.0065*g(A,.036,.011)*g(Y,-.041,.009)+.0030*g(Y,-.0590+13*A*A,.0040)*st(.040,.030,A)
    facetada(dict(m1=(20,-59,161),m2=(42,-45,146),m3=(60,-27,116),m4=(70,-8,86),j1=(20,-61,160),j2=(42,-47,145),j3=(60,-29,115),j4=(70,-10,85),t=(48,-34,137),t2=(66,-16,104),s=(80,6,58),l=(68,-70,84),c0=(0,-116,160),c1=(16,-116,155),c2=(36,-98,140),u0=(0,-124,148),u1=(14,-124,143),n1=(0,-30,170),n1s=(8,-32,163),n2=(0,-42,165),g=(50,36,150),h=(70,34,114)),rebite=0);gola(1,1.6)
    for s in(1,):
        placa(tor,[(1.405,5),(1.410,40),(1.360,62),(1.270,56),(1.245,24),(1.250,5)],.022,0,ptor,bis=.004,passo=.016,graus=False,lomba=lambda x,y:.012*math.sin(pi*min(1,max(0,x))))
        for a,c in((1.232,1.160),(1.152,1.082)):placa(tor,[(a,4),(a,40),(c,38),(c,4)],.018,0,ptor,bis=.003,passo=.016,graus=False)
        placa(tor,[(1.24,46),(1.235,88),(1.09,92),(1.085,44)],.014,5,ptor,bis=.003,passo=.018,graus=False)
    for y in(1.20,1.12):P=[sup(tor,y,rd(f),.022) for f in np.linspace(38,100,14)];fita([p for p,_ in P],[n for _,n in P],.012,.004,5,ptor)
    placa(tor,[(1.42,128),(1.43,180),(1.42,232),(1.10,226),(1.09,180),(1.10,134)],.018,0,ptor,esp=False,bis=.004,passo=.02,graus=False)
    for f in(34,):P=[sup(tor,y,rd(f),.026) for y in np.linspace(1.462,1.36,10)];fita([p for p,_ in P],[n for _,n in P],.019,.006,5,ptor)
    om=Esf((.188,1.398,.012),(.078,.066,.082),-12)
    for a,al in((14,.014),(-14,.007),(-40,.0)):placa(om,[(a-14,-88),(a-19,0),(a-14,88),(a+24,92),(min(a+34,78),0),(a+24,-92)],al,0,OMB if a>0 else[(6,.8),(5,.2)],bis=.004,passo=.017)
    cinto(.995,.026,.010,5);
    p,n=sup(tor,.995,0,.02);caixa(p,[1,0,0],[0,1,0],n,(.040,.024,.007),0,rig(0),esp=False,bis=.004)
    p,n=sup(tor,.965,pi,.016);caixa(p+n*.018,[1,0,0],[0,1,0],n,(.056,.050,.022),5,rig(0),esp=False,bis=.010);caixa(p+n*.030+[0,.026,0],[1,0,0],[0,1,0],n,(.058,.026,.014),0,rig(0),esp=False,bis=.005)
    saia([(14,70),(-70,-14),(112,248)],1,.80,.035,None)
    placa(ant,[(.14,-80),(.10,0),(.14,80),(.84,70),(.90,0),(.84,-70)],.016,0,rig(7),bis=.004,passo=.016);placa(ant,[(-.06,-46),(-.09,0),(-.06,46),(.06,46),(.09,0),(.06,-46)],.022,0,[(7,.7),(6,.3)],bis=.006,passo=.014)
    for u in(.24,.74):anel(ant,u,.010,.010,5,7,30)
    placa(can,[(-.10,54),(-.12,90),(-.10,126),(.06,138),(.17,112),(.20,90),(.17,68),(.06,42)],.022,0,[(14,.75),(13,.25)],bis=.006,passo=.015,lomba=lambda x,y:.012*math.sin(pi*min(1,max(0,y))))
    placa(can,[(.28,52),(.26,90),(.28,128),(.74,122),(.80,90),(.74,58)],.014,0,rig(14),bis=.004,passo=.016)
    for u in(.30,.40,.50):anel(cox,u,.008,.011,5,13,40)
    for u in(.34,.62,.86):anel(can,u,.009,.012,5,14,32)
def rubra():# ninja de elite: armadura do Véu e capacete de lâminas
    capacete('rubro_v');gola(1,.9)
    for s in(1,):
        placa(tor,[(1.405,5),(1.410,40),(1.360,62),(1.270,56),(1.245,24),(1.250,5)],.022,0,ptor,bis=.004,passo=.016,graus=False,lomba=lambda x,y:.012*math.sin(pi*min(1,max(0,x))))
        for a,c in((1.232,1.160),(1.152,1.082)):placa(tor,[(a,4),(a,40),(c,38),(c,4)],.018,0,ptor,bis=.003,passo=.016,graus=False)
        placa(tor,[(1.24,46),(1.235,88),(1.09,92),(1.085,44)],.014,5,ptor,bis=.003,passo=.018,graus=False)
    for y in(1.20,1.12):P=[sup(tor,y,rd(f),.022) for f in np.linspace(38,100,14)];fita([p for p,_ in P],[n for _,n in P],.012,.004,5,ptor)
    placa(tor,[(1.42,128),(1.43,180),(1.42,232),(1.10,226),(1.09,180),(1.10,134)],.018,0,ptor,esp=False,bis=.004,passo=.02,graus=False)
    for f in(34,):P=[sup(tor,y,rd(f),.026) for y in np.linspace(1.462,1.36,10)];fita([p for p,_ in P],[n for _,n in P],.019,.006,5,ptor)
    om=Esf((.188,1.398,.012),(.078,.066,.082),-12)
    for a,al in((14,.014),(-14,.007),(-40,.0)):placa(om,[(a-14,-88),(a-19,0),(a-14,88),(a+24,92),(min(a+34,78),0),(a+24,-92)],al,0,OMB if a>0 else[(6,.8),(5,.2)],bis=.004,passo=.017)
    cinto(.995,.026,.010,5);
    p,n=sup(tor,.995,0,.02);caixa(p,[1,0,0],[0,1,0],n,(.040,.024,.007),0,rig(0),esp=False,bis=.004)
    p,n=sup(tor,.965,pi,.016);caixa(p+n*.018,[1,0,0],[0,1,0],n,(.056,.050,.022),5,rig(0),esp=False,bis=.010);caixa(p+n*.030+[0,.026,0],[1,0,0],[0,1,0],n,(.058,.026,.014),0,rig(0),esp=False,bis=.005)
    saia([(14,70),(-70,-14),(112,248)],1,.80,.035,None)
    placa(ant,[(.14,-80),(.10,0),(.14,80),(.84,70),(.90,0),(.84,-70)],.016,0,rig(7),bis=.004,passo=.016);placa(ant,[(-.06,-46),(-.09,0),(-.06,46),(.06,46),(.09,0),(.06,-46)],.022,0,[(7,.7),(6,.3)],bis=.006,passo=.014)
    for u in(.24,.74):anel(ant,u,.010,.010,5,7,30)
    placa(can,[(-.10,54),(-.12,90),(-.10,126),(.06,138),(.17,112),(.20,90),(.17,68),(.06,42)],.022,0,[(14,.75),(13,.25)],bis=.006,passo=.015,lomba=lambda x,y:.012*math.sin(pi*min(1,max(0,y))))
    placa(can,[(.28,52),(.26,90),(.28,128),(.74,122),(.80,90),(.74,58)],.014,0,rig(14),bis=.004,passo=.016)
    for u in(.30,.40,.50):anel(cox,u,.008,.011,5,13,40)
    for u in(.34,.62,.86):anel(can,u,.009,.012,5,14,32)
# ================= chefe Brasa: elmo com chifres, ombreiras largas, corda e brasa correndo nas placas
def brasa():
    fo=lambda u,f:.010*math.exp(-((math.degrees(u)-95)/45)**2)+.006*math.exp(-((math.degrees(u)+40)/20)**2)*math.cos(f)
    cab=Cab((5,4),fo);U=np.radians(np.linspace(-82,232,64));F=np.radians(np.linspace(-86,86,34));casca(cab,U,F,.010,0,CB_)
    olhos(cab,3,w=12,hh=2.6,inc=9,al=.0165)
    placa(cab,[(10,2),(20,38),(30,60),(70,34),(84,2)],.021,0,CB_,bis=.004,passo=.013);placa(cab,[(9,-7),(-10,0),(9,7),(60,9),(120,5),(120,-5),(60,-9)],.028,4,CB_,esp=False,bis=.003,passo=.012)
    placa(cab,[(-2,8),(-6,40),(-30,56),(-58,40),(-66,12),(-34,14)],.020,0,CB_,bis=.004,passo=.012);placa(cab,[(-16,-5),(-14,0),(-16,5),(-70,10),(-80,0),(-70,-10)],.030,4,CB_,esp=False,bis=.003,passo=.011)
    for k in range(3):placa(cab,[(-28-k*12,16),(-26-k*12,34),(-30-k*12,34),(-32-k*12,16)],.0225,3,CB_,bis=.0006,passo=.007)
    p,n=sup(cab,rd(62),rd(52),.012);tubo([p-n*.01,p+n*.05+[.02,.01,.02],p+[.085,.055,.035],p+[.088,.135,.030],p+[.050,.195,.045]],lambda t:.027*(1-t)**.75+.002,3,CB_,12,esp=True)
    torno([(.031,-.008),(.034,.0),(.034,.012),(.028,.018)],p,n,4,CB_,n=20)
    tubo([[math.sin(a)*.092,1.492-.018*math.cos(a),.026+math.cos(a)*.090] for a in np.linspace(0,2*pi,18)],.0125,2,[(3,.5),(2,.5)],10,130)
    for s in(1,-1):# faixas cruzadas no peito
        P=[sup(tor,y,rd(f)%(2*pi),.034+.003*(s>0)) for y,f in zip(np.linspace(1.45,1.16,30),np.linspace(40*s,-40*s,30))];fita([p for p,_ in P],[n for _,n in P],.020,.006,2,ptor,esp=False)
    placa(tor,[(1.425,3),(1.430,34),(1.395,58),(1.300,62),(1.235,38),(1.222,3)],.018,0,ptor,bis=.006,passo=.016,graus=False,lomba=lambda x,y:.012*math.sin(pi*min(1,max(0,x))))
    for q in([(1.40,16),(1.375,26),(1.35,18),(1.31,30),(1.27,22),(1.268,18),(1.30,25),(1.35,13),(1.375,21)],[(1.38,44),(1.35,52),(1.32,42),(1.318,38),(1.35,47)]):placa(tor,q,.0325,3,ptor,bis=.0008,passo=.008,graus=False)
    for k in range(3):placa(tor,[(1.19-.052*k,2),(1.205-.052*k,30),(1.155-.052*k,40),(1.135-.052*k,2)],.018,0,ptor,bis=.004,passo=.015,graus=False)
    placa(tor,[(1.42,120),(1.44,180),(1.42,240),(1.12,220),(1.08,180),(1.12,140)],.018,0,ptor,esp=False,bis=.005,passo=.02,graus=False)
    om=Esf((.200,1.415,.010),(.098,.060,.100),-20);placa(om,[(-8,-96),(-16,-40),(-22,0),(-16,40),(-8,96),(40,104),(74,60),(78,0),(74,-60),(40,-104)],.014,0,OMB,bis=.006,passo=.018,lomba=lambda x,y:.012*(1-x));placa(om,[(-13,-88),(-20,-40),(-26,0),(-20,40),(-13,88),(-8,88),(-14,40),(-20,0),(-14,-40),(-8,-88)],.019,4,OMB,bis=.002,passo=.012)
    for f,g in((-20,10),(16,-6),(46,8)):placa(om,[(6,f),(16,f+4),(26,f+g),(44,f+g+5),(48,f+g+8),(42,f+g+12),(22,f+8),(8,f+7)],.0275,3,OMB,bis=.0008,passo=.008)
    tubo([tor.P(1.02+.010*math.sin(a*2),a,.026) for a in np.linspace(0,2*pi,30)],.020,2,rig(0),12,95);p=tor.P(1.02,rd(58),.05);tubo([p,p+[.06,.03,-.01],p+[.085,-.04,-.02],p+[.05,-.10,-.02],p+[.055,-.22,-.01]],.015,2,pperna,12,110);torno([(.014,0),(.022,-.02),(.026,-.075),(.0,-.08)],p+[.055,-.22,-.01],[0,1,0],2,pperna,esp=False,n=14)
    saia([(-26,26),(34,84),(-84,-34),(140,220)],0,.66,.085,4,.020);S=Saia(1.0,.66,.085)
    for q in([(.20,2),(.30,8),(.44,1),(.60,6),(.76,-2),(.78,3),(.60,12),(.44,8),(.32,14),(.20,7)],[(.34,-14),(.44,-12),(.50,-16),(.42,-19)]):
        placa(S,q,.030,3,pperna,esp=False,bis=.0008,passo=.010,graus=False)
    placa(bra,[(.46,-80),(.42,0),(.46,80),(.90,70),(.98,0),(.90,-70)],.016,0,rig(6),bis=.004,passo=.016)
    placa(ant,[(-.06,-60),(-.14,0),(-.06,60),(.40,86),(.86,74),(.96,0),(.86,-74),(.40,-86)],.024,0,rig(7),bis=.006,passo=.017,lomba=lambda x,y:.016*(1-x));placa(ant,[(.06,-24),(.0,0),(.06,24),(.42,30),(.58,14),(.40,12),(.16,6),(.16,-6),(.40,-12),(.58,-14),(.42,-30)],.043,3,rig(7),bis=.001,passo=.010);torno([(.048,-.012),(.054,-.004),(.054,.008),(.048,.014)],J[8]-A_*.006,A_,4,[(8,.5),(7,.5)],n=20)
    placa(cox,[(.16,-60),(.12,0),(.30,20),(.52,6),(.70,20),(.92,4),(.80,-30),(.56,-50)],.034,4,rig(13),bis=.004,passo=.018)
    placa(can,[(-.10,50),(-.16,90),(-.10,130),(.30,140),(.62,122),(.70,90),(.62,58),(.30,40)],.020,0,rig(14),bis=.006,passo=.017,lomba=lambda x,y:.014*max(0,1-abs(y-.5)*2.2));placa(can,[(.66,52),(.62,90),(.66,128),(.96,140),(1.02,90),(.96,40)],.018,0,rig(14),bis=.005,passo=.016)
    for t,l in((.066,-.024),(.070,-.002),(.066,.020)):caixa(esfera_mao(t,l,.022),L_,A_,N_,(.0095,.018,.006),0,rig(8),bis=.003)
# ================= magos: capuz, máscara lisa, costelas acesas, ombreiras em pontas
def arcano():
    cab=capuz(1,58,.040,.060);facetada(dict(a=(0,78,160),e=(0,30,172),f=(18,16,166),n1=(0,-36,182),c0=(0,-116,168),c1=(13,-115,161),c2=(34,-100,140),k1=(16,-84,161),u0=(0,-128,150),u1=(10,-126,146),r=(54,-18,144),t=(48,-48,126)));gola(1,2.0,1.37)
    placa(tor,[(1.40,-5),(1.42,0),(1.40,5),(1.10,4),(1.05,0),(1.10,-4)],.026,4,ptor,esp=False,bis=.003,passo=.014,graus=False)
    for k in range(5):
        y=1.372-k*.052;placa(tor,[(y,6),(y-.004,30),(y+.022,66-k*4),(y+.004,68-k*4),(y-.026,32),(y-.024,6)],.019,0,ptor,bis=.004,passo=.013,graus=False);placa(tor,[(y-.024,7),(y-.026,32),(y+.002,62-k*4),(y-.008,62-k*4),(y-.036,32),(y-.034,7)],.009,3,ptor,bis=.0008,passo=.012,graus=False)
    placa(tor,[(1.36,150),(1.44,180),(1.36,210),(1.12,190),(1.04,180),(1.12,170)],.018,0,ptor,esp=False,bis=.004,passo=.018,graus=False)
    om=Esf((.190,1.405,.008),(.080,.060,.086),-16)
    for k in range(4):
        a=34-k*21;placa(om,[(a-10,-84),(a-22,-34),(a-34,2),(a-22,38),(a-10,86),(a+20,84),(min(82,a+30),0),(a+20,-84)],.026-k*.007,0,OMB if k<2 else[(6,.75),(5,.25)],bis=.003,passo=.016,lomba=lambda x,y:.010*(1-x));placa(om,[(a-22,-34),(a-34,2),(a-22,38),(a-18,38),(a-29,2),(a-18,-34)],.0385-k*.007,4,OMB if k<2 else[(6,.75),(5,.25)],bis=.001,passo=.010)
    cinto(1.0,.024,.008,5)
    for f in range(0,360,30):p,n=sup(tor,1.0,rd(f+15),.0195);torno([(.010,0),(.010,.003),(.006,.005),(0,.005)],p,n,4,rig(0),esp=False,n=12)
    saia([(38,96),(-96,-38)],0,.70,.06,4,.018);saia([(-9,9)],1,.50,.09,4,.020)
    for u,w in((.12,.018),(.80,.018)):anel(ant,u,.012,w,4,7,34,.006)
    placa(ant,[(.18,-100),(.18,100),(.76,96),(.76,-96)],.012,0,rig(7),bis=.003,passo=.016);placa(ant,[(.26,-18),(.44,0),(.26,18),(.32,24),(.52,4),(.70,14),(.72,0),(.70,-14),(.52,-4),(.32,-24)],.016,3,rig(7),bis=.0008,passo=.009)
    placa(can,[(-.12,60),(-.20,90),(-.12,120),(.10,128),(.40,120),(.62,90),(.40,60),(.10,52)],.022,0,rig(14),bis=.004,passo=.016,lomba=lambda x,y:.012*max(0,1-abs(y-.5)*2.2))
    for a in(.44,.66):placa(can,[(a,44),(a-.05,90),(a,136),(a+.20,128),(a+.30,90),(a+.20,52)],.017-(a>.5)*.004,0,rig(14),bis=.003,passo=.016)
    placa(cox,[(.18,-34),(.14,10),(.22,50),(.58,36),(.72,4),(.58,-26)],.018,0,rig(13),bis=.004,passo=.018)
# ================= Justiceiro: placas cinza, máscara de quinas, cabelo à mostra
def justo():
    capacete('linhas')
    placa(tor,[(1.425,3),(1.435,36),(1.400,60),(1.300,66),(1.250,46),(1.228,10),(1.232,3)],.020,0,ptor,bis=.006,passo=.016,graus=False,lomba=lambda x,y:.018*math.sin(pi*min(1,max(0,x))))
    for k in range(3):placa(tor,[(1.218-.062*k,3),(1.222-.062*k,24-2*k),(1.164-.062*k,24-2*k),(1.160-.062*k,3)],.020,0,ptor,bis=.004,passo=.014,graus=False,lomba=lambda x,y:.007*math.sin(pi*min(1,max(0,x)))*math.sin(pi*min(1,max(0,y))))
    placa(tor,[(1.21,34),(1.19,62),(1.06,54),(1.03,26),(1.10,30)],.014,0,ptor,bis=.004,passo=.016,graus=False);placa(tor,[(1.42,112),(1.43,180),(1.42,248),(1.14,224),(1.10,180),(1.14,136)],.018,0,ptor,esp=False,bis=.005,passo=.02,graus=False)
    for s in(1,-1):P=[sup(tor,y,rd(f)%(2*pi),.030) for y,f in zip(np.linspace(1.455,1.15,30),np.linspace(26*s,84*s,30))];fita([p for p,_ in P],[n for _,n in P],.017,.006,5,ptor,esp=False)
    P=[sup(tor,1.425,rd(f)%(2*pi),.022) for f in np.linspace(-46,46,24)];fita([p for p,_ in P],[n for _,n in P],.012,.005,5,ptor,esp=False);cinto(.99,.028,.010,5);saia([(40,140),(-140,-40)],1,.60,.07,None,.018)
    om=Esf((.192,1.398,.012),(.086,.074,.088),-12);placa(om,[(-26,-88),(-36,0),(-26,88),(20,100),(66,76),(76,0),(66,-76),(20,-100)],.012,0,OMB,bis=.006,passo=.017,lomba=lambda x,y:.006*x);placa(om,[(-20,-78),(-29,0),(-20,78),(-10,78),(-18,0),(-10,-78)],.021,0,OMB,bis=.002,passo=.012)
    placa(ant,[(-.04,-66),(-.12,0),(-.04,66),(.60,78),(.92,60),(.98,0),(.92,-60),(.60,-78)],.020,0,rig(7),bis=.006,passo=.017,lomba=lambda x,y:.012*(1-x));caixa(esfera_mao(.040,-.002,.024),L_,A_,N_,(.032,.028,.007),0,rig(8),bis=.005)
    for u in(.08,.82):anel(ant,u,.012,.012,5,7,30)
    placa(can,[(-.10,52),(-.14,90),(-.10,128),(.10,138),(.22,90),(.10,42)],.022,0,[(14,.75),(13,.25)],bis=.005,passo=.015,lomba=lambda x,y:.010*math.sin(pi*min(1,max(0,y))));placa(can,[(.28,48),(.25,90),(.28,132),(.82,124),(.88,90),(.82,56)],.016,0,rig(14),bis=.005,passo=.017)
# ================= máquina da Helixus: crânio branco, placas sobre cabos
def maquina():
    fo=lambda u,f:.012*math.exp(-((math.degrees(u)-85)/60)**2)-.004*math.exp(-((abs(math.degrees(f))-58)/14)**2)*math.exp(-((math.degrees(u)+20)/26)**2);cab=Cab((8,7),fo)
    U=np.radians(np.linspace(12,232,46));F=np.radians(np.linspace(-86,86,36));casca(cab,U,F,.014,6,CB_);U=np.radians(np.linspace(-80,14,30));casca(cab,U,F,.004,5,CB_)
    def foc(A,Y,g,st):
        k=st(.030,.014,A)*st(-.020,-.040,Y);al=np.where((A<.0085)&(Y<-.040)&(Y>-.104),-.0045*(np.sin((Y+.04)*2*pi/.0098)>0),0);return .020*k*(1-.35*st(-.075,-.11,Y))+al-.010*g(A,.047,.012)*g(Y,-.062,.022)-.012*g(A,.030,.017)*g(Y,.0,.015)
    rosto(.011,u1=34,f1=70,sobr=.008,inc=.12,orb=.004,nariz=.004,maca=.008,fundo=.0,queixo=.0,fino=.34,extra=foc)
    p,n=sup(cab,rd(4),rd(25),.008);d=nz(np.array([.20,.0,1.]));torno([(.0245,-.014),(.0245,.008),(.0205,.010),(.0195,.002)],p,d,6,CB_,n=28);torno([(.020,.002),(.012,.004)],p,d,7,CB_,n=24);torno([(r,.004+z) for r,z in domo(.0125,.006,5)],p,d,3,CB_,n=24)
    p,n=sup(cab,rd(4),rd(80),.008);torno([(.026,-.02),(.026,.010),(.020,.014),(.012,.010),(0,.010)],[p[0],1.60,.03],[1,0,0],5,CB_,n=20)
    for a in(24,62,100,140,168):
        s=math.sin(rd(a));c=math.cos(rd(a));tubo([[s*.052,1.545,.022+c*.050],[s*.070,1.50,.022+c*.066],[s*.084,1.455,.018+c*.074]],.0085,5,[(3,.5),(2,.5)],8,170,esp=True)
    placa(tor,[(1.425,0.5),(1.440,30),(1.410,58),(1.330,76),(1.250,66),(1.222,30),(1.200,.5)],.032,6,ptor,bis=.008,passo=.017,graus=False,lomba=lambda x,y:.016*math.sin(pi*min(1,max(0,x))));placa(tor,[(1.40,-14),(1.40,14),(1.37,12),(1.37,-12)],.053,5,ptor,esp=False,bis=.002,passo=.012,graus=False);placa(tor,[(1.268,-8),(1.268,8),(1.258,6),(1.258,-6)],.052,3,ptor,esp=False,bis=.001,passo=.01,graus=False)
    for k in range(5):
        y=1.18-k*.036;tubo([tor.P(y+.012*math.cos(rd(f)*2),rd(f),.002) for f in np.linspace(4,150,16)],.012,5,ptor,8,140,esp=True)
    for k in range(7):y=1.40-k*.058;p,n=sup(tor,y,pi,.012);caixa(p,[1,0,0],[0,1,0],n,(.028,.020,.018),6 if k%2 else 5,ptor,esp=False,bis=.006,af=(.7,.8))
    placa(tor,[(1.42,118),(1.42,166),(1.20,168),(1.16,130),(1.28,108)],.022,6,ptor,bis=.006,passo=.019,graus=False)
    placa(tor,[(1.005,-60),(1.010,-28),(.970,0),(1.010,28),(1.005,60),(.950,50),(.880,12),(.862,0),(.880,-12),(.950,-50)],.022,6,rig(0),esp=False,bis=.005,passo=.016,graus=False);placa(tor,[(1.006,70),(1.006,166),(.94,150),(.93,84)],.020,6,rig(0),bis=.005,passo=.018,graus=False)
    om=Esf((.194,1.398,.010),(.082,.074,.084),-10);placa(om,[(-28,-84),(-38,0),(-28,84),(20,100),(64,74),(74,0),(64,-74),(20,-100)],.010,6,OMB,bis=.007,passo=.018);q=om.P(rd(6),rd(48),.011);torno([(.013,0),(.013,.004),(.010,.004),(.007,.002),(0,.002)],q,nz(q-om.c),5,OMB,n=16)
    placa(bra,[(.44,-96),(.38,0),(.44,96),(.86,80),(.92,0),(.86,-80)],.014,6,rig(6),bis=.005,passo=.016);torno([(.030,-.05),(.036,-.044),(.036,.044),(.030,.05)],J[7],[1,0,0],5,[(7,.5),(6,.5)],n=18)
    placa(ant,[(.10,-100),(-.08,0),(.10,100),(.50,96),(.92,70),(.96,0),(.92,-70),(.50,-96)],.024,6,rig(7),bis=.007,passo=.017,lomba=lambda x,y:.012*(1-x));placa(ant,[(.30,30),(.26,64),(.80,60),(.88,34)],.036,2,rig(7),bis=.002,passo=.013)
    for t,l in((.090,-.030),(.096,-.011),(.096,.008),(.090,.026)):
        a=esfera_mao(t-.02,l,.018);tubo([a,a+A_*.04+N_*.004,a+A_*.085-N_*.014],lambda t:.0085*(1-t)+.001,5,rig(8),8,esp=True)
    placa(cox,[(.12,-70),(.08,20),(.16,110),(.62,118),(.88,90),(.80,30),(.84,-30),(.62,-74)],.018,6,rig(13),bis=.007,passo=.019,lomba=lambda x,y:.010*math.sin(pi*min(1,max(0,y))));placa(cox,[(.44,40),(.40,80),(.74,84),(.80,50)],.031,2,rig(13),bis=.002,passo=.016)
    torno([(.040,-.058),(.046,-.050),(.046,.050),(.040,.058)],J[14],[1,0,0],5,[(14,.5),(13,.5)],n=20)
    placa(can,[(.06,40),(.0,90),(.06,140),(.44,158),(.84,130),(.90,90),(.84,50),(.44,22)],.020,6,rig(14),bis=.007,passo=.018,lomba=lambda x,y:.014*max(0,1-abs(y-.5)*2));placa(can,[(.20,-30),(.20,-150),(.62,-156),(.62,-24)],.014,6,rig(14),bis=.006,passo=.019)
    an=J[16]-J[15];x=nz(np.cross([0,1,0],an));z=nz(np.array([an[0],0,an[2]]));c=J[15]*[1,0,1];caixa(c+z*.062+[0,.014,0],x,z,[0,1,0],(.052,.140,.014),5,rig(15),bis=.005);caixa(c+z*.060+[0,.052,0],x,z,[0,1,0],(.050,.090,.030),6,rig(15),bis=.012,af=(.7,.7));caixa(c+z*.165+[0,.034,0],x,z,[0,1,0],(.050,.045,.020),6,[(15,.3),(16,.7)],bis=.010,af=(.8,.7))
# ================= máscara de aço do Helixus (BASE=helix) e o homem sem rosto (BASE=capanga)
def masc():
    capacete('cinza')
    placa(tor,[(1.455,-3.2),(1.455,3.2),(1.425,2.4),(1.22,6.5),(1.17,0),(1.22,-6.5),(1.425,-2.4)],.010,2,ptor,esp=False,bis=.003,passo=.010,graus=False);placa(tor,[(1.468,-5),(1.468,5),(1.435,3.4),(1.435,-3.4)],.017,2,ptor,esp=False,bis=.004,passo=.009,graus=False)
def sombra():
    cab=Cab((9,8));U=np.radians(np.linspace(-82,234,60));F=np.radians(np.linspace(-87,87,40));
    placa(tor,[(1.462,2),(1.468,24),(1.425,20),(1.30,3),(1.30,1)],.008,6,ptor,bis=.002,passo=.010,graus=False);placa(tor,[(1.455,-3),(1.455,3),(1.425,2.4),(1.28,5),(1.28,-5),(1.425,-2.4)],.013,2,ptor,esp=False,bis=.003,passo=.010,graus=False)
    # chapéu: copa com vinco e aba caída na frente
    c=CC+[0,.058,-.018];an=np.linspace(0,2*pi,61);G=[]
    for r,y,k in((.180,-.006,1),(.182,-.001,1),(.150,.006,1),(.108,.010,1),(.106,.030,0),(.103,.075,0),(.094,.112,0),(.070,.122,0),(.030,.106,0),(.004,.104,0)):
        G.append([c+[math.sin(a)*r*.90,y+(k*(-.020*max(0,math.cos(a))+.014*abs(math.sin(a))**2)*(r/.18))-(0 if k else .016*max(0,1-abs(math.sin(a))*3)*(y>.1)),math.cos(a)*r*1.10] for a in an])
    grade(G,1,CB_,fora=[0,1.70,.02]);G=np.array(G[1:4]);H_=G-[0,.004,0];n=np.tile([0,-1.,0],(H_.shape[0]*H_.shape[1],1));d=H_.shape[1];i=np.array([x*d+y for x in range(len(H_)-1) for y in range(d-1)]);junta(H_.reshape(-1,3),n,np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),1,CB_,.5,semente())
    P=[c+[math.sin(a)*.106*.90,.024,math.cos(a)*.106*1.10] for a in an[:-1]];fita(P,[nz((p-c)*[1,0,1]) for p in P],.013,.004,5,CB_,esp=False,fecha=True)
    # sobretudo aberto, até o joelho, com gola
    S=Saia(1.06,.50,.085);G=[]
    ys=np.concatenate([np.linspace(1.44,1.06,10),np.linspace(1.0,.46,14)])
    A=np.radians(np.linspace(15,345,64))
    for y in ys:
        t=max(0,(1.04-y)/.58);G.append([[math.sin(a)*(r:=tor.r(max(y,.92),a)+.018+.085*t+.007*t*math.sin(a*9)),y,.012+math.cos(a)*r] for a in A])
    G=np.array(G);pe=lambda p:(lambda t,d,a,c:[(0,(1-a)*(1-t)),(1,a*(1-c)),(2,a*c),(13,(1-a)*t*d) if 0 else (13,(1-a)*t*d),][:3]+[(17,0)])(0,0,0,0)
    def pes(p):
        y=p[:,1];a=np.clip((y-.96)/.10,0,1);c=np.clip((y-1.10)/.12,0,1);t=np.clip((.93-y)/.40,0,1)*.6;d=np.clip(p[:,0]/.10*.5+.5,0,1);b0=y>1.0
        return[(0,np.where(b0,1-a,(1-t)*(1-a))),(1,a*(1-c)),(2,a*c),(13,(1-a)*t*(d>.5))]
    def pes2(p):
        y=p[:,1];t=np.clip((.93-y)/.40,0,1)*.6;d=np.clip(p[:,0]/.10*.5+.5,0,1);a=np.clip((y-.96)/.10,0,1);return[(0,1-t-a*(1-t)),(1,a),(13,t*d),(17,t*(1-d))]
    k=[i for i,y in enumerate(ys) if y>=1.06];grade(G[:len(k)],1,ptor,fora=[0,1.2,.01]);grade(G[len(k)-1:],1,pes2,fora=[0,.8,.01])
    I=G[len(k)-1:]-nz((G[len(k)-1:]-[0,0,.012])*[1,0,1])*.006;n=-nz((I-[0,0,.012])*[1,0,1]);a_,d=I.shape[:2];i=np.array([x*d+y for x in range(a_-1) for y in range(d-1)]);junta(I.reshape(-1,3),n.reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),1,pes2,.5,semente())
    for s in(1,-1):# lapelas e abas
        P=[sup(tor,y,rd(f*s)%(2*pi),.028) for y,f in zip(np.linspace(1.452,1.20,16),np.linspace(30,17,16))];fita([p for p,_ in P],[n for _,n in P],.030,.005,1,ptor,esp=False)
def vazio():# agente da Helixus: terno e capacete preto liso
    capacete('vazio_v');placa(tor,[(1.455,-3),(1.455,3),(1.425,2.4),(1.28,5),(1.28,-5),(1.425,-2.4)],.013,2,ptor,esp=False,bis=.003,passo=.010,graus=False)
# ================= sentinela: corpo de quatro metros em lâminas de metal temperado, reator no peito. No jogo a escala é 2,22
def senti():
    capacete('sentinela_v');mp=lambda t:math.sin(pi*min(1,max(0,t)));faixa=lambda S,u0,w,f0,f1,inc,h_,pw,mat=0,lo=.006,esp=True,bis=.004,n=5:placa(S,[(u0+inc*t,f0+(f1-f0)*t) for t in np.linspace(0,1,n)]+[(u0-w+inc*t,f0+(f1-f0)*t) for t in np.linspace(1,0,n)],h_,mat,pw,esp=esp,bis=bis,passo=.024,graus=False,lomba=lambda x,y:lo*mp(x))
    # tronco: lâminas em V, sobrepostas como costelas; o peito fica aberto no reator
    for k,y in enumerate(np.arange(1.448,1.02,-.050)):
        pe=1.20<y<1.42;q=1-.28*k/9;faixa(tor,y,.044,(21 if 1.24<y<1.40 else 13) if pe else 2.5,92*q+6,.050*q,.034+(.012 if pe else 0)-.0012*k,ptor,lo=.012 if pe else .006)
        if y<1.44:faixa(tor,y,.044,171,103,.040,.030,ptor)
    # reator: aro de seis lados, pás e núcleo aceso
    p,n=sup(tor,1.318,0,.030);torno([(.066,-.03),(.066,.010),(.058,.016),(.050,.008),(.050,-.004)],p,n,4,ptor,esp=False,n=6);torno([(.046,-.004),(.030,-.001),(.012,.004),(0,.005)],p,n,3,ptor,esp=False,n=18)
    for a in range(6):
        w=a*pi/3+pi/6;d=np.array([math.cos(w),math.sin(w),0]);caixa(p+d*.036+n*.004,d,nz(np.cross(n,d)),n,(.034,.007,.012),4,ptor,esp=False,bis=.0015)
    # espinha
    for k in range(9):
        y=1.445-k*.050;p,n=sup(tor,y,pi,.026);caixa(p,[1,0,0],[0,1,0],n,(.046-.002*k,.040,.030),0,ptor,esp=False,bis=.007,af=(.7,.75))
        if k<8:p,n=sup(tor,y-.025,pi,.026);caixa(p,[1,0,0],[0,1,0],n,(.020,.012,.020),3,ptor,esp=False,bis=.002)
    for a in(24,62,100,140,168):
        s=math.sin(rd(a));c=math.cos(rd(a));tubo([[s*.052,1.545,.022+c*.050],[s*.070,1.50,.022+c*.066],[s*.084,1.455,.018+c*.074]],.0095,5,[(3,.5),(2,.5)],8,170,esp=True)
    # quadril
    faixa(tor,1.012,.056,-64,64,0,.026,rig(0),esp=False,n=9);faixa(tor,1.010,.050,70,176,0,.026,rig(0));placa(tor,[(.955,-16),(.955,16),(.90,9),(.862,0),(.90,-9)],.030,0,rig(0),esp=False,bis=.006,passo=.016,graus=False)
    # ombro em três telhas
    om=Esf((.196,1.398,.010),(.090,.084,.092),-10)
    for a,al in((38,.020),(6,.013),(-26,.006)):placa(om,[(a-16,-88),(a-22,0),(a-16,88),(a+20,92),(min(a+28,80),0),(a+20,-92)],al,0,OMB if a>0 else[(6,.8),(5,.2)],bis=.005,passo=.020)
    # braços e pernas: lâminas inclinadas, metade de fora e metade de dentro
    def membro_(S,us,w,inc,h_,pw,cor=(-86,88)):
        for i,u in enumerate(us):
            hh=h_(u) if callable(h_) else h_;P=pw(u) if callable(pw) else pw;faixa(S,u+w,w*.90,cor[0],cor[1],inc,hh,P,lo=.007,n=7);faixa(S,u+w+inc,w*.90,cor[1]+4,cor[0]+356,-inc,hh-.003,P,lo=.004,n=7)
    membro_(bra,(.36,.52,.68,.84),.14,.07,.018,rig(6));membro_(ant,(.02,.17,.32,.47,.62,.77),.135,.08,lambda u:.028-.012*u,rig(7))
    membro_(cox,(.10,.215,.33,.445,.56,.675,.79),.103,.055,.022,lambda u:rig(13));membro_(can,(.12,.24,.36,.48,.60,.72,.84),.108,-.05,lambda u:.022-.008*u,rig(14))
    torno([(.030,-.056),(.040,-.048),(.040,.048),(.030,.056)],J[7],[1,0,0],4,[(7,.5),(6,.5)],n=12)
    for u,c in((.02,4),(.96,4)):anel(ant,u,.012,.012,c,7,28)
    placa(can,[(-.10,52),(-.15,90),(-.10,128),(.10,138),(.24,90),(.10,42)],.034,0,[(14,.75),(13,.25)],bis=.007,passo=.016,lomba=lambda x,y:.012*mp(y));placa(can,[(.00,78),(-.05,90),(.00,102),(.12,96),(.15,90),(.12,84)],.050,3,[(14,.75),(13,.25)],bis=.002,passo=.010)
    for t,l in((.090,-.030),(.096,-.011),(.096,.008),(.090,.026)):
        a=esfera_mao(t-.02,l,.018);tubo([a,a+A_*.04+N_*.004,a+A_*.080-N_*.010],lambda t:.0095*(1-t*.45),0,rig(8),8,esp=True)
    caixa(esfera_mao(.040,-.002,.026),L_,A_,N_,(.040,.034,.010),0,rig(8),bis=.006)
    # bota de chapa
    an=J[16]-J[15];x=nz(np.cross([0,1,0],an));z=nz(np.array([an[0],0,an[2]]));c=J[15]*[1,0,1];caixa(c+z*.062+[0,.014,0],x,z,[0,1,0],(.056,.146,.016),5,rig(15),bis=.005)
    for k,(d,h_,l) in enumerate(((-.010,.070,.052),(.052,.058,.046),(.108,.046,.044))):caixa(c+z*d+[0,h_*.72,0],x,z,[0,1,0],(.056-.003*k,l*.78,h_*.62),0,rig(15),bis=.010,af=(.72,.80))
    caixa(c+z*.172+[0,.032,0],x,z,[0,1,0],(.052,.040,.024),0,[(15,.3),(16,.7)],bis=.010,af=(.8,.7))
# ================= samurais do Véu: casaco aberto, lapelas de couro, faixa, duas espadas, braçadeira e perneira de pano
def bainha(pt,dr,l,mat_c,troca=1):# espada na cintura: bainha para trás, punho trançado para a frente
    d=nz(np.array(dr,float));x=nz(np.cross(d,[0,1,0]));u=np.cross(x,d);p=np.array(pt,float);cv=lambda t:p-d*l*t+u*(-.055*l*t*t);L=[cv(t) for t in np.linspace(0,1,7)]
    tubo(L,lambda t:.0150-.003*t,5,rig(0),10);k=cv(.985);torno([(.0,-.012),(.0135,-.008),(.0142,.014)],k,-d,4,rig(0),esp=False,n=14);torno([(.0165,-.010),(.0172,0),(.0165,.012)],cv(.02),d,4,rig(0),esp=False,n=14)
    torno([(.0,-.004),(.034,-.004),(.0385,-.002),(.0385,.002),(.034,.004),(.0,.004)],p+d*.012,d,4,rig(0),esp=False,n=20);lh=.205 if troca else .150
    tubo([p+d*(.018+lh*t)+u*.012*t*t for t in np.linspace(0,1,6)],.0135,2 if mat_c else 1,rig(0),10)
    for s in(1,-1):# trança em losangos
        N=64;P=[];Q=[]
        for i in range(N):
            t=i/(N-1);a=s*t*2*pi*5.5;c=p+d*(.020+(lh-.006)*t)+u*.012*t*t;n=x*math.cos(a)+u*math.sin(a);P.append(c+n*.0140);Q.append(n)
        fita(P,Q,.0036,.0022,5,rig(0),esp=False)
    torno([(.0,-.004),(.0155,-.002),(.0160,.008),(.010,.014),(0,.015)],p+d*(.018+lh)+u*.012,d,4,rig(0),esp=False,n=14)
def samurai_(placas):
    pes2=lambda p:(lambda y,t,d,a:[(0,1-t-a*(1-t)),(1,a),(13,t*d),(17,t*(1-d))])(p[:,1],np.clip((.93-p[:,1])/.40,0,1)*.6,np.clip(p[:,0]/.10*.5+.5,0,1),np.clip((p[:,1]-.96)/.10,0,1))
    ys=np.concatenate([np.linspace(1.452,1.06,12),np.linspace(1.0,.60,13)]);ab=lambda y:np.interp(y,[.60,1.0,1.2,1.38,1.452],[34,30,25,31,40])
    G=[]
    for y in ys:
        t=max(0,(1.05-y)/.45);A=np.radians(np.linspace(ab(y),360-ab(y),60));G.append([[math.sin(a)*(r:=tor.r(max(y,.92),a)+.024+.080*t+.008*t*math.sin(a*8+.6)+.0025*math.sin(a*15+y*30)),y,.012+math.cos(a)*r] for a in A])
    G=np.array(G);k=sum(ys>=1.06);grade(G[:k],1,ptor,fora=[0,1.2,.01]);grade(G[k-1:],1,pes2,fora=[0,.8,.01])
    I=G-nz((G-[0,0,.012])*[1,0,1])*.006;n=-nz((I-[0,0,.012])*[1,0,1]);
    for a_,b_,pw in((0,k,ptor),(k-1,len(ys),pes2)):
        q=I[a_:b_];m,d=q.shape[:2];i=np.array([x*d+y for x in range(m-1) for y in range(d-1)]);junta(q.reshape(-1,3),n[a_:b_].reshape(-1,3),np.concatenate([np.stack([i,i+1,i+d],1),np.stack([i+1,i+d+1,i+d],1)]),1,pw,.5,semente())
    # lapela larga de couro: contorna o pescoço e desce reta até a barra
    for s in(1,-1):
        P,N=[],[]
        for y,f in zip(np.linspace(1.462,1.10,18),np.interp(np.linspace(1.462,1.10,18),[1.10,1.2,1.38,1.462],[27,27,33,47])):p,n=sup(tor,y,rd(f*s)%(2*pi),.034);P.append(p);N.append(n)
        fita(P,N,.030,.007,5,ptor,esp=False);
        P=[np.array([math.sin(rd(f*s))*(r:=tor.r(.98,rd(f)%(2*pi))+.034+.080*max(0,(1.05-y)/.45)),y,.012+math.cos(rd(f*s))*r]) for y,f in zip(np.linspace(1.10,.61,12),np.linspace(28,34,12))];fita(P,[nz((p-[0,0,.012])*[1,0,1]) for p in P],.028,.006,5,pes2,esp=False)
    P,N=[],[]
    for f in np.linspace(47,313,30):p,n=sup(tor,1.462,rd(f),.022);m_=math.sin(rd((f-47)/266*180));p=p*[1-.10*m_,1,1]+[0,.006*m_,.012*m_];P.append(p);N.append(nz(n+[0,1.1,0]))
    fita(P,N,.024,.007,5,ptor,esp=False);print('ombro',J[6],J[10])
    # escudo do clã: onda dentro de um aro (desenho nosso)
    for s in(1,-1):
        p,n=sup(tor,1.315,rd(52*s)%(2*pi),.030);torno([(.026,-.001),(.0275,.0015),(.025,.002),(.0235,-.001)],p,n,4,ptor,esp=False,n=28);x=nz(np.cross([0,1,0],n));u=np.cross(n,x)
        for j in(-1,0,1):tubo([p+n*.0015+x*t+u*(.009*j+.0045*math.sin(t*330)) for t in np.linspace(-.019+.004*abs(j),.019-.004*abs(j),9)],.0013,4,ptor,6)
    cinto(1.005,.044,.012,2,.022);cinto(1.005,.007,.004,4,.034);p,n=sup(tor,1.005,0,.040);torno([(0,-.010),(.013,-.006),(.016,0),(.013,.006),(0,.010)],p,n,4,rig(0),esp=False,n=16)
    for k_ in(-1,1):tubo([p,p+[k_*.012,-.05,.012],p+[k_*.024,-.12,.008],p+[k_*.030,-.17,.0]],lambda t:.0045*(1+.8*(t>.86)),4,pperna,8,150)
    a,na=sup(tor,1.012,rd(48),.040);bainha(a,[-.42,.34,.72],.70,1);b_,nb=sup(tor,1.030,rd(24),.052);bainha(b_,[-.62,.44,.42],.46,0,0)
    for u in(.22,.34,.46,.58,.70,.82):anel(ant,u,.007,.017,5,7,28,.003)
    placa(ant,[(.20,-52),(.16,0),(.20,52),(.84,44),(.90,0),(.84,-44)],.013,0,rig(7),bis=.003,passo=.015)
    for u in(.40,.50,.60,.70,.80,.90):anel(can,u,.010,.026,2 if u in(.40,.90) else 5,14,32,.004)
    if placas:
        om=Esf((J[6][0]+.006,J[6][1]-.040,J[6][2]+.002),(.080,.070,.084),-22)
        for a_,al in((20,.020),(-8,.013),(-36,.006)):placa(om,[(a_-13,-84),(a_-18,0),(a_-13,84),(a_+20,90),(min(a_+30,78),0),(a_+20,-90)],al,0,OMB if a_>0 else[(6,.8),(5,.2)],bis=.004,passo=.018)
        cab=Cab((9,8));P,N=[],[]
        for f in np.linspace(0,2*pi,60,endpoint=False):p,n=sup(cab,rd(48),f,.006) if 0 else sup(cab,rd(46),f,.004);P.append(p);N.append(n)
        if 0:fita(P,N,.012,.003,2,CB_,esp=False,fecha=True)
def ronin():samurai_(0)
def ronin2():samurai_(1)
if __name__=='__main__':
    for n in sys.argv[1:]:
        for l in(h.VP,h.VN,h.VS,h.VW,h.VA,h.IX):l.clear()
        globals()[n]();grava('v_'+n,'arte')
