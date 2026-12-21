# Fase 13 · Cinematic VFX Engine

20/12/2026. Branch experiment/cinematic-vfx-phase-13, base b0aa7e0. Implementação exclusiva do laboratório Ômega. Não houve publicação na main, alteração do Modo Jogador original, instalação no Supabase ou criação de arquivos de mídia.

## Uso

- VFX ou F abre os controles locais. Escolher luz cósmica, espaço orbital, HEX ou destruição, regular intensidade e duração e aplicar no avatar ou marcar um ponto do cenário. Esc cancela a marcação. A destruição fica fixa no local do impacto. Outros efeitos podem seguir o avatar. A opção de conjuração dispara o efeito escolhido por três segundos.
- Uma composição ativa por vez. A troca de sala remove o efeito. As transições opcionais distinguem rua, porta e balsa. Pular dispensa a apresentação e mantém a espera pelo cenário e a verificação do destino.
- Abertura do local, narração de até 200 caracteres e cartelas dos oito civis. A narração pode citar um morador pelo nome. É possível habilitar uma apresentação por bairro na chegada. Pular ou Esc fecha a cinemática. O texto é apresentado como texto simples, sem envio à conversa.
- A simulação é visual e local. O espaço dá a impressão de suspensão, sem alterar a física. Fissuras, destroços, fogo, fumaça e tremor são reversíveis. A fuga usa o foco da destruição. Não há dano persistente, mudança nas colisões ou sincronização entre clientes.

## Continuidade

- assets/ny-lab/v13 contém view.js, director.js, optics.js e space.js. O fluxo do laboratório em v3 conecta a câmera e as viagens. v12/residents.js aceita o ponto de perigo opcional. A iluminação e o movimento reduzido aproveitam a Fase 11. O fundo orbital usa WebGL 2 sob demanda, limitado a 960 × 620 e 24 quadros por segundo, com alternativa sem WebGL. O modo econômico reduz partículas e dispensa a refração por célula.
- Testes e homologação adiados por orientação do responsável. Na rodada final, validar desempenho em celular e desktop, perda do contexto gráfico, movimento reduzido, ancoragem com zoom, cancelamento, troca de sala com erro, limite da narração, cartelas, fuga dos civis e preservação dos controles.
- Reversão por retirada do commit na branch experimental. Próxima etapa proposta, Fase 14, modos Livre, Capítulo e Evento. Raciocínio alto. Não iniciada.
