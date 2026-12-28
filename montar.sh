#!/bin/bash
# monta o jogo inteiro: bash montar.sh
cd "$(dirname "$0")/fonte" && python3 montar.py a_elenco.js a_natureza.js a_mundo.js a_ar.js a_campo.js a_fauna.js a_filme.js a_caps.js && node --check chk.js && echo ok
