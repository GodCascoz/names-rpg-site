# Fase 14 · Livre, Capítulo e Evento

20/12/2026. Branch experiment/game-modes-phase-14, base fbfc2a1. Apenas laboratório Ômega. Sem publicação na main, mudanças no Modo Jogador original, no Supabase ou nos acessos.

## Uso

- Escolher o modo na entrada do Engine Lab. O botão Modo ou a tecla G reabre a seleção. Continuar retoma o modo ativo. Os rascunhos de preparação ficam em memória enquanto o laboratório estiver aberto.
- Livre preserva a exploração e as investigações sem abertura obrigatória. Voltar ao Livre mantém o local e recupera período e clima anteriores à preparação.
- Capítulo pede título, bairro inicial, narração de até 200 caracteres, período e clima. Há uma segunda cena opcional em outro bairro. O atlas destaca a próxima passagem e a narração é exibida uma vez na chegada. O percurso continua aberto.
- Evento oferece Convergência cósmica, Órbita perdida, Ruptura HEX e Colapso urbano. O tema sugere um ambiente ajustável, define a abertura e as transições e dispara o efeito por 12 segundos na entrada de cada bairro externo. Aberturas podem ser revistas e puladas.
- O modo e as narrações são locais. A conversa continua compartilhada por bairro. Não há sala privada por modo, publicação de sessões, vínculo com fichas ou envio da preparação a outros jogadores.

## Continuidade

- v14/view.js e v14/modes.js implementam a seleção e a preparação. Em v3/game.js, a entrada inicial usa os mesmos mapas, colisões e pontos de chegada do laboratório. v5/social.js permite adiar a entrada na conversa até a escolha do bairro. v13/director.js reaproveita as cinemáticas e os efeitos existentes. Sem mídia nova.
- Testes e homologação adiados para a rodada final. Conferir acesso Ômega, escolha e troca dos modos, cancelamento, falhas de carregamento, chat inicial, rotas pelos 21 bairros e quatro interiores, segunda cena, temas, restauração do clima, teclado, telas pequenas e movimento reduzido.
- Reversão pela retirada do commit da Fase 14. Próxima etapa proposta, Fase 15, painel do mestre e gerenciamento de sessões. Raciocínio alto. Não iniciada.
