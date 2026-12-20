# Fase 6 · World Editor e Fábrica de Avatares

20/12/2026 · Implementação experimental em experiment/world-avatar-phase-6. Base 02ded40. Fase 7 não iniciada.

## Uso

Acesse homologacao.html na versão experimental. Após a confirmação do Rank Ômega, abra World Editor ou Fábrica de Avatares. Os dois compartilham o mesmo projeto durante a edição. Salve antes de fechar. Para continuar, escolha Rascunho ou uma versão e clique em Abrir.

- Em World Editor, selecione um dos quatro modelos ou escolha Imagem própria e Novo ambiente. Desenhe um piso e marque uma entrada. Escolha o elemento na lista para mover vértices e ajustar propriedades. Portais exigem outro ambiente. Escadas e rampas sobem na direção do topo da imagem. A malha usa pontos de navegação com verificação dos segmentos. Teste os percursos em Jogar.
- Na Fábrica, selecione um dos três modelos ou importe uma imagem local de corpo inteiro por direção. Ajuste o recorte antes de separar cabeça, tronco e pernas. Para recortes, use transparência e pernas separadas. O controle de proporções é manual. Espécie e anatomia são descritivas. A marcha usa duas cadeias articulares. Roupas longas, caudas e membros sobrepostos exigem revisão. As ações completas usam os atlas existentes. Para vistas próprias há repouso, marcha e corrida. Sem espelhamento. Complete as oito vistas para publicar ou exportar a prancha.
- Salvar grava um rascunho por conta no navegador. Publicar localmente cria uma versão nova após validação. O JSON contém as mídias importadas e deve ser guardado em local privado. Nenhuma imagem de ficha é consultada automaticamente. Não há sincronização entre dispositivos ou instalação dos projetos nas salas multiplayer. Limite de 12 ambientes e 24 MB por pacote exportado.

## Validação e manutenção

- Integração em homologacao.html e v3/{verify,entry,game,surface}.js. Novos módulos em assets/ny-lab/v6 para interface, desenho, movimentação, geometria, armazenamento e avatar. Nenhum novo arquivo de arte. Modo Jogador e Fábrica originais preservados.
- node _ops/ny-lab/studio.mjs passou nos quatro modelos, incluindo validação, histórico, recusa de mídia externa, obstáculos, desníveis e comprimento dos segmentos.
- python _ops/ny-lab/studio_test.py em Chromium com autenticação simulada. Passaram bloqueio sem permissão, importação de fundo, janela arrastável, rejeição de contorno cruzado, desfazer/refazer, portal Tribeca para SoHo, três personagens, recorte de Dr. Axio, bloqueio de vistas incompletas, atlas, exportação, reabertura, largura de 390 px e isolamento do multiplayer. Corrigida a seleção durante o carregamento da prévia. social_test.py passou com 1, 10, 25, 50 e 75 personagens simulados.
- Próximo passo com raciocínio médio. Homologar os dois editores com uma sessão real após autorização específica para publicação no laboratório. Revisão artística reservada para a etapa final. Para reverter, desfaça o commit da Fase 6 na branch experimental. Exporte os projetos locais antes de remover o acesso.
