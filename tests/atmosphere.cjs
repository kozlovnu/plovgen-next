const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let visibility,raf,muted=false,canvases=0,image,starts=[],stops=0,controls=[],requests=[];
const prefs=new Map();
const host={
 clientWidth:375,clientHeight:280,
 querySelector(){return image},
 set innerHTML(src){image={src,style:{},complete:true,naturalWidth:301,remove(){},classList:{add(){}},animate(){return {}}}},
 append(node){if(node.className==='air')canvases++}
};
const noop=()=>{};
const draws=[];
const ctx={drawImage:(...args)=>draws.push(args),save:noop,restore:noop,scale:noop,translate:noop,rotate:noop,beginPath:noop,moveTo:noop,lineTo:noop,ellipse:noop,fill:noop,createLinearGradient(){return {addColorStop:noop}},createRadialGradient(){return {addColorStop:noop}},clearRect:noop,fillRect:noop};
const document={
 addEventListener(name,fn){if(name==='visibilitychange')visibility=fn},
 createElement(){return {setAttribute:noop,getContext:()=>ctx,remove(){canvases--}}}
};
class AudioContext{
 state='running';currentTime=1;
 resume(){this.state='running';muted=false}
 suspend(){this.state='suspended';muted=true;return Promise.resolve()}
 createBufferSource(){return {connect:noop,disconnect:noop,start(){starts.push(this.buffer)},stop(){stops++}}}
 createGain(){return {connect:noop,disconnect:noop,gain:{cancelScheduledValues:noop,setValueAtTime:noop,linearRampToValueAtTime:noop}}}
 decodeAudioData(data){return data}
}
const env={window:{Image:class{naturalWidth=1254;complete=true},AudioContext,matchMedia:()=>({matches:true}),requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame:()=>raf=null},document,
 read:k=>prefs.get(k),write:(k,v)=>prefs.set(k,v),$:()=>host,scenePicture:x=>x,panel:{},settings:noop,
 button:(_,name,onclick)=>{const b={name,onclick};controls.push(b);return b},
 fetch:async path=>{requests.push(path);return {ok:true,arrayBuffer:()=>path}}
};
const {atmosphere:a,atmosphereFor:profile,knockPose}=vm.runInNewContext(fs.readFileSync('js/atmosphere.js','utf8')+';({atmosphere,atmosphereFor,knockPose})',env);
const show=key=>a.show(host,key,key,key),tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const pilot=keys=>keys.filter(k=>k.startsWith('0_')||['2_samira','2_knock','2_stamp','2_sidecar','2_broadcast','2_start'].includes(k));
 const keys=fs.readdirSync('images/e/v23').map(f=>f.replace('.webp',''));
 keys.push('tea','feast','book');
 show('1_start');assert.equal(canvases,0);assert.equal(requests.length,0);
 a.options();await controls[0].onclick();assert.equal(canvases,1);
 for(const key of keys){
  show(key);raf(75);raf(150);assert.equal(canvases,1);
  assert(fs.statSync('audio/'+profile(key)[1]+'.mp3').size>100000)
 }
 assert.equal(requests.length,0);
 show('1_start');
 assert.equal(pilot(keys).length,16);
 assert(draws.some(d=>d[0].src==="images/e/v27/knock.webp"));
 for(const key of pilot(keys)){
  show(key);raf(0);
  const from=image.style.transform;
  raf(1600);assert.notEqual(image.style.transform,from,key);
  const mid=image.style.transform;
  show(key);assert.equal(image.style.transform,mid);
  host.clientWidth=320;host.clientHeight=294;raf(2200);
  host.clientWidth=603;host.clientHeight=772;raf(3000);
  assert.match(image.style.transform,/^scale\(1(\.\d+)?\)$/);
 }
 await controls[0].onclick();assert.equal(image.style.transform,'');assert.equal(canvases,0);
 await controls[0].onclick();show('1_start');raf(0);assert.equal(image.style.transform,'');
 console.log('OK: 16 camera tracks, resize, same-scene redraw and motion switch');
 await controls[1].onclick();assert.deepEqual(starts,['audio/wind.mp3']);
 show('2_stall');show('3_start');show('termez');await tick();
 assert.deepEqual(starts,['audio/wind.mp3','audio/river.mp3']);assert.equal(stops,1);
 document.hidden=true;visibility();assert(muted);assert.equal(canvases,0);
 document.hidden=false;visibility();await tick();assert(!muted);assert.equal(canvases,1);
 await controls[1].onclick();assert.equal(stops,2);
 await controls[0].onclick();assert.equal(canvases,0);
 show('3_start');assert.equal(canvases,0);
 console.log('OK: effects for '+keys.length+' frames, rapid navigation, sound opt-in, visibility and reduced motion')
})().catch(err=>{console.error(err);process.exitCode=1});
const contacts=[];
let previous;
for(let frame=0;frame<180;frame++){
 const pose=knockPose(frame/25);
 if(pose.hand!==previous&&pose.hand%2)contacts.push(pose.hand);
 previous=pose.hand
}
assert.deepEqual(contacts,[1,1,3,3,3]);
assert.equal(knockPose(7.21).hand,0);
assert(fs.existsSync('images/e/v27/knock.webp'));
