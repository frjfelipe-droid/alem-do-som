// computador: quantos pontos desenhar conforme a placa, 60 quadros firmes em tela de 120, trackpad e instalação como aplicativo
let PL=null;
export const placa=re=>{if(PL!=null)return PL;try{const g=re.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');PL=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'')}catch{PL=''}return PL};
// teto de pontos por quadro: a tela Retina do MacBook tem 6 milhões; o iPhone desenha 1,7 milhão
export const teto=n=>/\bM\d+ (Pro|Max|Ultra)/.test(n)?3.6e6:/Intel|Iris|UHD Graphics/.test(n)?1.5e6:/SwiftShader|llvmpipe/i.test(n)?9e9:2.6e6;
const fraca=n=>/Intel|Iris|UHD Graphics/.test(n);
export const pontos=(re,w,h,d,forca)=>Math.min(d,Math.sqrt((forca||teto(placa(re)))/(w*h)));
export const borda=(re,n)=>fraca(placa(re))?Math.min(n,2):n;
// cadência: em tela de 120 ou 144 desenha um quadro sim, outro não: movimento igual o tempo todo e metade do calor
export function cadencia(){let u=0,ult=0,p=16.7,i=0;const L=new Float32Array(40).fill(16.7);return{get p(){return p},get k(){return Math.max(1,Math.floor(17.2/p))},
 vai(t){const d=t-u;u=t;if(d>1&&d<200){L[i=(i+1)%40]=d;if(!(i%10))p=Array.from(L).sort((a,b)=>a-b)[10]}const k=this.k;if(k>1&&t-ult<(k-.5)*p)return 0;ult=t;return 1}}}
// passo liso: o tempo entre quadros chega com soluços de milésimos, e em voo rápido isso parecia tremida. A diferença é devolvida aos poucos
export function liso(){let s=0,dv=0,u=0;return t=>{let d=t-u;u=t;if(!(d>0&&d<120)){s=0;dv=0;return Math.max(4,Math.min(66,d||16))}if(!s||Math.abs(d-s)>s*.7){s=d;dv=0;return d}dv+=d;s+=(d-s)*.08;const o=Math.max(s*.8,Math.min(s*1.2,s+(dv-s)*.1));dv-=o;return o}}
// teclado e trackpad do Mac: Cmd solta as teclas (o Mac não avisa quando elas sobem), pinça não aumenta a página, J L I K viram a câmera
export function teclaMac(KEY){addEventListener('keydown',e=>{if(e.metaKey)for(const k in KEY)KEY[k]=0});addEventListener('keyup',e=>{if(/^Meta/.test(e.code))for(const k in KEY)KEY[k]=0});addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})}
export const viraTecla=(KEY,CAM,dt,s=1)=>{const x=(KEY.KeyL?1:0)-(KEY.KeyJ?1:0),y=(KEY.KeyK?1:0)-(KEY.KeyI?1:0);if(!x&&!y)return;CAM.yaw-=x*2.4*s*dt;CAM.pit+=y*1.5*s*dt;CAM.solto=0};
// aplicativo: guarda a página para abrir sem internet e oferece a instalação
export function aplicativo(){if(new URLSearchParams(location.search).has('teste'))return;navigator.serviceWorker?.register('sw.js',{scope:'./'}).catch(()=>0);const c=document.getElementById('inst');if(!c)return;const b=c.querySelector('button'),d=document.getElementById('inst_'),app=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;if(app)return;let ev=null;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;c.hidden=false});addEventListener('appinstalled',()=>{c.hidden=true;d.hidden=true});b.onclick=()=>{ev?.prompt();ev=null;c.hidden=true};
 if(/Macintosh/.test(navigator.userAgent)&&/Version\/\d+.*Safari/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1))d.hidden=false}
