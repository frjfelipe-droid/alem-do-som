# paisagens: QUEM=casa,campus,cidade,rua,campo,vila,deserto PREF=prefixo
import os
PREF=os.environ.get('PREF','p_')
ev('G.start()');run(4);ev("(async()=>{await G.MUNDO})()");run(2)
ev("document.getElementById('hud').style.display='none'")
CA={'casa':"G.setHora('manha',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([-9,1.9,21],[2,1.6,4],48)",
'jardim':"G.setHora('tarde',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([5,1.2,15],[-6,.7,9],40)",
'sala':"G.setHora('manha',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([3.6,1.9,4.6],[-2,1.1,-2.5],55)",
'campus':"G.setHora('tarde',G.LG.campus);const s=G.mkCampus();G.place(G.EARTH,G.LG.campus.d,2,G.V(1,0,0));K([18,2.4,72],[-10,6,24],52)",
'rua':"G.goCity(G.cities[0],.4);const c=G.cities[0];const q=(x,y,h)=>G.cPos(c,x,y,G.V()).multiplyScalar(G.EARTH.R+c.h+h);self.CAMT=[q(23,-60,2.6),q(20,60,9),58]",
'mata':"G.setHora('tarde',G.LG.treino);G.place(G.EARTH,G.LG.treino.d,2,G.V(1,0,0));const u=G.LG.treino.d,e=G.V(0,1,0).cross(u).normalize(),n=u.clone().cross(e);const q=(x,y,h)=>{const v=u.clone().multiplyScalar(G.EARTH.R).addScaledVector(e,x).addScaledVector(n,y).normalize();const p=v.clone().multiplyScalar(G.EARTH.R+50);return v.multiplyScalar(G.EARTH.R+Math.max(G.EARTH.hAt(p),1)+h)};G.place(G.EARTH,q(800,300,0).normalize(),3,e);self.CAMT=[q(800,300,2.2),q(900,360,3),60]",
'carro':"G.setHora('tarde',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));for(const[x,r,c]of[[-2.2,.5,0xa01818],[2.2,2.6,0xd8dade]]){const m=new G.T.Mesh(G.NAT.carro,G.carM.clone());m.material.color.setHex(c);m.material.onBeforeCompile=G.carM.onBeforeCompile;m.material.customProgramCacheKey=G.carM.customProgramCacheKey;m.position.copy(s.w(x,0,14));m.quaternion.copy(s.q).multiply(new G.T.Quaternion().setFromAxisAngle(G.V(0,1,0),r));m.castShadow=true;G.scene.add(m)}K([1,1.7,21.5],[0,.6,14],40)",
'alto':"G.goCity(G.cities[0],60);const c=G.cities[0];const q=(x,y,h)=>G.cPos(c,x,y,G.V()).multiplyScalar(G.EARTH.R+c.h+h);self.CAMT=[q(-120,-260,90),q(20,60,20),55]"}
for i,n in enumerate(os.environ['QUEM'].split(',')):
    ev("(()=>{const K=(a,b,f)=>{self.CAMT=[s.w(...a),s.w(...b),f]};var s;"+CA[n].replace('const s=','s=')+";G.hero.visible=false;G.WX.modo='limpo'})()");run(20);ev("(async()=>{await new Promise(r=>setTimeout(r,900))})()");run(20);shot(f'{PREF}{i:02d}_{n}')
