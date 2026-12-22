# N.A.M.E.S. · Fábrica 3D · 22/12/2026

Base experimental 1f0f4e0f1014ad3380efa90cf4a61a8037a42f77. Escopo da mudança limitado a esta pasta. Otimizações anteriores pausadas. Fase 1 auditada em leitura. Fase 2 em prova de conceito, aguardando aprovação visual e funcional. Fases 3 a 5 não iniciadas.

## Reuso confirmado

A partir de assets/ny-lab, v6/studio.js, figure.js e storage.js atendem ao editor de imagens, proporções, equipamento, recorte e rascunhos. v6/publish.js exige oito vistas. v18/wardrobe.js resolve visuais de sala. A entrada v3/entry.js usa uma janela modal. O jogo em v3/game.js, paint.js e avatar.js usa Canvas 2D, profundidade e sprites. O deslocamento em v3/heading.js desconsidera elevação ao calcular o rumo. Preservar caminho, colisões, velocidade, pivô dos pés, ordem de desenho e escala em metros.

O atlas do piloto tem 13 sequências. Por direção, idle 4, walk 8, wave 8, sit 6, sit_idle 4, stand_up 6, lie 8, lie_idle 4, get_up 8, takeoff 6, hover 6, fly 8, land 6. São 82 posições por direção, 656 no total e 344 recortes distintos por folha, x, y, largura e altura. Há também 64 posições de passada separadas. A contagem é referência de compatibilidade, sem orçamento obrigatório de geração. Corrida compartilha caminhada e salto ainda requer definição.

## Entrega e verificações

Inventário e execução no [README.md](README.md). O piloto tem 18 malhas, 10.860 triângulos, um esqueleto de 25 ossos, quatro articulações da cauda e seis âncoras branquiais. Um clipe de repouso de 4 s. Altura de referência de 1,20 m, com variação de até 2 cm no ensaio animado. Textura projetada de 1536 × 1024. Exportação testada de 1.989.800 bytes. Não há modelo de IA embutido.

- test.mjs passou nos três testes de contrato, orientação e escala.
- smoke.cjs em Chromium com WebGL por software passou no fluxo do piloto, PNG, JPEG, WebP, perfil, comparação, malha, oito seletores, parâmetros, desfazer, salvar, restaurar e exportar. Capturas em 1366 × 850 e 390 × 844. Compilação sem arte verificada em separado.
- glTF Validator retornou zero erros e zero avisos em ambos os GLBs. Uma informação sobre a dimensão da textura do piloto fora de potência de dois. check_blender.py confirmou no Blender 4.3.2 a armadura, a deformação em três instantes e a altura do estudo a 1,80 m após corrigir a exportação de escala.
- Limites visuais atuais incluem projeção lateral, volume do focinho, armação também impressa na textura, transições de uniforme e cauda. As imagens novas exigem revisão e calibração. O GLB é um estudo. Não foi usado em partida nem submetido a teste de FPS em dispositivos reais.

## Próxima validação e reversão

Confrontar frente, costas, perfis e diagonais com a arte na escala do mapa. Conferir brânquias, óculos, focinho, mãos, botas, cauda, cintura e contatos com o chão. Corrigir deformações e obter aceite de identidade e movimento antes de produzir outros personagens ou iniciar a engine. Em seguida medir o custo de rotação contínua, clipes direcionais, atlas e solução híbrida na mesma cena. Nenhuma escolha de renderizador do jogo foi fechada.

O protótipo não é carregado pelo site. Para reverter, voltar ao commit base ou reverter o commit isolado na branch de trabalho. Para retornar à referência use Dr. Axio · original. Os rascunhos de teste usam apenas names.avatar.lab.v1. Nenhuma migração ou restauração de dados de produção é necessária.
