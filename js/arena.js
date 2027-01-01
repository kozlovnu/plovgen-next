const portrait=document.querySelector('main').dataset?.portrait||'scene_2_1';
const bosses=[
 {id:2,city:'Чорсу',name:'Барон Котлета',clan:'Бургермены',hp:13,prize:4,
  quote:'«Кто уронит лопатку, тот и чистит гриль». Барон хлопает прессом по прилавку. Публика отодвигает чай.',
  moves:[['Пресс для бургеров',5],['Остужает гриль',0],['Удар локтем',2]]},
 {id:4,city:'Самарканд',name:'Зирвакус',clan:'Зирвакусы',hp:17,prize:6,
  quote:'«Сначала докажи, что умеешь держать шумовку». Страж Регистана чертит на песке круг и ступает внутрь.',
  moves:[['Взмах половником',2],['Кипящий зирвак',6],['Пробует на соль',0],['Второй взмах',3]]},
 {id:6,city:'Бухара',name:'Мастер Вертел',clan:'Любители курочки гриль',hp:23,prize:8,
  quote:'Мастер крутит вертел так быстро, что угли вспыхивают снова. «Скажешь, когда подрумянишься!»',
  moves:[['Огненная мельница',7],['Подсечка',2],['Двойной оборот',6],['Меняет хват',0]]}
];
const belts=()=>bosses.filter(b=>state.wins?.[b.id]).length;
const partner=()=>state.samira&&!state.left;
const bar=(name,hp,max,color)=>'<span class="duel">'+name+' <strong>'+hp+' / '+max+'</strong><span><i style="width:'+100*hp/max+'%;background:'+color+'"></i></span></span>';
function installArena(){
 for(const b of bosses){
  const prefix='scene_'+b.id+'_',hub=prefix+'start',id=prefix+'arena',img='images/'+portrait+'.webp';
  const begin=()=>{
   const max=stats().health*2+(state.hasShield?2:0);
   state.fight={max,hp:max,enemy:b.hp,turn:0,heat:0,log:'',used:false};
   renderScene(id)
  };
  scenes[hub].choices.splice(1,0,{text:'Арена · '+b.name,condition:()=>!state.wins?.[b.id],effect:begin});
  const move=f=>b.moves[f.turn%b.moves.length];
  const leave={text:'Вернуться в город',effect:()=>{delete state.fight;renderScene(hub)}};
  const team=()=>partner()&&!state.fight.used;
  const combo=()=>state.trust>=2?5:3;
  function play(action){
   const f=state.fight;
   if(current!==id||!f||!f.hp||!f.enemy)return;
   const [attack,power]=move(f);
   let hit=0,damage=power;
   switch(action){
    case 'spoon':hit=3;break;
    case 'lid':damage=0;f.heat=Math.min(2,f.heat+1);break;
    case 'pan':if(!f.heat)return;hit=3+4*f.heat;f.heat=0;break;
    case 'steam':if(!team())return;f.used=true;hit=combo();damage=0;break;
    case 'snack':if(!team())return;f.used=true;f.hp=Math.min(f.max,f.hp+5);damage=0;break;
    default:return
   }
   f.enemy=Math.max(0,f.enemy-hit);
   if(!f.enemy)damage=0;
   f.hp=Math.max(0,f.hp-damage);
   f.log=(action==='snack'?'Самсушка делится горячей самсой.':action==='lid'?'Крышка выдержала. Жар +1.':action==='steam'?'Самсушка выпускает облако пара! Урон '+hit+'.':'Твой удар наносит '+hit+' урона.')+
    (f.enemy?' '+attack+' · '+(damage?'−'+damage:power?'блок':'передышка'):'');
   f.turn++;
   if(!f.enemy&&!state.wins?.[b.id]){
    state.wins={...state.wins,[b.id]:true};state.caps=purse()+b.prize
   }
   renderScene(id)
  }
  const action=(text,key,ok=()=>true)=>({text,condition:()=>state.fight.hp>0&&state.fight.enemy>0&&ok(),effect:()=>play(key)});
  scenes[id]={img,name:()=>!state.fight.enemy?'Пояс твой!':!state.fight.hp?'Нокдаун':b.name,text:()=>{
   const f=state.fight,[attack,power]=move(f);
   if(!f.enemy)return b.name+' отдаёт тебе пояс и '+b.prize+' крышек. В кошельке теперь '+purse()+'.<br><br>'+ (belts()===3?'Три пояса! Толпа скандирует «Плов-ген!» Кто-то уже ставит на огонь праздничный казан.':'Пояса Пустоши · '+belts()+' из 3');
   if(!f.hp)return f.log+'<br><br>Судья бьёт ложкой по казану. Реванш бесплатный. В дорогу ты выйдешь с прежним здоровьем.';
   return '<b>'+b.clan+' · Раунд '+(f.turn+1)+'</b><br>'+(f.log||b.quote)+
    bar('Пловген',f.hp,f.max,'#71d2b5')+bar(b.name,f.enemy,b.hp,'#ed935f')+
    '<b>'+attack+' · '+(power?power+' урона':'без удара')+'</b><br>Жар '+f.heat+' / 2 · Приз '+b.prize+' кр.'+(team()?'<br>Самсушка поможет один раз за бой.':'')
  },choices:[
   action('Шумовка · 3 урона','spoon'),
   action('Крышка · блок и +1 жар','lid',()=>state.fight.heat<2),
   action(()=> 'Сковорода · '+(3+4*state.fight.heat)+' урона, потратить весь жар','pan',()=>state.fight.heat>0),
   action(()=> 'Пар Самсушки · блок и '+combo()+' урона','steam',team),
   action('Самса · блок и до +5 здоровья','snack',()=>team()&&state.fight.hp<state.fight.max),
   {text:'Реванш',condition:()=>!state.fight.hp,effect:begin},leave
  ]}
 }
}
