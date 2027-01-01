# lista do trailer com narração: (chave, quadros, cena, primeiro quadro, pasta). Câmera sempre parada, corte no compasso (15 quadros = 1 tempo)
import os
G=os.environ.get('NOVAS','g4');V='f3';O='fi2k'
C=[('p0',20,None,0,G),('ch1',60,'chao',4,G),('ch2',60,'chao',70,G),('ch3',65,'chao',150,G),('k1',32,None,0,G),('m1',66,'mao',7,G),('m2',62,'mao',76,G),('k2',10,None,0,G),
('id',80,'idosos',20,G),('ru',70,'ruina',60,V),('c1',55,'cerco',20,G),
('ronin',45,'v_ronin',0,G),('brasa',45,'v_brasa',0,G),('justo',45,'v_justo',0,G),('zangao',45,'v_zangao',0,G),('masc',45,'v_masc',0,G),('regente',45,'v_regente',0,G),('senti',45,'v_senti',0,G),('c2',45,'cerco',160,G),('k3',25,None,0,G),
('r1',45,'correm',0,G),('r2',36,'correm',152,G),('r3',56,'correm',199,G),('ab1',58,'abracos',0,G),('ab2',50,'abracos',62,G),('ab3',42,'abracos',122,G),('tr',50,'treino',10,G),('am',54,'amigos',20,G),('k4',15,None,0,G),
('cg1',74,'chegam',4,G),('cg2',36,'chegam',82,G),('sam',45,'a_sam',0,G),('neb',45,'a_neb',0,G),('sent',30,'a_sam',45,G),('soco',60,'soco',0,G),('c3',90,'cerco2',20,G),('k5',14,None,0,G),
('fazenda',36,'l_fazenda',0,G),('campus',34,'l_campus',0,G),('campo',34,'l_campo',0,G),('vila',34,'l_vila',0,G),('represa',34,'l_represa',0,G),('cidade',34,'l_cidade',0,G),('tel',50,'telhado',20,'g5'),('tel2',70,'telhado',70,G),('k6',18,None,0,G),
('c4',180,'cerco2',130,G),('k7',16,None,0,G),('menu',330,'menu',30,O)]
I={};N=0
for k,l,*_ in C:I[k]=N;N+=l
L={k:l for k,l,*_ in C}
# narração do dono: (início e fim no arquivo dele, quadro em que entra, legenda)
VO=[(0,3.24,I['m1']+6,'Todo poder tem um preço'),(3.26,5.62,I['ab1']+6,'mas temos que ter esperança'),(5.66,7.48,I['cg1']+10,'porque, em tempos difíceis,'),(7.49,11.25,I['c3']+4,'precisamos encontrar força para seguir em frente'),
(11.28,14.95,I['fazenda']+6,'Juntos, somos mais fortes'),(14.97,18.58,I['fazenda']+108,'Juntos, podemos vencer o impossível'),(18.59,21.93,I['c4']+4,'porque todos sabem quem eu sou'),(21.95,26,I['menu']+22,'e eu sei quem eu sou')]
if __name__=='__main__':
    print(N,N/25);print(I)
    S=os.environ['S']
    for k,l,s,o,p in C:
        if s:
            f=sum(not os.path.exists(f'{S}/tr/{p}/{s}/{i:04d}.jpg') for i in range(o,o+l))
            if f:print('falta',k,s,f,'de',l)
