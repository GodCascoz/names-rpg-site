# Fase 8 · Midtown e West Side

20/12/2026. Branch experiment/midtown-west-side-phase-8, base ee9a9c4. Implementação experimental. Testes e homologações adiados por solicitação do responsável até o fim de todas as fases. Não houve publicação em produção.

## Conteúdo

- Chelsea, galeria de West 24th Street e passagem sob a High Line.
- Hell’s Kitchen, Ninth Avenue, academia de boxe e escritório de advocacia.
- Midtown, praça de Times Square, escadaria vermelha, letreiros e transmissão do Edifício Baxter.
- Gramercy Park, portão fechado, jardim e calçada no perímetro.
- Stuyvesant Town, passeio em torno da fonte do Oval e mural comunitário.

Cinco fundos WebP originais, sem personagens incorporados. A High Line é parte do cenário. O bairro permite explorar o nível da rua. As dez interações são relatos ambientais independentes das pistas de Greenwich Village, sem criar missões, alterar fichas ou estabelecer eventos da campanha.

## Passagens

Os trechos condensam deslocamentos entre recortes de Manhattan. Cada conexão permite ida e volta.

| Origem | Destino | Via |
|---|---|---|
| Greenwich Village | Chelsea | West 14th Street |
| Chelsea | Hell’s Kitchen | Tenth Avenue |
| Hell’s Kitchen | Midtown | West 42nd Street |
| Chelsea | Midtown | Seventh Avenue |
| Chelsea | Gramercy Park | West 23rd Street |
| Midtown | Gramercy Park | Park Avenue South |
| Gramercy Park | Stuyvesant Town | East 20th Street |
| Lower East Side | Stuyvesant Town | First Avenue |

## Continuidade

- assets/ny-lab/v8 contém os cinco mapas e manhattan.js. v4/rooms.js reúne os dois conjuntos de extensões. Em v3, game.js separa os relatos das pistas originais e apresenta as saídas diretas antes das rotas indiretas. surface.js, entry.js, verify.js e homologacao.html identificam a versão. v6/world.js incorpora os relatos como objetos nos novos modelos. Os módulos de interface, desenho e armazenamento do editor passam a carregar as referências atualizadas.
- v5/link.js reconhece os novos IDs de 11 a 15. Os IDs anteriores foram mantidos. A proposta v8/rooms.sql substitui a proposta pendente da Fase 7 para a futura implantação. Não executar ambas. Sem alteração do Supabase atual. A conversa nos novos ambientes depende dessa implantação autorizada.
- Para a rodada final, verificar os 16 sentidos de travessia, colisões, máscaras, elevação de Midtown, caminhos da fonte, contagem independente das pistas, pré-carga, uso em celular, modelos e isolamento das salas. Nenhum desses testes foi executado nesta etapa.
- Reversão por retirada do commit da Fase 8 na branch experimental. Próxima etapa sob solicitação, Fase 9, expansão residencial e norte. Raciocínio alto. Não iniciada.
