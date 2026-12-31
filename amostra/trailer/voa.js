// voo na cidade; VO=x,y,z,rumo,v
const[x,y,z,ru,v]=process.env.VO.split(',').map(Number);
if(!process.env.DIA_){await J(()=>{window.ROBO=1;document.getElementById('pnoi').click()});await passa(30)}
await J(([x,y,z,ru,v])=>{const A=__A,H=A.H;zera();document.getElementById('ini').style.display='none';H.est='voo';H.p.set(x,y,z);H.rumo=ru;H.t=2;H.sp=v;H.v.set(Math.sin(ru)*v,0,Math.cos(ru)*v);A.CAM.yaw=ru+Math.PI;A.CAM.pit=.05;A.CAM.solto=-99;A.CAM.ini=0;for(let i=0;i<20;i++){A.E.voa=1;passa(1)}},[x,y,z,ru,v]);
