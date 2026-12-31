// abertura do menu no espaço, por livre.cjs com EXTRA='&intro': fotografa a volta da câmera. T=0.5,3,5 (segundos)
const T=(process.env.T||'0.5,2.5,5,7,9,13').split(',').map(Number);let t=0;await J(()=>{window.ROBO=0});
for(const x of T){await passa(Math.round((x-t)*30));t=x;await g.waitForTimeout(x>9?3200:200);await foto('t'+x)}
log(await J(()=>[document.body.className,__A.H.est,__A.LUG.n].join(' ; ')));
