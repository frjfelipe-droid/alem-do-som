// qualidade automática: baixa um degrau quando o jogo fica lento, confere se adiantou e sobe de novo quando sobra folga.
// se baixar não adiantou (iPhone em economia de bateria trava em 30 quadros), a imagem volta ao que era
export const PASSOS=[[1,0],[.86,0],[.74,0],[.74,2],[.62,2]];// [pontos na tela, corte de reflexo]
const JAN=45;
export function ritmo(muda){let i=0,L=[],lento=0,bom=0,alvo=21,volta=-1,antes=0,pula=2,espera=7;
 const vai=k=>{i=k;pula=1;lento=bom=0;muda(...PASSOS[i])};
 return{get i(){return i},zera(){L=[];volta=-1;alvo=21;espera=7;if(i)vai(0)},
  quadro(d){if(d>150)return;L.push(d);if(L.length<JAN)return;const m=L.sort((a,b)=>a-b)[JAN>>1];L=[];if(pula){pula--;return}// logo depois de mudar, o primeiro trecho não conta
   if(volta>=0){if(m<antes*.92){volta=-1;return}if(i-volta<2&&i<PASSOS.length-1){vai(i+1);return}alvo=Math.max(21,antes*1.15);const v=volta;volta=-1;vai(v);return}
   if(m>alvo){bom=0;if(++lento<2)return;if(i<PASSOS.length-1){antes=m;volta=i;vai(i+1)}else lento=0}
   else{lento=0;if(alvo>21&&m<18)alvo=21;if(m<18&&i){if(++bom>=espera){espera=Math.min(80,espera*2.2);vai(i-1)}}else bom=0}}}}
