#!/usr/bin/env python3
"""Troca o laço 'transito' de amostra/arte/sons.bin pela gravação de rua enviada pelo dono (Pixabay, freesound_community, uso livre).
Uso: python3 -I arte/som_rua.py GRAVACAO.mp3   (rodar depois de sons.py, se ele for refeito)"""
import sys,os,subprocess,json,struct,tempfile
import numpy as np
R=24000;AQ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','amostra','arte','sons.bin')
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar',str(R),'-af','highpass=f=45','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
x=x[int(1.5*R):int(42*R)]
# os carros passam bem mais alto que o fundo: aproxima os dois sem tirar a vida
j=int(1.2*R);w=np.hanning(j);w/=w.sum();e=np.sqrt(np.convolve((x**2).mean(1),w,'same')+1e-9);x*=((e/e.mean())**-.55)[:,None]
C=int(3.5*R);L=len(x)-C;y=x[:L].copy();t=np.linspace(0,1,C)[:,None];y[:C]=y[:C]*np.sin(t*np.pi/2)+x[L:]*np.cos(t*np.pi/2)
y*=.12/np.sqrt((y**2).mean());y=np.where(np.abs(y)>.5,np.sign(y)*(.5+.4*np.tanh((np.abs(y)-.5)/.4)),y)
with tempfile.TemporaryDirectory() as d:
    p=d+'/a.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1',p],input=np.concatenate([y,y[:int(.25*R)]]).astype(np.float32).tobytes(),check=True);novo=open(p,'rb').read()
b=open(AQ,'rb').read();n=struct.unpack('<I',b[:4])[0];I=json.loads(b[4:4+n]);b=b[4+n:];D=b'';J={}
for k,v in I.items():
    q=novo if k=='transito' else b[v[0]:v[0]+v[1]];J[k]=[len(D),len(q)]+([round(L/R,5)] if k=='transito' else v[2:]);D+=q
h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(AQ,'wb').write(struct.pack('<I',len(h))+h+D);print('laço',round(L/R,1),'s',len(novo)//1024,'KB; pacote',round(len(D)/1e6,2),'MB')
