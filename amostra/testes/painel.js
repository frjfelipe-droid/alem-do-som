// fotos do painel (HUD) numa missão: PER=14|33 ; livre.cjs com LS='{"fantasma-historia2":"14"}'
await J(()=>{window.ROBO=1;window.SEMDIA=1;window.PULO=+(0);document.getElementById('con').click()});
for(let i=0;i<120;i++){const ok=await J(()=>{passa(6);if(__A.HIST.filme)__A.HIST.toca();return !__A.HIST.filme&&!!__A.HIST.alvo&&document.getElementById('obj').textContent.length>3});if(ok)break;await J(()=>new Promise(r=>setTimeout(r,0)))}
await J(()=>{const A=__A,H=A.H;A.PD.raio=1;A.PD.ener=1;H.vida=74;A.MUD.gente=7;A.MUD.total=42;A.CAM.pit=.1});await passa(40);await foto('missao');
await J(async()=>{const A=__A,H=A.H;for(let i=0;i<3;i++){const e=await A.ninja(H.p.x+Math.sin(i*2)*7,H.p.y,H.p.z+Math.cos(i*2)*7);e.calma=1}H.vida=24;A.E.golpe=1;A.quadro(.016)});await foto('luta');await J(()=>{__A.E.golpe=0;const H=__A.H;H.est='ar';H.p.y+=40;H.v.y=0;__A.CAM.yaw+=2});await passa(20);await foto('alto');
log(await J(()=>JSON.stringify(['esq','hv','mis','mti','obj','mun','bus','mapa','gem','hab','men','ex2','che','rad'].map(i=>{const r=document.getElementById(i)?.getBoundingClientRect();return[i,r&&[r.left,r.top,r.right,r.bottom].map(Math.round)]}))));
