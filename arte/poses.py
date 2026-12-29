"""Refaz só as poses montadas de movimento.py, sem precisar das gravações: troca essas entradas em amostra/arte/mov.bin.
uso: python3 poses.py <humanoid_CMU_V2020.xml> [nomes]   (sem nomes: todas)"""
import sys,re,os,json,struct,numpy as np
A=os.path.dirname(os.path.abspath(__file__));t=open(A+'/movimento.py').read();quer=sys.argv[2:]
t=re.sub(r"H=h5py\.File\(sys\.argv\[1\],'r'\)","H=None",t);a=t.index("\nciclo('anda'");b=t.index("# ---- poses montadas");c=t.index("\nbuf=bytearray()")
sys.argv=['',''  ,sys.argv[1]];__file__=A+'/movimento.py';exec(t[:a]+'\n'+t[b:c])
p=f'{SAI}/mov.bin';b=open(p,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=bytearray(b[4+n:])
for k,c in CL.items():
    if quer and k not in quer:continue
    e=h['c'].get(k);q=np.round(c['q']*32767).astype('<i2').tobytes();o=c['p'].astype('<f4').tobytes();
    if not e or e['n']!=len(c['q']):# pose nova: entra no fim do arquivo
        i=len(B);B+=q;j=len(B);B+=o;h['c'][k]=dict(n=len(c['q']),l=c['laco'],v=c['vel'],q=i,p=j);continue
    e['l']=c['laco'];B[e['q']:e['q']+len(q)]=q;B[e['p']:e['p']+len(o)]=o
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(p,'wb').write(struct.pack('<I',len(j))+j+B)
