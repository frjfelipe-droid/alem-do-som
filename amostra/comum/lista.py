# lista do que o jogo baixa, com versão e tamanho: python3 lista.py pasta_do_site
import hashlib,json,os,re,sys
D=sys.argv[1];L={}
for p in('arte','dia/arte'):
    d=os.path.join(D,p)
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if re.match(r'(menu|capa|c_).*\.webp$',f):continue
        b=open(os.path.join(d,f),'rb').read();L[p+'/'+f]=[hashlib.sha1(b).hexdigest()[:10],len(b)]
json.dump(L,open(os.path.join(D,'arquivos.json'),'w'),separators=(',',':'))
# o código também leva a versão no endereço, para nunca misturar página nova com código velho
for h,j in(('index.html','jogo.js'),('dia/index.html','dia/jogo.js')):
    a,b=os.path.join(D,h),os.path.join(D,j)
    if os.path.exists(a) and os.path.exists(b):
        s=open(a).read();v=hashlib.sha1(open(b,'rb').read()).hexdigest()[:10];open(a,'w').write(re.sub(r'src="'+j+r'[^"]*"',f'src="{j}?h={v}"',s))
# aplicativo: ícones, ficha e o arquivo que guarda a página para abrir sem internet
import shutil
C=os.path.dirname(os.path.abspath(__file__))
for f in('app.webmanifest','icone192.png','icone512.png','icone_m.png','icone_a.png'):shutil.copy(os.path.join(C,f),D)
P=['./']
for h,j,u in(('index.html','jogo.js',None),('dia/index.html','dia/jogo.js','dia/')):
    a=os.path.join(D,h)
    if not os.path.exists(a):continue
    if u:P.append(u)
    m=re.search(r'src="('+j+r'\?h=[^"]*)"',open(a).read())
    if m:P.append(m[1])
P+=['arquivos.json','app.webmanifest','icone192.png']
for p in('arte','dia/arte'):
    d=os.path.join(D,p)
    if os.path.isdir(d):P+=[p+'/'+f for f in sorted(os.listdir(d)) if re.match(r'(menu|capa|c_).*\.webp$',f)]
open(os.path.join(D,'sw.js'),'w').write(open(os.path.join(C,'sw.js')).read().replace('/*LISTA*/[]',json.dumps(P,separators=(',',':'))))
