// Местные помнят уже записанные поступки, в том числе из старых сохранений.
const townSecrets={
 tash:{index:0,art:'tea',name:'Дежурная пиала',
  text:'Под треснувшей аркой Чорсу остывает чай. Рядом самса и пустая пиала.<br><br>— Сапёр с ночной смены опять задержался. Донесёшь завтрак? Только по белым камням. По красным он ещё сам не ходил.',
  paid:'Отнести за счёт рынка',gift:'Доставить бесплатно',result:['Сапёр передал, что завтра можно и по красным.','Сапёр оставил тебе белый камешек. На удачу.']},
 sam:{index:1,art:'feast',name:'Лишний гость',
  text:'У пролома в стене Регистана дядя Рустам держит блюдо плова. Свадьба замерла.<br><br>— Восемьсот первый гость. Я обещал жене, что больше никого не позову. А он мне вчера из-под завала сына вытащил.',
  paid:'Записать спасателя в оркестр',gift:'Уступить своё место',result:['У спасателя абсолютный слух. Барабанщик в ужасе.','Рустам подсел к тебе на ступеньки. С двумя порциями.']},
 buh:{index:2,art:'book',name:'Мелким почерком',
  text:'В рецептурной книге из сгоревшей чайханы между морковью и зирой вписаны сорок фамилий.<br><br>— Должники?<br>— Доноры. В первую зиму каждый принёс по горсти риса. Помоги вернуть. Теперь у нас целый мешок.',
  paid:'Развезти рис с караваном',gift:'Разнести рис лично',result:['Караван вернулся с сорока приглашениями на ужин.','В сороковом доме тебя всё-таки усадили за стол.']}
};
const signedScore=n=>n>0?'+'+n:String(n);
function townHistory(key){
 const log=[],stop=state.stops?.[key],quest=townSecrets[key];
 if(stop)log.push([stop==='work'?'Местный заказ':stop==='cash'?'Личная выгода':'Помощь жителям',stop==='cash'?-1:1]);
 errands.forEach((e,i)=>{
  const task=state.errands?.[i];
  if(task?.done&&e.paths[task.path]?.city===key)log.push([e.name,1])
 });
 if(quest){
  const v=verdict(quest.index),win=state.wins?.[disputes[quest.index].id];
  if(v!=null)log.push(v===2?['Примирение',1]:['Поддержка одной стороны',-1]);
  if(win)log.push(['Арена',1]);
  if(state.secrets?.[key]===1)log.push([quest.name,1])
 }
 return log
}
const standing=key=>townHistory(key).reduce((sum,[,n])=>sum+n,0);
const secretReady=k=>!!townSecrets[k]&&state.secrets?.[k]==null&&standing(k)>=2;
function localRate(k){
 const n=standing(k);
 return n<0?1:n>=3?-2:n>=2?-1:0
}
function townStatus(k){
 const n=standing(k),rate=townSecrets[k]?localRate(k):0;
 return towns[k].name+' · '+signedScore(n)+(rate?' · '+(rate<0?'скидка ':'наценка ')+Math.abs(rate)+' кр.':'')
}
function townBook(){
 openBox('Репутация в городах');
 line('Как заслужить доверие','Заказ на карте, поручение в пути, победа на арене и мир между кланами дают по +1. Поддержка одной стороны даёт −1.');
 line('Ташкент, Самарканд и Бухара','При +2 открывается секрет и скидка в 1 крышку. От +3 скидка в 2 крышки. При отрицательной репутации наценка в 1 крышку.');
 for(const k of Object.keys(towns)){
  const q=townSecrets[k],done=state.secrets?.[k];
  const history=townHistory(k).map(([name,n])=>name+' '+signedScore(n));
  if(q)history.push(done!=null?'✓ '+q.name+' · '+q.result[done]:secretReady(k)?'★ '+q.name:'Секрет при +2');
  line(townStatus(k),history.join(' / ')||'Тебя пока не знают.')
 }
}
function greeting(k){
 const n=standing(k),done=state.secrets?.[k];
 const words=done!=null?townSecrets[k].result[done]:secretReady(k)?'Акя, на минутку. Только между нами.':n<0?'Чай налейте. Сахар пусть сам принесёт.':n>=2?'Подвиньтесь, свои пришли!':n===1?'Тебя помнят. Чай уже на столе.':'';
 return words?'<br><br><i>'+words+'</i>':''
}
function installReputation(){
 for(const k of Object.keys(towns)){
  const roam='roam_'+k,q=townSecrets[k];
  const welcome=id=>{
   const hub=scenes[id],original=hub.text;
   hub.text=()=>resolve(original)+greeting(k)
  };
  welcome(roam);
  if(!q)continue;
  const prefix='scene_'+disputes[q.index].id,story=prefix+'_start',secret=prefix+'_secret';
  welcome(story);
  for(const id of [roam,story]){
   const choices=scenes[id].choices;
   choices.splice(id===roam?1:0,0,
    {text:'★ '+q.name,condition:()=>secretReady(k),nextScene:secret})
  }
  const leave=()=>renderScene(state.town===k?roam:story);
  scenes[secret]={name:q.name,img:'images/e/'+q.art+'.webp',text:()=>q.result[state.secrets?.[k]]||q.text,
   choices:[...[q.paid+' · +5 кр.',q.gift+' · +1 к репутации'].map((text,i)=>({
    text,condition:()=>secretReady(k),effect:()=>{
     if(current!==secret||!secretReady(k))return;
     state.secrets={...state.secrets,[k]:i};
     if(i===0)state.caps=purse()+5;
     leave()
    }})),{text:'Вернуться',effect:leave}]}
 }
}
