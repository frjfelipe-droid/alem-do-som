# Meteoro, nave da cena extra e pedestal da estátua, esculpidos no Blender -> amostra/arte/meteoro.bin. Tudo original. uso: python3 meteoro.py [fotos]
# cor do vértice: r = sombra de contato assada, g = fenda (onde a rocha fica acesa) ou luz da nave, b = material/8
import bpy,numpy as np,struct,json,os,sys
from math import pi,sin,cos
from mathutils import noise,Vector
D=os.path.dirname(os.path.abspath(__file__));buf=bytearray();H={}
def put(a):
    while len(buf)%4:buf.append(0)
    k=len(buf);buf.extend(a.tobytes());return k
def zera():bpy.ops.wm.read_factory_settings(use_empty=True)
def junta(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    return L[0]
def aplica(o):
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.convert(target='MESH');return bpy.context.active_object
def assa(o,dist,am=48):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=am;s.cycles.device='CPU'
    if not s.world:s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=dist;m=bpy.data.materials.new('m');m.use_nodes=True
    if not o.data.materials:o.data.materials.append(m)
    c=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=c;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');a=np.zeros(len(o.data.vertices)*4,'f4');c.data.foreach_get('color',a);return np.clip(a.reshape(-1,4)[:,0],0,1)
def guarda(n,o,ao,g,b,duro=None):
    """vértices separados onde a quina é viva"""
    me=o.data;me.calc_loop_triangles();P=np.array([v.co[:] for v in me.vertices]);P=np.c_[P[:,0],P[:,2],-P[:,1]];cn=np.array([l.normal[:] for l in me.corner_normals]) if hasattr(me,'corner_normals') and len(me.corner_normals) and hasattr(me.corner_normals[0],'normal') else np.array([x.vector[:] for x in me.corner_normals])
    cn=np.c_[cn[:,0],cn[:,2],-cn[:,1]];lv=np.array([l.vertex_index for l in me.loops]);T=np.array([t.loops[:] for t in me.loop_triangles]);k=np.c_[lv,np.round(cn*40)].astype(int);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);F=inv.reshape(-1)[T];vi=lv[ix];p=P[vi];no=cn[ix];lo=p.min(0);sp=float((p.max(0)-lo).max());assert len(p)<65536
    c=np.c_[ao,g,b][vi];H[n]=dict(nv=len(p),ni=int(F.size),lo=lo.round(4).tolist(),hi=p.max(0).round(4).tolist(),sp=sp,p=put(np.round((p-lo)/sp*65535).astype('<u2')),n=put(np.round(no*127).astype('i1')),c=put(np.round(np.clip(c,0,1)*255).astype('u1')),i=put(F.ravel().astype('<u2')));print(n,len(p),'vértices',len(F),'triângulos',(p.max(0)-lo).round(2),flush=True)
def fbm(v,o,s=0):
    a=.5;r=0
    for i in range(o):r+=a*noise.noise(v+Vector((s+i*7.1,i*3.3,-i*5.7)));v=v*2.07;a*=.52
    return r
def rng(s):return np.random.default_rng(s)
# ---- meteoro: 2 m de largura (o jogo aumenta), com crateras, lascas e fendas
def rocha(n,sem,alvo):
    zera();bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1);o=bpy.context.active_object;me=o.data;r=rng(sem);N=len(me.vertices);cr=[]
    for _ in range(26):
        d=r.normal(size=3);d/=np.linalg.norm(d);cr.append((Vector(d),.08+.30*r.random()**2.2,.6+r.random()*.5))
    pl=[(Vector((d:=r.normal(size=3))/np.linalg.norm(d)),.78+r.random()*.16) for _ in range(9)];fe=np.zeros(N)
    for i,v in enumerate(me.vertices):
        u=v.co.normalized();q=u*1.0
        h=1+.34*fbm(u*1.15,3,sem)+.16*fbm(u*3.1,4,sem+9)
        for d,k in pl:# faces quebradas
            c=u.dot(d)*h
            if c>k:h-=(c-k)*.72/max(u.dot(d),.3)
        for d,s,f in cr:
            a=u.angle(d)/s
            if a<1.45:h+=s*f*(-.30*max(0,1-a*a)+.10*np.exp(-((a-1.02)/.16)**2))
        w=u*2.3+Vector((fbm(u*2,3,3),fbm(u*2,3,5),fbm(u*2,3,8)))*.75;ri=abs(noise.noise(w+Vector((sem,0,0))));r2=abs(noise.noise(w*2.6+Vector((0,sem,0))));f=max(0,1-ri/.052);f2=max(0,1-r2/.075)*.55;fe[i]=max(f,f2*max(0,1-ri/.30));h-=.055*f+.02*f2
        h+=.045*(1-abs(noise.noise(u*9+Vector((sem,2,1))))*2)+.020*fbm(u*24,3,4);v.co=u*h*Vector((1.06,.92,1.)).length/1.72
    me.update();g=me.attributes.new('fe','FLOAT','POINT');g.data.foreach_set('value',fe.astype('f4'));m=o.modifiers.new('d','DECIMATE');m.ratio=alvo/len(me.polygons);o=aplica(o);f=np.zeros(len(o.data.vertices),'f4');o.data.attributes['fe'].data.foreach_get('value',f);o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));o.data.update();guarda(n,o,assa(o,.6),f,np.zeros(len(f)))
# ---- peças de máquina
class M:
    def __init__(s):s.L=[]
    def ad(s,o,mat,luz=0,bev=.02,seg=2,liso=32):
        if bev:
            m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=np.radians(30)
        o=aplica(o);bpy.ops.object.shade_smooth_by_angle(angle=np.radians(liso));o=bpy.context.active_object
        if o.modifiers:o=aplica(o)
        for k,x in(('mt',mat/8+.02),('lz',luz)):
            g=o.data.attributes.new(k,'FLOAT','POINT');g.data.foreach_set('value',np.full(len(o.data.vertices),x,'f4'))
        s.L.append(o);return o
    def torno(s,P,mat,seg=64,luz=0,eixo='z',pos=(0,0,0),esc=(1,1,1),bev=0):
        V=[];F=[]
        for i in range(seg):
            a=i/seg*2*pi
            for r,z in P:V.append((r*cos(a),r*sin(a),z))
        n=len(P)
        for i in range(seg):
            for j in range(n-1):a=i*n+j;b=((i+1)%seg)*n+j;F.append((a,b,b+1,a+1))
        me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.validate();o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o)
        if eixo=='y':o.rotation_euler=(-pi/2,0,0)
        if eixo=='x':o.rotation_euler=(0,pi/2,0)
        o.location=pos;o.scale=esc;bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.transform_apply();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-4);bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return s.ad(o,mat,luz,bev)
    def cx(s,t,pos,mat,rot=(0,0,0),bev=.03,luz=0,cone=1):
        bpy.ops.mesh.primitive_cube_add(size=1,location=pos,rotation=rot);o=bpy.context.active_object;o.scale=t;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        if cone!=1:
            mx=max(v.co.y for v in o.data.vertices)
            for v in o.data.vertices:
                if v.co.y>mx-.001:v.co.x*=cone;v.co.z*=cone
        return s.ad(o,mat,luz,bev)
    def toro(s,R,r,pos,mat,rot=(0,0,0),luz=0,a=96,b=14):
        bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=a,minor_segments=b,location=pos,rotation=rot);return s.ad(bpy.context.active_object,mat,luz,0)
    def fim(s,n,dist,am=48):
        o=junta(s.L);g={}
        for k in('mt','lz'):f=np.zeros(len(o.data.vertices),'f4');o.data.attributes[k].data.foreach_get('value',f);g[k]=f
        guarda(n,o,assa(o,dist,am),g['lz'],g['mt'])
# nave do tempo: 14 m, casco em gota, anel do tempo aberto na frente, dois motores e porão de luz. frente = -y no Blender (= +z no jogo)
def nave():
    zera();m=M();P=[(0,-5.2),(.42,-5.0),(.95,-4.3),(1.45,-3.0),(1.78,-1.2),(1.86,.6),(1.70,2.4),(1.34,4.0),(.98,5.0),(.92,5.25),(.70,5.2),(.62,4.7),(0,4.6)]
    m.torno(P,0,72,eixo='y',esc=(1.25,1,.72));m.torno([(1.90,-.9),(1.99,-.85),(1.99,-.45),(1.90,-.4)],1,72,eixo='y',esc=(1.25,1,.72));m.torno([(1.81,1.75),(1.87,1.8),(1.84,2.05),(1.76,2.1)],2,72,luz=1,eixo='y',esc=(1.25,1,.72))
    m.torno([(0,-3.9),(.55,-3.75),(.80,-2.9),(.78,-1.9),(.5,-1.1),(0,-.9)],3,48,eixo='y',pos=(0,0,.72),esc=(1.05,1,.72))
    m.torno([(.80,-2.95),(.90,-2.9),(.88,-1.85),(.78,-1.9)],1,48,eixo='y',pos=(0,0,.70),esc=(1.05,1,.72))
    # anel do tempo
    m.toro(3.55,.20,(0,-1.2,0),0,(pi/2,0,0));m.toro(3.55,.075,(0,-1.42,0),2,(pi/2,0,0),1);m.toro(3.30,.06,(0,-1.2,0),1,(pi/2,0,0))
    for i in range(24):
        a=i/24*2*pi;m.cx((.34,.62,.16),(cos(a)*3.74,-1.2,sin(a)*3.74),1 if i%3 else 0,(0,-a+pi/2,0),.035)
    for sx in(-1,1):# braços e motores
        m.cx((1.9,1.5,.24),(sx*2.75,-.9,0),0,(0,0,sx*.10),.07,cone=.55)
        m.cx((1.5,2.3,.16),(sx*2.55,3.0,.15),0,(0,sx*-.22,sx*-.35),.05,cone=.45)
        m.torno([(0,1.2),(.34,1.25),(.55,1.7),(.62,2.6),(.60,3.9),(.50,4.7),(.44,4.75),(.40,4.4),(0,4.3)],1,40,eixo='y',pos=(sx*3.05,0,.28));m.torno([(0,4.36),(.38,4.38),(.40,4.42),(0,4.44)],2,40,luz=1,eixo='y',pos=(sx*3.05,0,.28));m.torno([(.63,2.5),(.68,2.55),(.68,2.9),(.62,2.95)],0,40,eixo='y',pos=(sx*3.05,0,.28))
        m.cx((.10,2.2,1.25),(sx*.9,3.9,1.25),0,(-.30,sx*.32,0),.04,cone=.40)
        for k in range(5):m.cx((.05,.55,.05),(sx*(2.23-.05*k),-2.2+k*.95,.05),2,(0,0,0),.01,1)
        for k in range(4):m.cx((.62,.9,.05),(sx*.72,.35+k*1.02,1.17-.05*k*k*.55),1 if k%2 else 0,(-.03*k,sx*.36,0),.02)
    m.torno([(0,-.12),(.95,-.12),(1.05,0),(1.05,.12),(0,.12)],1,48,pos=(0,.6,-1.32),bev=.02);m.torno([(0,-.15),(.78,-.15),(.80,-.11),(0,-.1)],2,48,luz=1,pos=(0,.6,-1.32));m.torno([(0,4.98),(.60,5.0),(.60,5.06),(0,5.08)],2,48,luz=1,eixo='y',esc=(1.25,1,.72))
    r=rng(5)
    for _ in range(46):y=-2.6+r.random()*6.4;a=r.random()*2*pi;R=np.interp(y,[-3,-1.2,.6,2.4,4],[1.45,1.78,1.86,1.70,1.34]);m.cx((.12+r.random()*.34,.2+r.random()*.5,.05),(cos(a)*R*1.25,y,sin(a)*R*.72),int(r.random()<.5),(0,-np.arctan2(sin(a)*1.25,cos(a)*.72)+pi/2,0),.012)
    m.fim('nave',1.6)
# pedestal: três degraus, bloco de granito com molduras e placa de bronze
def base():
    zera();m=M()
    for i,(w,h) in enumerate(((5.4,.18),(4.5,.18),(3.6,.18))):m.cx((w,w,h),(0,0,.09+i*.18),0,(0,0,0),.025)
    m.cx((2.5,2.5,.22),(0,0,.65),1,bev=.05);m.cx((2.2,2.2,.12),(0,0,.80),1,bev=.05);m.cx((1.95,1.95,1.55),(0,0,1.62),0,bev=.045);m.cx((2.15,2.15,.10),(0,0,2.42),1,bev=.04);m.cx((2.4,2.4,.16),(0,0,2.54),1,bev=.05);m.cx((2.05,2.05,.10),(0,0,2.66),0,bev=.03)
    m.cx((1.42,.05,.86),(0,-.985,1.62),2,bev=.015);m.cx((1.52,.035,.96),(0,-.98,1.62),3,bev=.015)
    for x in(-.66,.66):
        for z in(1.24,2.0):m.torno([(0,-.02),(.028,-.015),(.02,.0),(0,.01)],3,16,eixo='y',pos=(x,-1.02,z))
    m.fim('base',1.2,64)
rocha('met',3,30000);rocha('ped',8,3600);rocha('ped2',21,3000);nave();base()
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(D+'/../amostra/arte/meteoro.bin','wb').write(struct.pack('<I',len(h))+h+buf);print(len(buf)//1024,'KB')
