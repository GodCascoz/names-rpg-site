## 21/12/2026 · Fase 18 · Interface social experimental

- Clique no avatar identifica a pessoa pela presença na sala. O personagem local se orienta sem mudar de posição. Toques repetidos alternam personagens sobrepostos.
- Menus pessoal e social, acesso aos visuais autorizados em Van Dyne’s e consulta à ficha aprovada. Barra central com quatro estilos de HQ, balões na cabeça, histórico translúcido, janelas móveis e redimensionáveis, celular e amigos online.
- O Modo Livre mantém a conversa na janela do jogo, inclusive entre mapas. A entrega usa uma tabela de entrega UNLOGGED com janela de 90 segundos e limpeza nas próximas escritas. Sem inclusão nas memórias. Sussurros ficam separados por sala e restritos às partes e à administração. Entrega incremental e limpeza após uma hora na próxima escrita.
- Memórias de Sessões vinculam ao leitor apenas as novas mensagens públicas durante a adesão individual de jogador ou mestre. A opção acompanha o mesmo ingresso na sessão e começa desligada em nova visita. O painel usa a autorização do servidor. A entrada na Área do Jogador está em assets/areas-celestiais-v1.js, separada da prévia isolada.
- VFX em dupla por 15 segundos após aceite. Amizade, mensagem direta e figurinhas usam as funções do site. Trocas atômicas de itens usam bens transferíveis atribuídos separadamente, sem alterar a ficha.
- Testes locais com banco descartável e funções do site simuladas. Executados social_test.mjs, transport.mjs, scene_test.mjs e stage_test.mjs com --social e --scenes, além de verificação de sintaxe. Dois clientes simulados em tela de computador e celular.
- Sem publicação ou mudança no Supabase real. Antes de instalar, preparar uma migração incremental para a base já existente. O conjunto de stage.mjs cria a estrutura completa de ensaio. Nunca instalar fixture.sql na produção. Pendentes a validação com contas reais de diferentes níveis de acesso, a troca completa de figurinhas, a concessão de itens e a conferência no site integrado.

## 21/12/2026 · Fase 18 · Carga social local
Executar node _ops/ny-lab/v18/load.mjs --social com PostgreSQL descartável. Sem a opção, permanece a medição v17. Contas sintéticas Ômega, movimento contínuo, três falas em Modo Livre e oito segundos medidos por grupo. Sem acesso ao banco real.

| Clientes | Movimento p95 ms | Chat p95 ms | Saída JSON KiB/s | SQL médio ms |
|---|---:|---:|---:|---:|
| 1 | — | — | 0,18 | 7,66 |
| 10 | 439,2 | 235,8 | 22,34 | 2,44 |
| 25 | 597,6 | 421,2 | 106,26 | 4,47 |
| 50 | 1041,1 | 791,6 | 266,84 | 13,03 |

Todos os 2450 pares convergiram com 50 clientes. Entregas sem duplicação e nenhuma pose residual. Saída 73,7% acima da medição histórica v17 de 153,59 KiB/s. A lista de presença completa é reenviada periodicamente. Medir o custo isolado e testar envio apenas quando mudar antes de ampliar o acesso. Restam duas contas reais, aparelho físico e validação de itens. Fases 19 e 20 não iniciadas.
