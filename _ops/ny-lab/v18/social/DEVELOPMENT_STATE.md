## 21/12/2026 · Fase 18 · Interface social experimental

- Clique no avatar identifica a pessoa pela presença na sala. O personagem local se orienta sem mudar de posição. Toques repetidos alternam personagens sobrepostos.
- Menus pessoal e social, acesso aos visuais autorizados em Van Dyne’s e consulta à ficha aprovada. Barra central com quatro estilos de HQ, balões na cabeça, histórico translúcido, janelas móveis e redimensionáveis, celular e amigos online.
- O Modo Livre mantém a conversa na janela do jogo, inclusive entre mapas. A entrega usa uma tabela de entrega UNLOGGED com janela de 90 segundos e limpeza nas próximas escritas. Sem inclusão nas memórias. Sussurros ficam separados por sala e restritos às partes e à administração. Entrega incremental e limpeza após uma hora na próxima escrita.
- Memórias de Sessões vinculam ao leitor apenas as novas mensagens públicas durante a adesão individual de jogador ou mestre. A opção acompanha o mesmo ingresso na sessão e começa desligada em nova visita. O painel usa a autorização do servidor. A entrada na Área do Jogador está em assets/areas-celestiais-v1.js, separada da prévia isolada.
- VFX em dupla por 15 segundos após aceite. Amizade, mensagem direta e figurinhas usam as funções do site. Trocas atômicas de itens usam bens transferíveis atribuídos separadamente, sem alterar a ficha.
- Testes locais com banco descartável e funções do site simuladas. Executados social_test.mjs, transport.mjs, scene_test.mjs e stage_test.mjs com --social e --scenes, além de verificação de sintaxe. Dois clientes simulados em tela de computador e celular.
- Sem publicação ou mudança no Supabase real. Antes de instalar, preparar uma migração incremental para a base já existente. O conjunto de stage.mjs cria a estrutura completa de ensaio. Nunca instalar fixture.sql na produção. Pendentes a validação com contas reais de diferentes níveis de acesso, a troca completa de figurinhas, a concessão de itens e a conferência no site integrado.

## 21/12/2026 · Fase 18 · Carga social local
Executar node _ops/ny-lab/v18/load.mjs --social com PostgreSQL descartável. Sem a opção, permanece a medição v17. Contas sintéticas Ômega, movimento contínuo, três falas em Modo Livre e oito segundos medidos por grupo. Sem acesso ao banco real.

| Clientes | Movimento p95 ms | Chat p95 ms | Saída JSON KiB/s | SQL médio ms |
|---|---:|---:|---:|---:|
| 1 | — | — | 0,18 | 7,66 |
| 10 | 439,2 | 235,8 | 22,34 | 2,44 |
| 25 | 597,6 | 421,2 | 106,26 | 4,47 |
| 50 | 1041,1 | 791,6 | 266,84 | 13,03 |

Todos os 2450 pares convergiram com 50 clientes. Entregas sem duplicação e nenhuma pose residual. Saída 73,7% acima da medição histórica v17 de 153,59 KiB/s. A lista de presença completa é reenviada periodicamente. Medir o custo isolado e testar envio apenas quando mudar antes de ampliar o acesso. Restam duas contas reais, aparelho físico e validação de itens. Fases 19 e 20 não iniciadas.

## 21/12/2026 · Fase 18 · Presença condicional e movimento
Base experimental 5907559. A primeira resposta entrega a lista completa. Cada fluxo mantém somente sua lista em memória. O servidor verifica ingresso e autorização antes de comparar a versão da lista ordenada. Se ela não mudar, envia apenas a referência junto dos demais dados sociais. Trocas de personagem, mudanças de nome, entradas e saídas atualizam a lista. Erro de referência pede nova cópia sem avançar cursores. Servidores antigos mantêm a cadência original. Salas ativas com 50 pessoas passam de 900 para 700 ms nominais. Sem mudanças em colisões, coordenadas, velocidade local ou permissões.

Comparação local de load.mjs --social com PostgreSQL descartável, movimento contínuo, oito segundos medidos por grupo e três falas. Valores antes → depois.

| Pessoas | Movimento p95 ms | Chat p95 ms | Saída JSON KiB/s | Consultas/s |
|---|---|---|---|---|
| 1 | — | — | 0,18 → 0,16 | 0,38 → 0,38 |
| 10 | 447,5 → 437,2 | 251 → 280,7 | 22,35 → 18,02 | 30,63 → 30,63 |
| 25 | 580,3 → 488,3 | 434,3 → 342 | 107,37 → 99,72 | 56 → 71,88 |
| 50 | 1062,5 → 851,6 | 747,4 → 680,1 | 271,71 → 192,06 | 56,25 → 69,38 |

Com 50, a lista consumia 113,38 KiB/s. Nenhum reenvio integral na janela estável, após aquecimento. Posições passaram de 140,57 para 170,9 KiB/s. SQL médio por chamada de 10,52 para 6,81 ms. Os 2450 pares convergiram. Nenhuma fala duplicada ou pose residual. Amostra curta sem latência de internet, renderização ou custo HTTP. Chat com 10 precisa de amostra maior.

Passaram transport.mjs, social_test.mjs e stage_test.mjs --social em Chromium. Nada publicado na main ou instalado no Supabase nesta rodada. Para homologação futura, atualizar incrementalmente apenas ny_lab_hub18 e ny_lab_sync_hub18 e o cliente versionado. Não reaplicar o instalador completo. Pendentes rede real, duas contas independentes e aparelho físico. Recomenda-se nível alto para otimizar os pacotes de movimento. Fase 19 não iniciada.

## 21/12/2026 · Fase 18 · Dr. Axio como referência

- Removidos o modelo visual separado de Axoloteu e seus cinco atlas no laboratório experimental. Mantidos o nome civil na ficha e os IDs de rede. O modelo antigo abre como Dr. Axio em projetos, mensagens e presença, sem escrita nos originais.
- A Fábrica usa o controle de animação, a cadência, os pontos de apoio e os efeitos do Dr. Axio nos recortes. As articulações dos recortes são estimadas pelas medidas, com pernas separadas e braços laterais. Ajustar proporções e inspecionar as oito direções antes de aprovar a arte. Texturas e calibração compartilhadas entre instâncias, cache de quadros do recorte limitado por pixels.
- Importar oito vistas, ajustar medidas e peças, exportar JSON. No ensaio sem ficha ativa, usar Ações → Testar JSON da Fábrica. Só o visual local muda. Os demais continuam vendo Dr. Axio. Não há envio da arte ou alteração da ficha. O processo não requer ChatGPT.
- Passaram avatar.mjs, rig.mjs, stride.mjs, studio.mjs, v18/transport.mjs e v18/stage_test.mjs --avatars --social com Chromium e banco descartável. Amostras em memória das artes existentes, 11 movimentos × 8 direções, troca no mapa e duas telas. Sem medição de ganho de FPS. A conferir com arte inédita e aparelho físico.
- Sem publicação na main, migração, mudanças no Modo Jogador original ou avanço de fase. Para exibir novas artes aos demais será necessário um fluxo de publicação vinculado às fichas com autorização do servidor. Ao gerar a homologação, preservar os arquivos não versionados exigidos por clientes anteriores.

## 21/12/2026 · Fase 18 · Publicação e sincronização de visuais

- Fluxo experimental na Fábrica após completar as oito vistas. Ômega escolhe uma ficha aprovada em Listar fichas aprovadas e usa Publicar visual na sala. Substituição com verificação de versão. Publicar localmente continua independente. As artes precisam ser fornecidas pelo editor. O processamento e a distribuição dispensam ChatGPT.
- A versão atual fica em ny_lab.avatar18 com acesso direto bloqueado. A função ny_lab_avatar18 restringe a escrita a Ômega e valida ficha, aprovação, sala, presença e versão para leitura. A lista de presença sinaliza a versão. O jogo baixa apenas visuais visíveis, com duas solicitações simultâneas por cliente. O PNG tem células de até 192 px e limite de 1 MiB. A escala e a cadência visuais acompanham as medidas. A física permanece no modelo base.
- Passaram avatar.mjs, stride.mjs, transport.mjs, social_test.mjs e stage_test.mjs --wardrobe em Chromium e PostgreSQL descartável. Duas contas Ômega simuladas, 88 combinações de movimento e direção com artes existentes, 201119 bytes de PNG na amostra, uma leitura por tela por versão, troca e revogação, proteção contra versão desatualizada, sala ou tíquete incorreto e escrita por Sigma.
- stage.mjs exporta avatarUpgrade() para a instalação social Ômega anterior. Ensaio local preservou presença e ficha. A função prepara uma tabela, uma RPC e atualiza as duas funções sociais. A migração completa de preview() é exclusiva de banco novo. Não reutilizar o gerador histórico release_omega.mjs para esta atualização.
- Sem alteração na main, no Supabase real ou no Modo Jogador original. Pendentes a publicação na homologação Ômega e a validação com contas reais e artes inéditas. Sem teste de carga nesta rodada.

## 21/12/2026 · Preparação da homologação Ômega de avatares

- Origem afaed6b e página de referência 8609d29. O Supabase da página é N.A.M.E.S. Na consulta de pré-instalação, as duas funções sociais coincidiam com a versão 84d0e7d. A tabela e a função de avatares ainda não existiam. Conferir de novo antes de instalar.
- Gerar com `node _ops/ny-lab/v18/release_avatars.mjs <cópia-da-main> <diretório-novo>` na raiz da branch experimental. Publicar somente o conteúdo de pages conforme files.json. Preservar os arquivos originais do jogo. incremental.sql é exclusivo da instalação social anterior e fica fora da página pública.
- Verificados 28 módulos isolados mais homologacao-18.html. O pacote reproduziu byte a byte os arquivos preparados e a migração de avatarUpgrade(). SHA256 do SQL 95d4fa06bfca0d9ca717bbd1045e8f51f683c0011546454d9dbc7dc08a57f9cb.
- Validação lógica com os dados publicados de Dr. Axio e Morrigan, 656 quadros por modelo, oito direções, três alturas, velocidades e IDs. Testado limite de dois pedidos, espera após falha e descarte ao sair. Sem novas capturas. Ainda sem alteração no Supabase e na main. Aguardando autorização para a instalação e publicação restrita a Ômega. Falta conferir na página com autenticação real.

## 21/12/2026 · Homologação Ômega de avatares publicada

- Autorizada e aplicada a migração ny_lab_omega_avatar18_shared_visuals em N.A.M.E.S. Tabela ny_lab.avatar18 com RLS, sem acesso direto de anon ou authenticated. As três funções verificadas estão sem execução anônima. Nenhum visual real foi gravado nesta validação.
- main 3bf4e0f36faffe6a112ea55f51b34c6b67891935, implantação Pages 169 concluída. Somente homologacao-18.html e 28 módulos .h18.js. Entrada https://godcascoz.github.io/names-rpg-site/homologacao-18.html?rev=afaed6b . O Modo Jogador original foi preservado.
- Navegador com sessão Ômega autenticada. A Fábrica exibiu Dr. Axio como padrão, Morrigan como alternativa e 11 movimentos. Conferidos o aceno de Dr. Axio e a corrida de Morrigan na prévia. Modo Livre online com 1 conta, troca para Morrigan, pose heroica, retorno ao Dr. Axio e botão Testar JSON da Fábrica. Ensaio fechado sem salvar e sem enviar mensagens.
- Publicação e sincronização de arte personalizada em duas contas validadas somente no ambiente descartável. Próximo passo opcional com duas contas Ômega reais, ficha de teste autorizada e oito vistas. Não reaplicar a migração. Nenhuma mudança de fase.
