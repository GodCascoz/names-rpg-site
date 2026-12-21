# Fase 10 · Greenpoint e transporte entre Brooklyn e Manhattan

20/12/2026. Branch experiment/greenpoint-brooklyn-phase-10, base 132be24. Implementação experimental, sem publicação na main ou mudança do Modo Jogador original.

- Greenpoint, Brooklyn, usa o ID 24. O catálogo contém 21 bairros e quatro interiores. assets/ny-lab/v10/brooklyn.js define o calçadão, o píer de India Street, os obstáculos, as máscaras e dois relatos. O World Editor usa o mesmo cenário como modelo.
- Duas rotas de balsa de ida e volta ligam Greenpoint ao Financial District (Wall Street, Pier 11) e a Midtown (East 34th Street). Os marcadores em Manhattan representam o acesso aos terminais. As travessias condensam a viagem sem simular horários e escalas. Referência geográfica [East River](https://images.ferry.nyc/wp-content/uploads/2026/06/01124238/051826_Summer_Schedule_ER.pdf).
- Em Bairros (M), as balsas disponíveis aparecem antes das ruas. Também é possível tocar na âncora ou usar E junto à saída. A transição usa a pré-carga existente e respeita a preferência por movimento reduzido.
- O cliente aceita a sala 24. A proposta v10/rooms.sql substitui as propostas das Fases 7 a 9. A conversa em Greenpoint depende da implantação autorizada no Supabase. Nenhum SQL foi executado.
- Testes e homologação adiados a pedido do responsável. Conferir os quatro sentidos de viagem, cancelamento antes do embarque, retorno em falha, cliques em telas pequenas, oclusão, bordas do píer, relatos, modelo do editor e isolamento das salas.
- Reversão pela retirada do commit da Fase 10 na branch experimental. Próxima etapa proposta, Fase 11, clima e iluminação dinâmica. Raciocínio alto. Não iniciada.
