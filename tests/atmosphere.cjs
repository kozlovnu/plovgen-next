const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let visibility,raf,muted=false,canvases=0,image,starts=[],stops=0,controls=[],requests=[];
const prefs=new Map();
const host={
 clientWidth:375,clientHeight:280,
 querySelector(){return image},
 set innerHTML(src){image={src,complete:true,naturalWidth:301,remove(){},classList:{add(){}},animate(){return {}}}},
 append(node){if(node.className==='air')canvases++}
};
const noop=()=>{};
const ctx={createRadialGradient(){return {addColorStop:noop}},clearRect:noop,fillRect:noop};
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
const env={window:{AudioContext,matchMedia:()=>({matches:true}),requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame:()=>raf=null},document,
 read:k=>prefs.get(k),write:(k,v)=>prefs.set(k,v),$:()=>host,scenePicture:x=>x,panel:{},settings:noop,
 button:(_,name,onclick)=>{const b={name,onclick};controls.push(b);return b},
 fetch:async path=>{requests.push(path);return {ok:true,arrayBuffer:()=>path}}
};
const {atmosphere:a,atmosphereFor:profile}=vm.runInNewContext(fs.readFileSync('js/atmosphere.js','utf8')+';({atmosphere,atmosphereFor})',env);
const show=key=>a.show(host,key,key,key),tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const keys=fs.readdirSync('images/e/v23').map(f=>f.replace('.webp',''));
 keys.push('tea','feast','book');
 show('1_start');assert.equal(canvases,0);assert.equal(requests.length,0);
 a.options();await controls[0].onclick();assert.equal(canvases,1);
 for(const key of keys){
  show(key);raf(75);raf(150);assert.equal(canvases,1);
  assert(fs.statSync('audio/'+profile(key)[1]+'.mp3').size>100000)
 }
 assert.equal(requests.length,0);
 show('1_start');await controls[1].onclick();assert.deepEqual(starts,['audio/wind.mp3']);
 show('2_stall');show('3_start');show('termez');await tick();
 assert.deepEqual(starts,['audio/wind.mp3','audio/river.mp3']);assert.equal(stops,1);
 document.hidden=true;visibility();assert(muted);assert.equal(canvases,0);
 document.hidden=false;visibility();await tick();assert(!muted);assert.equal(canvases,1);
 await controls[1].onclick();assert.equal(stops,2);
 await controls[0].onclick();assert.equal(canvases,0);
 show('3_start');assert.equal(canvases,0);
 console.log('OK: effects for '+keys.length+' frames, rapid navigation, sound opt-in, visibility and reduced motion')
})().catch(err=>{console.error(err);process.exitCode=1});
