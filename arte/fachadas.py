# Fachadas da cidade (amostra): fotografa peças escaneadas do Poly Haven (CC0) no Blender e guarda cor, relevo, vidro, sombra e brilho.
# uso: python3 fachadas.py <pasta com os gltf> <pasta com texturas soltas> <saida> i j k   (camadas a fazer)
import bpy,sys,os,math
PH,TX,OUT=sys.argv[1:4];AP=f'{PH}/modular_urban_apartments_facade/modular_urban_apartments_facade.gltf';FA=f'{PH}/modular_factory_facade/modular_factory_facade.gltf'
N=512
CAM=[(AP,['wall_window_centered_small_01','window_centered_small_01','cornice_standard_standard_01']),(AP,['wall_window_centered_large_02','window_centered_large_02']),(AP,['wall_window_centered_double_02','window_centered_double_02','cornice_standard_standard_01']),
 (FA,['wall_window_centered_large_01','window_centered_large_01']),(FA,['wall_window_centered_medium_02','window_centered_medium_02']),(FA,['wall_window_centered_double_02','window_centered_double_02']),(FA,['wall_standard_standard_01']),(AP,['wall_standard_standard_01']),
 'moderno','vidro',(AP,['wall_door_window_small_01','door_window_small_01','dado_door_window_small_01']),(FA,['wall_door_centered_large_01','door_centered_large_01']),'loja','loja2','chapa','laje']
def mat(nome,cor=(.5,.5,.5),rug=.6,tex=None,esc=1,vidro=False,ganho=None):
    m=bpy.data.materials.new(nome);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*cor,1);p.inputs['Roughness'].default_value=rug
    if tex:
        L=m.node_tree.links;g=m.node_tree.nodes.new('ShaderNodeTexCoord');mp=m.node_tree.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(esc,)*3;L.new(g.outputs['Object'],mp.inputs[0])
        if tex!='laje':mp.inputs['Rotation'].default_value=(math.pi/2,0,0)
        def im(k,cs):
            t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{TX}/{tex}_{k}.jpg');t.image.colorspace_settings.name=cs;L.new(mp.outputs[0],t.inputs[0]);return t.outputs[0]
        cd=im('Diffuse','sRGB')
        if ganho:# pinta a foto: tira a cor e multiplica
            hs=m.node_tree.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.15;L.new(cd,hs.inputs['Color']);mx=m.node_tree.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.clamp_result=False;mx.inputs[0].default_value=1;L.new(hs.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*ganho,1);cd=mx.outputs[2]
        L.new(cd,p.inputs['Base Color']);L.new(im('Rough','Non-Color'),p.inputs['Roughness']);rn=im('nor_gl','Non-Color').node;rn.name='RELEVO';ra=im('AO','Non-Color').node;ra.name='OCLUSAO'
    m['vidro']=vidro;return m
def caixa(x0,x1,y0,y1,z0,z1,m,b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,scale=True)
    if b:d=o.modifiers.new('b','BEVEL');d.width=b;d.segments=2;bpy.ops.object.shade_smooth()
    o.data.materials.append(m);return o
def monta(c):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if isinstance(c,tuple):
        bpy.ops.import_scene.gltf(filepath=c[0])
        for o in list(bpy.data.objects):
            if o.name not in c[1]:bpy.data.objects.remove(o)
            else:o.location=(0,0,2.8 if o.name.startswith('cornice') else 0);o.rotation_euler=(0,0,0)if o.rotation_mode!='QUATERNION' else o.rotation_euler
        for o in bpy.data.objects:o.rotation_mode='XYZ';o.rotation_euler=(0,0,0)
        for m in bpy.data.materials:m['vidro']='glass' in m.name
        return
    con=mat('plaster',tex='concrete_wall_006',esc=.33);esc=mat('esq',tex='blue_metal_plate',esc=.8,ganho=(1.1,1.15,1.2));vi=mat('glass',(.02,.02,.02),.05,vidro=True);cl=mat('claro',tex='blue_metal_plate',esc=.6,ganho=(7,7,7))
    if c=='moderno':
        caixa(-3,0,0,.3,0,.95,con,0);caixa(-3,0,-.06,.3,.86,.98,con);caixa(-3,0,0,.3,2.62,3,con,0);caixa(-3,0,-.04,.3,2.58,2.68,con);caixa(-3.2,-2.86,-.08,.3,-.1,3.1,con);caixa(-.14,.2,-.08,.3,-.1,3.1,con);caixa(-3,0,.2,.22,.9,2.7,vi,0)
        for x in(-2.86,-1.93,-1.0,-.14):caixa(x-.03,x+.03,.12,.24,.95,2.62,esc,.006)
        caixa(-3,0,.12,.24,.95,1.01,esc,.006);caixa(-3,0,.12,.24,2.10,2.15,esc,.006);caixa(-3,0,.12,.24,2.56,2.62,esc,.006)
    elif c=='vidro':
        caixa(-3,0,.05,.07,0,3,vi,0);caixa(-3,0,.02,.1,-.05,.42,esc,.004);caixa(-3,0,-.03,.1,.40,.46,cl,.006);caixa(-3,0,-.03,.1,2.95,3.05,cl,.006)
        for x in(-3,-1.5,0):caixa(x-.035,x+.035,-.07,.1,-.1,3.1,cl,.008)
        for x in(-2.25,-.75):caixa(x-.02,x+.02,-.01,.1,.4,3,esc,.004)
    elif c in('loja','loja2'):
        caixa(-3,0,-.12,.3,2.42,3.0,mat('letreiro',tex='concrete_tile_facade',esc=.5));caixa(-3,0,-.16,.3,2.38,2.45,cl);caixa(-3.2,-2.84,-.1,.3,-.1,2.45,con);caixa(-.16,.2,-.1,.3,-.1,2.45,con);caixa(-3,0,.16,.18,0,2.5,vi,0)
        if c=='loja':caixa(-3,0,.02,.3,0,.42,mat('pedra',tex='granite_tile',esc=.6));caixa(-1.53,-1.47,.08,.24,.4,2.42,esc)
        else:
            caixa(-3,-1.35,.02,.3,0,.42,mat('pedra',tex='granite_tile',esc=.6));caixa(-1.42,-1.33,.02,.24,0,2.42,esc);caixa(-1.33,-.16,.08,.24,2.06,2.14,esc);caixa(-1.33,-.16,.08,.24,0,.12,esc);caixa(-.30,-.16,.08,.24,0,2.1,esc);caixa(-.42,-.39,.0,.03,.8,1.4,cl)
        caixa(-3,0,.08,.24,2.34,2.42,esc)
    elif c=='chapa':
        m=mat('chapa',tex='corrugated_iron_02',esc=.33);caixa(-3,0,.05,.2,0,3,m,0)
    else:
        m=mat('laje',tex='aerial_asphalt_01',esc=.33);bpy.ops.mesh.primitive_plane_add(size=1,location=(-1.5,0,1.5),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(3.2,3.2,1);bpy.ops.object.transform_apply(location=True,scale=True,rotation=True);o.data.materials.append(m)
        m.node_tree.nodes['Mapping'].inputs['Rotation'].default_value=(math.pi/2,0,0)
def passe(k,arq):
    S=bpy.context.scene;guar=[]
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        t=m.node_tree;p=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None);out=next((n for n in t.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if not p:continue
        e=t.nodes.new('ShaderNodeEmission');vid=bool(m.get('vidro'));novos=[e]
        def ligou(n):i=p.inputs[n];return i.links[0].from_socket if i.links else None
        if k=='cor':
            s=ligou('Base Color')
            if vid:e.inputs[0].default_value=(.02,.025,.03,1)
            elif s:t.links.new(s,e.inputs[0])
            else:e.inputs[0].default_value=p.inputs['Base Color'].default_value
        elif k=='nor':
            c=t.nodes.new('ShaderNodeCombineXYZ');sx=t.nodes.new('ShaderNodeSeparateXYZ');novos+=[c,sx];s=ligou('Normal');g=t.nodes.new('ShaderNodeNewGeometry');novos.append(g);t.links.new(s if s and not vid else g.outputs['Normal'],sx.inputs[0])
            fr=t.nodes.get('RELEVO')
            if fr:# relevo da foto somado ao da peça (faces viradas para a rua)
                sf=t.nodes.new('ShaderNodeSeparateColor');t.links.new(fr.outputs[0],sf.inputs[0]);novos.append(sf)
            for i,o in((0,0),(2,1)):
                a=t.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;a.inputs[2].default_value=.5;t.links.new(sx.outputs[i],a.inputs[0]);novos.append(a);sai=a.outputs[0]
                if fr:b=t.nodes.new('ShaderNodeMath');b.operation='ADD';b2=t.nodes.new('ShaderNodeMath');b2.operation='SUBTRACT';b2.inputs[1].default_value=.5;t.links.new(sf.outputs[0 if i==0 else 1],b2.inputs[0]);t.links.new(sai,b.inputs[0]);t.links.new(b2.outputs[0],b.inputs[1]);novos+=[b,b2];sai=b.outputs[0]
                t.links.new(sai,c.inputs[o])
            c.inputs[2].default_value=1 if vid else 0;t.links.new(c.outputs[0],e.inputs[0])
        else:
            c=t.nodes.new('ShaderNodeCombineXYZ');a=t.nodes.new('ShaderNodeAmbientOcclusion');a.samples=16;a.inputs['Distance'].default_value=.45;novos+=[c,a];sa=a.outputs['AO'];fa=t.nodes.get('OCLUSAO')
            if fa:mm=t.nodes.new('ShaderNodeMath');mm.operation='MULTIPLY';t.links.new(sa,mm.inputs[0]);t.links.new(fa.outputs[0],mm.inputs[1]);novos.append(mm);sa=mm.outputs[0]
            t.links.new(sa,c.inputs[0]);s=ligou('Roughness')
            if s:t.links.new(s,c.inputs[1])
            else:c.inputs[1].default_value=p.inputs['Roughness'].default_value
            c.inputs[2].default_value=1 if('plaster' in m.name or 'brick' in m.name) else 0;t.links.new(c.outputs[0],e.inputs[0])
        v=out.inputs[0].links[0].from_socket;t.links.new(e.outputs[0],out.inputs[0]);guar.append((t,v,out,novos))
    S.view_settings.view_transform='Standard' if k=='cor' else 'Raw';S.cycles.samples=24 if k!='orm' else 40;S.render.filepath=arq;bpy.ops.render.render(write_still=True)
    for t,v,o,n in guar:
        t.links.new(v,o.inputs[0])
        for x in n:t.nodes.remove(x)
for i in map(int,sys.argv[4:]):
    monta(CAM[i]);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.resolution_x=S.render.resolution_y=N;S.render.image_settings.file_format='PNG';S.world=bpy.data.worlds.new('w')
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);c.data.type='ORTHO';c.data.ortho_scale=3;c.location=(-1.5,-8,1.5);c.rotation_euler=(math.pi/2,0,0);S.camera=c
    for k in('cor','nor','orm'):passe(k,f'{OUT}/{i:02d}_{k}.png')
