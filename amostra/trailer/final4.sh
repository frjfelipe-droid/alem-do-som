export P=fi RES=1600x680 ESC=1 CADA=1 FPS=25 SG=1400 T=$1
{ echo "ANTES=$T/remate.js G=sk1 K=1 DUR=3 bash $T/w.sh rem3"
echo "ANTES=$T/remate.js G=b5 K=1 DUR=2.4 bash $T/w.sh rem4"
echo "FF=45 ALVO='Eu te amo. Vai' ESP=4.4 DUR=2.4 bash $T/x.sh amo"
echo "ANTES=$T/remate.js G=sk1 LUTA=1 K=2 POR='A.E.golpe=i%9<3?1:0' ESP=0 DUR=2.4 bash $T/w.sh luta2"; } | xargs -d '\n' -P 3 -I{} bash -c "{}"
