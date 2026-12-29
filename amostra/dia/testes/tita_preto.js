await J(()=>{zera();poe(206,40,177,2,.1);__A.veste(4,1);__A.H.est='voo';passa(20);__A.TI.guerra=60});
const conta=()=>J(()=>{const A=__A,t=A.rt(),w=t.width,h=t.height,b=new Uint16Array(w*h*4);A.re.readRenderTargetPixels(t,0,0,w,h,b);let n=0;for(let i=0;i<b.length;i++)if((b[i]&0x7c00)===0x7c00)n++;return n});let r=0;
for(let i=0;i<14;i++){await J(i=>{const E=__A.E;E.mis=i%3===0?1:0;E.bom=i%4===1?1:0;E.esq=i%5===2?1:0;passa(1);E.mis=E.bom=E.esq=0;passa(8);__A.CAM.yaw+=.45;__A.quadro(1/30)},i);const n=await conta();if(n){r++;log(i,n)}}
log('Titã, vistas com conta inválida',r,JSON.stringify(await J(()=>[__A.TI.nM,__A.TI.nB,__A.TI.nE])),'desenhos',await J(()=>JSON.stringify(__A.re.info.render)));await foto('ti');
