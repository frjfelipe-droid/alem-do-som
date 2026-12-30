// joga um período de missões sozinho: PER=6|14|24|33|42|43  MI=n começa na missão n  ATE=n para depois da n  FOTOS=0 não fotografa  LIM=segundos
const f=+process.env.PER||6,LIM=+process.env.LIM||100,FO=process.env.FOTOS!=='0',SO=process.env.SO?new RegExp(process.env.SO):0;
await J(m=>{window.ROBO=1;window.SEMDIA=1;if(m!=='')window.PULO=+m;document.getElementById('con').click()},process.env.MI??'');
await g.waitForFunction(v=>Math.abs(__A.HIST.fase-v)<.01,f-.3,{timeout:90000});
const st=()=>J(()=>{const A=__A,H=A.H,ok=v=>Number.isFinite(v),he=A.he_();let ruim=!ok(H.p.x)||!ok(H.p.y)||!ok(H.v.x)||!ok(A.cam?.position?.x??0);he.B.forEach(b=>{if(!ok(b.quaternion.x)||!ok(b.position.x))ruim=1});return{f:A.HIST.fase,fi:A.HIST.filme,m:document.getElementById('obj').textContent,q:document.getElementById('quem').textContent,l:document.getElementById('leg').textContent,ac:A.HIST.acao?.tx,p:H.p.toArray().map(v=>+v.toFixed(1)),e:H.est,v:A.VESPAS.length,vi:Math.round(H.vida),mi:A.HIST.log.filter(l=>/-- missão/.test(l)).length,no:A.HIST.log.filter(l=>/-- missão/.test(l)).pop(),t:window.TT||0,on:A.HIST.on,ruim,mun:[A.MUD.total,JSON.stringify(A.MUD.m),A.MUD.gente,A.MUD.portais].join(' ')}});
let u='',mi=0,tm=0,par=0,pp='';const t0=Date.now();
while(Date.now()-t0<LIM*1000){const s=await st();if(s.ruim){log('RUIM',JSON.stringify(s));break}if(Math.abs(s.f-f+.3)>.01){log('PASSOU o período, fase',s.f,'jogo',s.t.toFixed(0)+'s',s.mun);break}
 if(s.mi!==mi){log(`== ${s.no} | jogo ${s.t.toFixed(0)}s (+${(s.t-tm).toFixed(0)}) ${s.mun}`);tm=s.t;if(process.env.ATE&&mi&&s.mi>+process.env.ATE)break;mi=s.mi}
 const k=(s.fi?'F:'+s.q+': '+s.l:'J:'+s.m).replace(/\d+/g,'#');if(k!==u){u=k;const t=s.fi?s.q+': '+s.l:'J:'+s.m;if(!process.env.QUIETO)log(((Date.now()-t0)/1000).toFixed(0)+'s',t,'|',s.ac||'',JSON.stringify(s.p),s.e,s.vi);if(FO&&(s.fi?s.l:1)&&(!SO||SO.test(t))){await J(()=>{zera();passa(+(window.ES??14))});await foto('')}}
 const kk=k+s.p.map(v=>Math.round(v/3)).join();if(kk===pp){if(++par===160)log('PARADO?',JSON.stringify(s),await J(()=>JSON.stringify(__A.VESPAS.map(e=>[e.tipo,e.morto,+e.hp.toFixed(1),e.p.toArray().map(v=>Math.round(v)),e.imune]))))}else{par=0;pp=kk}
 await J(()=>{const A=__A,H=A.H,E=A.E,X=A.HIST;const go=(n,d)=>{passa(n);window.TT=(window.TT||0)+n/30};for(let vez=0;vez<4;vez++){zera();
  if(X.escolhe){X.escolhe(0);go(3);continue}if(X.filme){go(6);if(!window.LENTO)X.toca();go(4);return}
  const p=X.ouve;if(p){A.CAM.yaw=Math.atan2(p.x-H.p.x,p.z-H.p.z)+Math.PI;A.CAM.solto=0;go(20);continue}
  if(X.acao){X.acao.f();go(4);continue}
  const al=X.alvo?.(),ini=A.VESPAS.filter(e=>!e.morto&&!e.semAlvo&&!e.calma),lu=A.LUG.n===7;
  let e=null,l=1e9;for(const o of ini){if(o.imune&&ini.length>1)continue;if(o.tipo==='meteoro'&&(o.queda||!/eteor|ueime|edras|raça|vila|Junte/.test(document.getElementById('obj').textContent)))continue;const d=o.p.distanceTo(H.p);if(d<l){l=d;e=o}}
  if(e){H.vida=Math.max(H.vida,60);if(l>14){const dx=e.p.x-H.p.x,dz=e.p.z-H.p.z,d=Math.hypot(dx,dz)||1,m=Math.min(d,10);H.p.x+=dx/d*m;H.p.z+=dz/d*m;H.p.y+=(e.p.y-1-H.p.y)*.6;H.v.set(0,0,0);if(H.est!=='luta')H.est='ar';go(2);continue}A.CAM.yaw=Math.atan2(e.p.x-H.p.x,e.p.z-H.p.z)+Math.PI;A.CAM.pit=.05;E.golpe=1;go(3);E.golpe=0;go(11);continue}
  if(!al){go(10);continue}const dx=al.x-H.p.x,dz=al.z-H.p.z,d=Math.hypot(dx,dz);A.CAM.yaw=Math.atan2(dx,dz)+Math.PI;
  const alt=al.y<-1&&!lu?al.y:al.y<3&&!lu?.2:al.y,v=Math.min(d,lu?5:22);if(d>1.4){H.p.x+=dx/d*v*.6;H.p.z+=dz/d*v*.6;if(!lu)H.p.y=d>12?Math.max(alt,al.y>3?al.y+1:12):alt+.2;else if(H.nado)H.p.y=al.y+.5;H.v.set(0,0,0);H.est=d>12&&!lu?'ar':H.nado?'voo':'chao'}else{H.p.y=alt+(lu?.1:0);if(!H.nado)H.est='chao'}
  if(/abafe/.test(document.getElementById('obj').textContent)&&d<8){E.ener=1;go(2);E.ener=0;go(12);continue}go(6)}});await J(()=>new Promise(r=>setTimeout(r,0)))}
log('fim',((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(await st()));
