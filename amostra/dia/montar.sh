#!/bin/bash
# monta a cidade de dia em amostra/site/dia (depois de amostra/montar.sh; precisa também de @dimforge/rapier3d-compat@0.14)
set -e; cd "$(dirname "$0")"; O=${SAIDA:-../site/dia}; mkdir -p "$O/arte"; NODE_PATH="$MODS" "$MODS/.bin/esbuild" src/main.js --bundle --minify --format=esm --target=safari16 --outfile="$O/jogo.js" --log-level=warning; cp arte/* "$O/arte/"; cp CREDITOS.txt "$O/"
# modelo do Rubro: se houver assets/spider.glb, a página usa; senão, o boneco articulado
mkdir -p "$O/assets"; rm -f "$O/assets/spider.glb"; G=${GLB:-assets/spider.glb}; J='{"glb":""}'; if [ -f "$G" ]; then cp "$G" "$O/assets/spider.glb"; J='{"glb":"dia/assets/spider.glb"}'; [ -f assets/modelo.json ] && J=$(cat assets/modelo.json); fi; echo "$J" > "$O/assets/modelo.json"
O="$O" python3 - <<'P'
import base64,os
s=open('pagina.html').read()
for k in('500','700'):s=s.replace('FONTE'+k,'data:font/woff2;base64,'+base64.b64encode(open(f'../../fonte/libs/saira-semi-condensed-latin-{k}-normal.woff2','rb').read()).decode())
open(os.environ['O']+'/index.html','w').write(s)
P
du -sh "$O" | cut -f1
