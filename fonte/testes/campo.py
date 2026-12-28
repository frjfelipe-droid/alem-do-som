# plantas que se abrem, aves, borboletas e vaga-lumes: QUEM=empurra,aves,borboleta,vagalume,treino PREF=
import os
PREF=os.environ.get('PREF','p_');src=open('testes/paisagem.py').read().split("for i,n in enumerate")[0];exec(src)
SOLTA="G.WX.modo='limpo';G.WX.chuva=0;"
def ache(t,h): ev("(()=>{"+SOLTA+ACHA+TAL_%(h,t)+"self.VV=v;const u=v.clone().multiplyScalar(12000+G.EARTH.hAt(v.clone().multiplyScalar(12030)));G.place(G.EARTH,v,1.2,e0);G.H.st='ground';G.ARN.snap=30})()")
def cam(d,h,l=0,f=55,alvo=1.2): ev(f"(()=>{{const u=G.H.up.clone(),e=G.V(u.y,-u.x,0).normalize(),n=u.clone().cross(e);self.CAMT=[G.H.p.clone().addScaledVector(e,{d}).addScaledVector(n,{l}).addScaledVector(u,{h}),G.H.p.clone().addScaledVector(u,{alvo}),{f}]}})()")
for n in os.environ['QUEM'].split(','):
    if n=='empurra':
        for t,h,nm in((1,'tarde','milho'),(3,'manha','trigo')):
            ache(t,h);run(30);cam(-7,5.5,2);run(6);shot(PREF+nm+'0')
            for k in range(2):
                ev("G.I.my=1");run(22);ev("G.I.my=0");cam(-7,6,3);run(2);shot(PREF+nm+str(k+1))
            print(nm,ev("JSON.stringify({sp:G.H.v.length(),st:G.H.st,emp:G.uEmp.value.filter(e=>e.w>0).length,n:G.VG.I.map(i=>i.count),roca:G.VG.naRoca,folhas:G.FAU.solta.length})"))
            ev("self.CAMT=null");run(4);shot(PREF+nm+'9')
    if n=='aves':
        ache(1,'manha');ev("(()=>{const u=G.LG.treino.d;G.place(G.EARTH,u,1.2,G.V(1,0,0));G.H.st='ground';self.CAMT=null;G.FAU.lim()})()");run(70);print(ev("JSON.stringify(G.FAU.GR.map(g=>[g.st,g.tipo,g.c.distanceTo(G.H.p)|0]))"))
        ev("(()=>{const g=G.FAU.GR.find(g=>g.st=='chao');if(!g)return;const u=G.H.up;const d=g.c.clone().sub(G.H.p).normalize();self.CAMT=[g.c.clone().addScaledVector(d,-9).addScaledVector(u,1.8),g.c.clone(),40]})()");run(5);shot(PREF+'aves0');ev("(()=>{const g=G.FAU.GR.find(g=>g.st=='chao');if(g)G.FAU.foge(g,G.H.p)})()");run(16);shot(PREF+'aves1');run(30);shot(PREF+'aves2')
    if n=='borboleta':
        ev("(()=>{"+SOLTA+ACHA+"G.setHora('manha',G.LG.treino);const u=G.LG.treino.d;G.place(G.EARTH,u,1.2,G.V(1,0,0));G.H.st='ground'})()");run(60);print(ev("JSON.stringify([G.VG.flores.length,G.FAU.BO.filter(b=>b.on).length,G.VG.on.length,G.VG.I.map(i=>i.count)])"))
        ev("(()=>{const b=G.FAU.BO.find(b=>b.on);if(!b)return;const u=G.H.up,e=G.V(u.y,-u.x,0).normalize();self.CAMT=[b.p.clone().addScaledVector(e,.8).addScaledVector(u,.35),b.p.clone(),40]})()");run(1);shot(PREF+'borb');ev("self.CAMT=null");run(5);shot(PREF+'treino')
    if n=='vagalume':
        ev("(()=>{"+SOLTA+"G.setHora('noite',G.LG.treino);G.place(G.EARTH,G.LG.treino.d,1.2,G.V(1,0,0));G.H.st='ground'})()");run(60);shot(PREF+'vaga')
    if n=='custo':
        ev("(()=>{const u=G.LG.treino.d;G.place(G.EARTH,u,1.2,G.V(1,0,0));G.H.st='ground'})()");run(30)
        print('ms',ev('''JSON.stringify((()=>{const r={};const m=(k,f)=>{const t=performance.now();for(let i=0;i<20;i++)f();r[k]=((performance.now()-t)/20).toFixed(2)};m('campo',()=>G.VG.up(.016,.016));m('empurra',()=>G.VG.em(.016,.016));m('fauna',()=>G.FAU.up(.016,.016));m('altura x1000',()=>{for(let i=0;i<1000;i++)G.EARTH.hAt(G.H.p.clone().addScaledVector(G.V(1,0,0),i))});G.VG.P.clear();const c=G.VG;const t=performance.now();for(let i=0;i<60;i++)G.VG.mk(...c.on[i].slice(1));r.canteiro=((performance.now()-t)/60).toFixed(2);r.tri=G.ren.info.render.triangles;r.ch=G.ren.info.render.calls;return r})())'''))
