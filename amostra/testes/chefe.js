// luta de chefe: PER=14|15|24|33|42|43 MI=n (missão do chefe) por livre.cjs. Fotografa o recuo, o escudo e toda a finalização.  PASSO=quadros entre fotos do golpe final  ERRA=1 erra o botão  SOFIM=1 vai direto ao fim
const f=+process.env.PER||15,PA=+process.env.PASSO||5,N=+process.env.N||26;
await J(m=>{window.ROBO=1;window.SEMDIA=1;window.PULO=+m;document.getElementById('con').click()},process.env.MI);
await g.waitForFunction(v=>Math.abs(__A.HIST.fase-v)<.01,f-.3,{timeout:90000});if(process.env.ERRA)await J(()=>{window.ERRAQ=1});
const st=()=>J(()=>{const A=__A,H=A.H,e=A.VESPAS.find(e=>e.C_&&!e.morto),c=A.cam.position,g=A.chaoEm(c.x,c.z,c.y+.5).h;return{fi:A.HIST.filme,m:document.getElementById('obj').textContent,on:e?.C_.on,i:e?.C_.i,hp:e&&+(e.hp/e.C_.M).toFixed(2),im:e?.imune,F:A.FIN.on&&A.FIN.f+A.FIN.i,vi:Math.round(H.vida),e:H.est,p:H.p.toArray().map(v=>+v.toFixed(1)),cy:+(c.y-g).toFixed(2),v:A.VESPAS.length}});
let u='',viu=0,rec={},nf=0;const t0=Date.now();
while(Date.now()-t0<(+process.env.LIM||100)*1000){const s=await st(),k=[s.on,s.i,s.F?1:0,s.m.replace(/\d+/g,'')].join();if(k!==u){u=k;log(((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(s))}
 if(s.on===1&&!rec[s.i]&&!process.env.SOFIM){rec[s.i]=1;for(const n of[4,8,10,24,40]){await J(n=>{zera();passa(n)},n);await foto('recua'+s.i)}log(JSON.stringify(await st()));continue}
 if(s.on===2&&!viu){viu=1;await J(()=>{zera();passa(12)});await foto('fraco')}
 if(s.F&&nf<N){nf++;await J(n=>passa(n),PA);await foto('fim_'+s.F);if(s.cy<.1)log('CAMERA BAIXA',JSON.stringify(s));continue}
 if(viu&&!s.F&&s.on!==2&&!process.env.ERRA){for(let i=0;i<4;i++){await J(()=>passa(8));await foto('depois')}break}if(process.env.ERRA&&viu>40)break;if(viu)viu++;
 await J(d=>{const A=__A,H=A.H,E=A.E,X=A.HIST;zera();if(X.escolhe){X.escolhe(0);passa(3);return}if(X.filme){passa(6);X.toca();passa(4);return}if(X.acao){X.acao.f();passa(4);return}if(A.FIN.on){passa(4);return}
  let e=null,l=1e9;for(const o of A.VESPAS){if(o.morto||o.calma&&!o.C_||o.semAlvo||o.imune&&A.VESPAS.length>1&&!o.barra)continue;const d=o.p.distanceTo(H.p)+(o.imune?30:0);if(d<l){l=d;e=o}}
  if(d)for(const o of A.VESPAS){if(o.C_&&!o.calma){o.C_.L=[];if(!o.C_.on&&o.hp>o.C_.M*.13)o.hp=o.C_.M*.13}}
  if(e&&!e.calma){H.vida=Math.max(H.vida,60);const dx=e.p.x-H.p.x,dz=e.p.z-H.p.z,q=Math.hypot(dx,dz)||1;if(l>16&&q>12){H.p.x+=dx/q*8;H.p.z+=dz/q*8;H.p.y+=(e.p.y-1-H.p.y)*.6;H.v.set(0,0,0);if(H.est!=='luta')H.est='ar'}A.CAM.yaw=Math.atan2(dx,dz)+Math.PI;E.golpe=1;passa(3);E.golpe=0;passa(9);return}
  const al=X.alvo?.();if(!al){passa(10);return}const dx=al.x-H.p.x,dz=al.z-H.p.z,q=Math.hypot(dx,dz);if(q>1.4){const v=Math.min(q,A.LUG.n===7?5:20)*.6;H.p.x+=dx/q*v;H.p.z+=dz/q*v;H.p.y=q>12&&A.LUG.n!==7?Math.max(al.y+2,12):al.y+.3;H.v.set(0,0,0);H.est=H.nado?'voo':q>12?'ar':'chao'}else H.p.y=al.y;passa(6)},+process.env.SOFIM||0)}
log('fim',JSON.stringify(await st()));
