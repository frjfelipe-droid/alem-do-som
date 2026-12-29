---
name: fluid-spider-locomotion
description: Implementa locomoção acrobática fluida estilo Spider-Man em Three.js com pose procedural de mão, atraso inercial ("invertebrado"), ragdoll parcial no ar e física real de puxada da teia.
---

# Locomoção Orgânica & Física de Teia (Three.js)

Ao implementar ou refatorar a movimentação e animação do personagem, aplique obrigatoriamente esta arquitetura de 5 fases para evitar movimentos robóticos ou giros rígidos.

## 1. Pose de Mão & Disparo pelo Braço (IK + Dedos)
*   **Levantamento Antecipado (0.12s):** Antes da linha da teia sair, rotacione o ombro e estenda o cotovelo via Two-Bone IK na direção do ponto de ancoragem (com leve *overshoot* de 10% no punho).
*   **Gesto *Thwip* (Formato da Mão):** Ao iniciar o disparo, interpole os ossos dos dedos (`Index` e `Pinky` estendidos; `Middle` e `Ring` dobrados na palma; `Thumb` aberto).
*   **Origem Exata:** A linha da teia (`Line2` ou cilindro fino com curva catmull-rom) deve nascer do osso do punho (`LeftHand` / `RightHand`), nunca do centro do peito.

## 2. Impulso de Saída & Acrobacia "Invertebrada" (Sem Giro Rígido)
*   **Release Boost:** Ao soltar a teia, adicione um impulso tangencial à velocidade atual mais um componente vertical proporcional ao ângulo de subida.
*   **Proibido Girar o Root no Eixo:** Nunca faça `mesh.rotation.x += speed * dt` uniforme. Isso cria efeito de "boneco de plástico".
*   **Corpo Solto com Atraso Inercial (Secondary Motion):**
    *   Divida o tronco em cadeia (`Hips` -> `Spine` -> `Spine1` -> `Spine2` -> `Neck` -> `Head`).
    *   Aplique uma mola amortecida (*damped spring*) onde o quadril (`Hips`) inicia a rotação da acrobacia (mortal/twist) e cada vértebra superior segue com **atraso de fase (lag)** e flexão lateral/frontal.
    *   **Braços e Pernas Soltos:** Durante o giro no ar, misture (`slerp`) a animação base com física de pêndulo simples nos membros: os braços e pernas devem abrir pela força centrífuga no pico do giro e recolher (encolher os joelhos ao peito) apenas na metade da rotação para acelerar o giro, abrindo novamente antes de disparar a próxima teia.

## 3. Física de Puxada pra Baixo (Tensão & Estirão)
Quando o jogador dispara uma nova teia enquanto está caindo em alta velocidade:
*   **Folga Inicial (Slack):** Nos primeiros `0.15s` após o disparo, a teia ainda está esticando. O corpo continua caindo pela gravidade enquanto o braço de disparo já está esticado para cima apontando para a âncora.
*   **O Tranco (Snap/Pull):** Assim que a distância atinge o comprimento da teia (`currentDist >= webLength`):
    *   Aplique uma força de tensão elástica progressiva (`Hooke's law` com amortecimento crítico) que puxa o quadril para o arco do pêndulo.
    *   **Deformação Corporal no Tranco:** O braço e o ombro esticam primeiro; a coluna arqueia para trás (`Spine` estende) e as pernas sofrem um leve chicote (*whip*) para baixo devido à inércia antes de acompanharem o balanço para frente.

## 4. Regras de Estabilidade e Mobile
*   Use `delta = Math.min(clock.getDelta(), 0.033)` para que as molas de vértebra e teia nunca explodam em quedas de FPS no celular.
*   Calibre os parâmetros de mola (`stiffness` entre `120–180`, `damping` entre `14–22`) para manter sensação elástica sem vibração infinita.
