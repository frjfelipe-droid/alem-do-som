# Endireita os movimentos gravados: pescoço e cabeça alinhados, coluna ereta, joelhos quase esticados em quem está parado.
# uso: python3 endireita.py   (roda depois de movimento.py e poses.py; mexe em amostra/arte/mov.bin uma vez só, marca 'reto')
import os,json,struct,numpy as np
from scipy.spatial.transform import Rotation as R
D=os.path.dirname(os.path.abspath(__file__));A=D+'/../amostra/arte/';NB=21;PAI=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,15,0,17,18,19]
b=open(A+'fant.bin','rb').read();n=struct.unpack('<I',b[:4])[0];J=np.array(json.loads(b[4:4+n])['j'])
b=open(A+'mov.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=bytearray(b[4+n:])
if h.get('reto'):raise SystemExit('já está reto')
GRAV=['anda','anda2','anda3','trota','corre','parado','parado2','salta','pousa','agacha']
def media(r):return r.mean()
def fk(Q,pos):
    W=[Q[0]];P=[pos]
    for i in range(1,NB):p=PAI[i];W.append(W[p]*Q[i]);P.append(P[p]+W[p].apply(J[i]-J[p]))
    return W,P
def pitch(r):f=r.apply([0,0,1]);return np.degrees(np.arctan2(-f[...,1],np.hypot(f[...,0],f[...,2])))
def esc(r,k):return R.from_rotvec(r.as_rotvec()*k)
def ex(g):return R.from_rotvec(np.multiply.outer(np.radians(g),[1.,0,0]))
for k,c in h['c'].items():
    q=np.frombuffer(bytes(B[c['q']:c['q']+c['n']*NB*8]),np.int16).reshape(c['n'],NB,4)/32767.;pos=np.frombuffer(bytes(B[c['p']:c['p']+c['n']*12]),np.float32).reshape(-1,3).astype(float).copy()
    Q=[R.from_quat(q[:,i]) for i in range(NB)];W0,P0=fk(Q,pos)
    if k in GRAV:
        base=[0,0];par=k.startswith('parado')
        # coluna: tira a torção e a queda de lado médias; inclinação para a frente só onde o corpo corre
        at={'parado':[1,1],'parado2':[1,1],'anda':[1.5,1.5],'anda2':[1.5,1.5],'anda3':[1.5,1.5],'trota':[3,3],'corre':[5,4],'salta':[4,3],'pousa':[8,6],'agacha':[8,6]}[k]
        braco=[W0[5],W0[9]]
        for i,a in((1,at[0]),(2,at[1])):m=media(Q[i]);Q[i]=ex(a)*esc(m.inv()*Q[i],.8)
        mq=media(Q[0]);e=mq.as_euler('YXZ',degrees=True);Q[0]=R.from_euler('YXZ',[e[0]*(0 if par else 1),e[1]*.4,0],degrees=True)*(mq.inv()*Q[0])
        W,_=fk(Q,pos);cp=pitch(media(W[2]));al=(3 if par else 4)-cp;al=np.clip(al,-22,14)
        for i,f in((3,.45),(4,.55)):m=media(Q[i]);Q[i]=ex(al*f)*esc(m.inv()*Q[i],.55)
        W,P=fk(Q,pos)
        # braços soltos do lado do corpo: mantém o balanço no espaço do mundo
        for s,o in((0,5),(1,9)) if not par else ():m=(W[2].inv()*braco[s]);Q[o]=esc(media(m).inv()*m,.8);u=media(Q[o])
        W,P=fk(Q,pos)
        if par:
            # pernas: sobe o quadril até quase esticar e repõe os tornozelos no lugar por dois ossos
            T=[(13,14,15,16),(17,18,19,20)];L=[(np.linalg.norm(J[b_]-J[a]),np.linalg.norm(J[c_]-J[b_])) for a,b_,c_,_ in T]
            tor=[P0[t[2]].copy() for t in T]
            for i,t in enumerate(T):# pés sob o quadril, virados um pouco para fora
                sx=1 if i==0 else -1;tor[i][:,0]=sx*.105+(tor[i][:,0]-tor[i][:,0].mean())*.4;tor[i][:,2]=(.02 if i==0 else -.03)+(tor[i][:,2]-tor[i][:,2].mean())*.4;tor[i][:,1]=J[t[2]][1]
            pos[:,0]=(pos[:,0]-pos[:,0].mean())*.5;pos[:,2]=(pos[:,2]-pos[:,2].mean())*.5
            for f in range(c['n']):
                def falta(y):
                    r=9
                    for i,t in enumerate(T):x=np.array([pos[f,0],y,pos[f,2]])+Q[0][f].apply(J[t[0]]-J[0]);r=min(r,sum(L[i])*.9965-np.linalg.norm(x-tor[i][f]))
                    return r
                lo,hi=.6,1.2
                for _ in range(24):
                    m=(lo+hi)/2
                    if falta(m)>0:lo=m
                    else:hi=m
                pos[f,1]=lo
            W,P=fk(Q,pos);NQ={i:[] for t in T for i in t}
            for f in range(c['n']):
                for i,t in enumerate(T):
                    a=pos[f]+Q[0][f].apply(J[t[0]]-J[0]);d=tor[i][f]-a;dl=np.linalg.norm(d);u=d/dl;l1,l2=L[i];ca=np.clip((l1*l1+dl*dl-l2*l2)/(2*l1*dl),-1,1);pl=np.array([.12*(1 if i==0 else -1),0,1.]);pl-=u*(pl@u);pl/=np.linalg.norm(pl);jo=a+u*l1*ca+pl*l1*np.sqrt(1-ca*ca)
                    def base_(y,z):y=y/np.linalg.norm(y);z=z-y*(z@y);z/=np.linalg.norm(z);return R.from_matrix(np.stack([np.cross(y,z),y,z],1))
                    r1=base_(J[t[1]]-J[t[0]],np.array([0,0,1.]));r2=base_(J[t[2]]-J[t[1]],np.array([0,0,1.]))
                    w1=base_(jo-a,pl)*r1.inv();w2=base_(tor[i][f]-jo,pl)*r2.inv();w3=R.from_euler('y',9*(1 if i==0 else -1),degrees=True)
                    NQ[t[0]].append((Q[0][f].inv()*w1).as_quat());NQ[t[1]].append((w1.inv()*w2).as_quat());NQ[t[2]].append((w2.inv()*w3).as_quat());NQ[t[3]].append([0,0,0,1])
            for i,v in NQ.items():Q[i]=R.from_quat(np.array(v))
            for e_ in(7,11) if k=='parado' else ():m=media(Q[e_]);Q[e_]=esc(m,.62)*(m.inv()*Q[e_])
            if k=='parado':BRP=[Q[i] for i in range(5,13)]
            else:# parado2: braços do outro parado, para não ficar com um braço esticado à toa
                for i in range(8):q_=BRP[i].as_quat();u_=np.linspace(0,len(q_),c['n'],endpoint=False);a_=q_[u_.astype(int)];b_=q_[(u_.astype(int)+1)%len(q_)];b_=b_*np.sign((a_*b_).sum(-1,keepdims=True)+1e-9);f_=(u_%1)[:,None];Q[5+i]=R.from_quat(a_*(1-f_)+b_*f_)
    else:
        # poses montadas: cabeça dobrada demais passa parte da curva para as costas, com os braços no mesmo lugar
        W,_=fk(Q,pos);r=(W[2].inv()*W[4]);p_=r.as_euler('YXZ',degrees=True)[:,1];ex_=np.where(p_<-30,p_+30,np.where(p_>24,p_-24,0))
        if np.abs(ex_).max()>1:
            br=[W[5],W[9]];Q[1]=Q[1]*ex(ex_*.35);Q[2]=Q[2]*ex(ex_*.35);W2,_=fk(Q,pos);al=W[2]*r;loc=W2[2].inv()*al;v=loc.as_rotvec();Q[3]=R.from_rotvec(v*.45);Q[4]=Q[3].inv()*loc
            W2,_=fk(Q,pos);Q[5]=W2[2].inv()*br[0];Q[9]=W2[2].inv()*br[1]
        else:v=r.as_rotvec();Q[3]=R.from_rotvec(v*.45);Q[4]=Q[3].inv()*r
    o=np.stack([x.as_quat() for x in Q],1)
    for f in range(1,len(o)):o[f]*=np.where((o[f]*o[f-1]).sum(-1,keepdims=True)<0,-1,1)
    B[c['q']:c['q']+c['n']*NB*8]=np.round(o*32767).astype(np.int16).tobytes();B[c['p']:c['p']+c['n']*12]=pos.astype(np.float32).tobytes()
    if k in GRAV:W,P=fk(Q,pos);print(f"{k:8s} pescoço {pitch(media(W[3])):.0f} cabeça {pitch(media(W[4])):.0f} peito {pitch(media(W[2])):.0f} quadril {pos[:,1].mean():.3f}")
h['reto']=1;t=json.dumps(h,separators=(',',':')).encode();t+=b' '*((-(4+len(t)))%4 if (4+n)%4==0 else 0);open(A+'mov.bin','wb').write(struct.pack('<I',len(t))+t+bytes(B))
