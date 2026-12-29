// joga um dia comum: DIA=24|33|42
const f=+process.env.DIA||24;await J(()=>{window.ROBO=1;document.getElementById('con').click()});
await g.waitForFunction(v=>__A.HIST.fase===v,f-.5,{timeout:60000});
const st=()=>J(()=>({f:__A.HIST.fase,fi:__A.HIST.filme,m:document.getElementById('obj').textContent,q:document.getElementById('quem').textContent,l:document.getElementById('leg').textContent,ac:__A.HIST.acao?.tx,p:__A.H.p.toArray().map(v=>+v.toFixed(1)),e:__A.H.est,es:!!__A.HIST.escolhe,ou:!!__A.HIST.ouve,ex:__A.HIST.caido,v:__A.VESPAS.length}));
let u='',n=0,q0='';const LIM=+process.env.LIM||85,t0=Date.now(),FO=process.env.FOTOS!=='0';let ult=0;
while(Date.now()-t0<LIM*1000){const s=await st();if(s.f!==f-.5&&n>0){log('SAIU do dia, fase',s.f);break}n++;const k=s.fi?'F:'+s.q+': '+s.l:'J:'+s.m;if(k!==u){u=k;log(((Date.now()-t0)/1000).toFixed(0)+'s',k,'|',s.ac||'',JSON.stringify(s.p),s.e);if(FO&&(s.fi?s.l:1)&&(process.env.SO?new RegExp(process.env.SO).test(k):1)){await J(()=>passa(12));await foto('')}}
 await J(({ate,CUR})=>{const A=__A,H=A.H,E=A.E,X=A.HIST;zera();if(X.escolhe){X.escolhe(+(window.ESC??0));passa(3);return}if(X.filme){passa(6);if(window.RAP)X.toca();else X.toca();passa(4);return}
  const p=X.ouve;if(p){A.CAM.yaw=Math.atan2(p.x-H.p.x,p.z-H.p.z)+Math.PI;A.CAM.solto=0;passa(20);return}
  if(X.acao){const t=X.acao.tx;if(t!=='Seguir a história'||window.SEGUE){X.acao.f();passa(3);return}}
  const m=document.getElementById('obj').textContent;const al=X.alvo?.();if(/Pessoas ajudadas|Você ajudou todos/.test(m)&&(window.IR||/todos/.test(m)))window.SEGUE=1;
  if(/Raio/.test(m)&&al){const d=Math.hypot(al.x-H.p.x,al.z-H.p.z);H.p.y=Math.max(H.p.y,.2);A.CAM.yaw=Math.atan2(al.x-H.p.x,al.z-H.p.z)+Math.PI;A.CAM.pit=/trava/.test(m)?-.05:.12;A.CAM.solto=0;E.raio=A.PD.n>12?1:0;H.vida=100;passa(12);E.raio=0;return}
  if(A.VESPAS.some(e=>!e.morto)){H.vida=100;if(/pulso/.test(m)){E.ener=1;passa(2);E.ener=0;passa(20)}else{E.golpe=1;passa(3);E.golpe=0;passa(12)}return}
  if(!al){passa(10);return}const dx=al.x-H.p.x,dz=al.z-H.p.z,d=Math.hypot(dx,dz);A.CAM.yaw=Math.atan2(dx,dz)+Math.PI;
  if(/abafe|Acenda/.test(m)&&d<8){if(al.y>5)H.p.y=al.y;H.v.set(0,0,0);E.ener=1;passa(2);E.ener=0;passa(12);return}
  // voo do robô: vai direto, por cima
  const alt=al.y<3?.2:al.y;const v=Math.min(d,22);if(d>1.4){H.p.x+=dx/d*v*.5;H.p.z+=dz/d*v*.5;H.p.y=d>12?Math.max(alt,al.y>3?al.y+1:12):alt+.2;H.v.set(0,0,0);H.est=d>12?'ar':'chao'}else{H.p.y=alt;H.est='chao'}passa(5)},{});await J(()=>new Promise(r=>setTimeout(r,0)))}
