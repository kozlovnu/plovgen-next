// Картины назначаются после установки дополнительных сцен. Ключи сохранений прежние.
function installArt(){
 const groups={
  war:'0_1 0_2',vault:'1_start 1_exit',book:'0_3 7_choice_recipe',radio:'1_radio',
  spice:'1_basement 2_stall_give_barberry 4_test_1 4_result 6_ingredient',
  trap:'2_bunker',chorsu:'2_start 2_dome 2_exit 2_dispute_done 1_exit_ready',
  merchant:'2_stall 5_mask',tea:'3_start 3_exit 3_help',zirych:'3_',
  baron:'2_arena',zirvakus:'4_arena 4_test_3 4_test_1_fail',spit:'6_arena',
  registan:'4_start 4_dispute_done',quarrel:'2_dispute 4_dispute 6_dispute 7_intervention 7_result_tension',
  jizzakh:'jizzakh samsa lagman',urgut:'5_start 5_exit',mirror:'5_mirror 6_ingredient_memory',
  grandma:'5_oldwoman 6_ingredient_garlic',letter:'6_letter 6_radio',
  truck:'termez tm_truck tm_cable tm_bill tm_offer tm_deal',farida:'crossing departure tm_',
  bukhara:'6_',pan:'6_result 6_tool 6_step1',khiva:'7_start 7_result_legend',
  dish:'7_result_classic 7_saffron kabuli',feast:'7_end 7_result_unity 7_council',
  spirit:'7_final',cook:'0_4 4_test_2 7_result_fusion'
 };
 const rules=Object.entries(groups).flatMap(([art,keys])=>keys.split(' ').map(key=>[key,art])).sort((a,b)=>b[0].length-a[0].length);
 for(const [id,scene] of Object.entries(scenes)){
  const key=id.replace(/^scene_/,'');
  if(['2_samira','2_sidecar','3_signal','3_answer','5_airtime','5_reply','5_stranger','7_after','tm_bluff'].includes(key)){scene.img=samiraPortrait;continue}
  if(key==='7_pair'){
   Object.defineProperty(scene,'img',{configurable:true,get:()=>['airtime','road','tea','rule','plovsa'].includes(state.pair)?'images/e/journey.webp':'images/e/khiva.webp'});
   continue
  }
  const match=rules.find(([prefix])=>key.startsWith(prefix));
  if(match)scene.img='images/e/'+match[1]+'.webp'
 }
}
// Длинные слова и системные шрифты при медленной загрузке.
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
