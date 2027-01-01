# uma cena de cenas.js: P=pasta RES=LxA CADA=n bash c.sh cena segundos
. /tmp/claude-0/s/508275340223/scratchpad/e
n=$1; mkdir -p $S/tr/$P/$n
case $n in v_*) [ "$P" = f3 ] && { I0=24; set -- $n 2.72; };; a_*) [ "$P" = f3 ] && { I0=20; set -- $n 2.72; };; esac
export CENA=$n FPS=25 DUR=$2 ANTES=trailer/cena.js SEG=${SG:-6900} ABRE=600000 SITE=${SITE:-$S/vr/site25} POR="A.H.semMarca=1;QQ(i+${I0:-0})"
LS='{"fantasma-historia2":"15"}' GENTE=2 EXTRA="&esc=${ESC:-1}$X" timeout 7000 node testes/livre.cjs $RES $S/tr/$P/$n/ testes/trailer.js > $S/tr/$P/$n.txt 2>&1
