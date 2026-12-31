# ícone: python3 junta.py icone figura.png saida.ico      jogo colado no fim do programa: python3 junta.py junta programa.exe pasta_do_jogo NEBULON.exe
import os,struct,sys
if sys.argv[1]=='icone':
    from PIL import Image
    Image.open(sys.argv[2]).convert('RGBA').save(sys.argv[3],sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
else:
    exe,J,sai=sys.argv[2:5];b=bytearray(open(exe,'rb').read());L=[]
    for r,d,f in os.walk(J):
        d.sort()
        for n in sorted(f):
            c=os.path.relpath(os.path.join(r,n),J).replace(os.sep,'/')
            # sem a lista de download nem o guarda de página: aqui o jogo já está inteiro no aparelho
            if c in('arquivos.json','sw.js') or n.endswith(('.pkg','.exe')):continue
            x=open(os.path.join(r,n),'rb').read();L.append(c.encode()+b'\0'+struct.pack('<QQ',len(b),len(x)));b+=x
    if len(sys.argv)>5:x=open(sys.argv[5],'rb').read();L.append(b'LICENCAS.txt\0'+struct.pack('<QQ',len(b),len(x)));b+=x
    i=len(b);b+=b''.join(L)+struct.pack('<QI',i,len(L))+b'NEBULON1';open(sai,'wb').write(b);print(sai,round(len(b)/1e6,1),'MB',len(L),'arquivos')
