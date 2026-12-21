// Room 24 is separate from the editor's zero-based template index.
export const greenpoint={
 id:24,name:'Greenpoint',borough:'Brooklyn',landmark:'India Street · East River',file:'../v10/greenpoint.webp',
 notes:[
  {name:'Pão de domingo',pin:[286,581],place:[274,845],face:4,
   story:'Um saco de pão de centeio espera no balcão. A etiqueta traz o nome de uma velha fábrica de cordas e um pedido de entrega para o primeiro turno. A fábrica fechou há quarenta anos.'},
  {name:'A garça azul',pin:[681,648],place:[663,828],face:4,
   story:'A cada maré, o bico da garça aponta para outra janela de Manhattan. Hoje uma dessas janelas piscou três vezes. Na porta de aço, a tinta azul ainda escorre.'}
 ],
 geometry:{
  floorName:'Calçadão de India Street',
  floors:[
   [[48,815],[106,778],[173,806],[384,810],[800,779],[1102,761],[1483,762],[1479,825],[1389,882],[1224,907],[859,937],[352,947],[156,916],[71,874]],
   [[40,563],[53,570],[118,697],[167,806],[80,810],[93,759]]],
  // The raised boardwalk overlaps the promenade only at its shoreward end.
  walks:[[[1123,779],[1141,681],[1191,532],[1285,343],[1364,343],[1344,549],[1341,639],[1387,777]]],
  solids:[[894,786,32,20],[959,783,19,15],[1027,770,56,18],[1088,747,19,15],[1418,750,19,14],[1453,779,20,15]],
  masks:[[894,797,85,244],[959,790,21,283],[1027,780,55,55],[1453,789,23,283]]
 }
};

// Two playable journeys, with intermediate stops abstracted into the crossing.
export const ferries=[
 [3,24,'Wall Street · Pier 11',[892,855],[1240,628],'⚓︎','⚓︎','ferry'],
 [13,24,'East 34th Street',[820,872],[1312,394],'⚓︎','⚓︎','ferry']
];
