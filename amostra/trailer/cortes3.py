# lista do trailer do dono: (quadros, cena, primeiro quadro, pasta). None é tela preta; texto em T. Usada por monta3.py e musica3.py
V='f3';O='fi2k'
C=[('p0',25,None,0,V),('chao',238,'chao',0,V),('a1',68,None,0,V),('mao',205,'mao',0,V),('a2',62,None,0,V),('idosos',142,'idosos',0,V),('ruina',165,'ruina',0,V),('c1',88,'cerco',0,V),
('ronin',66,'v_ronin',24,V),('brasa',66,'v_brasa',24,V),('justo',66,'v_justo',24,V),('zangao',66,'v_zangao',24,V),('masc',66,'v_masc',24,V),('regente',66,'v_regente',24,V),('senti',66,'v_senti',24,V),('c2',80,'cerco',88,V),('p1',45,None,0,V),
('correm',250,'correm',0,V),('a3',78,None,0,V),('abracos',168,'abracos',0,V),('treino',118,'treino',0,V),('amigos',118,'amigos',0,V),('a4',64,None,0,V),
('chegam',128,'chegam',0,V),('luta',48,'luta2',0,O),('ceifa',45,'ceifa2',0,O),('raj',52,'raj',4,O),('sent',45,'sentcu',0,O),('soco',60,'rem4',0,O),('c3',80,'cerco',168,V),('a5',62,None,0,V),
('fazenda',62,'l_fazenda',0,V),('campus',62,'l_campus',0,V),('campo',62,'l_campo',0,V),('vila',62,'l_vila',0,V),('represa',62,'l_represa',0,V),('cidade',62,'l_cidade',0,V),('telhado',248,'telhado',0,V),('a6',78,None,0,V),
('c4',212,'cerco',248,V),('p2',30,None,0,V),('menu',360,'menu',0,O)]
I={};N=0
for k,l,*_ in C:I[k]=N;N+=l
L={k:l for k,l,*_ in C}
