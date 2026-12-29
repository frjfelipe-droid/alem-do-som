# Peças de fachada da cidade de dia (amostra/dia). Cada módulo é um vão de 3 m; o mesmo desenho gera a peça detalhada no Blender
# (que é fotografada: cor, relevo, sombra de canto, brilho) e a lista de caixas que o jogo usa para dar volume de verdade.
# uso: python3 dia_modulos.py <texturas do Poly Haven> <saida> [nomes]      (texturas CC0; nomes em PAREDE)
import sys,json,math,os
# jan: janelas [x0,x1,y0,y1,arco]; fo: fundo do vão; cx: caixas salientes [x0,x1,y0,y1,z0,z1,material] (z>0 sai para a rua)
W=3.0
def par(x0,x1,y0,y1,s=.10,l=.10,m='pedra'):# peitoril e verga
    return[[x0-.12,x1+.12,y0-.16,y0,0,s,m],[x0-.10,x1+.10,y1,y1+.24,0,l*.6,m]]
M={
 # tijolo vermelho com verga de pedra
 'verm':dict(h=3.5,par='red_brick',esc=1.45,cor=(1.05,.80,.72),jan=[[.40,1.25,.95,2.85,0],[1.75,2.60,.95,2.85,0]],fo=.24,cx=par(.40,1.25,.95,2.85)+par(1.75,2.60,.95,2.85),cai='guil',tc=(.86,.82,.74)),
 # tijolo creme pintado, janelas com moldura
 'creme':dict(h=3.5,par='brick_wall_13',esc=1.5,cor=(2.05,1.80,1.38),jan=[[.92,2.08,.85,2.75,0]],fo=.26,cx=par(.92,2.08,.85,2.75,.14,.16)+[[.74,.92,.85,2.75,0,.05,'pedra'],[2.08,2.26,.85,2.75,0,.05,'pedra'],[0,3,3.30,3.5,0,.09,'pedra']],cai='guil',tc=(.10,.095,.09)),
 # tijolo escuro, janelas em arco
 'escuro':dict(h=3.6,par='brick_wall_10',esc=1.7,cor=(1.0,.80,.74),jan=[[.38,1.28,.85,2.75,.20],[1.72,2.62,.85,2.75,.20]],fo=.28,cx=[[.26,1.40,.69,.85,0,.12,'pedra2'],[1.60,2.74,.69,.85,0,.12,'pedra2'],[0,3,3.42,3.6,0,.07,'pedra2']],cai='guil',tc=(.08,.09,.085)),
 # ferro fundido claro: colunas e vidros grandes
 'ferro':dict(h=3.9,par='white_stucco',esc=1.2,cor=(.80,.745,.62),jan=[[.26,1.38,.72,3.18,.0],[1.62,2.74,.72,3.18,.0]],fo=.34,cx=[[-.13,.13,.42,3.40,0,.22,'tinta'],[2.87,3.13,.42,3.40,0,.22,'tinta'],[1.40,1.60,.62,3.30,0,.12,'tinta'],[-.02,3.02,3.40,3.56,0,.18,'tinta'],[-.02,3.02,3.56,3.72,0,.32,'tinta'],[-.02,3.02,3.72,3.9,0,.12,'tinta'],[-.17,.17,.30,.46,0,.27,'tinta'],[2.83,3.17,.30,.46,0,.27,'tinta'],[-.17,.17,3.20,3.40,0,.28,'tinta'],[2.83,3.17,3.20,3.40,0,.28,'tinta'],[.20,1.42,.60,.72,0,.10,'tinta'],[1.58,2.80,.60,.72,0,.10,'tinta']],cai='alta',tc=(.72,.67,.56)),
 # ferro fundido verde-escuro
 'verde':dict(h=3.8,par='white_stucco',esc=1.2,cor=(.105,.135,.115),jan=[[.22,.98,.60,3.10,.0],[1.12,1.88,.60,3.10,.0],[2.02,2.78,.60,3.10,.0]],fo=.30,cx=[[-.14,.14,0,3.32,0,.20,'tinta'],[2.86,3.14,0,3.32,0,.20,'tinta'],[1.0,1.10,.5,3.2,0,.10,'tinta'],[1.90,2.0,.5,3.2,0,.10,'tinta'],[-.02,3.02,3.32,3.50,0,.26,'tinta'],[-.02,3.02,3.50,3.62,0,.14,'tinta']],cai='alta',tc=(.16,.19,.165)),
 # pedra calcária
 'pedra':dict(h=3.7,par='marble_01',esc=2.2,cor=(1.05,1.0,.95),jan=[[.85,2.15,.80,2.95,0]],fo=.34,cx=[[.62,.85,.80,2.95,0,.08,'pedra'],[2.15,2.38,.80,2.95,0,.08,'pedra'],[.55,2.45,2.95,3.16,0,.14,'pedra'],[.48,2.52,3.16,3.26,0,.24,'pedra'],[.55,2.45,.62,.80,0,.17,'pedra'],[0,3,.0,.14,0,.06,'pedra']],cai='dupla',tc=(.09,.085,.08)),
 # tijolo amarelo, janelas largas de oficina
 'amar':dict(h=3.6,par='yellow_brick',esc=1.7,cor=(1.22,1.10,.92),jan=[[.36,2.64,.85,2.85,0]],fo=.24,cx=par(.36,2.64,.85,2.85,.12,.10)+[[-.20,.20,0,3.6,0,.13,'parede'],[2.80,3.2,0,3.6,0,.13,'parede']],cai='fabrica',tc=(.13,.14,.14)),
 # prédio alto de concreto em grade
 'grade':dict(h=3.4,par='concrete_wall_008',esc=1.6,cor=(1.30,1.24,1.20),jan=[[.22,2.78,.62,3.02,0]],fo=.55,cx=[],cai='larga',tc=(.10,.105,.11)),
 # torre de vidro
 'vidro':dict(h=3.8,par='blue_metal_plate',esc=1.5,cor=(1.3,1.0,.85),jan=[[.03,1.47,.62,3.77,0],[1.53,2.97,.62,3.77,0]],fo=.03,cx=[[-.035,.035,0,3.8,0,.10,'metal'],[2.965,3.035,0,3.8,0,.10,'metal'],[0,3,.54,.62,0,.05,'metal']],cai='nada',tc=(.5,.52,.54)),
 # térreos
 'lojaA':dict(h=4.6,par='white_stucco',esc=1.2,cor=(.115,.12,.125),jan=[[.24,1.62,.62,3.30,0],[1.78,2.76,.12,2.70,0],[1.78,2.76,2.80,3.30,0]],fo=.22,cx=[[-.15,.15,0,3.55,0,.16,'tinta'],[2.85,3.15,0,3.55,0,.16,'tinta'],[0,3,3.52,3.62,0,.18,'tinta'],[0,3,3.62,4.28,0,.09,'letreiro'],[-.02,3.02,4.28,4.46,0,.26,'tinta'],[-.02,3.02,4.46,4.6,0,.38,'tinta'],[1.86,1.90,1.0,1.55,-.16,-.10,'latao']],cai='loja',tc=(.07,.075,.08)),
 'lojaB':dict(h=4.6,par='granite_tile',esc=1.2,cor=(1.1,1.1,1.1),jan=[[.20,2.80,.50,3.20,0]],fo=.20,cx=[[-.12,.12,0,3.5,0,.10,'parede'],[2.88,3.12,0,3.5,0,.10,'parede'],[0,3,3.50,4.36,0,.13,'letreiro'],[-.02,3.02,4.36,4.6,0,.30,'pedra']],cai='vitrine',tc=(.62,.60,.56)),
 'porta':dict(h=4.6,par='red_brick',esc=1.45,cor=(.92,.72,.66),jan=[[.95,2.05,.10,2.55,0],[.95,2.05,2.68,3.30,0]],fo=.34,cx=[[.70,.95,0,3.35,0,.16,'pedra'],[2.05,2.30,0,3.35,0,.16,'pedra'],[.58,2.42,3.35,3.62,0,.26,'pedra'],[.50,2.50,3.62,3.74,0,.38,'pedra'],[.55,2.45,0,.10,0,.30,'pedra'],[-.02,3.02,4.30,4.6,0,.16,'pedra']],cai='porta',tc=(.13,.05,.04)),
 'rolo':dict(h=4.6,par='factory_brick',esc=1.6,cor=(.95,.80,.74),jan=[[.25,2.75,.0,3.05,0]],fo=.22,cx=[[.10,2.90,3.05,3.40,0,.12,'metal'],[-.02,3.02,4.30,4.6,0,.14,'pedra']],cai='rolo',tc=(.5,.5,.5)),
 # paredes cegas de lado
 'cega':dict(h=3.5,par='factory_brick',esc=1.6,cor=(.98,.76,.68),jan=[],fo=0,cx=[],cai='nada',tc=(0,0,0)),
 'cegaB':dict(h=3.5,par='brick_wall_13',esc=1.5,cor=(1.45,1.26,1.02),jan=[],fo=0,cx=[],cai='nada',tc=(0,0,0)),
}
if __name__!='__main__':raise SystemExit
import bpy
TX,OUT=sys.argv[1:3];N=512;os.makedirs(OUT,exist_ok=True)
json.dump({k:{'h':m['h'],'jan':m['jan'],'fo':m['fo'],'cx':[c[:6] for c in m['cx']],'nv':1 if m['cai'] in('porta','rolo') else 0} for k,m in M.items()},open(f'{OUT}/modulos.json','w'),separators=(',',':'))
def img(n,k,cs):
    f=f'{TX}/{n}_{k}.jpg'
    if not os.path.exists(f):return None
    i=bpy.data.images.load(f,check_existing=True);i.colorspace_settings.name=cs;return i
def mat(nome,tex=None,esc=1,cor=(1,1,1),rug=.6,solto=0,liso=None,chuva=.5):
    m=bpy.data.materials.new(nome);m.use_nodes=True;t=m.node_tree;L=t.links;n=t.nodes.new;p=t.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=rug;p.inputs['Base Color'].default_value=(*cor,1)
    g=n('ShaderNodeTexCoord');ob=g.outputs['Object'];mp=n('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/esc,)*3;L.new(ob,mp.inputs[0]);saida=None
    def tx(k,cs):
        i=img(tex,k,cs)
        if not i:return None
        # projeção pelos três lados, para a textura não esticar nas quinas
        q=n('ShaderNodeTexImage');q.image=i;q.projection='BOX';q.projection_blend=.1;L.new(mp.outputs[0],q.inputs[0]);return q.outputs[0]
    ns=n('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=1.7;ns.inputs['Detail'].default_value=7;L.new(ob,ns.inputs['Vector'])
    mu=n('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;mu.clamp_result=False
    c=tx('d','sRGB') if tex else None
    if c is not None:
        if liso:# tira a cor da foto e usa só o desgaste
            h=n('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=liso;L.new(c,h.inputs['Color']);c=h.outputs[0]
        L.new(c,mu.inputs[6])
    else:mu.inputs[6].default_value=(1,1,1,1)
    mu.inputs[7].default_value=(*cor,1);c=mu.outputs[2]
    # sujeira que escorre e desgaste nas quinas
    st=n('ShaderNodeMapping');st.inputs['Scale'].default_value=(9,9,.55);L.new(ob,st.inputs[0]);n2=n('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=1;n2.inputs['Detail'].default_value=5;L.new(st.outputs[0],n2.inputs['Vector'])
    ao=n('ShaderNodeAmbientOcclusion');ao.samples=16;ao.inputs['Distance'].default_value=.35
    r=n('ShaderNodeMath');r.operation='MULTIPLY_ADD';r.inputs[1].default_value=.55;r.inputs[2].default_value=.72;L.new(n2.outputs[0],r.inputs[0])
    r2=n('ShaderNodeMath');r2.operation='MULTIPLY_ADD';r2.inputs[1].default_value=chuva*.7;r2.inputs[2].default_value=1-chuva*.7;L.new(ao.outputs['AO'],r2.inputs[0]);r3=n('ShaderNodeMath');r3.operation='MULTIPLY';L.new(r.outputs[0],r3.inputs[0]);L.new(r2.outputs[0],r3.inputs[1])
    v=n('ShaderNodeVectorMath');v.operation='SCALE';L.new(c,v.inputs[0]);L.new(r3.outputs[0],v.inputs[3]);L.new(v.outputs[0],p.inputs['Base Color'])
    ro=tx('r','Non-Color') if tex else None
    if ro is not None:L.new(ro,p.inputs['Roughness'])
    if tex:
        nr=tx('n','Non-Color')
        if nr is not None:nr.node.name='RELEVO'
    return m
def arco(m_,x0,x1,y,h):pass
def caixa(x0,x1,y0,y1,z0,z1,m,b=.012,seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,-(z0+z1)/2,(y0+y1)/2));o=bpy.context.object;o.scale=(x1-x0,abs(z1-z0),y1-y0);bpy.ops.object.transform_apply(location=True,scale=True)
    if b:d=o.modifiers.new('b','BEVEL');d.width=min(b,.45*min(x1-x0,abs(z1-z0),y1-y0));d.segments=seg
    o.data.materials.append(m);return o
def contorno(j,k=0):
    x0,x1,y0,y1,a=j;x0+=k;x1-=k;y0+=k;y1-=k;P=[(x0,y0),(x1,y0),(x1,y1)]
    if a:P+=[(x1+(x0-x1)*i/14,y1+a*math.sin(math.pi*i/14)) for i in range(1,14)]
    return P+[(x0,y1)]
def monta(nm):
    m=M[nm];bpy.ops.wm.read_factory_settings(use_empty=True);h=m['h'];li=.0 if m['par'] in('brick_wall_13','white_stucco') else None
    pa=mat('parede',m['par'],m['esc'],m['cor'],liso=.05 if m['par'] in('brick_wall_13','concrete_wall_008','blue_metal_plate') else None,chuva=.75)
    MT={'parede':pa,'tinta':mat('tinta','white_stucco',1.2,m['cor'],chuva=.8),'pedra':mat('pedra','gravel_concrete',1.4,(1.5,1.42,1.30),chuva=.8),'pedra2':mat('pedra2','gravel_concrete',1.4,(.52,.47,.44),chuva=.8),'metal':mat('metal','blue_metal_plate',1.5,(1.7,1.7,1.7),liso=.05,rug=.4),'latao':mat('latao',None,1,(.75,.55,.25),.3),'letreiro':mat('letreiro','white_stucco',1.2,(.055,.06,.065) if nm=='lojaA' else (.30,.045,.035),chuva=.4)}
    cx=mat('caixilho','white_stucco',1.0,m['tc'],chuva=.6);vi=mat('vidro_',None,1,(.02,.02,.02),.05);vi['vidro']=1
    # parede com os vãos recortados
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.2
    def fio(P):
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x,y,0,1)
    fio([(-1,-1),(W+1,-1),(W+1,h+1),(-1,h+1)]);[fio(contorno(j)) for j in m['jan']]
    o=bpy.data.objects.new('p',cu);bpy.context.scene.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=(0,.2,0);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.data.materials.clear();o.data.materials.append(pa)
    for c in m['cx']:
        for dx in(-W,0,W):
            if c[0]+dx<W+.6 and c[1]+dx>-.6:caixa(c[0]+dx,c[1]+dx,*c[2:6],MT[c[6]])
    fo=m['fo'];K=m['cai']
    for j in m['jan']:
        x0,x1,y0,y1,a=j;yt=y1+a
        if K=='rolo':
            q=caixa(x0,x1,y0,yt,-fo-.02,-fo,mat('chapa',None,1,(.33,.34,.33),.5),0)
            for i in range(int((yt-y0)/.105)):caixa(x0,x1,y0+i*.105,y0+i*.105+.09,-fo,-fo+.03,MT['metal'],.014)
            continue
        if K=='porta' and y0<.5:
            ma=mat('folha','white_stucco',1,m['tc'],chuva=.7);caixa(x0,x1,y0,yt,-fo,-fo+.05,ma)
            for sx in((x0+.08,(x0+x1)/2-.04),((x0+x1)/2+.04,x1-.08)):
                for sy in((y0+.15,y0+.85),(y0+1.0,yt-.15)):caixa(*sx,*sy,-fo+.05,-fo+.075,ma,.02)
            caixa((x0+x1)/2+.07,(x0+x1)/2+.11,1.0,1.25,-fo+.05,-fo+.11,MT['latao']);continue
        # vidro e caixilhos
        caixa(x0,x1,y0,yt,-fo-.02,-fo,vi,0);e=.05 if K!='nada' else .02;z0,z1=-fo,-fo+.055
        def ca(a0,a1,b0,b1,z=0,b=.006):caixa(a0,a1,b0,b1,z0,z1+z,cx,b,1)
        if a:# moldura em arco
            P=contorno([x0+e/2,x1-e/2,y0+e/2,y1,a],0);k=bpy.data.curves.new('a','CURVE');k.dimensions='3D';k.bevel_depth=e*.6;s=k.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
            for i,(x,y) in enumerate(P):s.points[i].co=(x,fo-.03,y,1)
            q=bpy.data.objects.new('a',k);bpy.context.scene.collection.objects.link(q);k.materials.append(cx)
        else:ca(x0,x0+e,y0,yt);ca(x1-e,x1,y0,yt);ca(x0,x1,yt-e,yt)
        ca(x0,x1,y0,y0+e*1.3)
        xm,ym=(x0+x1)/2,y0+(yt-y0)*.52
        if K=='guil':ca(x0,x1,ym-.035,ym+.035,.03);ca(xm-.014,xm+.014,ym,yt)
        elif K=='alta':ca(x0,x1,y0+(yt-y0)*.62-.03,y0+(yt-y0)*.62+.03,.02);ca(xm-.022,xm+.022,y0,yt)
        elif K=='dupla':ca(xm-.05,xm+.05,y0,yt,.03);ca(x0,x1,ym+.30,ym+.36,.02)
        elif K=='fabrica':
            for i in range(1,8):ca(x0+(x1-x0)*i/8-.012,x0+(x1-x0)*i/8+.012,y0,yt,0,.003)
            for i in range(1,5):ca(x0,x1,y0+(yt-y0)*i/5-.012,y0+(yt-y0)*i/5+.012,0,.003)
            for i in(2,6):ca(x0+(x1-x0)*i/8-.03,x0+(x1-x0)*i/8+.03,y0,yt,.02)
        elif K=='larga':
            for i in(1,2):ca(x0+(x1-x0)*i/3-.025,x0+(x1-x0)*i/3+.025,y0,yt)
            ca(x0,x1,y0+.52,y0+.57)
        elif K=='vitrine':ca(xm-.025,xm+.025,y0,yt);ca(x0,x1,yt-.55,yt-.50)
        elif K=='loja' and y0<.3:ca(x0,x1,y0,y0+.26);ca(x0,x0+.09,y0,yt);ca(x1-.09,x1,y0,yt)
def passe(k,arq):
    S=bpy.context.scene;G=[]
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        t=m.node_tree;p=next((x for x in t.nodes if x.type=='BSDF_PRINCIPLED'),None);o=next((x for x in t.nodes if x.type=='OUTPUT_MATERIAL'),None)
        if not p:continue
        e=t.nodes.new('ShaderNodeEmission');vid=bool(m.get('vidro'));nv=[e];n=lambda x:(nv.append(t.nodes.new(x)),nv[-1])[1]
        lig=lambda x:p.inputs[x].links[0].from_socket if p.inputs[x].links else None
        if k=='cor':
            s=lig('Base Color')
            if vid:e.inputs[0].default_value=(.02,.025,.03,1)
            elif s:t.links.new(s,e.inputs[0])
        elif k=='nor':# r,g relevo; b vidro
            g=n('ShaderNodeNewGeometry');sx=n('ShaderNodeSeparateXYZ');bv=n('ShaderNodeBevel');bv.samples=6;bv.inputs[0].default_value=.012;t.links.new(bv.outputs[0],sx.inputs[0]);c=n('ShaderNodeCombineXYZ');fr=t.nodes.get('RELEVO')
            if fr:sf=n('ShaderNodeSeparateColor');t.links.new(fr.outputs[0],sf.inputs[0])
            for i,ou in((0,0),(2,1)):
                a=n('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;a.inputs[2].default_value=.5;t.links.new(sx.outputs[i],a.inputs[0]);q=a.outputs[0]
                if fr and not vid:b=n('ShaderNodeMath');b.operation='ADD';b2=n('ShaderNodeMath');b2.operation='SUBTRACT';b2.inputs[1].default_value=.5;t.links.new(sf.outputs[ou],b2.inputs[0]);t.links.new(q,b.inputs[0]);t.links.new(b2.outputs[0],b.inputs[1]);q=b.outputs[0]
                t.links.new(q,c.inputs[ou])
            c.inputs[2].default_value=1 if vid else 0;t.links.new(c.outputs[0],e.inputs[0])
        else:# r sombra de canto, g rugosidade, b parede (recebe a cor do prédio)
            c=n('ShaderNodeCombineXYZ');a=n('ShaderNodeAmbientOcclusion');a.samples=24;a.inputs['Distance'].default_value=.6;t.links.new(a.outputs['AO'],c.inputs[0]);s=lig('Roughness')
            if s:t.links.new(s,c.inputs[1])
            else:c.inputs[1].default_value=p.inputs['Roughness'].default_value
            c.inputs[2].default_value=1 if m.name.split('.')[0] in('parede','tinta') else 0;t.links.new(c.outputs[0],e.inputs[0])
        v=o.inputs[0].links[0].from_socket;t.links.new(e.outputs[0],o.inputs[0]);G.append((t,v,o,nv))
    S.view_settings.view_transform='Standard' if k=='cor' else 'Raw';S.cycles.samples=48;S.render.filepath=arq;bpy.ops.render.render(write_still=True)
    for t,v,o,nv in G:
        t.links.new(v,o.inputs[0]);[t.nodes.remove(x) for x in nv]
for nm in(sys.argv[3:] or M):
    monta(nm);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.use_denoising=False;S.cycles.pixel_filter_type='BOX';S.render.resolution_x=S.render.resolution_y=N;S.render.image_settings.file_format='PNG';S.world=bpy.data.worlds.new('w');h=M[nm]['h']
    # o módulo ocupa a imagem inteira: a altura é esticada pela proporção do pixel
    S.render.pixel_aspect_x=W/h if h>W else 1;S.render.pixel_aspect_y=1
    if h>W:S.render.pixel_aspect_x=1;S.render.pixel_aspect_y=h/W
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);c.data.type='ORTHO';c.data.ortho_scale=h if h>W else W;c.location=(W/2,-8,h/2);c.rotation_euler=(math.pi/2,0,0);S.camera=c
    for k in('cor','nor','orm'):passe(k,f'{OUT}/{nm}_{k}.png')
    print('feito',nm,flush=True)
