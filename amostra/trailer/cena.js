// prepara uma cena de cenas.js: CENA=nome
const fs_=process.getBuiltinModule('fs'),nomeC=process.env.CENA;await J(()=>{window.ROBO=1;window.SEMDIA=1;window.SEMEXTRA=1;document.getElementById('pnoi').click()});await passa(20);
await J(()=>{__A.H.semMarca=1;__A.HIST.on=1;__A.DLC&&0});
await J(c=>new (Object.getPrototypeOf(async()=>{}).constructor)(c)(),fs_.readFileSync(process.env.CENAS||'trailer/cenas.js','utf8'));
log('cena',await J(async n=>{const s=await CENA(n);for(let v=0;v<(s.pre||45);v+=15){passa(15,()=>s.f(0),1/25);await new Promise(r=>setTimeout(r,0))}return s.d},nomeC));
