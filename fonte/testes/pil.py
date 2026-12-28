# piloto automático: joga o capítulo sozinho
exec(open('testes/tf.py').read())
def pilot(cap,maxs=200,passo=2.0,pref='e',ini=0,rapido=False,fotos=40,esc=0,jsx=''):
    ev(f'void G.capOD({cap})');k=0;last='';par=0
    for i in range(int(maxs/passo)):
        r=roda(passo,.05,jsx+(";for(const w of G.OD.W)if(w.l)w.t=Math.min(w.t,G.OD.t+.5)" if rapido else ''))
        if r['esc']: ev(f'G.OD.esc_({esc})')
        key=(r['film'],r['obj'],r['sub'])
        if i*passo>=ini and k<fotos: shot(pref+f'{k:02d}');k+=1
        print(r['t'],'F' if r['film'] else 'J',r['st'],'|',r['obj'],'|',r['bt'],'|',r['sub'][:70])
        if not r['film']:
            o=r['obj']
            par=par+1 if o==last else 0;last=o
            if r['bt']: ev('G.OD.acao_()');continue
            hook(o,par)
        if ev('G.OD.save.at')!=cap: print('PROXIMO');break
def tp(expr,dy=0,back=1.2):
    ev(f"(()=>{{const p=({expr});if(!p||!p.lengthSq())return;const u=p.clone().normalize();const q=p.clone();G.H.p.copy(q).addScaledVector(u,{dy});G.H.up.copy(u);G.H.v.set(0,0,0);G.H.st='fall'}})()")
def hook(o,par):
    if ev('!!(G.OD.mk&&G.OD.mk())'): tp('G.OD.mk()',-1.3 if par<2 else -2+par*.5)
