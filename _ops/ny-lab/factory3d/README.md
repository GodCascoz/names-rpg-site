# N.A.M.E.S. · Fábrica de Avatares 3D

Experimento local da Fase 2. O jogo permanece na engine atual. Nenhuma chave, conexão com o site, gravação em ficha ou geração paga.

## Edição 01.3 · Wanda e Dr. Axio

Para reproduzir a edição com os dois pilotos, forneça em ordem os três WebP autorizados e preservados localmente. A verificação de integridade em build.mjs impede o uso involuntário de uma prancha diferente nas coordenadas calibradas. A edição sem imagens e a edição só com o Dr. Axio seguem disponíveis.

```sh
npm run build -- /caminho/Oficina/original.webp /caminho/wanda.webp /caminho/library.webp
WANDA_SHEET=/caminho/wanda.webp node test-wanda.cjs
blender -b --factory-startup --python-exit-code 1 -P check_wanda.py
```

A prancha da Feiticeira Escarlate como Feiticeira Suprema traz o crédito de design de Russell Dauterman. A arte, a biblioteca e as entregas que as incorporam ficam fora do repositório. A textura do GLB de Wanda inclui a prancha de origem. Conferir autorização antes de distribuir.

1. Abra o HTML local. Alterne entre Wanda e Dr. Axio. A Biblioteca a 35° serve para comparar escala, traço e iluminação. O contorno HQ é desenhado no estúdio. A imagem do cenário e o contorno não são exportados.
2. Em Vestir por imagem, carregue uma prancha ou use a fornecida. Escolha uma peça e arraste um retângulo sobre o tecido. Ajuste os campos de recorte para excluir pele, fundo e peças vizinhas. Use Aplicar à peça. As medidas do recorte se referem à imagem decodificada. A transferência envolve as superfícies já calibradas e repete a frente nas costas das peças ajustadas. O manto usa o próprio desdobramento. Retirar estampa recupera a textura anterior.
3. Salvar local conserva o último estudo, incluindo recortes, visibilidade, medidas e parâmetros de movimento. Trocar de personagem ou de traje sem salvar pode descartar ajustes. O armário de combinações de cores do Dr. Axio continua independente dos recortes de imagem. O GLB incorpora o resultado das peças visíveis.
4. Em Wanda, use Ensaio e ajuste Vento. Cabelo e Manto ativam ou desativam a resposta secundária. A ligação ao corpo permanece ativa. Os limites do ensaio são definidos por ancoragens e amplitudes calibradas. O exportador grava um ciclo de seis segundos amostrado a 20 Hz. O GLB pode ser reproduzido sem a Fábrica. Novos clipes de movimento requerem nova simulação e verificação de colisões.
5. O botão de comparação mostra a referência. As vistas laterais e traseiras parcialmente ocultas na prancha exigiram interpretação artística. A altura de 1,75 m até a tiara é um parâmetro de apresentação editável, sem vínculo com a ficha.

## Reproduzir

Dentro desta pasta, com Node 22 ou 24, npm e navegador WebGL 2, execute os comandos abaixo.

```sh
npm ci
npm run check
npm run build
```

Abra `dist/Fabrica-NAMES-3D.html` em uma janela própria. Essa compilação inicia sem imagens. A edição privada do piloto usa a prancha autorizada de 1536 × 1024 do arquivo Axio-Fusao.zip. A verificação de integridade evita aplicar as medidas a uma arte diferente.

```sh
npm run build -- /caminho/Oficina/original.webp
```

O HTML resultante contém as dependências, as licenças e a arte quando fornecida. Mantenha a edição com a arte em local privado. A exportação GLB inclui a textura completa mesmo ao ocultar peças. Salvar local substitui o último estudo no IndexedDB da origem do navegador. Use um perfil individual. O navegador pode isolar arquivos locais ou apagar esse armazenamento. Para conservar a geometria, exporte o GLB. Para conservar a possibilidade de editar, guarde as referências e os parâmetros.

## Inspeção do piloto

1. Escolha uma miniatura. A câmera frontal paralisa o repouso para comparar a vista com a referência. Desative Comparar para voltar à tela inteira.
2. Arraste, aproxime, alterne a malha e confira as oito direções. A câmera a 35° permite avaliar a silhueta no ângulo de apresentação. Repouso anima cabeça, coluna, braços, brânquias e cauda.
3. Ajuste a profundidade e a altura. Oculte componentes, desfaça ou restaure. A arte original permanece intacta. Desmarque Mãos, Botas e Óculos para verificar o corpo sem essas peças. O Teste de articulação flexiona cada lado com a reprodução pausada. Acione Repouso para sair do teste. A pose temporária não é salva nem exportada.
4. Para uma nova referência importe uma frente de corpo inteiro em PNG, JPEG ou WebP. Acrescente costas e perfil voltado à direita nos espaços correspondentes. Use transparência ou fundo plano e posturas coincidentes. O limite é de 8 MiB e 16 megapixels por entrada. A reconstrução por silhuetas estima a superfície, repete a frente na ausência de costas e não identifica articulações automaticamente. Ajuste o fundo e use Reconstruir volume.
5. Reabra o piloto em Dr. Axio · original. Só o piloto conta com rig assistido. Trocar as referências inicia outro estudo e limpa a pilha de desfazer. Nenhuma operação local aprova ou publica um personagem.

## Visuais · Van Dyne’s

Abra a edição do piloto. Na aba Visuais, selecione Abissal, Órbita ou Vigília. Gerar visual mistura novos cortes e uma paleta local. Personalize tronco, mangas, calça e botas separadamente. Original reverte apenas a roupa. O botão Dr. Axio · original na Biblioteca local recarrega o piloto inteiro. A aba Referências reúne os controles anteriores de importação.

Em Meus visuais, dê um nome ao traje e clique em Guardar. A coleção local armazena só cortes e cores no IndexedDB do navegador. Ela é separada de Salvar local, que guarda o último estudo com os parâmetros corporais e a visibilidade das peças. Clique em um nome para reaplicá-lo à pose, altura e profundidade atuais. A exportação grava a aparência em Dr-Axio-Visual.glb com o rig e o repouso.

O sistema atua em superfícies ajustadas já calibradas. O caimento acompanha os mesmos vértices da anatomia por meio de um mapa UV por parte. Volumes de roupas soltas, simulação física de tecidos e segmentação de referências genéricas não estão incluídos. Para outro avatar, calibrar os componentes e as costuras do seu modelo antes de ativar o provador. Nenhum serviço de IA é chamado.


## Validação opcional com a edição do piloto

```sh
npx playwright install chromium
node smoke.cjs
blender -b --factory-startup --python-exit-code 1 -P check_blender.py
```

Para usar um Chromium instalado, defina a variável CHROME com o caminho do executável antes do teste. O teste gera capturas e exportações em dist, somente com a referência do piloto. O script do Blender usa um processo separado e vazio. Não execute dentro de uma sessão de edição.

## Portabilidade

- `contract.js` mantém escala em metros, eixo Y vertical, frente +Z, ordem da bússola e conversão para o índice legado. O indicador approved é sempre falso no protótipo e não concede permissão.
- `axio.js` calibra o piloto e `surfaces.js` separa a pele, as mãos, as calças e as botas. `volume.js` importa, recorta e calcula superfícies. Ambos devolvem root, groups, clip e bones. Nenhum importa código do site.
- `app.js`, `index.html` e `ui.css` formam a janela de teste independente. `build.mjs` gera o HTML autocontido. Não carregue o HTML inteiro na página do jogo. Na integração, monte os controles dentro de uma raiz isolada e reutilize os módulos de geometria.
- Mantenha as operações de listar fichas, abrir uma versão, iniciar geração, salvar rascunho, publicar e resolver a versão ativa em um adaptador do servidor. Futuramente troque o adaptador e o mapeamento de identidade ao migrar para o TIMELY. Nunca transporte permissões, tokens ou chaves no modelo.
- Consulte [DEVELOPMENT_STATE.md](DEVELOPMENT_STATE.md) antes de continuar.
