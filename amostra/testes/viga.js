// usar LS='{"fantasma-historia2":"3"}'
// fotografa a cena da viga (fase 3), quadro a quadro: FR=quadros entre fotos, N=fotos, INI=quadros antes
await J(()=>{window.SEMDIA=1;window.SEMEXTRA=1;window.ROBO=1;document.getElementById('con').click()});
const anda=async(n,fo)=>{for(let i=0;i<n;i++)await J(async()=>{const A=__A,H=A.H,X=A.HIST;zera();if(X.acao&&(window.q_=(window.q_||0)+1)%7===0)X.acao.f();else if(X.on&&!X.filme&&X.alvo&&H.est==='chao'){const p=X.alvo();H.p.x+=(p.x-H.p.x)*.1;H.p.z+=(p.z-H.p.z)*.1}passa(1,null,1/30);for(let k=0;k<6;k++)await 0})};
await anda(+(process.env.INI||20));for(let i=0;i<+(process.env.N||24);i++){await J(()=>{__A.re.render&&__A.quadro(1/600)});await foto(await J(()=>'f'+__A.HIST.fase+'_'+__A.H.est));await anda(+(process.env.FR||14))}
