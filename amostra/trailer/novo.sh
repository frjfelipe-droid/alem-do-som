# tomadas do trailer com a câmera firme: novo.sh pasta LxA cada [só estes nomes, separados por |]
. /tmp/claude-0/s/508275340223/scratchpad/e
export P=$1 RES=$2 CADA=$3 ESC=1 FPS=25 SG=6900 ABRE=600000 SITE=${SITE:-$S/vr/site6} T=$S/tr
Q=${4:-.}
K='const K=(f,l,a)=>{const s=window.SK||(window.SK={r:A.H.rumo});s.g=[f,l,a];A.fixa=dt=>{const h=A.H.p;s.r+=Math.atan2(Math.sin(A.H.rumo-s.r),Math.cos(A.H.rumo-s.r))*(1-Math.exp(-3*dt));const[f,l,a]=s.g,S=Math.sin(s.r),c=Math.cos(s.r);return[h.x+S*f+c*l,h.y+a,h.z+c*f-S*l,h.x,h.y+.95,h.z]}};'
x(){ echo "FF=$2 ALVO='$3' ESP=$4 DUR=$5 bash $T/x.sh $1"; }
{ x campus 0 'Capítulo 1' 1.6 3
x lindo 2 'É lindo' .3 2.4
x nasce 2 'Isso não é luz' 2.0 3
x buraco 4 'Um buraco negro' 3.3 1.8
x queda 5 'Por que eu não estou queimando' .8 1.8
x planta 8 'terra beber' .3 2.4
echo "ANTES=$T/voa.js VO=0,12,-200,0,55 PRE='passa(30,()=>{__A.E.voa=1})' POR='A.E.voa=1;${K}K(2.5-i*.014,1.1-i*.022,.35)' DUR=1.8 bash $T/w.sh noitefre"
x vale 24 'Eu não escuto nada' .3 2.4
x zcara 28 'Eu também estava perto da máquina' .3 2.4
echo "FF=30 ALVO='juntas das pernas' ESP=1 DUR=1.8 POR='A.H.semMarca=1;const L=A.VESPAS.filter(e=>e.tipo===\"bomba\"&&!e.morto),c=[0,0,0];for(const e of L){c[0]+=e.p.x/L.length;c[1]+=e.p.y/L.length;c[2]+=e.p.z/L.length}window.CQ||(window.CQ=c);const q=CQ;for(let j=0;j<3;j++)q[j]+=(c[j]-q[j])*.06;const w=-1.2+i*.006,h=window.HQ??(window.HQ=A.chaoEm(c[0]+Math.sin(w)*17,c[2]+Math.cos(w)*17,99).h);A.fixa=[q[0]+Math.sin(w)*17,h+2.2,q[2]+Math.cos(w)*17,q[0],q[1]+2.5,q[2]]' bash $T/x.sh ceifa2"
echo "FF=36 ALVO='Rainha|colmeia' ESP=.3 DUR=1.8 POR='A.H.semMarca=1' bash $T/x.sh rainha"
x prom 43 'Promete que volta' .1 3.6
x aug 45 'por quem voltar. Olha' .1 3.6
echo "FF=45 ALVO='Eu te amo. Vai' ESP=4.4 DUR=2.4 bash $T/x.sh amo"
echo "ANTES=$T/remate.js G=sk1 K=0 DUR=2 bash $T/w.sh rem1"
echo "ANTES=$T/remate.js G=b3 K=2 DUR=2.4 bash $T/w.sh rem2"
echo "ANTES=$T/remate.js G=b3 K=0 DUR=2.6 bash $T/w.sh rem4"
echo "ANTES=$T/remate.js G=sk1 LUTA=1 K=2 POR='A.E.golpe=i%9<3?1:0' ESP=0 DUR=2.4 bash $T/w.sh luta2"
echo "DIA_=1 ANTES=$T/voa.js VO=206,30,180,3.14159,60 PRE='passa(40,()=>{__A.E.voa=1})' POR='A.E.voa=1;${K}K(2.5-i*.014,-1.1+i*.022,.35)' DUR=2.4 bash $T/w.sh diafre"
echo "ANTES=$T/voa.js VO=0,14,-150,0,60 POR='A.E.voa=1' DUR=1.2 bash $T/w.sh noitevoo"
echo "ANTES=$T/furo.js K=0 PRE='passa(24,()=>{__A.E.voa=1})' POR='A.E.voa=1' DUR=3.6 bash $T/w.sh furo"
x vai 47 'VAI, NEBULON' .4 2
echo "FF=43 MI=6 ALVO='Vinte anos ensaiando uma' ESP=.3 DUR=1.8 bash $T/x.sh regente"
echo "FF=43 ANTES=$T/raj.js DUR=2.4 POR='A.H.semMarca=1' bash $T/x.sh raj"
echo "FF=43 ANTES=$T/raj.js DUR=1.8 POR='A.H.semMarca=1;const e=window.EI||(window.EI=A.VESPAS.find(e=>e.modo===\"rajada\")),p=e.p,r=e.at.rv+.45;A.fixa=[p.x+Math.sin(r)*(5-i*.03),.7,p.z+Math.cos(r)*(5-i*.03),p.x,3.0,p.z]' bash $T/x.sh sentcu"
echo "ANTES=$T/ceu.js X='&intro' ESP=1.6 DUR=14.4 bash $T/w.sh menu"; } | grep -E " ($Q)[0-9a-z]*\$" | xargs -d '\n' -P 3 -I{} bash -c "{}"
echo FIM > $S/tr/$P/fim
