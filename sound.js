// 初回は無音。再生の許可は音源の取得を待たず、ユーザー操作の中で求める。
const audioPrefs={music:false,effects:false,musicLevel:28,effectsLevel:55,
 ...JSON.parse(localStorage.getItem('michi-sound')||'{}')}
let audioCtx,track,fx,musicBus,fxBus,loadingTrack=false,playGeneration=0,watchdog
const clips=new Map()
const soundStatus=message=>{document.querySelector('#soundStatus').textContent=message}
function session(type){
 try{
  if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type
 }catch{} // Audio Session に未対応のブラウザでは通常の再生を使う。
}
function clip(name,ctx){
 if(!clips.has(name)){
  const task=fetch('./'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error('音源を取得できなかったよ。接続を確認してね。')
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data))
  clips.set(name,task)
  task.catch(()=>{if(clips.get(name)===task)clips.delete(name)})
 }
 return clips.get(name)
}
function setLevels(){
 if(!audioCtx)return
 musicBus.gain.setTargetAtTime(audioPrefs.musicLevel/100,audioCtx.currentTime,.025)
 fxBus.gain.setTargetAtTime(audioPrefs.effectsLevel/100,audioCtx.currentTime,.015)
}
function stopAudio(){
 clearTimeout(watchdog)
 playGeneration++
 loadingTrack=false
 track?.stop();track=null
 fx?.stop();fx=null
 const old=audioCtx
 audioCtx=null
 if(old&&old.state!=='closed')old.close().catch(()=>{})
 session('auto')
}
function startSound(){
 if(document.hidden||(!audioPrefs.music&&!audioPrefs.effects))return
 try{
  // 効果音のみなら他のアプリの音楽と混ぜる。
  session(audioPrefs.music?'playback':'ambient')
  if(!audioCtx||audioCtx.state==='closed'){
   audioCtx=new (window.AudioContext||window.webkitAudioContext)()
   musicBus=audioCtx.createGain();musicBus.connect(audioCtx.destination)
   fxBus=audioCtx.createGain();fxBus.connect(audioCtx.destination)
   musicBus.gain.value=audioPrefs.musicLevel/100
   fxBus.gain.value=audioPrefs.effectsLevel/100
  }
  const ctx=audioCtx
  if(ctx.state!=='running'){
   ctx.resume().catch(()=>{if(ctx===audioCtx)soundStatus('再生が保留されたよ。下のボタンで再開してね。')})
   clearTimeout(watchdog)
   watchdog=setTimeout(()=>{
    if(ctx===audioCtx&&!document.hidden&&ctx.state!=='running')soundStatus('音声が停止中だよ。「音を再開」で再試行してね。')
   },1200)
  }
  if(audioPrefs.music&&!track&&!loadingTrack)playMusic(ctx,playGeneration)
 }catch{soundStatus('音声を開始できなかったよ。音を再開してね。')}
}
async function playMusic(ctx,generation){
 loadingTrack=true
 try{
  const buffer=await clip('drive',ctx)
  if(ctx!==audioCtx||generation!==playGeneration||!audioPrefs.music)return
  track=ctx.createBufferSource()
  track.buffer=buffer;track.loop=true;track.connect(musicBus);track.start()
 }catch{
  if(ctx===audioCtx){track=null;soundStatus('BGMを読み込めなかったよ。接続を確認してね。')}
 }finally{if(generation===playGeneration)loadingTrack=false}
}
async function cue(ok){
 if(!audioPrefs.effects||document.hidden)return
 startSound()
 const ctx=audioCtx
 if(!ctx)return
 try{
  const buffer=await clip(ok?'yes':'no',ctx)
  if(ctx!==audioCtx||document.hidden||!audioPrefs.effects)return
  fx?.stop()
  fx=ctx.createBufferSource()
  fx.buffer=buffer;fx.connect(fxBus);fx.start()
 }catch{if(ctx===audioCtx)soundStatus('効果音を読み込めなかったよ。接続を確認してね。')}
}
function restartAudio(){
 stopAudio()
 clips.clear()
 soundStatus('')
 startSound()
 if(audioPrefs.effects)cue(true)
}
document.addEventListener('click',event=>{
 if(audioPrefs.music&&!event.target.closest('#soundPanel'))startSound()
},true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  audioCtx?.suspend().catch(()=>{})
  session('auto')
 }else if(audioCtx&&audioPrefs.music)startSound()
})
window.addEventListener('pagehide',stopAudio)
function openSound(){
 document.getElementById('dailyGoal').value=goal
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
   document.querySelector('#restartAudio').disabled=!audioPrefs.music&&!audioPrefs.effects
  }
  reflect()
  enabled.onclick=range.oninput=()=>{
   audioPrefs[key]=enabled.checked
   audioPrefs[key+'Level']=Number(range.value)
   localStorage.setItem('michi-sound',JSON.stringify(audioPrefs))
   reflect()
   soundStatus('')
   if(!audioPrefs.music&&!audioPrefs.effects){stopAudio();return}
   if(!audioPrefs.music&&key==='music'){stopAudio();return}
   if(!audioPrefs.effects&&fx){fx.stop();fx=null}
   if(audioPrefs.music)startSound()
   setLevels()
  }
 }
 panel.querySelector('#effects').onchange=()=>{if(audioPrefs.effects)cue(true)}
 panel.showModal()
}
