#!/bin/bash
# monta a amostra em amostra/site (precisa de three@0.170 e esbuild; MODS=<node_modules>)
set -e; cd "$(dirname "$0")"; mkdir -p site/arte; NODE_PATH="$MODS" "$MODS/.bin/esbuild" src/main.js --bundle --minify --format=esm --target=safari16 --outfile=site/jogo.js --log-level=warning
mkdir -p site/dlc; "$MODS/.bin/esbuild" dlc/voolivre.js --minify --format=esm --target=safari16 --outfile=site/dlc/voolivre.js --log-level=warning; cp dlc/filhos.bin site/dlc/; cp arte/* site/arte/; python3 - <<'P'
import base64
s=open('pagina.html').read()
for k in('500','700'):s=s.replace('FONTE'+k,'data:font/woff2;base64,'+base64.b64encode(open(f'../fonte/libs/saira-semi-condensed-latin-{k}-normal.woff2','rb').read()).decode())
open('site/index.html','w').write(s)
P
du -sh site | cut -f1
