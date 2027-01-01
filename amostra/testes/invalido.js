// procura qual peça desenha conta inválida (imita o iPhone): NAN=1 por livre.cjs com LS de fase 15 e EXTRA="&rap"; lista as culpadas em "ruins"
await J(()=>document.getElementById('pnoi').click());await passa(5);
console.log(JSON.stringify(await J(async()=>{const A=__A,{T,re,cena,cam,H,U}=A;await A.fim();A.lugar(4,'dia');H.p.set(84,.16,99);H.est='chao';for(let i=0;i<4;i++)A.quadro(.03);
 const env=cena.environment;const rt=new T.WebGLRenderTarget(160,90,{type:T.HalfFloatType}),B=new Uint16Array(160*90*4);
 const conta=()=>{re.setRenderTarget(rt);re.clear();re.render(cena,cam);re.readRenderTargetPixels(rt,0,0,160,90,B);re.setRenderTarget(null);let n=0;for(let i=0;i<B.length;i++)if((B[i]&0x7c00)===0x7c00)n++;return n};
 const out={};cam.position.set(3*84,3,4*66);U.uRefK.value=0;cam.updateMatrixWorld();
 const lados=[[1,0,0],[-1,0,0],[0,1,.01],[0,-1,.01],[0,0,1],[0,0,-1]];const todos=()=>lados.map(l=>{cam.lookAt(252+l[0],3+l[1],264+l[2]);cam.updateMatrixWorld();return conta()});
 out.comEnv=todos();cena.environment=null;out.semEnv=todos();
 const M=[];cena.traverse(o=>{if(o.isMesh||o.isPoints||o.isSprite||o.isLine)M.push([o,o.layers.mask])});for(const[o]of M)o.layers.set(7);const r=[];
 for(const[o,m]of M){let v=o,ok=1;while(v){if(!v.visible)ok=0;v=v.parent}if(!ok)continue;o.layers.set(0);const t=todos();o.layers.set(7);const s=t.reduce((a,b)=>a+b);if(s)r.push([o.name,o.type,o.material?.type,(o.material?.fragmentShader||"").slice(-900),t.join()])}
 for(const[o,m]of M)o.layers.mask=m;out.ruins=r.slice(0,30);return out})));
