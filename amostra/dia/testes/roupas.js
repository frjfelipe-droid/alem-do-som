// fotografa as três roupas de perto (parado, correndo, voando) e o retrato de cada uma. QUEM=0,1,2
const N=['traje','escola','normal'];for(const i of(process.env.QUEM||'0,1,2').split(',').map(Number)){await J(i=>{zera();const{H,CAM}=__A;poe(206,0,177,2.5,.05);H.est='chao';H.rumo=2.5;__A.veste(i,1);passa(30)},i);
 const cam=(a,d,y,yo)=>J(([a,d,y,yo])=>{const{H,cam}=__A;window.__pc=()=>{};const f=__A.quadro;const r=H.rumo+a;__A.fixa=[H.p.x+Math.sin(r)*d,H.p.y+y,H.p.z+Math.cos(r)*d,H.p.x,H.p.y+yo,H.p.z]},[a,d,y,yo]);
 for(const[n,a,d,y,yo]of[['frente',.35,2.3,1.35,.95],['costas',2.7,2.3,1.5,.98],['ret',.22,1.0,1.50,1.40]]){await cam(a,d,y,yo);await foto(N[i]+'_'+n)}await J(()=>{__A.fixa=null});
 if(!process.env.SO){await J(()=>{zera();poe(24,20,200,0,.2);__A.H.est='voo';__A.CAM.solto=9;passa(40,()=>{__A.E.voa=1;__A.E.y=1})});await foto(N[i]+'_voo')}}
