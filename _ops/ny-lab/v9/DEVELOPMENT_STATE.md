# Fase 9 · Expansão residencial e norte de Manhattan

20/12/2026. Branch experiment/uptown-northern-manhattan-phase-9, base 80dd5cd. Implementação experimental, sem publicação na main ou alteração do Supabase. Modo Jogador original preservado.

- IDs 16 a 23 em ordem — Upper West Side, Upper East Side, Morningside Heights, Manhattanville, Harlem, East Harlem, Washington Heights e Inwood. O laboratório passa a reunir 20 bairros e quatro interiores.
- assets/ny-lab/v9/uptown.js reúne oito fundos WebP originais, áreas caminháveis, obstáculos, máscaras, duas escadarias e 16 relatos independentes das pistas. Central Park aparece como travessia da Rua 79 entre os dois Upper Sides.
- As 13 conexões bidirecionais partem de Hell’s Kitchen e Midtown e chegam a Inwood por Washington Heights. O atlas e a pré-carga continuam a usar os mecanismos existentes. O World Editor usa o ponto de chegada da primeira rota ao criar modelos dos bairros de expansão. A correção também vale para novos modelos das Fases 7 e 8. Projetos salvos permanecem intactos.
- v5/link.js aceita IDs de 0 a 23. A proposta v9/rooms.sql substitui as propostas pendentes das Fases 7 e 8 para implantação futura autorizada. Não aplicar as versões anteriores em sequência. A conversa nos ambientes novos depende dessa implantação.
- Testes e homologação adiados por solicitação do responsável. Na rodada final, conferir os 26 sentidos de percurso, elevações e cliques nas escadas, oclusão, caminho e deque de Inwood, relatos, atlas em celular, pré-carga, entradas do editor, permissões e isolamento das salas.
- Reversão por retirada do commit da Fase 9 na branch experimental. Próxima etapa sob solicitação, Fase 10, Brooklyn a partir de Greenpoint. Raciocínio alto. Não iniciada.
