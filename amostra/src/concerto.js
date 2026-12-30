// a última apresentação da Orquestra da Cidade: a lembrança que explica o Regente e o quinto músico
import {T} from './base.js';
import {H} from './heroi.js';
import {OC} from './oculto.js';
import {AT,ator,poe,filme,plano,perto,cabeca,espera,fala,cadaQuadro,corta,poeH,he} from './historia.js';
import {apaga} from './evento.js';
import {maosEm} from './molejo.js';
import {som} from './som.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),leg=t=>document.getElementById('leg').textContent=t,mix=(a,b,k)=>a+(b-a)*k,cl=v=>Math.max(0,Math.min(1,v));
// quem toca o quê: nome, modelo, lugar, para onde olha, mãos [ombro, osso, ponto, cotovelo, dedos, palma]
const L=[['mus1','musica',-3.5,-2.2,.75,'harpa'],['mus2','musico',3.6,-2.4,-.75,'baixo'],['mus3','est3',1.7,-4.0,-.35,'bombo'],['mus4','est1',-1.6,-3.7,.35,'flauta'],['mus5','est2',2.2,-.9,-1.0,'violino']];
const MAO={harpa:t=>[[6,2,[-.02,.10+.10*Math.sin(t*2.1),.36],[1,-.6,-.2],[-.2,.2,1],[-1,0,0]],[10,2,[.06,.16+.09*Math.sin(t*2.6+1),.33],[1,-.6,-.2],[-.2,.2,1],[-1,0,0]]],
 baixo:t=>[[6,2,[.02,.30,.27],[1,-.3,-.1],[-.6,.5,.4],[-.3,0,-1]],[10,2,[.08+.10*Math.sin(t*2),-.16,.30],[1,-.4,-.2],[-.5,-.4,.8],[-.2,-.5,-1]]],
 bombo:t=>[[6,2,[.08,-.06,.30],[1,-.6,-.3],[-.3,-.1,1],[0,-1,0]],[10,2,[.12,.06+.16*Math.max(0,Math.sin(t*2)),.32],[1,-.6,-.3],[-.3,-.2,1],[0,-1,0]]],
 flauta:t=>[[6,4,[-.10,-.02,.13],[1,-.8,.1],[-.9,.3,-.2],[0,0,-1]],[10,4,[.20,-.03,.10],[1,-.8,.1],[-.6,.4,.5],[0,0,-1]]],
 violino:t=>[[6,2,[.36,.24,.46],[.6,-1,.0],[-.75,.35,-.55],[-.4,.8,-.5]],[10,4,[-.02+.09*Math.sin(t*2.8),-.10,.24],[1,-.5,-.1],[-.7,-.2,.7],[0,-1,-.1]]]};
// violino: corpo de duas curvas, braço, cordas e voluta; y aponta para a voluta
let VI=null;const violino=()=>{if(VI)return VI;VI=new T.Group();const ma=new T.MeshPhysicalMaterial({color:0xa8501c,roughness:.34,clearcoat:.8,clearcoatRoughness:.2}),eb=new T.MeshStandardMaterial({color:0x0c0a09,roughness:.4}),S=new T.Shape(),pt=[[0,0],[.080,.004],[.104,.050],[.096,.105],[.064,.142],[.060,.190],[.082,.225],[.084,.285],[.056,.335],[0,.352]];S.moveTo(0,0);S.splineThru(pt.slice(1).map(p=>new T.Vector2(...p)));S.splineThru(pt.slice(0,-1).reverse().map(p=>new T.Vector2(-p[0],p[1])));
 const add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;VI.add(o);return o};add(new T.ExtrudeGeometry(S,{depth:.034,bevelEnabled:true,bevelSize:.005,bevelThickness:.007,bevelSegments:3,curveSegments:20}),ma,0,0,-.017);add(new T.CapsuleGeometry(.013,.20,4,10),ma,0,.44,.012);add(new T.CapsuleGeometry(.011,.25,4,10).scale(1,1,.45),eb,0,.39,.030);add(new T.TorusGeometry(.015,.008,8,16).rotateY(Math.PI/2),ma,0,.575,.008);add(new T.CapsuleGeometry(.015,.07,4,8).scale(1,1,.4),eb,0,.06,.032);add(new T.BoxGeometry(.045,.004,.026),ma,0,.155,.040);for(const d of[-.009,-.003,.003,.009])add(new T.CylinderGeometry(.0007,.0007,.43,4),new T.MeshStandardMaterial({color:0xd8d2c0,roughness:.3,metalness:.7}),d,.33,.044);return VI};
const pegaV=(o,mao)=>{const v=violino();v.visible=true;o.B[mao?8:2].add(v);if(mao){const d=new T.Vector3().subVectors(o.J[8],o.J[7]).normalize();v.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d);v.position.copy(d).multiplyScalar(.52)}else{const y=new T.Vector3(.62,-.06,.78).normalize(),z=new T.Vector3(-.12,1,.15);z.addScaledVector(y,-z.dot(y)).normalize();const x=new T.Vector3().crossVectors(y,z);v.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));v.position.set(.055,.255,.095)}};
// roupa de concerto: a mesma roupa, tingida de preto, só nestas cópias
const escuro=o=>{const F=new Map();o.raiz.traverse(m=>{if(!m.isMesh||!/roupa|calca|camisa|vest/i.test(m.name||'')||m.tinta)return;const M=m.material;let N=F.get(M);if(!N){N=M.clone();N.onBeforeCompile=M.onBeforeCompile;N.customProgramCacheKey=M.customProgramCacheKey;N.color.setRGB(.10,.10,.12);F.set(M,N)}m.material=N;m.tinta=1})};
// músicos: carregados antes, com o jogo andando (chamado na missão anterior), para a cena não esperar por eles
let PR=null;const guarda_=o=>{if(!o.raiz.visible||o.preso)return;o.raiz.visible=false};
export const preparaConcerto=()=>PR||(PR=(async()=>{for(const[n,m]of[...L,['mus0','maestro']]){const o=await ator(n,m);guarda_(o);if(m.startsWith('est'))escuro(o)}})().catch(e=>{PR=null;throw e}));
export async function concerto(){await preparaConcerto();filme();const M=AT.mus0;for(const n in AT)if(AT[n]!==he)AT[n].raiz.visible=false;const P=OC.vai('palco');apaga(0);apaga(1);he.raiz.visible=false;poeH(0,-1.2,30,Math.PI,'livre');H.livre=()=>H.v.set(0,0,0);
 let t=0,toca=1,re=1,pal=0,palA=0,pu=0,nota=0,pa_=0;poe(M,0,.5,Math.PI,.22);M.mov=(o,dt)=>{const k=re,s=Math.sin(t*2);if(k>.01)maosEm(o,[[6,2,[.20+.10*s,.20+.13*Math.cos(t*4),.34],[1,-.5,-.2],[-.2,.5,1],[0,-1,.2]],[10,2,[.20+.10*s,.24+.15*Math.cos(t*4),.36],[1,-.5,-.2],[-.2,.6,1],[0,-1,.2]]],k);if((pu+=(cl(M.punho||0)-pu)*(1-Math.exp(-3*dt)))>.01)maosEm(o,[[10,2,[.12,.30,.36],[1,-.6,-.1],[-.1,1,.2],[0,.1,1]]],pu)};
 for(const[n,,x,z,r,i]of L){const o=AT[n];poe(o,x,z,r,0);o.mov=o=>maosEm(o,MAO[i](t+x),toca);o.olho=()=>cabeca(M)}
 pegaV(AT.mus5,0);P.palma.value=0;P.luz(1);corta();
 // as notas param quando ele manda parar; as palmas somem para ele antes de todo mundo parar
 cadaQuadro(dt=>{t+=dt;pal+=cl((palA>pal?1:.45)*dt*2.2)*(palA-pal);if(toca>.5&&(nota-=dt)<0){nota=.5;const q=[196,247,294,370,294,247][Math.floor(t*2)%6];som.canta(q,.055);if(Math.floor(t*2)%6===0)som.canta(98,.07)}if(pal>.02&&(pa_-=dt)<0){pa_=.06;som.palma(pal)}P.palma.value=mix(P.palma.value,P.pe?1:0,1-Math.exp(-2*dt))});
 leg('Vinte anos antes, a última noite da Orquestra da Cidade');plano(V(2.6,.75,15.5),V(1.4,.95,13.2),V(0,1.5,-2),null,8,40);await espera(4.6);leg('');
 toca=0;re=0;pegaV(AT.mus5,1);P.pe=1;palA=1;plano(V(1.3,1.75,-3.9),V(.6,1.8,-3.0),V(0,1.55,1.5),null,9,44);M.R0={sorri:.3};await espera(2.0);await fala(null,'O maestro','A casa inteira ficou de pé.');
 perto(M,1.0,.3,30,9);M.R0={medo:.35,sobe:.3};palA=0;await fala(null,'O maestro','Eu via as mãos batendo. E já não ouvia nada.');som.coracao(.8);await espera(1.2);
 P.pe=0;M.rumo=Math.PI;M.punho=1;M.R0={brava:.45};plano(V(-2.6,1.35,-2.2),V(-1.9,1.45,-1.4),()=>cabeca(M),null,8,40);await fala(null,'O maestro','Então eu regi a única coisa que sobrou. A pausa.');som.apaga();P.luz(.42);
 const v=AT.mus5;v.R0={triste:.5,medo:.4};perto(v,1.15,-.35,32,8);await espera(.7);await fala(v,'O violinista','Maestro... isso não é música.');v.mov=null;v.olho=null;v.anda_=[8.6,-1.6,1.5];plano(V(6.4,1.15,1.7),V(6.9,1.25,1.5),()=>V(v.raiz.position.x*.8,1.05,v.raiz.position.z),null,8,46);await fala(null,'O maestro','O violino foi embora naquela noite. Os outros quatro obedeceram.');await espera(1.4);
 cadaQuadro(null);VI.visible=false;VI.removeFromParent();for(const n of['mus0',...L.map(l=>l[0])]){const o=AT[n];o.mov=o.olho=o.anda_=null;o.punho=0;o.raiz.visible=false}he.raiz.visible=true;H.livre=H.pose=null}
