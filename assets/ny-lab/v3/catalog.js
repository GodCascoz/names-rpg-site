// IDs are part of packet17. Slot 0 remains readable for older clients.
export const reference='axio';
export const models={
 axio:{key:'axio',name:'Dr. Axio',meters:1.20,color:'#8abfff',id:1},
 morrigan:{key:'morrigan',name:'Morrigan',meters:1.65,color:'#ffca69',id:2}
};
export const bases=Object.freeze(Object.keys(models));
export const canonical=key=>key==='axoloteu'?reference:key;
const slots=new Map([[0,reference],...bases.map(k=>[models[k].id,k])]);
export const modelKey=id=>slots.get(id);
export const modelId=key=>models[canonical(key)]?.id??-1;
