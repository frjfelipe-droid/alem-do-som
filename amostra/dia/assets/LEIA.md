# Seu modelo

Ponha aqui um arquivo `spider.glb` e rode `bash dia/montar.sh`. Ele entra no lugar do boneco Rubro, com os mesmos movimentos.

- Precisa de esqueleto humano com os nomes do Mixamo (Hips, Spine, LeftArm...). Pode estar em T ou em A, de frente para +Z.
- Materiais PBR (cor, normal, rugosidade, metal) dentro do próprio arquivo, sem Draco nem KTX2.
- Para celular: até uns 25 mil triângulos e texturas de 1024.
- Outros nomes de osso, ou outro tamanho: crie `modelo.json` com `{"glb":"dia/assets/spider.glb","escala":1,"ossos":{"0":"Quadril"}}` (0 quadril, 1 e 2 coluna, 3 pescoço, 4 cabeça, 5 a 8 braço esquerdo, 9 a 12 direito, 13 a 16 perna esquerda, 17 a 20 direita).
- Só use modelo que seja seu ou de licença livre (CC0): o site é público.
