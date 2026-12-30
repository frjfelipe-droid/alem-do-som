# junta os programas de cada chip num só e faz o ícone: python3 junta.py saida.app arm64 x86_64 icone512.png
import io,os,struct,sys
from PIL import Image
A,arm,x86,ic=sys.argv[1:5];P=[(0x0100000c,0,open(arm,'rb').read()),(0x01000007,3,open(x86,'rb').read())];o=16384;c=struct.pack('>II',0xcafebabe,2);d=b''
for t,s,b in P:c+=struct.pack('>IIIII',t,s,o,len(b),14);d+=b'\0'*(o-16384-len(d))+b;o=(o+len(b)+16383)//16384*16384
e=os.path.join(A,'Contents/MacOS/NEBULON');open(e,'wb').write(c.ljust(16384,b'\0')+d);os.chmod(e,0o755)
i=Image.open(ic).convert('RGBA');r=b''
for n,s in(('icp4',16),('icp5',32),('ic07',128),('ic08',256),('ic09',512),('ic11',32),('ic12',64),('ic13',256),('ic14',512)):
    b=io.BytesIO();i.resize((s,s),3).save(b,'PNG');b=b.getvalue();r+=n.encode()+struct.pack('>I',len(b)+8)+b
open(os.path.join(A,'Contents/Resources/icone.icns'),'wb').write(b'icns'+struct.pack('>I',len(r)+8)+r)
