# Fábrica de Avatares HQ 01.7

Edição local do N.A.M.E.S. para preparar a arte e testar o mesmo esqueleto em duas projeções. A edição 3D 01.3 permanece separada. Não há API de geração, conexão ao jogo, sincronização ou alteração de fichas.

## Montagem

Na pasta factory3d, instale as dependências com npm ci. A partir de hq, execute node build.mjs. Abra dist/Fabrica-NAMES-HQ-v1.7.html em Chromium recente. O arquivo funciona offline. A compilação sem imagens permite importar pranchas com os parâmetros padrão. O perfil medido e o cenário dependem dos insumos privados.

A montagem completa usa private/{axio,verbena,noctis,apostelwein,promethea,wanda,hartemys,supernova,nexus,nebula,bee,ravage,madona,humana,refrato,rubra,library}.webp. Mantenha os arquivos originais fora do Git. O HTML incorpora a arte e deve permanecer privado. Apenas os 16 personagens conhecidos são pré-revisados. Para outros desenhos, use Importar prancha. Não substitua os arquivos conhecidos por desenhos de outra composição.

## Revisão de renderização 01.7

Para reproduzir os casos da revisão, abra **Testar 2,5D e 3D**, selecione **Respirar** e mantenha a câmera em 5°. Confira Refrato em **3D · L**, Madona Celestial em **2,5D HQ · SE** e Dr. Axio em S, SE e L. Alterne para andar e correr para observar braços, botas e sobreposições. Mantenha o HTML original para comparação.

A superfície usa anéis curvos e texturas calculadas em repouso. O perfil lateral complementa a cabeça no estúdio. Os acessórios separados acompanham o osso da cabeça. Os ajustes de contorno dependem do molde. Uma prancha nova precisa ser comparada em ambos os lados. As verificações adicionais cobrem faixas conhecidas de sobreposição, sem reconhecer semanticamente todas as peças.

## Estúdio articulado 01.7

1. Abra **Testar 2,5D e 3D** com WebGL 2 habilitado. O modelo usa frente, perfil direito e costas. Os cartões exibem as vistas desenhadas da prancha. No estúdio há oito direções calculadas. Arraste para girar. Em 2,5D a câmera é ortográfica e o giro se alinha a 45°. Em 3D use a câmera de perspectiva com giro livre. O estúdio anterior permanece disponível para os seis personagens originais.
2. A malha é uma estimativa por seções transversais, mapas de textura e pesos. Confirme o molde em novas importações. As pranchas não descrevem as superfícies ocultas. Confira rosto de perfil, junções, mãos, pés, assimetrias e objetos sobrepostos. Falar anima a boca frontal sem áudio. Rostos sem feições e olhos cobertos têm controles específicos.
3. Faça **Decolar** para entrar em voo e **Pousar** para voltar ao repouso. Ajuste o vento e inspecione asas, caudas e mantos com o controle de tempo. Há resposta elástica amortecida e ajuste de apoio, com limites de pose. Continuam possíveis interseções entre roupa, corpo e piso. O estúdio não executa colisões do jogo.
4. As alturas em cm são parâmetros ilustrativos editáveis de 50 a 320. Em **Cenário**, compare com Dr. Axio no mesmo plano. A escala usa 1,04 px/cm no quadro interno. Encolher e Gigante multiplicam uniformemente por 0,22 e 2,75. O estúdio isolado reenquadra tamanhos grandes. A sala mantém a régua fixa, então figuras muito grandes podem ultrapassar a tela.
5. Execute a bateria para liberar o salvamento local do perfil. Refaça após ajustar molde, altura ou vento. São 18 ações com 31 amostras e um quadro por ação, 8 direções em cada câmera e 7 materiais em uma pose. Não há certificação artística automática. Corrija o molde ou as vistas em caso de falha.
6. Quadro baixa PNG. 8 lados baixa ZIP com oito PNGs da pose, pivôs e índices do jogo. Modelo GLB salva a malha em metros na escala nominal, texturas e o ciclo escolhido amostrado a 24 Hz. A mistura lateral de textura, as expressões, a câmera e os efeitos de tela são locais. Os arquivos servem para ensaio.

Com a montagem completa e CHROME apontando para Chromium, execute node probe16.cjs para a matriz do elenco e node check-ui.cjs para interface, salvamento, voo e exportação. Este último grava capturas e arquivos de teste no diretório temporário. Mantenha essas saídas privadas.

## Uso do editor estático

1. Escolha PNG, JPG ou WebP estático com transparência ou fundo uniforme. Prefira vistas com pelo menos 500 px de altura. Máximo de 12 MB e 20 MP. O processamento limita o maior lado a 2560 px.
2. Coloque frente, perfil voltado para a direita e costas na faixa inferior. Deixe espaços entre figuras e separe os estudos de rosto e mãos da silhueta. A arte maior na parte superior é opcional. A prancha original da Wanda usa ordem invertida. O Dr. Axio tem quatro vistas em linha.
3. Confira os recortes e as direções. Se faltar uma peça solta, desenhe o retângulo em volta de todo o conjunto. Esse modo inclui todos os elementos dentro da área. Há comandos para incluir e excluir áreas e restaurar a detecção. Cada posição só pode ser atribuída uma vez.
4. Alterne entre o recorte original e HQ. A comparação usa a figura isolada. A prancha fonte permanece intacta na revisão. Defina Proporção HQ em zero para manter a geometria da fonte. Aumente o zoom e arraste para examinar detalhes. No cenário, arraste as figuras para comparar escala e profundidade.
5. Salve no navegador pelo botão de salvamento local. IndexedDB depende do navegador, perfil e endereço do arquivo. Mantenha as fontes e baixe também o pacote. A remoção dos dados locais apaga as configurações e importações desse perfil.
6. O PNG corresponde à vista HQ selecionada. O ZIP inclui as vistas HQ, a versão leve de até 384 px e avatar.json. O pivô estimado é normalizado entre 0 e 1 desde o canto superior esquerdo. Confira a posição dos pés antes da integração. A pose de arte tem direção nula. O índice da bússola começa no norte e o do jogo no sul.

A etapa usa um worker dedicado para detectar componentes, medir contraste e densidade de linhas no Dr. Axio, limitar o realce conforme o traço original e aplicar hachuras nas sombras. É um tratamento de imagem. Anatomia, pose, peças sobrepostas e contornos ausentes dependem da arte fornecida. A posição do colar é estimada. Folhas com fundo irregular ou figuras encostadas podem exigir edição externa. A escala de cena é ilustrativa. Os arquivos do pacote estático mantêm as vistas originais. O ensaio articulado é local e fica separado da exportação estática.

## Verificação

Após montar o HTML completo, rode CHROME=/caminho/para/chromium node qa.cjs. A variável QA_OUT opcional aponta para pasta privada de exportação dos pacotes e da comparação. O teste usa as seis pranchas e a Biblioteca. Use um diretório temporário privado para as capturas. O aplicativo exige suporte a Web Workers, createImageBitmap, structuredClone e OffscreenCanvas.

## Ensaio 2,5D 01.5

Após a revisão, abra Testar movimentos. Use a prancha de frente para as poses e a de perfil direito para caminhada, corrida, voo, assento e repouso deitado. O botão Quadro PNG salva a pose com os efeitos em fundo transparente, inclusive em pausa. O controle de tempo permite examinar o ciclo a 0,25× e avançar manualmente.

Escolha uma das seis formas especiais para ensaiar. Selecione Incluir esta forma no perfil local em cada uma das desejadas. Essa seleção é uma preferência do ensaio. As permissões de jogadores devem ser verificadas pelo servidor em uma futura integração. A simulação funciona sem rede.

O aplicativo sugere um dos seis moldes por proporção das vistas de uma importação nova. Em Ajustar articulações, escolha o molde de silhueta mais próxima e arraste os pontos sobre a arte. O ajuste frontal segue simetria e o de perfil é independente. A bateria é obrigatória para salvar o perfil do ensaio. A gravação de pranchas e o pacote estático continuam independentes.

O botão Executar bateria de testes verifica 49 amostras do esqueleto por ciclo e quatro instantes renderizados em cada combinação de movimento e forma. Os erros vêm primeiro e podem ser selecionados para reproduzir a ação. Corrija a frente ou o perfil, use Repor articulações com falha e retestar se houver pontos modificados, ou corrija os recortes conforme o diagnóstico. A reposição restaura os pontos do molde na vista afetada. Salvar configuração grava o perfil de ensaio no navegador.

As posturas sentada, deitada e de meditação são ciclos de pose. Os membros ocultos usam estimativas da arte disponível. O perfil de Wanda reaproveita a manga frontal. O teste não avalia beleza, reconhecimento de anatomia, colisão completa das roupas nem cada pixel de cada instante. Revise visualmente as mãos, o caimento do traje, os pés e as oclusões. As formas são materiais visuais sobre a silhueta. O ensaio não exporta clipes, não publica recursos e não concede permissões no jogo.

Com a compilação completa e a variável CHROME definida, execute node probe.cjs para a matriz dos seis personagens, node verify.cjs para controles, falha induzida, reparo, persistência e reimportação, e node qa.cjs para a regressão do estúdio estático.
