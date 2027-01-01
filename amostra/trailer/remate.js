const K=+(process.env.K||0),G=process.env.G||'sk1';
await J(()=>{document.getElementById('pnoi').click();window.ROBO=1});await J(()=>passa(20,()=>{},1/30));
await J(async([K,k])=>{const A=__A,H=A.H,PX=0,PZ=0;for(const e of A.VESPAS)if(e.tipo==='ninja'){e.hp=0;e.morto=1;e.mt=2}passa(20,()=>{},1/30);A.PD.raio=1;A.HIST.on=1;for(const k in A.HIST.AT)if(!/^nin_/.test(k))A.HIST.AT[k].raiz.visible=false;A.HIST.filme=0;H.vida=100;H.p.set(PX,.2,PZ);H.v.set(0,0,0);H.est='chao';A.HIST.LC.ta=999;A.HIST.LC.tc=999;for(let i=0;i<4;i++)await A.ninja(PX+Math.sin(i*2.1)*4,.2,PZ+Math.cos(i*2.1)*4,{k:K===0?i%2:i?i:K});A.RM.forca=k;for(let i=0;i<60&&!H.duelo;i++)passa(3,()=>{A.E.golpe=0},1/30);passa(25,()=>{},1/30);},[K,G]).catch(()=>0);
if(process.env.LUTA)await J(()=>{});else await J(()=>{const A=__A,H=A.H;if(H.duelo)H.duelo.e.hp=1;for(let i=0;i<900&&!(A.RM.on);i++)passa(1,()=>{A.E.golpe=i%3===0?1:0},1/30);A.E.golpe=0});
log('remate',await J(()=>__A.RM.on));
