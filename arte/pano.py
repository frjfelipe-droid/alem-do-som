# Tecido de verdade: a roupa é simulada no Blender em cima do corpo (sobra de pano, dobras nas juntas) e as dobras
# são gravadas no mapa de relevo e na sombra da textura. O jogo não pesa mais: a malha continua a mesma.
import bpy,numpy as np,cv2,math
def _obj(n,v,F,uv=None):
    me=bpy.data.meshes.new(n);me.from_pydata([(a[0],-a[2],a[1]) for a in v.tolist()],[],F.tolist());me.polygons.foreach_set('use_smooth',[True]*len(F))
    if uv is not None:me.uv_layers.new(name='u').data.foreach_set('uv',uv.astype('f4').ravel())
    o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);return o
def _im(n,a,cor):
    h,w=a.shape[:2];i=bpy.data.images.new(n,w,h,float_buffer=not cor);i.colorspace_settings.name='Non-Color';p=np.ones((h,w,4),'f4');p[...,:3]=a[::-1,:,::-1]/255.;i.pixels.foreach_set(p.ravel());return i
def amassa(P,corpo,cT,nm,sobra=.05,quadros=26,J=None,tam=1024,rigido=0.,forma=.6):
    """P: peça da roupa (metros, pose de descanso); corpo: malha do corpo; nm: relevo original. Devolve relevo e sombra (tam x tam)."""
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    vi,ini,inv=np.unique(P.vi,return_index=True,return_inverse=True);V=P.p[ini];F=inv[P.T];UV=P.uv.copy();UV[:,1]=1-UV[:,1]/.8;boa=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);T=P.T[boa];F=F[boa]
    c=_obj('corpo',corpo,cT);c.modifiers.new('c','COLLISION');c.collision.thickness_outer=.0035;c.collision.cloth_friction=25
    a=_obj('alta',V,F,UV[T].reshape(-1,2));bpy.context.view_layer.objects.active=a;a.select_set(True)
    # junta em quadrados para as dobras não seguirem os triângulos
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.tris_convert_to_quads(uvs=True,face_threshold=1.,shape_threshold=1.);bpy.ops.object.mode_set(mode='OBJECT')
    nv=len(a.data.vertices);k=2 if nv>1500 else 3;m=a.modifiers.new('s','SUBSURF');m.levels=m.render_levels=k;m.uv_smooth='NONE';bpy.ops.object.modifier_apply(modifier='s')
    me=a.data;n=len(me.vertices);co=np.zeros(n*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    # presas: barras e gola; o resto fica quase solto
    ed=np.zeros(len(me.edges)*2,'i4');me.edges.foreach_get('vertices',ed);ed=ed.reshape(-1,2);ek={tuple(sorted(e)):0 for e in ed.tolist()}
    for q in me.polygons:
        for e in q.edge_keys:ek[tuple(sorted(e))]+=1
    bo=np.zeros(n,bool)
    for e,x in ek.items():
        if x==1:bo[list(e)]=True
    d=np.where(bo,0.,9.).astype('f4')
    for _ in range(7):
        x=d.copy();np.minimum.at(x,ed[:,0],d[ed[:,1]]+1);np.minimum.at(x,ed[:,1],d[ed[:,0]]+1);d=x
    w=np.clip(1-d/7,0,1)*.85+.02+rigido
    g=a.vertex_groups.new(name='p')
    for q in np.unique(np.round(w,2)):g.add(np.nonzero(np.round(w,2)==q)[0].tolist(),float(min(q,1)),'REPLACE')
    cl=a.modifiers.new('c','CLOTH');s=cl.settings;s.quality=6;s.mass=.22;s.tension_stiffness=s.compression_stiffness=22;s.shear_stiffness=9;s.bending_stiffness=.10;s.air_damping=4;s.vertex_group_mass='p';s.pin_stiffness=2.2;s.shrink_min=-sobra;s.effector_weights.gravity=.55
    cs=cl.collision_settings;cs.collision_quality=3;cs.distance_min=.003;cs.use_self_collision=False;cl.point_cache.frame_end=quadros;sc.frame_end=quadros
    for f in range(1,quadros+1):sc.frame_set(f);bpy.context.view_layer.update()
    bpy.ops.object.modifier_apply(modifier='c');no=np.zeros(n*3,'f4');me=a.data;me.vertices.foreach_get('co',no);no=no.reshape(-1,3);dx=no-co;L=np.linalg.norm(dx,axis=1,keepdims=True);no=co+dx*np.minimum(1,.035/np.maximum(L,1e-6))
    # alisa de leve o ponto que ficou de fora
    for _ in range(2):
        su=np.zeros_like(no);ct=np.zeros(n);np.add.at(su,ed[:,0],no[ed[:,1]]);np.add.at(su,ed[:,1],no[ed[:,0]]);np.add.at(ct,ed.ravel(),1);no=no*.6+su/np.maximum(ct,1)[:,None]*.4
    me.vertices.foreach_set('co',no.ravel().astype('f4'));me.update()
    # a malha do jogo acompanha o volume novo (os primeiros vértices da malha dividida são os originais)
    bx=no[:nv][:,[0,2,1]]*[1,1,-1];V2=V+(bx-V)*np.where(np.linalg.norm(bx-V,axis=1,keepdims=True)<.04,forma,0);
    # a pele nunca fura o pano: o que ficou rente ao corpo é empurrado para fora
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    if forma>0:
        bt=BVHTree.FromPolygons([tuple(map(float,q)) for q in corpo],cT.tolist());ne=0
        for _ in range(2):
            for i,q in enumerate(V2):
                h=bt.find_nearest(Vector(map(float,q)),.06)
                if h[0] is None:continue
                e=(Vector(map(float,q))-h[0]).dot(h[1])
                if e<.014:V2[i]=q+np.array(h[1])*(.014-e)*.9;ne+=1
        print('   empurrados',ne,flush=True)
    P.p=V2[inv].astype(P.p.dtype)
    # normais lisas, juntando a costura
    # roupa de duas camadas fica com a malha original (forma=0), senão a de dentro fura a de fora
    fn=np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]);N=np.zeros_like(V2)
    for e in range(3):np.add.at(N,F[:,e],fn)
    le=np.linalg.norm(N,axis=1);ru=~np.isfinite(le)|(le<1e-7);print('   sem normal',int(ru.sum()),'n2 ruim',int((~np.isfinite(N)).sum()),flush=True)
    P.n=np.where(ru[inv][:,None],P.n,(N/np.maximum(le[:,None],1e-9))[inv])
    b=_obj('baixa',V2,F,UV[T].reshape(-1,2));c.hide_render=False
    ma=bpy.data.materials.new('a');ma.use_nodes=True;nt=ma.node_tree;tx=nt.nodes.new('ShaderNodeTexImage');tx.image=_im('nm',nm,False);mp=nt.nodes.new('ShaderNodeNormalMap');mp.uv_map='u';mp.inputs['Strength'].default_value=1.;nt.links.new(tx.outputs[0],mp.inputs['Color']);bs=[q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'][0];nt.links.new(mp.outputs[0],bs.inputs['Normal']);a.data.materials.append(ma)
    mb=bpy.data.materials.new('b');mb.use_nodes=True;tb=mb.node_tree.nodes.new('ShaderNodeTexImage');mb.node_tree.nodes.active=tb;b.data.materials.append(mb)
    sc.render.engine='CYCLES';sc.render.bake.use_selected_to_active=True;sc.render.bake.cage_extrusion=.012;sc.render.bake.max_ray_distance=.03;sc.render.bake.margin=10;wd=bpy.data.worlds.new('w');sc.world=wd;wd.light_settings.distance=.05
    for o in bpy.context.selected_objects:o.select_set(False)
    a.select_set(True);b.select_set(True);bpy.context.view_layer.objects.active=b;R=[]
    for t,sa in(('NORMAL',4),('AO',14)):
        i=bpy.data.images.new(t,tam,tam,float_buffer=True);i.colorspace_settings.name='Non-Color';i.generated_color=(.5,.5,1,1) if t=='NORMAL' else (1,1,1,1);tb.image=i;sc.cycles.samples=sa;c.hide_render=True;b.hide_render=t=='AO' and False
        bpy.ops.object.bake(type=t);p=np.zeros(tam*tam*4,'f4');i.pixels.foreach_get(p);p=p.reshape(tam,tam,4)[::-1,:,:3][:,:,::-1];R.append(p)
    # onde o raio não achou o pano (punho dobrado) o ponto sai preto: fica o relevo original, sem sombra
    fo=cv2.dilate((R[0][...,0]<.56).astype('uint8'),np.ones((5,5),'uint8'))>0;R[1][fo]=1.
    n_=np.clip(R[0]*255,0,255);n_[fo]=cv2.resize(nm,(tam,tam))[fo];ao=cv2.GaussianBlur(R[1][...,0],(0,0),1.2);print('   pano',nv,'->',n,'pontos; dobra média %.1f mm'%(np.linalg.norm(no-co,axis=1).mean()*1000),flush=True);return n_.astype('uint8'),ao

def acaba(T,F,uv,cl):
    """tinta por igual (a sombra vem da simulação), costuras nas emendas e desgaste do jeans"""
    h,w=T.shape[:2];U=uv.reshape(-1,2);r=np.random.default_rng(8);y,x=np.mgrid[0:h,0:w].astype('f4')
    for n in(1,2,3):
        M=np.zeros((h,w),'uint8')
        for (a,b),c in zip(F,cl):
            if c==n:cv2.fillConvexPoly(M,np.round(np.c_[U[b][:,0]*w,(1-U[b][:,1])*h]).astype('int32'),1)
        if not M.any():continue
        # tira manchas claras das bordas e de luz pintada, guardando a estampa
        m=M.astype('f4');L=T.mean(2);me=float(np.median(L[M>0]));B=cv2.GaussianBlur((L*m).astype('f4'),(0,0),30)/np.maximum(cv2.GaussianBlur(m,(0,0),30),.02);k=np.clip(me/np.maximum(B,4),.55,1.7);T=np.where(M[...,None]>0,T*k[...,None],T)
        # a borda do pano continua para fora, senão a emenda aparece clara de longe
        so=M.copy();X=T.copy()
        for _ in range(9):
            q=cv2.dilate(so,np.ones((3,3),'uint8'));no=(q>0)&(so==0);v=cv2.blur(X*so[...,None],(3,3))/np.maximum(cv2.blur(so.astype('f8'),(3,3)),1e-3)[...,None];X=np.where(no[...,None],v,X);so=q
        T=X;d=cv2.distanceTransform(M,cv2.DIST_L2,5)
        T=np.where(M[...,None]>0,T*(1-.22*np.exp(-((d-4)/1.4)**2))[...,None],T)
        if n==3:
            pt=np.exp(-((d-8)/1.1)**2)*((x+y)%7<4.2);tw=.5+.5*np.sin((x*1.0+y*2.0)*1.25);ru=cv2.GaussianBlur(r.random((h,w)).astype('f4'),(0,0),.8);ru=(ru-ru.mean())/ru.std();fa=cv2.GaussianBlur(r.random((h,w)).astype('f4'),(0,0),26);fa=(fa-fa.mean())/fa.std()
            T=np.where(M[...,None]>0,T*(.90+.13*tw+.045*ru+.05*fa)[...,None]*(1-pt*.0)[...,None]+pt[...,None]*np.array([40,62,84])*.55,T)
        else:
            ru=cv2.GaussianBlur(r.random((h,w)).astype('f4'),(0,0),1.1);ru=(ru-ru.mean())/ru.std();T=np.where(M[...,None]>0,T*(1+.035*ru)[...,None],T)
    return T
