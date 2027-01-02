// Карта открывает отдельные районы городов. anchor хранит точную сцену основной линии.
const towns={
 valley:{name:'Ферганская долина',art:'valley',point:[288,111],title:'Мельница №88',
 intro:'В мешке девзиры мельник находит твою детскую фотографию. На обороте почерк отца. «Если сын придёт за рисом, покажи ему журнал смены».<br><br>В последней строке две подписи. Твои родители, инженеры Котелочниковы, работали в MAYO. Они создали сеть кухонь, чтобы из одного убежища можно было накормить всю страну. Директор закрыл им доступ в ночь Вкусовой войны.',
 picks:[['Помочь мельнику запустить жернова','До рассвета вы обрабатываете зерно. Мельник заворачивает журнал в мешковину и отсыпает девзиру для Хивы.','rice'],['Передать журнал караванщикам за копию и 5 крышек','Оригинал увозят на запад. В кармане остаётся копия с подписями родителей.','cash']]},
 nukus:{name:'Нукус',art:'museum',point:[48,65],title:'Голос под лаком',
 intro:()=> 'В раме натюрморта спрятана катушка. На записи голос Самсушки. «Группа MAYO, объект 88 найден. Приказ забрать сына Котелочников не выполню». Дата — три года назад.'+(partner()?'<br><br>— Да, я у них работала. Они обещали вывезти моих из Хайратона. Я подменила твоё дело рецептом самсы. Три года они искали человека весом сто двадцать граммов.':'<br><br>Дальше слышен смех. «Подменю его дело рецептом самсы. Пусть ищут».'),
 picks:[['Стереть её имя и оставить запись в музее','Хранитель делает копию. На ней остался приказ директора. Имени агента больше нет.','protect'],['Сохранить полную запись для суда','На плёнке есть всё, вплоть до номера её жетона. Теперь кланы узнают, на кого она работала.','record']]},
 muynak:{name:'Муйнак',art:'ships',point:[56,22],title:'Рейсовый по песку',
 intro:'На кладбище кораблей всё ещё работает судовая кухня. В эфире директор MAYO Аркадий Венчик диктует поварам завтрашнее меню. В конце записи он переходит на шёпот.<br><br>— Как только в Хиве закипит Башня, все казаны сети перейдут под моё управление. Несогласным отключим огонь.<br><br>Под рукой две клеммы передатчика. Заряда хватит на один сигнал.',
 picks:[['Предупредить поваров по открытому каналу','В ответ стучат ложками по кастрюлям. Первыми отзываются ночные смены Бухары. Ты записываешь частоту.','signal'],['Притвориться ревизором MAYO','Диспетчер в панике выдаёт тебе личную частоту Венчика и переводит 5 крышек командировочных.','cash']]},
 tash:{name:'Ташкент',art:'chorsu',point:[249,55],title:'Ряды Чорсу',job:['Починить весы торговца','Теперь килограмм опять весит килограмм. Торговец вздыхает и платит за работу.']},
 jiz:{name:'Джизак',art:'jizzakh',point:[208,98],title:'Ночная смена',job:['Разнести самсу по вагонам','Последний пассажир расплачивается за весь вагон.']},
 sam:{name:'Самарканд',art:'registan',point:[165,137],title:'Над Регистаном',job:['Поднять антенну на крыше медресе','В эфире впервые за семь лет прозвучал прогноз погоды. Опять пыль.']},
 urg:{name:'Ургут',art:'urgut',point:[235,159],title:'Потерянные вещи',job:['Вернуть старухе чужую память','Она вспоминает, где спрятала выручку. Тебе достаётся доля.']},
 ter:{name:'Термез',art:'truck',point:[197,207],title:'Стоянка у моста',job:['Сварить чай для обеих смен','На дне последней пиалы звенят чаевые.']},
 buh:{name:'Бухара',art:'bukhara',point:[103,118],title:'Медный ряд',job:['Настроить гонг Ордена','Вместо гонга ты подвешиваешь вок. Никто не замечает разницы.']},
 khi:{name:'Хива',art:'khiva',point:[47,157],title:'У внешних ворот',job:['Разгрузить дрова для Башни','Кладовщик платит за доставку. В саму Башню пустят только после испытаний Ордена.']}
};
const leads=['valley','nukus','muynak'];
const evidence=()=>leads.filter(k=>state.stops?.[k]).length;
const canRoam=()=>current.startsWith('roam_')||(!state.fight&&chapter(current)>=2&&!['scene_2_samira','scene_2_sidecar'].includes(current)&&(chapter(current)<9||['scene_7_start','scene_7_choice_recipe'].includes(current)));
const freeMap={text:'Карта Пустоши',effect:worldMap};
function resumeStory(){
 const id=state.anchor;
 delete state.anchor;delete state.town;
 renderScene(id)
}
const backStory={text:()=> 'Продолжить сюжет · '+places[chapter(state.anchor)],effect:resumeStory};
function worldJournal(){
 roadNotes();
 line('Дело MAYO · '+evidence()+' / 3',state.mayo?'Приказ Венчика разоблачён.':evidence()===3?'В Хиве открой пульт Башни перед выбором рецепта.':'Открой карту после встречи на Чорсу. Порядок поездок свободный.');
 leads.forEach((k,i)=>line((state.stops?.[k]?'✓ ':'○ ')+towns[k].name,['Журнал смены','Запись агента','Частота директора'][i]));
 if(state.anchor)button(panel,'Вернуться к сюжету · '+places[chapter(state.anchor)],resumeStory)
}
const worldHere=()=>state.town||[null,null,'tash','tash','jiz','sam','urg','ter','buh','khi'][chapter(current)];
function worldMap(){
 openBox('Дороги Пустоши');
 line('Дело MAYO · '+evidence()+' / 3',evidence()===3?'Пульт ждёт в Башне Казана.':'Золотые метки — улики. Выбери город для поездки.');
 if(state.anchor)button(panel,backStory.text(),resumeStory);
 const here=worldHere();
 const board=document.createElement('div');board.className='board atlas';
 board.innerHTML='<svg viewBox="0 0 340 234" aria-hidden="true"><path d="M56 22L48 65L47 157L103 118L165 137L208 98L249 55L288 111L208 98 M103 118L197 207L235 159L165 137 M48 65L103 118" stroke-dasharray="5 4"/></svg>';
 panel.append(board);
 const list=document.createElement('div');list.className='route';panel.append(list);
 for(const [k,t] of Object.entries(towns)){
  const go=()=>ride(k),done=state.stops?.[k],style=done?'done':leads.includes(k)?'available':'';
  const pin=button(board,k==='valley'?'Фергана':t.name,go);
  pin.style.left=t.point[0]/3.4+'%';pin.style.top=t.point[1]/2.34+'%';
  pin.className=here===k?'now':style;
  button(list,(pendingRoads().some(p=>p.city===k)?'◆ ':'')+t.name,go).className=style
 }
 if(pendingRoads().length)line('◆ Дорожные поручения',pendingRoads().map(p=>towns[p.city].name+' · '+p.task).join(' / '));
 line('Открыты все 10 остановок','Поездки бесплатные. Городские задания не пропускают главы основной истории.')
}
function ride(k){
 if(!canRoam()||!Object.hasOwn(towns,k))return;
 const prev=worldHere();
 state.anchor??=current;state.town=k;
 const log=state.roadLog||[];
 const fresh=errands.map((_,i)=>events20.length+i).filter(i=>!log.includes(i));
 const first=fresh.length===errands.length;
 const pool=first?fresh:[...fresh,...events20.map((_,i)=>i).filter(i=>!log.includes(i))];
 if(prev!==k&&pool.length&&(first||(state.quietMiles||0)>=2||Math.random()<.35)){
  const n=pool[Math.floor(Math.random()*pool.length)];
  state.quietMiles=0;
  if(n<events20.length)state.roadLog=[...log,n];
  renderScene('roam_event'+n)
 }else{
  if(prev!==k&&pool.length)state.quietMiles=(state.quietMiles||0)+1;
  renderScene('roam_'+k)
 }
}
const events20=[
 ['Автостоп','На обочине повар с табличкой «Куда угодно, лишь бы не на смену».','Подвезти повара · 2 крышки',()=>state.caps=purse()+2],
 ['Колючий груз','Из кузова фургона сыплется барбарис. Водитель кричит, что всё, что упало, уже твоё.','Собрать горсть барбариса',()=>state.barberry=(state.barberry||0)+1],
 ['Дорожный медик','Доктор на мопеде предлагает компресс из холодной лепёшки. «Лечит ушибы и лёгкий голод».','Остановиться на перевязку',()=>state.hurt=false]
];
// Первые три номера в roadLog принадлежат встречам версии 2.0.
const errands=[
 {name:'Свидетель со стороны жениха',art:'feast',
 story:'На обочине дядя Рустам в костюме держит казан за обе ручки.<br><br>— Свадьба в шесть. Сват прислал фотографию своего плова. Нужен независимый человек, который подтвердит, что у меня лучше.<br>— А попробовать?<br>— Тогда какой же ты независимый?',
 aside:'Смотри, у него уже и твоя речь написана. Ты там плачешь.',
 paths:[
  {city:'sam',task:'Свести сватов за одним столом',pay:5,
   end:'Ты меняешь местами крышки. Через час оба свата отстаивают чужой плов с такой нежностью, что невеста просит их выступить и на годовщине. Из свадебного конверта тебе отсчитывают пять крышек.'},
  {city:'jiz',task:'Отвезти образцы строгой тёте Зебо',berry:2,
   end:'Зебо ставит обе тарелки перед внуком. Мальчик съедает всё и просит самсу.<br><br>— Вот и весь протокол, — говорит она и насыпает тебе в карман барбарис. — А взрослым я сама позвоню.'}
 ]},
 {name:'Почта Хайратона',art:'truck',
 story:'Бывший почтальон Азиз догоняет тебя на велосипеде. На багажнике чайник в вязаной шапке.<br><br>— Из Афганистана письмо пришло. На конверте «Повару, который кормил меня в долг». И всё. Я по описанию нашёл сорок два человека. Вчера поужинал у сорок третьего.',
 aside:'Судя по тому, как он крутит педали, поиск идёт успешно.',
 paths:[
  {city:'ter',task:'Спросить у смены на мосту',pay:4,
   end:'В Термезе один за другим встают все повара смены. Когда у парнишки из Хайратона не было денег, его каждый день кормил новый дежурный. Сегодня он сам прислал обед на всю смену. Под твоей пиалой четыре крышки за доставку.'},
  {city:'tash',task:'Дать объявление на Чорсу',berry:1,pay:2,
   end:'Диктор успевает сказать «Кто кормил в долг», и рынок пустеет. Остаётся один ошпаз.<br><br>— Письмо от Юсуфа? Он теперь сам повар. А мы боялись, в бухгалтеры пойдёт.<br><br>Он отдаёт тебе две крышки и горсть барбариса.'}
 ]},
 {name:'Лагман особой длины',art:'jizzakh',
 story:'Инженер Диля натянула через дорогу одну лапшину и смотрит в нивелир.<br><br>— Рулетку украли. Мост надо сдать сегодня. Вы мне только скажите, сколько в метре лагмана после варки?<br><br>С другого конца моста кричат, что геодезиста пора снимать с огня.',
 aside:'Впервые вижу, чтобы обед остывал с двух берегов сразу.',
 paths:[
  {city:'buh',task:'Сверить длину у медников',pay:6,
   end:'Медник выдаёт Диле метр проволоки. Остывшая лапша оказывается короче на три пальца. Мост удлиняют. Впервые за сезон автобус доезжает до берега всеми четырьмя колёсами. Тебе положена премия.'},
  {city:'urg',task:'Разыскать рулетку на ярмарке',noodles:true,
   end:'Рулетка лежит в отделе потерянных вещей. На обороте Диля сама нацарапала «Вернуть после обеда». От смущения она учит тебя тянуть лагман на ширину реки. Для тренировки вы трижды соединяете берега.'}
 ]}
];
function pendingRoads(){
 return errands.flatMap((e,i)=>{
  const q=state.errands?.[i];
  return q&&!q.done?[e.paths[q.path]]:[]
 })
}
function roadNotes(){
 errands.forEach((e,i)=>{
  const q=state.errands?.[i];if(!q)return;
  const p=e.paths[q.path];
  line((q.done?'✓ ':'○ ')+e.name,towns[p.city].name+' · '+(q.done?roadPrize(p,q):p.task))
 })
}
function roadPrize(p,q){
 if(q?.repeat)return 'Крышки +4 · рецепт уже знаком';
 return [p.pay&&('Крышки +'+p.pay),p.berry&&('Барбарис +'+p.berry),p.noodles&&'Рецепт лагмана'].filter(Boolean).join(' · ')
}
function installRoads(add){
 errands.forEach((e,i)=>{
  const id='roam_event'+(events20.length+i);
  const arrive=()=>{
   state.roadLog=[...new Set([...(state.roadLog||[]),events20.length+i])];
   renderScene('roam_'+state.town)
  };
  add(id,e.name,e.art,()=>e.story+(partner()?'<br><br><i>Самсушка: «'+e.aside+'»</i>':''),
   [...e.paths.map((p,path)=>({text:towns[p.city].name+' · '+p.task,effect:()=>{
    state.errands??={};
    state.errands[i]??={path};
    arrive()
   }})),{text:'Ехать дальше без поручения',effect:arrive}]);
  e.paths.forEach((p,path)=>{
   const town='roam_'+p.city,finish='roam_finish'+i+'_'+path;
   scenes[town].choices.splice(-2,0,{text:'Поручение · '+p.task,condition:()=>{
    const q=state.errands?.[i];return q?.path===path&&!q.done
   },effect:()=>{
    const q=state.errands[i];if(q.done||q.path!==path)return;
    q.done=true;
    if(p.pay)state.caps=purse()+p.pay;
    if(p.berry)state.barberry=(state.barberry||0)+p.berry;
    if(p.noodles){
     if(state.lagman){q.repeat=true;state.caps=purse()+4}
     state.lagman=true
    }
    renderScene(finish)
   }});
   add(finish,e.name,towns[p.city].art,()=>p.end+'<br><br><b>'+roadPrize(p,state.errands[i])+'</b>',[{text:'Вернуться · '+towns[p.city].name,nextScene:town},freeMap,backStory])
  })
 })
}
function installWorld(){
 const add=(id,name,img,text,choices)=>scenes[id]={name,img:'images/e/'+img+'.webp',text,choices};
 const append=(id,fn)=>{const original=scenes[id].text;scenes[id].text=()=>resolve(original)+fn()};
 for(const [key,t] of Object.entries(towns)){
  const reward=t.picks||[[t.job[0]+' · 3 крышки',t.job[1],'work']];
  const id='roam_'+key;
  add(id,t.title,t.art,()=>{
   const done=state.stops?.[key];
   if(done)return reward.find(p=>p[2]===done)[1]+'<br><br><b>'+(t.job?'Заказ выполнен':'Улика в журнале · '+evidence()+' / 3')+'</b>';
   return t.job?'На доске местных заказов осталась одна записка. «'+t.job[0]+'. Оплата по факту. Три крышки».':resolve(t.intro)
  },[...reward.map(([text,,choice])=>({text,condition:()=>!state.stops?.[key],nextScene:id,effect:()=>{
   if(state.stops?.[key])return;
   state.stops={...state.stops,[key]:choice};
   state.caps=purse()+(choice==='cash'?5:choice==='work'?3:0);
   if(key==='nukus'&&partner())state.trust=(state.trust||0)+(choice==='protect'?1:-1)
  }})),...(['tash','sam','buh'].includes(key)?[{text:()=> 'Лавка · '+purse()+' кр.',effect:()=>shop()}]:[]),freeMap,backStory])
 }
 for(const key of Object.keys(towns))append('roam_'+key,()=>{
  const active=pendingRoads();
  return active.length?'<br><br><b>Дорожные поручения</b><br>'+active.map(p=>(p.city===key?'Здесь':towns[p.city].name)+' · '+p.task).join('<br>'):''
 });
 installRoads(add);
 events20.forEach(([name,story,text,effect],i)=>{
  const arrive=()=>renderScene('roam_'+state.town);
  add('roam_event'+i,name,'bike',()=>story+'<br><br>Впереди — '+towns[state.town].name+'.',[
   {text,effect:()=>{effect();arrive()}},{text:'Проехать мимо',effect:arrive}])
 });
 append('scene_2_start',()=>evidence()?'':'<br><br>Приёмник оживает. «Корпорация MAYO. Мы знаем, как вам вкуснее».<br><br>После короткого проигрыша тот же бодрый голос объявляет розыск сына Котелочников. На карте вспыхивают три метки — Фергана, Нукус, Муйнак.');
 scenes.scene_2_start.choices.splice(2,0,{text:()=> 'Открытый мир · MAYO '+evidence()+'/3',effect:worldMap});
 const ready=()=>evidence()===3&&!state.mayo;
 for(const id of ['scene_7_start','scene_7_choice_recipe']){
  append(id,()=>ready()?'<br><br>На пульте мигает номер Убежища. Венчик выходит на связь.':evidence()===3?'':'<br><br>Дополнительная цель · улики MAYO '+evidence()+' / 3. До выбора рецепта можно открыть карту.');
  scenes[id].choices.unshift({text:'Открыть пульт MAYO',condition:ready,nextScene:'scene_7_director'})
 }
 add('scene_7_director','Последний заказ','director',()=> '— Повара всегда говорят «по вкусу», — вздыхает Венчик. — А мне нужно кормить миллион человек. Один вкус. Один поставщик. Один выключатель.<br><br>Он показывает запись первого взрыва. На кухне тот самый повар. За секунду до взрыва он оборачивается к камере.<br><br>— Аркадий, я сказал им, что так сочнее. А теперь-то можно сказать, кто попросил?<br><br>Венчик ставит запись на паузу.<br><br>— Дальше у нас там просто титры.<br><br>Майонез в зирвак добавили по его приказу. Пока все спорили о рецепте, MAYO забрала под контроль топливо.<br><br>Ты прикладываешь журнал к считывателю. На экране — твоя детская фотография.',[
 {text:'Включить запись родителей',nextScene:'scene_7_origin'}]);
 add('scene_7_origin','Сын Котелочников','family',()=> 'Мама держит тебя на руках. Отец стучит по крышке дважды. Малыш в кадре отвечает тремя ударами.<br><br>— Сынок, мы спрятали в рецепте команду отключения. Мы увезли копию в Муйнак, а тебя оставили у деда в Убежище. Прости, что так и не вернулись.<br><br>Ты отвечаешь трижды. На пульте гаснет замок. Вторая строка загорается зелёным. «Отключение разрешено в любой столовой». Всё это время нужен был любой повар, который услышит ответ.'+
 (partner()?(state.lostMemory==='love'?'<br><br>Девушка рядом стучит дважды. Почему ты знаешь, как ответить?':'<br><br>Самсушка улыбается. «А я думала, мы это сами придумали».'):''),
 [{text:'Раздать ключ всем кухням',effect:()=>{state.mayo='free'},nextScene:'scene_7_choice_recipe'},
 {text:'Оставить пульт у себя · 12 крышек MAYO',effect:()=>{state.mayo='control';state.caps=purse()+12;if(partner())state.trust-=2},nextScene:'scene_7_choice_recipe'}]);
 scenes.scene_7_choice_recipe.choices.push({text:'Передать рецепт в прямом эфире',condition:()=>state.mayo==='free',nextScene:'scene_7_air'});
 add('scene_7_air','По вкусу','cook',()=> (state.stops?.valley==='rice'?'Ты высыпаешь в казан девзиру с мельницы №88.':'Мельник по радио подсказывает, как промыть рис.')+
 ' Венчик дёргает рубильник. Свет в Башне гаснет.<br><br>'+(state.stops?.muynak==='signal'?'Ночная смена Бухары уже подхватила передачу.':'Ты пускаешь эфир по личной частоте Венчика.')+
 ' Из тысячи приёмников доносится один вопрос. «Сколько соли?»<br><br>— По вкусу.<br><br>Впервые за семь лет каждая кухня решает сама.',[{text:'Финал',nextScene:'scene_7_end'}]);
 endings.push('scene_7_air');
 for(const id of endings)append(id,()=>!state.mayo?'':(state.mayo==='control'?'<br><br>Венчик ушёл. Завтра все кухни будут ждать приказа от тебя.':id==='scene_7_air'?'':'<br><br>Кухни отключились от MAYO. У каждого двора теперь свой огонь.')+
 (state.stops?.nukus==='record'?'<br><br>На суде звучит имя Самиры. Ей предстоит дать показания.':'<br><br>Музей публикует приказ Венчика. Имя агента осталось тайной.'))
}
