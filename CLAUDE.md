# O Despertar / Além do Som

Jogo 3D de super-herói em HTML puro (Three.js r160). Dono: Felipe. Responder em português do Brasil, curto e simples.

- Site no ar: https://frjfelipe-droid.github.io/alem-do-som/ (GitHub Pages, ramo `main`). Está na versão 6, com a história nova.
- O código-fonte fica em `fonte/`, fora do `main` (que só tem o site publicado).

## Montar

```
bash montar.sh
```

Gera `fonte/index_web.html` (versão do site, usa `lib3.js` e a pasta `arte/`) e `fonte/index.html` (arquivo único de uns 31 MB, abre fora da internet).

`montar.py` lê `v5.html`, insere os módulos e aplica, nesta ordem, as trocas de `up6b.py`, `up7.py`, `up8.py` e `up9.py`. Se um trecho procurado não existir, ele para com `FALTA:`.

| Arquivo (em `fonte/`) | O que tem |
|---|---|
| `v5.html` | jogo base: planeta, cidades, voo, laser, física, história de Kairo |
| `a_gente.js` | poses, andar e elenco |
| `a_elenco.js` | carrega os personagens feitos no Blender (rosto, cabelo, roupa) |
| `a_natureza.js` | árvores, grama, carro e texturas de `arte/mundo.bin` |
| `a_mundo.js` | mar, mergulho, clima, hora do dia, cenários (casa, campus, pirâmides) |
| `a_ar.js` | neblina, poeira, partículas de areia e água, céu refletido |
| `a_campo.js`, `a_campo0.js` | relevo, talhões plantados, vegetação por zonas, plantas que se abrem com quem passa |
| `a_fauna.js` | aves, borboletas, abelhas, gafanhotos, vaga-lumes, folhas soltas |
| `a_filme.js` | motor de filme: planos, legendas, escolhas, foco nos rostos, energia, capítulos |
| `a_caps.js` | os 8 capítulos |
| `up6b.py` | ligações com o jogo base, menus, estilo, sol e céu |
| `up7.py` | texturas nas superfícies, sombra de contato, foco de cinema, cor de filme |
| `up8.py` | neblina volumétrica com raios de sol, luz rebatida, reflexos e poças, medidor de foco |
| `up9.py` | liga relevo, plantações, bosques, ipês e fauna ao jogo base |

## Refazer a arte (pasta `arte/`, só se for mudar modelos ou texturas)

Precisa de `pip install bpy opencv-python` (Blender como módulo do Python).

- Texturas e natureza: `python3 baixa_texturas.py` (Poly Haven, CC0; o ambiente precisa liberar `api.polyhaven.com` e `dl.polyhaven.org`), depois `python3 mundo.py` (`plantas.py` desenha milho, girassol, trigo, café e outras).
- Personagens: `npm pack ara3d-data@1.4.0` (dados MakeHuman, CC0), extrair, e `ARA=<pasta>/package/assets python3 gente.py [nomes]`.

## Publicar

No ramo `main`: copiar `fonte/index_web.html` para `index.html`, `fonte/arte/*.bin` para `arte/`, e `fonte/libs/lib3.js` para `lib3.js` se mudou. Commit e push. O site atualiza em cerca de 1 minuto. **Só publicar depois de testar os 8 capítulos.**

## Testar

Precisa de Python com `playwright` e `opencv-python`, e do Google Chrome em `/usr/bin/google-chrome` (o caminho está em `testes/t.py`). Rodar de dentro de `fonte/`, no máximo 3 ao mesmo tempo:

```
CAP=3 PREF=x_ RAPIDO=1 python3 testes/t.py 640x360 testes/cap.py      # capítulo inteiro; PULA=1 pula as cenas
QUEM=chuva,deserto,praia PREF=p_ python3 testes/t.py 800x450 testes/paisagem.py
QUEM=empurra,aves,borboleta,vagalume PREF=q_ python3 testes/t.py 800x450 testes/campo.py
QUEM=davi,zefa python3 testes/t.py 390x780 testes/rosto.py
python3 testes/mont.py m.jpg 5 x_*.jpg
```

O capítulo deu certo quando imprime `PROXIMO` (ou `FIM`, no 8). `ERRO rosto borrado` quer dizer que alguém na tela ficou fora de foco. O teste usa renderização por software: não mede a velocidade real.

O jogo da amostra se chama **NEBULON** (nome escolhido pelo dono), e esse também é o nome do herói: o Davi o criou nos desenhos de criança ("o herói sem medo, com poderes invencíveis"). "Fantasma" ficou só em nomes internos (`fant.bin`, chaves do `localStorage`).

## Amostra da cidade (pasta `amostra/`, link `/alem-do-som/amostra/`)

Página separada, feita do zero, com o novo visual e movimento que o dono pediu (cidade à noite, sem teia nem cabo). Não mexe no jogo publicado. Se ele aprovar, o plano é refazer o jogo sobre ela: 4 capítulos mais longos, sem tela preta.

- Montar: `npm i three@0.170 esbuild@0.24` em qualquer pasta e `MODS=<pasta>/node_modules bash amostra/montar.sh`. Sai em `amostra/site/` (fora do git). Publicar: copiar `amostra/site/` para `amostra/` no ramo `main`.
- `src/`: `base.js` (texturas PBR em camadas, luz dos postes), `cidade.js` (prédios, interiores, rua molhada, placas), `gente.js` (ossos e mistura de movimentos, traje), `heroi.js` (estados, colisão, câmera), `vida.js` (carros, objetos, pedestres), `main.js` (céu, reflexo, acabamento, controles), `som.js`.
- Todas as superfícies usam mapas de cor, relevo, rugosidade e oclusão (Poly Haven, CC0): nada de cor sólida.
- Arte: `arte/fachadas.py` e `arte/objetos_rua.py` (Blender), `arte/movimento.py` (CMU Mocap, uso livre), `arte/gente_amostra.py` (MakeHuman, CC0). A árvore veio de `fonte/arte/mundo.bin`.
- Neblina: função `nevoa` em `base.js` (soma a luz dos postes e das lojas ao longo do olhar; `uNeb` é a força, `?neb=1.2` testa). Luz colorida das vitrines e placas: `derrama` e `corEm`. Calçada e rua usam o mesmo reflexo (`REFL`).
- Rastro de voo: calor transparente que só distorce o ar (cena `calor` em `main.js`, aplicada no acabamento). O dono não quer fio nem brilho azul atrás do herói. O corpo dele é recortado e nunca distorce.
- Animação (`gente.js`): `rosto` (piscar, olhar, expressão em `R`), `pisa` (prende o pé no chão e ajusta à altura do terreno), `mais` (rotações somadas por osso). Em `heroi.js`: `voo` (molas nos braços e pernas), `cara` (expressão por estado). Em `vida.js`: pessoas que andam, conversam, sentam, olham e se assustam (`assusta`).
- Carros (`carro.js`): três modelos (sedã, SUV, hatch) e táxi, gerados em curvas ao abrir; vidros, portas, faróis, grade, placa e rodas são desenhados no material em metros. Sem triângulos finos de propósito: no iPhone eles viravam riscos brancos (o Chrome de teste não mostra isso). `base.js` limita o brilho de todo material.
- Fantasma (`veste.js`): bota, gola e cabelo em mechas criados sobre `fant.bin`; placas do traje em `TRAJE` (`gente.js`). O reflexo do ambiente é a própria cidade, fotografada ao abrir (`CUBO` em `main.js`).
- Acrobacias (`heroi.js`): `acro` escolhe o tipo (0 mortal para a frente, 1 para trás, 2 parafuso); `H.mort` vai de 1 a 0 e passa pelas poses `abre`, `mortal`/`parafuso`, `abre`, `busca`. O giro sempre completa antes do chão. Poses em `arte/movimento.py`.
- Vista de cima: farol, reflexo dos postes e fonte enfraquecem com a altura da câmera, para não virarem manchas redondas (pedido do dono).
- **Capítulo 1: O Evento** (`evento.js`, fases 0 a 6): universidade, conversa com a Marina, experimento, viga e corrida, buraco negro (jogável, 5 ondas de voz), espaço e volta à Terra (jogável), queda três noites depois. No fim ele cai no milharal da fazenda; a Lívia segue falando com ele toda noite. Progresso em `localStorage`, `fantasma-historia2` (a chave antiga `fantasma-historia` é convertida).
- **Capítulo 2: A Fazenda** (`fazenda.js`, fases 7 a 14, `NCF=7`): história original do dono, não tirar. Augusto e Helena acham Davi sem memória; roça (regar, colher, galinhas), trator, treino (corrida, salto, pedra, voo pelas pipas do Pedro), traje, ouvir a Lívia (`HIST.ouve`) e o reencontro. `H.semVoo`, `H.salto` e `H.lento` limitam o herói nessa fase.
- Sítio (`sitio.js`): casa com quarto por dentro, celeiro, trator, horta (`FA.uHor`), bichos (`BIC`; `seg` faz seguir o herói), cachorra Farofa, buraco no milho (`abreBuraco`, `brasa`). Objetos em `arte/fazenda.py`. Fica no vale; o capítulo esconde as torres e o mel (`semMel`), que ainda não existem nessa época; `limpaFazenda` desfaz. Noite do vale: `lugar(3,'lua')`.
- Lugares: `lugar(n,hora)` em `main.js` (0 cidade, 1 universidade tarde/noite, 2 espaço) troca luz, céu e reflexo e esconde a cidade; `LUG.n` e `uDia` dizem onde estamos. Tudo que é da cidade fica no grupo `gc`. `limpaEvento` desfaz tudo ao trocar de fase ou sair.
- `campus.js`: chão, espelho d'água, grama que abre, prédios, salão em placas (`uEng` 0 a 1 faz o buraco arrancar tudo), máquina e crateras (`CRA`, `cratera(i,1)`). `espaco.js`: buraco negro, túnel, Terra, estrelas, destroços, ondas de voz e fogo da reentrada.
- `H.est='livre'`: a cena manda no corpo (`H.livre`, `H.pose`) e na câmera (`H.cam`). `H.civil`: Davi ainda sem poderes. `HIST.acao={tx,f}`: botão de ação (tecla E). `trocaHeroi` troca Davi pelo Fantasma.
- Texturas da universidade: `arte/campus_texturas.py` (camadas 21 a 24, Poly Haven, CC0).
- **Capítulo 3: A Primeira Noite** (`historia.js`, fases 15 a 23, `NC1=15`): motor de filme (faixas pretas, `plano`, `perto`, `ombro`, `fala`, `escolha`, `radio`, `meta`) e as fases em `FASES`; cada fase começa sozinha . Sem tela preta: quem apanha se ajoelha e volta; se o Caio cair, a queda recomeça.
- Máquinas (`vespa.js`): abelha (vespa), coletora, bomba e Rainha usam o mesmo modelo com tamanhos diferentes; `mira` escolhe o alvo do golpe. Golpe, dano e carregar pessoa ficam em `heroi.js` (`E.golpe`, `fere`, `H.leva`).
- Apagão: `uApg` e `uVol` em `base.js` (função `ap`); toda luz da cidade é multiplicada por ela. As faixas do filme são quase opacas de propósito (opacas, o Chrome recorta errado a tela).
- História: o vilão é o Doutor Zangão (`zangao` em `arte/elenco.py`; mochila, óculos e plataforma em `fazZangao`, `historia.js`). Ele quer calar a cidade cobrindo tudo de mel; as máquinas são abelhas-robôs. O mel (`MEL` em `base.js`, função `melZ`) cobre a mesma área do apagão e some quando a luz volta.
- Luta (`heroi.js`): um golpe trava no alvo (`H.ga`, até 62 m), ele voa sozinho até lá e fica no ar ao lado (`H.est='luta'`), sem cair; alvo com escudo perde a vez para outro sem. Tiros são desviados sozinho (`H.tiros`, `H.inv`). A altura das abelhas tem teto, senão os dois sobem sem parar.
- **Carregar alguém** (`historia.js`): `carrega(o)` põe no colo aos poucos e prende as mãos com `dobra` (costas, joelhos, ombro); `desce(o,[x,z],rumo)` agacha e põe de pé sem salto; `pousaCom(o)` faz isso como cena, com câmera própria; `larga` só em corte. Com `H.leva` não há giro, corrida na parede nem golpe, a queda é mansa e Voar segurado decola de novo.
- **Pés e cortes**: `poe` e `poeH` chamam `o.corte()` quando a pessoa muda de lugar (zera pose, molas e pés presos). `pisa` dá um passinho quando alguém parado gira. `PES=1` em `testes/capitulo.cjs` mede os pés em cada corte. Mudar só poses montadas: `arte/poses.py <humanoid_CMU_V2020.xml> [nomes]`.
- **Voo automático** (pedido do dono: não apertar para depois cair): um toque em Voar decola e ele fica no ar. `paira()` em `heroi.js` cuida do voo sem segurar nada: sem controle, para no ar (animação em `H.pai`); com o controle, passeia para onde a câmera olha; Pular sobe, Mergulhar desce. No ar a mais de 3,5 m ele voa sozinho. `H.semAuto` (cenas e queda) desliga. Segurar Voar é o turbo: arrastar o dedo no próprio botão (`E.tx`, `E.ty`) ou o controle leva para cima, para baixo e na diagonal; soltou, nivela (`H.niv`). O marcador ensina a descer quando o alvo está embaixo. Testes: `testes/voo.js` (`PARTE=a|b|c`), `testes/turbo.js` (com `TOQUE=1`).
- `H.foco` (função que devolve um ponto): a câmera acompanha esse ponto. Usado na missão 7 da DLC (bombas), testada por `testes/bombas.js` (`MODO=raio|golpe|nada`), que joga só com os botões, sem teleporte.
- Voo: `desvia` contorna prédios, `passaPerto` desvia de gente, poste e carro; soltar Voar em velocidade plana (`H.plan`).
- Ar (`vento.js`): pedras e redemoinho na carga do salto, riscos de vento, janelas que quebram (`quebraPerto`), aviões. Onda de voz azul da Lívia: `ondasVoz` em `historia.js`.
- **Nunca usar `pow` com base que possa ser negativa** em shader: no iPhone vira mancha branca (era a causa das luzes redondas) e o Chrome não mostra. Testar com `NAN=1`, que imita isso.
- `testes/acao.cjs prefixo pulo,voo` fotografa salto e voo; `prefixo x desvio` mede os desvios; `prefixo x ceu` fotografa os aviões.
- **Capítulo 4: O Vale Calado** (`cap3.js`, fases 24 a 32; `NC2=24`): amanhecer no morro, voo pelo rio, vila sem ninguém, milharal escondido com o menino Bento, moinho (Dona Zefa, Seu Nilo, Marina), cheia com três resgates, represa, chefe A Ceifadeira (`passoCeifa`: quatro patas com passo e joelho calculados) e o som de volta. Termina com gancho e segue direto para o capítulo 5.
- **Capítulo 5: Meio-Dia** (`final.js`, fases 33 a 41, `NC3=33`): manhã na cidade do relógio, a semente (buraco negro em miniatura, `SE`) abre ao meio-dia e puxa som e calor, neve, três fogueiras (`FO`), bombas da colmeia e Rainha-Mãe, queda da Lívia, deserto a pé seguindo os ecos dourados da Clara, primeiro laboratório (a fita mostra que Clara salvou Zanetti), a cidade faz barulho e o túnel de volta (5 vozes), pôr do sol no telhado. Depois do fim, passeio livre ao entardecer. `limpaFinal` desfaz tudo.
- **Capítulo 6: O Último Voo** (`sacrificio.js`, fases 42 a 50, `NC4=42`), o final pedido pelo dono, não tirar nada: domingo na fazenda com a Lívia, o meteoro (O Último Silêncio, do Zanetti), primeira tentativa, queda sem forças, todos em volta e ele se levanta, voo com as vozes, câmera lenta, "Obrigado, pai", explosão, estátua e Dia do Herói (3 de abril), créditos, nave no espaço e "continua...". `meteoro.js`: rocha, pedaços, nave, estátua (`trajeBronze`), anel da explosão, véu e créditos. `limpaNoite` e `limpaMeteoro` desfazem. Nos voos pelo espaço usar as classes `solto` e `voa_` juntas, senão o botão Voar some no celular.
- **Romance**: Davi e Lívia aos poucos: o caderno (fase 0), abraço no reencontro (14), telhado de madrugada (23), "depois eu conto" (41) e o capítulo 6. `abraco.js`: `abraca`/`abracaH`, `encosta`, `seguraCaderno`. Importar `abraco.js` sempre por último, senão muda a ordem de carga e o jogo não abre.
- **Molejo** (`molejo.js`): coluna em corrente de molas, posturas e gestos ao acaso, mãos com direção dos dedos e da palma (`braco`, `maosEm`). `o.molho` é a força (0 desliga), `o.semMao` deixa as mãos para a cena. Dedos relaxados em `maos` (`veste.js`).
- **Finalizações**: `f1` a `f12` e as espelhadas (`e` no fim) em `GOLPES` (`heroi.js`), sorteadas sem repetir (`saco`), cada uma com lançamento e câmera próprios. Poses em `arte/movimento.py`. `testes/golpes.cjs`, `luta.cjs`, `rostos.cjs`, `postura.cjs` e `cidade.cjs` fotografam.
- **Luz da cidade**: janelas em tons âmbar e azul com força variada (`CORC`), coroas de luz nos prédios altos (`coroa`, camada -3). Faíscas têm tamanho máximo na tela (`fxm`, `main.js`), para não virarem bolas.
- Dia e deserto: `dia.js` (climas `dia`, `neve`, `poente`, `areia`, `deserto`, `calma`; `clima` troca na hora, `muda(nome,velocidade)` troca aos poucos; `CLI.nev` cobertura, `CLI.cai` queda, `CLI.ve` vento) e `deserto.js` (`DE`: dunas, ruínas, capim). `lugar(4,...)` é a cidade de dia (`LUG.dia=1`, `uDia` 4), `lugar(5,...)` o deserto (`uDia` 5). `carregaFim` em `main.js` carrega tudo só ao entrar no capítulo 5. Camadas 37 a 39 (areia, neve, arenito). Nas cenas de dia, árvore perto da câmera some (`LUG.filme`).
- O vale (`lugar(3,'manha'|'chuva'|'sol')`) só carrega no fim do capítulo 1, no 2 e no 4 (`carregaVale` em `main.js`, aviso pequeno `#cgv`). Arquivos: `vale.js` (relevo `alt`, rio, tempo, raios, `VA`), `vale_plantas.js` (grama, milho, girassol, árvores, pássaros), `vila.js` (casas, igreja, ponte, moinho, represa). Artes: `arte/vale_texturas.py` (camadas 25 a 36, Poly Haven, CC0) e `arte/vale_plantas.py`; `EXTRA_` em `base.js` guarda o lugar das camadas.
- `VA`: `temA` 0 sol, 1 tempestade; `nivA` altura do rio; `dep` sol da tarde; `arcA` arco-íris; `mudo` tira bichos e abafa o rio; `comp` comportas; `sinoV` balança o sino. Sons do vale em `som.js` (`amb`, `trovao`, `sino`, `tchibum`, `revoada`). Ao trocar de fase sem pausa, `vale(...)` em `cap3.js` não mexe no tempo já em andamento.
- Material que lê `uRef` precisa estar em `semRef` (some no espelho), e função posta em `fp` de `liga` não pode usar `xAO`.
- `testes/vale.cjs LxA prefixo manha|chuva|sol "nome:cx,cy,cz:ax,ay,az"` fotografa o vale e imprime o peso; `caminhos.cjs vale|valetoque` testa pular, cair, menu e toque. `?rap` abre sem preparar os lugares (só para testes).
- Testes: `testes/capitulo.cjs LxA prefixo faseInicial faseFinal` joga e fotografa (`FOTO=0 RAPIDO=1` só joga; certo quando imprime `FIM DO CAPITULO`); `testes/caminhos.cjs falhas|toque|evento|fazenda|vale|valetoque|final|finaltoque|noite|noitemenu|noitetoque`. Precisam do `playwright` do ambiente.
- `?teste` abre sem rodar sozinho e expõe `__A`; `?esc=.5` reduz a resolução; `?n=4` muda o número de pedestres.
- **Som** (`som.js`): sons gravados em `arte/sons.bin` (feito por `arte/sons.py`, tudo CC0: Kenney, OpenGameArt, FSD50K e @fastmotion/sfx, pacotes npm), carregado depois do primeiro toque; até lá vale a versão sintetizada. Trilha composta em `sons.py`: `m_calma`, `m_tensa`, `m_acao` e `m_vale` tocam no mesmo compasso e `som.clima(0 a 1.4)` mistura. `som.em(ponto,f)` dá lado e distância; eco por lugar em `ECO`; `laco` é som contínuo; passos soam quando o pé toca o chão (`PISO` em `main.js`). `testes/som.cjs prefixo "fase:segundos[:anda|corre|voa]"` grava em wav e mede volume e estouro. Sem voz falada.
- **Rua e silêncio** (pedido do dono: não ouvir música nem vento o tempo todo): `transito` é a gravação que ele enviou (`arte/som_rua.py` a põe em `sons.bin`; rodar depois de `sons.py`). Cheia embaixo, some entre 28 e 125 m de altura. O vento sopra quando ele acelera e assenta. A trilha toca em cena, perigo e menu; no resto, um trecho de 22 s a cada 150 s. `testes/som.cjs prefixo "-1:12:baixo" "-1:12:medio" "-1:12:alto"`.
- **Tela do iPhone**: deitado e aberto pela tela de início, ele informa 59 pontos a menos de altura (sobrava uma barra embaixo). `TELA` (`base.js`) mede certo: usar `TELA.w` e `TELA.h`, nunca `innerWidth`/`innerHeight`. Teste: `IPH=1 TOQUE=1 node testes/livre.cjs 852x393 prefixo testes/iphone.js`.
- **Conta que falha no chip da Apple**: `limpo()` (`base.js`) tem de vir antes de qualquer `clamp`, senão vira branco (era a faixa de pedestre estourada). `xFa` é a cor de reserva.
- **Bloco preto no iPhone**: um só ponto com conta inválida, espalhado pelo brilho, virava um retângulo preto na tela. Todo passo do acabamento lê a imagem com `le()` (`LE`, `base.js`), que troca o ponto ruim pelo vizinho: nunca usar `texture2D` direto ali. O Chrome esconde o defeito; `APPLE=1` em `dia/testes/ver.cjs` imita o iPhone e `dia/testes/preto.js` força o ponto ruim.
- **Menu** (`menu.js`): faixa escura à esquerda e o herói de costas num telhado (`cenaMenu`, `saiCena`), pedido do dono. **Não dá para escolher capítulo**: só Jogar/Continuar/Novo jogo (pede confirmação), Passeio livre, Ajustes e Sobre. No jogo, o botão Menu (ou P) pausa (`MENU.pausa`: nenhum quadro roda e o som para); "Sair para o início" encerra. Ajustes em `localStorage`, `fantasma-ajustes`. `arte/menu.webp` e `menu_p.webp` são fotos da própria cena, mostradas enquanto carrega: refazer se a câmera do menu mudar. `testes/menu.cjs LxA prefixo [fase salva] [t]` toca em tudo e fotografa.
- **Lembrança do caderno** (`lembranca.js`, fase 18, `NC1+3`): dona Marlene pergunta "Quem é você?" e ele se lembra do herói que desenhava. `LEM` desenha a giz de cera, traço por traço, sobre `arte/caderno.webp` (mesa feita por `arte/caderno.py`, Blender e Poly Haven, CC0), num canvas próprio (`#lem`) abaixo das faixas do filme.
- **Carregamento**: `adianta()` em `main.js` prepara o vale e o final antes do menu, para nada carregar depois (pedido do dono). `?rap` pula isso (testes). As texturas vão para a placa uma por vez (`respira`): tudo junto derrubava celular mais fraco.
- **Celular que não aguenta** (`socorro.js`): se a placa de vídeo cair (`webglcontextlost`) ou a página morrer, o jogo reabre sozinho mais leve. `SOC.n`: 0 cheio, 1 leve (texturas pela metade, carrega aos poucos), 2 mínimo; `SOC.sem`: só não prepara os lugares antes. Guardado em `nebulon-leve` e `nebulon-sempre`; Ajustes, Imagem Automática apaga. `?leve=1` ou `2` força. `testes/socorro.cjs prefixo uma,sempre,preparo,sem3d,rede,recarrega,jogo,leve1,leve2` imita as quedas.
- **Velocidade** (`ver.js`): `olha` guarda a câmera do quadro; `vale(x,y,z,r,h,som)` diz se algo aparece na tela, no espelho do chão ou na sombra; `tapa` esconde o que está atrás de prédio na rua. Peça repetida (InstancedMesh) entra num `Lote` ou, se for planta, em `Celas`, e só o que `vale` vai para a placa. Prédios: 4 quadrantes de `THREE.LOD` (`monta`, `main.js`). Carros em três detalhes; pessoas e personagens usam malha simples (`distante`, `vida.js`) longe da câmera. `VER.on=0` desliga tudo: a imagem tem de ficar igual (testar assim ao mexer). `?fps` mostra o medidor.
- **LOD e recorte** (pedido do dono; `ver.js`): `vigia(malha,[[metros,geometria],...])` troca o detalhe pela distância; `vigiaObj` faz isso sozinho (fazenda, bichos); `indiceLonge` simplifica relevo sem abrir fresta; `copaLonge` é a árvore de longe; `loteDe(o,esc,simples,corte)` e `solto(...)` recortam peças repetidas pela visão. `meio(o,geometria,q)`: o espelho do chão e a sombra usam a versão simples (`troca`). Pesar: `node testes/peso.cjs cidade,campus,vale,dia,deserto [linhas]` (triângulos por peça em tela, espelho e sombra; `FOTO=prefixo` fotografa com e sem LOD). Antes e depois, em mil triângulos: cidade 834/656, universidade 1042/673, fazenda 1326/887, vila 1223/682, deserto 388/258.
- **Cidade de dia** (`amostra/dia/`, link `/alem-do-som/amostra/dia/`): pedida pelo dono a partir de um vídeo; já faz parte do jogo, aberta pelo menu. Usa o herói de `src/` e tem cidade própria (`LUG.n=9`, `uDia` 6). `planta.js` (mapa), `predios.js`, `chao.js`, `luz.js` (sombra de longe fixa, luz que volta dos prédios, céu), `agua.js` (rio, espuma, `splash`), `quebra.js` (atravessar prédio com Rapier), `fumo.js` (poeira e gotas; some na frente do herói), `rua.js`, `capa.js`. Ganchos em `heroi.js`, vazios no jogo: `H.fura`, `H.den`, `H.tunel`; em `base.js`, `MAIS`; em `vida.js`, `VENTO_`. Montar: `montar.sh` da amostra e depois `MODS=... bash amostra/dia/montar.sh` (precisa também de `@dimforge/rapier3d-compat@0.14`). Arte: `arte/dia_modulos.py`, `arte/dia_junta.py`, `dia/luz.mjs`. Testes: `node amostra/dia/testes/ver.cjs LxA prefixo roteiro.js` com `efeitos.js`, `passeio.js` (`QUEM=`), `choque.js` (`MODO=choque|agua`), `botoes.js` (`TOQUE=1`), `longo.js` (`SEM=`).
- **Trocar de roupa** (`dia/src/roupa.js`, só na cidade de dia): segurar o dedo (ou o mouse, ou R) no herói mostra as roupas e os outros heróis (Rubro e Titã) soltos na tela, sem círculo nem fundo (pedido do dono): Traje (`fant`), Escola (`escola.bin`) e Normal (`davi`). `sai(i)` faz a troca: ele dispara para fora da cena e volta vestido em 1,5 s (`RO.sai`, `RO.desl`). `veste(i,1)` troca na hora (testes). Figuras `dia/arte/c_*.webp` são recortes de `testes/recorte.js`. Teste: `testes/roda.js` (`TOQUE=1`, `FI=1` quadro a quadro). Calor em `dia/src/calor.js`, fraco de propósito.
- **Tempo da cidade de dia** (`dia/src/tempo.js`): `chove(1|0)`, `TP`; a chuva vem sozinha de tempos em tempos, botão Chuva/Sol ou tecla T. Teto de nuvens a `NU`=190 m (`luz.js`), com sombra no chão, que o herói atravessa; `densa(x,y,z)` diz quanto há de nuvem. Chão molhado em `MAIS.mat`.
- **Ondas do rio** (`dia/src/onda.js`, pedido do dono; adaptado de wobble-fx, MIT, crédito em `dia/CREDITOS.txt`, não tirar): água simulada na placa de vídeo numa janela de 72 m (56 m no celular) que anda com o herói. `empurra(x,z,raio,velocidade,espuma)` faz onda, `impacto(x,z,força)` faz a cova com anéis (chamado por `splash`); a onda bate no cais e volta. `espelha` reflete herói e barcos (camada 3). Quem boia usa `ondaY` (`GON`) no shader. Longe do rio ou no alto, desliga. Em teste, `passa` só desenha a cena `onda`. Teste: `testes/ondas.js` (`QUEM=queda,voo,paira,barco,cais,longe`).
- **Corpo e roupa** (`dia/src/corpo.js`): `molha`, `suja`, `limpaRoupa`; vento na roupa por shader. A chuva, o rio e a troca de roupa limpam. Rastro de poeira ao sair do prédio: `rastro` em `quebra.js`.
- **Bichos e barcos** (`dia/src/bichos.js`): gaivotas, pombos, patos, peixes e quatro barcos; cada grupo nasce perto, na direção do olhar, e é reaproveitado (`BI` conta). Dá para pousar nos barcos (`convesDe`). Reflexo do sol na lente: `lente` em `dia/src/main.js`, nunca por cima do herói. Fotos: `testes/efeitos.js` (`QUEM=nuvem,chuva,sujo,fora,lente,rio,perto`).
- **Postura** (`arte/endireita.py`): endireita pescoço, coluna e joelhos em `mov.bin`; rodar uma vez, depois de `movimento.py` ou `poses.py`. Em shader, `smoothstep` sempre com a borda menor primeiro.
- **Fim de tarde** (cidade de dia, pedido do dono): `hora(1|0)` em `dia/src/main.js`, botão Tarde/Dia; abre à tarde, `?dia` abre de dia. Céu: `arte/tarde_ceu.py`. Teste: `testes/tarde.js` (`QUEM=rua,ceu,vidro,costas`).
- **Espaço** (`dia/src/espaco.js`, `ES`): subindo sem parar ele sai da Terra e vê Terra, Sol e Lua, onde dá para pousar; descendo, volta. Velocidade máxima de 399 km/h (pedido do dono). Texturas: `arte/espaco_dia.py`. Teste: `testes/espaco.js` (`PARTE=sobe|volta|lua`).
- **Rubro** (`dia/src/rubro.js`, `acrobata.js`): herói desenhado pelo dono. **Não voa**: balança na teia, escala parede e emenda acrobacias. Máscara com olhos brancos, peito vermelho, pano que mexe ao vento, corpo forte (`forte` em `pecas.js`). Símbolo do peito e das costas é desenho próprio (`EMBL`, no material): não trocar por logotipo de outra pessoa. Para outro modelo 3D: `dia/assets/spider.glb` (ver `dia/assets/LEIA.md`). Testes: `testes/acro.js` (`PARTE=balanca|parede|agua|vira|giros|glb`), `botoes_rubro.js` (`TOQUE=1`).
- **Câmera de filme do Rubro** (`cameraAcro` em `acrobata.js`, pedido do dono): fechada nele por padrão; quando a teia sai, abre por menos de um segundo e fecha de novo, com um plano diferente por teia (`PLANOS`: distância, lado, lente). Na queda longa alterna fechado e aberto, e fecha no mergulho. Ganchos em `camera()` de `heroi.js`, vazios no jogo: `CAM.xd` distância, `CAM.xp` inclinação, `CAM.xy` lado, `CAM.xl` atraso, `CAM.xf` lente. Desfoque de movimento: `anda` no acabamento de `dia/src/main.js`, só com o Rubro; o herói fica sempre nítido. Poses próprias, nada visual copiado de filme. Teste: `testes/cinema.js` (`PARTE=joga|corpo|queda`, `N`, `FR`, `INI`).
- **Corpo solto e teia do Rubro** (`dia/src/solto.js`, `acrobata.js`; pedido do dono, regras em `.claude/skills/fluid-spider-locomotion`): na acrobacia o quadril começa e cintura, peito, pescoço e cabeça chegam atrasados por molas (`corpoSolto`); braços e pernas abrem, encolhem só no meio da volta (`H.abr`, `H.fch`) e abrem de novo. Teia em três tempos: `lanca` escolhe o ponto e o braço sobe por 0,12 s (`AC.mi`), `dispara` solta a teia do punho, folga de 0,15 s caindo, e o tranco da corda elástica (`tranco`, `AC.sn`). Gesto da mão: `gestos` em `veste.js`, duas formas a mais na malha só do Rubro (o boneco não tem ossos nos dedos), usadas por `o.gesto`. Teste: `testes/solto.js` (`PARTE=giro|tranco|mao|lento|solta`, `TIPO=`).
- **Titã** (`dia/src/tita.js`, nome provisório): herói de armadura. Voa com o mesmo voo do Nebulon; mísseis que perseguem (F ou clique), bombas (G) e desvio por propulsor (Q); painel de tecnologia (`#tec`, classe `tit` no body). Robôs de treino só atiram depois de provocados; ninguém morre. Parede atingida abre buraco (`estoura` em `quebra.js`). Testes: `testes/tita.js` (`PARTE=armas|desvio|parede|agua`), `botoes_tita.js` (`TOQUE=1`), `tita_preto.js` (`APPLE=1`).
- **Peças dos dois** (`arte/herois.py`, Blender): `python3 arte/herois.py rubro tita robo` molda placas, cintos e capacete sobre `fant.bin` e grava em `dia/arte/`. Em `placa`, braço e perna usam (fração do osso, graus). `pecas.js` veste, `corpoLimpo` tira cabelo e olhos sem mexer no Nebulon.
- **Poderes** (`poder.js`): Raio (sai dos dois olhos, azul como o traje, pedido do dono; sem alvo à frente, trava no mais perto e vira a câmera; ignora `semAlvo`), Energia (pulso; segurado vira Escudo), Cometa, Instante e Supernova; barra `#ener`. Guardados em `nebulon-poderes` (`h` história, `d` DLC): a história só usa os dela, o passeio livre soma os dois. `daFase` dá Raio do capítulo 4 em diante e Energia do 5. `PD.alvos` são coisas que o Raio acerta e `PD.aoPulsar` avisa do pulso.
- **Dias comuns** (`dias.js`): antes dos capítulos 4, 5 e 6 (fases `NC2-.5`, `NC3-.5`, `NC4-.5`): café com a Lívia e aprende o Raio; noite escura e aprende a Energia; sábado livre. Depois da cena, chamados opcionais, e o botão "Seguir a história" perto da Lívia ou da Marlene encerra a qualquer hora. Feitos e pessoas ajudadas em `nebulon-dias`. `window.SEMDIA=1` pula (testes).
- **Resgates** (`ajuda.js`): `fogo`, `ladrao`, `carro`, `balaoDe`, `cera`, usados nos dias e na DLC. `sessao()` permite cancelar; `limpaAjuda` desfaz.
- **DLC Voo Livre** (`dlc/voolivre.js` e `dlc/filhos.bin`, 1 MB; ponte em `src/livre.js`): baixada pelo menu, só vale no passeio livre. Não importa nada do jogo: recebe tudo por `cria(A,dados)`. Mudou a DLC: subir `VD` em `livre.js`, senão quem já baixou fica com a antiga. 5 inimigos (Estilhaço, Arraia, Serpente, Colosso, Sombra) feitos com `chamaExtra` (`vespa.js`), 16 missões em `F`, prêmios em `PREMIO`. Quem falha recomeça a missão sozinho. Progresso em `nebulon-dlc`. Modelos: `arte/filhos.py` (Blender).
- Testes da DLC e dos poderes: `testes/livre.cjs LxA prefixo roteiro.js` com `LS='{"nebulon-dlc":{"on":1,"n":15}}'`: `missoes.js` (`MI=0,5` joga missões), `filhos.js` (`QUEM=colosso,sombra` fotografa), `dlc.js` (baixa pelo menu), `falha.js`; `dias_.js` (`DIA=24|33|42`).
- **Tudo num jogo só** (pedido do dono): o menu tem Passeio livre com Cidade de dia (vai para `dia/?jogo`) e Cidade à noite (`?livre` abre direto nela). A cidade de dia tem a mesma faixa de menu, Menu/P pausa e "Sair para o início". Ir de uma para a outra recarrega a página. Ajustes (`fantasma-ajustes`) valem nas duas. Faixa e estilo comuns em `comum/` (`pagina.py` junta as peças nas duas páginas) e `src/faixa.js`. Capa: `dia/testes/capa.js`.
- **Heróis na cidade à noite** (`src/herois.js`): segurar o dedo no herói ou T (R lá é o Raio) troca de roupa ou vira Rubro ou Titã, só no passeio livre; história e menu são sempre com o Nebulon. Virar outro herói pausa a missão da DLC. `dia/src/lugar.js` (`usaLugar`) diz a `acrobata.js`, `tita.js` e `roupa.js` como é o lugar: não importar de `planta.js`, `agua.js`, `quebra.js` ou `espaco.js` neles. Guardado em `nebulon-roupa`.
- **Sol na lente e desfoque do Rubro** (`src/lente.js`): valem nas duas páginas; no jogo, desligados em cena de filme (`temSol`, `acaba` em `main.js`).
- **Ondas no rio da história**: `onda.js` recebe o lugar em `montaOnda(...,lugar)`; no vale, `ondaVale` em `vale.js` (a onda bate no barranco).
- Testes novos: `testes/herois.js` (`PARTE=troca|rubro|tita`), `testes/sol.js` (`QUEM=campus,vale,sol,dia,poente,deserto`), `testes/rio.js` (`QUEM=voo,queda,andar HORA=manha|sol|chuva`), `testes/menu_dia.cjs LxA prefixo [toque]` (`PARTE=ida|noite|inicio`, cliques de verdade). Nos testes, o passeio à noite é o botão `#pnoi`.
- Testado por emulação (teclado, toque, em pé e deitado). Não testado em celular de verdade: velocidade e aquecimento.

## Situação

- Os 8 capítulos rodam até o fim no piloto automático, sem erro.
- Testado: pular cenas (capítulos 3 e 6), menu e continuar no tamanho de celular em pé, voo livre e dois destinos, versão do site por HTTP, qualidade alta, automática e leve.
- Não testado: celular de verdade (velocidade e aquecimento), história de Kairo inteira, todos os destinos e finais, troca de roupa.
- A qualidade automática desliga reflexos e simplifica a neblina quando o jogo fica lento. A qualidade leve desliga todos os efeitos de luz do pós.
- Os pedestres do voo livre e o Kairo ainda usam os modelos antigos.
- `.claude/skills/` tem as skills de jogos instaladas a pedido do dono (MIT e Apache). A `make-3d-look-real-v2` pronta pesa uns 50 milhões de triângulos: usar só as técnicas dela.

## Pedidos do dono

- Sem voz falada. Sem mensagens cobrindo a visão do jogo: só texto pequeno no canto esquerdo, e legendas na faixa preta das cenas.
- Botão Expandir em todas as telas, tela cheia sempre que possível.
- Jogo em HTML puro, que rode fora do Claude, no computador e no celular.
- História com cara de filme, rostos bem definidos, água em movimento em que dá para entrar, deserto, chuva, neve, cidades grandes e pequenas, vilarejos, carros, pessoas e um sol bonito.
- Não quebrar o que já existe (voo livre, destinos e finais, história de Kairo).
- Não dizer que algo está pronto antes de estar implementado e testado.
- Personagens originais. O herói é o "Nebulon" (Davi), com visual próprio; não usar personagens ou modelos protegidos.
- O desfoque nunca pode cobrir o rosto de alguém.
- Terreno com relevo, misturando partes planas e colinas; nenhum lugar vazio. Plantas, plantações, aves e insetos reagem a quem passa.
