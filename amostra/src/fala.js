// fala.js: a boca forma as letras do que está escrito na legenda.
// cada letra vira um formato: abertura (queixo), bico (o, u), larga (e, i) e lábios juntos (m, b, p, f, v)
const F={a:[.44,0,.12,0],e:[.27,0,.50,0],i:[.13,0,.75,0],o:[.31,.62,0,0],u:[.13,.95,0,0],m:[0,0,0,1],b:[0,0,0,1],p:[0,0,0,1],f:[.05,0,.1,.5],v:[.05,0,.1,.5],l:[.16,0,.2,0],n:[.09,0,.2,0],r:[.14,.1,.1,0],s:[.06,0,.42,0],z:[.06,0,.42,0],x:[.08,.4,0,0],j:[.09,.45,0,0],g:[.13,0,.1,0],c:[.10,0,.2,0],q:[.10,.3,0,0],d:[.10,0,.2,0],t:[.08,0,.25,0]},NADA=[0,0,0,0];
const SOLTA='olha eu acho que a gente podia ir la mais tarde, que tal? pois e, eu tambem pensei nisso, vamos ver. ';
// monta a fala: lista de [fim, formato]. vogal dura mais que consoante, pontuação é pausa
export function monta(tx){const L=[];let t=.10,u=null;L.push([t,NADA]);for(const k of tx.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')){let f,d;if(F[k]){f=F[k];d='aeiou'.includes(k)?.098:.052;if(f===u)d*=.5}else if(',;:'.includes(k)){f=NADA;d=.20}else if('.!?…'.includes(k)){f=NADA;d=u===NADA?.12:.30}else if(k===' '){f=null;d=.022}else continue;t+=d;L.push([t,f||u||NADA]);if(f)u=f}L.push([t+.1,NADA]);return L}
let solta_=null;
// põe em R o formato da boca no instante o.ft da fala o.tx; sem texto (gente ao fundo), conversa solta
export function fala_na(o,R){let L=o.tx,t=o.ft;if(!L){L=solta_||(solta_=monta(SOLTA));t%=L[L.length-1][0]}
 let i=o.fi||0;if(i>=L.length||i&&L[i-1][0]>t)i=0;while(i<L.length&&L[i][0]<t)i++;o.fi=i;const f=i<L.length?L[i][1]:NADA,q=1-.55*Math.min(1,R.sorri||0),n=1+.18*Math.sin(t*2.3);
 R.boca=f[0]*n;R.bico=f[1]*q;R.largo=f[2];R.labio=f[3];R.sobe=Math.min(1,(R.sobe||0)+.14*Math.max(0,Math.sin(t*1.7)*Math.sin(t*.9+1)));return R}
