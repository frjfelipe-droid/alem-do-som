. /tmp/claude-0/s/508275340223/scratchpad/e
n=$1; mkdir -p $S/tr/$P/$n
export SEG=${SG:-400} SITE=$PWD/site
if [ -n "$DIA_" ]; then EXTRA="$EXTRA" timeout 1500 node dia/testes/ver.cjs $RES $S/tr/$P/$n/ testes/trailer.js; else LS='{"fantasma-historia2":"15"}' GENTE=14 EXTRA="&esc=${ESC:-1}$X" timeout 1500 node testes/livre.cjs $RES $S/tr/$P/$n/ testes/trailer.js; fi > $S/tr/$P/$n.txt 2>&1
