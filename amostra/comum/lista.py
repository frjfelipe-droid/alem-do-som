# lista do que o jogo baixa, com versão e tamanho: python3 lista.py pasta_do_site
import hashlib,json,os,re,sys
D=sys.argv[1];L={}
for p in('arte','dia/arte'):
    d=os.path.join(D,p)
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if f.startswith(('menu','capa','c_')):continue
        b=open(os.path.join(d,f),'rb').read();L[p+'/'+f]=[hashlib.sha1(b).hexdigest()[:10],len(b)]
json.dump(L,open(os.path.join(D,'arquivos.json'),'w'),separators=(',',':'))
# o código também leva a versão no endereço, para nunca misturar página nova com código velho
for h,j in(('index.html','jogo.js'),('dia/index.html','dia/jogo.js')):
    a,b=os.path.join(D,h),os.path.join(D,j)
    if os.path.exists(a) and os.path.exists(b):
        s=open(a).read();v=hashlib.sha1(open(b,'rb').read()).hexdigest()[:10];open(a,'w').write(re.sub(r'src="'+j+r'[^"]*"',f'src="{j}?h={v}"',s))
