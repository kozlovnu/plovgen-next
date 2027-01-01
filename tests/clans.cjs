// Проверка переходов без браузера. Только встроенные модули Node.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements={};
function el(){return {classList:{add(){},remove(){},toggle(){}},children:[],get childElementCount(){return this.children.length},set innerHTML(x){this.children=[]},appendChild(a){this.append(a)},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},close(){this.open=false},showModal(){this.open=true},insertAdjacentHTML(){}}}
const document={querySelector:q=>elements[q]??=el(),getElementById:id=>document.querySelector('#'+id),createElement:el};
const context=vm.createContext({document,window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},assert,console});
const src=['js/script.js','js/samira.js','js/clans.js','js/ui.js',...fs.readdirSync('scenes').filter(f=>f.endsWith('.js')).map(f=>'scenes/'+f)].map(f=>fs.readFileSync(f,'utf8')).join('\n');
vm.runInContext(src+'\n('+test.toString()+')()',context);
function test(){
 boot();
 const click=key=>{
  const b=choices.children.find(x=>x.children.at(-1).includes(key));
  assert(b,current+' / '+key);b.onclick()
 };
 function buy(){
  const b=panel.children.find(x=>x.textContent==='Купить');
  assert(b&&!b.disabled);b.onclick()
 }
 resetState();renderScene('scene_2_start');state.barberry=1;
 click('споре');click('морс');click('Вернуться');assert.equal(purse(),3);
 click('подземному');click('перекатиться');click('Вернуться');assert.equal(purse(),13);
 click('лавка');buy();buy();assert.equal(purse(),5);assert(state.drive&&state.sieve);
 assert.equal(state.barberry,1);save(1);resetState();restore(saved(1));
 assert.equal(purse(),5);assert(state.drive&&state.sieve);
 for(const id of [4,6]){
  renderScene('scene_'+id+'_start');click('споре');choices.children[2].onclick();click('Вернуться');
  assert(!choices.children.some(b=>b.children.at(-1).includes('споре')))
 }
 assert.equal(friends().length,6);assert.equal(purse(),11);assert(!state.drive&&!state.sieve);
 state.samira=true;state.trust=2;
 renderScene('scene_7_choice_recipe');click('совет');click('Финал');assert.equal(current,'scene_7_after');
 click('друзьями');assert.equal(state.pair,'road');
 for(let n=0;n<64;n++){
  state={};let allies=0;
  for(let i=0;i<3;i++){
   const j=(n>>(2*i))&3;
   if(j===3)continue;
   state.barberry=1;state.sieve=true;state.drive=true;
   renderScene('scene_'+disputes[i].id+'_dispute');choices.children[j].onclick();
   allies+=j===2?2:1;
   assert.equal(price(i*2),j===1?8:4);assert.equal(price(i*2+1),j===0?8:4)
  }
  assert.equal(friends().length,allies);
  renderScene('scene_7_choice_recipe');assert.equal(choices.children.some(b=>b.children.at(-1).includes('совет')),allies>=4)
 }
 for(const id of endings){
  state={meal:'болани'};renderScene(id);choices.children.at(-1).onclick();assert.equal(current,'scene_7_end');
  state={meal:'болани',samira:true,trust:0};renderScene(id);choices.children.at(-1).onclick();assert.equal(current,'scene_7_after');
 }
 assert.equal(read('ends').length,8);
 console.log('OK: 64 routes, trade, saves, 8 endings with and without Samira,',Object.keys(scenes).length,'scenes')
}
