# MARVEL'S NEW YORK — ENGINE LAB

17/12/2026 · Fase 3 publicada e validada tecnicamente no laboratório Ômega. Revisão artística pendente. Histórico da Fase 1 · Supabase ativo somente para Ômega com Discord. Página isolada publicada. Acesso confirmado com sessão Discord real já ativa. O registro mais recente ao fim prevalece sobre as regras anteriores de convite.

## Fase 0 · Histórico da auditoria e isolamento

Base GodCascoz/names-rpg-site @ f50e3b1acb1413d08bec7e22b0afc32d9b3eaba0. Branch experiment/engine-lab-phase-0. Mudanças persistentes restritas a DEVELOPMENT_STATE.md. Nenhum asset, deploy, alteração de banco ou mudança do Modo Jogador. Referência disponível em Texto colado(3).txt, seções 2, 3, 23, 24 e 27. O histórico menciona o Dossiê Mestre de Desenvolvimento de Jogos, mas não identifica uma cópia independente. As buscas por título e conteúdo recuperaram o comando de inicialização. A conformidade com um dossiê separado não foi validada.

## Diagnóstico verificado

- Entrada em index.html com import map, módulos compilados e CSS em assets/. inicio-beta-v1.js carrega leitura-beta-v1.js, que referencia visao-beta-v1.js e o cliente Supabase. package.json, AGENTS.md e DEVELOPMENT_STATE.md ausentes na raiz da base. Versões identificadas nos módulos distribuídos abaixo.
- visao-rede-1.js abre a sala existente em iframe srcdoc com sandbox allow-scripts. A ponte verifica a janela de origem e usa MessageChannel. Fechar remove ouvintes e sinaliza saída. A Fábrica usa outro iframe e fabrica_personagem delega a sessions_private.fabrica_hq.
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

## Fechamento da auditoria em 17/12/2026

A main e os quatro hashes permaneceram iguais. Foram reutilizados os resultados Node. A branch contém somente documentação. Nenhuma fase de implementação iniciada.

### Entrada ativa e dependências

O import map de index.html redireciona registros-beta-v1.js para registros-rede-1.js. Este último importa openLab de visao-rede-1.js. O menu “Sala de teste” permite admin, alpha e sigma. Correção da primeira análise — leitura-beta-v1.js importa previewClient e clearView de visao-beta-v1.js, cuja outra openLab tem código semelhante e não é a entrada desse menu. Os dois módulos têm funções de prévia em comum. A variante rede inclui ajuste móvel e notificações sociais. Preservar ambas até mapear todos os consumidores. Não se comprovou que o módulo beta inteiro esteja obsoleto.

No pacote servido, leitura inclui Lenis 1.3.30 e GSAP 3.15.1, nebula usa Three.js r187 e o cliente Supabase apresenta componentes 2.120.0. A sala usa Canvas 2D. Não inferir versões de compilação ou pipeline de deploy dos nomes dos arquivos. O GitHub não retornou execuções de workflow no commit-base. O checkout privado foi consultado pela API, sem publicar arquivos ou reconstruir a página.

### Desempenho em Jackson Square

Chromium 138.0.7204.0 headless temporário, 1366 × 768, DPR 1. Cinco aberturas na mesma página, cada uma com iframe sandbox novo. Foi usado o módulo visao-rede-1.js com exports removidos no teste. Sala, fundo, sprites e mapa reais, sem retratos pessoais. Cliente RPC local com perfil sigma sintético, terceiro sprite, 170 cm, sem outros participantes, eventos ou atlas pessoal. Rede interceptada. Na série principal a consulta social recebeu resposta genérica vazia de eventos. O controle adicional usou explicitamente zero convites e zero novidades. Sem login, escrita de presença ou tráfego real. A série de desempenho suprimiu a introdução. Uma abertura separada com introdução original não apresentou erros.

| Métrica | Mediana | Faixa nos cinco ciclos |
|---|---:|---:|
| openLab até a primeira chamada de desenho concluída | 1.016,7 ms | 937,3–1.313,4 ms |
| rebuild na entrada | 58,2 ms | 50,7–77,1 ms |
| Redesenhos/s em repouso | 16,34 | 16,25–16,37 |
| Redesenhos/s caminhando | 40,30 | 38,39–41,72 |
| P95 dos intervalos de animação caminhando | 34,9 ms | 33,4–43,2 ms |
| Heap JS na sala após coleta | 13,27 MiB | 12,52–13,48 MiB |

Para comparar, marcar o início antes de openLab, cronometrar rebuild na zona 3 e contar draw dentro de tick. Medir 2,5 s parado e 2,5 s após move para o primeiro nó acessível a 235–290 unidades da posição inicial. Confirmar deslocamento, 5.098 nós e conexão simulada. O ciclo em repouso teve mediana de 48,37 ticks/s e redesenho condicional com intervalo de 65 ms. Redesenhos são a medida de FPS do Canvas, sem inferir apresentação física pela GPU. Abertura com arquivos já disponíveis localmente exclui download, autenticação e latência. Zero erros de página, avisos de console, falhas de rede externa ou reconexões observadas nos cinco ciclos.

### Achados e controle de regressão

- AUD-01 · Atenção média · Retenção após fechar. Cada saída removeu o iframe do DOM e emitiu uma despedida. Medir Runtime.getHeapUsage e Memory.getDOMCounters após coleta forçada 450 ms depois. Heap antes da primeira abertura de 6,39 MiB e após cada saída de 7,25 / 13,41 / 13,40 / 13,41 / 13,44 MiB. Do segundo ao quinto ciclo ficaram dois documentos e 79 ouvintes contados pelo navegador. Um controle adicional manteve dois documentos após 7,8 s, sem novas chamadas. O snapshot mostrou o segundo documento ligado a objetos internos da janela. Um iframe vazio também reteve um documento em controle separado. Causa não isolada. Não houve crescimento contínuo de documentos ou ouvintes. Não atribuir vazamento à aplicação com essa amostra. Comparar com navegador interativo antes de alterar descarte de recursos. Heap JS não inclui toda a memória de imagens, processos ou GPU.
- AUD-02 · Atenção média · Custo síncrono da grade acima de 50 ms em cinco entradas. É uma parcela mensurada do carregamento. Avaliar cache apenas se o perfil no dispositivo alvo justificar. Repetir o teste preservando entrada e conectividade. O restante da latência não foi atribuído a um componente específico.
- AUD-03 · Manutenção · Duas implementações de openLab. Confirmar a importação ativa antes de mudar o menu. Nos testes locais, resposta negada 42501 produziu zero iframes, previewBeta bloqueou a abertura sem chamar RPC e abertura repetida manteve um único iframe. O contador de fala comum passou de 0/300 para 1/300. Nenhuma mensagem foi enviada.
- Não foram aplicadas correções na produção. Não foi identificado defeito funcional bloqueante no cenário medido.

### Autorizações e RLS

Leitura de metadados e definições SQL, sem executar operações de usuário. public tem 11 de 11 tabelas com RLS e sessions_private tem 33 de 43. As dez sem RLS não concedem SELECT, INSERT, UPDATE ou DELETE de tabela a anon ou authenticated. A única view identificada nos dois schemas não concede SELECT a esses papéis. Foram examinadas 21 políticas nos schemas public, sessions_private e storage. Entre 114 funções dos dois schemas da aplicação, todas as SECURITY DEFINER declaravam search_path. O inventário de privilégios não substitui testes com identidades reais.

| Caminho | Regra verificada |
|---|---|
| profiles e ranks | Leitura própria ou por administrador. alterar_rank exige administrador e recusa a própria conta. |
| fichas | SELECT para autenticados, inserção e atualização por dono ou administrador conforme políticas, exclusão administrativa. Não presumir privacidade integral das fichas. |
| Sala e sincronização | Abertura, biblioteca e sincronização exigem perfil admin, alpha ou sigma via auth.uid(). Sem EXECUTE anônimo. Administração controla clima e publicação, sigma tem restrições de NPC. |
| Avatar e Fábrica | avatar_fluxo_v2 limita revisão e publicação a admin. fabrica_personagem delega a fabrica_hq, que contempla player e filtra fichas por propriedade fora da administração. |
| Social | rede_babilonia verifica perfil e reserva moderação a admin. fluxo revalida o rank na sala. As funções com EXECUTE anônimo encontradas foram regras_de_acesso, sessoes_painel, colecao_celestial e sessions_private.painel. Não há evidência de que todas estejam expostas por HTTP. |
| Armazenamento | Buckets fichas e capas-sessoes públicos, cartas privado. Não usar os dois primeiros para material restrito do Lab. |

Limites de validação — medição de cliente isolada e revisão estática de autorização. Não houve teste ponta a ponta com Discord, confronto entre contas reais, ensaio de carga multiplayer ou medição de rede de produção. Esses resultados não certificam a operação ao vivo. Não mudar permissões atuais para adequá-las ao Lab.

## Isolamento definido para a etapa futura

Manter a branch separada. Reservar namespace names:ny-lab:v1, assets em ny-lab/v1 e flag de servidor desligada por padrão. Exigir Ômega ou autorização individual explícita no servidor em cada operação. Não compartilhar presença, escrita, canais ou armazenamento com a sala atual. Esses mecanismos ainda não foram implementados. A implementação autorizada da Fase 1 está descrita a seguir.

Rollback da Fase 0 requer somente descartar a branch experimental se não houver trabalho posterior, ou reverter os commits documentais nela. Produção permanece na main.

## Fase 1 · MARVEL’S NEW YORK — ENGINE LAB

Branch experiment/engine-lab-phase-1 criada sobre 0ca2a2445c5f8667dc7e6331eed785b7bd1cb546. Escopo encerrado na área restrita. Sem publicação, alteração de permissões de produção, criação de banco remoto, dependência nova em runtime ou produção de assets. Nenhuma sala, mapa, câmera, física ou avatar novo. Fase 2 não iniciada.

### Arquitetura e operação

- assets/registros-rede-1.js mantém a “Sala de teste” e os índices dos menus. Acrescenta a entrada opcional Engine Lab em Administração e Área do Jogador, depois dos itens atuais. Reaplicar esses dois pontos se o pacote compilado for reconstruído.
- assets/ny-lab/v1/entry.js consulta ny_lab_v1 para exibir o botão, novamente na abertura e a cada 30 s enquanto a autorização for longa. Ao voltar à aba, revalida. A resposta vale por até 60 s, limitada ao tempo restante do convite. Acesso revogado pode continuar visível até a próxima consulta ou expiração. Logout, mudança de área, remoção do menu e modo offline encerram o diálogo. Não grava em storage e não chama RPCs de sala.
- assets/ny-lab/v1/surface.js monta o painel em iframe com sandbox vazio, CSP sem scripts e sem rede. Recebe só categoria de acesso e comunicado como texto. Não recebe token, cliente Supabase, ID ou serviços do jogo. Os módulos estáticos podem ser lidos por quem acessar o site. A autorização protege o manifesto no banco. Nenhum segredo deve ser incluído nos módulos.
- _ops/ny-lab/install.sql cria schema privado ny_lab, release v1 desligada, convites testers por UUID com validade obrigatória e RPC pública SECURITY INVOKER sem parâmetros. RLS e perfil no servidor exigem Rank Ômega (admin) ou convite vigente. Nenhum rank adicional ganha acesso automático. O uso do cliente autenticado e a consulta de profiles.id e rank foram conferidos no projeto. A simulação de jogador não monta o atalho.
- A instalação SQL não foi aplicada no Supabase. Não existia branch de banco de teste no projeto. Em ambiente de homologação autorizado com profiles e Supabase Auth, executar a instalação uma vez com o proprietário, mantendo ny_lab fora dos schemas expostos. O proprietário pode registrar convites com user_id e expires_at na tabela ny_lab.testers e remover a linha para revogar. Ativar com UPDATE ny_lab.release SET enabled=true WHERE version=1. Só então servir os arquivos da branch nesse ambiente e reabrir a área do usuário. Sem a RPC ou com a flag desligada o botão permanece oculto. Nenhum convite real criado.
- Reversão operacional com UPDATE ny_lab.release SET enabled=false WHERE version=1. _ops/ny-lab/rollback.sql também revoga a execução da função sem excluir dados. Para desfazer o frontend, reverter o commit de Fase 1 na branch. Não executar estes procedimentos em produção sem autorização.

### Validação local

- _ops/ny-lab/check.mjs com Node 24 e @electric-sql/pglite 0.3.14 apenas para teste, em memória. Instalação, bloqueio anônimo, flag desligada, Ômega, Alpha e Sigma sem autorização vigente, jogador convidado, convite vencido, ausência de perfil, isolamento de linhas, recusa de escrita, revogação, rebaixamento de rank e rollback passaram.
- _ops/ny-lab/browser.py com Python Playwright e Chromium 138 headless, variável CHROMIUM apontando para o executável. Exercitou o construtor de navegação do pacote com cliente simulado e os dois módulos reais. Verificou prévia, ID divergente, erro de rede, negação, reabertura, resposta maliciosa exibida como texto, expiração, Escape, logout, remoção do menu e liberação da assinatura. Sem falhas JS ou pedidos externos nos testes. Tamanhos 1366 × 768, 375 × 667 e 844 × 390 sem transbordamento horizontal no painel. Comandos a partir da raiz com as dependências de teste instaladas: node _ops/ny-lab/check.mjs e python _ops/ny-lab/browser.py.
- Limite da validação — a simulação não substitui uma sessão Discord e um servidor PostgREST reais. Não foi verificado o site completo autenticado. Próximo passo recomendado é homologar a Fase 1 em ambiente separado com acesso autorizado antes de qualquer publicação. Aguardar instrução expressa para mudar de fase.

### Fase 1 · Pré-verificação da autenticação real em 17/12/2026

Branch experiment/engine-lab-phase-1, código 418b0632d7830daf9e9ef09ee32301078a0a53c5. A homologação ponta a ponta continua pendente. Não repetir a bateria local enquanto os módulos permanecerem iguais.

- O cliente usa PKCE, provedor custom:discord-identify e escopo identify. No Supabase do projeto, GET /auth/v1/settings retornou 200. A inicialização de /auth/v1/authorize com desafio PKCE retornou 302 para discord.com/oauth2/authorize. A requisição parou antes da autorização pessoal. GET /auth/v1/user sem token de sessão retornou 401 no_authorization.
- Verificação somente de existência confirmou vínculo de perfil admin ao provedor. Não foram coletados IDs pessoais ou tokens. Esse vínculo não comprova uma sessão atual. Não houve login completo nem abertura autenticada do laboratório.
- Nenhuma branch de banco disponível e public.ny_lab_v1() e ny_lab ausentes no banco do site. Aguardando escolha do ambiente e autorização de eventual custo ou alteração em produção. Não usar os outros projetos da conta. Nenhuma mudança de banco, permissão, serviço, site ou asset. Somente este registro foi atualizado.
- Próximo teste em ambiente autorizado: conferir callback e provedor Discord do ambiente, validar login pelo próprio titular, acesso Ômega, negação para usuário sem convite e encerramento da sessão. Não copiar credenciais entre ambientes. Fase 2 não iniciada. Reversão desta etapa limitada ao commit documental.

### Fase 1 · Instalação autorizada no Supabase atual · 17/12/2026

Migração ny_lab_v1_omega_only aplicada em vwhdnfgbggotudgnmhcd. Ambiente habilitado após verificação com a flag inicialmente desligada. Versão efetiva substitui a hipótese de convites. Não há tabela testers. O perfil deve ter rank admin e provedor custom:discord-identify nos metadados de aplicação da sessão. Nenhuma alteração em contas ou ranks. A função public.ny_lab_v1() usa invoker com search_path vazio. A única tabela nova ny_lab.release possui RLS e leitura condicionada. A aplicação não pode gravar nela.

Arquivos alinhados na branch experiment/engine-lab-phase-1 — _ops/ny-lab/{install.sql,rollback.sql,check.mjs,browser.py}, assets/ny-lab/v1/{entry.js,surface.js} e DEVELOPMENT_STATE.md. A instalação já ocorreu, não reaplicar. A definição SQL deixa a flag desligada por padrão. O backend foi ligado separadamente na transação de validação. O frontend agora rejeita até respostas do tipo tester. Nenhuma publicação do site ou alteração de menus da main nesta etapa.

Testes locais PGlite e Chromium aprovados. No banco real, testes transacionais sob o papel authenticated com claims locais de teste baseadas nos perfis existentes e respectivo provedor validaram a resposta Ômega para admin, negação para player e sigma e negação de admin com provedor divergente. Alpha coberto localmente. A API REST pública respondeu HTTP 401 e SQLSTATE 42501 à chamada sem sessão. As assinaturas MD5 agregadas das quatro funções do Modo Jogador e dos quatro conteúdos de sala monitorados permaneceram idênticas antes e depois da instalação. Nenhuma sessão de jogo foi iniciada.

Limite — os testes transacionais não representam uma sessão OAuth emitida pelo Discord. A validação do navegador com o titular ainda requer uma página com a versão experimental e callback permitido. Sem coletar senha, código ou token. Não publicar sem autorização. Próxima ação é validar entrada e saída de Ômega em uma prévia autorizada. Fase 2 não iniciada.

Rollback do backend somente se solicitado — desativar ny_lab.release.enabled ou aplicar _ops/ny-lab/rollback.sql para bloquear também a função, sem apagar dados. A reversão de código na branch não desfaz o banco.

### Fase 1 · Página isolada publicada em 17/12/2026

Commit 6121e35545d82d3c312aadaded63f31e4636b599 na main, com quatro adições apenas. URL https://godcascoz.github.io/names-rpg-site/homologacao.html . Foram adicionados homologacao.html e assets/ny-lab/v1/{entry,surface,verify}.js. Não mesclar a branch experimental inteira, que contém alterações de menu não publicadas. Não houve alterações no Modo Jogador, na página inicial, nas permissões ou no banco nesta publicação. Reverter apenas o commit de publicação para retirar a página.

GitHub Pages respondeu HTTP 200 após propagação. Os quatro arquivos servidos conferem byte a byte. Teste local com cliente oficial sem sessão bloqueou o painel. Simulação de Ômega abriu e fechou o painel. A página de entrada é pública e os dados do laboratório são restritos pelo Supabase. A página usa o login oficial em outra aba, verifica a identidade com getUser e exige resposta Ômega da RPC antes de disponibilizar a entrada. Para validar com sessão real, o titular deve entrar no Discord e retornar à aba de homologação. A confirmação posterior está registrada abaixo. Não iniciar Fase 2.

### Fase 1 · Homologação de acesso concluída

Em 17/12/2026, o navegador da validação já possuía uma sessão real do Discord no domínio publicado. A página confirmou o Rank Ômega após verificar o usuário e consultar ny_lab_v1. O painel abriu com “Acesso confirmado”, “Rank Ômega”, “Laboratório 01” e “Ambiente isolado”. Fechar devolveu o foco ao botão Engine Lab e a segunda abertura confirmou novamente a credencial. Não foi necessário inserir credenciais, desconectar a conta nem repetir o consentimento OAuth. O fluxo de primeira entrada a partir de uma conta desconectada não foi percorrido integralmente nesta sessão.

Estado final da Fase 1 — página publicada, acesso real Ômega homologado, sem alterações no Modo Jogador. Fase 2 não iniciada. Aguardar autorização expressa para prosseguir.

### Fase 2 · Greenwich Village · 17/12/2026

Branch experiment/greenwich-phase-2 a partir de 6121e35545d82d3c312aadaded63f31e4636b599. Implementação b00f77e22cb9907854558f5a6b18b259b838d5f1. Somente homologacao.html e nove arquivos em assets/ny-lab/v2/ compõem o pacote de publicação. Nenhuma alteração no Supabase, menus ou Modo Jogador. Não mesclar o histórico completo de desenvolvimento na main.

- Reaproveitamento de Atlas/art/village.png (NAMES-Atlas.zip) com codificação WebP para distribuição e da folha 0 de NEXUS (NAMES-Atlas-Quarteto.zip). PNG original preservado. Nenhuma imagem gerada. As referências à Bleecker Street e ao Sanctum orientam a interação fictícia, sem pretensão de mapa geográfico fiel.
- verify.js e entry.js mantêm a RPC Ômega da Fase 1. O documento de surface.js só é montado após a confirmação e executa o jogo em iframe sandbox allow-scripts sem same-origin nem rede de dados. A aba oculta esconde o painel, com revalidação ao retornar e remoção se expirar. Os arquivos estáticos do Pages são públicos. A autorização restringe a abertura pelo site e não constitui proteção dos arquivos de arte. Nenhuma credencial é enviada ao jogo.
- district.js contém calçadas, ruas, escada, patamar, obstáculos e três pontos examináveis. Coordenadas de mapa em pixels do plano do chão, conversão para XYZ em metros, projeção ortográfica a 35°. Calibração visual aproximada de 50 px/m antes da projeção. Personagem de teste de 1,80 m, patamar a 1,57 m, calçada a 0,13 m. A perspectiva já desenhada no fundo e a câmera de origem do atlas não foram alteradas. Grade de 5 px e busca A* com simplificação por visibilidade. Sem malha poligonal contínua. movement.js integra movimento a 60 Hz. game.js usa frames.js, cenário e sprites, acompanha os pés e repinta máscaras locais de primeiro plano. Oclusão calibrada para obstáculos da rota, sem reconstrução 3D de cada fachada.
- Controles: cliques ou toque no chão e nos três destinos, WASD/setas e E perto de uma pista. Arrastar move a câmera. Roda, pinça e botões ajustam zoom. ◎ segue, ⛶ enquadra, ◇ mostra grade e XYZ. Os três relatos são locais. Fechar reinicia a exploração. Sem gravação, multiplayer, interiores ou conexão com outros bairros.
- Teste node _ops/ny-lab/greenwich.mjs: 14.414 nós, 64 pares de origem/destino, projeção e inversa, altura constante, obstáculos, chegada por escada e distância igual em um segundo a 30, 60 e 120 Hz simulados. Navegador local Chromium 138 com acesso simulado validou entrada, rota Livraria → Jardim → Sanctum (3/3), fechamento, clique, teclado e oclusão visual atrás do poste central. Não confundir os testes de tempo fixo com medições de FPS.
- As primeiras transferências binárias foram truncadas antes do commit. As transferências em partes resultaram em blobs idênticos aos arquivos locais (village d7778952e5d4ac983564365a7d20fddb00446f11 e nexus 36d20cacfbc0a519a4b2ac90a7ce5f4d233ce64b).

- python _ops/ny-lab/touch.py com Playwright e Chromium em /tmp/chromium passou em 390 × 780 com toque simulado no chão, abertura dos três relatos, limpeza do iframe e console sem erros. Não é um teste com aparelho físico.
- A primeira atualização de main foi rejeitada pela revisão automática por compartilhar a publicação do site principal. O commit da fase está disponível na branch experimental. Após a confirmação do usuário, a atualização específica de main foi aceita. Rollback por reversão exclusiva do commit b00f77e22cb9907854558f5a6b18b259b838d5f1. O diretório v1 permanece intacto. Não iniciar a Fase 3.

### Fase 2 · Verificação da publicação em 17/12/2026

A main avançou de 6121e35545d82d3c312aadaded63f31e4636b599 para b00f77e22cb9907854558f5a6b18b259b838d5f1 sem force. Conferidos os dez arquivos servidos pelo GitHub Pages, byte a byte. Página https://godcascoz.github.io/names-rpg-site/homologacao.html?release=b00f77e . O site principal, os menus, o Modo Jogador e o banco não receberam alterações nesta rodada.

Sessão Discord Ômega existente confirmada na página publicada. O percurso Livraria → Jardim → Sanctum exibiu os três relatos e concluiu 3/3. O diagnóstico indicou calçada a 0,13 m e patamar a 1,57 m com projeção de 35°. A caminhada foi lenta no navegador remoto e excedeu a primeira espera de 15 s. O percurso terminou sem reinício. Causa não determinada, sem afirmar desempenho em dispositivos físicos. Próximo passo recomendado é medir a cadência de renderização e o tempo de deslocamento em primeiro plano antes da Fase 3. Nenhuma mudança adicional de fase autorizada.

### Fase 2 · Correção de desempenho do Nexus · 17/12/2026

Commit publicado 53d4b421985c51e6f13c8068a40049f0642bf1d3 após autorização para atualizar a main. Somente assets/ny-lab/v2/{game.js,movement.js,district.js}. Sem alterações de arte, Supabase, menus ou Modo Jogador. Branch experimental sincronizada com o teste adicional _ops/ny-lab/timing.mjs. Reversão por revert exclusivo do commit de desempenho na main.

- GV-02 · Lentidão de caminhada corrigida. O limite de 150 ms por quadro descartava tempo ativo quando o intervalo de desenho excedia 150 ms. A frequência exata do incidente original não foi medida. A reprodução sintética a 1 Hz deu 23 / 48 / 24 s para Livraria, Jardim e Sanctum. O mesmo percurso com o novo relógio leva 4 / 8 / 4 s nessa simulação, incluindo espera até a próxima atualização. Isso não aumenta a quantidade de quadros exibidos em aparelhos lentos.
- Mantidos 3,15 m/s e subpassos de 1/60 s. As rotas recuperam o tempo de primeiro plano até o destino. Pausa de aba não acumula deslocamento. Teclado processa mudanças de direção entre quadros, com teto de segurança de 2 s por bloqueio. O mapa usa camada independente e a pintura em repouso cai de 121 para 24 desenhos em 2 s no Chromium local. Otimizadas verificações de limites e recorte das máscaras. O diagnóstico ◇ exibe o tempo da rota desde o comando até a chegada.
- Verificações locais: node _ops/ny-lab/greenwich.mjs, node _ops/ny-lab/timing.mjs e python _ops/ny-lab/touch.py aprovados. As 64 rotas e os 14.414 pontos foram comparados com a base e permaneceram iguais. O teste de toque foi simulado. Com cadência normal local, Jardim antes 7,05 s e depois 7,07 s. Testada a retomada após pausa e a colisão com poste em atualização lenta.
- Conferidos os módulos servidos pelo Pages. Sessão real Ômega na URL https://godcascoz.github.io/names-rpg-site/homologacao.html?release=53d4b42 confirmou 3/3 pistas. Cronômetro do laboratório registrou 3,33 s até a Livraria, 7,08 s até o Jardim e 3,54 s até o Sanctum, patamar a 1,57 m. Uma execução de cada trecho. Recomendação: conferir a fluidez no aparelho alvo se necessário. Fase 3 não iniciada.


## Fase 3 · Avatar Engine · 17/12/2026

- Branch experiment/avatar-engine-phase-3 a partir de 1e6ce6d54d0dc9ee10432f40c1e43f5d37762174. Main 0cde97a9d2ddca5a017eb6c2b28b5611cf026582 com autorização do responsável apenas para homologacao.html e assets/ny-lab/v3/. A versão 2, o mapa, o relógio de movimento e as colisões foram mantidos. Nenhuma mudança no Modo Jogador, fichas, Supabase ou menus. Acesso da página via Discord e ny_lab_v1, restrito a Ômega. Como na Fase 2, a arte estática fica pública por URL. Sem identificadores de jogadores ou dados de sessão nos atlas.
- Dois visuais da mesma ficha, Axoloteu (piloto) e Dr. Axio (fusão HQ), ambos com 1,20 m. Morrigan (Moriga) com 1,65 m. Reutilizados Axoloteu-Piloto.zip, Axio-Fusao.zip e a pasta Moriga de Avatares-NAMES.zip. Para empacotar novamente, extraia as pastas piloto/compacto, Oficina e Moriga na raiz e execute python _ops/ny-lab/pack.py. Confere SHA-256 e limites, copia apenas as folhas WebP efetivamente usadas e gera módulos com parâmetros de reprodução. Os originais não foram alterados. Carregamento por personagem.
- Em Ações, use as setas para girar, teste as posturas e ative Correr antes de se mover. O inspetor amplia o mesmo quadro. Os três atlas trazem 13 sequências em 8 direções, incluindo transições. A corrida usa o ciclo de passos ajustado à distância. Conjuração, surpresa e pose heroica combinam quadros e efeitos, sem desenhos exclusivos. A aura permanece ao sentar. O voo do ensaio Ômega usa Z relativo ao solo até 1,80 m, respeita a malha de obstáculos em todo o percurso, mantém a sombra no chão e bloqueia pouso na escadaria inclinada. Não concede poderes à ficha. Apenas o trecho externo de Greenwich foi exercitado.
- Verificados node _ops/ny-lab/avatar.mjs, node _ops/ny-lab/timing.mjs e python _ops/ny-lab/avatar_touch.py com Chromium local em /tmp/chromium. 1.968 posições válidas nos arquivos reais, transições, escala, permissão de voo, teto, pouso, retomada e movimento. Teste de toque simulado, troca dos três modelos, voo com conjuração, corrida e 3 pistas. Um teste detectou que a legenda de conjuração ocultava o estado de voo. Agora exibe os dois estados e o teste passou. Perfil Sigma simulado não recebeu botão nem iframe. Inspeção visual de amostras em repouso, deitado e em voo nas oito orientações, além do painel em tela larga e estreita. Não houve aprovação artística humana.
- Rollback da página mediante autorização, revertendo primeiro o ajuste 800593cfa8fadc1e04b92bd6dfc117b59e408d3e e depois o commit 0cde97a9d2ddca5a017eb6c2b28b5611cf026582 na main ou restaurando homologacao.html de 53d4b421985c51e6f13c8068a40049f0642bf1d3. O v2 continua disponível. Nenhuma reversão de banco.
- Homologação real em https://godcascoz.github.io/names-rpg-site/homologacao.html?release=0cde97a com sessão Discord Ômega existente. Conferidos os 24 arquivos servidos byte a byte. Axoloteu sentado com aura, Dr. Axio em direção SO a 1,80 m e Morrigan a 1,65 m de altura corporal em voo conjurando a 1,80 m de elevação e pouso a 0 m. A velocidade do primeiro carregamento depende da rede. As folhas WebP de cada personagem somam de 1,77 a 5,43 MB.
- Ajuste posterior em 800593cfa8fadc1e04b92bd6dfc117b59e408d3e, restrito a assets/ny-lab/v3/game.js. Durante a troca, o seletor exibia o nome solicitado antes de a arte estar pronta e as ações ainda atingiam o avatar anterior. Agora avisa que está carregando, pausa a rota e bloqueia os comandos de personagem até concluir. Teste de toque atualizado para reter uma textura de Dr. Axio e verificar o bloqueio antes de liberá-la. Os três avatares e 3/3 pistas passaram novamente.
- Próximo passo na Fase 3, revisão artística dos três pilotos no dispositivo de destino, sobretudo cauda, capa, apoio dos pés e as quatro ações adaptadas. Raciocínio médio. Fase 4 não iniciada. Não converter outros avatares sem aprovação.

### Complemento de revisão visual · 17/12/2026

- Na publicação 800593c, sessão Ômega real, Dr. Axio no Jardim completou N → NE → L → SE → S → SO → O → NO → N. O painel manteve 1,20 m. A abertura anterior do relato do Jardim fechou o painel de ações, o que explica a espera sem confirmação do giro.
- Conferidas as 1.968 caixas dos quadros contra a prévia de 432 × 328, incluindo os pivôs e escalas por postura. A menor folga foi de 9,28 pixels internos em Morrigan. Não houve recorte do corpo no painel. Inspeção visual de oito passos de perfil e das oito vistas sentadas de cada piloto. A silhueta inclui cauda ou capa, então seu limite inferior não comprova contato individual dos pés.
- A pose sentada pressupõe apoio e o laboratório aceita qualquer piso plano. Pode parecer suspensa. Antes da aprovação artística, revisar o encaixe em assento de teste e o contato dos pés na marcha. Nenhuma arte nova, alteração na main ou avanço de fase nesta revisão.

### Fase 3 · Apoio dos pés e banco de ensaio · 17/12/2026

- Versão e7a15de68d3c46d35f08e502868faa487e702255. Escopo restrito a assets/ny-lab/v3/{avatar,game,paint,support,surface}.js. Reutiliza os três atlas e o relógio da Fase 2. Nenhuma mudança de sessão, Modo Jogador, Supabase, mapa ou arte estática.
- Abra Ações e acione Passo de ensaio. O ritmo de 12 quadros de marcha por segundo corresponde a aproximadamente 0,49 m/s para Axoloteu, 0,65 para Dr. Axio e 1,27 para Morrigan. A velocidade menor é opcional. Tocar de novo desliga o ensaio e Correr também o desativa. Em trânsito normal ficam 3,15 m/s andando, 5,10 correndo e 4,50 voando. Limites de cadência visual de 2,25 e 3 ciclos/s na caminhada e na corrida. O apoio fixo vale para o ensaio. As velocidades de trânsito excedem o comprimento das passadas desenhadas, com possível deslizamento residual.
- As posições das solas foram calibradas nos quadros da marcha, com aproximação sob oclusão de capa, cauda ou perna. O deslocamento de apresentação preserva a proporção do sprite e não altera a colisão, a trajetória ou a elevação. O suporte acompanha a direção em oito vistas, aparece ao sentar e desaparece ao levantar. É um banco temporário de prova individual. Nenhum mobiliário persistente ou sistema de reserva foi introduzido.
- Testes aprovados em node _ops/ny-lab/support.mjs, node _ops/ny-lab/avatar.mjs, node _ops/ny-lab/timing.mjs e python _ops/ny-lab/avatar_touch.py. São 2.880 amostras a 30/60 Hz em trajetos retilíneos alinhados e oblíquos nas oito direções, com deriva numérica da âncora abaixo de 0,001 px no ensaio. Esta medida não comprova precisão anatômica de cada pixel em curvas, escadas ou sob oclusão. Conferidas visualmente 24 vistas sentadas, marcha e contatos por amostragem. Troca lenta, corrida, posturas, voo, toque e três pistas passaram em Chromium local com autenticação simulada.
- Para reverter apenas este refinamento, mediante autorização, reverter e7a15de68d3c46d35f08e502868faa487e702255 na main e conferir a versão anterior 800593cfa8fadc1e04b92bd6dfc117b59e408d3e. Aguardar avaliação visual do responsável, inclusive nas curvas e com os pés sob a capa. Raciocínio médio para a revisão visual. Fase 4 não iniciada.
- Publicação verificada em https://godcascoz.github.io/names-rpg-site/homologacao.html?release=e7a15de. Os cinco arquivos servidos coincidiram byte a byte com os testes. Na sessão Discord Ômega ativa, Axoloteu sentado de perfil no banco (O) levantou ao escolher Livraria, passou de Ensaio para Andar durante a rota e registrou 1/3 ao chegar. Dr. Axio e Morrigan foram validados nesta revisão em Chromium local.

### Fase 3 · Revisão da marcha em trânsito · 17/12/2026

- Em e7a15de, sessão Discord Ômega real, confirmados Dr. Axio sentado em SO e O, Morrigan sentada em O e NO, bloqueio durante troca, saída do banco e chegada de Morrigan ao Jardim com 2/3 pistas. A unidade de altura podia ficar isolada na linha seguinte.
- Ajuste af609eeb19d7575cd66530c890f51ac94b2daad9 em avatar.js, game.js e surface.js do v3. Cadência em solo usa a distância calibrada das solas, mantendo os limites anteriores e as velocidades do mapa. Rótulo com quebra equilibrada. Sem alteração de arte, colisão, sessão, banco de dados ou Modo Jogador.
- node _ops/ny-lab/stride.mjs estima em oito direções retas a 60 Hz a média das excursões máximas da âncora por meio ciclo completo. Caminhada normal de 3,15 m/s antes → depois em cm por apoio, Axoloteu 61,3 → 52,8, Dr. Axio 50,2 → 50,2, Morrigan 70,3 → 34,3. Dr. Axio já atingia o limite de cadência. No ensaio lento a deriva numérica continua abaixo de 0,001 cm. São referências geométricas estimadas nos atlas, sem rastreamento anatômico pixel a pixel. A marcha de trânsito ainda desliza, especialmente nos pilotos menores.
- Testes locais de suporte, atlas, relógio, toque, posturas, voo, troca e três pistas aprovados. Testadas quebras dos rótulos em 390 × 780 e 1250 × 810. Reversão isolada mediante autorização com revert de af609eeb19d7575cd66530c890f51ac94b2daad9, retornando a e7a15de.
- Pendência de aprovação artística humana. Para nova redução mantendo velocidade e cadência, avaliar passadas desenhadas mais amplas. Raciocínio alto para eventual trabalho de animação. Nenhum quadro gerado. Fase 4 não iniciada.
