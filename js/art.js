// Разделяем повествование после установки кланов, арены и напарницы.
// У каждой части свой ключ сохранения. Награды остаются на исходном выборе.
function installFrames(){
 const s=scenes;
 const next=(text,nextScene)=>({text,nextScene});
 function page(id,name,text,label,target){
  s[id]={name,text,choices:[next(label,target)]}
 }
 function split(id,parts){
  const original=s[id],last=parts.at(-1);
  s[last[0]]={...original,name:last[1],text:last[2]};
  for(let i=0;i<parts.length-1;i++){
   const [key,title,body,label]=parts[i];
   page(key,title,body,label,parts[i+1][0])
  }
 }
 const paras=(id)=>resolve(s[id].text).split('<br><br>').map(v=>v.trim());
 const join=(p,a,b)=>p.slice(a,b).join('<br><br>');
 const war=paras('scene_0_1'),clansIntro=paras('scene_0_2');
 split('scene_0_1',[
  ['scene_0_1','Однажды в четверг',join(war,0,3),'Заглянуть на кухню'],
  ['scene_0_mayo','Так сочнее',join(war,3,6),'Узнать последствия'],
  ['scene_0_war','Вкусовая война',join(war,6)]
 ]);
 split('scene_0_2',[
  ['scene_0_2','Шесть кланов',clansIntro[0],'Кто забрал припасы?'],
  ['scene_0_rice','Топливо и рис',join(clansIntro,1,3),'А что с мясом?'],
  ['scene_0_potato','Вопрос о картошке',join(clansIntro,3,5),'Кто готовит плов?'],
  ['scene_0_sauce','Стол переговоров',join(clansIntro,5)]
 ]);
 split('scene_0_3',[
  ['scene_0_3','Плов Единства','В архиве Убежища №88 уцелела обложка рецепта Плова Единства. По легенде, это блюдо могло снова собрать всех за одним столом.','Открыть папку'],
  ['scene_0_map','План эвакуации','Внутри сквозняк и карта. Обрывки рецепта разлетелись по Пустоши.<br><br>На полях дед приписал: «В следующий раз приклею».']
 ]);
 const meet=paras('scene_2_samira');
 split('scene_2_samira',[
  ['scene_2_samira','Руки прочь от карты',meet[0],'Вспомнить этот стук'],
  ['scene_2_knock','Два удара, потом три',join(meet,1)]
 ]);
 const side=s.scene_2_sidecar.text;
 split('scene_2_sidecar',[
  ['scene_2_sidecar','Тандыр на колёсах',()=>side().split(' На обороте')[0],'Перевернуть карту'],
  ['scene_2_stamp','Семейное клеймо',()=> 'На обороте'+side().split(' На обороте')[1]]
 ]);
 for(const c of s.scene_2_stamp.choices)c.nextScene='scene_2_broadcast';
 page('scene_2_broadcast','Внимание, розыск','Из приёмника льётся бодрый голос. «Корпорация MAYO. Мы знаем, как вам вкуснее».<br><br>После короткого проигрыша тот же голос объявляет в розыск сына Котелочников. На карте вспыхивают три метки — Фергана, Нукус, Муйнак.','Осмотреть Чорсу','scene_2_start');
 s.scene_2_start.text=()=> 'Сквозь рёбра купола свистит ветер. По рядам летят обугленные лепёшки. Пахнет железом, уксусом и тмином.<br><br>На стене выцарапано: «Плов начинается с лука. Но не всякий лук ведёт к вкусу…»';
 const trap=paras('scene_2_bunker');
 split('scene_2_bunker',[
  ['scene_2_bunker','Подземный переход',join(trap,0,2),'Приподнять ящик'],
  ['scene_2_bunker_trap','Ловушка на запах','С потолка падает банка уксуса. Следом на цепи летит стальной клык с эмблемой «Чили-Зирвак».<br><br>Что делать?']
 ]);
 const tea=paras('scene_3_start');
 split('scene_3_start',[
  ['scene_3_start','Чайхана у Тени',tea[0],'Войти в чайхану'],
  ['scene_3_host','Зирыч',tea[1]]
 ]);
 s.scene_3_lie.choices[0].nextScene='scene_3_host';
 s.scene_3_help.text='— На Регистане спросишь Зирвакуса. Здоровенный, борода огнём горит.<br><br>Зирыч даёт тебе тмин и отмечает дорогу на карте.<br><br>— Если сейчас выедешь, к ужину будешь там.<br>— А если ещё пиалку?<br>— Тогда к завтраку. Хлеб будешь?';
 const radio=paras('scene_3_signal');
 split('scene_3_signal',[
  ['scene_3_signal','Самса без лука',join(radio,0,2),'Узнать голос'],
  ['scene_3_wait','Прямой эфир',join(radio,2)]
 ]);
 const fog=paras('scene_5_start');
 page('scene_5_market','Ярмарка Призраков',join(fog,0,2),'Пройти между рядами','scene_5_start');
 s.scene_4_result.choices[0].nextScene='scene_5_market';
 s.scene_5_start.text='На ржавой вывеске предупреждение: «Торг тут ведётся не крышками, а воспоминаниями».<br><br>В тумане три лавки. У первой старуха, у второй торговец в противогазе. В третьей ты сам.';
 const truck=s.tm_truck.text;
 s.tm_truck.text=()=>truck().split('<br><br>Самсушка показывает')[0];
 for(const c of s.crossing.choices)if(c.nextScene==='tm_truck'){
  const action=c.effect;
  delete c.nextScene;
  c.effect=()=>{if(action)action();renderScene(partner()?'tm_stamp':'tm_truck')}
 }
 page('tm_stamp','Мука на стекле','К мосту подкатывает грузовик. Самсушка застывает. На пыльном стекле кто-то вывел мукой номер её семейной пекарни.<br><br>Она заглядывает в кабину.','Заглянуть следом','tm_truck');
 const city=s.scene_6_start.text;
 s.scene_6_start.text=()=>['Пыль над Бухарой золотая, как шафран. Ветер свистит в пробоине минарета. На площади ждут семеро в чёрных халатах и расписных масках.',...city().split('<br><br>').slice(2)].join('<br><br>');
 s.scene_6_start.choices.find(c=>c.nextScene==='scene_6_step1').nextScene='scene_6_gate';
 page('scene_6_gate','Орден Сковородников','— Прежде чем приблизишься к Плову Единства, докажи, что достоин звания Пловара.<br><br>На стене оживает золотая роспись. В ней ты снова в форме Убежища №88. Дед говорил, что она на вырост. Не уточнял, что до конца света.','Встать перед Орденом','scene_6_step1');
 const saffron=s.scene_7_saffron.text;
 page('scene_7_clock','Ночная смена','Шафран окрасил рис в золото. Главы кланов встают за первой порцией. Ты смотришь на часы и закрываешь крышку.<br><br>— Ждём ночную смену.<br>— А мы?<br>— А вы пока можете постоять во главе очереди.','Дождаться звонка у ворот','scene_7_saffron');
 s.scene_7_choice_recipe.choices.find(c=>c.nextScene==='scene_7_saffron').nextScene='scene_7_clock';
 s.scene_7_saffron.text=()=>resolve(saffron).replace(/^.*?Под утро/,'Под утро').replace('Под утро у башни','Под утро над шафрановым пловом ещё вьётся пар. У башни');
 const tower=s.scene_7_start.text;
 page('scene_7_tower','Башня Казана',tower().split('<br><br>')[0],'Войти в Башню','scene_7_start');
 s.scene_6_result.choices[0].nextScene='scene_7_tower';
 s.scene_7_start.text=()=> 'Вокруг казана собрались шесть кланов. Впервые за семь лет все молчат. Ждут, кто первый попросит соль.<br><br><b>Голоса за общую кухню · '+friends().length+' из 6</b><br>'+(friends().length>=4?'Совет готов слушать.':'Нужно четыре союзника. Подробности в журнале.')+ '<br><br>'+tower().split('<br><br>').at(-1);
 const tape=paras('scene_7_director');
 split('scene_7_director',[
  ['scene_7_director','Последний заказ',tape[0],'Посмотреть запись взрыва'],
  ['scene_7_tape','За секунду до взрыва',join(tape,1,5),'Проверить журнал'],
  ['scene_7_photo','Знакомое лицо',join(tape,5)]
 ]);
 const origin=s.scene_7_origin.text;
 split('scene_7_origin',[
  ['scene_7_origin','Сын Котелочников',()=>join(origin().split('<br><br>'),0,2),'Ответить тремя ударами'],
  ['scene_7_key','Право на отключение',()=>join(origin().split('<br><br>'),2)]
 ]);
 // В свободном пути сохраняем исходный адрес города для карты и повторного входа.
 const routes={valley:['valley_photo','Фото из прошлого','Изучить журнал'],muynak:['ship_radio','Личная частота','Настроить передатчик']};
 for(const [key,[frame,name,label]] of Object.entries(routes)){
  const id='roam_'+key,old=s[id],target='roam_'+frame,body=old.text;
  const intro=resolve(towns[key].intro).split('<br><br>');
  s[target]={...old,name,text:()=>body().slice(intro[0].length+8)};
  old.text=()=>state.stops?.[key]?body():intro[0];
  const options=old.choices;
  old.choices=[{...next(label,target),condition:()=>!state.stops?.[key]},...options.slice(-2)]
 }
 for(const [id,scene] of Object.entries(s)){
  const key=id.replace(/^scene_/,'');
  const file=({ '5_market':'5_start','5_start':'5_stalls','7_tower':'7_start','7_start':'7_hall',roam_valley_photo:'valley_photo',roam_ship_radio:'ship_radio'})[key]||key;
  if(key==='7_pair'){
   Object.defineProperty(scene,'img',{get:()=> 'images/e/v23/pair_'+(state.pair||'road')+'.webp'})
  }else scene.img='images/e/v23/'+file+'.webp'
 }
 s.scene_2_knock.img="images/e/v27/2_knock.webp";
}

// Подгоняем длинные заголовки под ширину экрана.
function fitHeading(){
 const h=document.getElementById('scene-title');
 if(!h?.clientWidth)return;
 h.style.removeProperty('font-size');
 if(h.scrollWidth>h.clientWidth){
  const px=parseFloat(getComputedStyle(h).fontSize);
  h.style.fontSize=Math.floor(px*h.clientWidth/h.scrollWidth*.98)+'px'
 }
}
if(document.fonts){
 document.fonts.ready.then(fitHeading);
 window.addEventListener('resize',fitHeading);
}
