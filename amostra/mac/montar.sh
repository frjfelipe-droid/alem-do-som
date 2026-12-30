#!/bin/bash
# faz o NEBULON.pkg para Mac (chip Apple e Intel) a partir de um jogo já montado:
#   ZIG="python -m ziglang" ASSINA=rcodesign bash mac/montar.sh pasta_do_jogo pasta_de_saida [versao]
# ZIG vem de "pip install ziglang"; ASSINA vem de "cargo install apple-codesign". Pillow é preciso para o ícone.
set -e; J=$(realpath "$1"); mkdir -p "$2"; O=$(realpath "$2"); V=${3:-1.0.0}; cd "$(dirname "$0")"
for a in aarch64 x86_64; do $ZIG cc -target $a-macos.12.0 -O2 -s programa.c -o "$O/$a"; done
A="$O/$V/NEBULON.app"; [ -e "$A" ] && { echo "já existe: $A"; exit 1; }; mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources/jogo"
sed "s/VERSAO/$V/g" Info.plist > "$A/Contents/Info.plist"; printf 'APPL????' > "$A/Contents/PkgInfo"
# sem a lista de download nem o guarda de página: aqui o jogo já está inteiro no aparelho
(cd "$J" && tar cf - --exclude=./arquivos.json --exclude=./sw.js --exclude='*.pkg' .) | tar xf - -C "$A/Contents/Resources/jogo"
chmod -R u=rwX,go=rX "$A"; python3 junta.py "$A" "$O/aarch64" "$O/x86_64" ../comum/icone512.png
"$ASSINA" sign "$A" > "$O/assina.log" 2>&1 || { tail -5 "$O/assina.log"; exit 1; }
python3 pkg.py "$A" "$O/NEBULON.pkg" "$V"
