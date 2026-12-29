# Elenco: cada pessoa é uma mistura original de formas da base CC0.
C,F_,S_='caucasian','african','asian'
def R(c=0,f=0,a=0):return{k:v for k,v in((C,c),(F_,f),(S_,a)) if v}
PELE=dict(clara=(222,178,154),rosada=(222,170,148),media=(196,148,118),morena=(158,110,82),negra=(104,70,53))
COR=dict(preto=(26,22,21),castanho=(70,46,32),grisalho=(142,139,136),branco=(214,212,208),ruivo=(120,58,30),loiro=(176,140,92))
J='male_casualsuit05';CA='male_casualsuit03';CB='male_casualsuit01';TM='male_casualsuit04';TL='male_casualsuit02';TF='female_casualsuit01';BL='female_elegantsuit01';VE='wdg_mycenaean_tunic';MA='male_worksuit01';TE='male_elegantsuit01'
E={
'davi':dict(g=1,id=.47,musc=.62,peso=.45,alt=.62,raca=R(.62,.23,.15),pele='media',cab='short02',cor='preto',sob='eyebrow012',olho='brown',barba=.18,roupa=J,c1=(38,62,96),c2=(150,152,152),c3=(38,48,70),sap='shoes06',cs=(66,62,60),
  alvos={'chin/chin-width-incr':.35,'chin/chin-height-incr':.2,'nose/nose-hump-incr':.15,'head/head-square':.25,'forehead/forehead-scale-vert-incr':.1}),
'augusto':dict(g=1,id=.93,musc=.42,peso=.55,alt=.52,raca=R(1),pele='rosada',cab='short04',cor='branco',sob='eyebrow011',olho='blue',bigode=1,oculos=1,roupa=CA,c1=(112,88,62),pad='xadrez',cp=(66,52,40),c3=(92,82,68),sap='shoes03',cs=(78,54,38),
  alvos={'nose/nose-volume-incr':.4,'ears/l-ear-scale-incr':.3,'ears/r-ear-scale-incr':.3}),
'helena':dict(g=0,id=.86,musc=.4,peso=.58,alt=.4,raca=R(1),pele='clara',cab='rehmanpolanski_hair_bun_brown',cor='grisalho',sob='eyebrow002',olho='green',roupa=BL,c1=(140,164,186),pad='flor',cp=(232,216,204),c3=(88,78,96),sap='shoes02',cs=(60,48,44),alvos={'cheek/l-cheek-volume-incr':.3,'cheek/r-cheek-volume-incr':.3}),
'zefa':dict(g=0,id=.9,musc=.4,peso=.8,alt=.35,raca=R(.1,.9),pele='negra',crespo=.20,cor='branco',sob='eyebrow003',olho='darkbrown',roupa=VE,c1=(168,52,44),pad='bolinha',cp=(238,226,206),sap='shoes02',cs=(70,40,34),alvos={}),
'nilo':dict(g=1,id=.92,musc=.45,peso=.68,alt=.5,raca=R(.5,.5),pele='morena',cab=None,cor='branco',sob='eyebrow011',olho='darkbrown',barba=1,roupa=TM,c1=(214,214,208),pad='listra',cp=(44,66,104),c3=(62,72,92),sap='shoes03',cs=(70,52,40),alvos={'nose/nose-scale-horiz-incr':.4}),
'iracema':dict(g=0,id=.96,musc=.35,peso=.45,alt=.3,raca=R(.5,.1,.4),pele='media',cab='toigo_curled_under_bob',cor='branco',sob='eyebrow002',olho='brown',oculos=1,roupa=VE,c1=(126,96,142),pad='flor',cp=(232,214,232),sap='shoes02',cs=(54,44,52),alvos={}),
'tiao':dict(g=1,id=.84,musc=.6,peso=.5,alt=.6,raca=R(0,1),pele='negra',crespo=.06,cor='grisalho',sob='eyebrow011',olho='darkbrown',barba=.8,roupa=MA,c1=(196,176,140),c3=(70,84,112),sap='shoes03',cs=(62,44,34),alvos={}),
'marlene':dict(g=0,id=.72,musc=.45,peso=.5,alt=.45,raca=R(1),pele='clara',cab='toigo_blunt_bob_with_bangs',cor='ruivo',sob='eyebrow005',olho='green',oculos=1,roupa=BL,c1=(58,118,112),c3=(58,58,64),sap='shoes02',cs=(40,38,40),alvos={'head/head-oval':.3}),
'osvaldo':dict(g=1,id=.97,musc=.35,peso=.42,alt=.45,raca=R(1),pele='clara',cab='short04',cor='branco',sob='eyebrow011',olho='grey',roupa=TE,c1=(84,92,108),sap='shoes03',cs=(40,34,32),alvos={'nose/nose-hump-incr':.5,'ears/l-ear-scale-incr':.5,'ears/r-ear-scale-incr':.5}),
'caio':dict(g=1,id=.46,musc=.6,peso=.5,alt=.66,raca=R(0,1),pele='negra',crespo=.15,cor='preto',sob='eyebrow008',olho='darkbrown',roupa=TM,c1=(214,150,44),pad='listra',cp=(54,52,56),c3=(70,78,92),sap='shoes06',cs=(190,186,180),alvos={}),
'livia':dict(g=0,id=.45,musc=.5,peso=.45,alt=.55,raca=R(.5,.35,.15),pele='morena',cab='long01',cor='castanho',sob='eyebrow004',olho='brownlight',roupa=TF,c1=(178,54,64),c3=(56,72,104),sap='shoes06',cs=(214,210,204),alvos={}),
'rui':dict(g=1,id=.68,musc=.45,peso=.5,alt=.55,raca=R(1),pele='clara',cab='short04',cor='grisalho',sob='eyebrow011',olho='brown',oculos=1,barba=.25,roupa=J,c1=(222,224,226),c2=(86,112,146),c3=(62,62,68),jaleco=1,sap='shoes03',cs=(46,38,36),alvos={'nose/nose-scale-vert-incr':.2}),
'marina':dict(g=0,id=.56,musc=.5,peso=.45,alt=.55,raca=R(.6,.2,.2),pele='media',cab='elvs_reverse_french_braid_bun',cor='preto',sob='eyebrow004',olho='darkbrown',roupa=J,c1=(222,224,226),c2=(140,52,72),c3=(54,54,62),jaleco=1,sap='shoes02',cs=(40,36,38),alvos={}),
'est1':dict(g=0,id=.44,musc=.5,peso=.45,alt=.5,raca=R(1),pele='clara',cab='toigo_inverted_bob',cor='ruivo',sob='eyebrow005',olho='bluegreen',roupa=TF,c1=(64,128,104),pad='listra',cp=(226,222,206),c3=(66,74,92),sap='shoes06',cs=(206,200,194),alvos={}),
'est2':dict(g=1,id=.45,musc=.5,peso=.5,alt=.6,raca=R(1),pele='clara',cab='culturalibre_hair_02',cor='castanho',sob='eyebrow012',olho='brownlight',roupa=CA,c1=(156,58,52),pad='xadrez',cp=(48,38,42),c3=(60,68,86),sap='shoes06',cs=(80,74,70),alvos={'nose/nose-volume-incr':.3}),
'est3':dict(g=0,id=.45,musc=.5,peso=.55,alt=.45,raca=R(0,1),pele='negra',cab='elvs_french_braid_variation',cor='preto',sob='eyebrow003',olho='darkbrown',roupa=TL,c1=(206,168,58),c3=(48,50,62),sap='shoes06',cs=(222,218,212),alvos={}),
'crianca':dict(g=1,id=.24,musc=.5,peso=.5,alt=.5,raca=R(.6,.4),pele='morena',cab='short02',cor='preto',sob='eyebrow002',olho='darkbrown',roupa=TM,c1=(76,140,190),c3=(74,82,102),sap='shoes06',cs=(196,60,54),alvos={}),
'zangao':dict(g=1,id=.78,musc=.52,peso=.42,alt=.78,raca=R(1),pele='clara',cab='short04',cor='grisalho',sob='eyebrow012',olho='brownlight',barba=.55,roupa=J,c1=(30,27,24),c2=(206,142,34),c3=(24,22,24),jaleco=1,sap='shoes03',cs=(26,22,20),alvos={'nose/nose-hump-incr':.45,'nose/nose-scale-vert-incr':.3}),
'escola':dict(base='davi',roupa=TM,c1=(226,229,233),c3=(34,42,64),sap='shoes06',cs=(38,40,46)),# uniforme da troca de roupa
'fant':dict(base='davi',traje=1),
}
