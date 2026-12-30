# instalador do Mac sem precisar de um Mac: python3 pkg.py NEBULON.app saida.pkg versao
# um .pkg é um arquivo xar com: Distribution (a janela do instalador) e o pacote (PackageInfo, Bom e Payload)
import gzip,hashlib,os,stat,struct,sys,time,zlib
APP,SAI,VER=sys.argv[1:4];ID='br.nebulon.jogo';QUANDO=int(time.time());B=lambda f,*a:struct.pack('>'+f,*a)
raiz=os.path.dirname(os.path.abspath(APP));nome=os.path.basename(APP)
# ---- itens em ordem de nível, cada pasta antes do que tem dentro
itens=[('.',0,1,None)];ids={'.':1};fila=['.'];pasta=lambda p:os.path.join(raiz,p)
while fila:
    d=fila.pop(0)
    for n in sorted(os.listdir(pasta(d))) if d!='.' else [nome]:
        p=n if d=='.' else d+'/'+n;i=ids[p]=len(ids)+1;itens.append((p,ids[d],i,n))
        if os.path.isdir(pasta(p)):fila.append(p)
info=[]
for p,pai,i,n in itens:
    dir_=p=='.' or os.path.isdir(pasta(p));dado=b'' if dir_ else open(pasta(p),'rb').read()
    ex=not dir_ and os.stat(pasta(p)).st_mode&0o100
    info.append((p,pai,i,n or '.',dir_,0o40755 if dir_ else 0o100755 if ex else 0o100644,dado))
# ---- soma de verificação do comando cksum
T=[]
for i in range(256):
    c=i<<24
    for _ in range(8):c=(c<<1^0x04C11DB7 if c&0x80000000 else c<<1)&0xffffffff
    T.append(c)
def cksum(b):
    c=0;t=T
    for x in b:c=(c<<8&0xffffffff)^t[c>>24^x]
    n=len(b)
    while n:c=(c<<8&0xffffffff)^t[c>>24^n&255];n>>=8
    return ~c&0xffffffff
# ---- Bom
def bom():
    bl=[b''];vs=[]
    def novo(b):bl.append(b);return len(bl)-1
    def arvore(nm,filho,tam,n):vs.append((nm,novo(b'tree'+B('IIIIB',1,filho,tam,n,0))))
    folha=lambda n,E,fr=0,tr=0,t=4096,lf=1:(B('HHII',lf,n,fr,tr)+b''.join(B('II',*e) for e in E)).ljust(t,b'\0')
    tot=sum(len(x[6]) for x in info);vs.append(('BomInfo',novo(B('III',1,len(info)+1,1)+B('IIII',0,0,tot,0))))
    E=[]
    for p,pai,i,n,dir_,modo,dado in info:
        a=novo(B('BBHHIIIIBII',2 if dir_ else 1,1,3 if not dir_ else 15,modo,0,0,QUANDO,len(dado),1,0 if dir_ else cksum(dado),0));b=novo(B('II',i,a));f=novo(B('I',pai)+n.encode()+b'\0');E.append((b,f))
    pg=[E[k:k+256] for k in range(0,len(E),256)];i0=len(bl)
    for k,g in enumerate(pg):novo(folha(len(g),g,i0+k+1 if k+1<len(pg) else 0,i0+k-1 if k else 0))
    topo=i0 if len(pg)==1 else novo(folha(len(pg),[(i0+k,g[-1][1]) for k,g in enumerate(pg)],lf=0))
    arvore('Paths',topo,4096,len(info));arvore('HLIndex',novo(folha(0,[])),4096,0)
    v=novo(folha(0,[],t=128));vt=novo(b'tree'+B('IIIIB',1,v,128,0,0));vs.append(('VIndex',novo(B('IIIB',1,vt,0,0))));arvore('Size64',novo(folha(0,[],t=128)),128,0)
    corpo=b'';tab=[]
    for b in bl:
        if b:tab.append((512+len(corpo),len(b)));corpo+=b
        else:tab.append((0,0))
    va=B('I',len(vs))+b''.join(B('IB',i,len(n))+n.encode() for n,i in vs);vo=512+len(corpo);corpo+=va
    # tabela com folga, como a do mkbom, e lista de blocos livres vazia
    ix=B('I',len(tab))+b''.join(B('II',*t) for t in tab)+B('I',2)+bytes(16);io=512+len(corpo)
    return (b'BOMStore'+B('IIIIII',1,len(bl)-1,io,len(ix),vo,len(va))).ljust(512,b'\0')+corpo+ix
# ---- Payload: cpio antigo (odc) comprimido
def cpio():
    o=[]
    for k,(p,pai,i,n,dir_,modo,dado) in enumerate(info+[('TRAILER!!!',0,0,'',0,0,b'')]):
        c=p if p in('.','TRAILER!!!') else './'+p;c=c.encode()+b'\0'
        o.append(b'070707%06o%06o%06o%06o%06o%06o%06o%011o%06o%011o'%(0,k&0o777777,modo,0,0,1,0,QUANDO,len(c),len(dado))+c+dado)
    return gzip.compress(b''.join(o),6,mtime=0)
arqs=sum(1 for x in info);kb=sum((len(x[6])+4095)//4096*4 for x in info)
PI=f'''<?xml version="1.0" encoding="utf-8"?>
<pkg-info format-version="2" identifier="{ID}" version="{VER}" install-location="/Applications" auth="root" overwrite-permissions="true" relocatable="false">
    <payload installKBytes="{kb}" numberOfFiles="{arqs}"/>
    <bundle path="./{nome}" id="{ID}" CFBundleShortVersionString="{VER}" CFBundleVersion="{VER}"/>
    <bundle-version><bundle id="{ID}"/></bundle-version>
</pkg-info>'''.encode()
DI=f'''<?xml version="1.0" encoding="utf-8"?>
<installer-gui-script minSpecVersion="1">
    <title>NEBULON</title>
    <welcome file="bemvindo.html" mime-type="text/html"/>
    <options customize="never" require-scripts="false" hostArchitectures="arm64,x86_64"/>
    <domains enable_anywhere="false" enable_currentUserHome="false" enable_localSystem="true"/>
    <volume-check><allowed-os-versions><os-version min="12.0"/></allowed-os-versions></volume-check>
    <choices-outline><line choice="default"><line choice="{ID}"/></line></choices-outline>
    <choice id="default"/>
    <choice id="{ID}" visible="false"><pkg-ref id="{ID}"/></choice>
    <pkg-ref id="{ID}" version="{VER}" installKBytes="{kb}" onConclusion="none">#jogo.pkg</pkg-ref>
</installer-gui-script>'''.encode()
BV='''<!doctype html><html><head><meta charset="utf-8"><style>body{font:13px -apple-system,sans-serif;line-height:1.5}</style></head><body><h2>NEBULON</h2><p>O jogo inteiro vai para a pasta Aplicativos e abre sem internet.</p><p>WASD anda, o mouse olha, Espaço pula, Shift voa, F golpeia e P pausa. Sem mouse, J, L, I e K viram a câmera.</p></body></html>'''.encode()
# ---- xar
heap=[];pos=20
def arq(i,n,b,comp=1):
    global pos
    z=zlib.compress(b,9) if comp else b;s=f'<file id="{i}"><name>{n}</name><type>file</type><mode>0644</mode><uid>0</uid><gid>0</gid><user>root</user><group>wheel</group><data><length>{len(z)}</length><offset>{pos}</offset><size>{len(b)}</size><encoding style="application/{"x-gzip" if comp else "octet-stream"}"/><extracted-checksum style="sha1">{hashlib.sha1(b).hexdigest()}</extracted-checksum><archived-checksum style="sha1">{hashlib.sha1(z).hexdigest()}</archived-checksum></data></file>'
    heap.append(z);pos+=len(z);return s
dirx=lambda i,n,c:f'<file id="{i}"><name>{n}</name><type>directory</type><mode>0755</mode><uid>0</uid><gid>0</gid><user>root</user><group>wheel</group>{c}</file>'
dent=arq(1,'Distribution',DI)+dirx(2,'Resources',arq(3,'bemvindo.html',BV))+dirx(4,'jogo.pkg',arq(5,'Bom',bom())+arq(6,'Payload',cpio(),0)+arq(7,'PackageInfo',PI))
toc=f'<?xml version="1.0" encoding="UTF-8"?>\n<xar><toc><creation-time>{time.strftime("%Y-%m-%dT%H:%M:%S",time.gmtime(QUANDO))}</creation-time><checksum style="sha1"><offset>0</offset><size>20</size></checksum>{dent}</toc></xar>'.encode()
z=zlib.compress(toc,9)
with open(SAI,'wb') as f:f.write(b'xar!'+B('HHQQI',28,1,len(z),len(toc),1)+z+hashlib.sha1(z).digest());[f.write(h) for h in heap]
print(SAI,round(os.path.getsize(SAI)/1e6,1),'MB',arqs,'itens')
