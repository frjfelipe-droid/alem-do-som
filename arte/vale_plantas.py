# plantas em pé (milho, girassol, trigo, capim, samambaia, flores, café, taboa) e a palmeira, tiradas de fonte/arte/mundo.bin -> amostra/arte/vale.bin
import struct,json,os
D=os.path.dirname(os.path.abspath(__file__))+'/../';b=open(D+'fonte/arte/mundo.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=b[4+n:];s=bytearray();H={}
def put(x):
    while len(s)%4:s.append(0)
    k=len(s);s.extend(x);return k
for k in('plantas','folhas'):o,l=h['t'][k];H[k]=[put(B[o:o+l]),l]
m=dict(h['m']['palmeira']);nv=m['nv']
for k,t in(('p',6),('n',3),('u',4),('a',1),('i',0)):m[k]=put(B[m[k]:m[k]+(nv*t if t else m['ni']*2)])
H['palmeira']=m;j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(D+'amostra/arte/vale.bin','wb').write(struct.pack('<I',len(j))+j+s);print(H,len(s))
