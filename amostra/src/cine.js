// clima de cinema no jogo (pedido do dono, com quatro imagens): cor pesada, fumaça com volume e brilho, conforme o lugar, a luta e o fogo por perto.
// uCi é a força da cor, uFm a fumaça, uFa a cor dela na sombra, uFp/uFq onde o fogo a acende. CIN.fixo=1: quem manda é a cena (trailer).
import {U} from './base.js';
export const CIN={fixo:0,k:1,t:null};
//        cor  fumaça  cor da fumaça
const L_={cidade:[.86,.30,.044,.058,.074],universidade:[.62,.10,.10,.095,.085],uninoite:[.80,.20,.060,.078,.100],
 manha:[.60,.12,.13,.125,.115],chuva:[.95,.38,.072,.086,.095],sol:[.62,.08,.12,.11,.09],lua:[.84,.22,.040,.054,.072],
 dia:[.55,.04,.1,.1,.1],neve:[.56,.16,.15,.16,.18],poente:[.48,.10,.12,.085,.06],brasa:[.92,.60,.030,.032,.034],aurora:[.78,.18,.09,.08,.075],guerra:[1,.80,.020,.030,.038],
 deserto:[.62,.12,.16,.12,.08],espaco:[.30,0,0,0,0],fundo:[.35,0,0,0,0]};
const qual=(n,h,dia)=>n===2?'espaco':n===7?'fundo':n===5?'deserto':n===1?(h==='noite'?'uninoite':'universidade'):n===3?(L_[h]?h:'manha'):dia?(L_[h]?h:'dia'):'cidade';
const at={ci:0,fm:0,r:.03,g:.04,b:.05,f:0};
// s: {n,h,dia,dentro,menu,inimigos,fogos,cam,leve,cel,chefe}
export function passoCine(dt,s){
 if(CIN.fixo)return;
 const q=qual(s.n,s.h,s.dia);let[ci,fm,r,g,b]=L_[q];
 if(s.dentro){ci*=.8;fm*=.12}
 // com inimigo perto o ar pesa
 const lu=Math.min(1,s.inimigos/3);if(q!=='espaco'&&q!=='fundo'){ci=Math.min(1,ci+.16*lu);if(!s.dentro)fm+=.16*lu}
 // fogo por perto acende a fumaça
 let p=null,m=70;if(s.fogos)for(const o of s.fogos){const d=o.distanceTo(s.cam);if(d<m){m=d;p=o}}
 if(p){fm+=.35*(1-m/70);if(at.f<.02)U.uFp.value.set(p.x,p.y+1.2,p.z,9);else{const k=1-Math.exp(-1.5*dt),v=U.uFp.value;v.x+=(p.x-v.x)*k;v.y+=(p.y+1.2-v.y)*k;v.z+=(p.z-v.z)*k}}
 if(s.menu){ci=.0;fm=0}
 if(s.leve)fm=0;// aparelho fraco: fica a cor, sai a fumaça
 const k=q!==CIN.t?1:1-Math.exp(-1.1*dt);CIN.t=q;
 at.ci+=(ci*CIN.k-at.ci)*k;at.fm+=(fm*CIN.k-at.fm)*(s.leve?1:k);at.r+=(r-at.r)*k;at.g+=(g-at.g)*k;at.b+=(b-at.b)*k;at.f+=((p?1:0)-at.f)*(1-Math.exp(-1.5*dt));
 U.uCi.value=at.ci;U.uFm.value=at.fm<.003?0:at.fm;U.uFn.value=s.cel?7:14;U.uFa.value.setRGB(at.r,at.g,at.b);U.uFq.value.setRGB(at.r+.45*at.f,at.g+.115*at.f,at.b+.02*at.f);if(at.f<.02&&!p)U.uFp.value.set(s.cam.x,Math.min(s.chao??s.cam.y-1.6,s.cam.y),s.cam.z,.01);
}
