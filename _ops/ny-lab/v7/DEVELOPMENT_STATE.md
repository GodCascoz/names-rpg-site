# Fase 7 · Expansão de Lower Manhattan

20/12/2026. Branch experiment/lower-manhattan-phase-7 a partir da Fase 6 em bd08845. Implementação experimental. Por decisão do responsável, todos os testes, ajustes artísticos e homologações ficam para o final das fases.

- Battery Park City, South Cove. Orla, mirante e caminho pelos jardins. Acesso por Chambers Street em Tribeca e Liberty Street no Financial District.
- Chinatown, Doyers Street. Comércio e rua curva. Acesso por Canal Street em SoHo, Baxter Street em Tribeca e Bowery na Lower East Side.
- Lower East Side, Orchard Street. Comércio, mural e beco lateral. Retorno a Chinatown pela Bowery.
- Três fundos WebP e geometria em assets/ny-lab/v7. Novas passagens em v4/rooms.js. Ajustes de navegação e carregamento em homologacao.html, v3 e v6. Os modelos do World Editor usam índices próprios. Mantidos os ambientes 0 a 7 do jogo. Novos ambientes 8 a 10 sem novos interiores.
- O cliente v5/link.js reconhece os novos IDs. O arquivo rooms.sql desta etapa prepara a ampliação da lista de salas. Não foi executado. O serviço atual continua limitado aos ambientes antigos. Sem alteração da main, do banco ou do Modo Jogador.
- Para a rodada final, revisar limites de colisão, profundidade, oclusão, caminhos de ida e volta, pré-carga, modelos no editor e isolamento da conversa. Homologar a mudança de salas somente com autorização. Reversão por retirada do commit da Fase 7 na branch experimental.
- Próxima etapa sob solicitação, Fase 8, com raciocínio alto para a expansão geográfica. Não iniciada.
