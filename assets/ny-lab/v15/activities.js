// Modo Livre only. Keys are area ID and zero-based point index.
// No activity is published until its location and story are configured.
const puzzles=new Map([
 // ['0:0',{title:'...',question:'...',choices:['...','...'],answer:1,ending:'...'}],
]);

export function activity(panel,area,index){
 panel.querySelector('[data-puzzle]')?.remove();
 const game=puzzles.get(area+':'+index);
 if(!game)return;
 const box=document.createElement('div');
 box.dataset.puzzle='';panel.append(box);
 const note=document.createElement('p');
 note.setAttribute('role','status');
 function action(label,fn){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.onclick=fn;box.append(b);
  return b;
 }
 action(game.title,()=>{
  box.replaceChildren(note);note.textContent=game.question;
  game.choices.forEach((label,i)=>{
   const b=action(label,()=>{
    if(i!==game.answer){
     b.disabled=true;note.textContent=game.question+' Tente outra opção.';return;
    }
    note.textContent=game.ending;box.replaceChildren(note);
   });
  });
  box.querySelector('button')?.focus();
 });
}
