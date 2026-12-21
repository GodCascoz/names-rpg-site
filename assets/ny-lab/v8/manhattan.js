// Room IDs remain independent of World Editor template indices.
// Ground coordinates are in the 1536 × 1024 district projection, before Z.
export const neighborhoods=[
 {id:11,name:'Chelsea',landmark:'High Line · West 24th Street',file:'../v8/chelsea.webp',
  notes:[
   {name:'Galeria da Rua 24',pin:[1195,525],place:[1170,790],face:4,
    story:'O catálogo descreve uma tela inteiramente azul. Vista da calçada, ela mostra os trilhos da High Line cobertos de neve. A tinta ainda está molhada.'},
   {name:'Sob os trilhos',pin:[403,565],place:[356,610],face:4,
    story:'Na sombra do viaduto, uma fita de latão marca a altura dos trens de carga. Alguém gravou nela a hora da última passagem. O metal vibra nesse mesmo minuto todos os dias.'}
  ],
  geometry:{
   floorName:'Praça das galerias',
   floors:[[[74,848],[189,837],[195,775],[1450,775],[1487,940],[48,947]],
    [[341,422],[356,422],[481,794],[293,794]]],
   walks:[[[513,746],[630,737],[796,716],[944,720],[1015,744],[1060,750],[1100,767],[1436,767],[1438,788],[520,789]],
    [[1088,661],[1280,661],[1280,721],[1475,721],[1477,773],[1105,773]]],
   solids:[[547,735,32,18],[629,735,17,14],[715,713,55,14],[814,709,22,14],[904,715,55,13],[984,735,33,16],[1057,735,18,13],[1396,690,105,30]],
   masks:[[548,740,77,270],[629,739,17,194],[815,717,17,46],[984,741,78,265],[1057,741,18,198]]}},
 {id:12,name:"Hell's Kitchen",landmark:'Ninth Avenue · West 46th Street',file:'../v8/kitchen.webp',
  notes:[
   {name:'O último assalto',pin:[1204,625],place:[1120,799],face:4,
    story:'No vidro da academia há um cartaz de uma luta de Jack Murdock. No verso, a lápis, o treinador anotou os passos de um homem que atravessou o telhado sem fazer barulho.'},
   {name:'Plantão jurídico',pin:[732,560],place:[728,790],face:4,
    story:'Uma caixa recebe relatos de moradores ameaçados de despejo. Entre os envelopes, há uma fita cassete com duas palavras em braile. “Escute primeiro.”'}
  ],
  geometry:{
   floors:[[[50,834],[1480,817],[1470,926],[95,970]]],
   walks:[[[105,777],[322,772],[587,774],[737,768],[916,771],[1081,789],[1242,769],[1485,779],[1479,828],[120,842]],
    [[1309,728],[1373,700],[1412,710],[1476,734],[1485,798],[1275,796]],
    [[53,552],[105,547],[209,736],[244,796],[127,811]]],
   solids:[[177,778,24,18],[394,764,52,15],[594,765,41,12],[844,771,26,14],[978,766,34,13],[1066,775,57,15],[1163,769,23,12],[1217,801,19,12],[1451,714,40,20]],
   masks:[[177,780,23,300],[841,775,24,52],[1066,779,49,56],[1163,772,20,53],[1218,804,14,53]]}},
 {id:13,name:'Midtown',landmark:'Times Square · Broadway',file:'../v8/midtown.webp',
  notes:[
   {name:'Sinal do Edifício Baxter',pin:[851,391],place:[867,645],face:4,
    story:'Por um segundo, o anúncio do foguete dá lugar a uma transmissão do Edifício Baxter. O mapa mostra Manhattan vista de cima. Há uma avenida a mais entre a Quinta e a Sexta.'},
   {name:'Sessão das onze',pin:[269,423],place:[263,760],face:4,
    story:'A bilheteria exibe a programação de uma retrospectiva sobre os Vingadores. A última sessão tem duração de um minuto. Os ingressos trazem a data de amanhã.'}
  ],
  geometry:{
   floorName:'Praça de Times Square',
   floors:[[[51,785],[315,735],[563,731],[619,709],[1140,709],[1424,751],[1490,755],[1467,935],[94,968]]],
   walks:[[[605,719],[622,697],[1125,697],[1140,722]],
    [[635,704],[723,629],[1032,629],[1110,704]]],
   stairs:{bottom:700,top:629,lift:1.43},
   solids:[[83,751,29,22],[445,708,52,15],[491,709,21,16],[547,696,49,19],[615,695,15,11],[1135,694,15,11],[1292,691,45,21],[1357,709,49,17],[1413,724,22,15]],
   masks:[[83,762,22,370],[491,712,23,254],[1152,688,16,211],[1413,730,21,282]]}},
 {id:14,name:'Gramercy Park',landmark:'Gramercy Park South',file:'../v8/gramercy.webp',
  notes:[
   {name:'O portão de ferro',pin:[997,552],place:[995,733],face:4,
    story:'Uma chave de bronze está presa à grade por um fio azul. Ela abre a pequena caixa de correspondência do jardineiro. Lá dentro, um cartão de visita traz o desenho de uma janela circular.'},
   {name:'O banco vazio',pin:[593,672],place:[600,766],face:4,
    story:'As iniciais de dois vizinhos foram gravadas na madeira em 1926. Entre elas há uma folha de plátano prensada, ainda verde.'}
  ],
  geometry:{
   floors:[[[39,808],[1348,802],[1470,769],[1494,907],[1428,969],[108,969],[49,924]]],
   walks:[[[82,742],[374,731],[684,721],[898,702],[1352,702],[1425,681],[1475,625],[1488,520],[1502,571],[1496,678],[1464,741],[1400,783],[1326,809],[77,817]]],
   solids:[[57,771,24,13],[587,723,81,21],[679,704,25,14],[810,697,48,15],[1185,697,49,15]],
   masks:[[55,774,23,343],[600,729,64,54]]}},
 {id:15,name:'Stuyvesant Town',landmark:'Stuyvesant Oval',file:'../v8/stuy.webp',
  notes:[
   {name:'O mural dos moradores',pin:[1175,421],place:[1170,491],face:4,
    story:'O clube de astronomia marcou uma vigília para esta noite. Abaixo do convite, várias famílias desenharam a mesma constelação, cada uma de uma janela diferente.'},
   {name:'A fonte do Oval',pin:[763,533],place:[762,829],face:4,
    story:'O som dos jatos abafa o trânsito. Entre dois reflexos, a água devolve a imagem de um prédio com uma longa escadaria branca. Nenhum dos blocos ao redor tem escadas assim.'}
  ],
  geometry:{
   floorName:'Passeio do Oval',
   floors:[
    [[56,914],[166,891],[256,852],[281,788],[271,738],[355,738],[574,781],[772,799],[1012,783],[1194,731],[1278,723],[1262,807],[1293,861],[1459,921],[1370,954],[1037,970],[396,970],[121,954]],
    [[285,795],[218,695],[132,619],[174,587],[270,542],[317,505],[388,496],[288,551],[249,616],[290,682],[390,747],[357,793]],
    [[1159,776],[1245,708],[1300,642],[1298,587],[1244,539],[1172,502],[1201,493],[1309,554],[1410,613],[1341,677],[1264,782]],
    [[307,516],[423,488],[727,470],[949,473],[1082,484],[1191,489],[1228,520],[1101,503],[955,489],[723,486],[444,506],[341,529]]],
   walks:[],solids:[[145,586,46,14],[463,482,12,8],[987,470,14,8],[1340,549,14,9],[1401,581,40,18],[768,596,414,100]],
   masks:[[462,484,14,152],[988,474,14,143],[1341,554,16,204]]}}
];

// A bidirectional crossing has one endpoint in each district.
export const avenues=[
 [0,11,'West 14th Street',[335,810],[202,886],'↑','↓'],
 [11,12,'Tenth Avenue',[371,573],[193,910],'↑','↓'],
 [12,13,'West 42nd Street',[1405,879],[182,874],'→','←'],
 [11,13,'Seventh Avenue',[934,873],[551,891],'↑','↓'],
 [11,14,'West 23rd Street',[1360,874],[151,884],'→','←'],
 [13,14,'Park Avenue South',[1363,848],[730,899],'↓','↑'],
 [14,15,'East 20th Street',[1399,858],[296,894],'→','←'],
 [10,15,'First Avenue',[1320,917],[1223,898],'↑','↓']
];
