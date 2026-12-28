# Objetos de rua (Poly Haven, CC0) reduzidos + carro -> amostra/arte/rua.bin e tiras de fachada .webp
# uso: python3 objetos_rua.py <gltfs> <texturas> <fachadas png>
import bpy,sys,os,json,struct,numpy as np,cv2
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);SAI=D+'/../amostra/arte';PH,TX,FC=sys.argv[1:4]
T=[('poste','street_lamp_01',None,1500,512),('hidrante','fire_hydrant',['fire_hydrant','fire_hydrant_cap_01','fire_hydrant_cap_02','fire_hydrant_cap_03'],900,256),('lixeira','metal_trash_can',['metal_trash_can','metal_trash_can_lid','metal_trash_can_handle_left','metal_trash_can_handle_right'],700,256),('banco','painted_wooden_bench',None,630,256),('caixa','utility_box_01',None,500,256),('saco','trashbag',None,500,256),('papelao','cardboard_box_01',None,300,256),('bueiro','water_manhole_cover',None,300,256),('capa','covered_car',None,3200,512),('mesa','outdoor_table_chair_set_01',None,1500,256),('floreira','planter_box_02',None,500,256)]
AT=np.zeros((1024,2048,3),'uint8');AN=np.zeros((1024,2048,3),'uint8');AN[:]=(128,128,128);AO=np.full((1024,2048,3),(255,150,0),'uint8');buf=bytearray();H={};X=Y=hl=0
def put(a):
    while len(buf)%4:buf.append(0)
    k=len(buf);buf.extend(a.tobytes());return k
def guarda(n,p,no,uv,c,F):
    lo=p.min(0);sp=float((p.max(0)-lo).max());H[n]=dict(nv=len(p),ni=int(F.size),lo=lo.round(4).tolist(),hi=p.max(0).round(4).tolist(),sp=sp,p=put(np.round((p-lo)/sp*65535).astype('<u2')),n=put(np.round(no*127).astype('i1')),u=put(np.round(np.clip(uv,0,1)*65535).astype('<u2')),c=put(np.round(np.clip(c,0,4)*63).astype('u1')),i=put(F.ravel().astype('<u2')))
    print(n,len(p),'vértices',len(F),'triângulos',(p.max(0)-lo).round(2))
for nome,arq,pecas,alvo,tam in T:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{PH}/{arq}/{arq}.gltf');O=[o for o in bpy.data.objects if o.type=='MESH' and (not pecas or o.name in pecas)]
    mats={}
    for o in O:
        for m in o.data.materials:mats.setdefault(m.name,m)
    prin=[m for m in mats if not any(k in m for k in('glass','bulb'))];cel={}
    for m in prin[:2]:
        if X+tam>2048:X=0;Y+=hl;hl=0
        nt=mats[m].node_tree;p=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED')
        def img(s,cs=0):
            i=p.inputs[s]
            if not i.links:return None
            f=i.links[0].from_node
            while f.type!='TEX_IMAGE':
                L=[l for k in f.inputs for l in k.links]
                if not L:return None
                f=L[0].from_node
            I=f.image;w,h=I.size;a=np.array(I.pixels[:],'f4').reshape(h,w,I.channels)[::-1,:,:3];return cv2.resize((np.clip(a,0,1)*255).astype('uint8'),(tam,tam),interpolation=3)
        a=img('Base Color');b=img('Roughness');nn=img('Normal')
        if a is not None:AT[Y:Y+tam,X:X+tam]=a
        if nn is not None:AN[Y:Y+tam,X:X+tam,:2]=nn[...,:2]
        AN[Y:Y+tam,X:X+tam,2]=255
        AO[Y:Y+tam,X:X+tam]=b if b is not None else (255,150,0)# arm: R oclusão, G rugosidade, B metal
        cel[m]=(X,Y,tam);X+=tam;hl=max(hl,tam)
    PP=[];NN=[];UU=[];CC=[];FF=[];k=0;tot=0
    for o in O:o.data.calc_loop_triangles();tot+=len(o.data.loop_triangles)
    for o in O:
        if tot>alvo:d=o.modifiers.new('d','DECIMATE');d.ratio=max(alvo/tot,.004)
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.calc_loop_triangles();M=np.array(o.matrix_world);uv=me.uv_layers.active.data
        for t in me.loop_triangles:
            m=me.materials[t.material_index].name;x,y,s=cel.get(m,cel[prin[0]]) if prin else (0,0,1);g=[]
            for j,li in enumerate(t.loops):
                v=me.vertices[me.loops[li].vertex_index];q=M[:3,:3]@np.array(v.co)+M[:3,3];no=M[:3,:3]@np.array(t.split_normals[j]);no/=max(np.linalg.norm(no),1e-6);u=uv[li].uv;L_=3.9 if 'bulb' in m else 1.6 if 'glass' in m else 1.
                PP.append((q[0],q[2],-q[1]));NN.append((no[0],no[2],-no[1]));UU.append(((x+1+(u[0]%1.00001)*(s-2))/2048,(y+1+(1-u[1]%1.00001)*(s-2))/1024));CC.append((L_,)*3);g.append(k);k+=1
            FF.append(g)
    A=np.c_[np.round(np.array(PP),4),np.round(np.array(NN),2),np.round(np.array(UU),4),np.array(CC)];U,inv=np.unique(A,axis=0,return_inverse=True);inv=inv.ravel()
    p=U[:,:3].copy();ce=(p.max(0)+p.min(0))/2
    if nome!='poste':p[:,0]-=ce[0];p[:,2]-=ce[2]
    p[:,1]-=p[:,1].min();guarda(nome,p,U[:,3:6],U[:,6:8],U[:,8:],inv[np.array(FF)])
import carro
V,N,C,F=[np.array(x) for x in carro.malha()][:4];print('carro',V.shape,N.shape,C.shape,F.shape);guarda('carro',V.astype(float),N.astype(float),np.full((len(V),2),0.),C.astype(float),F)
cv2.imwrite(SAI+'/obj_cor.webp',AT[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(SAI+'/obj_nor.webp',AN[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(SAI+'/obj_orm.webp',cv2.resize(AO,(1024,512),interpolation=3)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(SAI+'/rua.bin','wb').write(struct.pack('<I',len(h))+h+buf)
# tiras: 16 fachadas + asfalto, calçada, malha, couro, metal pintado (cor, relevo+vidro, oclusão+rugosidade+tinta)
c=[];n=[];o=[]
for i in range(16):c.append(cv2.imread(f'{FC}/{i:02d}_cor.png'));n.append(cv2.imread(f'{FC}/{i:02d}_nor.png'));o.append(cv2.imread(f'{FC}/{i:02d}_orm.png'))
for k in('asphalt_02','concrete_pavement','knitted_fleece','fabric_leather_02','blue_metal_plate'):
    g=lambda s:cv2.resize(cv2.imread(f'{TX}/{k}_{s}.jpg'),(512,512),interpolation=3);c.append(g('Diffuse'));m=g('nor_gl');m[...,0]=0;n.append(m);a=g('AO');r=g('Rough');o.append(np.dstack([a[...,0]*0,r[...,0],a[...,0]]))
for q,l,k in(('fac_cor',c,84),('fac_nor',n,90),('fac_orm',[cv2.resize(x,(256,256),interpolation=3) for x in o],82)):cv2.imwrite(f'{SAI}/{q}.webp',np.vstack(l),[cv2.IMWRITE_WEBP_QUALITY,k])
cv2.imwrite(FC+'/../at.jpg',AT[...,::-1])
