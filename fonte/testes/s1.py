pg.tap('#gN');run(8)
ev('''(()=>{G.view&&0;const f=G.V(0,0,-1).applyQuaternion(G.H.look),r=G.V(1,0,0).applyQuaternion(G.H.look);self.L=["davi","augusto","helena","zefa","tiao","caio","livia","rui"].map((n,i)=>{const t=performance.now();const a=G.elenco(n);G.scene.add(a);a.position.copy(G.H.p).addScaledVector(f,2.6+(i>3?.9:0)).addScaledVector(r,((i%4)-1.5)*.62+(i>3?.3:0));a.up.copy(G.H.up);const m=new G.T.Matrix4().makeBasis(r.clone(),G.H.up,f.clone().negate());a.quaternion.setFromRotationMatrix(m);return a});G.H.p.addScaledVector(f,-0)})()''')
S="(()=>{for(const a of L)a.mv(.033)})()"
ev('document.getElementById("hud").style.display="none";G.hero.visible=false;G.goCity&&0')
def fr(n):
    for i in range(n): ev(S);run(1)
def close(i,d=.62,s=.12,fov=26,h=-.02): ev(f"""(()=>{{const a=L[{i}],e=a.olho(),z=G.V(0,0,1).applyQuaternion(a.quaternion),x=G.V(1,0,0).applyQuaternion(a.quaternion);self.CAMT=[e.clone().addScaledVector(z,{d}).addScaledVector(x,{s}),e.clone().addScaledVector(G.H.up,{h}),{fov}]}})()""")
fr(6)
for k in range(8): close(k);fr(2);shot('a%d'%k)
ev('L[0].X.fala=9;L[0].X.so=1;L[1].X.med=1;');fr(9);close(0,.62,.2);fr(1);shot('a8');close(1,.62,-.3);fr(1);shot('a9')
