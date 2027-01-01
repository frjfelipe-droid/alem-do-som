// câmera firme: mede a tremida (mudança brusca de direção entre quadros, em milésimos de radiano) andando, correndo, voando e lutando. Roda por livre.cjs; bom quando a mediana fica abaixo de 1,5
const mede=(nome,n,cmd)=>J(async([nome,n,cmd])=>{const A=__A,T=A.T,f=new Function('A','i',cmd),D=[];let a=null,b=null,pior=0;for(let i=0;i<n;i++){f(A,i);passa(1,null,1/60);A.cam.updateMatrixWorld();const d=new T.Vector3(0,0,-1).applyQuaternion(A.cam.quaternion);if(a){const v=d.clone().sub(a);if(b){const e=v.clone().sub(b).length()*1000;if(e>40&&window.ONDE)ONDE.push(i+':'+e.toFixed(0)+' '+A.H.est+' rm'+(A.RM_?.on||0)+' para'+(A.TEMPO?.para||0).toFixed(2));if(!(v.length()>.25))D.push(e);else b=null};b=b===null&&v.length()>.25?null:v}a=d}D.sort((x,y)=>x-y);return nome+': mediana '+D[D.length>>1].toFixed(2)+'  9 em 10 abaixo de '+D[Math.floor(D.length*.9)].toFixed(2)+'  pior '+D.at(-1).toFixed(2)+'  velocidade '+Math.round(A.H.v.length()*3.6)+' km/h'},[nome,n,cmd]);
await J(()=>{document.getElementById('pnoi').click();window.ROBO=1;__A.H.semDano=1});await passa(30);
log(await mede('parado',60,''));
log(await mede('andando',90,'A.E.y=.5'));
log(await mede('correndo',90,'A.E.y=1'));
await J(()=>{const A=__A;zera();A.H.p.set(0,70,-150);A.H.est='voo';A.CAM.yaw=Math.PI});await J(()=>{for(let i=0;i<60;i++){__A.E.voa=1;passa(1,null,1/60)}});
log(await mede('voando',90,'A.E.voa=1'));
log(await mede('curva',90,'A.E.voa=1;A.E.x=Math.sin(i*.05)*.6'));
await J(()=>zera());await J(async()=>{const A=__A,H=A.H;H.p.set(0,.2,0);H.v.set(0,0,0);H.est='chao';A.HIST.on=1;for(let i=0;i<3;i++)await A.ninja(Math.sin(i*2.1)*4,.2,Math.cos(i*2.1)*4,{k:i});for(let i=0;i<60&&!H.duelo;i++)passa(3,null,1/30)}).catch(e=>log(e.message));
await J(()=>{window.ONDE=[]});log(await mede('luta',240,'A.H.vida=100;A.E.golpe=i%14<5?1:0'));
log(await J(()=>ONDE.join(' | ')));
