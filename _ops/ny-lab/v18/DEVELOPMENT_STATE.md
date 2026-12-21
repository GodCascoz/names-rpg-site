# Fase 18 · Homologação técnica do Mundo de Batalha

21/12/2026 · `experiment/qualification-phase-18` · base `d8a138f`. Etapa local aprovada com ressalvas. Homologação externa pendente. Sem publicação, alteração do Supabase, mudança no Modo Jogador original ou início da Fase 19.

## Correções verificadas

- O cálculo de rotas agora verifica os intervalos entre bordas de polígonos e a aproximação das elipses de colisão. A amostragem anterior permitia atalhos fora do piso em Chelsea e sobre um obstáculo em Manhattanville. Geometria, velocidade e rotina por quadro preservadas. Passaram 478 percursos a 60 Hz, com 97.989 passos em 21 bairros e 4 interiores.
- A perda da autorização bloqueava novas consultas e mantinha o histórico na tela. A desconexão agora limpa mensagens, página anterior, balões e renderização pendente. O banco mantém o histórico. O Chromium confirmou o bloqueio após a retirada do perfil do piloto.
- PostgreSQL 17.11 descartável, migrações 1, 5, 15, 16 e 17, perfis fictícios e acesso pilot. Passaram permissões, isolamento, horários, inscrições, delegação, pausa, retomada, encerramento, equipe com criador + 9 aceites, afiliação, fichas aprovadas, poderes, moderação, paginação de 125 mensagens, expiração e revogação. Foram simulados perda de resposta, reenvio, aba oculta e resposta tardia.
- Chromium 138 com as chamadas do jogo ligadas ao SQL local. World Editor, três modelos da Fábrica, ficha de Dr. Axio, escala, ação no chat, clima, civis, abertura dos efeitos, Greenwich Village → SoHo → Galeria Greene e sessão Sigma. Com 49 participantes remotos simulados em movimento e 5 civis, a média de desenho em 3 s foi 44,4 FPS em 1440 × 900 e 40,7 FPS em 390 × 780. Usamos os recursos locais do laboratório e uma janela redimensionada. A medição em celular físico continua pendente.

## Carga local

Cada participante usou uma conexão PostgreSQL independente, um tíquete e o agendador v17. Um processo Node simulou os clientes. Janela ativa de 8 s após aquecimento, amostras a cada 180 ms e três mensagens por grupo. A média SQL inclui entrada e estabilização. P95 de movimento mede da coleta da posição transmitida até a entrega do lote ao receptor, antes do desenho. O tráfego soma o JSON dos pedidos e respostas de sincronização, sem compressão ou cabeçalhos.

| Conexões | Consultas/s | SQL médio (ms) | P95 da consulta (ms) | P95 movimento (ms) | P95 chat (ms) | Total (KiB/s) | Saída (KiB/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0,25 | 3,43 | 3,3 | — | — | 0,13 | 0,09 |
| 10 | 30,5 | 0,93 | 1,8 | 437 | 296 | 23,99 | 17,20 |
| 25 | 56 | 1,97 | 1,8 | 584 | 431 | 96,42 | 77,01 |
| 50 | 56 | 4,82 | 2,2 | 1.011 | 863 | 183,98 | 153,59 |

Todos os 2.450 pares emissor–receptor do grupo de 50 convergiram para a última posição. As mensagens chegaram uma vez por cliente. Nenhuma pose permaneceu após a saída. O atraso de cerca de 1 s no movimento merece revisão antes da abertura. Mantida a taxa máxima observada de movimento contínuo, a saída equivale a cerca de 540 MiB por hora por sala. A estimativa exclui assets, autenticação, outras consultas e custos de transporte.

## Repetição e pendências

Na raiz do repositório, usar Node 24, pg 8.16.3, playwright-core 1.62.1 e Chromium. Definir `CHROMIUM` e `PG_BIN` para o executável do navegador e o diretório dos binários do PostgreSQL 17. Rodar como usuário comum. O laboratório cria e encerra um cluster temporário em loopback com senha aleatória. O histórico Git precisa conter `d415aae` e `be84b1d` para recuperar os scripts antigos ausentes no ramo publicado.

```sh
for suite in access transport routes load browser
do
  node "_ops/ny-lab/v18/$suite.mjs" || exit 1
done
```

Auth, Discord, catálogo, nível e Realtime foram simulados. Próximo passo da Fase 18 em ambiente de homologação autorizado com as migrações v16 e v17, contas reais, dispositivos físicos, rede variável e acompanhamento da cota. Confirmar a latência aceitável e o custo antes de ampliar o acesso. Nível recomendado alto.

## Preparação da homologação externa · 21/12/2026

- A página em produção abriu o menu com uma sessão Discord existente com acesso aos editores e ao Painel do Mestre. Sem iniciar partida, enviar mensagens ou refazer o login. A main estava em 23014dd, na Fase 15.
- Conferência somente de leitura no Supabase N.A.M.E.S. PostgreSQL 17.12, piloto ativo e colunas necessárias compatíveis. Não havia branch separada nem funções v16/v17 instaladas. O plano Free tem franquia de 5 GB de saída sem cache conforme https://supabase.com/docs/guides/platform/manage-your-usage/egress. A projeção de 540 MiB/h corresponderia a cerca de 9 h de sala cheia se toda a franquia estivesse livre e o tráfego fosse constante. O consumo real e o saldo não foram medidos.
- `stage.mjs` prepara uma migração única com limite de espera de 2 s para bloqueios e a página `homologacao-18.html` com módulos separados. A função `preview` aceita `omega` ou `pilot` e restringe as duas novas funções SQL. Somente o mapa `pages` de 22 arquivos se destina à publicação. Arte, entrada da Fase 15 e Modo Jogador originais preservados. A página usa as salas existentes, portanto convites, mensagens e comandos do mestre teriam efeito real.
- `node _ops/ny-lab/v18/stage_test.mjs` passou no PostgreSQL descartável para os dois públicos. O Chromium com identidade fictícia confirmou o bloqueio de Sigma na opção Ômega, a ficha de Dr. Axio, o estado online e a passagem até SoHo.
- Aguardando definição do público e autorização para instalar a migração e publicar a página. Nenhuma alteração externa no banco ou no Pages. Validar acesso, ficha, mapa e saída sem carga ou envio de mensagens. Permanecem pendentes a medição em aparelho físico e a verificação da cota disponível. Fase 19 não iniciada.
