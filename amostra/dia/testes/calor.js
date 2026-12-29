// a mesma vista com calor e sem (SEM vista repetida: o tempo não anda entre as duas)
const par=async n=>{for(const k of[1,0]){await J(k=>{__A.calor.visible=!!k;__A.quadro(1e-6)},k);await g.screenshot({path:process.argv[3]+n+k+'.png'})}await J(()=>{__A.calor.visible=true})};
await J(()=>{zera();poe(24,14,200,0,.05);__A.H.est='voo';__A.CAM.solto=9;passa(45,()=>{__A.E.voa=1;__A.E.y=1})});await par('voo');
await J(()=>{const H=__A.H,r=Math.atan2(H.v.x,H.v.z)+2.4;__A.fixa=[H.p.x+Math.sin(r)*6,H.p.y+1.5,H.p.z+Math.cos(r)*6,H.p.x-H.v.x*.03,H.p.y+.6,H.p.z-H.v.z*.03]});await par('lado');
await J(()=>{__A.fixa=null;zera();poe(206,16,177,2.5,-.05);__A.H.est='voo';passa(50)});await par('paira');
