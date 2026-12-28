# fotos de corpo inteiro: QUEM=davi:stand,augusto:sentado PREF=prefixo
import os
PREF=os.environ.get('PREF','c_');Q=[q.split(':') for q in os.environ['QUEM'].split(',')]
ev('G.start()');run(4)
ev("document.getElementById('hud').style.display='none';G.setHora('manha',G.LG.casa);G.WX.modo='limpo';G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));G.hero.visible=false")
run(6)
for i,(n,po,*r) in enumerate(Q):
    A="G.fantA()" if n=='fant' else f"G.A_('{n}')";an=float(r[0]) if r else .5
    ev(f"(async()=>{{await {A}.pronto}})()")
    ev(f"""(()=>{{const s=G.mkCasa(),a={A};for(const x of G.atores)x.visible=false;G.poe(a,s,0,14,0,'{po}');G.EGL.value={1 if n=='fant' else 0};G.plano({{a:s.w(3.6*Math.sin({an}),1.3,14+3.6*Math.cos({an})),o:s.w(0,.92,14),f:36,solto:1}});a.visible=true}})()""");run(14)
    shot(f'{PREF}{i:02d}')
