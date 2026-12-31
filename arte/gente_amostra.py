# Personagens da amostra (cidade à noite): mesma receita de gente.py, com esqueleto de 23 ossos e braços abertos em A.
# uso: ARA=<assets> python3 gente_amostra.py [nomes]   (pedestres saem com texturas menores)
import os,sys;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
s=open(os.path.join(D,'gente.py')).read()
def r(a,b,n=1):
    global s
    if a not in s:raise SystemExit('FALTA: '+a[:90])
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("'../fonte/arte'","'../amostra/arte'")
a=s.index("K={'root'");b=s.index("def grupo(n)")
s=s[:a]+'''K={'root':{0:1},'spine05':{0:.75,1:.25},'spine04':{0:.2,1:.8},'spine03':{1:.6,2:.4},'spine02':{2:1},'spine01':{2:1},'neck01':{2:.45,3:.55},'neck02':{3:1},'neck03':{3:.5,4:.5},'head':{4:1}}
for s_,o in(('L',0),('R',4)):K.update({f'clavicle.{s_}':{2:.5,5+o:.5},f'shoulder01.{s_}':{5+o:.7,6+o:.3},f'upperarm01.{s_}':{6+o:1},f'lowerarm01.{s_}':{7+o:1},f'lowerarm02.{s_}':{7+o:.8,8+o:.2},f'wrist.{s_}':{8+o:1},f'pelvis.{s_}':{0:1},f'upperleg01.{s_}':{0:.12,13+o:.88},f'upperleg02.{s_}':{13+o:1},f'lowerleg01.{s_}':{14+o:1},f'foot.{s_}':{15+o:1},f'toe1-1.{s_}':{16+o:1},f'toe2-1.{s_}':{16+o:1},f'toe3-1.{s_}':{16+o:1},f'toe4-1.{s_}':{16+o:1},f'toe5-1.{s_}':{16+o:1}})
'''+s[b:]
r("(len(BON),15)","(len(BON),23)");r("np.eye(15)[13]","np.eye(23)[21]");r("np.eye(15)[14]","np.eye(23)[22]")
r("    def m(n):\n        if n in M","    alvoD={}\n    def m(n):\n        if n in M")
a=s.index("    JG=[[0,.98,0]");b=s.index("\n",a)
s=s[:a]+"    JG=[jj('upperleg01.L')]+[jj(n) for n in('spine04','spine02','neck01','head')]+[jj(f'{n}.{q}') for q in'LR' for n in('clavicle','upperarm01','lowerarm01','wrist')]+[jj(f'{n}.{q}') for q in'LR' for n in('upperleg01','lowerleg01','foot','toe1-1')]+[jj('eye.L'),jj('eye.R')];JG[0]=[0,JG[13][1]+.02,JG[13][2]]"+s[b:]
r("for n,(im,q) in tex.items():","for n,(im,q) in tex.items():\n        if nome!='fant':im=im if n=='pele' and nome in PRINC else cv2.resize(im,(im.shape[1]*3//4,im.shape[0]*3//4),interpolation=3) if n in('roupa','roupaN') and nome in PRINC else cv2.resize(im,(im.shape[1]//2,im.shape[0]//2),interpolation=3)\n        ")
r("(cv2.resize(N,(512,640),interpolation=3),82)","(N,84)")
r("vest=[P,Q]","vest=[P,Q];FR=(F,uv,cl)")
r("tex['pele']=(AT,84)",'''
    # sangue por baixo da pele: maçãs, nariz, orelhas e queixo mais corados; em volta dos olhos, mais frio
    p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;zc=(p[:,2]-oz)/dz;gs=lambda a,b,c,d:np.exp(-((x-a)/c)**2-((y-b)/d)**2)*(zc>-1.1);ve=np.clip(gs(.82,-.72,.34,.30)*.9+gs(0,-.72,.20,.22)*(zc>.1)*1.1+np.exp(-((x-1.25)/.16)**2-((y+.35)/.45)**2)*(zc<-.8)*.9+gs(0,-2.05,.25,.2)*.5,0,1);fr=gs(.5,-.22,.28,.12)*.6
    for z,mu in((ve,(.90,.90,1.05) if o['pele']!='negra' else (.94,.95,1.03)),(fr,(1.0,.94,.90))):
        mk=np.zeros((HA,LA),'f4')
        for t in H[0].T:
            if z[t].max()>.03:cv2.fillConvexPoly(mk,np.round(H[0].uv[t]*[LA,HA]).astype('int32'),float(z[t].mean()))
        mk=cv2.GaussianBlur(mk,(0,0),11)[...,None];AT=np.clip(AT*(1-mk+mk*np.array(mu)),0,255).astype('uint8')
    tex['pele']=(AT,86)''')
# olho: branco menos branco, íris mais natural e borda escura
r("(512,512),interpolation=3);tt=cv2","(512,512),interpolation=3);te=te.astype(float);gt=lum(te)[...,None];te=np.clip((gt+(te-gt)*.62)*np.array([.80,.85,.88]),0,255).astype('uint8');tt=cv2")
# roupa simulada (pano.py): dobras no relevo e na sombra
r("    assa(PC);MM=",'''    if vest and not os.environ.get('LISO'):
        import pano;F,uv,cl=FR
        cp=(pv-[0,mi,0])*es;cT=tri(corpoF)[0];T_r,qr=tex['roupa'];N_r,qn=tex['roupaN'];n2,ao=pano.amassa(vest[0],cp,cT,N_r[:1024],**{**({} if o['roupa'] in(elenco.TM,elenco.TF) else dict(forma=0.) if o['roupa']==elenco.TL else dict(forma=0.,rigido=.10,sobra=.032)),**o.get('pano',{})});N_r[:1024]=n2;ao=np.clip((ao-.30)/.62,0,1)[...,None];T_r[:1024]=np.clip(pano.acaba(T_r[:1024].astype(float),F,uv,cl)*(.50+.55*ao),0,255)
    assa(PC);MM=''')
# cabeça = pescoço e cabeça (ossos 3 e 4): é ela que tem as expressões e a pele em tamanho inteiro
r("WG[q[0]][:,2].min()>.02","WG[q[0]][:,3:5].sum(1).min()>.02")
PRINC={'davi','escola','livia','marina','augusto','helena','zangao','rui','marlene','tiao','caio','zefa','nilo','crianca','anna','maestro','musico','musica','helix'}
exec(compile(s,'gente_amostra','exec'))
