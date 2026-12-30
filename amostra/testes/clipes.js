// fotografa clipes de movimento em seis tempos no próprio Davi: Q=b1,b2,erg  LADO=1.57 (câmera de lado). Por livre.cjs
const Q=(process.env.Q||'b1').split(','),L=+(process.env.LADO||1.4),N=+process.env.N||6;
await J(()=>{document.getElementById('pnoi').click();window.ROBO=1});await J(()=>passa(10,()=>{},1/30));
for(const k of Q)for(let i=0;i<N;i++){await J(([k,t,L])=>{const A=__A,H=A.H;H.p.set(0,.16,30);H.v.set(0,0,0);H.est='livre';H.livre=()=>{H.p.set(0,.16,30);H.v.set(0,0,0);H.rumo=H.rv=0};H.pose={A:{[k]:1},tempo:{[k]:t},tr:60,pe:0,punho:1};A.CAM.solto=9;A.CAM.yaw=L;A.CAM.pit=.05;A.CAM.xd=-1.6;passa(8,()=>{A.CAM.yaw=L;A.CAM.pit=.05;A.CAM.xd=-1.6;A.CAM.solto=9},1/30)},[k,i/(N-1)*.999,L]);await foto(k+'_'+i)}
