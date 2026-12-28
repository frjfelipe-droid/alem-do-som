# paisagens: QUEM=casa,campus,cidade,rua,campo,vila,deserto PREF=prefixo
import os
PREF=os.environ.get('PREF','p_')
ev('G.start()');run(4);ev("(async()=>{await G.MUNDO})()");run(2)
ev("document.getElementById('hud').style.display='none'")
ACHA='''const acha=(u,f,R)=>{const e=G.V(0,1,0).cross(u).normalize(),n=u.clone().cross(e);for(let r=20;r<R;r+=12)for(let k=0;k<24;k++){const a=k*.2618,v=u.clone().multiplyScalar(12000).addScaledVector(e,Math.cos(a)*r).addScaledVector(n,Math.sin(a)*r).normalize();const h=G.EARTH.hAt(v.clone().multiplyScalar(12030));if(f(h,v))return v}return u};const vai=(v,mx,my,mz,f,ref)=>{const e=G.V(0,1,0).cross(v).normalize(),n=v.clone().cross(e);const q=(x,y,h)=>{const w=v.clone().multiplyScalar(12000).addScaledVector(e,x).addScaledVector(n,y).normalize();return w.multiplyScalar(12000+Math.max(G.EARTH.hAt(w.clone().multiplyScalar(12030)),0)+h)};G.place(G.EARTH,v,2,e);self.CAMT=[q(0,0,mz),q(mx,my,mz*.8+(self.dy||0)),f]};'''
TAL_="const c=G.LG.treino.d;G.setHora('%s',G.LG.treino);const e0=G.V(0,1,0).cross(c).normalize(),n0=c.clone().cross(e0);let v=null;for(let r=60;r<5000&&!v;r+=30)for(let k=0;k<40;k++){const a=k*.157,w=c.clone().multiplyScalar(12000).addScaledVector(e0,Math.cos(a)*r).addScaledVector(n0,Math.sin(a)*r).normalize();G.EARTH.hAt(w.clone().multiplyScalar(12030));if(G.O_.f==%d){v=w;break}}"
CA={'milho':ACHA+TAL_%('tarde',1)+"vai(v,-14,-8,3.4,60)",
'girassol':ACHA+TAL_%('manha',2)+"vai(v,-14,-8,2.6,60)",
'trigo':ACHA+TAL_%('por',3)+"vai(v,-14,-8,2.2,60)",
'cafe':ACHA+TAL_%('manha',7)+"vai(v,-14,-8,2.6,60)",
'colinas':ACHA+"G.setHora('tarde',G.LG.treino);const v=G.LG.treino.d.clone();const e=G.V(0,1,0).cross(v).normalize(),n=v.clone().cross(e);vai(v.clone().multiplyScalar(12000).addScaledVector(e,500).addScaledVector(n,300).normalize(),160,60,26,62)",
'treino':ACHA+"G.setHora('manha',G.LG.treino);vai(G.LG.treino.d.clone(),-20,14,2.4,62)",'praia':ACHA+"const u=G.cities[0].d;G.setHora('por',G.cities[0]);const z=acha(u,h=>h<-3,9000),v=acha(z,h=>h>.5&&h<1.4,900),w=acha(v,h=>h<-4,900).clone().sub(v).multiplyScalar(12000);const e=G.V(0,1,0).cross(v).normalize(),n=v.clone().cross(e);const a=w.dot(e),b=w.dot(n);vai(v,a*.45-b*.9,b*.45+a*.9,1.8,62)",
'mar':ACHA+"const u=G.cities[0].d;G.setHora('manha',G.cities[0]);const v=acha(u,h=>h<-6,5000);vai(v,40,10,-2.6,65)",
'deserto':ACHA+"const c=G.cities.find(c=>c.n==='Cairo');G.setHora('por',c);const v=acha(c.d,(h,w)=>h>4&&w.distanceTo(c.d)*12000>900&&G.O_.m<.2&&G.O_.c<.01,9000);vai(v,-60,-6,1.9,58)",
'areia':ACHA+"const c=G.cities.find(c=>c.n==='Cairo');G.setHora('tarde',c);self.WXM='areia';const v=acha(c.d,(h,w)=>h>4&&w.distanceTo(c.d)*12000>900&&G.O_.m<.2&&G.O_.c<.01,9000);vai(v,60,20,1.9,58)",
'nevoa':ACHA+"G.setHora('amanhecer',G.LG.treino);const v=G.LG.treino.d.clone();const e=G.V(0,1,0).cross(v).normalize(),n=v.clone().cross(e);vai(v.clone().multiplyScalar(12000).addScaledVector(e,800).addScaledVector(n,300).normalize(),70,10,2.2,60)",
'chuva':"G.goCity(G.cities[0],.4);self.WXM='chuva';const c=G.cities[0];const q=(x,y,h)=>G.cPos(c,x,y,G.V()).multiplyScalar(G.EARTH.R+c.h+h);self.CAMT=[q(23,-60,1.7),q(21,60,4),58]",
'casa':"G.setHora('manha',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([-9,1.9,21],[2,1.6,4],48)",
'raios':"G.setHora('por',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([-3.4,1.7,-4.6],[3,.9,3],62)",
'raios2':"G.setHora('amanhecer',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([-3.4,1.7,4.6],[3,.9,-3],62)",
'jardim':"G.setHora('tarde',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));K([5,1.2,15],[-6,.7,9],40)",
'sala':"G.setHora('manha',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));G.OD.teto_=1;K([3.6,1.9,4.6],[-2,1.1,-2.5],55)",
'campus':"G.setHora('tarde',G.LG.campus);const s=G.mkCampus();G.place(G.EARTH,G.LG.campus.d,2,G.V(1,0,0));K([18,2.4,72],[-10,6,24],52)",
'rua':"G.goCity(G.cities[0],.4);const c=G.cities[0];const q=(x,y,h)=>G.cPos(c,x,y,G.V()).multiplyScalar(G.EARTH.R+c.h+h);self.CAMT=[q(23,-60,2.6),q(20,60,9),58]",
'mata':"G.setHora('tarde',G.LG.treino);G.place(G.EARTH,G.LG.treino.d,2,G.V(1,0,0));const u=G.LG.treino.d,e=G.V(0,1,0).cross(u).normalize(),n=u.clone().cross(e);const q=(x,y,h)=>{const v=u.clone().multiplyScalar(G.EARTH.R).addScaledVector(e,x).addScaledVector(n,y).normalize();const p=v.clone().multiplyScalar(G.EARTH.R+50);return v.multiplyScalar(G.EARTH.R+Math.max(G.EARTH.hAt(p),1)+h)};G.place(G.EARTH,q(800,300,0).normalize(),3,e);self.CAMT=[q(800,300,2.2),q(900,360,3),60]",
'carro':"G.setHora('tarde',G.LG.casa);const s=G.mkCasa();G.place(G.EARTH,G.LG.casa.d,2,G.V(1,0,0));for(const[x,r,c]of[[-2.2,.5,0xa01818],[2.2,2.6,0xd8dade]]){const m=new G.T.Mesh(G.NAT.carro,G.carM.clone());m.material.color.setHex(c);m.material.onBeforeCompile=G.carM.onBeforeCompile;m.material.customProgramCacheKey=G.carM.customProgramCacheKey;m.position.copy(s.w(x,0,14));m.quaternion.copy(s.q).multiply(new G.T.Quaternion().setFromAxisAngle(G.V(0,1,0),r));m.castShadow=true;G.scene.add(m)}K([1,1.7,21.5],[0,.6,14],40)",
'alto':"G.goCity(G.cities[0],60);const c=G.cities[0];const q=(x,y,h)=>G.cPos(c,x,y,G.V()).multiplyScalar(G.EARTH.R+c.h+h);self.CAMT=[q(-120,-260,90),q(20,60,20),55]"}
for i,n in enumerate(os.environ['QUEM'].split(',')):
    ev("(()=>{const K=(a,b,f)=>{self.CAMT=[s.w(...a),s.w(...b),f]};var s;"+CA[n].replace('const s=','s=')+";G.hero.visible=false;G.ARN.snap=30;G.WX.modo=self.WXM||'limpo';if(self.WXM){G.WX.chuva=self.WXM=='chuva'?1:0;G.WX.areia=self.WXM=='areia'?1:0}self.WXM=0})()");run(20);ev("(async()=>{await new Promise(r=>setTimeout(r,900))})()");run(20);shot(f'{PREF}{i:02d}_{n}')
