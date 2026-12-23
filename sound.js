// 音は端末内のファイルだけを再生する。初回は両方とも無音。
const audioPrefs={music:false,effects:false,musicLevel:28,effectsLevel:55,
 ...JSON.parse(localStorage.getItem('michi-sound')||'{}')}
let audioCtx,track,fx,musicBus,fxBus,loadingTrack=false
const clips=new Map()
function soundError(){
 document.querySelector('#soundStatus').textContent='音を再生できなかったよ。接続と端末の音量を確認してね。'
}
function clip(name){
 if(!clips.has(name)){
  clips.set(name,fetch('./'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error()
   return r.arrayBuffer()
  }).then(data=>audioCtx.decodeAudioData(data)).catch(e=>{clips.delete(name);throw e}))
 }
 return clips.get(name)
}
function setLevels(){
 if(!audioCtx)return
 musicBus.gain.setTargetAtTime(audioPrefs.musicLevel/100,audioCtx.currentTime,.025)
 fxBus.gain.setTargetAtTime(audioPrefs.effectsLevel/100,audioCtx.currentTime,.015)
}
async function startSound(){
 if(document.hidden||(!audioPrefs.music&&!audioPrefs.effects))return
 try{
  if(!audioCtx){
   audioCtx=new AudioContext()
   musicBus=audioCtx.createGain();musicBus.connect(audioCtx.destination)
   fxBus=audioCtx.createGain();fxBus.connect(audioCtx.destination)
   setLevels()
  }
  if(audioCtx.state!=='running')await audioCtx.resume()
  if(!audioPrefs.music||track||loadingTrack)return
  loadingTrack=true
  try{
   const buffer=await clip('drive')
   if(!audioPrefs.music)return
   track=audioCtx.createBufferSource()
   track.buffer=buffer
   track.loop=true
   track.connect(musicBus)
   track.start()
  }finally{loadingTrack=false}
 }catch{soundError()}
}
async function cue(ok){
 if(!audioPrefs.effects||document.hidden)return
 try{
  startSound()
  const buffer=await clip(ok?'yes':'no')
  if(document.hidden||!audioPrefs.effects)return
  if(fx)fx.stop()
  fx=audioCtx.createBufferSource()
  fx.buffer=buffer;fx.connect(fxBus);fx.start()
 }catch{soundError()}
}
document.addEventListener('click',startSound,true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)audioCtx?.suspend().catch(soundError)
 else if(audioCtx)startSound()
})
function openSound(){
 const panel=document.querySelector('#soundPanel')
 for(const key of ['music','effects']){
  const enabled=panel.querySelector('#'+key),range=panel.querySelector('#'+key+'Level')
  const output=range.nextElementSibling
  enabled.checked=audioPrefs[key]
  range.value=audioPrefs[key+'Level']
  function reflect(){
   range.disabled=!enabled.checked
   output.textContent=range.value+'%'
   if(key==='effects')panel.querySelectorAll('.preview button').forEach(btn=>btn.disabled=!enabled.checked)
  }
  reflect()
  enabled.onchange=range.oninput=()=>{
   audioPrefs[key]=enabled.checked
   audioPrefs[key+'Level']=Number(range.value)
   localStorage.setItem('michi-sound',JSON.stringify(audioPrefs))
   reflect()
   if(!audioPrefs.music&&track){track.stop();track=null}
   if(!audioPrefs.effects&&fx){fx.stop();fx=null}
   setLevels()
   startSound()
  }
 }
 document.querySelector('#soundStatus').textContent=''
 panel.showModal()
}
