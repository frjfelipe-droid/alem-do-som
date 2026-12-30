// passagem entre partes: fotografa as cenas no tempo certo e joga o resto sem fotografar, para ver se uma parte liga na outra
// LS com a fase salva  MI=missão em que começa  PASSO=segundos entre fotos  N=fotos  SEMX=1 sem missões  SEMD=1 sem dias
// TOCA=1 adianta as falas  SO="texto|texto" só fotografa a partir de uma cena com esse texto
const PA=+process.env.PASSO||.8,N=+process.env.N||24;let SO=process.env.SO?new RegExp(process.env.SO):0;
await J(([m,x,d,t])=>{window.ROBO=1;window.TOCA=t;if(x)window.SEMEXTRA=1;if(d)window.SEMDIA=1;if(m!=='')window.PULO=+m;document.getElementById('con').click()},[process.env.MI??'',!!process.env.SEMX,!!process.env.SEMD,!!process.env.TOCA]);
await g.waitForFunction(()=>__A.HIST.filme,null,{timeout:120000});let n=0,u='';const t0=Date.now(),LIM=(+process.env.LIM||130)*1000;
while(n<N&&Date.now()-t0<LIM){const s=await J(async pa=>{const A=__A,H=A.H,E=A.E,X=A.HIST,cena=X.filme,q=()=>new Promise(r=>setTimeout(r,0));zera();
 if(cena){for(let k=0;k<pa*30&&X.filme;k++){passa(1);if(TOCA&&k%15===14)X.toca();if(X.escolhe)X.escolhe(0);if(k%6===5)await q()}}
 else for(let v=0;v<12&&!X.filme;v++){zera();const obj=document.getElementById('obj').textContent;if(X.ouve){A.CAM.yaw=Math.atan2(X.ouve.x-H.p.x,X.ouve.z-H.p.z)+Math.PI;passa(14);continue}if(X.acao){X.acao.f();passa(3);continue}
  let e=null,l=1e9;for(const o of A.VESPAS){if(o.morto||o.semAlvo||o.calma||o.tipo==='meteoro'&&!/eteor|ueime|edras|Junte/.test(obj))continue;const d=o.p.distanceTo(H.p);if(d<l){l=d;e=o}}
  if(e){H.vida=100;e.hp=Math.min(e.hp,.5);if(l>10){H.p.lerp(e.p,Math.min(1,(l-6)/l));H.v.set(0,0,0);if(H.est!=='luta')H.est='ar';passa(2);continue}A.CAM.yaw=Math.atan2(e.p.x-H.p.x,e.p.z-H.p.z)+Math.PI;E.golpe=1;passa(3);E.golpe=0;passa(11);await q();continue}
  const al=X.alvo?.();if(al){const dx=al.x-H.p.x,dz=al.z-H.p.z,d=Math.hypot(dx,dz),m=Math.min(d,20);if(d>1){H.p.x+=dx/d*m;H.p.z+=dz/d*m}if(d>12)H.p.y=Math.max(al.y+1,14);else H.p.y=al.y;H.est=al.y>4||d>12?'voo':'chao';H.v.set(0,0,0)}passa(6);await q()}
 return{c:cena,f:X.fase,t:document.getElementById('leg').textContent,o:document.getElementById('obj').textContent,p:H.p.toArray().map(v=>+v.toFixed(1)).join(),e:H.est,h:H.chega?'CHEGA '+H.chega.t.toFixed(2):'',l:A.LUG.n+A.LUG.h}},PA);
 const li=[s.f.toFixed(1),s.c?'cena':'JOGO',s.c?s.t:s.o,s.p,s.e,s.l,s.h].join(' | ');if(s.c){if(SO&&!SO.test(s.t))continue;SO=0;log(n++,li);await foto('')}else if(s.o!==u){u=s.o;log('   ',li)}}
