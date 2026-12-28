# fotos de perto dos rostos: PREF = prefixo dos arquivos
import os
PREF=os.environ.get('PREF','r_');QUEM=os.environ.get('QUEM','davi,augusto,helena,zefa,tiao,caio,livia,rui').split(',')
ev('G.start()');run(4)
ev("document.getElementById('hud').style.display='none';G.setHora('manha',G.LG.casa);G.WX.modo='limpo';G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));G.hero.visible=false")
run(6)
ev('(async()=>{for(const n of %r)await G.A_(n).pronto})()'%QUEM)
def rosto(n,nome,po='stand',ang=.35,alt=0,d=.8,med=0,fov=30):
    ev(f"""(()=>{{const s=G.mkCasa(),a=G.A_('{nome}');G.plano({{a:G.V(0,12200,0),o:G.V(1,12200,0),solto:1}});for(const x of G.atores)x.visible=false;G.poe(a,s,0,14,0,'{po}');a.X.med={med};const L=s.w({3}*Math.sin({ang}),1.65*(a.o.alt||1)+{alt}*3,14+3*Math.cos({ang}));a.alvo=L}})()""")
    run(14)
    ev(f"""(()=>{{const s=G.mkCasa(),a=G.A_('{nome}'),e=a.olho();G.plano({{a:e.clone().add(s.dir({d}*Math.sin({ang}),{alt}*{d},{d}*Math.cos({ang}))),o:e.clone().addScaledVector(G.H.up,-.03),f:{fov},solto:1}});a.visible=true}})()""")
    run(2);shot(PREF+n)
for i,q in enumerate(QUEM): rosto(f'{i:02d}',q)
