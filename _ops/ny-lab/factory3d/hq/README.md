# Fábrica de Avatares HQ 01.4

Edição local do N.A.M.E.S. para preparar sprites estáticos com profundidade no cenário. A edição 3D 01.3 permanece separada. Não há API de geração, conexão ao jogo, sincronização ou alteração de fichas.

## Montagem

Na pasta factory3d, instale as dependências com npm ci. A partir de hq, execute node build.mjs. Abra dist/Fabrica-NAMES-HQ-v1.4.html em Chromium recente. O arquivo funciona offline. A compilação sem imagens permite importar pranchas com os parâmetros padrão. O perfil medido e o cenário dependem dos insumos privados.

A montagem completa usa private/{axio,verbena,noctis,apostelwein,promethea,wanda,library}.webp. Mantenha os arquivos originais fora do Git. O HTML incorpora a arte e deve permanecer privado. Apenas os seis insumos conhecidos são pré-revisados. Para outros desenhos, use Importar prancha. Não substitua os arquivos conhecidos por desenhos de outra composição.

## Uso

1. Escolha PNG, JPG ou WebP estático com transparência ou fundo uniforme. Prefira vistas com pelo menos 500 px de altura. Máximo de 12 MB e 20 MP. O processamento limita o maior lado a 2560 px.
2. Coloque frente, perfil voltado para a direita e costas na faixa inferior. Deixe espaços entre figuras e separe os estudos de rosto e mãos da silhueta. A arte maior na parte superior é opcional. A prancha original da Wanda usa ordem invertida. O Dr. Axio tem quatro vistas em linha.
3. Confira os recortes e as direções. Se faltar uma peça solta, desenhe o retângulo em volta de todo o conjunto. Esse modo inclui todos os elementos dentro da área. Há comandos para incluir e excluir áreas e restaurar a detecção. Cada posição só pode ser atribuída uma vez.
4. Alterne entre o recorte original e HQ. A comparação usa a figura isolada. A prancha fonte permanece intacta na revisão. Defina Proporção HQ em zero para manter a geometria da fonte. Aumente o zoom e arraste para examinar detalhes. No cenário, arraste as figuras para comparar escala e profundidade.
5. Salve no navegador pelo botão de salvamento local. IndexedDB depende do navegador, perfil e endereço do arquivo. Mantenha as fontes e baixe também o pacote. A remoção dos dados locais apaga as configurações e importações desse perfil.
6. O PNG corresponde à vista HQ selecionada. O ZIP inclui as vistas HQ, a versão leve de até 384 px e avatar.json. O pivô estimado é normalizado entre 0 e 1 desde o canto superior esquerdo. Confira a posição dos pés antes da integração. A pose de arte tem direção nula. O índice da bússola começa no norte e o do jogo no sul.

A etapa usa um worker dedicado para detectar componentes, medir contraste e densidade de linhas no Dr. Axio, limitar o realce conforme o traço original e aplicar hachuras nas sombras. É um tratamento de imagem. Anatomia, pose, peças sobrepostas e contornos ausentes dependem da arte fornecida. A posição do colar é estimada. Folhas com fundo irregular ou figuras encostadas podem exigir edição externa. A escala de cena é ilustrativa. Não há espelhamento automático, física, rig ou criação de direções por inferência.

## Verificação

Após montar o HTML completo, rode CHROME=/caminho/para/chromium node qa.cjs. A variável QA_OUT opcional aponta para pasta privada de exportação dos pacotes e da comparação. O teste usa as seis pranchas e a Biblioteca. Use um diretório temporário privado para as capturas. O aplicativo exige suporte a Web Workers, createImageBitmap, structuredClone e OffscreenCanvas.
