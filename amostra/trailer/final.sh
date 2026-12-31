export P=fi RES=1600x680 ESC=1 CADA=1 FPS=25 SG=1400 T=$1
K='const K=(f,l,a)=>{const h=A.H.p,v=A.H.v,s=Math.sin(A.H.rumo),c=Math.cos(A.H.rumo),d=1/25;A.fixa=[h.x+v.x*d+s*f+c*l,h.y+v.y*d+a,h.z+v.z*d+c*f-s*l,h.x+v.x*d,h.y+v.y*d+.4,h.z+v.z*d]};'
x(){ echo "FF=$2 ALVO='$3' ESP=$4 DUR=$5 bash $T/x.sh $1"; }
{ echo "ANTES=$T/ceu.js X='&intro' ESP=1.6 DUR=14.4 bash $T/w.sh menu"
x campus 0 'Capítulo 1' 1.6 3
x lindo 2 'É lindo' .3 2.4
x nasce 2 'Isso não é luz' 2.0 3
x buraco 4 'Um buraco negro' 3.3 1.8
x queda 5 'Por que eu não estou queimando' .8 1.8
x planta 8 'terra beber' .3 2.4
echo "ANTES=$T/voa.js VO=0,12,-200,0,55 PRE='passa(30,()=>{__A.E.voa=1})' POR='A.E.voa=1;${K}K(3.2-i*.055,1.6-i*.02,.5)' DUR=2.4 bash $T/w.sh noitefre"
x vale 24 'Eu não escuto nada' .3 2.4
x zcara 28 'Eu também estava perto da máquina' .3 2.4
x ceifa 30 'juntas das pernas' 3.7 1.8
x rainha 36 'Rainha|colmeia' .3 1.8
x prom 43 'Promete que volta' .1 3.6
x aug 45 'por quem voltar. Olha' .1 3.6
x lev 45 'ele se levantou' .3 2.4
echo "ANTES=$T/remate.js G=sk1 K=0 DUR=2.4 bash $T/w.sh rem1"
echo "ANTES=$T/remate.js G=b3 K=2 DUR=2.4 bash $T/w.sh rem2"
echo "ANTES=$T/remate.js G=sk1 LUTA=1 K=1 POR='A.E.golpe=i%9<3?1:0' ESP=.4 DUR=2.4 bash $T/w.sh luta"
echo "DIA_=1 ANTES=$T/voa.js VO=206,30,180,3.14159,60 PRE='passa(40,()=>{__A.E.voa=1})' POR='A.E.voa=1;${K}K(3.4-i*.05,-1.8+i*.02,.5)' DUR=2.4 bash $T/w.sh diafre"
echo "ANTES=$T/voa.js VO=0,14,-150,0,60 POR='A.E.voa=1' DUR=1.2 bash $T/w.sh noitevoo"
echo "ANTES=$T/furo.js K=0 PRE='passa(24,()=>{__A.E.voa=1})' POR='A.E.voa=1' DUR=3.6 bash $T/w.sh furo"
x vai 47 'VAI, NEBULON' .4 2.4
echo "FF=43 MI=6 ALVO='Vinte anos ensaiando uma' ESP=.3 DUR=1.8 bash $T/x.sh regente"; } | xargs -d '\n' -P 3 -I{} bash -c "{}"
