import sys,time,re,os
from playwright.sync_api import sync_playwright

W,H=(int(x) for x in sys.argv[1].split('x'));steps=open(sys.argv[2]).read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True).new_page();pg.on('console',lambda m:print('C',m.text[:1500]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'program not valid' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:600]))
    pg.route('**/three.min.js',lambda r:r.fulfill(path='libs/three.min.js',content_type='text/javascript'))
    pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.add_init_script('self.__TEST=1');t=time.time();pg.goto('file://'+os.path.abspath('index.html')+'')
    pg.wait_for_function('self.READY',timeout=90000);print('ready',time.time()-t)
    def ev(j):return pg.evaluate(j)
    def shot(n):pg.screenshot(path=f'{n}.jpg',type='jpeg',quality=80)
    def run(n,dt=.033,j=''):
        r=ev('([n,dt])=>{const r=G.ren.render;const g=G.ren.render.bind(G.ren);G.ren.render=()=>{};for(let i=0;i<n-1;i++){'+j+';G.tick(dt)}G.ren.render=g;G.tick(dt);return G.st()}' if 0 else f'()=>{{const g=G.ren.render;G.ren.render=()=>{{}};for(let i=0;i<{n-1};i++){{{j};G.tick({dt})}}G.ren.render=g;G.tick({dt});return G.st()}}');return r
    G_m=lambda:ev('!!G.done.mount')
    exec(open('testes/aim.py').read(),globals().update(ev=ev,run=run,shot=shot,pg=pg) or globals())
    exec(steps);b.close()
