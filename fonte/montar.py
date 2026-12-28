import base64,sys
s=open('v5.html').read()
def r(a,b):
    global s
    if a not in s: raise SystemExit('FALTA: '+a[:160])
    s=s.replace(a,b)
r("if(r.length>300)g.setIndex","if(r.length>90)g.setIndex")
r("function net(sd,lo,hi,h){","function net(sd,lo,hi,h,kp=.4){")
r("G.setIndex(X);return afina(G,.4,.006)}\nconst blobG","G.setIndex(X);return afina(G,kp,kp===.4?.006:.0012)}\nconst blobG")
js=''.join(open(f).read()+'\n' for f in ['a_gente.js']+sys.argv[1:])
r("// ---------- laço ----------",js+"\n// ---------- laço ----------")
exec(open('up6b.py').read()) if __import__('os').path.exists('up6b.py') else None
exec(open('up7.py').read())
exec(open('up8.py').read())
exec(open('up9.py').read())
r("G={PH,","G={VG,FAU,uEmp,ARN,foraFoco,setQM(m,p){qMode=m;setQ();if(p){prA=p;size()}},arU,arP,post,sun,O_:O,capOD,carM:carI.material,MUNDO,NAT,lodArv,EGL,CAPS,plano,FL,A_,fantA,poe,joga,papo,LG,get PONTE(){return mkPonte()},get body(){return body},get frame(){return frame},mkCasa,mkCampus,mkCity,cPos,WX,setHora,SETS,Set3,mareH,OD,PLAT,U_:U,ator,elenco,ELENCO,atores,POSE,scene,T,U,")
open('src6.html','w').write(s)
f=lambda n:base64.b64encode(open(f'libs/saira-semi-condensed-latin-{n}-normal.woff2','rb').read()).decode()
i=s.rindex('<script>')+8;j=s.rindex('</script>');open('chk.js','w').write(s[i:j].replace('@@LAND@@',''))
s=s.replace('<script>@@THREE@@</script>','<script>@@THREE@@</script>\n<script>'+open('libs/early.min.js').read()+'</script>')
s=s.replace('@@LAND@@',open('land.b64').read()).replace('@@F5@@',f(500)).replace('@@F7@@',f(700)).replace('@@THREE@@',open('libs/three.min.js').read())
open('index_web.html','w').write(s)
one=s.replace('</script>\n<script>\n{','</script>\n<script type="text/plain" id="lib3">'+open('libs/lib3.js').read()+'</script>\n<script>\n{',1)
assert one!=s
import glob,os
arte=''.join(f'<script type="text/plain" id="arte-{os.path.basename(f)[:-4]}">'+base64.b64encode(open(f,'rb').read()).decode()+'</script>\n' for f in sorted(glob.glob('arte/*.bin')))
one=one.replace('<script type="text/plain" id="lib3">',arte+'<script type="text/plain" id="lib3">',1)
open('index.html','w').write(one)
