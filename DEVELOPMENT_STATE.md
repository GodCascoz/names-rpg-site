# MARVEL'S NEW YORK — ENGINE LAB

17/12/2026 · Fase 0 parcial · Auditoria e isolamento

Base GodCascoz/names-rpg-site @ f50e3b1acb1413d08bec7e22b0afc32d9b3eaba0. Branch experiment/engine-lab-phase-0. Única mudança persistente neste commit em DEVELOPMENT_STATE.md. Nenhum asset, deploy, alteração de banco ou mudança do Modo Jogador. Referência disponível em Texto colado(3).txt, seções 2, 3, 23, 24 e 27. Dossiê Mestre não localizado nas buscas por título.

## Diagnóstico verificado

- Entrada em index.html com import map, módulos compilados e CSS em assets/. inicio-beta-v1.js carrega leitura-beta-v1.js, que referencia visao-beta-v1.js e o cliente Supabase. package.json, AGENTS.md e DEVELOPMENT_STATE.md ausentes na raiz da base. Inventário de versões e fontes de build incompleto.
- visao-beta-v1.js abre a sala existente em iframe srcdoc com sandbox allow-scripts. A ponte verifica a janela de origem e usa MessageChannel. Fechar remove ouvintes e sinaliza saída. A Fábrica usa outro iframe e fabrica_personagem delega a sessions_private.fabrica_hq.
- A implementação da sala é dinâmica. abrir_laboratorio_omega lê sessions_private.cenas_omega. Tamanhos em bytes e MD5 para detectar mudanças antes de repetir medições.

| ID | bytes | MD5 |
|---|---:|---|
| sala |835706|df7689cf35e709f22a274081669963f8|
| bg |530972|e846189b89d6034fb81b592ae526fb40|
| sprites |1644587|77150058a55863fad2b6c4624ac3d5c9|
| nola-v1-3 |572004|fda4f1397b2d37b5fb3c79164a52b7c1|

São tamanhos armazenados antes das substituições e da compressão HTTP. A entrada decodifica fundo e sprites antes de solicitar Jackson Square via sincronizar_ensaio. O mapa esperado mede 1536 × 1024.
- Canvas 2D e requestAnimationFrame. Câmera por escala e translação. Projeção das células com x ± 2y e largura em função de pixels por metro. Zona 3 usa 31 px/m. Ordenação dos atores por Y, X e identificador. Não foi aferido ângulo de 35°.
- rebuild amostra o piso a cada 6 unidades, testa polígonos, altura, ligações diagonais e alcance a partir da entrada. floorCache guarda a malha por zona. canFitRoom considera altura em cm, voo, teto e área ocupada. tick percorre a rota por tempo decorrido limitado a 65 ms. AV2 usa atlas, direção, quadros e poses. A fábrica e os avatares atuais permanecem intactos.
- Presença, clima, NPCs, portais e mensagens usam a ponte de RPC. updateFlow integra balões ao ciclo de desenho. sendFlow aceita limites diferentes conforme canal e narrador. seenFlow é podado com histórico de 1000 chaves. Não houve tráfego simulado de jogadores.
- Supabase consultado apenas por SELECT. abrir_laboratorio_omega, sincronizar_ensaio e biblioteca_avatares_omega permitem execução por authenticated e negam anon. A abertura verifica profiles.rank por auth.uid() e permite admin, alpha e sigma. Não reutilizar essa autorização para o novo Lab.
- RLS ativo em avatar_v2. Inativo em cenas_omega, ensaio_presenca, ensaio_falas, planos_sala e edicao_mundo. Nas seis tabelas, anon e authenticated têm uso do esquema, mas nenhum privilégio direto de SELECT, INSERT, UPDATE ou DELETE verificado. Isso não comprova exposição. Revisão das políticas e dos caminhos indiretos ainda parcial.

## Medição reproduzível

Node.js 24.24.0 em três processos novos. Script original da sala passou em node --check com marcador de sprites substituído por []. Recorte de física sem DOM, sem fichas e sem rede. Em cada execução houve 5098 nós, entrada válida, arestas recíprocas e mesma entrada e contagem após cache.

| Execução | rebuild inicial (ms) | cache (ms) | heap JS após teste (bytes) |
|---|---:|---:|---:|
| 1 |172,50|1,74|13912776|
| 2 |184,65|3,29|12993536|
| 3 |177,01|1,72|16470528|

Medianas de 177,01 ms e 1,74 ms. Heap do processo inclui o código e a instrumentação. Não mede memória da aba nem FPS. Para reproduzir, usar cópia temporária de sala com nome v e hash acima. Executar o trecho em Node em ambiente isolado, três vezes. Não versionar conteúdo privado.

```js
const v=require('fs').readFileSync('v','utf8');
const src=v.slice(v.indexOf('const atlasRooms='),v.indexOf('function find(start,end')).replace(/,mask=document.*\nconst mc=mask.getContext\("2d"\),index=/,';const index=');
require('vm').runInNewContext("const zone=3;"+src+`
let t=now();rebuild();let cold=now()-t, first=at(atlasRooms[zone].spawn), n=nodes.size;
if(!first||!n||[...nodes.values()].some(p=>p.edges.some(q=>!q.edges.includes(p))))throw Error("grid");
t=now();rebuild();let warm=now()-t;if(at(atlasRooms[zone].spawn)!==first||nodes.size!==n) throw Error("cache");
log(n,cold.toFixed(2),warm.toFixed(2),mem());
`,{now:()=>performance.now(),log:console.log,mem:()=>process.memoryUsage().heapUsed},{timeout:6000})
```

## Hipóteses e próximos testes

A construção síncrona da grade pode atrasar a entrada. Medir no navegador antes de propor pré-processamento. Verificar custo de decodificação, retenção de floorCache e ouvintes após ciclos de entrada e saída. Nenhum vazamento ou erro de execução do jogo confirmado. O lançador local /usr/bin/chromium apontou para /usr/lib/chromium/chromium ausente. Faltam tempo de carga real, console, FPS, memória da aba, sessão autenticada, revisão de duplicações, dependências e políticas restantes. Recuperar o Dossiê e validar as fontes de publicação antes da Fase 1.

## Isolamento definido para a etapa futura

Manter a branch separada. Reservar namespace names:ny-lab:v1, assets em ny-lab/v1 e flag de servidor desligada por padrão. Exigir Ômega ou autorização individual explícita no servidor em cada operação. Não compartilhar presença, escrita, canais ou armazenamento com a sala atual. Esses mecanismos ainda não foram implementados. Não iniciar a Fase 1 sem solicitação.

Rollback da Fase 0 requer somente descartar a branch experimental se não houver trabalho posterior, ou reverter o commit documental nela. Produção permanece na main.
