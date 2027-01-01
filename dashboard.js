// Existing [attempts,correct] counters remain the source of lifetime accuracy.
const schedule=state.schedule||{}
const choicesPerDay=[5,10,20,30,50]
let goal=state.goal||10
const catalog=()=>all.concat(printKeys,extraKeys)
function shiftDay(offset){
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return dateKey(d)
}
function trackReview(k,ok){
 const previous=schedule[k]?.run??pending.get(k)?.streak??0
 const run=ok?previous+1:0
 schedule[k]={run,due:shiftDay([0,1,3,7,14,30][Math.min(run,5)])}
}
const mastered=k=>!pending.has(k)&&schedule[k]?.run>=2
const rate=(a,b)=>b?Math.round(100*a/b)+'%':'—'
function totals(rows){
 return rows.reduce(([a,b],[n,c])=>[a+n,b+c],[0,0])
}
function windowStats(offset=0,width=7){
 return totals(Array.from({length:width},(_,j)=>days[shiftDay(-offset-j)]||[0,0]))
}
function priorities(){
 const today=dateKey()
 const due=k=>(schedule[k]?.due||today)<=today
 const weight=k=>{
  const [n,c]=stats[k]||[0,0]
  return (pending.has(k)?100:0)+(due(k)?200:0)+Math.min(20,n-c)*2+(n?(n-c)/n:0)
 }
 const ranked=catalog().filter(k=>pending.has(k)||schedule[k]).sort((a,b)=>weight(b)-weight(a)||(schedule[a]?.due||'').localeCompare(schedule[b]?.due||''))
 return {due:ranked.filter(due),pending:ranked.filter(k=>pending.has(k)),future:ranked.filter(k=>!due(k)).sort((a,b)=>schedule[a].due.localeCompare(schedule[b].due))}
}
function domains(){
 const groups=new Map()
 for(const k of catalog()){
  const name=meta[k].topic
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(k)
 }
 return [...groups].map(([name,keys])=>{
  const [n,c]=totals(keys.map(k=>stats[k]||[0,0]))
  const weak=keys.filter(k=>pending.has(k))
  return {name,keys,n,c,weak,ratio:n?c/n:2,done:keys.filter(mastered).length}
 }).sort((a,b)=>a.ratio-b.ratio||b.weak.length-a.weak.length)
}
const navItems=[['ホーム','house',home],['学習','book',learnPage],['復習','review',reviewPage],['模試','time',examMenu],['記録','chart',records]]
Object.assign(icons,{house:'M3 10l9-7 9 7v11h-6v-7H9v7H3Z',chart:'M4 20V10h4v10zm6 0V4h4v16zm6 0V7h4v13z',flame:'M13 2c1 6-6 7-4 12-2-1-3-3-3-5-6 10 6 17 12 10 5-6-1-13-5-17Z',bolt:'M14 2 4 14h7l-1 8 10-13h-7z'})
const nav=document.querySelector('#tabs')
nav.innerHTML=navItems.map(([title,ic],n)=>`<button onclick="navigate(${n})">${icon(ic)}${title}</button>`).join('')
function tab(n,wide=false){
 app.classList.toggle('wide',wide)
 for(const [j,button] of [...nav.children].entries()){
  if(j===n)button.setAttribute('aria-current','page')
  else button.removeAttribute('aria-current')
 }
 document.querySelector('#badge').textContent=navItems[n][0]
}
function navigate(n){
 if(activeExam&&!leaveExam())return
 related=null
 clearInterval(timer)
 scrollTo(0,0)
 navItems[n][2]()
}
const heading=(title,note='',extra='')=>`<section class="pageTop"><div><h1>${title}</h1>${note?'<small>'+note+'</small>':''}</div>${extra}</section>`
const tile=(name,sub,ic,action)=>`<button class="row" onclick="${action}">${icon(ic)}<span>${name}<small>${sub}</small></span></button>`
const meter=(n,total,low=false)=>`<div class="bar ${low?'weak':''}"><i style="width:${total?Math.min(100,100*n/total):0}%"></i></div>`
const metric=(name,value,note='')=>`<article><small>${name}</small><b>${value}</b><small>${note}</small></article>`
const setButton=(text,keys)=>`<button ${keys.length?'':'disabled'} onclick="start(false,[${keys}])">${text}</button>`
const studyLink=()=>tile('ジャンル別学習',`読了 ${reading.read.length} / ${course.size} レッスン`,'book','studyIndex()')
const signLink=()=>tile('標識図鑑',`覚えた ${learned.size} / ${lessons.length}枚`,'sign','book()')
const quick=(n)=>start(false,sample(all,n))
function weekView(){
 return '<div class="week">'+Array.from({length:7},(_,i)=>{
  const key=shiftDay(i-6),n=days[key]?.[0]||0
  return `<div>${i===6?'今日':'日月火水木金土'[new Date(key+'T12:00').getDay()]}<span class="${n?'done':''}" aria-label="${key} ${n}問">${n>=goal?'✓':n||'–'}</span></div>`
 }).join('')+'</div>'
}
function dashboard(){
 tab(0,true)
 const [total,right]=totals(Object.values(stats)),[recent,hits]=windowStats()
 const today=days[dateKey()]?.[0]||0
 const {due}=priorities()
 const draft=readDraft()
 const count=Math.min(10,Math.max(1,goal-today))
 const first=!total&&!due.length
 const fresh=all.filter(k=>!stats[k])
 const pool=first?all.filter(k=>meta[k].core&&meta[k].first):fresh.length?fresh:all
 const next=due.length?due.slice(0,10):sample(pool,first?Math.min(5,count):count)
 const title=draft?'前回の続きから':due.length?'忘れる前に、もう一度':first?'まずは'+next.length+'問から':today>=goal?'今日の目標を達成！':'次の'+next.length+'問に挑戦'
 const note=draft?(draft.core?'頻出対策 ・ ':draft.trap?'ひっかけ対策 ・ ':draft.extra?'実戦問題 ・ ':'')+label(draft.list[draft.i])+' ・ 問 '+(draft.i+1)+' / '+draft.list.length:due.length?'今日までの復習 '+due.length+'問から '+next.length+'問':first?'基本問題で今の理解をチェック':fresh.length?'まだ解いていない問題から出題':'分野をまたいでおさらい'
 const action=draft?'resumeQuiz()':'start(false,['+next+'])'
 const now=new Date()
 app.innerHTML=heading('今日の学習',now.toLocaleDateString('ja-JP',{month:'long',day:'numeric',weekday:'short'}),`<span class="pill">${icon('flame')}${streak()}日連続</span>`)+`
 <div class="split"><article class="plan">${landscape}
 <div class="copy"><div class="kicker">${draft?'中断中':'今日のおすすめ'}</div><h2>${title}</h2><p>${note}</p>
 <button onclick="${action}">${draft?'再開する':due.length?'復習を始める':'学習を始める'}　→</button></div></article>
 <article><section><h3 style="margin:0">今日の目標</h3><button class="linkBtn" onclick="openSound()">目標を変更</button></section>
 <section class="goalRow"><div class="goalRing" style="--fill:${Math.min(100,today*100/goal)}%"><div><b>${today}</b><small>/ ${goal}問</small></div></div>
 <div><small>累計正答率</small><b class="scoreNum">${rate(right,total)}</b><small>直近7日　${rate(hits,recent)}</small></div></section>
 ${weekView()}<section class="inlineStats"><small>今日 ${today}問に回答</small><small>要復習 <b>${pending.size}</b> 問</small></section></article></div>
 <h2>学習メニュー</h2><div class="menuGrid">${studyLink()}${signLink()}
 ${tile('一問一答','基本'+all.length+'問','bolt','start(false)')}
 ${tile('効果測定','仮免・本免・プリント','time','examMenu()')}
 ${tile('保存　'+stars.size+'問','要復習 '+pending.size+'問','star','navigate(2)')}
 ${tile('学習記録・バックアップ','分析とデータ移行','chart','records()')}</div>
 <h2>試験に向けて</h2><div class="split equal">${examProgress(false)}${examProgress(true)}</div>
 <div class="releaseLine"><div><b>v${appVersion}</b>　更新日 <time datetime="${releaseDate}">${releaseDate.replaceAll('-','/')}</time></div><span id="releaseStatus">${updateText}</span></div>
 <footer><small id="offline">${offline}</small>
 <button id="checkUpdate" onclick="checkUpdate(true)">アプリの更新を確認</button>
 <small id="updateNote" role="status">${updateText}</small></footer>`
 checkUpdate()
}
function learnPage(){
 tab(1,true)
 app.innerHTML=heading('学習','時間に合わせて問題数を選べます。')+`
 <div class="split equal">${studyLink()}${signLink()}</div>
 <article style="margin-top:16px"><h2>一問一答</h2><section>${[5,10,20].map(n=>`<button onclick="quick(${n})">${n}問</button>`).join('')}</section>
 ${tile('基本問題をすべて解く',all.length+'問','book','start(false)')}
 ${tile('ミニテスト','7問 ・ 3分','time','miniTest()')}</article>${topicMenu()}`
}
function reviewPage(){
 tab(2,true)
 const queue=priorities(),future=queue.future, dates=new Map()
 for(const k of future){
  const d=schedule[k].due
  if(!dates.has(d))dates.set(d,[])
  dates.get(d).push(k)
 }
 const weak=domains().filter(g=>g.weak.length)
 const sameSet=queue.pending.length===queue.due.length&&queue.due.length<=10&&queue.due.every(k=>pending.has(k))
 app.innerHTML=heading('復習','間違い・わからない・不安な問題を優先します。')+`
 <div class="split"><article><strong>今日までの復習</strong><h1>${queue.due.length}問</h1>
 <p>${queue.due.length>1?'間違えた回数が多い問題から出題します。':queue.due.length?'前回の回答を振り返りましょう。':'今日の復習はありません。'}</p>
 ${queue.due.length?setButton('復習を始める　'+Math.min(10,queue.due.length)+'問',queue.due.slice(0,10)):tile('学習へ','新しい問題を解く','book','navigate(1)')}
 ${sameSet||!pending.size?'':setButton('要復習をすべて解く　'+pending.size+'問',queue.pending)}
 ${queue.pending.length?`<details><summary>復習の優先順を見る</summary>${queue.pending.map(k=>`<div class="reviewItem"><small>${label(k)} ・ ${pending.get(k).reason} ・ 連続正解 ${pending.get(k).streak}/2</small><p>${qs[k][1]}</p><button class="linkBtn" onclick="start(false,[${k}])">この問題を解く →</button></div>`).join('')}</details>`:''}
 ${setButton('保存した問題　'+stars.size+'問',[...stars])}
 <small>2回連続正解で習得。次の復習は連続正解に応じて1・3・7・14・30日後です。</small></article>
 <article><h3>復習スケジュール</h3>${[...dates].map(([d,keys])=>tile(d===shiftDay(1)?'明日':d.slice(5).replace('-','/'),keys.length+'問 ・ 先に解く','time','start(false,['+keys+'])')).join('')||'<small>回答すると次の予定が表示されます。</small>'}</article></div>
 <h2>分野別の要復習</h2><div class="menuGrid">${weak.map(g=>tile(g.name,g.weak.length+'問','review','start(false,['+g.weak+'])')).join('')||'<small>現在、要復習の問題はありません。</small>'}</div>
 ${[...missedScenes].map(n=>tile('危険予測',hazards[n][0],'sign','retryScene('+n+')')).join('')}`
}

// Store the displayed question and its answered state together, never replay a submission.
const draftKey='michi-practice'
function savedPractice(key){
 try{
  const d=JSON.parse(localStorage.getItem(key))
  if(d&&Array.isArray(d.list)&&d.list.length<=qs.length&&d.list.every(k=>Number.isInteger(k)&&qs[k])&&Number.isInteger(d.i)&&d.list[d.i]!==undefined&&Array.isArray(d.counts)&&d.counts.length===3&&d.counts.every(Number.isInteger)&&[undefined,0,1,2].includes(d.a))return d
 }catch{}
}
const coreKey='michi-core-practice'
const important=all.filter(k=>meta[k].core)
const trapKey='michi-trap-practice'
const practiceSets={
 extra:{key:extraKey,title:'実戦問題',pool:extraKeys,icon:'book',note:'順番をシャッフルして開始'},
 core:{key:coreKey,title:'頻出対策',pool:important,icon:'star',note:'教材の重点項目を選定・実際の出題統計なし'},
 trap:{key:trapKey,title:'ひっかけ対策',pool:buildTraps(),icon:'sign',note:'数字・例外・似た標識など、混同しやすい問題を選定'}
}
let practiceKind=''
// Older versions stored the full shuffled set in the general slot.
const legacyPractice=savedPractice(draftKey)
if(legacyPractice&&!legacyPractice.review&&legacyPractice.core===undefined&&
 legacyPractice.list.length===important.length&&important.every(k=>legacyPractice.list.includes(k))&&!localStorage.getItem(coreKey)){
 localStorage.setItem(coreKey,JSON.stringify({...legacyPractice,core:true}))
 localStorage.removeItem(draftKey)
}
function readDraft(){
 return [draftKey,coreKey,trapKey,extraKey].map(savedPractice).filter(Boolean)
  .sort((a,b)=>(b.time||0)-(a.time||0))[0]
}
function practiceMenu(kind){
 const {key,title,pool,icon:picture,note}=practiceSets[kind]
 const d=savedPractice(key)
 const done=d?d.i+Number(d.a!==undefined):0
 const resetId=kind==='core'?'resetCore':kind==='trap'?'resetTrap':'resetExtra'
 return `<button class="row" id="${kind}Practice" onclick="openPractice('${kind}')">${icon(picture)}<span>${title}　${pool.length}問
 <small>${d?'続きから再開 ・ '+done+' / '+d.list.length+'問回答済み':note}</small>
 ${d?`<progress aria-label="${title}の回答数" max="${d.list.length}" value="${done}"></progress>`:''}</span></button>
 ${d?`<button class="linkBtn" id="${resetId}" onclick="resetPractice('${kind}')">${title}の進み具合をリセット</button>`:''}`
}
function openPractice(kind){
 const {key,pool}=practiceSets[kind]
 const d=savedPractice(key)
 if(d)resumeQuiz(d)
 else start(false,shuffled(pool),false,false,kind)
}
function resetPractice(kind){
 const {key,title}=practiceSets[kind]
 if(!confirm(title+'の続きだけを消しますか？ 次回は新しい順番で1問目から始まります。学習記録・復習・お気に入りは残ります。'))return
 localStorage.removeItem(key)
 learnPage()
}
function checkpoint(a){
 if(mode||related)return
 const key=practiceSets[practiceKind]?.key||draftKey
 if(i>=list.length){localStorage.removeItem(key);return}
 localStorage.setItem(key,JSON.stringify({list,i,counts,review,a,core:practiceKind==='core',trap:practiceKind==='trap',extra:practiceKind==='extra',time:Date.now()}))
}
function resumeQuiz(d=readDraft()){
 if(!d)return home()
 related=null;mode=false;expired=0
 practiceKind=d.core?'core':d.trap?'trap':d.extra?'extra':''
 list=d.list;i=d.i;counts=d.counts;review=d.review
 const k=list[i]
 draw(d.a,d.a===qs[k][2]?'正解！':d.a===2?'わからない':'不正解')
 scrollTo(0,0)
}
function uncertain(k,btn){
 pending.set(k,{reason:'理解が不安',streak:0})
 trackReview(k,false)
 save()
 btn.disabled=true;btn.textContent='✓ 復習に追加済み'
}
function addSimilar(k,btn){
 const choices=(practiceKind?list:catalog()).filter(j=>meta[j].topic===meta[k].topic&&j!==k&&!list.slice(0,i+1).includes(j))
 if(!choices.length){btn.textContent='同じ分野の問題は完了';btn.disabled=true;return}
 const nextKey=choices[Math.floor(Math.random()*choices.length)]
 const at=list.indexOf(nextKey)
 if(at!==-1)list.splice(at,1)
 list.splice(i+1,0,nextKey)
 next()
}
function bars(rows,limit){
 const max=limit||(rows[0]?.[2]==='%'?100:Math.max(1,...rows.map(r=>r[1])))
 return '<div class="spark">'+rows.map(([label,n,unit])=>`<div><b>${n===null?'—':n+unit}</b><i><span style="height:${100*n/max}%"></span></i>${label}</div>`).join('')+'</div>'
}
function analysisView(){
 const keys=catalog()
 const done=keys.filter(mastered).length, unseen=keys.filter(k=>!stats[k]&&!pending.has(k)).length
 const [total,right]=totals(Object.values(stats)),[recent,c]=windowStats(),[prev]=windowStats(7)
 const groups=domains()
 const top=groups.find(g=>g.weak.length)
 const scoreRow=g=>`<section><b>${g.name}</b><small>${g.done}/${g.keys.length}問</small></section>
 <small>正答率 ${rate(g.c,g.n)} ・ ${g.n}回答　${g.weak.length?'要復習 '+g.weak.length+'問':''}</small>${meter(g.done,g.keys.length,g.weak.length)}`
 const week=Array.from({length:7},(_,i)=>shiftDay(i-6))
 return heading('学習記録',streak()+'日連続 ・ 累計 '+total+'問')+`
 <div class="metricGrid">${metric('累計正答率',rate(right,total),right+'問正解')}${metric('直近7日',rate(c,recent),recent+'問に回答')}${metric('要復習',pending.size+'問',priorities().due.length+'問が期限')}</div>
 <div class="split performance"><article><h3>分野別の習熟度</h3>
 <section class="day"><small>未学習 ${unseen}</small><small>学習中 ${keys.length-done-unseen}</small><small>習得済み ${done}</small></section>
 <p><small>棒は全問題のうち直近2回連続で正解した割合。連続正解を確認できない過去の回答は学習中です。</small></p>
 ${groups.slice(0,3).map(scoreRow).join('')}
 <details class="moreTopics"><summary>残りの${groups.length-3}分野を見る</summary>${groups.slice(3).map(scoreRow).join('')}</details></article>
 <div class="sideStack"><article><h3>優先して復習する分野</h3>${top?tile(top.name,'要復習 '+top.weak.length+'問 ・ 正答率 '+rate(top.c,top.n),'review','start(false,['+top.weak+'])'):'<small>間違いや不安な回答があると表示されます。</small>'}
 <button class="linkBtn" onclick="navigate(2)">復習予定を見る →</button></article>
 <article><h3>正答率の推移</h3>${bars(week.map(d=>[Number(d.slice(-2))+'日',days[d]?.[0]?Math.round(100*days[d][1]/days[d][0]):null,'%']))}
 <h3>日別の回答数</h3>${bars(week.map(d=>[Number(d.slice(-2))+'日',days[d]?.[0]||0,'']))}
 <h3>週別の回答数</h3>${bars([21,14,7,0].map(n=>[n?'−'+n/7+'週':'直近',windowStats(n)[0],'']))}
 <small>直近7日 ${recent}問 ・ その前の7日 ${prev}問</small></article>
 ${examProgress(false)}${examProgress(true)}</div></div>`
}
function examProgress(full){
 const items=attempts.filter(a=>a[1]===full&&!a[3]&&!a[4])
 const max=full?100:50,pass=max*.9
 const pool=all.filter(k=>full||meta[k].first)
 const tried=pool.filter(k=>stats[k]).length
 return `<article><section><h3>${full?'本免':'仮免'}</h3><small>合格基準 ${pass} / ${max}点</small></section>
 <section><small>対象問題の回答状況</small><b>${tried} / ${pool.length}問</b></section>${meter(tried,pool.length)}
 <small>${items.length?'前回 '+items.at(-1)[2]+'点 ・ '+items.length+'回受験':'模試は未受験'}</small>
 ${items.length?bars(items.slice(-5).map(([d,,score])=>[d.slice(5).replace('-','/'),score,'点']),max):''}</article>`
}
function examHeader(){
 return heading('模試・効果測定','時間内は回答を変更できます。未回答と「わからない」は0点です。')+`
 <div class="split equal">${[false,true].map(full=>`<article class="examChoice"><strong>普通車 AT</strong><h2>${full?'本免':'仮免'}模擬試験</h2>
 <p>${full?'文章90問＋危険予測5問（各3肢）':'○×問題50問 ・ 45点以上で合格'}</p>
 <button onclick="beginExam(${full})">${full?'本免を開始　95問・50分':'仮免を開始　50問・30分'}</button></article>`).join('')}
 ${examProgress(false)}${examProgress(true)}</div>
 <p style="margin:12px 0"><small>通常コースは教則を参考にしたオリジナル問題です。公式の過去問ではありません。</small></p>`
}
function examDelta(score,max,full,printed,extra=false){
 const diff=score-max*.9
 const last=attempts.slice(0,-1).filter(a=>a[1]===full&&!!a[3]===printed&&!!a[4]===extra).at(-1)
 return '<p><b>'+(diff<0?'合格まであと'+(-diff)+'点':diff?'合格基準を'+diff+'点上回りました':'合格基準に到達')+'</b>'+(last?' ・ 前回 '+last[2]+'点':'')+'</p>'
}


// This illustration is confined to the right edge to keep text legible.
const landscape=`<svg class="view" aria-hidden="true" viewBox="0 0 480 300" preserveAspectRatio="none">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a9dcd6"/><stop offset=".5" stop-color="#ffefc8"/></linearGradient>
 <linearGradient id="veil"><stop offset=".55" stop-color="white" stop-opacity="0"/><stop offset=".84" stop-color="white"/></linearGradient>
 <mask id="fade"><rect width="480" height="300" fill="url(#veil)"/></mask>
 <g id="pine"><path d="M-2 0h4v-45h-4zM0-70l-12 30h5l-10 17h7l-11 17h42L10-23h7L7-40h5z"/></g>
</defs>
<g mask="url(#fade)">
<path class="sceneSky" fill="url(#sky)" d="M0 0h480v300H0z"/>
<circle class="sunset" cx="408" cy="82" r="34" fill="#ffc567"/>
<path d="M300 157l58-65 19 17 36-19 14 12 53-43v146H300Z" fill="#669e9c"/>
<path d="M282 167l56-39 33 9 53-27 13 11 43-22v123H282Z" fill="#397c75"/>
<path d="M263 145q84 34 217-18v173H263Z" fill="#57a683"/>
<path d="M280 171Q400 193 480 143v157H280Z" fill="#277460"/>
<path d="M300 200Q400 176 480 228v72H300Z" fill="#164c48"/>
<g fill="#184749"><use href="#pine" transform="translate(442 174) scale(.76)"/><use href="#pine" transform="translate(463 190)"/><use href="#pine" transform="translate(476 166) scale(.68)"/></g>
<path d="M403 148C305 181 501 183 305 300H465C483 174 341 177 403 148" fill="#233d50" stroke="#cde5d6" stroke-width="3"/>
<path d="M403 148C317 182 497 175 385 300" fill="none" stroke="#fff7df" stroke-dasharray="11 10" stroke-width="3"/>
<g fill="#0d3c3e"><use href="#pine" transform="translate(474 288) scale(1.23)"/><use href="#pine" transform="translate(314 269) scale(.82)"/></g>
</g></svg>`
