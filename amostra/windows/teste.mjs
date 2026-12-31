// no Windows, com o jogo já aberto por "NEBULON.exe --depura": espera o menu, começa o jogo e fotografa (jpg em base64 no registro). Com "volta", só confere se o progresso continua guardado
const D='http://127.0.0.1:9333',dorme=s=>new Promise(r=>setTimeout(r,s*1e3));let p;
for(let i=0;i<60&&!p;i++){try{p=(await(await fetch(D+'/json')).json()).find(x=>x.type==='page'&&/localhost:48713/.test(x.url))}catch{}if(!p)await dorme(1)}
if(!p){console.log('a janela não abriu');process.exit(1)}console.log('janela:',p.url,'|',(await(await fetch(D+'/json/version')).json()).Browser);
const w=new WebSocket(p.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let n=0;const E={},erros=[];
w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)E[d.id]?.(d.result||d);else if(d.method==='Runtime.exceptionThrown')erros.push(JSON.stringify(d.params.exceptionDetails).slice(0,400))};
const c=(method,params={})=>Promise.race([new Promise(r=>{E[++n]=r;w.send(JSON.stringify({id:n,method,params}))}),dorme(90).then(()=>({lento:1}))]);
const js=async e=>(await c('Runtime.evaluate',{expression:e,returnByValue:true}))?.result?.value;
const foto=async k=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:55});if(!r.data)return console.log('sem foto',k);console.log('FOTO '+k+' '+r.data)};
await c('Runtime.enable');await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:640,height:360,deviceScaleFactor:1,mobile:false});
console.log('placa:',await js(`(()=>{const g=document.createElement('canvas').getContext('webgl2');const x=g&&g.getExtension('WEBGL_debug_renderer_info');return g?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'sem webgl2'})()`));
if(process.argv[2]==='volta'){await dorme(6);const v=await js('JSON.stringify(Object.keys(localStorage))');console.log('guardado depois de reabrir:',v);const leve=/nebulon-leve/.test(v||'');console.log('achou que tinha caído:',leve);process.exit(/fantasma-historia2/.test(v||'')&&!leve?0:1)}
const T='document.body.innerText.replace(/\\s+/g," ").slice(0,200)';let ok=0,t0=Date.now();
for(let i=0;i<150;i++){const v=await js(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Novo jogo|^\\s*Jogar/.test(b.innerText)&&b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));return !!b&&!document.body.classList.contains('intro')})()`);if(v){ok=1;break}if(i%8===0)console.log(Math.round((Date.now()-t0)/1e3)+'s',await js(T),'| classe:',await js('document.body.className'));await dorme(5)}
console.log(ok?'MENU OK':'MENU NAO APARECEU',Math.round((Date.now()-t0)/1e3)+'s',await js(T));await foto('menu');
if(ok){await js(`[...document.querySelectorAll('button')].find(b=>/Novo jogo|^\\s*Jogar/.test(b.innerText)&&b.checkVisibility()).click()`);await dorme(45);console.log('depois de jogar:',await js(T),'| guardado:',await js('JSON.stringify(Object.keys(localStorage))'));await foto('jogo')}
console.log('erros',erros.length,erros.join('\n'));process.exit(ok&&!erros.length?0:1);
