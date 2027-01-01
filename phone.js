const days=state.days||{}
function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function logAnswer(correct){
 const row=days[dateKey()]??=[0,0]
 row[0]++
 if(correct)row[1]++
}
function streak(){
 const d=new Date()
 if(!days[dateKey(d)])d.setDate(d.getDate()-1)
 let n=0
 while(days[dateKey(d)]){n++;d.setDate(d.getDate()-1)}
 return n
}
let offline='オンライン利用中 ・ オフライン保存にはHTTPSが必要'
function statusLabel(message){
 offline=message
 const node=document.querySelector('#offline')
 if(node)node.textContent=message
}
const swEnabled=isSecureContext && location.protocol!=='file:' && 'serviceWorker' in navigator
if(swEnabled){
 statusLabel('オフライン用に保存中…')
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async reg=>{
  reg.addEventListener('updatefound',()=>watchUpdate(reg))
  watchUpdate(reg)
  if(reg.waiting)applyWorker(reg.waiting)
  reg.installing?.addEventListener('statechange',e=>{
   if(e.target.state==='redundant')statusLabel('オフライン保存を確認できなかったよ')
  })
  await navigator.serviceWorker.ready
  statusLabel('オフライン学習の準備完了')
 }).catch(()=>statusLabel('オフライン保存に失敗。接続を確認してね'))
}
function records(){
 tab(4,true)
 clearInterval(timer)
 document.querySelector('#badge').textContent='学習記録'
 app.innerHTML=analysisView()+`<article style="margin-top:16px"><strong>今日の学習</strong>
 <h2>${days[dateKey()]?.[0]||0}問に回答　${streak()}日連続</h2>
 <small>日別の記録はこの機能の追加後から集計</small>
 ${Object.keys(days).sort().reverse().map(d=>`<section class="day"><b>${d}</b><small>${days[d][0]}問中 ${days[d][1]}問正解</small></section>`).join('')}</article>
 <article><h2>記録の引き継ぎ</h2>
 <p>記録はこのブラウザに保存されるよ。別の端末やホーム画面版へ移るときは、ファイルに保存して移行先で読み込もう。</p>
 ${printKeys.length?'<small>プリントの問題ファイルは別に保管し、移行先で記録の復元前に読み込んでください。</small>':''}
 <button onclick="backup()">バックアップを保存</button>
 <button class="row" onclick="document.querySelector('#restore').click()">ファイルから復元</button>
 <input hidden id="restore" type="file" accept=".json,application/json" onchange="restore(this)">
 <small id="offline">${offline}</small></article><button onclick="home()">ホームへ</button>`
 scrollTo(0,0)
}
function backup(){
 const data={version:1,study:{pending:[...pending],stars:[...stars],stats,days,attempts,schedule,goal,missedScenes:[...missedScenes]},reading,completedTopics:[...studyDone],known:[...learned],theme:picker.value}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='michitore-'+dateKey()+'.json'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function restore(input){
 const file=input.files[0]
 if(!file)return
 input.value=''
 try{
  if(file.size>2000000)throw Error()
  const {version,study,known,theme,completedTopics,reading}=JSON.parse(await file.text())
  if(reading!==undefined&&!validReading(reading))throw Error()
  if(completedTopics!==undefined&&(!Array.isArray(completedTopics)||!completedTopics.every(n=>Number.isInteger(n)&&n>=0&&n<studyTopics.length)))throw Error()
  const valid=k=>all.includes(k)||printKeys.includes(k)||extraKeys.includes(k)
  if(study.goal!==undefined&&!choicesPerDay.includes(study.goal))throw Error()
  if(study.schedule!==undefined&&(!study.schedule||typeof study.schedule!=='object'||Array.isArray(study.schedule)||!Object.entries(study.schedule).every(([k,v])=>valid(Number(k))&&String(Number(k))===k&&Number.isSafeInteger(v.run)&&v.run>=0&&/^\d{4}-\d{2}-\d{2}$/.test(v.due))))throw Error()
  const rows=(o,key)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>
   key(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>=0)&&v[1]<=v[0])
  if(!Array.isArray(study.missedScenes??[])||!(study.missedScenes??[]).every(n=>Number.isInteger(n)&&n>=0&&n<hazards.length)||!Array.isArray(study.attempts??[])||!(study.attempts??[]).every(([d,f,n])=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&typeof f==='boolean'&&Number.isInteger(n)&&n>=0&&n<=(f?100:50))||
   version!==1||!['auto','light','dark'].includes(theme)||
   !known.every(k=>Number.isInteger(k)&&k>=0&&k<lessons.length)||
   !study.stars.every(valid)||!study.pending.every(([k,v])=>valid(k)&&[0,1].includes(v.streak)&&['不正解','わからない','未回答','理解が不安'].includes(v.reason))||
   !rows(study.stats,k=>valid(Number(k))&&String(Number(k))===k)||
   !rows(study.days,k=>/^\d{4}-\d{2}-\d{2}$/.test(k)))throw Error()
  if(!confirm('この端末の学習記録と設定をファイルの内容で置き換える？'))return
  if(reading)localStorage.setItem(readingKey,JSON.stringify(reading))
  if(completedTopics)localStorage.setItem('michi-study',JSON.stringify(completedTopics))
  localStorage.setItem('michi1',JSON.stringify(study))
  localStorage.setItem('michi-known',JSON.stringify(known))
  localStorage.setItem('michi-theme',theme)
  localStorage.removeItem(draftKey)
  localStorage.removeItem(coreKey)
  localStorage.removeItem(trapKey)
  localStorage.removeItem(extraKey)
  location.reload()
 }catch{alert('復元できなかったよ。みちトレのバックアップファイルと空き容量を確認してね。')}
}

// ホーム以外では文書を再読み込みせず、回答や質問の下書きを保持する。
const buildId=document.querySelector('meta[name="michi-build"]').content
const [appVersion,releaseDate]=document.querySelector('meta[name="michi-release"]').content.split(' ')
let updateText=location.protocol==='file:'?'ローカルファイル':'確認中…',checking=false,changed=false,reloading=false
function updateLabel(text){
 updateText=text
 document.querySelectorAll('#updateNote,#releaseStatus').forEach(node=>node.textContent=text)
}
function refreshHome(){
 if(!changed||reloading||document.hidden||!document.querySelector('#checkUpdate'))return
 reloading=true
 location.reload()
}
function applyWorker(worker){
 if(!navigator.serviceWorker.controller||!worker)return
 if(!document.querySelector('#checkUpdate')||document.hidden)return
 updateLabel('更新を反映中…')
 worker.postMessage('apply-update')
}
function watchUpdate(reg){
 const worker=reg.installing
 if(!worker)return
 worker.addEventListener('statechange',()=>{
  if(worker.state==='installed' && navigator.serviceWorker.controller)applyWorker(worker)
  if(worker.state==='redundant')updateLabel('更新できなかったよ。もう一度確認してね。')
 })
}
async function checkUpdate(manual=false){
 refreshHome()
 if(checking||reloading||location.protocol==='file:')return
 checking=true
 updateLabel('更新を確認中…')
 const abort=new AbortController()
 const timeout=setTimeout(()=>abort.abort(),8000)
 try{
  const reg=swEnabled?await navigator.serviceWorker.getRegistration():null
  if(reg?.waiting){applyWorker(reg.waiting);return}
  const response=await fetch('./sw.js',{cache:'no-store',signal:abort.signal})
  if(!response.ok)throw Error()
  const remote=(await response.text()).match(/michi-shell-([a-zA-Z0-9]+)/)?.[1]
  if(!remote)throw Error()
  if(remote===buildId){
   updateLabel('配信先の最新版')
   return
  }
  if(!navigator.serviceWorker?.controller){
   changed=true
   refreshHome()
  }else if(reg){
   updateLabel('新しい教材とアプリを取得中…')
   await reg.update()
   if(reg.waiting)applyWorker(reg.waiting)
   else if(!reg.installing&&!changed)updateLabel('更新を準備中。少し待って再確認してね。')
  }
 }catch{
  updateLabel('更新を確認できなかったよ。接続を確認してね。')
 }finally{
  clearTimeout(timeout)
  checking=false
 }
}
if(swEnabled){
 let controlled=!!navigator.serviceWorker.controller
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(controlled){changed=true;refreshHome()}
  controlled=true
 })
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()})
window.addEventListener('offline',()=>updateLabel('オフライン・確認不可'))
window.addEventListener('online',()=>checkUpdate())
window.addEventListener('pageshow',event=>{if(event.persisted)checkUpdate()})
