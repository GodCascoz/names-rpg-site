# Mundo de Batalha · Civis, clima e catástrofes

21/12/2026 · experiment/urban-effects-phase-18 · base 887e125b. Rodada experimental antes da homologação. O site publicado, o Modo Jogador original e o banco permanecem inalterados.

## Entrega

- Ambiente → Civis. Oito moradores preservados, mais doze com arte própria. Vinte perfis de 7 a 78 anos. Cinco por padrão, até vinte quando houver espaço. Três vistas ilustradas, espelhamento, projeção em oito direções, oito poses, cadência de Dr. Axio por distância e estatura. As poses são calculadas para o desenho de cada civil. O quadro atual é reutilizado por pedestre.
- Ambiente → Clima. Inverno decorado, neve, areia, pistas molhadas, reflexos e poças independentes do número de pedestres. A camada estática é reutilizada no mapa. Som de trovão opcional só em Tempestade. O clima continua suspenso nos interiores.
- VFX → Destruição e Catástrofes. Incêndios, fumaça, tremores, fissuras, som opcional e fuga dos civis. Terremoto, tsunami lateral, furacão, meteoros, erupção e maremoto com ondas sucessivas. Intensidade, duração, epicentro, qualidade econômica e redução de movimento. Efeitos locais reversíveis, sem regravar cenário ou colisões. Sem novos valores no protocolo de sessões compartilhadas.

## Verificação

Chromium local com dados sintéticos. Entrada do laboratório, vinte moradores em Greenwich Village, três vistas por perfil, caminhada, quatro climas, trovão somente na tempestade, sete efeitos, fuga, posição do jogador, áudio, redução de movimento, remoção e troca para SoHo. Inspeção visual por amostra e ajuste dos recortes de mãos, pernas e calçados. Reproduzir com CHROMIUM apontando para o executável e `node _ops/ny-lab/v18/stage_test.mjs --urban`. Sem teste de carga ou homologação externa.

## Transferência futura para o Timely

1. Ao concluir o jogo, congelar um commit de referência e inventariar páginas, módulos, fontes, mapas, atlas, trilhas, serviços e licenças. Incluir os três arquivos moradores-3.webp a moradores-5.webp junto das dependências estáticas existentes. O gerador stage.mjs produz apenas a sobreposição de módulos e HTML.
2. Empacotar a mesma versão em uma rota isolada e versionada no Timely. Preservar URLs relativas, proporções, resolução, políticas do iframe e tipos MIME. Comparar hashes do conteúdo publicado e evitar cache misto entre versões.
3. Em pré-produção, configurar origem, login Discord, retornos permitidos e integração Supabase com as mesmas permissões. Validar perfis, salas e sincronização entre contas sem copiar chaves privadas para o navegador.
4. Comparar capturas na mesma câmera, horário e fase de animação, trajetos, colisões, entradas, som, desempenho e reconexão nos dois sites, em desktop e celular. Exigir paridade aprovada. Só depois de autorização, alternar a entrada e manter retorno à versão anterior. Nenhuma transferência iniciada.

## Otimização gráfica · 21/12/2026

Base 98d2e38. Cada pedestre visível reutiliza até oito poses na direção atual. Virar ou iniciar a fuga invalida os quadros. O cache usa até 13,75 MiB de pixels RGBA para 20 civis, contra 1,72 MiB antes. A camada de fissuras usa até 6 MiB enquanto o evento estiver ativo. A fumaça e os brilhos reutilizam texturas de cor fixa. A lava mantém o pulso animado. O furacão ganhou névoa nas faixas de vento.

Medição local com Chromium, tela de 1152 × 768, 20 civis animados, qualidade completa, 16 quadros de aquecimento e 80 medidos por cena. Tempo mediano em ms, antes → depois, nas camadas gráficas isoladas após aquecimento.

- Civis 1,4 → 0,4. Inverno 6,6 → 5,3. Tempestade 6,9 → 5,2.
- Destruição 10,4 → 6,7. Terremoto 6,7 → 4,2. Erupção 12,9 → 9,0.
- Furacão 4,3 → 3,5. Tsunami 4,5 → 3,0. Maremoto 4,3 → 3,3. Meteoros 2,5 → 1,1.

Reprodução com CHROMIUM configurado e `node _ops/ny-lab/v18/urban_render.mjs` na raiz. Saída por cena em [mediana, percentil 95]. Não mede FPS de partida, rede ou uso real de memória. Uma tentativa de otimizar o gradiente do céu foi descartada por falta de ganho.

Passaram o teste local --urban e a conferência das silhuetas em 1.800 comparações entre versões. Nenhuma pose ausente. No máximo 0,12% de divergência por silhueta para diferenças de alfa acima de 12 em 255. Pendente conferir memória e fluidez em aparelho físico na homologação. Sem alteração de produção ou migração.

## Sincronização de sala · 21/12/2026

Base abbf66b. Somente branch experimental. A prévia continua local. Em Ambiente, Aplicar à sala compartilha período, clima e intensidade. Em VFX, Direção da sala compartilha destruição e seis catástrofes com intensidade, duração e epicentro. A remoção do clima é independente da remoção do efeito. Som, qualidade e redução de movimento permanecem individuais. Não sincroniza trajetórias dos civis.

A atualização acompanha o fluxo de presença e movimento. O estado é separado por sala e mapa. O relógio do servidor orienta a entrada tardia. O efeito temporizado expira pelo tempo transcorrido. Clima e efeitos sem duração persistem até remoção ou substituição na sala. A revisão evita sobrescrita concorrente e o identificador de comando evita reaplicação por perda de resposta.

O controle em Livre é de Ômega. Em sessões vale a direção existente, incluindo Alfa designado quando o piloto permitir seu acesso. Equipe não aceita direção compartilhada. A montagem padrão segue restrita a Ômega. A extensão aditiva em urban/scene.sql requer v17 e está incluída no gerador local. Não reaplicar a instalação completa sobre uma base já instalada.

Testes locais aprovados com dados sintéticos e PostgreSQL descartável. Dois clientes Chromium verificaram entrada tardia, relógio, ponto marcado, duração, remoção e troca de bairro. Cobertura de permissões, revogação, conflitos, repetição e recuperação de rede. Comandos em _ops/ny-lab/v18 a partir da raiz do projeto, com CHROMIUM configurado.

- node _ops/ny-lab/v18/scene_test.mjs
- node _ops/ny-lab/v18/transport.mjs
- node _ops/ny-lab/v18/stage_test.mjs --scenes
- node _ops/ny-lab/v18/stage_test.mjs --urban

Sem implantação externa. Pendentes autorização específica para a extensão e página isolada e, na rodada de homologação, medição de latência e validação com contas independentes.
