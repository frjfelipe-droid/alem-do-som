AIM='''(()=>{const V=G.V;let s=G.ENT.filter(e=>e.type==T||!T).sort((a,b)=>a.p.distanceTo(G.H.p)-b.p.distanceTo(G.H.p))[0];if(!s)return 0;const q=G.H.look,f=V(0,0,-1).applyQuaternion(q),p=s.p.clone();if(s.type!="sent"&&s.type!="meteo")p.addScaledVector(G.H.up,s.ah??(s.type=="nucleo"?30:15));q.premultiply(new q.constructor().setFromUnitVectors(f,p.sub(G.cam.position).normalize()));return 1})()'''
def aim(t=''): return ev(AIM.replace('e.type==T||!T','e.type=="'+t+'"'))
def put(x,y,alt,fy=1): ev(f'''(()=>{{const c=G.CITY[0],p=c.d.clone().multiplyScalar(12000).addScaledVector(c.e,{x}).addScaledVector(c.nn,{y}).normalize();G.place(G.EARTH,p,c.h+{alt},c.nn.clone().multiplyScalar({fy}))}})()''')
def skip(): ev('while(G.DLG.on)G.nextL()')
def kill(t,n,name=None,at=4):
    ev('G.I.fire=1')
    for k in range(n):
        if not aim(t): break
        run(3)
        if name and k==at: shot(name)
    ev('G.I.fire=0')
