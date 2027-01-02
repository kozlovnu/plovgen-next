const icons=['M5 10a7 7 0 0 1 14 0v11H5z M9 4V2h6v2 M8 20v-7h8v7 M8 9h8','M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17','M5 3h15v18H5z M3 7h4 M3 12h4 M3 17h4 M10 8h6 M10 12h5','M4 10a8 8 0 1 1 1 7 M4 4v6h6'];
const $=q=>document.querySelector(q), modal=$('dialog'), panel=$('#panel'), choices=$('#scene-choices');
const places=['Пролог','Убежище №88','Чорсу','Чайхана','Джизак','Самарканд','Ургут','Термез','Бухара','Хива'];
const goals=['Узнать историю Вкусовой войны','Подготовиться к выходу','Найти путь через базар','Получить помощь Зирыча','Выбрать блюдо в дорогу','Пройти испытания Зирвакуса','Решить, чем готов пожертвовать','Помочь каравану Фариды','Получить Золотую Сковороду','Решить судьбу Плова Единства'];
const endings=['classic','tension','fusion','legend','unity'].map(s=>'scene_7_result_'+s).concat('scene_7_final','kabuli');
let current='',offline=false;
const preview=window.location?.hash==="#chorsu";
const memory={};
function read(key){
 try{return JSON.parse(localStorage.getItem('plovgen14.'+key))??memory[key]}catch{return memory[key]}
}
function write(key,value){
 memory[key]=JSON.parse(JSON.stringify(value));
 try{localStorage.setItem('plovgen14.'+key,JSON.stringify(value))}catch{offline=true}
}
function chapter(id){
 if(id.startsWith('roam_'))return chapter(state.anchor||'scene_2_start');
 if(id.startsWith('tm_')||id==="scene_6_letter"||id==="scene_6_radio")return 7;
 if(/^scene_/.test(id))return [0,1,2,3,5,6,8,9][+id[6]];
 return id==='kabuli'?9:['termez','crossing','departure'].includes(id)?7:4
}
function titleOf(id){return resolve(scenes[id].name).replace(/^Сцена \d+ — /,'').replace(' (Ташкент)','')}
function fallbackImage(id){return 'images/'+({4:'scene_3_1',7:'scene_5_exit',9:'scene_7_start'})[chapter(id)]+'.webp'}
function button(parent,label,fn){
 const b=document.createElement('button');b.className='entry';b.textContent=label;b.onclick=fn;parent.append(b);return b
}
function openBox(title){
 panel.replaceChildren();$('h2').textContent=title;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function line(label,detail='',img){
 const r=document.createElement('div');r.className='row';panel.append(r);
 if(img){const src='images/'+img+'.webp',role=roleFor(src);if(role){const frame=document.createElement('span');frame.className='avatar '+role;frame.innerHTML=scenePicture(src);r.append(frame)}else{const pic=new Image();pic.alt='';pic.src=src;r.append(pic)}}
 const s=document.createElement('span');s.textContent=label;r.append(s);
 if(detail){const d=document.createElement('small');d.textContent=detail;s.append(d)}
 return r
}
function ask(t,fn){openBox(t);button(panel,'Подтвердить',()=>{modal.close();fn()});button(panel,'Отмена',()=>modal.close())}
function loadError(){choices.replaceChildren();button(choices,'Не удалось загрузить главы. Повторить',()=>location.reload())}
function saved(key){const v=read(key);return v&&Object.hasOwn(scenes,v.sceneId)&&v.state?v:null}
function restore(v){modal.close();state=JSON.parse(JSON.stringify(v.state));renderScene(v.sceneId)}
function save(k){write(k,{state,sceneId:current,time:Date.now()})}
function home(){
 modal.close();current='';$('main').classList.add('home');$('#scene-image').className='dim';
 atmosphere.show($('#scene-image'),'images/'+(duo||portrait)+'.webp','Пловген и Самсушка','');
 $('#location').textContent='Узбекистан · Версия 2.7';$('#scene-title').textContent='Пловген';
 fitHeading();
 $('#scene-text').textContent='Разыщи рецепт Плова Единства и собери враждующие кланы за одним столом.';
 choices.replaceChildren();const v=saved('auto');
 if(v)button(choices,'Продолжить · '+(v.sceneId.startsWith('roam_')?towns[v.state.town].name:places[chapter(v.sceneId)]),()=>restore(v));
 const start=()=>{resetState();renderScene('scene_0_1')};
 button(choices,'Новая игра',()=>v?ask('Заменить автосохранение?',start):start());
 button(choices,'Загрузить игру',slots);button(choices,'Достижения',awards);button(choices,'Настройки',settings);window.scrollTo(0,0)
}
function enterScene(id){
 if(id==="scene_7_pair")write("samiraEnds",[...new Set([...(read("samiraEnds")||[]),state.pair])]);
 current=id;modal.close();$('main').classList.remove('home');
 $('main').classList.toggle('meeting',id==='scene_2_knock');
 const ch=chapter(id);
 state.visits=[...new Set([...(state.visits||[]),ch])];
 if(endings.includes(id))write('ends',[...new Set([...(read('ends')||[]),id])]);
 if(!preview)save('auto');
 if(id==="scene_2_knock"){$("#location").textContent="Ташкент · Чорсу";return}
 if(id.startsWith('roam_')){$('#location').textContent=(towns[state.town]?.name||'Пустошь')+' · Свободный путь';return}
 $('#location').textContent=places[ch]+(ch===0?'':ch===9?' · Башня Казана':' · Путь к Хиве')+(offline?' · Только на время сеанса':'')
}
function slots(){
 openBox('Сохранения');
 for(const k of ['auto',1,2,3]){
  const v=saved(k),r=line(k==='auto'?'Автосохранение':'Слот '+k,v?titleOf(v.sceneId)+' · '+new Date(v.time).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):'Пусто');
  if(v)button(r,'Открыть',()=>current?ask('Загрузить этот момент?',()=>restore(v)):restore(v));
  if(current&&k!=='auto'){
   const put=()=>{save(k);slots()};
   button(r,'Записать',()=>v?ask('Перезаписать слот '+k+'?',put):put())
  }
 }
 line(offline?'Сохранения доступны до закрытия страницы.':'Сохранения хранятся в этом браузере.')
}
function awards(){
 const done=read('ends')||[];openBox('Финалы · '+done.length+' / '+endings.length);
 endings.forEach((id,i)=>done.includes(id)?line('✓ '+titleOf(id),'Открыт'):line('◇ Финал '+(i+1),'Ещё не открыт'))
 samiraAwards();
}
function settings(){
 openBox('Настройки');
 atmosphere.options();
 const big=$('main').classList.contains('large');
 button(panel,big?'Вернуть обычный текст':'Увеличить текст',()=>{$('main').classList.toggle('large');write('big',!big);settings()});
 line('Размер текста применяется к истории и вариантам выбора.')
}
function menu(){
 openBox('Пауза');
 for(const [name,fn] of [['Продолжить',()=>modal.close()],['Сохранить или загрузить',slots],['Достижения',awards],['Настройки',settings],['Главное меню',home]])button(panel,name,fn)
}
function inventory(){
 openBox('Рюкзак');
 const s=state;
 if(chapter(current)===0){line('Снаряжение выдадут в Убежище.');return}
 line('Армейский котелок','Выдержал войну. Выдержит и ужин.','e/vault');
 if(s.barberry)line('Барбарис × '+s.barberry,'Для обмена на Чорсу или дара Ордену.','e/spice');
 if(s.hasOnion)line('Луковица Памяти','Нагревается возле нужной специи.','e/spice');
 goods();
 if(s.caps)line('Крышки × '+s.caps,'Деньги Пустоши.','e/chorsu');
 if(s.hasShield)line('Крышка-щит','Смягчает удар ковша.','e/trap');
 if(s.hasCumin)line('Тмин','Подарок Зирыча для торговли в Ургуте.','e/zirych');
 if(s.samsa){
  const r=line('Самса','Восстанавливает сытость. Можно оставить для каравана.','e/jizzakh');
  if(stats().food<5)button(r,'Съесть',()=>ask('Съесть самсу?',()=>{s.samsa=false;s.ate=true;renderScene(current);inventory()}))
 }
 if(s.hasZirvak!==undefined)line(s.hasZirvak?'Специя Зирвака':'Выдохшаяся специя',s.hasZirvak?'Для классического плова.':'Фарида может восстановить аромат.','e/spice');
 if(s.hasGarlic||s.hasFakeGarlic)line(s.hasGarlic?'Чеснок Забвения':'Поддельный чеснок','Можно преподнести Ордену.','e/grandma');
 if(s.hasMemoryGift)line('Дар Памяти','Объединяет вкусы кланов.','e/mirror');
 if(s.kabuli)line('Рецепт кабули-палау','Фарида ждёт в Хиве.','e/dish');
 if(s.path6)line('Золотая Сковорода',({honest:'Возвращает забытый рецепт.',master:'Даёт второй шанс.',seeker:'Открывает особый финал.'})[s.path6],'e/pan')
}
function stats(){
 const s=state;
 return {health:5-(s.hurt?1:0),food:Math.min(5,5-Math.floor(chapter(current)/3)-(s.rolled?1:0)+(s.ate?3:0)+(s.lagman?1:0)+(s.meal?1:0)),
 charm:1+Number(!!s.truthful)+Number(s.zMoralChoice==='altruism')+Number(!!s.meal)+Number(s.path6==='honest'),
 cook:1+Number(!!s.lagman)+Number(!!s.hasZirvak)+Number(!!s.kabuli)+Number(!!s.path6),
 nose:1+Number(!!s.hasOnion)+Number(!!s.knowsDirection)+Number(!!s.hasZirvak)+Number(!!s.hasGarlic)}
}
function character(){
 openBox('Пловген');const v=stats();
 line('Чемпионские пояса · '+belts()+' / 3',bosses.filter(b=>state.wins?.[b.id]).map(b=>b.name).join(' · ')||'Первый поединок на Чорсу',portrait);
 button(panel,"Фракции · союзников "+friends().length+" из 6",clanBook);
 button(panel,"Репутация в городах",townBook);
 for(const [k,t] of Object.entries({health:'Здоровье',food:'Сытость',charm:'Харизма',cook:'Кулинария',nose:'Обоняние'})){
 line(t+' · '+v[k]+' / 5');let bar=document.createElement('div');bar.className='track';
 for(let i=0;i<5;i++){const m=document.createElement('i');if(i<v[k])m.className='on';bar.append(m)}panel.append(bar)
 }
 line('Навыки растут в пути.','Обоняние помогает на испытании вкуса. Сытость и кулинария помогают выбрать топливо. В Ургуте при харизме от 3 и полном здоровье можно торговаться.')
}
function mapView(){
 if(canRoam())return worldMap();
 openBox('Карта пути');
 const c=chapter(current);
 const routes={scene_3_exit:[4,5],scene_5_exit:[7,8]};
 const dirs=routes[current]||[];
 const focus=i=>{const box=$('#place');box.replaceChildren();let p=document.createElement('p');p.textContent=places[i]+' · '+goals[i];box.append(p);
 if(dirs.includes(i)){const n=dirs.indexOf(i);button(box,scenes[current].choices[n].text,()=>{modal.close();choices.children[n].click()})}};
 const board=document.createElement('div');board.className='board';
 board.innerHTML='<svg viewBox="0 0 340 177" aria-hidden="true"><path d="M288 27L235 62L181 95L219 114L204 154L100 87L37 40 M288 27L181 95 M219 114L100 87" stroke-dasharray="4 5"/></svg>';
 const points=[[2,288,27,'Ташкент'],[4,235,62],[5,161,95],[6,231,114],[7,204,154],[8,95,72],[9,37,40]];
 for(let [i,x,y,name] of points){
  if(i===2&&c<=3)i=c;
  const b=button(board,name||places[i],()=>focus(i));b.className=i===c?'now':dirs.includes(i)?'available':state.visits.includes(i)?'done':'';
  b.style.left=x/3.4+'%';b.style.top=y/1.77+'%';
 }
 panel.append(board);
 const wrap=document.createElement('div');wrap.className='route';panel.append(wrap);
 places.forEach((place,i)=>{const b=button(wrap,place,()=>focus(i));b.className=i===c?'now':dirs.includes(i)?'available':state.visits.includes(i)?'done':''});
 const box=document.createElement('div');box.id='place';panel.insertBefore(box,wrap);focus(c);
 line('● Здесь  ·  ✓ Пройдено  ·  → Можно идти','Нажми на остановку, чтобы узнать цель. На развилке выбери направление.')
}
function journal(){

 openBox('Журнал');const s=state,c=chapter(current);
 line('Плов Единства',current==='scene_7_end'?'Путешествие завершено':goals[c]);
 if(c>=2)worldJournal();
 button(panel,"Репутация у фракций",clanBook);
 button(panel,"Репутация в городах",townBook);
 samiraNotes();
 caravanNotes();
 line('Арена · '+belts()+' / 3',bosses.map(b=>(state.wins?.[b.id]?'✓ ':'○ ')+b.city).join(' · '));
 const task=(ok,msg)=>line((ok?'✓ ':'○ ')+msg);
 if(c===1){task(s.visitedBasement,'Забрать специи в подвале');task(s.visitedRadio,'Проверить радиорубку')}
 if(c===2){task(s.knowsDirection,'Осмотреть купол');task(s.hasOnion||s.bunkerLooted,'Добыть припасы в лавке или переходе')}
 if(c===5)line('Ошибок на испытаниях · '+(s.trialMisses||[]).length);
 if(c>=4&&s.visits.includes(4))task(s.samsa||s.lagman||s.ate||s.meal==='самса','Джизак · выбор у тандыра');
 if(c>=6)task(!!s.meal,'Термез · помочь каравану Фариды');
 if(c>=5)task(s.hasZirvak,'Сохранить аромат специи');
 if(c>=8)task(s.path6,'Пройти испытание Ордена');
 if(s.lostMemory)line('Отданное воспоминание',({mentor:'Наставник',love:'Первая любовь',cooking:'Первая победа'})[s.lostMemory])
}
function boot(){
 if(Object.keys(scenes).length!==76)return loadError();
 installClans();
 installTermez();
 installWorld();
 installSamira();
 installArena();
 $('#menu').onclick=menu;$('#close').onclick=()=>modal.close();
 $('main').classList.toggle('large',!!read('big'));
 icons[3]='M12 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8 M4 21v-2a8 6 0 0 1 16 0v2z';
 ['Рюкзак','Карта','Журнал','Герой'].forEach((label,i)=>{
 const b=button($('footer'),label,[inventory,mapView,journal,character][i]);b.className='';
 b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>')
 });
 for(const [to,flag] of [['scene_3_truth','truthful'],['scene_2_bunker_roll','rolled']]){
 const from=to.includes('truth')?'scene_3_start':'scene_2_bunker';
 scenes[from].choices.find(x=>x.nextScene===to).setFlags={[flag]:true}
 }
 scenes.scene_3_start.choices.find(x=>x.nextScene==='scene_3_attack').effect=()=>{if(!state.hasShield)state.hurt=true};
 const hint=(id,fn)=>{const old=scenes[id].text;scenes[id].text=()=>resolve(old)+fn()};
 hint('scene_4_test_1',()=>stats().nose>=3?'<br><br><i>Обоняние · В двух флаконах пахнет примесями. Только лук пахнет чисто.</i>':'');
 hint('scene_4_test_2',()=>stats().cook>=2&&stats().food>=4?'<br><br><i>Кулинария · Вспомни джизакский тандыр. Там горели фруктовые косточки.</i>':'');
 hint('scene_3_attack',()=>state.hasShield?'<br><br>Щит принял удар.':'<br><br>На голове шишка. Здоровье 4 из 5.');
 scenes.scene_5_mask.choices.splice(1,0,{
  text:'Харизма · договориться об обмене на тмин',
  condition:()=>stats().charm>=3&&state.hasCumin&&stats().health===5,
  nextScene:'scene_5_mask_result',
  effect:()=>{state.hasCumin=false;state.hasFakeGarlic=true}
 });
 installFrames();
 installReputation();
 if(preview)return previewChorsu();
 home()
}

// Один парный рендер, разные ракурсы в сценах и миниатюрах.
const duo=$('main').dataset?.duo;
// Отдельный вход в две сцены без записи в слоты пользователя.
function previewChorsu(){
 const exit=()=>window.location.replace('?v=2.7');
 $('#menu').onclick=()=>{
  openBox('Встреча на Чорсу');
  button(panel,'Продолжить',()=>modal.close());
  button(panel,'Настройки',settings);
  button(panel,'Перейти к игре',exit)
 };
 scenes.scene_2_sidecar.choices=[
  {text:'Повторить встречу',nextScene:'scene_2_knock'},
  {text:'Перейти к игре',effect:exit}
 ];
 scenes.scene_2_knock.text=resolve(scenes.scene_2_knock.text).split('<br><br>').at(-1);
 renderScene('scene_2_knock')
}
function roleFor(src){
 if(!duo)return '';
 if(src==='images/'+portrait+'.webp')return 'plovgen';
 if(src===samiraPortrait)return 'samira';
 if(src==='images/'+duo+'.webp')return 'both';
 return ''
}
function scenePicture(src){
 const role=roleFor(src);
 const alt={plovgen:'Пловген',samira:'Самсушка',both:'Пловген и Самсушка'};
 return '<img class="'+role+'" src="'+(role?'images/'+duo+'.webp':src)+'" alt="'+(alt[role]||'')+'" onerror="this.parentNode.className=\'no-image\'">'
}
