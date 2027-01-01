// duelo no telhado: joga os inimigos na rua de propósito e confere se voltam para cima (antes o jogo parava ali).  Por livre.cjs com LS='{"fantasma-historia2":"15"}'
await J(()=>{window.ROBO=1;window.TOCA=1;window.PULO=8;document.getElementById('con').click()});
for(let i=0;i<400&&!await J(()=>__A.VESPAS.some(e=>e.tipo==='ninja'&&e.nome==='Nanquim'&&!e.calma&&!e.morto&&e.p.y>6));i++)await J(async()=>{const A=__A,H=A.H,t=A.HIST.alvo?.();for(let k=0;k<10;k++)passa(3,()=>{if(A.HIST.filme)A.HIST.toca=1},1/30);const e=A.VESPAS.find(e=>e.nome==='Nanquim'&&!e.morto);if(e&&e.p.y>6&&!window.T0)window.T0=[e.p.x,e.p.y-.9,e.p.z+1.5];if(window.T0&&e?.calma){H.p.set(...T0);H.v.set(0,0,0)}await new Promise(r=>setTimeout(r,0))});
const r=await J(async()=>{const A=__A,H=A.H,L=A.VESPAS.filter(e=>e.nome==='Nanquim'&&!e.morto);if(!L.length)return'sem inimigos';const e=L[0],y0=e.p.y,out=[];
 for(let i=0;i<40&&e.p.y>6;i++){const w=i*.4;e.p.set(H.p.x+Math.sin(w)*(16+i),1.1,H.p.z+Math.cos(w)*(16+i));e.v.set(0,0,0);e.modo=0;passa(1,()=>{H.vida=100},1/30)}out.push('caiu '+e.p.y.toFixed(1));
 let t=0;while(t<12&&e.p.y<y0-4){H.est='luta';H.t=0;H.ga=null;passa(1,()=>{H.vida=100;H.p.y=y0;H.v.set(0,0,0)},1/30);t+=1/30}return`telhado ${y0.toFixed(0)} ${out} voltou ${e.p.y.toFixed(1)} em ${t.toFixed(1)}s`});
log(r);if(!/voltou (\d+)/.test(r)||+r.match(/voltou (\d+)/)[1]<8)throw Error('não voltou ao telhado')
