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
