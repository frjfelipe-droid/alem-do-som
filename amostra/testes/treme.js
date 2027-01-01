// mede o tremor dos ossos e da câmera numa cena do trailer, sem desenhar. Por livre.cjs, com CENA= DUR= ANTES=trailer/cena.js (como em c.sh)
const fs_=process.getBuiltinModule('fs');
await new (Object.getPrototypeOf(async()=>{}).constructor)('J','log','passa','process','g',fs_.readFileSync('trailer/cena.js','utf8'))(J,log,passa,process,g);
const N=Math.round((+process.env.DUR||4)*25);let D=[];
await J(()=>{__A.re.render=()=>{};window.Gt=[];const V=new __A.T.Vector3();window.pega_=()=>{const r={cam:[...__A.cam.position,...new __A.T.Vector3(0,0,-1).applyQuaternion(__A.cam.quaternion)]};const L=new Set([...(window.__L||[]),__A.he_&&__A.he_()].filter(Boolean));__A.cena.traverse(m=>{if(m.isSkinnedMesh&&m.visible&&m.skeleton)L.add(m)});let n=0;for(const m of L){const sk=m.isSkinnedMesh?m.skeleton:null;if(!sk)continue;if(window.VI_?.has(sk)){}const k='c'+(n++);const q=[];for(const b of[0,2,4,7,8,11,12,14,18]){const B=sk.bones[b];if(B){V.setFromMatrixPosition(B.matrixWorld);q.push(V.x,V.y,V.z)}}r[k]=q}Gt.push(r)}});
for(let i=0;i<N;i+=5)await J(([i,n,f])=>{for(let k=0;k<n;k++){new Function('i','A',f)(i+k,__A);__A.quadro(.04);pega_()}},[i,5,process.env.POR||'QQ(i)']);
const G=await J(()=>Gt);
const nome=['quadril','peito','cabeca','cotoA','maoA','cotoB','maoB','joelA','joelB'];
for(const k of Object.keys(G[0])){const P=G.map(r=>r[k]).filter(Boolean),m=P[0].length/3,o=[];for(let b=0;b<m;b++){let s=0,pk=0,pi=0,c=0;for(let i=3;i<P.length;i++){let a=0;for(let x=0;x<3;x++){const j=b*3+x,a1=P[i][j]-2*P[i-1][j]+P[i-2][j],a0=P[i-1][j]-2*P[i-2][j]+P[i-3][j];if(a1*a0<0)a=Math.max(a,Math.min(Math.abs(a1),Math.abs(a0)))}a*=1000;s+=a;c++;if(a>pk){pk=a;pi=i}}o.push((k==='cam'?['lugar','rumo'][b]:nome[b])+' '+(s/c).toFixed(2)+'/'+pk.toFixed(1)+'@'+pi)}log(k,o.join('  '))}
