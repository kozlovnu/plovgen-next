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
  if(!currentKey||!motionOn()||document.hidden||!window.requestAnimationFrame)return;
  const host=$('#scene-image'),mode=atmosphereFor(currentKey)[0];
  canvas=document.createElement('canvas');
  canvas.className='air';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  host.append(canvas);
  const sand=mode==='sand',heat=mode==='fire',mist=mode==='mist';
  const smoke=mode==='smoke',steam=mode==='steam';
  const count=sand?95:heat?29:19;
  const grains=Array.from({length:count},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  const plumes=grains.slice(0,12);
  let last=-100;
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
  if(changed&&motionOn()&&before?.complete&&before.naturalWidth&&before.animate){
   before.classList.add('previous');before.alt='';host.append(before);
   const reveal=()=>{
    if(ticket!==sceneToken)return;
    const fade=before.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'});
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
