#!/bin/bash
# faz o NEBULON.exe a partir de um jogo já montado (no Linux):  ZIG="python -m ziglang" bash windows/montar.sh pasta_do_jogo pasta_de_saida [versao]
# ZIG vem de "pip install ziglang"; Pillow é preciso para o ícone.
set -e; J=$(realpath "$1"); mkdir -p "$2"; O=$(realpath "$2"); V=${3:-1.0.0}; cd "$(dirname "$0")"
cp programa.c programa.manifest "$O/"; sed "s/VERSAO/$V/g;s/NUMERO/${V//./,},0/g" programa.rc > "$O/programa.rc"; python3 junta.py icone ../comum/icone512.png "$O/icone.ico"
# WebView2 (Microsoft, licença BSD): o cabeçalho e a DLL pequena que acha o motor de janela do Windows
W=1.0.4314.35; K="$O/webview2-$W.zip"; [ -f "$K" ] || curl -fsSL -o "$K" https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$W/microsoft.web.webview2.$W.nupkg
echo "90778deb1b77e36292828b4b5833c9255c27533f40e0ddd55891ae718944edc4  $K" | sha256sum -c --quiet
python3 -I -c "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);[open(sys.argv[2]+'/'+n.split('/')[-1],'wb').write(z.read(n)) for n in('build/native/include/WebView2.h','build/native/x64/WebView2Loader.dll')]" "$K" "$O"
printf "#pragma once\ntypedef struct EventRegistrationToken { __int64 value; } EventRegistrationToken;\n" > "$O/EventToken.h"
(echo "Partes de outras pessoas usadas no programa do Windows"; echo; echo "WebView2Loader, do Microsoft Edge WebView2 SDK $W"; echo; unzip -p "$K" LICENSE.txt) > "$O/LICENCAS.txt"
A=$PWD; cd "$O"; $ZIG cc -target x86_64-windows-gnu -O2 -s -municode -I. -DVERSAO_="L\"$V\"" -Wl,--subsystem,windows programa.c programa.rc -o so_programa.exe -lws2_32 -lshell32 -lole32 -ladvapi32 -luser32 -lgdi32 -lcomctl32 -ldwmapi -luuid
python3 "$A/junta.py" junta so_programa.exe "$J" NEBULON.exe LICENCAS.txt
