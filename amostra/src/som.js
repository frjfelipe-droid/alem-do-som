// som do jogo: sons gravados (arte/sons.bin, uso livre), trilha em camadas que cresce com a tensão, eco por lugar
// e posição de cada som em volta da câmera. Enquanto o pacote não chega, os sons sintetizados fazem a vez.
import {Vector3} from 'three';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),suav=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},R=Math.random;
let c,fx,am,mu,mix_,lp,eco,ecoG,ru,ve,vf,ci,IDX=null,DADOS=null,tens=0,sig=0,D_=null,vivos=0,ecoK=-1,rio_=null,DEN=0,lug_='',pressa=0,fxs,uni=null,povoA=0,late0=0,silencio=0,arL=0,trecho=0,musica=1,vE,vM,parado_=0;const VO=[1,1];
const SB={},LA={},IMP=[],ULT={},v=new Vector3(),lado=new Vector3();
// ---- saída: volume, lado e eco do som que está para tocar
const saida=(g=1,ec=1)=>{const a=c.createGain();a.gain.value=g*(D_?D_.g:1);if(D_&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=D_.pan;a.connect(p);p.connect(fxs);a.connect(eco)}else{a.connect(fxs);if(ec)a.connect(eco)}return a};
function sopro(f,q,g,t,tipo='lowpass',f2){const s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain(),n=c.currentTime;s.buffer=ru;s.loop=true;b.type=tipo;b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+t);b.Q.value=q;a.gain.setValueAtTime(Math.max(.0007,g),n);a.gain.exponentialRampToValueAtTime(.0006,n+t);s.connect(b).connect(a).connect(saida());s.start(n,R());s.stop(n+t)}
function nota(f,g,t,tipo='sine',f2=f,at=0){const o=c.createOscillator(),a=c.createGain(),n=c.currentTime+at;o.type=tipo;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),n+t);a.gain.setValueAtTime(.0005,n);a.gain.exponentialRampToValueAtTime(Math.max(.0007,g),n+.02);a.gain.exponentialRampToValueAtTime(.0005,n+t);o.connect(a).connect(saida());o.start(n);o.stop(n+t+.05)}
// ---- sons gravados
async function carrega(){try{const r=await fetch('arte/sons.bin');if(!r.ok)return;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);IDX=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));DADOS=b;DADOS.i=4+n;for(const k in IDX)if(IDX[k].length<3)await abre(k)}catch(e){console.warn('som',e)}}
const abre=async k=>{const[o,n]=IDX[k];try{SB[k]=await c.decodeAudioData(DADOS.slice(DADOS.i+o,DADOS.i+o+n))}catch{SB[k]=null}};
// toca(nome): sorteia uma das versões gravadas, sem repetir a última; f muda o tom, at atrasa
function toca(k,g=1,f=1,at=0,fil=0){let n=0;while(SB[k+n])n++;if(!n)return 0;if(vivos>30||g<.004)return 1;let i=Math.floor(R()*n);if(n>1&&i===ULT[k])i=(i+1)%n;ULT[k]=i;const s=c.createBufferSource();s.buffer=SB[k+i];s.playbackRate.value=f*(.95+R()*.10);let a=s;if(fil){a=c.createBiquadFilter();a.type='lowpass';a.frequency.value=fil;s.connect(a)}a.connect(saida(g));vivos++;s.onended=()=>vivos--;s.start(c.currentTime+at);return 1}
// laço: som contínuo; só é aberto quando precisa e para de rodar quando fica mudo
function laco(id,g,o={}){let l=LA[id];const k=o.k||id;if(!IDX||!IDX[k])return 0;if(!l){if(g<.003)return 1;l=LA[id]={g:0};if(!SB[k])abre(k)}if(!SB[k])return 1;
 const n=c.currentTime;if(!l.s&&g>=.003){l.s=c.createBufferSource();l.s.buffer=SB[k];l.s.loop=true;const L=IDX[k][2];l.s.loopStart=.06;l.s.loopEnd=.06+L;l.a=c.createGain();l.a.gain.value=0;l.s.connect(l.a);let u=l.a;if(o.pan!=null&&c.createStereoPanner){l.p=c.createStereoPanner();l.a.connect(l.p);u=l.p}u.connect(o.bus||am);if(o.eco)u.connect(eco);l.s.start(n,.06+(o.junto?n%L:R()*L))}
 if(!l.s)return 1;if(Math.abs(g-l.g)>.002||g===0&&l.g){l.g=g;l.a.gain.setTargetAtTime(g,n,pressa>0?.07:o.t||.35)}if(o.f&&Math.abs(o.f-(l.f||1))>.004){l.f=o.f;l.s.playbackRate.setTargetAtTime(o.f,n,.10)}if(l.p&&o.pan!=null)l.p.pan.setTargetAtTime(o.pan,n,.06);
 if(g<.003){l.q=l.q||n;if(n-l.q>5){l.s.stop();l.s.disconnect();l.s=null;l.g=0}}else l.q=0;return 1}
// troca de lugar: o que ainda soava do lugar de antes some na hora, sem invadir a cena nova
const corta=()=>{const v=fxs,n=c.currentTime;v.gain.setTargetAtTime(0,n,.05);setTimeout(()=>v.disconnect(),400);fxs=c.createGain();fxs.connect(fx);pressa=.25};
// o espaço: um som grave e contínuo do universo, que respira devagar e cresce com o perigo; nada mais toca lá
function universo(k,n){if(!uni){if(!k)return;const g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=190;f.Q.value=.5;f.connect(g).connect(mix_);for(const[h,a,d,w]of[[36.7,.60,.043,.30],[55,.46,.031,.4],[55.35,.34,.057,.3],[73.4,.26,.071,.5],[110.2,.13,.023,.6],[146.6,.055,.037,.7]]){const o=c.createOscillator(),q=c.createGain(),l=c.createOscillator(),m=c.createGain();o.frequency.value=h;q.gain.value=a;l.frequency.value=d;m.gain.value=a*w;l.connect(m).connect(q.gain);o.connect(q).connect(f);o.start();l.start()}const s=c.createBufferSource(),b=c.createBiquadFilter(),q=c.createGain();s.buffer=ru;s.loop=true;s.playbackRate.value=.35;b.type='lowpass';b.frequency.value=85;q.gain.value=1.1;s.connect(b).connect(q).connect(f);s.start();uni={g,f}}
 uni.g.gain.setTargetAtTime(k,n,k?1.1:.12);uni.f.frequency.setTargetAtTime(150+sig*170,n,1)}
const impulso=(t,q,f)=>{const n=Math.floor(c.sampleRate*t),b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0,h=0;for(let i=0;i<n;i++){const e=(1-i/n)**q,w=(R()*2-1)*e,a=f*(.25+.75*e);l+=(w-l)*a;h+=(l-h)*.02;d[i]=(l-h)*(i<220?i/220:1)}}return b};
const onde=(p,cam,ref=9)=>{v.copy(p).sub(cam.position);const d=v.length();lado.setFromMatrixColumn(cam.matrixWorld,0);const l=v.dot(lado)/d;return d>=.5&&l===l?{g:1/(1+(d/ref)**1.35),pan:cl(l,-1,1)*.8*suav(.5,5,d),d}:{g:d>0?1:0,pan:0,d:d||0}};
// lugar: [abafado, volume do eco, qual eco]
const ECO={0:[.20,1],1:[.24,1],2:[.42,2],3:[.13,1],5:[.05,0]};
const PE=new Map();
export const som={
 risco(t){if(c)sopro(2600+R()*900,1.4,.05+R()*.03,Math.max(.09,t),'bandpass',2200)},
 volume(m,e){VO[0]=m;VO[1]=e;if(c){vM.gain.setTargetAtTime(m,c.currentTime,.05);vE.gain.setTargetAtTime(e,c.currentTime,.05)}},
 pausa(v){parado_=v?1:0;if(c)v?c.suspend():c.resume()},
 liga(){if(c){c.state!=='running'&&!parado_&&c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();const m=c.createGain();m.gain.value=.8;lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.3;const co=c.createDynamicsCompressor();co.threshold.value=-15;co.ratio.value=5;co.knee.value=12;co.attack.value=.004;co.release.value=.22;m.connect(lp).connect(co).connect(c.destination);this.co=co;mix_=m;
  const b=(g,d=m)=>{const a=c.createGain();a.gain.value=g;a.connect(d);return a};vE=b(VO[1]);vM=b(VO[0]);fx=b(.80,vE);fxs=b(1,fx);am=b(.75,vE);mu=b(.62,vM);eco=c.createConvolver();ecoG=b(.15,vE);eco.connect(ecoG);IMP.push(impulso(.5,3,.30),impulso(1.7,2.6,.34),impulso(3.2,2,.22));eco.buffer=IMP[1];
  ru=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=ru.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=R()*2-1;l=l*.72+w*.28;d[i]=l*1.6}
  const faz=(f,q,t)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=ru;s.loop=true;b.type=t;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(am);s.start();return[g,b]};[ve,vf]=faz(400,.7,'bandpass');[ci]=faz(170,.4,'lowpass');carrega()},
 // toca f() vindo do ponto p
 em(p,f,ref=14){if(!c||!this.cam){f();return}D_=onde(p,this.cam,ref);try{f()}finally{D_=null}},
 pouso(f){if(!c)return;if(!toca('baque',.35+f*.6,1.05-f*.25))sopro(90+f*60,1,.5+f*.9,.35+f*.5,'lowpass',40);if(f>.22){toca('pedra',f*.55,.9);toca('grave',f*.55,1)||sopro(900,.6,f*.35,.5,'lowpass',160)}},
 salto(f){if(!c)return;toca('ar',.22+f*.4,1.05-f*.2)||sopro(300,1.2,.12+f*.35,.35+f*.35,'bandpass',1300);toca('pano',.18);if(f>.45){toca('grave',f*.5,1.15);toca('baque',f*.5)}},
 vidro(f){if(!c)return;if(toca('vidro',.55*f)){for(let i=0;i<3;i++)toca('caco',.22*f,.9+R()*.4,.08+R()*.5);return}sopro(5200,.5,.16*f,.28,'highpass',3000);for(let i=0;i<5;i++)nota(2100+R()*3400,.030*f,.10+R()*.22,'triangle',1800+R()*2600,.03+R()*.45)},
 pano(f){if(c)toca('pano',.5*f)||sopro(900,.7,.10*f,.25,'bandpass',500)},
 vento(f){if(c)toca('ar',.18+f*.4,1.1)||sopro(500,1.1,.16+f*.3,.28,'bandpass',1900)},
 golpe(f,met){if(!c)return;if(toca('soco',.35+f*.5,1.08-f*.2)){if(met)toca('metal',.18+f*.32,.95);if(f>.75)toca('grave',.45*f,1.2);return}sopro(150,1,.5+f*.5,.22,'lowpass',45);sopro(1500,.8,.18+f*.2,.09,'bandpass',500);if(met)nota(520,.10,.35,'triangle',300)},
 tiro(g){if(c)toca('tiro',.32*g)||nota(980,.10*g,.22,'sawtooth',190)},
 explode(f){if(!c)return;if(toca('bum',.35+f*.45,1.12-f*.22)){toca('grave',.3+f*.4,.95-f*.1);if(f>.5)toca('pedra',.35*f,.8,.10);return}sopro(220,.8,.7+f*.4,1.1+f*.4,'lowpass',35);sopro(2400,.5,.25,.45,'highpass',900)},
 // poderes: raio contínuo, pulso, escudo, tempo lento, sem energia
 // propulsores: sopro grave, baixo de propósito
 jato(k){if(!c)return;let l=this.ja;if(!l){if(!k)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=ru;s.loop=true;b.type='lowpass';b.frequency.value=260;b.Q.value=.6;g.gain.value=0;s.connect(b).connect(g).connect(fx);s.start();l=this.ja={g,b}}l.g.gain.setTargetAtTime(k*.30,c.currentTime,.12);l.b.frequency.setTargetAtTime(210+k*900,c.currentTime,.12)},
 raio(k){if(!c)return;let l=this.ra;if(!l){if(!k)return;const g=c.createGain(),b=c.createBiquadFilter();g.gain.value=0;b.type='bandpass';b.frequency.value=900;b.Q.value=.8;b.connect(g);g.connect(fx);g.connect(eco);l=this.ra={g,o:[]};for(const[t,f,v]of[['sawtooth',110,.5],['sawtooth',166,.35],['square',331,.10]]){const o=c.createOscillator(),a=c.createGain();o.type=t;o.frequency.value=f;a.gain.value=v;o.connect(a).connect(b);o.start()}const s=c.createBufferSource(),h=c.createBiquadFilter(),q=c.createGain();s.buffer=ru;s.loop=true;h.type='highpass';h.frequency.value=2600;q.gain.value=.30;s.connect(h).connect(q).connect(g);s.start()}if(l.k===k)return;l.k=k;l.g.gain.setTargetAtTime(k*.13,c.currentTime,k?.03:.07);if(k){toca('ar',.30,1.5);nota(300,.06,.22,'sawtooth',1300)}},
 pulso(f){if(!c)return;toca('grave',.35+.3*f,1.25);toca('ar',.3+.2*f,.8);nota(90,.16*f,.7,'sine',32);nota(1500,.05*f,.35,'triangle',210);sopro(3000,.7,.12*f,.4,'highpass',900)},
 escudo(){if(c){nota(420,.05,.5,'sine',640);nota(630,.035,.6,'sine',960)}},instante(){if(c){nota(700,.08,1.2,'sine',90);sopro(1200,1,.12,1.1,'bandpass',160)}},carga(){if(c){nota(60,.12,.8,'sawtooth',520);sopro(300,1,.12,.8,'bandpass',4200)}},vazio(){if(c)nota(190,.05,.16,'triangle',120)},aprende(){if(c){[392,523,659,784,1047].forEach((f,i)=>nota(f,.055,1.6-i*.12,'sine',f,i*.10));toca('brilho',.3)}},
 zumbe(f){if(!c)return;nota(96*f**-.3,.055,2.6,'sawtooth',128);nota(99*f**-.3,.055,2.6,'sawtooth',120);toca('grave',.35,.8)},
 apaga(){if(c){toca('desl',.6,.8)||nota(150,.22,1.6,'triangle',28);toca('grave',.6,.75);nota(120,.10,1.4,'triangle',26)}},quebra(){if(!c)return;toca('vidro',.5,1.1);toca('brilho',.3,1.2)||[1800,2300,3100].forEach(f=>nota(f,.07,.7,'triangle',f*.6))},
 volta(){if(!c)return;[196,294,392,494,587].forEach((f,i)=>nota(f,.06,5.5-i*.4,'sine',f,i*.22));toca('brilho',.35);toca('liga',.22,.9)},
 alarme(){if(c)for(let i=0;i<6;i++)nota(i%2?620:830,.035,.42,'square',i%2?600:810,i*.45)},
 // tensão da história: 0 calmo, 1 perigo, 1.4 chefe
 clima(k){tens=k},
 // vale: chuva, rio e bichos (b de 0 a 1), noite (gr)
 amb(ch,ri,b,dt,gr=0){if(!c)return;rio_={ch,ri,b,gr};if(DEN)return;if(b>.3&&R()<dt*.02)toca('galo',.06*b,1,0,2400);if(gr>.3){if(R()<dt*.07)toca('coruja',.07*gr,1);if(R()<dt*.30)toca('sapo',.045*gr,.9+R()*.3)}},cala(){rio_=null},
 trovao(f){if(!c)return;toca('trov',.35+.6*f,.95-f*.1,0,f>.75?0:600+f*2600)||sopro(130,.6,.9*f,3.2,'lowpass',32);sopro(130,.6,.4*f,3.2,'lowpass',32)},
 sino(f=1){if(c)for(const[k,g,t]of[[.5,.10,7],[1,.17,5.5],[1.19,.06,4],[1.5,.05,3.2],[2.0,.10,3.6],[2.52,.05,2.4],[3.01,.04,1.8],[4.2,.02,1.1]])nota(262*k,g*f,t,'sine',262*k*.998)},
 tchibum(f){if(c)toca('agua',.25+f*.5,1.1-f*.25)||sopro(900,.6,.25+f*.35,.5+f*.4,'lowpass',160)},revoada(){if(c)toca('asa',.35,1)&&toca('asa',.25,1.2,.25)||sopro(1100,1.2,.05,.3,'bandpass',500)},
 galinha(){if(c)toca('gali',.4)},late(n=2){if(c)for(let i=0;i<n;i++)toca('cao',.5,1,i*.36)||nota(420,.16,.13,'sawtooth',190,i*.32)},boi(){if(c)toca('vaca',.35)},
 rega(){if(c)toca('rega',.35)||sopro(3600,.5,.09,.5,'highpass',2600)},colhe(){if(c)toca('folha',.45,1.1)||sopro(1700,1,.16,.10,'bandpass',700)},motor(){if(!c)return;this.mo=c.currentTime+.8;const n=c.currentTime;if(!(this.pa>n-20))toca('partida',.4);this.pa=n},
 buzina(){if(!c)return;nota(370,.10,.60,'sawtooth',366);nota(466,.10,.60,'sawtooth',461)},
 // palmas da plateia: estalos curtos, cada um com o seu tom
 palma(g){if(!c)return;for(let i=0;i<4;i++){const s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain(),n=c.currentTime+R()*.07;s.buffer=ru;b.type='bandpass';b.frequency.value=900+R()*1500;b.Q.value=1.1;a.gain.setValueAtTime(.0005,n);a.gain.exponentialRampToValueAtTime(Math.max(.0007,g*(.05+R()*.10)),n+.002);a.gain.exponentialRampToValueAtTime(.0005,n+.035+R()*.03);s.connect(b).connect(a).connect(saida(1));s.start(n,R()*1.8);s.stop(n+.08)}},
 canta(f,g){if(!c)return;povoA=Math.min(1,povoA+.12);nota(f,g*.55,.5,'triangle',f*1.01);nota(f*2,g*.18,.4,'sine',f*2)},
 coracao(g){if(c)toca('cor',.75*g,1)||nota(62,.6*g,.14,'sine',44)},sussurro(g){if(c)sopro(1500,1.6,.16*g,.55,'bandpass',2300)},
 // aviso curto do rádio, toque nos botões e objetivo novo
 radio(){if(c)toca('radio',.16,1)},toque(){if(c)toca('toque',.30)},sinal(){if(c)toca('sinal',.14)},alerta(){if(!c)return;nota(880,.10,.09,'square',880);nota(1174,.10,.12,'square',1174,.10)},pedra(g=1,k=0){if(!c)return;nota(1320+k*110,.09*g,.35,'sine',1326+k*110);nota(1980+k*165,.05*g,.45,'sine',1986+k*165,.05)},susto(p){if(c&&c.currentTime-late0>1.6){late0=c.currentTime;this.em(p,()=>toca('susto',.5,.9+R()*.35),7)}},
 // passos: soa quando o tornozelo desce até o chão
 pes(o,y,g,piso,vel,dt){let e=PE.get(o);if(!e)PE.set(o,e=[{t:0},{t:0}]);[15,19].forEach((b,i)=>{const h=o.B[b].matrixWorld.elements[13]-y,f=e[i];f.t+=dt;f.mi=Math.min(f.mi??h,h);f.mi+=(h-f.mi)*dt*.5;if(h>f.mi+.055)f.ar=1;else if(f.ar&&h<f.mi+.03&&f.t>.16){f.ar=0;f.t=0;const k=cl(.10+vel*.045,.12,.55)*g*(.8+R()*.4);
   toca('p_'+piso[0],k*(piso[1]||1),(piso[2]||1)*(vel>7?.94:1),0,piso[3]||0)||sopro(vel>5?420:700,.9,k*.4,.09,'bandpass',180);if(piso[4])toca('agua',k*.12*piso[4],1.7);if(vel>3&&R()<.5)toca('pano',k*.18,1.1)}})},
 passo(dt,H,he,L){if(!c)return;const V=H.v.length(),n=c.currentTime,cam=this.cam=L.cam,ab=L.filme?.7:1,apg=1-.65*L.apg;D_=null;DEN=L.dentro?1:0;pressa-=dt;const esp=L.n===2,cl_=L.n+(L.dia?'d':'')+DEN;if(cl_!==lug_){if(lug_!=='')corta();lug_=cl_;fx.gain.setTargetAtTime(esp?0:.80,n,.05);am.gain.setTargetAtTime(esp?0:.75,n,.05);mu.gain.setTargetAtTime(esp||DEN||L.n===1?0:.62,n,esp||DEN?.12:.8)}universo(esp?VO[1]*(.20+.13*Math.min(1,sig)):0,n);
  if(L.n!==ecoK){ecoK=L.n;const e=ECO[L.n]||ECO[0];eco.buffer=IMP[e[1]];ecoG.gain.setTargetAtTime(e[0],n,.3)}
  lp.frequency.setTargetAtTime(L.k<.7?1500:20000,n,L.k<.7?.05:.18);// câmera lenta: o som também fica abafado
  // ar passando pelo corpo
  // o vento sopra quando ele ganha velocidade ou mergulha e logo assenta: não fica o tempo todo no ouvido
  const ar=cl((V-6)/70,0,1)**1.2,cid=L.n===0,fora=esp||DEN?0:1;arL+=(ar-arL)*(1-Math.exp(-dt/(ar>arL?2.6:1)));const raj=(Math.max(0,ar-arL)*.30+ar*.06)*fora;ve.gain.setTargetAtTime(raj,n,.15);vf.frequency.setTargetAtTime(190+V*8,n,.12);
  const alto=!fora?0:suav(12,140,H.p.y-(L.n===3?H.piso||0:0)),dv=L.n===5?.26:L.dia&&L.nev>.2?.24:L.n===1&&fora?.06:0;laco('vento',cl(raj*.55+alto*(cid?.035:.07)+dv*.7*cl(L.ve/3,.4,1.2),0,1)*(L.mudo?.35:1),{f:.72+cl(V/90,0,.75)+(dv?0:.1),t:.4});
  // o lugar
  // rua (gravação do dono): cheia perto do chão e no voo baixo; vai sumindo conforme ele sobe, até quase silêncio
  const q=rio_,rua=1-.96*suav(28,125,cam.position.y);laco('transito',cid?.62*rua*apg*ab*(L.menu?.6:1)*(L.dorme?.12:1)*(1-.6*L.nev):L.n===1&&fora?.035:0,{t:.8});if(!IDX)ci.gain.setTargetAtTime(cid?.25*cl(1-H.p.y/170,.25,1):0,n,.4);else ci.gain.setTargetAtTime(0,n,.5);
  if(cid&&!L.dorme&&!L.apg&&rua>.15&&R()<dt*.045){D_={g:(.10+R()*.12)*rua,pan:R()*1.6-.8};toca('buz',1,.8+R()*.4,0,900);if(R()<.4)toca('buz',.8,.9,.35,900);D_=null}
  laco('chuva',L.chu?L.chu*.55:q&&L.n===3?q.ch*(DEN?.14:.62):0,{t:.6});laco('rio',q&&L.n===3&&fora?q.ri*1.1:0,{t:.5});laco('mata',!fora?0:L.n===3&&q?q.b*.20*ab:L.n===1&&L.h==='tarde'?.08*ab:0,{t:.9});laco('grilo',!fora?0:L.n===3&&q?q.gr*.18*ab:L.n===1&&L.h!=='tarde'?.06*ab:0,{t:.9});
  // dentro do salão da universidade: só a máquina e o murmúrio de quem está lá
  laco('motor2',L.maq?.05+.20*L.maq:0,{k:'motor',f:.42+.16*(L.maq||0),t:.5});
  povoA=Math.max(0,povoA-dt*.22);laco('povo',Math.max(povoA*.5,L.povo||0,L.maq?.035:0),{t:.5});laco('motor',this.mo>n?.42:0,{t:.25});
  if(L.fogo){const o=onde(L.fogo,cam,5);laco('fogo',.65*o.g,{pan:o.pan,t:.2})}else laco('fogo',0);
  // abelhas-robôs: as duas mais perto zumbem de onde estão; grandes soam graves
  let a=null,b=null,da=1e9,db=1e9;for(const e of L.ab){if(e.morto||e.extra)continue;const d=e.p.distanceTo(cam.position)/(1+(e.esc||1)*.35);if(d<da){b=a;db=da;a=e;da=d}else if(d<db){b=e;db=d}}
  for(const[id,e]of[['abelha1',a],['abelha2',b]]){if(!e||da>90){laco(id,0,{k:'abelha'});continue}const o=onde(e.p,cam,6+4*(e.esc||1)),ve_=e.v?e.v.length():0;laco(id,.55*o.g*(L.filme?.55:1),{k:'abelha',pan:o.pan,f:cl((1.12-.16*Math.log2(Math.max(.6,e.esc||1)))*(1+cl(ve_,0,25)*.010),.45,1.5),t:.12})}
  // trilha: calma, tensa e ação tocam juntas no mesmo compasso; no vale calmo entra a viola
  sig+=(cl(tens,0,1.4)-sig)*(1-Math.exp(-dt*.9));silencio+=((L.mudo?1:0)-silencio)*(1-Math.exp(-dt*.8));// a trilha entra nas cenas, no perigo e no menu; no resto do jogo só aparece de vez em quando, um trecho de cada vez
  const pede=L.filme||L.menu||sig>.32;trecho+=dt;if(pede)trecho=Math.min(trecho,14);if(trecho>150)trecho=0;musica+=((pede||trecho<22?1:0)-musica)*(1-Math.exp(-dt*(pede?1.2:.35)));const M=(1-.8*silencio)*(L.on||L.menu?1:.6)*musica*fora,vl=L.n===3&&sig<.42&&!L.mudo?1:0,o_={bus:mu,junto:1,t:1.4,eco:1};
  laco('m_vale',vl*.80*M*suav(.42,.25,sig),o_);laco('m_calma',(1-vl)*(.75-.35*suav(.4,1,sig))*M*(L.n===2?1.1:1),o_);laco('m_tensa',.80*suav(.22,.65,sig)*M,o_);laco('m_acao',.95*suav(.62,1.05,sig)*M,o_);
  // passos do herói e de quem anda perto da câmera
  if((H.est==='chao'||H.est==='parede')&&V>.6)this.pes(he,H.p.y,1,L.piso,V,dt);
  for(const o of L.gente)if(o.anda_&&o.raiz.visible&&!o.preso&&o.raiz.position.distanceToSquared(cam.position)<190){D_=onde(o.raiz.position,cam,5);this.pes(o,o.raiz.position.y,.6,L.piso,o.anda_[2],dt);D_=null}},
 // para os testes: volume de cada laço e estado
 estado(){return c?{t:c.currentTime,est:c.state,abertos:Object.keys(SB).filter(k=>SB[k]).length,lacos:Object.fromEntries(Object.entries(LA).filter(([,l])=>l.s&&l.g>.003).map(([k,l])=>[k,+l.g.toFixed(3)])),vivos,red:+this.co.reduction.toFixed(1)}:null},get ctx(){return c},get fim(){return this.co}};
