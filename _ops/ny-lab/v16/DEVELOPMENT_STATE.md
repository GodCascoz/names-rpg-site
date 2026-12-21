# Fase 16 · Fichas, poderes e avatares

21/12/2026 · experiment/character-integration-phase-16 · base publicada 23014dd9c0f17414fd106a2aef90ed65e600ad69. Implementação experimental. Sem publicação, instalação ou alteração das fichas em produção.

## Uso

- Abrir Ficha e poderes pelo menu Modo ou pressionar P no mapa. Selecionar uma ficha própria aprovada, o visual e uma configuração do Power Grid. Usar personagem confirma a escolha nesta aba. No Modo Livre é possível trocar de ficha e voltar ao ensaio. Durante uma sessão ou reunião, a identidade já vinculada permanece a mesma.
- A ficha de Axoloteu com título Doutor Axio pode alternar entre os dois visuais. Morrigan usa o modelo correspondente. Os demais personagens usam um dos três modelos provisórios identificados na tela. Os nove registros de avatar consultados estavam em revisão ou validação. Nenhuma arte pendente foi publicada. A escolha visual não altera a identidade oficial.
- A escala usa as funções do próprio site. A grade mostra corrida, voo e nado separadamente, considerando a base e uma condição de cada vez. O voo baixo da ficha depende do valor de voo positivo e mantém teto, velocidade e colisões originais. A simulação de ameaça dos civis leva em conta a técnica do ator local. Os pacotes de movimento continuam cosméticos.
- Interpretar na sala envia uma ação com o título da técnica do expositor ou da habilidade de espécie registrada e aciona a animação. Os demais poderes de origem são referências de leitura. Não há rolagem, gasto automático, dano ou concessão de PP. O ensaio mantém os modelos originais e as falas sem vínculo são identificadas como ensaio.

## Integração e continuidade

- v16/roster.js usa a janela autenticada. A consulta de fichas próprias é filtrada pela triagem. A seleção consulta catalogo_fichas e nivel_jogador. v16/profile.js reaproveita o módulo cartas-ias-134a.js com uma exportação adicional das regras de escala. O jogo recebe apenas os campos de apresentação e chaves temporárias. A lista e a ficha ativa podem ser reutilizadas por 30 segundos. Atualizar força a releitura.
- v16/panel.js e view.js integram a seleção ao menu e ao avatar. A janela autenticada verifica a versão da ficha na ativação e na renovação de acesso. O servidor reconfirma dono, aprovação e revisão ao assinar falas e técnicas. O histórico recebe apenas codinome e indicação de técnica junto aos dados habituais da conversa.
- _ops/ny-lab/v16/install.sql é uma migração pendente que exige a Fase 15 instalada. Adiciona ny_lab.byline16 e public.ny_lab_persona_v16. A nova conversa depende dela para histórico e leitura. Aplicar em ambiente autorizado antes de disponibilizar o cliente. Manter o público pilot. Para reversão do cliente, restaurar a versão publicada da Fase 15, preservando dados.
- Conferência estática de sintaxe JS concluída sem executar o jogo. Na rodada final verificar permissões entre duas contas, perda de aprovação, troca de visual sem deslocamento, voo por condição, codinome no histórico, remoção, pausa, reconexão e uso simultâneo. Sem homologação ou testes funcionais nesta etapa.
- Próxima decisão de integração visual depende da aprovação dos avatares da Fábrica. Fase 17 não iniciada.
