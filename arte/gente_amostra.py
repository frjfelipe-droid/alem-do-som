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
r("for n,(im,q) in tex.items():","for n,(im,q) in tex.items():\n        if nome!='fant':im=im if n in('pele','peleN') and nome in PRINC else cv2.resize(im,(im.shape[1]*3//4,im.shape[0]*3//4),interpolation=3) if n in('roupa','roupaN') and nome in PRINC else cv2.resize(im,(im.shape[1]//2,im.shape[0]//2),interpolation=3)\n        ")
# boca que fala: bico (o, u), larga (e, i) e lábios fechados (m, b, p). Dentes inteiros, com cor de dente e sombra da boca
r("eyebrows-right-up'],.7)]","eyebrows-right-up'],.7),('bico',['mouth-protusion','mouth-pursing'],.62),('largo',['mouth-retraction','mouth-corner-puller'],.42),('labio',['mouth-compression'],.8)]")
r("    td=menos(td,.22)",'''    td=menos(td,.62);q=td.p;zf=q[:,2].max();fu=np.clip((zf-q[:,2])/(zf-q[:,2].min()),0,1);td.ao=np.clip(.92-1.15*fu,.10,1);bx=np.abs(td.m[1]).max(1)>.02;td.p=q-[0,0,.03]+np.where(bx[:,None],[0,-.085,-.03],[0,-.035,.012]);td.ao=np.where(bx,td.ao*.72,td.ao)''')
r("tt=np.array([176,196,204])","tt=np.array([186,198,204])")
r("'../amostra/arte'","os.environ.get('SAI','../amostra/arte')",0)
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
    import relevo_pele;NP,om=relevo_pele.relevo(H[0],HA,LA,oy,oz,dz,my,idade=o.get('rugas',float(np.clip((o['id']-.40)*1.7,.06,1))),bravo=o.get('bravo',0.),forca=o.get('relevo',1. if not fem else .8),homem=not fem);AT=np.clip(AT*om[...,None],0,255).astype('uint8')
    if o.get('cicatriz'):AT,NP=relevo_pele.cicatriz(H[0],AT,NP,oy,dz)
    tex['pele']=(AT,86);tex['peleN']=(NP,74)''')
r("if not ref:apaga.update(p['deleteVerts'].tolist())","if not ref:apaga.update(q_ for q_ in p['deleteVerts'].tolist() if not(o.get('ki') and q_<13380 and abs(v[q_,0])<.95 and v[q_,2]>.2 and v[q_,1]>J['spine03____head'][1]))")
r("    if bb>=.7:casca(np.maximum(0,zonaBarba(H[0].p)-.25)*1.33,.16,5,1500)","    import samurai\n    samurai.sobrancelha(FI[-2],TF,FI,cc,oy,dz,Peca,fem)\n    if bb>=.7:samurai.pelos(lambda p:np.maximum(0,zonaBarba(p)-.15)*1.18,H[0],tex['pele'][0],FI,TF,cc,oy,oz,dz,Peca,n=2000,comp=.20,larg=.0135)")
r("casca(np.clip(1-np.abs(y-my-.27+.42*x*x)/.13,0,1)*np.clip((.50-x)/.14,0,1)*(z>.1),.13,6,2200)","samurai.pelos(lambda p:samurai.zbigode(np.abs(p[:,0])/dz,(p[:,1]-oy)/dz,(p[:,2]-oz)/dz,my),H[0],tex['pele'][0],FI,TF,cc,oy,oz,dz,Peca,n=800,comp=.19,lado=1.,solta=.25)")
r("    h=json.dumps(hj,","    e_=np.array(hj['j'][21]);dzf=abs(hj['j'][21][0]-hj['j'][22][0]);dl=np.linalg.norm(H[0].m[-1],axis=1);kl=(dl>dl.max()*.5)&(np.abs(H[0].p[:,0])<.02);qb=H[0].p;yb=qb[kl][:,1].mean();hj['bo']=[0.,round(float(yb),4),round(float(qb[kl][:,2].max()),4)];hj['dz']=round(float(dzf),4)\n    h=json.dumps(hj,")
# ---- samurai: quimono cortado na coxa, calça larga presa na canela, cabelo em coque
r("sk=f\"skin_{idd}_{'african' if o['pele']=='negra' else 'caucasian'}_{fr}.jpg\"","sk=f\"skin_{idd}_{'african' if o['pele']=='negra' else 'asian' if o['raca'].get('asian',0)>.5 else 'caucasian'}_{fr}.jpg\"")
r("im=le(c['material']['diffuse']);im=cv2.resize(im,(1024,1024),interpolation=3)","im=le(c['material']['diffuse']);im=cv2.resize(im,(1024,1024),interpolation=3)\n        if o.get('ki'):import samurai;P,F,im,o=samurai.quimono(o,P,F,pv,uv,im,J['upperleg01.L____head'][1])")
r("tex['roupaN']=(N,84);vest=[P,Q];FR=(F,uv,cl)","tex['roupaN']=(N,84);vest=[P,Q];FR=(F,uv,cl)\n        if o.get('ki'):vest.append(samurai.calca(add,CAT[elenco.TM],T,N,J['upperleg01.L____head'][1],le,ilhas,pack,Peca,lbs))")
r("    if o.get('cab') or o.get('crespo'):\n        p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;zc=","    if o.get('cab') or o.get('crespo') or o.get('coque') or o.get('curto'):\n        p=H[0].p;x=np.abs(p[:,0])/dz;y=(p[:,1]-oy)/dz;zc=")
r("*(y<.42)&(y>-.9)));mk=" if 0 else "(y<.42)&(y>-.9)));mk=np.zeros((HA,LA),'f4')","(y<.42)&(y>-.9)))\n        if o.get('raspa'):z=z*(1-.80*samurai.raspado(x,y,zc))\n        mk=np.zeros((HA,LA),'f4')")
r("    for zz,al in CR:casca","    if o.get('cavanha'):o['bigode']=0\n    if o.get('curto'):import samurai;samurai.curto(o,H[0],FI,TF,cc,oy,oz,dz,Peca)\n    if o.get('coque'):samurai.cabelo(o,H[0],FI,TF,cc,oy,oz,dz,Peca)\n    for zz,al in CR:casca")
r("    tex['fios']=(TF,82)","    pel=lambda z,**k:samurai.pelos(z,H[0],tex['pele'][0],FI,TF,cc,oy,oz,dz,Peca,**k);xyz=lambda p:(np.abs(p[:,0])/dz,(p[:,1]-oy)/dz,(p[:,2]-oz)/dz)\n    if o.get('cavanha'):pel(lambda p:samurai.zbigode(*xyz(p),my),n=620,comp=.17,lado=1.,solta=.22);pel(lambda p:samurai.zqueixo(*xyz(p),my,o['cavanha']),n=900,comp=.27,junta_=.8,semente=5)\n    tex['fios']=(TF,82)")
# as duas sobrancelhas usam o mesmo desenho, espelhado (no original cada lado é um recorte diferente e uma ficava torta)
r("P.uv=np.c_[.75+P.uv[:,0]*.25,(1-P.uv[:,1])*.25];FI.append(P)","P.uv=np.c_[.75+P.uv[:,0]*.25,(1-P.uv[:,1])*.25];ld=np.nonzero(P.p[:,0]>=0)[0]\n    for i_ in np.nonzero(P.p[:,0]<0)[0]:P.uv[i_]=P.uv[ld[np.linalg.norm(P.p[ld]*[-1,1,1]-P.p[i_],axis=1).argmin()]]\n    FI.append(P)")
# olho: branco menos branco, íris mais natural e borda escura
r("(512,512),interpolation=3);tt=cv2","(512,512),interpolation=3);te=te.astype(float);gt=lum(te)[...,None];te=np.clip((gt+(te-gt)*.62)*np.array([.80,.85,.88]),0,255).astype('uint8');tt=cv2")
# roupa simulada (pano.py): dobras no relevo e na sombra
r("    assa(PC);MM=",'''    if vest and not os.environ.get('LISO'):
        import pano;F,uv,cl=FR
        cp=(pv-[0,mi,0])*es;cT=tri(corpoF)[0];T_r,qr=tex['roupa'];N_r,qn=tex['roupaN'];gu=os.environ.get('PANOC');gu=gu and gu+'/'+nome+'.npz';ja=gu and os.path.exists(gu) and np.load(gu);n2,ao=(ja['n'],ja['a']) if ja else pano.amassa(vest[0],cp,cT,N_r[:1024],**{**({} if o['roupa'] in(elenco.TM,elenco.TF) else dict(forma=.6) if o['roupa']==elenco.TL else dict(forma=0.,rigido=.10,sobra=.032)),**o.get('pano',{})});_=gu and not ja and np.savez_compressed(gu,n=n2,a=ao);N_r[:1024]=n2;ao=np.clip((ao-.30)/.62,0,1)[...,None];T_r[:1024]=np.clip(pano.acaba(T_r[:1024].astype(float),F,uv,cl)*(.50+.55*ao),0,255)
    assa(PC);MM=''')
# cabeça = pescoço e cabeça (ossos 3 e 4): é ela que tem as expressões e a pele em tamanho inteiro
r("WG[q[0]][:,2].min()>.02","WG[q[0]][:,3:5].sum(1).min()>.02")
PRINC={'davi','escola','livia','marina','augusto','helena','zangao','rui','marlene','tiao','caio','zefa','nilo','crianca','anna','maestro','musico','musica','helix','ronin','ronin2'}
exec(compile(s,'gente_amostra','exec'))
