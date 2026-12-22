# N.A.M.E.S. · Fábrica 3D · 22/12/2026

Base experimental 1f0f4e0f1014ad3380efa90cf4a61a8037a42f77. Escopo da mudança limitado a esta pasta. Otimizações anteriores pausadas. Fase 1 auditada em leitura. Fase 2 em prova de conceito, aguardando aprovação visual e funcional. Fases 3 a 5 não iniciadas.

## Revisão 01.9 · Ateliê 3D

- Prova de conceito local. restore/build.mjs ativa a extensão com ATELIER=1. hq/mesh.js recebe ajuste opcional sem alterar o comportamento padrão. Em atelier, extend.mjs conecta a edição original, fit.js e refine.js calibram a malha, editor.js e tools.* permitem escultura, argila, análise de contorno, encaixe e movimento. Instruções em atelier/README.md.
- Testes em Chromium WebGL por software com atelier/test.cjs, reload.js e reject.cjs. GLB intacto do Dr. Axio idêntico ao original. Refrato com 7 peças, 15 ossos e 4 ciclos reabertos no GLTFLoader com texturas. Conferidos oito rumos, escultura, desfazer e reabertura pelos dados de geometria e animação. Pequenas diferenças na codificação e arredondamento dos PNG podem alterar os bytes do arquivo. Validador GLB sem erros ou avisos nos casos ensaiados. A tela de 390 px abriu sem transbordar. Encaixe bloqueado com vista ausente e com referências incompatíveis no teste.
- Interseção sobre união das silhuetas em frente, costas e perfil direito. Refrato em volume livre 89/87/89%, articulado 90/89/92%, reimportado sem calibração 90/89/90%. Madona Celestial articulada passou de 74/74/47% para 79/78/67% nesta iteração. Revisar o perfil, as oclusões, os dedos e a continuidade das texturas. O resultado mede contorno e não equivale a aprovação visual. Sem comparação direta com modelos do Tripo ou geração externa.
- Retorno pela edição 01.8, ou reversão apenas deste commit experimental até 00673280c06a754eee501751c65e589e1f17b03b. Sem mudanças no site, no Modo Jogador ou nos dados de produção. Próxima etapa sugerida com raciocínio extra alto para segmentação de asas e vestuário e ensaio comparativo com as mesmas vistas.

## Revisão 01.8 · Retorno ao estúdio 3D original

- A pasta restore reúne build.mjs, link.js, gallery.js, layout.css, test.cjs e README.md. Recuperei a base aa6856a4e7fc4223e6ca09d2943b5f51835f1339 sem modificar os motores anteriores. O HTML 01.0 recompilado é idêntico ao original, SHA-256 a9c038a0792e7b557005c4b75344089529dc354a1794a49e1d52fa9f872a7ca3.
- A 01.8 mantém o piloto de quatro vistas com 18 peças, 25 ossos e repouso. O Elenco HQ abre separadamente com os ensaios da 01.7. Importações genéricas geram volume estático sem rig. A textura original do piloto inclui a armação desenhada. Não há IA externa, envio de imagens ou atualização do site e do banco.
- Testes em Chromium com WebGL por software. GLB de Dr. Axio idêntico nas duas edições, 10.860 triângulos e zero erros ou avisos. Comparação, malha, oito rumos, catálogo com 16 entradas e retorno em 390 px. Refrato e Madona Celestial com três vistas e GLB sem erros, ainda com perda de detalhes e componentes unidos.
- Retorno pela versão 01.7 ou reversão do commit desta revisão na branch experimental, base c91138171a97659f3e2d7beec1f0abdb45ca4b25. Próximo teste recomendado com raciocínio extra alto para reconstrução multivista e separação anatômica de um segundo piloto antes de ampliar o elenco.

## Revisão 01.7 · Renderização e silhuetas

Base e retorno f9d688a098289e1d9668508db144f987e5ddbe0b. Abrir a edição 01.6 intacta para comparação ou reverter apenas o commit 01.7 na branch experimental. Próximas revisões limitadas à fidelidade visual e às correções de renderização até aprovação. Sem mudanças no banco, fichas, site principal ou Modo Jogador.

- hq/contours.js, anatomy.js, surface.js e mesh.js. Volumes por seções curvas, projeção das três referências em textura circular, extremidades fechadas e componentes cranianos independentes. catalog.js, plumes.js e studio.js ajustam contornos, perfil, pétalas, asas e caudas. build.mjs, index.html e README.md identificam a edição.
- Comparação em Chromium com WebGL por software. Refrato 3D leste e Madona Celestial 2,5D sudeste em repouso, caminhada e corrida. Dr. Axio com seis brânquias, proteção da faixa dos olhos e cauda sem cópia na calça. Evitar mistura do perfil da mão na parte superior da coxa.
- check16.js e probe16.cjs. Regressão dos 16 visuais, 41 verificações por visual, oito rumos em cada projeção, três escalas e falhas induzidas. A proteção de projeção bloqueou inicialmente o Dr. Axio. Após o ajuste foram retestados os casos afetados. check-ui.cjs verificou 390 px, persistência, voo e exportações. GLB da Lady Bee validado sem erros ou avisos e reaberto com caminhada e materiais. Antenas com cor sólida.
- Pendente revisão artística de dedos, cabelo, roupas e anatomia oculta em ângulos intermediários. O volume é estimado por molde, sem geração externa. O teste detecta sobreposições conhecidas de textura, sem avaliar toda a anatomia. Próxima tarefa recomendada com raciocínio extra alto.

## Revisão 01.6 · Projeções HQ e 3D no N.A.M.E.S.

Base e retorno 71096a338b496e95eaea7bed38677e831a7b38c3. Escopo local da prova de conceito. Abra o HTML 01.5 intacto ou reverta o commit 01.6 na branch experimental. O novo perfil scale16 é um campo opcional do IndexedDB. Sem alterações em main, Supabase, Discord, Modo Jogador ou TIMELY. As pranchas e o HTML completo permanecem privados.

- hq/catalog.js, mesh.js, plumes.js e kinetics.js. Dez visuais adicionais incluindo as duas formas da Nebula. Total de 16 moldes. Malha por seções e texturas das pranchas. Esqueleto e pesos por membro, apoio, pulsos de voo, asas distintas de vespa, borboleta e harpia, caudas e mantos com amortecimento. Expressões frontais procedurais quando compatíveis.
- hq/studio.js, dual.js, app.js, pack.js, design.css, index.html e build.mjs. Câmera ortográfica e perspectiva, oito rumos, régua no cenário, tamanho uniforme de 0,22 a 2,75 vezes, perfil local, PNG e ZIP. check16.js inclui bateria técnica e exportação GLB com um ciclo. Procedimento em hq/README.md.
- Chromium com WebGL por software. Corrigidas a posição das pernas cruzadas, a abertura das asas em repouso sentado, caudas e capas fora de quadro, visibilidade deitado e exportação dos pesos e da hierarquia de nós. probe16.cjs verifica 16 × 41 casos, direções distintas, multiplicador uniforme e movimentos secundários. check-ui.cjs exercita tamanho, voo, pouso, gravação, 390 px e exportações. GLB da Lady Bee reaberto com texturas e caminhada em escala métrica. Validador sem erros ou avisos. ZIP de oito vistas íntegro.
- Limites. Estimativas de volume e altura, assimetrias e áreas ocultas exigem revisão. O GLB não transporta o shader de perfil, expressões ou efeitos de tela. Não houve reconstrução externa, validação de FPS em aparelhos reais ou homologação de colisões no jogo. Próximo passo recomendado com raciocínio alto, aprovar ângulos, asas, apoios e tecidos em escala de jogo antes da integração.

## Revisão 01.5 · Ensaio de movimentos e formas

Base e retorno 2cf42c4ed4585acab895bbf72eb08edbd9330499. Abrir o HTML 01.4 para voltar ao estúdio estático ou reverter apenas a revisão 01.5 na branch experimental. Configurações locais opcionais no campo lab da mesma coleção do navegador. Sem alterações em main, banco, contas, jogos, estúdio 3D ou permissões reais.

- hq/rig.js, motion.js e paint.js implementam recortes por membro, seis moldes, pontos de articulação e ciclos de frente e perfil. effects.js contém seis materiais e os efeitos gestuais. stage.js desenha e testa as poses. lab.js, app.js, index.html, design.css e build.mjs integram prévia, ajuste, salvamento local, quadro PNG e bateria. Instruções no README.
- 15 ensaios com quatro conjurações e meditação com e sem flutuação. 7 estados por ensaio incluindo a forma original. Corrigidos o comprimento das passadas, o giro repentino dos cotovelos no portal, a junção da cauda do Noctis, o pulso encoberto de Wanda e a seleção durante a restauração do navegador.
- Chromium local. probe.cjs passou 630 combinações no elenco completo. verify.cjs confirmou bloqueio em 70 combinações ao deslocar um cotovelo de propósito, restauração e novo teste, seleção local de forma, reabertura, quadro PNG, largura de 390 px e reimportação da Promethea. qa.cjs passou na regressão de recortes, persistência e exportação da edição anterior.
- Amostragem técnica em 49 tempos de esqueleto e quatro renderizações por combinação. Pendentes aprovação visual de poses e tecidos, avaliação de pranchas de proporções distintas e validação futura no motor. Sem exportação animada nem simulação física completa. As liberações locais servem apenas para preparar a seleção por personagem.

## Revisão 01.4 · Render HQ 2,5D

Base e retorno ecb21a1b5e9e06e3a7404be4948f8c9281d2b0b6. Estudo visual isolado em hq/. Para voltar, abrir o HTML 01.3 ou reverter o commit 01.4. Sem mudanças em produção, main, autenticação, banco, fichas ou estúdio 3D. Não transferir o HTML privado ao site. Reutilizar o código e integrar somente imagens autorizadas.

- hq/core.js e worker.js isolam as vistas por componentes, medem a referência Dr. Axio e adaptam contorno, proporção e hachuras. app.js, index.html e design.css implementam revisão dos recortes, comparação, salvamento local e prévia no cenário. pack.js exporta PNG, versão reduzida e manifesto. Montagem, teste e instruções em build.mjs, qa.cjs e README.md.
- Verbena, Noctis, Apostelwein, Promethea e Wanda têm frente, perfil para a direita e costas, além da pose de arte. A geração de uma ilustração inédita da Wanda foi bloqueada. O acabamento usa a prancha fornecida, com tratamento do fundo e ordem invertida das vistas.
- Chromium local em 1366 e 390 px. Conferidas 24 imagens incluindo Dr. Axio, importação, revisão obrigatória, rejeição de orientação repetida e imagem corrompida, restauração, reabertura após salvar, exportação e ausência de requisições HTTP. Cinco pacotes descompactados e conferidos. 20 PNGs com 9.383.268 bytes e 20 WebPs com 671.362 bytes a 384 px de altura. Não houve medição de FPS no jogo.
- Pendente aprovação visual da escala, do traço e das vistas. A edição processa a arte recebida e não garante redesenho de qualquer estilo. Sem rig, animações ou física nesta variante. Antes de conectar ao publicador, completar a esquerda e as quatro diagonais, validar pivôs, compatibilidade do formato e desempenho.

## Revisão 01.3 · Prancha de Wanda e prova de movimento

Base 18f3b61. O HTML anexado corresponde ao 01.2. A alteração segue isolada no N.A.M.E.S. Sem publicação do site, migração, chamadas pagas ou alteração do jogo original. O repositório contém código e documentação. Os insumos e os artefatos derivados permanecem privados.

- wanda.js calibra as vistas da prancha, articulações, pele, traje, tiara, amuleto, luvas, botas, mechas e manto. O traje ajustado acompanha os pesos do corpo. secondary.js integra três segmentos de cabelo e quatro de manto com molas e amortecimentos distintos. A simulação é pré-calculada para o ensaio, com valores ajustáveis no estúdio. Não há colisão universal em tempo real.
- transfer.js, axio.js e app.js permitem recorte assistido e transferência de aparência, inclusive no Dr. Axio. As imagens novas não geram automaticamente geometria solta ou segmentação. O usuário escolhe o recorte e a peça de destino. index.html e ui.css adicionam controles de personagem, movimento e prévia da biblioteca com câmera a 35°. build.mjs aceita as imagens privadas por parâmetro. Instruções no README.
- No ciclo inicial surgiram interseções entre mechas e ombros, manto e coxas. Reposicionei as ancoragens e as curvas de repouso e ajustei a compensação do giro da cabeça. Validação final em check_wanda.py no Blender 4.3.2, 145 quadros em cada cenário de profundidade e vento (100/55, 65/100, 140/100). Sem interseções detectadas de mechas ou manto com mangas, corpete, palmas, coxas e botas fora da primeira faixa costurada na cintura. As raízes capilares, encontros entre mechas, autocolisão de tecido, poses arbitrárias e outros movimentos estão fora desse teste.
- Seis testes unitários passaram. test-wanda.cjs validou importação, recorte, troca de personagem, persistência, enquadramentos, exportação, controles e largura móvel. smoke.cjs preservou os testes da edição anterior. Quatro exportações de Wanda passaram no glTF Validator sem erros ou avisos. Modelo inicial com 56 malhas, 19.512 triângulos, 22 ossos e 1.438.992 bytes.
- Pendente avaliação artística na biblioteca, sobretudo perfil, costas e caimento do manto. A leitura do cenário é uma prévia do estúdio. Não houve integração de sessão ou alteração da biblioteca de movimentos do jogo. Para reverter, reabrir 01.2 e reverter o commit desta revisão. Usar Salvar local na nova versão substitui o último estudo do mesmo navegador.

## Revisão 01.2 · Visuais alternativos do Dr. Axio

Base 33788d4. O HTML recebido confere com a versão 01.1. O escopo continua local, sem publicar ou avançar a engine. A versão estática e o traje original continuam disponíveis.

- Em axio.js, wardrobe.js e tailoring.js, as superfícies de tronco, mangas, calça e botas recebem coordenadas de textura vinculadas à seção do membro. A troca aplica uma textura compartilhada de 1024 × 1024 e mantém posições, normais, pesos, ossos e clipes. Só a textura opaca do novo traje recebe compressão JPEG na exportação. Cortes Abissal, Órbita e Vigília, sete paletas para geração e três cores editáveis.
- app.js, dressing.js, index.html e ui.css incluem o provador, desfazer, restauração e a coleção local looks:axio:v1. Cada visual contém versão, quatro escolhas e três cores, sem medidas. O GLB inclui o traje visível e a combinação em extras.outfit. Nomes dos favoritos ficam locais. O provador não troca a aparência de um jogador na sala.
- test.mjs passou em cinco testes. smoke.cjs, verify-look.cjs e check_blender.py cobrem o traje completo e a mistura de peças, a persistência após recarregar, o ajuste a 1,55 m e 140% de profundidade, o teste de articulação, o retorno ao original e a importação fora do estúdio. Os GLBs vestidos mediram 2.490.548 e 2.571.628 bytes, com zero erros e avisos no validador. O Blender 4.3.2 conferiu o visual combinado. Mesmos vértices, pesos, índices, esqueleto, animação e texturas das áreas protegidas. Na comparação do original 01.1 com o original 01.2, os 177 acessores e quatro texturas conferem independentemente da ordem de gravação dos blocos.
- Limite atual de roupas justas nas regiões calibradas do Dr. Axio. Tecidos soltos, novos volumes e classificação automática de roupas enviadas exigem trabalho separado. Validar artisticamente as combinações nas oito vistas antes de ampliar o escopo. Para voltar, escolher Original no provador ou usar o HTML 01.1 e reverter este commit. Sem migração de banco.

## Revisão 01.1 · Independência de membros e acessórios

Fase 2 em andamento. A versão 01.0 recebida corresponde ao build do commit aa6856a. A projeção de uma mesma prancha sobre regiões sobrepostas duplicava mãos, calçados e a armação. O piloto mantém a prancha de comparação intacta.

- axio.js e surfaces.js separam a geometria das duas mãos, das duas botas e dos cinco elementos dos óculos. A pele usa amostras limpas com olhos, narinas e boca. Calças e calçados usam materiais e coordenadas próprias. Os dedos acompanham cada pulso em conjunto. As partes ocultas na arte original, especialmente a traseira das calças, são estimadas. O pé descalço não foi modelado.
- app.js e index.html permitem testar cada lado no controle Teste de articulação. A pose é transitória. Há 22 malhas, 13.276 triângulos, 25 ossos e somente o clipe de repouso no GLB de 2.347.128 bytes. As importações comuns ainda produzem uma superfície estimada sem segmentação anatômica. Não usar como derivado publicado.
- smoke.cjs verificou ocultação, inspeção lateral, retorno ao repouso, exportação completa e parcial com 13 malhas, parâmetros, persistência e importação. O validador não acusou erros ou avisos. check_blender.py verificou em Blender 4.3.2 os materiais e pesos dos pulsos, joelhos, tornozelos e crânio. Os três testes de contrato passaram. Revisão visual em frente, perfil, costas e a 35 graus.
- No motor 2,5D foi testada localmente a seleção de frames do Dr. Axio em oito direções para andar, correr, sentar, deitar, voar, acenar, pose heroica, surpresa e conjurar. O jogo reutiliza poses entre ações. Não houve sessão online ou inclusão desses movimentos na malha 3D.
- Conferir o novo ajuste visual antes da Fase 3. Para reverter, abrir a versão 01.0 ou reverter somente o commit desta revisão para aa6856a. Sem mudança de banco, site, autenticação ou engine.

## Histórico da revisão 01.0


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
