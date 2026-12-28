# piloto automático: joga o capítulo sozinho. PREF = prefixo das fotos. Para sozinho se ficar preso.
import os
exec(open('testes/tf.py').read())
def pilot(cap,maxs=200,passo=2.0,pref='e',ini=0,rapido=False,fotos=40,esc=0,jsx='',preso=9):
    ev(f'void G.capOD({cap})');k=0;last='';par=0;vis=''
    for i in range(int(maxs/passo)):
        r=roda(passo,.05,jsx+(";for(const w of G.OD.W)if(w.l)w.t=Math.min(w.t,G.OD.t+.5)" if rapido else ''))
        if os.environ.get('PULA') and r['film'] and not r['esc']: ev("document.getElementById('cP').click()")
        ff=ev('G.foraFoco()')
        if ff: print('ERRO rosto borrado',r['t'],ff)
        if r['esc']: ev(f'G.OD.esc_({esc})')
        key=(r['film'],r['obj'],r['sub'])
        if i*passo>=ini and k<fotos and key!=vis or r['film'] and r['sub']=='' and k<fotos: shot(pref+f'{k:02d}');nm=f'{k:02d}';k+=1
        else: nm='--'
        if key!=vis: print(nm,r['t'],'F' if r['film'] else 'J',r['st'],'|',r['obj'][:70],'|',r['bt'],'|',r['sub'][:60])
        vis=key
        if ev('G.OD.save.at')!=cap: print('PROXIMO');return True
        if ev('G.OD.save.fim'): print('FIM');return True
        if not r['film']:
            o=r['obj'];par=par+1 if o==last else 0;last=o
            if par>preso: print('PRESO',o,ev('JSON.stringify({l:G.H.p.length()-12000,alt:G.H.alt,st:G.H.st,pts:G.OD.pts.map(p=>p.txt),c:G.OD.carga})'));return False
            if r['bt'] and not r['bt'].startswith('Falar com'): ev('G.OD.acao_()');continue
            hook(o,par)
        else: ev('Object.assign(G.I,{fire:0,bo:0,my:0,up:0,upP:0})')
    print('TEMPO');return False
def tp(expr,dy=0,back=1.2):
    ev(f"(()=>{{const p=({expr});if(!p||!p.lengthSq())return;const u=p.clone().normalize();G.H.p.copy(p).addScaledVector(u,{dy});G.H.up.copy(u);G.H.v.set(0,0,0);G.H.st=G.OD.pode('voo')?'fly':'fall'}})()")
MIRA="(()=>{const m=G.OD.mk&&G.OD.mk();if(!m)return;const f=G.V(0,0,-1).applyQuaternion(G.cam.quaternion);G.H.look.premultiply(new G.H.look.constructor().setFromUnitVectors(f,m.clone().sub(G.cam.position).normalize()))})()"
def hook(o,par):
    mk=ev('!!(G.OD.mk&&G.OD.mk())')
    if o.startswith('Teste seus'):
        ev('Object.assign(G.I,{bo:1,upP:1,my:0})' if par<2 else 'Object.assign(G.I,{bo:1,upP:0,my:1})' if par<4 else 'Object.assign(G.I,{bo:0,my:0,upP:0})');return
    if o.startswith('Voo: no ar'): ev('Object.assign(G.I,{upP:1,up:1})');return
    ev('Object.assign(G.I,{up:0,bo:0,my:0})')
    if o.startswith('Raios'):
        if par==0: tp("G.OD.setT.w(0,0,-8)",.2)
        run(3);ev(MIRA);run(2);ev(MIRA);ev('G.I.fire=1');return
    if o.startswith('Fique perto') or o.startswith('Cuidado'):
        tp('G.OD.mk()',-4);ev('G.OD.energia(1)');return
    if o.startswith('No centro') or 'cristais' in o or 'bonecos' in o:
        c=ev('G.OD.carga')
        if c<.38: tp('G.OD.setD.w(26,1,-18)');ev('G.OD.energia(1)');return
        tp('G.OD.setD.w(0,.3,-20)');ev('G.OD.energia(0)');roda(.3);print('  carga',ev('G.OD.carga'));ev('G.OD.energia(1)');ev('G.OD.energia(0)');return
    if mk: tp('G.OD.mk()',(-1.3 if par<2 else -2+par*.4))
    elif ev('G.OD.pts.some(p=>!p.fica)'): tp("(p=>{const v=p.p;return typeof v=='function'?v():v})(G.OD.pts.find(p=>!p.fica))",.3)
