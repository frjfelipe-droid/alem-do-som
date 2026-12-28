# Natureza e superfícies: folhas modeladas e renderizadas no Blender, árvores com galhos, texturas com relevo.
# Saída: fonte/arte/mundo.bin   uso: python3 mundo.py [previa.jpg]
import os,sys,json,struct,math,numpy as np,cv2,bpy
D=os.path.dirname(os.path.abspath(__file__));SAI=os.path.join(D,'../fonte/arte/mundo.bin');TMP=os.environ.get('TMPD','/tmp/mundo');os.makedirs(TMP,exist_ok=True)
rg=np.random.default_rng
def cena(w,h,lx,ly,sp=24,luz=1.05):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=sp;s.cycles.use_denoising=True;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;b=W.node_tree.nodes['Background'];b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=luz*.72
    l=bpy.data.lights.new('l','SUN');l.energy=1.1;l.angle=.6;o=bpy.data.objects.new('l',l);o.rotation_euler=(.5,.35,0);s.collection.objects.link(o)
    c=bpy.data.cameras.new('c');c.type='ORTHO';o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;c.ortho_scale=max(lx,ly) if w==h else max(lx,ly);o.location=(0,0,10);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';return s
def mat(cor,tr=.35,img=None):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=.7;b.inputs['Specular IOR Level'].default_value=.15
    if img is not None:
        t=n.new('ShaderNodeTexImage');t.image=img;L.new(t.outputs[0],b.inputs['Base Color']);L.new(t.outputs[1],b.inputs['Alpha'])
    return m
def obj(v,F,mi,ms,uv=None):
    me=bpy.data.meshes.new('o');me.from_pydata(np.asarray(v).tolist(),[],[list(map(int,f)) for f in F]);[me.materials.append(m) for m in ms];me.polygons.foreach_set('material_index',mi);me.polygons.foreach_set('use_smooth',[True]*len(F))
    if uv is not None:l=me.uv_layers.new();l.data.foreach_set('uv',np.asarray(uv,'f4')[np.concatenate(F)].ravel())
    o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);return o
def rende(f):
    s=bpy.context.scene;s.render.filepath=f'{TMP}/{f}.png';bpy.ops.render.render(write_still=True);return cv2.imread(f'{TMP}/{f}.png',-1)
class Folhas:
    def __init__(s):s.v=[];s.F=[];s.m=[]
    def folha(s,p,a,L,W,mi,tilt=0,dobra=.25,z=0,pont=1.6):
        n=6;b=len(s.v);ca,sa=math.cos(a),math.sin(a)
        for i in range(n+1):
            t=i/n;w=W*(math.sin(math.pi*min(1,t**.8))**.9)*(1-.25*t);cz=z+math.sin(t*2.6)*L*.10+t*tilt
            for q in(-1,0,1):x=t*L;y=q*w;s.v.append((p[0]+ca*x-sa*y,p[1]+sa*x+ca*y,cz+abs(q)*w*dobra))
        for i in range(n):
            for q in(0,1):k=b+i*3+q;s.F.append((k,k+1,k+4,k+3));s.m.append(mi)
    def galho(s,a,b,r,mi):
        a=np.array(a,float);b=np.array(b,float);d=(b-a);n=np.array([-d[1],d[0],0]);n=n/max(np.linalg.norm(n),1e-6)*r;k=len(s.v);s.v+=[tuple(a-n),tuple(a+n),tuple(b+n*.5),tuple(b-n*.5)];s.F.append((k,k+1,k+2,k+3));s.m.append(mi)
VER=lambda h,s,v:tuple((np.array(cv2.cvtColor(np.uint8([[[h/2,s*255,v*255]]]),cv2.COLOR_HSV2RGB)[0,0])/255.)**2.2)
def atlas():
    A=np.zeros((1024,1024,4),'uint8')
    # 1 ramo de folhas largas
    r=rg(2);cena(512,512,2,2);f=Folhas()
    for k in range(13):
        a=k*2.4+r.random();L=.35+.58*(k/13)**.5;e=(math.cos(a)*L,math.sin(a)*L,0);f.galho((0,0,-.05),e,.012,7)
        for j in range(9):
            t=.18+j/9*.85;p=(e[0]*t,e[1]*t);f.folha(p,a+(.9 if j%2 else -.9)+(r.random()-.5)*.8,.20+r.random()*.09,.052+r.random()*.02,int(r.integers(0,7)),.05,z=r.random()*.35)
    obj(f.v,f.F,f.m,[mat(VER(h,s,v)) for h,s,v in((92,.62,.46),(98,.66,.40),(86,.60,.54),(104,.62,.35),(80,.58,.60),(95,.70,.44),(74,.55,.62))]+[mat((.10,.06,.03))]);A[:512,:512]=rende('folha')
    # 2 ramo de arbusto com flores
    r=rg(5);cena(512,512,2,2);f=Folhas()
    for k in range(230):a=r.random()*6.28;R=.86*math.sqrt(r.random());f.folha((math.cos(a)*R*.86,math.sin(a)*R*.86),a+(r.random()-.5)*1.8,.13+r.random()*.07,.040+r.random()*.016,int(r.integers(0,6)),.04,z=r.random()*.4-R*.2)
    for k in range(9):
        a=r.random()*6.28;R=.2+.55*math.sqrt(r.random());p=(math.cos(a)*R,math.sin(a)*R);c=6+int(r.integers(0,3))
        for j in range(5):f.folha(p,j*1.257+a,.085,.036,c,.02,z=.55,dobra=.1)
        f.folha(p,a,.03,.02,9,.02,z=.62)
    obj(f.v,f.F,f.m,[mat(VER(h,s,v)) for h,s,v in((104,.62,.40),(110,.66,.34),(96,.60,.46),(118,.58,.32),(90,.56,.52),(100,.68,.38))]+[mat(c) for c in((.75,.05,.10),(.85,.32,.45),(.88,.82,.75),(.9,.6,.05))]);A[:512,512:]=rende('arbusto')
    # 3 folha de palmeira (em pé, base embaixo)
    r=rg(7);cena(256,512,1,2);f=Folhas();f.galho((0,-.99,0),(0,.92,0),.022,6)
    for i in range(46):
        t=i/45;y=-.80+1.66*t;w=.47*math.sin(math.pi*(.12+.83*t))**.7
        for s_ in(1,-1):f.folha((0,y),math.pi/2-s_*(1.12-.5*t+(r.random()-.5)*.12),w*(1.0+r.random()*.12),.020+r.random()*.006,int(r.integers(0,5)),-.02,z=r.random()*.05)
    obj(f.v,f.F,f.m,[mat(VER(h,s,v)) for h,s,v in((82,.62,.48),(88,.66,.42),(76,.58,.55),(92,.62,.38),(66,.52,.58))]+[mat((.2,.2,.05)),mat(VER(62,.5,.5))]);A[512:,:256]=rende('palma')
    # 4 ramo de pinheiro
    r=rg(9);cena(256,512,1,2);f=Folhas();f.galho((0,-1,0),(0,.95,0),.024,6)
    for i in range(26):
        t=i/25;y=-.9+1.78*t;Lg=.42*(1-t)**.65+.06
        for s_ in(1,-1):
            a=math.pi/2-s_*(1.05-.35*t);e=(math.cos(a)*Lg,y+math.sin(a)*Lg,0);f.galho((0,y,0),e,.008,6)
            for j in range(26):
                q=j/25;p=(e[0]*q,y+(e[1]-y)*q)
                for d in(1,-1):f.folha(p,a+d*(.75+r.random()*.3),.085+r.random()*.03,.0065,int(r.integers(0,5)),.0,z=r.random()*.06)
    obj(f.v,f.F,f.m,[mat(VER(h,s,v)) for h,s,v in((132,.48,.32),(126,.52,.36),(138,.46,.27),(118,.50,.40),(145,.42,.30))]+[mat((.1,.07,.04)),mat((.11,.07,.04))]);A[512:,256:512]=rende('pinho')
    # 5 e 6 tufos de grama
    for q,(X,Y,w,h) in enumerate(((512,512,512,256),(768,768,256,256))):
        r=rg(11+q);cena(w,h,2 if q==0 else 1,1);f=Folhas();n=150 if q==0 else 60;lw=.95 if q==0 else .44
        for k in range(n):
            x=(r.random()*2-1)*lw*.94;f.folha((x,-.5),math.pi/2+(r.random()-.5)*.95-(x/lw)*.18,.42+r.random()*.52,.011+r.random()*.007,int(r.integers(0,6)),.0,z=r.random()*.5,dobra=.1)
        if q:
            for k in range(7):
                x=(r.random()*2-1)*.33;y=.1+r.random()*.26;f.galho((x*.8,-.5,.6),(x,y,.6),.006,1)
                for j in range(7):f.folha((x,y),j*.9,.055,.022,6+k%3,.0,z=.7,dobra=0)
        obj(f.v,f.F,f.m,[mat(VER(h,s,v)) for h,s,v in((84,.60,.50),(92,.64,.42),(74,.55,.58),(98,.62,.36),(62,.50,.62),(88,.66,.46))]+[mat(c) for c in((.88,.84,.72),(.9,.62,.08),(.72,.34,.62))]);A[Y:Y+h,X:X+w]=rende(f'grama{q}')
    # 7 casca de tronco (ladrilhável)
    h=ruido(256,(14,3),5,4);h2=ruido(256,(2,8),4,9);c=np.clip(1-np.abs(h-.5)*5,0,1);k=.42+.5*h2-.32*c;A[768:,512:768,:3]=np.clip(np.array([52,72,92])*k[...,None]*1.9,0,255);A[768:,512:768,3]=255
    # cor sangra para fora do recorte (evita borda escura)
    a=A[...,3]>40;B=A[...,:3].astype('f4');acc=B*a[...,None];w=a.astype('f4');
    for s_ in(3,9,31):
        g=cv2.GaussianBlur(acc,(0,0),s_);gw=cv2.GaussianBlur(w,(0,0),s_)[...,None];n=(~a)&(gw[...,0]>.004);B[n]=(g/np.maximum(gw,1e-4))[n] if s_==3 else np.where((gw[n]>0)&(B[n].sum(1,keepdims=True)<3),(g/np.maximum(gw,1e-4))[n],B[n])
    A[...,:3]=np.clip(B,0,255);return A
# ---- ruído e texturas que se repetem sem emenda
def ruido(S,f,o,sd,g=.55):
    f=(f,f) if np.isscalar(f) else f;r=rg(sd);R=np.zeros((S,S));am=1.;t=0
    for _ in range(o):
        a,b=int(f[0]),int(f[1])
        if max(a,b)>S//2:break
        G=r.random((b,a));G=np.pad(G,((2,3),(2,3)),'wrap');y=(np.arange(S)+.5)/S*b+2-.5;x=(np.arange(S)+.5)/S*a+2-.5;X,Y=np.meshgrid(x.astype('f4'),y.astype('f4'));R+=cv2.remap(G.astype('f4'),X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)*am;t+=am;am*=g;f=(f[0]*2,f[1]*2)
    R/=t;R-=R.min();return R/R.max()
def worley(S,n,sd):
    r=rg(sd);P=r.random((n,2))*S;Q=np.concatenate([P+[a*S,b*S] for a in(-1,0,1) for b in(-1,0,1)]).astype('f4');X,Y=np.meshgrid(np.arange(S),np.arange(S));p=np.c_[X.ravel(),Y.ravel()].astype('f4');d1=np.full(len(p),1e9,'f4');d2=d1.copy();i1=np.zeros(len(p),int)
    for k,q in enumerate(Q):
        if q.min()<-S*.35 or q.max()>S*1.35:continue
        d=np.hypot(p[:,0]-q[0],p[:,1]-q[1]);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));i1=np.where(m,k%n,i1);d1=np.where(m,d,d1)
    return d1.reshape(S,S),d2.reshape(S,S),i1.reshape(S,S)
def traco(S,n,sd,fn):
    """desenha com repetição nas bordas"""
    im=np.zeros((S*3,S*3,3),'f4');h=np.zeros((S*3,S*3),'f4');r=rg(sd)
    for i in range(n):
        p,c,z,e=fn(r,i/n)
        for a in(0,1,2):
            for b in(0,1,2):
                q=(p+[a*S,b*S]).round().astype('int32')
                if q.max()<S-60 or q.min()>2*S+60:continue
                cv2.polylines(im,[q],False,tuple(map(float,c)),e,cv2.LINE_AA);cv2.polylines(h,[q],False,float(z),e,cv2.LINE_AA)
    return im[S:2*S,S:2*S],h[S:2*S,S:2*S]
def texturas():
    S=512;T=[]
    def add(cor,h,fr):T.append((np.clip(cor,0,None) if cor.ndim==3 else np.repeat(cor[...,None],3,2),h,fr))
    # 0 grama
    def fo(r,t):
        x,y=r.random(2)*S;a=r.random()*6.28;L=14+r.random()*22;b=(r.random()-.5)*1.2;u=np.linspace(0,1,5);p=np.c_[x+np.cos(a+b*u)*L*u,y+np.sin(a+b*u)*L*u];k=.35+.75*t+(r.random()-.5)*.35;am=r.random();c=np.array([.62+.45*am,1.0,.30+.18*am])*k
        if r.random()<.06:c=np.array([1.15,.95,.50])*k
        return p,c,.2+.8*t,1 if r.random()<.5 else 2
    im,h=traco(S,9000,1,fo);im=np.where(im.sum(2,keepdims=True)<.02,np.array([.25,.2,.1]),im);add(im*(.8+.4*ruido(S,4,3,2))[...,None],cv2.GaussianBlur(h,(0,0),.7),3.2)
    # 1 terra
    n=ruido(S,5,7,3,.62);d1,d2,i=worley(S,420,4);ped=np.clip(1-d1/7,0,1)*(rg(6).random(420)[i]>.55);add(np.dstack([.55+.75*n+ped*.35]*3)*np.array([1.04,1,.94]),n*.55+ped*.6,3.5)
    # 2 rocha
    n=ruido(S,(4,7),7,8,.60);c=np.clip(1-np.abs(ruido(S,5,5,9)-.5)*9,0,1);d1,d2,i=worley(S,38,5);e=np.clip((d2-d1)/16,0,1);h=.55*n+.45*rg(2).random(38)[i]*.6+.25*e-.3*c;add(np.dstack([.45+.9*n-.35*c-.18*(1-e)]*3)*np.array([1.02,1,.97]),h,5.)
    # 3 areia
    n=ruido(S,6,3,12);g=rg(3).random((S,S));Y=np.arange(S)[:,None]/S;on=.5+.5*np.sin(2*np.pi*(Y*13+(ruido(S,3,3,4)-.5)*2.2));add(np.dstack([.80+.26*on+.18*(g-.5)+.12*n]*3),on*.8+g*.10,2.2)
    # 4 asfalto
    d1,d2,i=worley(S,5200,7);v=rg(9).random(5200)[i];n=ruido(S,3,5,2);cr=np.clip(1-np.abs(ruido(S,3,6,21)-.5)*34,0,1)*(ruido(S,2,2,5)>.80)*.6;add(np.dstack([.62+.55*v*np.clip(1-d1/6,0,1)+.35*n-.45*cr]*3),np.clip(1-d1/5,0,1)*.6*v-.5*cr,2.0)
    # 5 concreto
    n=ruido(S,4,7,31,.6);p=(ruido(S,60,2,32)>.80)*1.;p=cv2.GaussianBlur(p,(0,0),1.);m=ruido(S,(5,2),3,33);add(np.dstack([.84+.18*n+.10*m-.16*p]*3)*np.array([1.01,1,.985]),n*.4-.35*p,1.4)
    # 6 reboco
    n=ruido(S,64,3,41,.62);m=ruido(S,3,4,42);tr=np.clip(1-np.abs(ruido(S,2,6,46)-.5)*60,0,1)*(ruido(S,2,2,47)>.62);add(np.dstack([.95+.05*m+.04*(n-.5)]*3),n*.22,1.6)
    # 7 tijolo: 8 x 24 fiadas
    y,x=np.mgrid[0:S,0:S]/S;V=y*24;row=np.floor(V);u=x*8+(row%2)*.5;c=np.floor(u)%8;fu,fv=u%1,V%1;w=ruido(S,30,3,51)*.05;ex=np.minimum(fu,1-fu)*8/3.;ey=np.minimum(fv,1-fv);mo=np.clip((np.minimum(ex*1.0,ey)-.06-w)/.07,0,1);rr=rg(8).random((24,8))[row.astype(int)%24,c.astype(int)];n=ruido(S,12,6,52,.62)
    tj=np.dstack([(.62+.55*rr+.45*(n-.5))*k for k in(1.04,.98,.94)]);ar=np.dstack([.95+.4*(n-.5)]*3)*np.array([1.0,1.12,1.22]);add(tj*mo[...,None]+ar*(1-mo[...,None]),mo*(.75+.15*rr)+.18*n,4.)
    # 8 madeira: 5 tábuas na largura, fibra na vertical
    P=5;u=x*P;c=np.floor(u).astype(int);fu=u%1;o=rg(4).random((P,3));W=ruido(S,(3,2),4,61);yy=y[:,:];fi=np.zeros((S,S))
    for k in range(P):g=ruido(S,(90,2),3,70+k,.6);an=.5+.5*np.sin(2*np.pi*(x*22+ruido(S,(2,2),3,80+k)*5.));fi+=(c==k)*(.55*g+.45*an)
    e=np.clip(np.minimum(fu,1-fu)/.035,0,1);add(np.dstack([(.80+.22*fi+.20*(o[c,0]-.5)+.10*(ruido(S,(40,3),3,77)-.5))*q for q in(1.03,1.,.95)])*(.45+.55*e)[...,None],fi*.18+e*.7,2.4)
    # 9 telha: 8 colunas x 6 fiadas (curvas)
    u=x*8;V=y*6;fu=u%1;fv=V%1;cu=np.sin(fu*np.pi);r2=rg(12).random((6,8))[np.floor(V).astype(int)%6,np.floor(u).astype(int)%8];n=ruido(S,10,5,91);h=cu**.7*.75+fv*.35;so=np.clip((1-fv)/.10,0,1);add(np.dstack([(.45+.42*cu+.34*r2+.4*(n-.5))*q for q in(1.03,.99,.95)])*(.45+.55*so)[...,None],h,7.)
    # 10 piso cerâmico 4 x 4
    u=x*4;V=y*4;e=np.minimum(np.minimum(u%1,1-u%1),np.minimum(V%1,1-V%1));mo=np.clip((e-.010)/.012,0,1);r3=rg(15).random((4,4))[np.floor(V).astype(int),np.floor(u).astype(int)];n=ruido(S,4,6,95);add(np.dstack([(.86+.10*r3+.22*(n-.5))*mo+.52*(1-mo)]*3),mo+n*.04,1.6)
    # 11 tecido
    u=x*64;V=y*64;a=np.abs(np.sin(u*np.pi)),np.abs(np.sin(V*np.pi));ch=(np.floor(u)+np.floor(V))%2;tr=np.where(ch>0,a[0]*(.6+.4*a[1]),a[1]*(.6+.4*a[0]));n=ruido(S,4,5,99);add(np.dstack([.55+.42*tr+.28*n]*3),tr*.6,2.2)
    al=[];nm=[]
    for c,h,f in T:
        c=c/c.reshape(-1,3).mean(0);al.append(np.clip(c*127.5,0,255));gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f;l=np.sqrt(gx*gx+gy*gy+1);ao=np.clip(.5+(h-cv2.GaussianBlur(np.pad(h,40,'wrap').astype('f4'),(0,0),9)[40:-40,40:-40]),0,1);nm.append(np.dstack([-gx/l*127.5+127.5,-gy/l*127.5+127.5,ao*255]))
    return np.vstack(al).astype('uint8')[...,::-1],np.vstack(nm).astype('uint8')[...,::-1]
# ---- superfícies escaneadas de verdade (Poly Haven, CC0). Baixar: python3 baixa_texturas.py
ESC=[('leafy_grass',1.,.75),('dirt_floor',1.2,.7),('rock_face_03',1.3,.55),('sand_01',1.1,.7),('asphalt_04',1.4,.8),('concrete_wall_007',1.2,.7),('painted_plaster_wall',.6,.95),('brick_wall_006',1.1,.6),('wood_floor',1.1,.6),('clay_roof_tiles_02',1.3,.5),('interior_tiles',1.,.7),('rough_linen',1.,.8)]
def escaneadas():
    al=[];nm=[];S=512;F=os.path.join(D,'escaneadas')
    for n,k,pl in ESC:
        c,m,a=[cv2.resize(cv2.imread(f'{F}/{n}_{q}.jpg'),(S,S),interpolation=cv2.INTER_AREA).astype('f4') for q in 'dna'];p=S//2;bl=lambda i,s_:cv2.GaussianBlur(np.pad(i,((p,p),(p,p),(0,0)),'wrap'),(0,0),s_)[p:-p,p:-p]
        ao,ru=a[...,2]/255,a[...,1]/255;c=c[...,::-1]/255;c=c/np.maximum(bl(c,70),.02)**pl;c=c/c.reshape(-1,3).mean(0);y=c.mean(2,keepdims=True);c=y+(c-y)*{'clay_roof_tiles_02':.3,'leafy_grass':.55}.get(n,.8);c*=(ao[...,None]/ao.mean())**.35;c/=c.mean()
        al.append(np.clip(c*127.5,0,255));v=m[...,::-1]/127.5-1;z=np.maximum(v[...,2],.35);x,y=v[...,0]/z*k,-v[...,1]/z*k;l=np.sqrt(x*x+y*y+1);nm.append(np.dstack([x/l*127.5+127.5,y/l*127.5+127.5,ru*255]));print(n,'aspereza',round(float(ru.mean()),2))
    return np.vstack(al).astype('uint8')[...,::-1],np.vstack(nm).astype('uint8')[...,::-1]
# ---- árvores
class Arv:
    def __init__(s):s.v=[];s.n=[];s.u=[];s.F=[];s.a=[]
    def tubo(s,P,R,seg=7,uy=1.):
        P=np.array(P,float);b=len(s.v);L=0
        for i,p in enumerate(P):
            t=P[min(i+1,len(P)-1)]-P[max(i-1,0)];t/=np.linalg.norm(t);x=np.cross(t,[0,0,1] if abs(t[2])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(t,x);L+=np.linalg.norm(p-P[i-1]) if i else 0
            for k in range(seg+1):
                a=k/seg*2*math.pi;n=x*math.cos(a)+y*math.sin(a);s.v.append(p+n*R[i]);s.n.append(n);s.u.append((.505+.24*(k/seg),.755+.24*abs((L*uy)%2-1)));s.a.append(.75)
        for i in range(len(P)-1):
            for k in range(seg):a=b+i*(seg+1)+k;s.F+=[(a,a+1,a+seg+2),(a,a+seg+2,a+seg+1)]
    def carta(s,p,d,up,w,h,uv,cen,ao=1.,base=False,curva=0,nk=.75):
        d=d/np.linalg.norm(d);x=np.cross(d,up);x/=max(np.linalg.norm(x),1e-6);n0=np.cross(x,d);b=len(s.v);X0,Y0,X1,Y1=uv;N=1 if not curva else 4
        for i in range(N+1):
            t=i/N;q=p+d*h*((t if base else t-.5))-np.array([0,1,0])*curva*t*t*h
            for k in(0,1):
                v=q+x*w*(k-.5);s.v.append(v);o=v-cen;o=o/max(np.linalg.norm(o),1e-6);m=o*nk+n0*(1-nk)*np.sign(n0@o or 1);s.n.append(m/np.linalg.norm(m));s.u.append((X0+(X1-X0)*k,Y1+(Y0-Y1)*t));s.a.append(ao)
        for i in range(N):a=b+i*2;s.F+=[(a,a+1,a+3),(a,a+3,a+2)]
FO=(.004,.004,.496,.496);AR=(.504,.004,.996,.496);PA=(.004,.504,.246,.996);PI_=(.254,.504,.496,.996)
def copada(sd=1):
    r=rg(sd);A=Arv();P=[np.array([0,0,0.])];d=np.array([.03,1,0]);R=[.030]
    for i in range(6):d=d+(r.random(3)-.5)*[.35,0,.35];d/=np.linalg.norm(d);P.append(P[-1]+d*.075);R.append(.030*(1-i*.09))
    A.tubo(P,[R[0]*1.7]+R[1:],9,9.);tips=[]
    for i in range(11):
        k=3+i%4;a=i*2.4+r.random()*.5;p=P[k];up=.35+.75*r.random()+(.5 if k>5 else 0);d=np.array([math.cos(a),up,math.sin(a)]);d/=np.linalg.norm(d);L=.20+r.random()*.12;Q=[p]
        for j in range(4):d=d+(r.random(3)-.5)*.5+[0,.06,0];d/=np.linalg.norm(d);Q.append(Q[-1]+d*L/4)
        A.tubo(Q,[.014,.011,.008,.005,.003],5,9.);tips+=[Q[2],Q[3],Q[4]]
    cen=np.array([0,.58,0])
    for t in tips+[np.array([.2*math.cos(k*1.26),.78+.03*(k%2),.2*math.sin(k*1.26)]) for k in range(5)]+[np.array([.33*math.cos(k*1.05+.4),.60+.05*(k%2),.33*math.sin(k*1.05+.4)]) for k in range(6)]+[np.array([0,.86,0])]:
        for j in range(8):
            q=t+(r.random(3)-.5)*[.24,.17,.24];o=q-cen;f=np.clip(np.linalg.norm(o/[.46,.36,.46]),0,1.2)
            if f>1.02:continue
            d=o/max(np.linalg.norm(o),1e-4)*.6+(r.random(3)-.5)*1.6;A.carta(q,d,r.random(3)-.5,.21,.21,FO,cen-[0,.12,0],.40+.6*f**1.5*(.7+.3*(o[1]+.3)/.6))
    return A
def pinheiro(sd=3):
    r=rg(sd);A=Arv();A.tubo([[0,0,0],[.005,.3,0],[0,.65,.004],[0,.985,0]],[.026,.018,.010,.002],7,9.)
    for i in range(22):
        t=i/21;y=.13+.83*t;L=(.27*(1-t)**.85+.03);n=8 if t<.7 else 6
        for k in range(n):
            a=k*2*math.pi/n+i*1.1+r.random()*.35;d=np.array([math.cos(a),.10-.45*(1-t)+(.6*t*t)+(r.random()-.5)*.25,math.sin(a)]);A.carta(np.array([0,y,0])+0*d,d,np.array([0,1.,0])+(r.random(3)-.5)*1.5,L*.80,L*(.85+r.random()*.4),PI_,np.array([0,y-.12,0]),.55+.45*r.random(),True,.28)
    A.carta(np.array([0,.93,0]),np.array([0,1.,0]),np.array([1.,0,0]),.04,.075,PI_,np.array([0,.8,0]),1.,True);return A
def palmeira(sd=5):
    r=rg(sd);A=Arv();P=[np.array([.10*math.sin(t*1.5)-.02,t*.80,.02*math.sin(t*3)]) for t in np.linspace(0,1,9)];A.tubo(P,[.030,.021,.018,.017,.016,.015,.015,.016,.012],9,14.);top=P[-1]
    for k in range(24):
        a=k*2.4;e=.95-1.35*(k/24);d=np.array([math.cos(a),e,math.sin(a)]);L=.40+r.random()*.08;A.carta(top+[0,.0,0],d,np.array([0,1.,0]),L*.42,L,PA,top-[0,.25,0],.55+.45*(1-k/24),True,.42 if e>0 else .18,.5)
    return A
def arbusto(sd=7):
    r=rg(sd);A=Arv();cen=np.array([0,.30,0])
    for k in range(5):a=k*1.3;A.tubo([[0,0,0],[math.cos(a)*.12,.3,math.sin(a)*.12],[math.cos(a)*.26,.62,math.sin(a)*.26]],[.02,.014,.006],4,4.)
    for i in range(64):
        a=i*2.4;h=(i+.5)/64;y=h*.92;R=.46*math.sqrt(max(.02,1-((y-.36)/.62)**2));q=np.array([math.cos(a)*R,y,math.sin(a)*R])*(.80+.25*r.random());o=q-cen;d=(r.random(3)-.5)*2+o*.8;A.carta(q,d,r.random(3)-.5,.42,.42,AR,cen-[0,.25,0],np.clip(.55+.6*y+.1*r.random(),0,1))
    return A
ESP=[('pinheiro',pinheiro,.55),('copada',copada,1.05),('palmeira',palmeira,1.05),('arbusto',arbusto,1.)]
def impostor(A,larg,img,nome):
    s=cena(512,512,1,1,20,1.15);s.render.pixel_aspect_x=1;c=bpy.context.scene.camera;c.data.ortho_scale=1.;c.location=(0,-5,.5);c.rotation_euler=(math.pi/2,0,0);v=np.array(A.v)/[larg,1,larg];o=obj(np.c_[v[:,0],-v[:,2],v[:,1]],A.F,[0]*len(A.F),[mat((1,1,1),0,img)],np.c_[np.array(A.u)[:,0],1-np.array(A.u)[:,1]]);l=[x for x in bpy.data.objects if x.type=='LIGHT'][0];l.rotation_euler=(.35,.2,0);return rende('imp_'+nome)
if __name__=='__main__':
    at=atlas();cv2.imwrite(TMP+'/atlas.png',at);al,nm=escaneadas();import plantas;pl=plantas.atlas2(globals());cv2.imwrite(TMP+'/plantas.png',pl);buf=bytearray();H={'t':{},'m':{}}
    def put(a):
        while len(buf)%4:buf.append(0)
        k=len(buf);buf.extend(a.tobytes());return k
    IM=np.zeros((1024,1024,4),'uint8');arv={}
    for k,(n,f,w) in enumerate(ESP):
        A=f();A.v=np.array(A.v,float);arv[n]=A;bpy.ops.wm.read_factory_settings(use_empty=True)
    for k,(n,f,w) in enumerate(ESP):
        A=arv[n]
        # a imagem precisa ser recarregada em cada cena limpa
        orig=mat
        def mat2(cor,tr=0,img=None):return orig(cor,tr,bpy.data.images.load(TMP+'/atlas.png'))
        globals()['mat']=mat2;i=impostor(A,w,None,n);globals()['mat']=orig;a=i[...,3]>30;B=i[...,:3].astype('f4');g=cv2.GaussianBlur(B*a[...,None],(0,0),7);gw=cv2.GaussianBlur(a.astype('f4'),(0,0),7)[...,None];B=np.where(a[...,None],B,g/np.maximum(gw,.01));i[...,:3]=np.clip(B,0,255);y,x=(k//2)*512,(k%2)*512;IM[y:y+512,x:x+512]=i
        v=A.v/[w,1,w];nn=np.array(A.n);lo=v.min(0);sp=float((v.max(0)-lo).max());N=len(v);H['m'][n]={'nv':N,'ni':len(A.F)*3,'lo':lo.round(5).tolist(),'sp':sp,'p':put(np.round((v-lo)/sp*65535).astype('<u2')),'n':put(np.round(nn/np.linalg.norm(nn,axis=1,keepdims=True)*127).astype('i1')),'u':put(np.round(np.clip(A.u,0,1)*65535).astype('<u2')),'a':put(np.round(np.clip(A.a,0,1)*255).astype('u1')),'i':put(np.array(A.F).ravel().astype('<u2'))};print(n,N,'vértices',len(A.F),'triângulos')
    import carro;v,nn,c,F=carro.malha();lo=v.min(0);sp=float((v.max(0)-lo).max());H['m']['carro']={'nv':len(v),'ni':F.size,'lo':lo.round(5).tolist(),'sp':sp,'p':put(np.round((v-lo)/sp*65535).astype('<u2')),'n':put(np.round(nn*127).astype('i1')),'c':put(np.round(c*63).clip(0,255).astype('u1')),'i':put(F.ravel().astype('<u2'))};print('carro',len(v),len(F))
    ft=os.path.join(D,'pedro.jpg')
    if os.path.exists(ft):b=open(ft,'rb').read();H['t']['foto']=[put(np.frombuffer(b,'u1')),len(b)]
    for n,i,q in(('folhas',at,86),('plantas',pl,86),('imp',IM,86),('sup',al,84),('rel',nm,86)):
        ok,b=cv2.imencode('.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q]);H['t'][n]=[put(np.frombuffer(b.tobytes(),'u1')),len(b)];print(n,i.shape,len(b)//1024,'KB')
    h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(SAI,'wb').write(struct.pack('<I',len(h))+h+buf);print('total',(len(buf)+len(h))//1024,'KB')
    if len(sys.argv)>1:
        f=lambda i:(i[...,:3]*(i[...,3:]/255.)+150*(1-i[...,3:]/255.)).astype('uint8');t=np.vstack([np.hstack([al[(r*4+c)*512:(r*4+c)*512+512] for c in range(4)]) for r in range(3)]);t=cv2.resize(t,(1366,1024));cv2.imwrite(sys.argv[1],np.hstack([f(at),f(IM),t]))
