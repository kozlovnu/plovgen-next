// Репутация выводится из решений. Повторный вход в сцену не меняет счёт.
const clans=[
 ['Веганиты','привезли морковь с последней орошаемой грядки'],
 ['Бургермены','выкатили холодильник с мясом'],
 ['Сушисты','прислали мешки девзиры'],
 ['Зирвакусы','выставили караул у ящика с зирой'],
 ['Кизяки','подвезли топливо на всю ночь'],
 ['Любители курочки гриль','привезли вертел и ведро соуса']
];
const disputes=[
 {id:2,place:'Чорсу',name:'Последний вентиль',img:'scene_2_4',
 prompt:'Из-под прилавка торчит вентиль. Слева пересыхают грядки Веганитов. Справа без охлаждения тает последняя партия котлет Бургерменов. Рабочий водоканала вручает тебе ключ.<br><br>— Я на обед. Кому пустишь воду, с тем и поем.',
 picks:['Полить грядки','Охладить мясо','Сварить морс для слесаря · 1 барбарис'],
 result:['Морковь спасена. Бургермены молча разгружают мясо на солнцепёке.','Холодильник загудел. С грядок прилетает ком сухой земли.','Слесарь делает глоток и достаёт второй ключ. Через минуту вода течёт по обеим трубам.'],
 item:'барбарис',voice:'Три года искала человека, который управляет водой. А он просто обедал.'},
 {id:4,place:'Самарканд',name:'Рис под замком',img:'scene_4_start',
 prompt:'У Регистана стоит вагон риса. Сушисты предъявляют накладную, Зирвакусы — приглашение на свадьбу на восемьсот человек. На обоих документах одна печать.<br><br>— Ты повар. Скажи, у кого уважительная причина?',
 picks:['Выполнить заказ Сушистов','Отдать рис на свадьбу','Пересеять рис · отдать сито'],
 result:['Сушисты грузят мешки. На свадьбе объявляют, что сегодня будет суп.','Жених обнимает тебя. Сушисты выписывают тебе персональную наценку.','В каждом мешке смешаны два сорта. Круглый рис уходит Сушистам, девзира — на свадьбу. Невеста забирает сито в приданое.'],
 item:'сито',voice:'Восемьсот человек? Значит, только близкие.'},
 {id:6,place:'Бухара',name:'Огонь по талонам',img:'scene_6_start',
 prompt:'Кизяки перекрыли топливный склад. Любители курочки гриль требуют вернуть долг за сорок ужинов. Курицу уже насадили на вертел. Кого именно посадят рядом с ней, пока обсуждают.',
 picks:['Оставить топливо хозяевам склада','Погасить долг топливом','Поставить общий вертел · отдать привод'],
 result:['Склад опечатан. Из очереди доносится протяжное «А соус куда?!».','Куры крутятся. Хозяева склада записывают твою фамилию на обратной стороне счёта.','Ставишь привод на дымоход. Жар от печи теперь крутит вертел. Кизякам достаются первые две порции и право обмакивать лепёшку в подливу.'],
 item:'привод',voice:'Если они ещё и чай поставят, я тут останусь.'}
];
const verdict=i=>state.verdicts?.[i];
function reputation(i){
 const v=verdict(Math.floor(i/2));
 return v==null?0:v===2?1:v===i%2?2:-1
}
const friends=()=>clans.filter((_,i)=>reputation(i)>0);
const purse=()=>state.caps||0;
const price=vendor=>6-2*Math.sign(reputation(vendor));
const stock=[
 ['sieve','Латунное сито',0,'Поможет разделить рис в Самарканде.'],
 ['drive','Привод от мясорубки',1,'Подойдёт для вертела в Бухаре.'],
 ['bandage','Аптечка',2,'Снимает последствия драки в чайхане.'],
 ['spice','Свежая зира',3,'Восстанавливает испорченную специю.']
];
function needed(i){
 if(i===0)return verdict(1)==null&&chapter(current)<=5;
 if(i===1)return verdict(2)==null;
 if(i===2)return !!state.hurt;
 return state.hasZirvak===false
}
function goods(){
 stock.slice(0,2).forEach(([key,name,,desc])=>{if(state[key])line(name,desc)})
}
function clanBook(){
 openBox('Фракции');
 line('Союзники · '+friends().length+' из 6','Четыре голоса открывают ещё один рецепт в Хиве.');
 clans.forEach(([name],i)=>{
 const r=reputation(i);
 line(name,(r>0?'Союз · +'+r:r<0?'Вражда · −1':'Нейтралитет · 0')+(i<4?' · базовая цена '+price(i)+' кр.':''))
 });
 disputes.forEach(({place,picks},i)=>line(place,picks[verdict(i)]?.split(' · ')[0]||'Спор не решён'))
}
function shop(note=''){
 openBox('Караванная лавка');
 const from=current;
 const refresh=msg=>{renderScene(from);shop(msg)};
 line('Крышки · '+purse()+'   /   Барбарис · '+(state.barberry||0),note||'Цена у союзников 4, у нейтральных 6, у противников 8 крышек. После покупки обновится баланс.');
 line(townStatus(worldHere()),'Местная поправка уже включена в цену.');
 if(state.barberry>0)button(panel,'Продать горсть барбариса · +4 кр.',()=>{
  spendBarberry();state.caps=purse()+4;refresh('Барбарис продан. Получено 4 крышки.')
 });
 stock.forEach(([key,name,vendor,desc],i)=>{
  if(state[key]||!needed(i))return;
  const cost=price(vendor)+localRate(worldHere());
  line(name+' · '+cost+' кр.',clans[vendor][0]+'. '+desc);
  const b=button(panel,cost>purse()?'Не хватает '+(cost-purse())+' кр.':i<2?'Купить':'Купить и применить',()=>{
   if(current!==from||state[key]||!needed(i)||purse()<cost)return;
   state.caps=purse()-cost;state[key]=true;
   if(i===2)state.hurt=false;
   if(i===3)state.hasZirvak=true;
   refresh(name+' · −'+cost+' кр.')
  });b.disabled=cost>purse()
 });
 if(!stock.some(([key],i)=>!state[key]&&needed(i)))line('Подходящих товаров больше нет.');
 button(panel,'Вернуться в город',()=>modal.close())
}
function installClans(){
 const s=scenes;
 for(const [i,d] of disputes.entries()){
  const start='scene_'+d.id+'_start',id='scene_'+d.id+'_dispute',done=id+'_done';
  const hub=s[start];
  const base=hub.text;
  hub.text=()=>resolve(base)+(verdict(i)==null?'<br><br><i>Поблизости спорят два клана. За посредничество платят крышками.</i>':'');
  if(i===0){
   const old=hub.text;
   hub.text=()=>old().replace('Ты выходишь из Убежища.','Ты входишь под своды рынка.').replace('Перед тобой три направления:','Куда пойдёшь?')
  }
  hub.choices.unshift({text:'Разобраться в споре · '+d.name,condition:()=>verdict(i)==null,nextScene:id},
   {text:()=> 'Караванная лавка · '+purse()+' кр.',effect:()=>shop()});
  const ready=()=>i===0?state.barberry>0:i===1?state.sieve:state.drive;
  s[id]={name:d.name,img:'images/'+d.img+'.webp',text:()=>d.prompt+
   (state.samira&&!state.left?'<br><br><i>Самсушка: «'+d.voice+'»</i>':'')+
   '<br><br>Одна сторона · +6 крышек и враг. Мир · +3 крышки и два союзника.'+
   (ready()?'':'<br>Для мира нужен предмет · '+d.item+'.'),
   choices:d.picks.map((text,j)=>({text,condition:()=>j!==2||ready(),nextScene:done,effect:()=>{
    if(verdict(i)!=null)return;
    if(j===2){if(i===0)spendBarberry();else state[i===1?'sieve':'drive']=false}
    state.verdicts={...state.verdicts,[i]:j};state.caps=purse()+(j===2?3:6)
   }})).concat([{text:'Отойти и подумать',nextScene:start}])};
  s[done]={name:'Дело решено',img:s[id].img,text:()=>d.result[verdict(i)]+'<br><br><b>+'+(verdict(i)===2?3:6)+' крышек</b><br>'+[2*i,2*i+1].map(n=>clans[n][0]+' '+(reputation(n)>0?'+':'')+reputation(n)).join('<br>'),
   choices:[{text:'Вернуться · '+d.place,nextScene:start}]};
 }
 // Повторный вход в переход не должен заменять деньги за сделки.
 const roll=s.scene_2_bunker_roll.choices[0];
 roll.effect=()=>{lootBunker();state.caps=purse()+10};
 const old=s.scene_7_start.text;
 s.scene_7_start.text=()=>resolve(old)+'<br><br><b>Голоса за общую кухню · '+friends().length+' из 6</b><br>'+
 clans.map(([name,help],i)=>reputation(i)>0?name+' '+help+'.':reputation(i)<0?name+' демонстративно уносят свои тарелки.':'').filter(Boolean).join('<br>')+'<br>'+
 (friends().length>=4?'Печатей достаточно. Совет готов слушать.':'Для отдельного решения нужны четыре союзника.');
 s.scene_7_choice_recipe.choices.push({text:'Собрать совет и открыть общую кухню',condition:()=>friends().length>=4,nextScene:'scene_7_council'});
 s.scene_7_council={name:'Общая кухня',img:'images/scene_7_result_unity.webp',text:()=>
 'Ты ставишь казан на площади. К крышке прикручивают табличку с именами тех, кто дал слово кормить город по очереди.<br><br><b>'+friends().map(([n])=>n).join(' · ')+'</b><br><br>'+
 (friends().length===6?'Впервые все шесть кланов в одной очереди. Через минуту они уже спорят, кто будет мыть казан.':'До рассвета вы раздаёте плов. Под утро у дверей появляются и те, кто отказался голосовать. Им тоже наливают чай.'),
 choices:[{text:'Финал',nextScene:'scene_7_end'}]};
 endings.push('scene_7_council')
}
