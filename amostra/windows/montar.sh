#!/bin/bash
# faz o NEBULON.exe a partir de um jogo já montado (no Linux):  ZIG="python -m ziglang" bash windows/montar.sh pasta_do_jogo pasta_de_saida [versao]
# ZIG vem de "pip install ziglang"; Pillow é preciso para o ícone.
set -e; J=$(realpath "$1"); mkdir -p "$2"; O=$(realpath "$2"); V=${3:-1.0.0}; cd "$(dirname "$0")"
cp programa.c programa.manifest "$O/"; sed "s/VERSAO/$V/g;s/NUMERO/${V//./,},0/g" programa.rc > "$O/programa.rc"; python3 junta.py icone ../comum/icone512.png "$O/icone.ico"
A=$PWD; cd "$O"; $ZIG cc -target x86_64-windows-gnu -O2 -s -municode -Wl,--subsystem,windows programa.c programa.rc -o so_programa.exe -lws2_32 -lshell32 -lole32 -ladvapi32 -luser32
python3 "$A/junta.py" junta so_programa.exe "$J" NEBULON.exe
