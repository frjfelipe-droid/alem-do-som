# O Despertar / Além do Som

Jogo 3D de super-herói em HTML puro (Three.js r160). Dono: Felipe. Responder em português do Brasil, curto e simples.

- Site no ar: https://frjfelipe-droid.github.io/alem-do-som/ (GitHub Pages, ramo `main`). Está na versão 5, **sem** a história nova.
- Este ramo (`o-despertar`) tem o código-fonte e a versão 6 em construção, em `fonte/`.

## Montar

```
cd fonte
python3 montar.py a_mundo.js a_filme.js a_caps.js
node --check chk.js
```

Gera `index_web.html` (versão do site, usa `lib3.js` separado) e `index.html` (arquivo único, abre fora da internet).

`montar.py` lê `v5.html`, insere `a_gente.js` e os módulos passados, e aplica as trocas de `up6b.py`. Se um trecho procurado não existir, ele para com `FALTA:`.

| Arquivo | O que tem |
|---|---|
| `v5.html` | jogo base: planeta, cidades, voo, laser, física, história de Kairo |
| `a_gente.js` | pessoas: rosto, cabelo, roupa, expressão, andar, elenco |
| `a_mundo.js` | mar, mergulho, clima, hora do dia, cenários (casa, campus, pirâmides) |
| `a_filme.js` | motor de filme: planos, legendas, escolhas, moradores, energia, capítulos |
| `a_caps.js` | os 8 capítulos |
| `up6b.py` | ligações com o jogo base, menus, estilo, sol e céu |

## Publicar

Copiar `fonte/index_web.html` para `index.html` na raiz do ramo `main` (e `fonte/libs/lib3.js` para `lib3.js`, se mudou), fazer commit e push. O site atualiza em cerca de 1 minuto. **Só publicar depois de testar os 8 capítulos.**

## Testar

Precisa de Python com `playwright` e `opencv-python`, e do Google Chrome em `/usr/bin/google-chrome` (o caminho está em `testes/t.py`). Rodar de dentro de `fonte/`:

```
bash testes/go7.sh 640x360 testes/f3.py d 290
python3 testes/mont.py m.jpg 5 d*.jpg
```

`testes/pil.py` tem `pilot(capítulo, segundos, passo, prefixo)`, que joga sozinho e tira fotos. Chamar `void G.capOD(n)`, com `void`, senão o teste trava esperando o capítulo acabar. O teste usa renderização por software: não mede a velocidade real.

## Situação

- Capítulo 1 (O Evento): roda inteiro no piloto automático. O pilar que tapava o buraco negro foi movido; falta conferir a imagem.
- Capítulo 2 (Além do Universo): roda até o fim, com defeitos de imagem:
  - em "Eu conheço aquele lugar" e na reentrada, Davi sai do quadro. Causa provável: a câmera é calculada antes de `OD.quadro` mover o ator, então fica um quadro atrasada em alta velocidade. Mover o ator em `OD.antes` deve resolver.
  - no rosto de perto, a borda do pescoço aparece recortada e o olho fica quase todo branco.
  - o fogo da reentrada quase não aparece.
- Capítulos 3 a 8: escritos, **nunca executados**. Esperar erros.
- Mar, mergulho, chuva, neve, vilas, pirâmides e cenários: vistos em fotos de teste. A espuma e a chuva foram ajustadas depois e não foram revistas.
- Areia, tempestade, esteira do voo rasante, absorção e pulso, menus novos, salvamento e troca de roupa: não testados.
- Nada da versão 6 foi testado em celular de verdade.
- A criação de cada personagem levou de 1 a 2 s no ambiente de teste. Convém mostrar uma tela de carregamento.
- Texturas do ambientCG: ainda não entraram.

## Pedidos do dono

- Sem voz falada. Sem mensagens cobrindo a visão do jogo: só texto pequeno no canto esquerdo, e legendas na faixa preta das cenas.
- Botão Expandir em todas as telas, tela cheia sempre que possível.
- Jogo em HTML puro, que rode fora do Claude, no computador e no celular.
- História com cara de filme, rostos bem definidos, água em movimento em que dá para entrar, deserto, chuva, neve, cidades grandes e pequenas, vilarejos, carros, pessoas e um sol bonito.
- Não quebrar o que já existe (voo livre, destinos e finais, história de Kairo).
- Não dizer que algo está pronto antes de estar implementado e testado.
- Personagens originais. O herói é "O Fantasma", com visual próprio; não usar personagens ou modelos protegidos.
