// Точка интереса в квадратном исходнике, ход камеры и источник света/дыма.
// Покадровый жест. Сначала Самира, после паузы отвечает Пловген.
function knockPose(seconds){
 const t=seconds%7.2;
 if(t<2.8)return {
  hand:(t>=.66&&t<.87)||t>=1.15?1:0,
  face:t<1.26?0:1
 };
 return {
  hand:(t>=3.51&&t<3.72)||(t>=3.98&&t<4.19)||t>=4.45?3:2,
  face:t<4.36?2:3
 }
}
function drawKnock(ctx,sheet,seconds){
 const {hand,face}=knockPose(seconds),size=sheet.naturalWidth/2;
 function frame(index,fraction){
  ctx.drawImage(sheet,index%2*size+1,Math.floor(index/2)*size+1,
   size-2,(size-2)*fraction,0,0,1,fraction)
 }
 frame(hand,1);
 // Верх кадра меняется независимо от рук. Улыбка остаётся после последнего удара.
 if(hand!==face)frame(face,.428)
}
const shots={
 '0_1':[.42,.34,.075,'siren'],
 '0_mayo':[.42,.39,.052,'pan'],
 '0_war':[.70,.29,-.081,'ruins'],
 '0_2':[.50,.50,-.05,'wall'],
 '0_rice':[.53,.39,.045,'mill'],
 '0_potato':[.61,.37,.045,'factory'],
 '0_sauce':[.56,.43,.042,'sauce'],
 '0_3':[.52,.42,.075,'archive'],
 '0_map':[.69,.40,-.095,'paper'],
 '0_4':[.48,.15,.035,'cup'],
 '2_samira':[.66,.19,-.036,'street'],
 '2_knock':[.48,.32,.045,'knock'],
 '2_sidecar':[.46,.34,-.045,'lamp'],
 '2_stamp':[.52,.49,.089,'seal'],
 '2_broadcast':[.58,.57,.079,'radio'],
 '2_start':[.40,.38,-.085,'gust']
};
// Три огонька на карте и приёмнике передают одну последовательность.
function cinema(ctx,shot,t,veil){
 const kind=shot[3],tau=Math.PI*2,sin=Math.sin;
 const beat=(time,period,width)=>Math.exp(-((sin(time*Math.PI/period)/width)**2));
 const flicker=.84+.09*sin(11*t)+.07*sin(17.3*t);
 function glow(x,y,r,power){
  ctx.globalCompositeOperation='lighter';
  veil(x,y,r,'#ff912a',power*.68);
  veil(x,y,r*.32,'#fff5b3',power);
  ctx.globalCompositeOperation='source-over'
 }
 // Каждый следующий клуб пара возникает чуть выше и подхватывается ветром.
 function plume(x,y,dx,dy,dark=false){
  for(let i=0;i<14;i++){
   const u=(i/14+t*(dark ? .135:.26))%1;
   const shift=u*.053*sin(6*u-2.1*t)+.012*sin(14*u-3*t);
   veil(x+dx*u+shift,y-dy*u,.02+u*(dark ? .097:.074),dark?'#302e37':'#ffedd7',sin(u*Math.PI)*(dark ? .23:.15))
  }
 }
 function beam(x,y){
  ctx.save();ctx.translate(x,y);ctx.rotate(.55+.024*sin(t*.7));
  const g=ctx.createLinearGradient(0,0,0,.8);
  g.addColorStop(0,'#ffda88');g.addColorStop(1,'transparent');ctx.fillStyle=g;
  for(const a of [-.21,-.12,.02,.065,.24]){
   ctx.globalAlpha=.13+.06*sin(t*1.6+20*a);
   ctx.beginPath();ctx.moveTo(a*.24,0);ctx.lineTo(a,.8);ctx.lineTo(a+.08,.8);ctx.lineTo(a*.24+.026,0);ctx.fill()
  }
  ctx.restore()
 }
 switch(kind){
  case 'siren':plume(.29,.74,.24,.46,true);glow(.235,.455,.14,beat(t,2.1,.42));break;
  case 'pan':plume(.72,.79,.048,.4);glow(.105,.075,.12,.65*flicker);glow(.435,.94,.44,.47*flicker);break;
  case 'ruins':plume(.83,.27,-.11,.36,true);plume(.60,.17,-.135,.3,true);break;
  case 'wall':glow(.18,.76,.63,.24*flicker);break;
  case 'mill':plume(.81,.22,.11,.29,true);break;
  case 'factory':plume(.58,.215,.21,.33,true);break;
  case 'sauce':plume(.56,.47,-.07,.26);break;
  case 'archive':beam(.79,-.08);break;
  case 'paper':beam(.88,.16);break;
  case 'cup':plume(.39,.465,.034,.26);glow(.405,.49,.12,.33*flicker);break;
  case 'street':glow(.48,.255,.145,.49*flicker);break;
  case 'knock':plume(.515,.89,.075,.35);beam(.89,-.04);break;
  case 'lamp':glow(.169,.877,.27,.39+.47*(1-Math.exp(-4*t))*flicker);break;
  case 'seal':case 'radio':{
   const points=kind==='seal'?[[.463,.464],[.532,.355],[.603,.46]]:[[.485,.594],[.58,.594],[.68,.594]];
   points.forEach(([x,y],i)=>glow(x,y,.115,.09+.91*beat(t-.48-.36*i,3.8,.18)));break
  }
  case 'gust':plume(.88,.283,-.15,.42,true);break
 }
 // Перспективная проекция. Частицы вблизи проходят кадр быстрее дальних.
 const fire=kind==='pan',paper=kind==='paper',gust=kind==='gust',wind=paper||gust||kind==='ruins';
 const drift=t*.17-.038*sin(t*2);
 for(let i=1;i<=(fire?47:wind?54:24);i++){
  const depth=1/(.64+(i*.75488%1)*2.5);
  const a=i*.61803%1,b=i*.41421%1;
  const u=(a+(fire?t*.76:wind?drift:t*.048)*depth)%1;
  let x=wind?u*1.4-.2:b+.045*sin(t+6*a),y=wind ? .2+.79*b+.045*sin(t*2+i):1-u;
  if(fire){
   x=.47+(b-.5)*.64+u*(a-.4)*.36;
   y=.93-(.37+.53*a)*u+.5*u*u
  }
  const r=(fire ? .004:wind ? .005:.003)*depth;
  ctx.globalAlpha=sin(Math.PI*u)*(fire ? .98:wind ? .73:.51);
  ctx.fillStyle=fire?'#ffcd66':wind&&a<.45?'#5c3221':'#ffe6ad';
  if(wind&&i%7===0){
   ctx.save();ctx.translate(x,y);ctx.rotate(t*depth*2+i);
   ctx.scale(1,Math.cos(i+t*3));
   if(paper){
    ctx.fillStyle='#edc784';ctx.fillRect(-4*r,-2*r,8*r,4*r);
    ctx.fillStyle='#ae753b';ctx.fillRect(0,-2*r,4*r,4*r)
   }else{
    ctx.beginPath();ctx.ellipse(0,0,3*r,1.3*r,0,0,tau);ctx.fill()
   }
   ctx.restore()
  }else ctx.fillRect(x,y,wind?r*2:r,fire?r*2:r)
 }
}

// Эффекты живут отдельно от сохранений и не влияют на выборы.
function atmosphereFor(key){
 if(/^(1_start|1_exit_ready|0_map|2_exit|3_exit|7_result_legend|pair_(loss|theft|road)|roam_(event[012]|khi|muynak|sam))$/.test(key))return ['sand','wind'];
 if(/^(book|1_|2_bunker|2_broadcast|3_signal|3_wait|5_(airtime|reply)|6_(radio|letter)|7_(director|origin|photo|tape|key|air)|ship_radio|pair_airtime)/.test(key))return ['motes','vault'];
 if(/^(termez|tm_|departure|roam_(ter|event4|event5|finish1_0))/.test(key))return ['haze','river'];
 if(/^(0_mayo|0_4|4_test_2|6_arena|7_(choice_recipe|final|intervention|result_fusion|saffron)|samsa|crossing|jizzakh|.*_arena)/.test(key))return ['fire','fire'];
 if(/^(tea|3_|7_clock|pair_tea|lagman|kabuli|7_result_classic)/.test(key))return ['steam','fire'];
 if(/^(5_|roam_urg)/.test(key))return ['mist','wind'];
 if(/^(feast|0_(rice|potato|sauce)|2_(start|dome|samira|stall|dispute)|7_(hall|result_unity|result_tension|council)|pair_(plovsa|rule)|roam_(tash|jiz|finish|event3))/.test(key))return ['haze','market'];
 if(/^(0_1|0_war|7_start|2_exit_locked|4_start)/.test(key))return ['smoke','wind'];
 return ['motes','wind']
}

const atmosphere=(()=>{
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const motionOn=()=>read('motion')??!media?.matches;
 const soundOn=()=>read('sound')===true;
 let currentKey='',canvas,raf=0,sceneToken=0;
 let audio,playing,request=0,failed=false;
 const buffers=new Map();
 function stopSound(){
  if(!playing)return;
  const {source,gain}=playing,t=audio.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value,t);
  gain.gain.linearRampToValueAtTime(0,t+.65);
  source.stop(t+.7);playing=null
 }
 async function listen(){
  const token=++request;
  if(!soundOn()||document.hidden){stopSound();return}
  const name=currentKey?atmosphereFor(currentKey)[1]:'wind';
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context){failed=true;return}
  try{
   audio??=new Context();
   if(audio.state!=='running')await audio.resume();
   if(token!==request||playing?.name===name)return;
   if(!buffers.has(name)){
    const clip=fetch('audio/'+name+'.mp3').then(r=>{
     if(!r.ok)throw Error('Missing ambience');
     return r.arrayBuffer()
    }).then(data=>audio.decodeAudioData(data));
    buffers.set(name,clip)
   }
   const buffer=await buffers.get(name);
   if(token!==request)return;
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;source.loop=true;
   source.connect(gain);gain.connect(audio.destination);
   source.onended=()=>{source.disconnect();gain.disconnect()};
   stopSound();
   const t=audio.currentTime;
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.42,t+.8);
   source.start();playing={name,source,gain};failed=false
  }catch{
   buffers.delete(name);
   if(token===request){failed=true;stopSound()}
  }
 }
 function paint(){
  if(raf)window.cancelAnimationFrame(raf);
  raf=0;canvas?.remove();canvas=null;
  const host=$('#scene-image'),image=host.querySelector?.('img:not(.previous)');
  const shot=shots[currentKey];
  if(image?.style){
   image.style.transform='';
   image.style.objectPosition=image.style.transformOrigin=shot?shot[0]*100+'% '+shot[1]*100+'%':''
  }
  if(!motionOn()){
   host.querySelector?.('.previous')?.remove();
   $('article').getAnimations?.().forEach(a=>a.cancel())
  }
  if(!currentKey||!motionOn()||document.hidden||!window.requestAnimationFrame)return;
  const sheet=currentKey==="2_knock"&&window.Image?new window.Image():null;
  if(sheet)sheet.src="images/e/v27/knock.webp";
  const mode=atmosphereFor(currentKey)[0];
  canvas=document.createElement('canvas');
  canvas.className='air';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  host.append(canvas);
  const sand=mode==='sand',heat=mode==='fire',mist=mode==='mist';
  const smoke=mode==='smoke',steam=mode==='steam';
  const count=sand?95:heat?29:19;
  const grains=Array.from({length:count},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  const plumes=grains.slice(0,12);
  let last=-100,start;
  const wrap=x=>x-Math.floor(x);
  function veil(x,y,r,colour,alpha){
   ctx.globalAlpha=alpha;
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,colour);g.addColorStop(1,'transparent');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function draw(ms){
   raf=window.requestAnimationFrame(draw);
   if(ms-last<40)return;
   last=ms;
   const t=ms/1000,w=Math.min(840,host.clientWidth),h=Math.round(w*host.clientHeight/(host.clientWidth||1));
   if(!w||!h)return;
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.clearRect(0,0,w,h);
   if(shot){
    if(!image.complete||!image.naturalWidth)return;
    start??=ms;
    const age=(ms-start)/1000,[fx,fy,zoom]=shot;
    // Камера мягко останавливается. Координаты света следуют за object-fit: cover.
    const move=1-Math.exp(-age*.39);
    const scale=1+Math.abs(zoom)*(zoom>0?move:1-move);
    const ih=(image.clientHeight||host.clientHeight)*w/host.clientWidth;
    const side=Math.max(w,ih)*scale;
    image.style.transform='scale('+scale+')';
    ctx.save();
    ctx.translate((w-side)*fx,(ih-side)*fy);
    ctx.scale(side,side);
    if(sheet?.naturalWidth&&sheet.complete)drawKnock(ctx,sheet,age);
    cinema(ctx,shot,age,veil);
    ctx.restore();
    return
   }
   const gust=1+.32*Math.sin(t*1.6);
   if(heat)veil(.52*w,h,w*.66,'#ff8521',.22+.04*Math.sin(t*5)+.025*Math.sin(t*9));
   if(heat||steam||smoke||sand||mist||mode==='haze'){
    for(const [a,b,c,d] of plumes){
     const u=wrap(a+t*(sand ? .17:smoke ? .065:.095)*(.7+b*.5));
     const opacity=Math.sin(Math.PI*u);
     if(heat||steam||smoke){
      const x=(smoke ? .17:.51)+.21*(b-.5)+u*(smoke ? .31:.06)+.045*Math.sin(t*1.4+6*d+u*5);
      const y=(smoke ? .53:steam ? .73:.97)-u*(smoke ? .64:.52);
      veil(w*x,h*y,w*(.05+u*.16),smoke?'#312d31':'#ffecd6',opacity*(smoke ? .21:.077))
     }else{
      const y=.64+.34*b+.04*Math.sin(t+c*6);
      veil(w*(u*1.85-.44),h*y,w*(.23+.22*c),mist?'#a1ceda':'#ffc37b',opacity*(sand ? .14*gust:mist ? .085:.035))
     }
    }
   }
   for(const [a,b,c,d] of grains){
    const u=wrap(a+t*(.04+.07*d)*(sand?3:heat?1.8:1));
    const x=sand?u:heat ? .52+.68*(b-.5)+u*.12+.035*Math.sin(u*9+c*8):b+.035*Math.sin(u*6+c*8);
    const y=sand?b+.08*u+.015*Math.sin(t*2+c*5):1-u*(heat ? .76:1);
    const r=(.45+c*1.05)*Math.max(.7,w/610);
    ctx.globalAlpha=Math.sin(Math.PI*u)*(heat ? .95:sand ? .53:.34)*(.5+.5*c);
    ctx.fillStyle=heat?(d>.5?'#ffb34e':'#ffe6a3'):mist?'#e8ffff':'#ffd89c';
    ctx.fillRect(x*w,y*h,sand?r*4*gust:r,heat?r*1.9:r)
   }
   ctx.globalAlpha=1
  }
  raf=window.requestAnimationFrame(draw)
 }
 function show(host,src,alt,key){
  const before=host.querySelector?.('img:not(.previous)');
  const changed=key!==currentKey;
  if(!changed&&key&&before?.naturalWidth){before.alt=alt;return}
  currentKey=key;
  const ticket=++sceneToken;
  host.innerHTML=scenePicture(src);
  const image=host.querySelector?.('img');
  if(!image)return;
  image.alt=alt;
  $("main").style?.setProperty("--backdrop",key?'url("'+image.src+'")':"none");
  if(shots[key])image.classList.add("shot");
  if(changed&&motionOn()&&before?.complete&&before.naturalWidth&&before.animate){
   before.classList.add('previous');before.alt='';host.append(before);
   const reveal=()=>{
    if(ticket!==sceneToken||!motionOn()){before.remove();return}
    const fade=before.animate([{opacity:1},{opacity:0}],{duration:shots[key]?530:380,easing:'ease-out',fill:'forwards'});
    fade.onfinish=()=>before.remove()
   };
   if(image.complete)reveal();
   else{image.addEventListener('load',reveal,{once:true});image.addEventListener('error',()=>before.remove(),{once:true})}
  }
  if(changed&&motionOn()){
   const article=$('article');
   article.getAnimations?.().forEach(a=>a.cancel());
   article.animate?.([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
  }
  paint();if(audio||key)listen()
 }
 function options(){
  button(panel,'Анимация · '+(motionOn()?'вкл':'выкл'),()=>{
   write('motion',!motionOn());paint();settings()
  });
  const control=button(panel,'Звуки локаций · '+(soundOn()?'вкл':'выкл'),async()=>{
   write('sound',!soundOn());control.textContent='Звуки локаций · '+(soundOn()?'вкл':'выкл');
   await listen();
   if(failed&&soundOn()&&control.isConnected)line('Звук недоступен. Проверь подключение или настройки браузера.')
  })
 }
 document.addEventListener?.('visibilitychange',()=>{
  paint();
  if(!audio)return;
  if(document.hidden){request++;audio.suspend().catch(()=>{})}
  else listen()
 });
 media?.addEventListener?.('change',paint);
 return {show,options}
})();
