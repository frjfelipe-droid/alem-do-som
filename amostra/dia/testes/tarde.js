// fotos do fim de tarde
const Q=(process.env.QUEM||'rua,ceu,vidro,costas').split(',');const so=()=>J(()=>{__A.fixa=null}),voo=(x,y,z,ru,pit,v=3,n=24)=>J(([x,y,z,ru,pit,v,n])=>{zera();poe(x,y,z,ru+Math.PI,pit);const H=__A.H;H.est='voo';H.rumo=ru;H.t=2;H.sp=v;H.v.set(Math.sin(ru)*v,0,Math.cos(ru)*v);passa(n,()=>{__A.E.voa=v>12?1:0;__A.E.y=v>12?1:0})},[x,y,z,ru,pit,v,n]);
for(const q of Q){
 if(q==='rua'){await J(()=>{zera();poe(206,0,177,-.2+Math.PI,.02);__A.H.est='chao';passa(20)});await foto('rua')}
 if(q==='ceu'){await voo(206,95,60,-.05,-.12,3);await foto('ceu')}
 if(q==='alto'){await voo(100,150,-60,.35,.22,3);await foto('alto')}
 if(q==='vidro'){await voo(206,40,240,Math.PI-.2,-.05,3);await foto('vidro')}
 if(q==='costas'){await voo(206,14,100,-.25,-.02,35);await foto('costas')}
 if(q==='rio'){await voo(440,9,60,-.2,.05,3);await foto('rio')}
 if(q==='parque'){await J(()=>{zera();poe(24,0,190,-.2+Math.PI,.05);__A.H.est='chao';passa(20)});await foto('parque')}
 if(q==='dia'){await J(()=>__A.hora(0));await voo(206,30,60,-.2,.0,3);await foto('dia');await J(()=>__A.hora(1))}
}
if(Q.includes('espelho')){const L=await J(()=>__A.PRED.filter(p=>p.h>60).map(p=>[p.x0,p.x1,p.z0,p.z1,p.h,p.s,p.y0||0,p.e??p.m]));log(JSON.stringify(L).slice(0,500));
 for(const [k,p] of L.slice(0,3).entries()){const x=(p[0]+p[1])/2,z=p[3],y=p[4]*.75,d=55;await J(([x,y,z,d])=>{zera();poe(x+d*.21,y-d*.2,z+d,Math.PI,0);__A.H.est='voo';__A.H.rumo=0;passa(2);__A.fixa=[x+d*.21,y-d*.2,z+d,x,y,z];passa(1)},[x,y,z,d]);await foto('esp'+k)}await so()}
