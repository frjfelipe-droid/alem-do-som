# Os cinco filhos do meteoro (DLC Voo Livre), esculpidos no Blender -> amostra/dlc/filhos.bin. Tudo original. uso: python3 filhos.py [nomes]
# cor do vértice: r = sombra assada, g = fenda acesa, b = material/8 (0 rocha, 1 cristal). frente = -y no Blender (= +z no jogo)
import os,sys
fonte=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'meteoro.py')).read().split('# ---- meteoro: 2 m')[0];exec(fonte)
V3=Vector
def st(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)
def capsula(p,q,r0,r1,esc=(1,1,1),n=7):
    p,q=V3(p),V3(q);L=[]
    for i in range(n):
        t=i/(n-1);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1,location=p.lerp(q,t));o=bpy.context.active_object;r=r0+(r1-r0)*t;o.scale=(r*esc[0],r*esc[1],r*esc[2]);bpy.ops.object.transform_apply();L.append(o)
    return L
def cristais(C,sem):
    """C: (base, direção, comprimento, raio) -> malha única de prismas quebrados com ponta"""
    r=rng(sem);P=[];F=[];G=[]
    for b,d,l,ra in C:
        d=V3(d).normalized();u=d.orthogonal().normalized();w=d.cross(u);n=5+int(r.random()*2);k=len(P);pt=[]
        for h,e,g in((-.12,.80,1.),(.10,1.,.55),(.58+.12*r.random(),.82,.10)):
            for i in range(n):
                a=i/n*2*pi+r.random()*.22;q=ra*e*(.86+.28*r.random());pt.append(V3(b)+d*l*(h+(r.random()-.5)*(.10 if h>.3 else .02))+u*cos(a)*q+w*sin(a)*q);G.append(g)
        pt.append(V3(b)+d*l+u*ra*.25*(r.random()-.5));G.append(.75);P+=pt
        for j in range(2):
            for i in range(n):F.append((k+j*n+i,k+j*n+(i+1)%n,k+(j+1)*n+(i+1)%n,k+(j+1)*n+i))
        for i in range(n):F.append((k+2*n+i,k+2*n+(i+1)%n,k+3*n))
        F.append(tuple(k+i for i in range(n-1,-1,-1)))
    me=bpy.data.meshes.new('c');me.from_pydata([p[:] for p in P],[],F);me.update();o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o)
    for k,x in(('fe',G),('mt',[1/8+.02]*len(P))):g=me.attributes.new(k,'FLOAT','POINT');g.data.foreach_set('value',np.array(x,'f4'))
    return o
def esculpe(nome,corpo,alvo,sem,vox,fr=1.0,f=.10,C=(),brasa=None,dist=1.2,fenda=.07):
    zera();L=[]
    for c in corpo():L+=c
    o=junta(L);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;o=aplica(o);m=o.modifiers.new('s','SMOOTH');m.iterations=6;m.factor=.6;o=aplica(o);me=o.data;N=len(me.vertices);fe=np.zeros(N,'f4');S=V3((sem*1.7,sem*.9,-sem*1.1));novo=[]
    for i,v in enumerate(me.vertices):
        q=v.co*fr+S;q=q+V3((fbm(q*1.3,2,1),fbm(q*1.3,2,5),fbm(q*1.3,2,9)))*.35;d,pt=noise.voronoi(q);e=d[1]-d[0];h=noise.cell(pt[0]*3.1)  # placas de pedra
        d2,p2=noise.voronoi(q*2.7);e2=d2[1]-d2[0];x=f*(.9*h*st(.02,.22,e)-.55*(1-st(0,fenda*1.8,e))+.28*noise.cell(p2[0]*2.3)*st(.02,.15,e2)-.12*(1-st(0,.10,e2))+.30*fbm(q*6,3,3))
        on=st(-.15,.45,fbm(v.co*fr*.8+S,2,4)+.12);fe[i]=(1-st(0,fenda,e))*on+(1-st(0,.05,e2))*.35*on*(1-st(0,.25,e))
        if brasa:fe[i]=max(fe[i],brasa(v.co))
        novo.append(v.co+v.normal*x)
    for v,c in zip(me.vertices,novo):v.co=c
    me.update();g=me.attributes.new('fe','FLOAT','POINT');g.data.foreach_set('value',fe);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,alvo/max(1,len(me.polygons)*2));o=aplica(o);g=o.data.attributes.new('mt','FLOAT','POINT');g.data.foreach_set('value',np.full(len(o.data.vertices),.02,'f4'));bpy.ops.object.shade_smooth_by_angle(angle=np.radians(38));o=bpy.context.active_object
    if o.modifiers:o=aplica(o)
    if C:o=junta([o,cristais(C,sem)])
    a={}
    for k in('fe','mt'):x=np.zeros(len(o.data.vertices),'f4');o.data.attributes[k].data.foreach_get('value',x);a[k]=x
    guarda(nome,o,assa(o,dist,32),a['fe'],a['mt'])
def esf(p,r):return lambda v:(1-st(r*.55,r,(v-V3(p)).length))
r=rng(11)
# ---- Estilhaço: estrela de cristal com uma lança na frente
def dirs(n,s):
    q=rng(s);L=[]
    for i in range(n):y=1-2*(i+.5)/n;k=(1-y*y)**.5;a=i*2.39996+q.random()*.3;L.append((k*cos(a),k*sin(a),y))
    return L
def estilhaco():
    C=[(tuple(.22*c for c in d),d,.42+.40*r.random(),.085+.05*r.random()) for d in dirs(17,2) if d[1]>-.80]+[((0,-.2,0),(0,-1,.02),1.25,.15),((.06,-.2,.10),(.25,-1,.30),.75,.10),((-.08,-.2,-.05),(-.28,-1,-.22),.70,.10)]
    esculpe('estilhaco',lambda:[capsula((0,-.05,0),(0,.05,0),.30,.30,n=2)],1100,3,.035,3.2,.05,C,dist=.5)
# ---- Colosso: peças com a origem na junta
def colosso():
    def costas(n,s,y,z,w):
        q=rng(s);return[((( q.random()-.5)*w,y+q.random()*.3,z+(q.random()-.5)*1.7),((q.random()-.5)*.9,.75,.75+q.random()*.5),.9+q.random()*1.4,.16+q.random()*.16) for _ in range(n)]
    esculpe('co_tronco',lambda:[capsula((-.75,0,0),(.75,0,0),.85,.85,n=4),capsula((0,.05,.4),(0,-.1,2.6),1.05,1.65,(1.15,.92,1)),capsula((-2.0,.15,3.6),(2.0,.15,3.6),1.12,1.12,n=7),capsula((0,.6,3.3),(0,.5,4.0),1.35,1.1,n=3)],9000,5,.13,.62,.34,costas(13,4,1.35,3.6,3.4),esf((0,-1.45,2.75),.72),2.6)
    esculpe('co_cabeca',lambda:[capsula((0,0,.15),(0,-.25,.75),.55,.66,(1,1,1),3),capsula((-.35,-.62,.95),(.35,-.62,.95),.26,.26,n=4),capsula((-.28,-.55,.22),(.28,-.55,.22),.30,.30,n=3)],2600,7,.06,1.5,.12,[((-.40,-.1,1.15),(-.7,.35,.9),1.0,.13),((.42,-.1,1.12),(.8,.3,.8),.8,.12),((0,.1,1.25),(.1,.6,1),.6,.11)],lambda v:max(1-st(.10,.17,(V3((abs(v.x),v.y,v.z))-V3((.26,-.86,.66))).length),0),1.0)
    esculpe('co_braco',lambda:[capsula((0,0,.1),(.05,0,-1.1),.95,.72),capsula((.05,0,-1.1),(0,0,-2.5),.72,.62)],3200,9,.09,.85,.24,[((.6,.1,.35),(.8,.15,.8),1.3,.2),((.25,.3,.6),(.3,.4,1),.9,.17),((.75,-.2,-.2),(1,-.1,.3),.8,.15)],None,1.8)
    esculpe('co_mao',lambda:[capsula((0,0,0),(0,-.05,-1.5),.62,.95),capsula((0,-.05,-1.5),(0,-.1,-2.5),.95,1.12),capsula((-.45,-.55,-3.15),(.55,-.55,-3.15),.48,.48,n=5),capsula((-.75,-.45,-2.5),(-.55,-.85,-3.0),.34,.30,n=3)],4200,12,.10,.80,.26,[((.75,.2,-1.7),(.9,.3,.6),1.0,.17),((.55,.55,-1.2),(.5,.8,.7),.8,.14)],None,1.8)
    esculpe('co_coxa',lambda:[capsula((0,0,.05),(0,-.08,-1.95),.92,.70)],2400,14,.09,.85,.22,(),None,1.6)
    esculpe('co_perna',lambda:[capsula((0,0,0),(0,.1,-1.55),.72,.84),capsula((0,.25,-1.95),(0,-.85,-2.0),.62,.50,n=5),capsula((-.35,-.8,-2.08),(.35,-.8,-2.08),.36,.36,n=4)],3200,16,.09,.85,.22,[((0,-.6,-.1),(0,-.7,.8),.7,.17)],None,1.6)
# ---- Arraia: corpo chato, asas em duas partes e cauda
def arraia():
    esculpe('ar_corpo',lambda:[capsula((0,-1.7,0),(0,1.7,0),.75,.55,(1.45,1,.52)),capsula((0,-1.2,.12),(0,.6,.18),.9,.7,(1.0,1,.62)),capsula((-.95,-1.9,.05),(-.70,-2.9,-.05),.26,.10,n=6),capsula((.95,-1.9,.05),(.70,-2.9,-.05),.26,.10,n=6)],4600,21,.075,1.0,.16,[((0,-.9+i*.55,.52-.03*i),(0,.75,.7),.55+.25*(i%2),.10) for i in range(6)],lambda v:max(1-st(.12,.22,(V3((abs(v.x),v.y,v.z))-V3((.62,-2.12,.16))).length),(1-st(.35,.55,(V3((v.x,v.y*.6,0))).length))*float(v.z<-.2)),1.4)
    def asa(n,L,c0,c1,e0,e1,rec,s):
        def corpo():
            R=[]
            for i in range(11):
                t=i/10;x=L*t;c=c0+(c1-c0)*t;y=rec*t*t;e=e0+(e1-e0)*t
                for j in range(9):
                    u=j/8*2-1;h=e*(1-abs(u)**1.6*.75);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(x,y+u*c,0));o=bpy.context.active_object;o.scale=(L*.075,c*.16,max(h,.05));bpy.ops.object.transform_apply();R.append(o)
            return[R]
        esculpe(n,corpo,3000,s,.065,1.15,.10,[((L*k,rec*k*k-(c0+(c1-c0)*k)*.98,0),(.35,-.9,.05),.45,.08) for k in(.2,.5,.8)],None,1.0)
    asa('ar_asa1',2.1,1.75,1.35,.34,.22,.25,23);asa('ar_asa2',2.9,1.35,.20,.22,.07,1.5,25)
    esculpe('ar_cauda',lambda:[capsula((0,0,0),(0,1.25,0),.26,.19)],700,27,.045,2.0,.06,[((0,.5,.2),(0,.6,.8),.5,.07)],None,.6)
# ---- Serpente: cabeça, anel e ponta
def serpente():
    esculpe('se_cabeca',lambda:[capsula((0,1.1,0),(0,-.4,.15),1.0,1.05,(1,1,.9)),capsula((0,-.6,.28),(0,-2.3,.10),.88,.42,(1.05,1,.66)),capsula((0,-.2,-.55),(0,-2.0,-.80),.62,.30,(1.05,1,.50)),capsula((-.62,-.5,.55),(-.40,-1.5,.52),.28,.18,n=5),capsula((.62,-.5,.55),(.40,-1.5,.52),.28,.18,n=5)],6000,31,.085,.95,.20,[((s*.55,.2,.75),(s*.75,1.0,.62),1.7,.20) for s in(-1,1)]+[((s*.85,.4,.25),(s*1.1,.9,.1),1.1,.15) for s in(-1,1)]+[((s*(.10+.12*i),-2.35+.33*i,.0),(s*.10,-.15,-1),.34,.055) for i in range(4) for s in(-1,1)]+[((s*(.10+.11*i),-2.0+.33*i,-.62),(s*.10,-.15,1),.30,.05) for i in range(3) for s in(-1,1)],lambda v:max(1-st(.13,.21,(V3((abs(v.x),v.y,v.z))-V3((.66,-1.02,.52))).length),1-st(.35,.60,(v-V3((0,-.75,-.22))).length)),1.6)
    esculpe('se_anel',lambda:[capsula((0,-.75,0),(0,.75,0),.92,.80,(1,1,.95),6)],2200,33,.085,.95,.22,[((0,-.2,.8),(0,.75,1),1.15,.18),((.42,.1,.68),(.5,.8,.8),.7,.12),((-.42,.1,.68),(-.5,.8,.8),.7,.12)],None,1.2)
    esculpe('se_ponta',lambda:[capsula((0,-.6,0),(0,1.3,0),.70,.16)],1300,35,.06,1.3,.14,[((0,1.2,0),(0,1,.1),1.6,.15),((0,.9,.12),(.35,.9,.5),.8,.1),((0,.9,.12),(-.35,.9,.5),.8,.1)],None,1.0)
G=dict(estilhaco=estilhaco,colosso=colosso,arraia=arraia,serpente=serpente)
for n in(sys.argv[1:] or G):G[n]()
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);os.makedirs(D+'/../amostra/dlc',exist_ok=True);s='/tmp/claude-0/s/508275340223/scratchpad/filhos_teste.bin' if sys.argv[1:] else D+'/../amostra/dlc/filhos.bin';open(s,'wb').write(struct.pack('<I',len(h))+h+buf);print(len(buf)//1024,'KB')
