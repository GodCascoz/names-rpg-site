// Endpoints and interaction places use ground coordinates. Pins are in image pixels.
export const uptown=[
 {id:16,name:'Upper West Side',landmark:'Broadway · Salão de música',file:'../v9/west.webp',
  notes:[
   {name:'Ensaio aberto',pin:[908,661],place:[910,840],face:4,
    story:'O último músico já saiu. Pela fresta da porta ainda se ouve um violoncelo ensaiar os mesmos quatro compassos. Na quinta tentativa, um segundo instrumento responde do parque.'},
   {name:'O eco do arco',pin:[1340,420],place:[1350,556],face:4,
    story:'Um menino riscou cinco linhas de pauta no arco de pedra. Conforme as folhas caem sobre elas, o vento toca cada nota no salão do outro lado da rua.'}
  ],
  geometry:{
   floors:[[[96,889],[742,868],[1472,840],[1458,946],[135,966]]],
   walks:[[[96,832],[701,805],[1200,789],[1476,789],[1472,854],[749,882],[96,904]],
    [[1290,803],[1338,658],[1301,500],[1378,501],[1434,652],[1465,803]]],
   solids:[[70,811,21,15],[640,800,47,16],[698,800,18,14],[1174,780,51,16],[1264,773,20,13]],
   masks:[[70,811,18,243],[640,804,45,49],[698,804,17,240],[1174,784,46,48],[1264,778,18,241]]}},
 {id:17,name:'Upper East Side',landmark:'Fifth Avenue · Pátio do museu',file:'../v9/east.webp',
  notes:[
   {name:'A concha do museu',pin:[320,400],place:[540,792],face:4,
    story:'No inventário da coleção marinha, uma concha veio de uma escavação em plena Quinta Avenida. Quem encosta o ouvido nela escuta os freios de um ônibus sob as ondas.'},
   {name:'Rosa dos ventos',pin:[730,773],place:[757,831],face:4,
    story:'A ponta norte do mosaico está gasta de tantos passos. Um funcionário conta que, durante o último apagão, a seta girou até apontar para o rio.'}
  ],
  geometry:{
   floorName:'Terraço do museu',
   floors:[[[84,852],[1459,841],[1469,902],[98,956]],
    [[484,863],[510,737],[945,737],[987,863]],
    [[1094,858],[1125,765],[1445,763],[1467,855]],
    [[71,581],[119,581],[240,748],[304,866],[139,866],[124,742]]],
   walks:[],solids:[[219,822,18,14],[461,815,48,20],[1007,812,53,18],[1289,774,16,14],[1430,748,41,26]],
   masks:[[219,826,17,241],[1289,779,16,175]]}},
 {id:18,name:'Morningside Heights',landmark:'Campus · Biblioteca e observatório',file:'../v9/morningside.webp',
  notes:[
   {name:'Devolução em atraso',pin:[761,542],place:[765,733],face:4,
    story:'Uma ficha de empréstimo escapou por baixo da porta. O livro se chama Atlas das Ruas Ausentes. A cada carimbo de devolução, o número de páginas diminui em uma.'},
   {name:'A esfera do observatório',pin:[1220,525],place:[1220,825],face:4,
    story:'Entre os anéis de bronze há um fio de luz que só aparece à sombra. Alunos do turno da noite o seguem com um telescópio até o telhado de um laboratório em Manhattanville.'}
  ],
  geometry:{
   floorName:'Praça da biblioteca',
   floors:[[[82,800],[433,785],[1083,785],[1435,798],[1424,942],[108,945]],
    [[162,813],[190,695],[257,648],[277,651],[248,708],[236,813]]],
   walks:[[[425,797],[480,720],[1035,720],[1092,797]]],
   stairs:{bottom:787,top:723,lift:1.6},
   solids:[[1218,748,140,36],[347,748,80,34]],masks:[]}},
 {id:19,name:'Manhattanville',landmark:'Viaduto de Riverside · Laboratório',file:'../v9/manhattanville.webp',
  notes:[
   {name:'Amostra de luz',pin:[761,413],place:[806,716],face:4,
    story:'No vidro, pontos luminosos se ligam como átomos. Uma anotação no canto pede que ninguém apague o desenho. É a única cópia de um mapa que sumiu da biblioteca.'},
   {name:'Sob o viaduto',pin:[1174,477],place:[1214,631],face:4,
    story:'Um sensor preso à viga registra o peso dos caminhões. Às três da manhã, o gráfico mergulha abaixo de zero por doze segundos. A tinta azul da viga ainda está fria.'}
  ],
  geometry:{
   floorName:'Esplanada do laboratório',
   floors:[[[71,816],[154,786],[485,776],[1138,775],[1462,795],[1490,954],[79,960]],
    [[709,790],[705,696],[930,696],[994,790]],
    [[1234,789],[1186,669],[1131,574],[1143,562],[1239,603],[1300,683],[1365,790]]],
   walks:[],solids:[[610,765,58,16],[746,777,13,12],[974,775,13,12],[1083,758,60,22],[1211,749,14,13],[1351,747,15,12]],
   masks:[[610,773,49,53],[746,781,13,51],[974,780,13,51],[1083,770,49,53],[1211,755,13,51],[1351,751,13,51]]}},
 {id:20,name:'Harlem',landmark:'Lenox Avenue · Clube de jazz',file:'../v9/harlem.webp',
  notes:[
   {name:'A cadeira do vizinho',pin:[350,745],place:[345,846],face:4,
    story:'Na mesa da calçada há duas canecas e um jogo de dominó pela metade. O dono do café mantém a cadeira de Luke Cage livre. Diz que ele saiu para ajudar um vizinho e prometeu terminar a partida.'},
   {name:'Uma faixa a mais',pin:[866,478],place:[865,817],face:4,
    story:'No clube ainda guardam a gravação do primeiro show. Entre o aplauso e o bis, uma voz anuncia o nome de cada pessoa que vai atravessar a porta esta noite.'}
  ],
  geometry:{
   floors:[[[66,868],[1458,866],[1401,948],[128,949]]],
   walks:[[[53,795],[679,796],[796,786],[962,786],[1314,803],[1482,772],[1456,878],[75,879]]],
   solids:[[95,814,35,18],[348,785,78,22],[564,815,38,17],[655,795,19,14],[1134,779,45,18],[1226,779,45,18],[1382,816,37,18]],
   masks:[[95,823,75,361],[348,800,49,52],[564,824,77,341],[655,803,18,243],[1382,825,73,364]]}},
 {id:21,name:'East Harlem',landmark:'El Barrio · Pleasant Avenue',file:'../v9/el-barrio.webp',
  notes:[
   {name:'O troco da bodega',pin:[372,563],place:[295,790],face:4,
    story:'O caixa guarda uma moeda com duas caras. Numa delas se vê a fachada da bodega. Na outra, o jardim ao lado, com uma árvore enorme onde hoje há um banco.'},
   {name:'O colibri de El Barrio',pin:[1242,422],place:[1198,773],face:4,
    story:'As crianças pintaram o colibri com as asas fechadas. Nas fotos da inauguração ele já pairava sobre a flor. Hoje há uma pena azul de tinta fresca no banco do jardim.'}
  ],
  geometry:{
   floors:[[[60,844],[1494,817],[1492,921],[104,971]]],
   walks:[[[111,747],[237,752],[620,744],[880,737],[1114,730],[1490,738],[1498,828],[69,852],[54,824]],
    [[794,743],[780,660],[763,631],[806,631],[831,673],[858,743]],
    [[46,497],[75,507],[111,637],[191,759],[111,771],[70,664]]],
   solids:[[433,744,112,18],[913,783,36,17],[972,758,22,14],[1051,735,58,16],[1430,733,61,16]],
   masks:[[913,793,88,375],[972,763,20,55],[1051,747,49,52],[1430,745,49,52]]}},
 {id:22,name:'Washington Heights',landmark:'West 187th Street · Escadaria',file:'../v9/heights.webp',
  notes:[
   {name:'O espelho da barbearia',pin:[239,708],place:[285,863],face:4,
    story:'O espelho atrás da cadeira mostra o alto da escada, embora a vitrine dê para a rua de baixo. Alguém escreveu no vidro embaçado que a vista é melhor ao anoitecer.'},
   {name:'No alto da Rua 187',pin:[766,99],place:[766,553],face:4,
    story:'Uma fita vermelha amarrada ao arco tem um nó para cada degrau. O último nó ainda está sendo feito. Por um instante, a cidade inteira parece estar um andar mais abaixo.'}
  ],
  geometry:{
   floors:[[[54,883],[1487,883],[1493,973],[42,973]]],
   walks:[[[55,833],[1481,833],[1478,894],[48,894]],
    [[550,842],[635,539],[899,539],[984,842]]],
   stairs:{bottom:829,top:539,lift:6},
   solids:[[130,827,38,15],[390,828,24,12],[433,833,20,13],[1106,833,20,13],[1190,827,34,13],[1370,827,32,13]],
   masks:[[433,839,23,316],[1106,839,23,316]]}},
 {id:23,name:'Inwood',landmark:'Inwood Hill Park · Mirante da maré',file:'../v9/inwood.webp',
  notes:[
   {name:'A trilha antiga',pin:[890,445],place:[661,547],face:4,
    story:'Dentro do tronco oco, um pote de vidro guarda um mapa da trilha desenhado em casca de árvore. O traço termina no meio da água, bem além do deque.'},
   {name:'A outra margem',pin:[1264,517],place:[1267,659],face:4,
    story:'Sob as tábuas há marcas de maré datadas à mão. Na linha mais alta, uma inscrição diz que naquele dia foi possível atravessar o rio a pé pelas copas das árvores.'}
  ],
  geometry:{
   floorName:'Trilha do parque',
   floors:[[[54,807],[137,761],[539,711],[685,702],[872,731],[1099,726],[1193,704],[1427,706],[1490,740],[1467,847],[1306,897],[916,956],[321,957],[134,917]],
    [[572,724],[614,658],[641,585],[598,509],[630,476],[715,438],[741,409],[698,369],[714,361],[784,404],[755,437],[683,480],[663,512],[736,583],[714,715]]],
   walks:[[[1149,723],[1148,659],[1185,632],[1350,632],[1420,691],[1422,720]]],
   solids:[[906,706,88,16],[1032,690,34,19],[1117,694,21,16],[1455,699,22,18]],
   masks:[[913,712,77,55],[1032,704,30,89]]}}
];

// Each route stores both local arrival points, then its two atlas arrows.
export const routes=[
 [12,16,'Columbus Circle',[605,912],[214,932],'↑','↓'],
 [13,16,'Broadway',[382,830],[636,919],'↑','↓'],
 [13,17,'Fifth Avenue',[1100,857],[774,895],'↑','↓'],
 [16,17,'Central Park · Rua 79',[1396,863],[202,895],'→','←'],
 [16,18,'Broadway',[414,855],[212,899],'↑','↓'],
 [17,21,'Lexington Avenue',[1297,877],[369,893],'↑','↓'],
 [18,19,'Broadway',[201,751],[203,890],'↑','↓'],
 [18,20,'West 116th Street',[1380,892],[189,901],'→','←'],
 [19,20,'West 125th Street',[1371,860],[549,911],'→','←'],
 [20,21,'East 125th Street',[1325,891],[162,803],'→','←'],
 [19,22,'Riverside Drive',[820,896],[194,933],'↑','↓'],
 [20,22,'St. Nicholas Avenue',[998,905],[1295,929],'↑','↓'],
 [22,23,'Broadway',[768,924],[279,844],'↑','↓']
];
