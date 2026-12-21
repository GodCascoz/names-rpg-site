# Fase 15 · Modos de jogo, Painel do Mestre e gestão de sessões

20/12/2026 · experiment/session-director-phase-15 · base 8a9d16a. Implementação experimental. Sem instalação, publicação, testes ou homologação. Modo Jogador original preservado.

## Menu Modo (G)

- Modo Livre mantém os trajetos, pistas e relatos. Em v15/activities.js, cada enigma opcional usa a chave de bairro e índice do ponto, ambos a partir de zero. A interação exige aproximação e investigação. Nenhum local ativado até a configuração narrativa.
- Modo Saga, Modo Saga Evento e Modo Tie-In compartilham o botão Sessão. A lista usa inscrições, início pelo relógio do servidor e encerramento oficial ou local. Com mais de uma opção o jogador escolhe a sala. Saga é o padrão até o mestre configurar o tipo no laboratório. A classificação original do site é preservada.
- Modo Equipe usa Convites. O servidor exige criador e nove outros perfis distintos e habilitados da mesma afiliação, em um único envio. Equipe aparece imediatamente para o criador e após aceite individual para cada convidado. O criador pode encerrar a reunião. Sem mestre obrigatório. As bases reutilizam o interior 7 com identificação da afiliação. A conversa e a presença são separadas por reunião.

## Permissões e operação

- Jogador e Sigma usam as próprias inscrições e convites. Alfa prepara e conduz as sessões que Ômega lhe atribui. Ômega administra todas, atribui o mestre e mantém os editores. O acesso de condução é separado da entrada de inscrito. Participar de uma equipe não concede poderes de mestre.
- O painel mostra agenda, inscritos e conexões recentes por participante. Permite escolher cenário, modo, clima, horário do ambiente, civis, ameaça, efeitos e abertura. Em andamento permite entrar, narrar, pausar, retomar, reunir o grupo em outro bairro e encerrar a sala do laboratório sem alterar a sessão oficial ou os registros de RP.
- A sala acompanha o último estado salvo e a narração mais recente, sem fila histórica de narrações. A sincronização é periódica. O chat guarda seu histórico próprio. A edição usa revisão para recusar sobrescrita concorrente.
- v15/install.sql depende da instalação do laboratório das fases 1 e 5. As funções v15 cobrem os mapas até o ID 24 sem exigir as ampliações pendentes da RPC v5. A autenticação Discord e a liberação geral continuam obrigatórias. A interface v15 requer a nova migração. A configuração inicial de ny_lab.gate15 mantém apenas Ômega. Uma futura decisão de implantação poderá liberar pilot para Alfa e Sigma ou open também para jogadores.
- A homologação final deve cobrir permissões com contas distintas, início e encerramento, revogação da inscrição e da atribuição, troca de base, nove convites, recusa, aceite, pausa, narração, concorrência, isolamento entre grupos no mesmo bairro e retorno ao Livre. Nenhum convite real enviado.
- Próximo passo previsto, Fase 16, integração das fichas, poderes e avatares. Raciocínio extra alto. Fase não iniciada.
