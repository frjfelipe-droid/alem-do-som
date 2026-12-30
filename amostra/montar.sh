#!/bin/bash
# monta a amostra em amostra/site (precisa de three@0.170 e esbuild; MODS=<node_modules>)
set -e; cd "$(dirname "$0")"; mkdir -p site/arte; NODE_PATH="$MODS" "$MODS/.bin/esbuild" src/main.js --bundle --minify --format=esm --target=safari16 --outfile=site/jogo.js --log-level=warning
mkdir -p site/dlc; "$MODS/.bin/esbuild" dlc/voolivre.js --minify --format=esm --target=safari16 --outfile=site/dlc/voolivre.js --log-level=warning; cp dlc/filhos.bin site/dlc/; cp arte/* site/arte/; python3 comum/pagina.py pagina.html site/index.html
python3 comum/lista.py site
du -sh site | cut -f1
