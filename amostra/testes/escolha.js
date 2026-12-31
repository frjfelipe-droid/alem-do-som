// escolha de fala com o mouse de verdade: por livre.cjs com LS='{"fantasma-historia2":"FASE"}'. Prende o mouse como no jogo, espera a escolha e clica
await J(()=>{window.ROBO=0;window.SEMDIA=1;window.SEMEXTRA=1;document.getElementById('con').click()});await g.mouse.move(300,200);
const preso=()=>J(()=>!!document.pointerLockElement);await J(()=>document.getElementById('tela').requestPointerLock?.()?.catch?.(()=>0));log('mouse preso antes:',await preso());
let ok=0;for(let i=0;i<400&&!ok;i++){await J(()=>{const A=__A,X=A.HIST;window.ROBO=1;passa(8);window.ROBO=0;if(X.filme&&!document.querySelector('#esc button'))X.toca();else if(!X.filme){const p=X.alvo?.();if(X.acao)X.acao.f();else if(p){A.H.p.x=p.x;A.H.p.z=p.z}}});ok=await J(()=>document.querySelectorAll('#esc button').length)}
if(!ok){log('SEM ESCOLHA');return}await foto('escolha');log('mouse preso na escolha:',await preso());
const b=g.locator('#esc button').last(),t=await b.textContent();await b.hover({timeout:5000});log('destaque ao passar:',await J(()=>[...document.querySelectorAll('#esc button')].findIndex(b=>b.classList.contains('sel'))));
const B=await b.boundingBox();log('quem está embaixo do mouse:',await J(([x,y])=>document.elementFromPoint(x,y)?.textContent,[B.x+B.width/2,B.y+B.height/2]));await g.mouse.click(B.x+B.width/2,B.y+B.height/2);await J(()=>passa(10));
log('CLIQUE',(await J(()=>document.querySelectorAll('#esc button').length))?'NAO FUNCIONOU':'FUNCIONOU',t);
