// confere a qualidade automática com aparelhos imaginários: node testes/ritmo.mjs
import {ritmo} from '../src/ritmo.js';
const roda=(nome,custo,seg,quer)=>{let e=1,n=0,r=ritmo((a,b)=>{e=a;n=b}),t=0,menor=1,trocas=0,ul=1;while(t<seg*1000){const d=Math.max(custo(e,n,t/1000),16.7)*(1+(Math.random()-.5)*.1);t+=d;r.quadro(Math.random()<.004?300:d);if(e!==ul){trocas++;ul=e}menor=Math.min(menor,e)}console.log(quer(e,trocas,menor)?'OK  ':'RUIM',nome,'ficou em',e,n,'menor',menor,'trocas',trocas)};
const px=(ms,fixo=4)=>(e,n)=>fixo+ms*e*e*(n?.8:1);
roda('folgado',px(8),120,(e,t)=>e===1&&!t);
roda('preso em 30 quadros',()=>33.3,300,e=>e===1);
roda('placa lenta (30 ms)',px(26),300,e=>e<1&&e>=.74);
roda('muito lento (60 ms)',px(56),300,e=>e===.62);
roda('esquentou e esfriou',(e,n,t)=>t>40&&t<120?4+26*e*e:4+9*e*e,400,e=>e===1);
roda('processador lento',()=>27,300,e=>e===1);
