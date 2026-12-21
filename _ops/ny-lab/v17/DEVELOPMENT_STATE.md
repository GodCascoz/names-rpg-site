# Fase 17 · Desempenho e multiplayer para 50 jogadores

21/12/2026 · experiment/multiplayer-50-phase-17 · base c004527 (Fase 16). Implementação experimental. Meta de 50 conexões, ainda sem comprovação de capacidade. Site publicado na Fase 15 e público de acesso antecipado preservados.

## Alterações

- O diagnóstico da Fase 5 estimou 45,5 s entre correções individuais com 50 usuários devido à distribuição quadrática por canais. A v17 passa a usar ny_lab_sync_v17 por sala, uma consulta de sincronização em voo por aba, com listas de versões conhecidas e retorno de poses alteradas. Movimento, presença e novidades do chat chegam juntos. Entradas, trocas de sala, saída e perda de autorização continuam usando a identidade do servidor. O envio de falas, a moderação, o histórico anterior e as técnicas conservam as permissões de v15/v16.
- Em movimento, intervalo nominal entre consultas de 330 a 950 ms conforme a população, com variação para evitar chamadas simultâneas. Com 50 clientes ativos a meta de 900 ms equivale a cerca de 56 consultas de sincronização por segundo na sala, além das outras operações. Não é latência medida. Gestos e recuperação de acúmulo podem elevar a frequência. Em repouso há espaçamento maior. O volume de dados ainda cresce com o número de avatares em movimento.
- Cada conexão mantém somente a última pose em tabela não registrada no WAL. Mudanças de chat usam referências, sem duplicar o texto. O histórico continua paginado. A tela mantém até 120 mensagens recentes e uma página anterior. Balões atrasados expiram sem apagar mensagens. Uma aba oculta suspende a sincronização e ao retornar após uma ausência longa refaz a entrada.
- A câmera descarta avatares remotos externos à área visível antes da ordenação por profundidade. Reutilização de vetores de desenho, repouso dos atores estabilizados e limite de repintura em telas de alta frequência nas salas maiores. O relógio do movimento local permanece independente. A malha de diagnóstico do Ômega mostra FPS de desenho, tempo médio de desenho, quantidade online e duração da consulta.

## Instalação e continuidade

- Somente análise de sintaxe JS. SQL não instalado ou executado. Primeiro instalar a migração v16 e depois _ops/ny-lab/v17/install.sql em ambiente autorizado. A segunda cria tabelas, sequência, gatilho no chat do laboratório e a função de sincronização. Não misturar versões de cliente na mesma sala para medir presença e movimento. Reversão do cliente para v16 independente dos registros existentes.
- Fase 18 · homologação, testes e segurança. Atualizar as simulações antigas de canais para os lotes v17. Medir com 1, 10, 25 e 50 conexões independentes em ambiente de carga autorizado. Avaliar p95 de atraso ponta a ponta, FPS em celular, custo SQL, tráfego, pausas, retomada, intervalos de rede, revogação, isolamento, moderação, paginação e troca de cenários. Conferir se os custos cabem no projeto antes de ampliar o acesso. Nenhum serviço contratado.
- Fase 19 · aperfeiçoamento artístico, mecânico e visual. Fase 20 · integração e publicação definitiva. Não iniciadas.
