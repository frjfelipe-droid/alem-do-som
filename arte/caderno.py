# mesa com o caderno de criança do Davi, vista de cima (lembrança do capítulo 3)
# uso: python3 arte/caderno.py <pasta com wood_table_001_{diff,nor_gl,rough}_2k.jpg (Poly Haven, CC0)> <saida.png> [amostras]
import bpy,sys,math,random
P,OUT=sys.argv[1:3];N=int(sys.argv[3]) if len(sys.argv)>3 else 96
random.seed(4);bpy.ops.wm.read_factory_settings(use_empty=True);D=bpy.data;C=bpy.context;sc=C.scene
def mat(n,cor,ru=.6,**k):
    m=D.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=ru
    if k.get('ruido'):# grão de papel ou cera
        t=m.node_tree;no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=k['ruido'];no.inputs['Detail'].default_value=6;co=t.nodes.new('ShaderNodeTexCoord');t.links.new(co.outputs['Object'],no.inputs['Vector'])
        bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=k.get('forca',.25);bu.inputs['Distance'].default_value=.0006;t.links.new(no.outputs['Fac'],bu.inputs['Height']);t.links.new(bu.outputs['Normal'],b.inputs['Normal'])
        n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=k.get('mancha',9);n2.inputs['Detail'].default_value=5;t.links.new(co.outputs['Object'],n2.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(*[c*k.get('esc',.86) for c in cor],1);r.color_ramp.elements[1].color=(*cor,1);t.links.new(n2.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs['Color'],b.inputs['Base Color'])
    return m
def liga(o,m):o.data.materials.append(m);return o
# mesa
bpy.ops.mesh.primitive_plane_add(size=1.2);me=C.object;m=mat('mesa',(1,1,1));t=m.node_tree;b=t.nodes['Principled BSDF']
uv=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.25,1.25,1);t.links.new(uv.outputs['UV'],mp.inputs['Vector'])
def img(s,cs):
    i=t.nodes.new('ShaderNodeTexImage');i.image=D.images.load(f'{P}/wood_table_001_{s}_2k.jpg');i.image.colorspace_settings.name=cs;t.links.new(mp.outputs['Vector'],i.inputs['Vector']);return i
t.links.new(img('diff','sRGB').outputs['Color'],b.inputs['Base Color']);t.links.new(img('rough','Non-Color').outputs['Color'],b.inputs['Roughness']);nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=1.1;t.links.new(img('nor_gl','Non-Color').outputs['Color'],nm.inputs['Color']);t.links.new(nm.outputs['Normal'],b.inputs['Normal']);liga(me,m)
# caderno aberto: capa, pilha de folhas e as duas páginas curvas perto da costura
papel=mat('papel',(.83,.77,.64),.85,ruido=900,forca=.35,mancha=14,esc=.90);capa=mat('capa',(.03,.10,.17),.55,ruido=500);LX,LY=.212,.145
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.0015));o=C.object;o.scale=(2*LX+.012,2*LY+.012,.003);bpy.ops.object.transform_apply(scale=True);bv=o.modifiers.new('b','BEVEL');bv.width=.0014;bv.segments=3;liga(o,capa)
for f in range(7):
    z0=.0032+f*.0009;j=random.uniform(-.0012,.0012);nx,ny=80,10;V=[];F=[]
    for i in range(nx+1):
        x=-LX+2*LX*i/nx;d=abs(x)/LX;z=z0+.0065*math.exp(-((d-.16)/.20)**2)*(f+3)/10-.004*math.exp(-(d/.045)**2)+.0010*math.sin(d*7+f)*(d>.6)*(f==6)
        for k in range(ny+1):V.append((x*(1-.0022*(6-f)*0)+j*(d>.5),-LY+2*LY*k/ny+j*.5,z))
    for i in range(nx):
        for k in range(ny):a=i*(ny+1)+k;F.append((a,a+ny+1,a+ny+2,a+1))
    h=D.meshes.new('f');h.from_pydata(V,[],F);o=D.objects.new('f',h);sc.collection.objects.link(o);[setattr(p,'use_smooth',True) for p in h.polygons];liga(o,papel)
# giz de cera e lápis em volta
def cil(r,l,x,z=0,v=24):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=l,vertices=v,location=(x,0,z),rotation=(0,math.pi/2,0));o=C.object;bv=o.modifiers.new('b','BEVEL');bv.width=.0004;bv.segments=2;return o
def giz(cor,x,y,a,l=.082):
    cera=mat('cera',cor,.38,ruido=300);pp=mat('rotulo',tuple(min(1,c*.75+.10) for c in cor),.75,ruido=700);pr=mat('tinta',(.02,.02,.025),.7);L=[]
    r=.0050;L.append(liga(cil(r,l,0),cera));bpy.ops.mesh.primitive_cone_add(radius1=r*.92,radius2=r*.32,depth=.011,location=(l/2+.0055,0,0),rotation=(0,math.pi/2,0));L.append(liga(C.object,cera));L.append(liga(cil(r*1.07,l*.76,-l*.06),pp))
    for u in(-.40,.28):L.append(liga(cil(r*1.085,.0032,l*u),pr))
    for o in L:
        for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    e=D.objects.new('g',None);sc.collection.objects.link(e)
    for o in L:o.parent=e
    e.location=(x,y,r*1.1);e.rotation_euler=(random.uniform(0,6),0,a)
giz((.02,.16,.75),.268,.075,1.15);giz((.85,.09,.05),.292,-.02,1.9,.066);giz((.95,.42,.02),.252,-.105,.55,.074);giz((.90,.68,.05),-.262,.115,-.7,.07);giz((.03,.42,.12),-.285,-.03,1.35);giz((.05,.05,.06),.10,-.166,.10,.06);giz((.10,.62,.80),-.12,.167,-.06,.075)
def lapis(x,y,a):
    am=mat('lapis',(.80,.42,.03),.35,ruido=200);ma=mat('madeira',(.62,.40,.22),.7,ruido=400);gr=mat('grafite',(.03,.03,.035),.4);bo=mat('borracha',(.72,.25,.24),.8,ruido=500);me=mat('lata',(.75,.70,.55),.25);me.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1;l=.15;L=[liga(cil(.0037,l,0,0,6),am),liga(cil(.0039,.012,-l/2-.004),me),liga(cil(.0036,.008,-l/2-.013),bo)]
    for a1,a2,d,X,m in((.0036,.0011,.015,l/2+.0075,ma),(.0011,.0002,.005,l/2+.0172,gr)):bpy.ops.mesh.primitive_cone_add(radius1=a1,radius2=a2,depth=d,location=(X,0,0),rotation=(0,math.pi/2,0));L.append(liga(C.object,m))
    e=D.objects.new('l',None);sc.collection.objects.link(e)
    for o in L:o.parent=e
    e.location=(x,y,.004);e.rotation_euler=(.5,0,a)
lapis(-.283,-.105,.95)
# apontador: raspas de lápis
rs=mat('raspa',(.66,.44,.26),.8,ruido=500)
for i in range(16):
    x,y=-.255+random.gauss(0,.018),-.135+random.gauss(0,.012);V=[];F=[];n=14;R=random.uniform(.003,.006);g=random.uniform(2,5);a0=random.uniform(0,6)
    for k in range(n+1):
        a=a0+g*k/n;V+=[(x+math.cos(a)*R,y+math.sin(a)*R,.0006+.002*math.sin(k/n*3.1)),(x+math.cos(a)*R*.5,y+math.sin(a)*R*.5,.0022+.002*math.sin(k/n*3.1))]
    for k in range(n):F.append((2*k,2*k+1,2*k+3,2*k+2))
    h=D.meshes.new('r');h.from_pydata(V,[],F);o=D.objects.new('r',h);sc.collection.objects.link(o);liga(o,rs)
# luz: abajur quente à esquerda, janela fria com a sombra dos caixilhos
def luz(t,p,e,c,s,al=(0,0,0)):
    from mathutils import Vector
    l=D.lights.new('l',t);l.energy=e;l.color=c
    if t=='AREA':l.size=s
    else:l.shadow_soft_size=s
    o=D.objects.new('l',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(al)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
luz('AREA',(-.42,.36,.42),5.2,(1,.66,.36),.09,(-.02,0,0));luz('AREA',(.9,.5,.9),4.5,(.55,.70,1),.25)
cx=mat('cx',(0,0,0))
for x,y,sx,sy in((.45,.25,.02,.6),(.45,.25,.6,.02)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,.45));o=C.object;o.scale=(sx,sy,.01);o.visible_camera=False;liga(o,cx)
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.17,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
ca=D.cameras.new('c');ca.type='ORTHO';ca.ortho_scale=.66;o=D.objects.new('c',ca);sc.collection.objects.link(o);o.location=(0,0,1);sc.camera=o
r=sc.render;r.engine='CYCLES';r.resolution_x,r.resolution_y=1920,1080;r.filepath=OUT;r.image_settings.file_format='PNG';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.35;bpy.ops.render.render(write_still=True)
