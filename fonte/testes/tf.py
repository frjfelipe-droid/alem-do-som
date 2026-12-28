import time as T_
# roda a história com promessas: ticks assíncronos; tira foto a cada N segundos de história
ev('G.start()')
def roda(seg,dt=.05,js=''):
    return ev(f"""async()=>{{const g=G.ren.render;G.ren.render=()=>{{}};const n=Math.round({seg}/{dt});for(let i=0;i<n;i++){{if(i===n-1)G.ren.render=g;{js};G.tick({dt});await 0;await 0;await 0;await 0;await 0;await 0;await new Promise(r=>i%8?r():setTimeout(r,0))}}G.ren.render=g;return {{t:G.OD.t.toFixed(1),film:!!G.OD.film,sub:document.getElementById('cF').textContent,obj:document.getElementById('odb').textContent,bt:document.getElementById('bA').hidden?'':document.getElementById('bA').textContent,st:G.H.st,esc:document.getElementById('cE').children.length}}}}""")
ev("self.addEventListener('unhandledrejection',e=>console.error('PROM',e.reason&&e.reason.stack||e.reason))")
