// Проверка переходов без браузера. Только встроенные модули Node.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements={};
function el(){return {classList:{add(){},remove(){},toggle(){}},children:[],get childElementCount(){return this.children.length},set innerHTML(x){this.children=[]},appendChild(a){this.append(a)},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},close(){this.open=false},showModal(){this.open=true},insertAdjacentHTML(){}}}
const document={querySelector:q=>elements[q]??=el(),getElementById:id=>document.querySelector('#'+id),createElement:el};
document.querySelector('main').dataset={portrait:'plovgen-e',duo:'duo-e'};
const context=vm.createContext({document,fs,window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},assert,console});
const src=['js/script.js','js/samira.js','js/clans.js','js/termez.js','js/arena.js','js/art.js','js/world.js','js/atmosphere.js','js/reputation.js','js/ui.js',...fs.readdirSync('scenes').filter(f=>f.endsWith('.js')).map(f=>'scenes/'+f)].map(f=>fs.readFileSync(f,'utf8')).join('\n');
vm.runInContext(src+'\n('+test.toString()+')()',context);
function test(){
 boot();
 for(const [id,s] of Object.entries(scenes)){assert(s.img===samiraPortrait||s.img?.startsWith("images/e/"),id);assert(fs.existsSync(scenePicture(s.img).split('"')[3]),s.img)}
 const frames=new Set();
 function inspectFrame(src){
  assert(!frames.has(src),'Duplicate frame '+src);
  frames.add(src);assert(fs.existsSync(src),src)
 }
 for(const [id,scene] of Object.entries(scenes)){
  if(id!=='scene_7_pair')inspectFrame(scene.img);
  for(const choice of scene.choices)if(choice.nextScene)assert(scenes[choice.nextScene],id+' → '+choice.nextScene)
 }
 for(const pair of Object.keys(personalEnds)){state.pair=pair;inspectFrame(scenes.scene_7_pair.img)}
 console.log('OK:',frames.size,'unique frames');
 const click=key=>{
  const b=choices.children.find(x=>x.children.at(-1).includes(key));
  assert(b,current+' / '+key);b.onclick()
 };
 // ROUTE
 // Весь пролог, встреча и вход в Ургут с перезагрузкой каждого кадра.
 resetState();renderScene('scene_0_1');
 const seen=new Set();
 function advance(label){
  const before=resolve(scenes[current].text),frame=scenes[current].img;
  assert(before&&!before.includes('undefined'),current);
  assert(before.replace(/<[^>]+>/g,'').trim().length<330,current);
  const at=current;
  save(3);resetState();restore(saved(3));
  assert.equal(current,at);assert.equal(resolve(scenes[current].text),before);
  assert.equal(scenes[current].img,frame);seen.add(frame);
  click(label)
 }
 for(let step=0;current!=='scene_1_start'&&step<14;step++)advance('');
 assert.equal(current,'scene_1_start');assert.equal(seen.size,10);
 for(const label of ['подвал','Вернуться','радиорубку','Вернуться','шлюзу','открыть','Выйти','Вспомнить','Обнять','Перевернуть','Обещать','Осмотреть Чорсу','купол','Вернуться','палатке','Отдать барбарис','Вернуться','Попробовать','Продолжить','Войти','правду','потере','Покинуть','Задержаться','Узнать голос','Трижды','мотоциклу','Сразу','Кивнуть','Б','Очищенные','Отдать другу','Ургут','между рядами','зеркалом','Принять'])advance(label);
 assert(state.hasMemoryGift&&state.samira&&state.truthful&&state.promise);
 console.log('OK:',seen.size,'distinct frames on save/restore route');
 function buy(){
  const b=panel.children.find(x=>x.textContent==='Купить');
  assert(b&&!b.disabled);b.onclick()
 }
 resetState();renderScene('scene_2_start');state.barberry=1;
 click('споре');click('морс');click('Вернуться');assert.equal(purse(),3);
 click('подземному');click('Приподнять');click('перекатиться');click('Вернуться');assert.equal(purse(),13);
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
 assert.equal(read('ends').length,10);
 for(const solo of [true,false]){
  state={hurt:true,samira:!solo,trust:2};
  for(const b of bosses){
   const hub='scene_'+b.id+'_start';
   renderScene(hub);click('Арена');assert.equal(state.fight.max,8);
   while(state.fight.hp&&state.fight.enemy)click('Шумовка');
   assert.equal(state.fight.hp,0);
   click('Реванш');click('Крышка');save(3);resetState();restore(saved(3));
   assert.equal(state.fight.heat,1);
   if(!solo){click('Пар Самсушки');assert(state.fight.used)}
   for(let j=0;j<20&&state.fight.enemy;j++){
    const f=state.fight,p=b.moves[f.turn%b.moves.length][1];
    click(p>=4&&f.heat<2?'Крышка':f.heat?'Сковорода':'Шумовка')
   }
   assert.equal(state.fight.enemy,0);
   const money=purse();save(3);restore(saved(3));assert.equal(money,purse());
   click('Вернуться');assert.equal(current,hub);
   assert(!choices.children.some(x=>x.children.at(-1).includes('Арена')))
  }
  assert.equal(purse(),18);assert.equal(belts(),3);
 }
 state={samira:true,hasShield:true,trust:1};renderScene('scene_2_start');click('Арена');
 click('Шумовка');assert.equal(state.fight.hp,7);click('Самса');assert.equal(state.fight.hp,12);
 assert(!choices.children.some(x=>x.children.at(-1).includes('Пар Самсушки')));
 click('Вернуться');assert(!state.fight);
 state={samira:true,left:true};renderScene('scene_6_start');click('Арена');
 assert(!choices.children.some(x=>x.children.at(-1).includes('Пар Самсушки')));
 for(const [route,rep,money] of [['voice',2,6],['proof',1,6],['grab',-1,6],['buy',0,0],['deal',-5,18],['solo',0,6]]){
  state={samira:route!=='solo',trust:0,caps:6};
  renderScene('scene_5_exit');click('Термез');click('болани');click('Записать');if(state.samira)click('Заглянуть следом');
  assert.equal(chapter(current),7);
  if(['proof','solo'].includes(route)){
   click('накладную');click('Забрать');save(2);resetState();restore(saved(2));assert(state.bill);
   click('бампер');click('Вернуться');click('Открыть кузов');click('Показать');
  }else{
   click('Открыть кузов');
   if(route==='buy')click('Вернуть шафран');
   else if(route==='deal')click('Взять 12');
   else {click('Довериться');click(route==='voice'?'заслонить':'Перебить')}
  }
  save(2);resetState();restore(saved(2));
  assert.equal(purse(),money);assert.equal(state.trust,rep);
  click('Вернуться к Фариде');click('Ехать в Бухару');
  assert.equal(current,state.samira?'scene_6_letter':'scene_6_start');
  if(state.samira)click(route==='deal'?'проводника':'Отдать');
  renderScene('scene_7_choice_recipe');
  const unlocked=['voice','proof','solo'].includes(route);
  assert.equal(choices.children.some(b=>b.children.at(-1).includes('шафрановый')),unlocked);
  click(unlocked?'шафрановый':'кабули');if(unlocked)click('Дождаться');choices.children.at(-1).onclick();
  if(route==='deal'){click('тетрадь');assert.equal(state.pair,'theft')}
  if(route==='voice'){click('чайхану');assert.equal(state.pair,'tea')}
 }
 // World tests
 const originalRandom=Math.random;
 for(const order of ['012','021','102','120','201','210']){
  for(let mask=0;mask<8;mask++){
   restore({sceneId:'scene_2_start',state:{samira:true,trust:2,barberry:1,visits:[1,2]}});
   Math.random=()=>mask%2?0:.99;
   for(const n of order){
    ride(leads[n]);
    if(current.startsWith('roam_event'))choices.children[0].onclick();
    if(n!=='1')choices.children[0].onclick();
    choices.children[(mask>>n)&1].onclick();
    save(2);resetState();restore(saved(2));const cash=purse();
    ride(leads[n]);assert.equal(purse(),cash);assert.equal(choices.children.length,2)
   }
   assert.equal(evidence(),3);click('Продолжить сюжет');assert.equal(current,'scene_2_start');
   assert.equal(state.trust,mask&2?1:3);
   renderScene('scene_7_start');click('пульт');click('запись взрыва');click('Проверить журнал');click('родителей');click('тремя ударами');
   const cash=purse();click(mask&1?'Оставить пульт':'Раздать ключ');
   if(mask&1){assert.equal(purse(),cash+12);assert(!choices.children.some(b=>b.children.at(-1).includes('прямом эфире')))}
   else{click('прямом эфире');click('Финал');assert.equal(current,'scene_7_after')}
  }
 }
 state={};renderScene('scene_5_exit');Math.random=()=>.99;
 for(const k of Object.keys(towns).slice(3)){ride(k);
  if(current.startsWith('roam_event'))choices.children.at(-1).onclick();
  assert.equal(current,'roam_'+k);choices.children[0].onclick();ride(k)}
 assert.equal(purse(),21);click('Продолжить сюжет');assert.equal(current,'scene_5_exit');
 Math.random=originalRandom;
 // Start with a 2.1 save which already contains the original road events.
 for(const [i,e] of errands.entries())for(const [path,p] of e.paths.entries()){
  restore({sceneId:'scene_2_start',state:{roadLog:[0,1,2],samira:!!path,trust:2,visits:[2]}});
  Math.random=()=>(i+.5)/errands.length;
  ride('tash');assert.equal(current,'roam_tash');
  ride('valley');assert.equal(current,'roam_event'+(i+3));
  assert.equal(resolve(scenes[current].text).includes(e.aside),!!path);
  save(1);resetState();restore(saved(1));choices.children[path].onclick();
  assert.equal(pendingRoads()[0],p);assert.equal(current,'roam_valley');
  save(2);resetState();restore(saved(2));Math.random=()=>.99;
  ride(p.city);click('Поручение');assert.equal(current,'roam_finish'+i+'_'+path);
  assert.equal(standing(p.city),1);
  assert.equal(purse(),p.pay||0);assert.equal(state.barberry||0,p.berry||0);
  assert.equal(!!state.lagman,!!p.noodles);assert(!pendingRoads().length);
  save(1);resetState();restore(saved(1));click('Вернуться');ride(p.city);
  assert(!choices.children.some(b=>b.children.at(-1).includes('Поручение')));
  assert.equal(purse(),p.pay||0);click('Продолжить сюжет');assert.equal(current,'scene_2_start')
 }
 state={lagman:true};renderScene('scene_2_start');Math.random=()=>.99;
 ride('urg');click('рулетку');click('Поручение');assert.equal(purse(),4);
 click('Вернуться');ride('buh');ride('sam');ride('ter');assert(current.startsWith('roam_event'));
 for(let i=0;i<20;i++){
  if(current.startsWith('roam_event'))choices.children.at(-1).onclick();
  ride(i%2?'jiz':'sam')
 }
 assert.equal(state.roadLog.length,6);assert.equal(new Set(state.roadLog).size,6);
 Math.random=originalRandom;
 console.log('OK: 6 errand routes, legacy saves, duplicate recipe, no repeated rewards');
 const has=key=>choices.children.some(x=>x.children.at(-1).includes(key));
 for(const [k,q] of Object.entries(townSecrets)){
  const hub='scene_'+disputes[q.index].id+'_start';
  for(const roam of [false,true])for(const answer of [0,1]){
   state={verdicts:{[q.index]:2}};
   renderScene(hub);assert(!has('★'));ride(k);click(towns[k].job[0]);
   assert.equal(standing(k),2);assert.equal(localRate(k),-1);
   if(!roam)resumeStory();
   const origin=current;
   click('★');click('Вернуться');assert.equal(current,origin);
   click('★');save(1);resetState();restore(saved(1));
   const repeat=choices.children[answer].onclick;
   repeat();repeat();assert.equal(current,origin);
   assert.equal(state.secrets[k],answer);
   save(2);resetState();restore(saved(2));assert(!has('★'));
   assert(resolve(scenes[current].text).includes(q.result[answer]));
   assert.equal(purse(),answer?3:8);assert.equal(localRate(k),answer?-2:-1);
   if(roam)resumeStory();assert.equal(current,hub);assert(!has('★'));townBook()
  }
 }
 for(const [v,work,win,cost] of [[0,false,false,5],[2,true,false,3],[2,true,true,2]]){
  state={caps:10,verdicts:{0:v},stops:work?{tash:'work'}:{},wins:{2:win}};
  renderScene('scene_2_start');click('лавка');buy();assert.equal(purse(),10-cost);
  assert.equal(standing('sam'),0)
 }
 console.log('OK: 12 secret routes, local prices, one-time rewards and city history');
 for(const [i,signal] of ['tap','truth','joke'].entries()){
  for(const [j,outcome] of ['date',i===2?'sorry':'friends','silent'].entries()){
   state={samira:true,trust:2};renderScene('scene_3_start');
   click('Войти в чайхану');click('правду');click('потере');click('Покинуть');click('Задержаться');click('Узнать голос');
   choices.children[i].onclick();assert.equal(state.signal,signal);
   const trust=2+[1,0,-1][i];assert.equal(state.trust,trust);
   save(1);resetState();restore(saved(1));click('мотоциклу');
   assert(!has('Задержаться'));assert.equal(state.trust,trust);
   ride(leads[0]);if(current.startsWith('roam_event'))choices.children[0].onclick();
   resumeStory();assert.equal(current,'scene_3_exit');assert(!has('Задержаться'));assert.equal(state.trust,trust);
   renderScene('scene_5_start');click('у приёмника');save(2);resetState();restore(saved(2));
   assert.equal(has('Прости'),i===2);choices.children[j].onclick();
   assert.equal(state.broadcast,outcome);assert.equal(state.trust,trust+[1,i===2?1:0,-1][j]);
   click('лавкам');assert(!has('у приёмника'));samiraNotes();
   renderScene('scene_7_after');assert(!has('свидание'));
   renderScene('scene_6_letter');click('Отдать');renderScene('scene_7_after');
   assert.equal(has('свидание'),j===0);assert.equal(has('чайхану'),j===0);
   if(!j){click('свидание');assert.equal(state.pair,'airtime');assert(read('samiraEnds').includes('airtime'))}
   state.lostMemory='love';renderScene('scene_7_after');assert(!has('свидание'));click('Попрощаться');
  }
 }
 state={};renderScene('scene_3_exit');assert(!has('Задержаться'));
 state={samira:true,trust:3,family:true};renderScene('scene_7_after');assert(has('чайхану'));assert(!has('свидание'));
 console.log('OK: 9 radio paths, saved replies, lost memory, solo and legacy routes');
 console.log('OK: 48 investigation paths, old saves, 7 jobs, 10 stops');
 console.log('OK: 64 routes, trade, saves, 10 endings with and without Samira,',Object.keys(scenes).length,'scenes')
}
const demo=vm.createContext({...context,window:{location:{hash:'#chorsu'},scrollTo(){}},
 localStorage:{getItem(){},setItem(){throw Error('preview wrote a save')}}});
vm.runInContext(src+`
 boot();assert.equal(current,'scene_2_knock');assert(!saved('auto'));
 for(const i of [0,1]){
  choices.children[i].onclick();assert.equal(current,'scene_2_sidecar');
  assert.equal(state.welcome,1-i);assert(!saved('auto'));
  choices.children[0].onclick();assert.equal(current,'scene_2_knock')
 }
 console.log('OK: both preview choices, replay and save isolation')
`,demo);
