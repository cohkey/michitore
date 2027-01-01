// 本免の危険予測は各場面の3肢全問正解で2点。
const hazards=[
 ['横断歩道の手前。左の駐車車両の陰から子供が顔を出している。',[
 ['車の陰からの飛び出しに備えて減速する。',1,'子供の全身が見えず、急に動く可能性がある。'],
 ['子供が横断しようとしたら手前で停止する。',1,'横断しようとする人の通行を優先する。'],
 ['警音器で知らせれば速度を保って進める。',0,'警音器だけで安全は確保できない。']]],
 ['次の交差点で左折する。左後方から自転車が直進してくる。',[
 ['自転車が遅いと決めつけて先に左折する。',0,'速度の見誤りは巻き込みにつながる。'],
 ['ミラーと目視で左後方を確認する。',1,'直前に死角へ入ることがある。'],
 ['自転車と並んだまま左に寄せる。',0,'自転車の進路を塞がず安全な間隔を保つ。']]],
 ['踏切の先が渋滞し、自車が完全に出られる空間がない。',[
 ['警報が鳴っていなければ踏切内で待つ。',0,'踏切内に取り残される危険がある。'],
 ['前車が少し動けば出口を見ずに続く。',0,'前車が再び止まることがある。'],
 ['出口に自車が収まるまで手前で待つ。',1,'車体全体が線路を越えられる余裕が必要。']]],
 ['右折待ち。対向トラックの後ろにはバイクがいて、自車から見えにくい。',[
 ['トラックの陰に続く車両を予測する。',1,'小さな二輪車は大型車に隠れやすい。'],
 ['トラックが通過した瞬間に右折する。',0,'後続の直進車を妨げる危険がある。'],
 ['右折先の横断歩道も確認する。',1,'対向車だけに集中すると歩行者を見落とす。']]],
 ['雨天の直線道路。前車のブレーキランプが点灯した。',[
 ['滑りやすさを考えて早めに減速する。',1,'ぬれた路面では制動距離が延びやすい。'],
 ['前車の直後まで近づいてから判断する。',0,'判断のための余裕がなくなる。'],
 ['急に右へ進路を変えれば必ず安全だ。',0,'後方の車やスリップの危険もある。']]]
]
function scene(n){
 const car=(x,y,c,w=26,h=44)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="${c}"/><path fill="#263e57" d="M4 8h${w-8}v9H4z"/><path stroke="#fe6157" stroke-width="4" d="M2 ${h-3}h7m${w-18} 0h7"/></g>`
 const road='<path fill="#536274" d="M88 0h184v210H88z"/><path stroke="white" stroke-dasharray="12 8" stroke-width="3" d="M180 0v210"/>'
 const cross='<path fill="#536274" d="M0 29h360v69H0z"/>'
 const zebra='<path stroke="white" stroke-dasharray="11 5" stroke-width="25" d="M90 58h180"/>'
 const label=(x,y,t)=>`<text x="${x}" y="${y}" font-size="13" font-weight="700" fill="#102e3f" stroke="white" stroke-width="4" paint-order="stroke">${t}</text>`
 const art=[
  zebra+car(90,84,'#e3ebf5',34,52)+'<circle cx="108" cy="74" r="8" fill="#ffbd45"/>'+label(38,77,'子供 →'),
  cross+'<path d="M140 139V68H65l12-10m-12 10 12 10" stroke="#8ffade" stroke-width="4" fill="none"/><path d="M102 201v-58m-6 8 6-8 6 8" stroke="#ffce55" stroke-width="4"/>'+label(23,184,'自転車 ↑'),
  '<path stroke="#2f3441" stroke-width="6" d="M0 83h360M0 104h360"/><path stroke="#f7c84b" stroke-width="14" stroke-dasharray="4 10" d="M0 94h360"/>'+car(122,9,'#faac52',34,57)+label(24,100,'踏切'),
  cross+'<path stroke="white" stroke-width="18" stroke-dasharray="9 5" d="M284 30v68"/><g transform="rotate(180 226 65)">'+car(206,10,'#ffca71',41,66)+car(220,90,'#ccdeef',13,30)+'</g>'+label(244,26,'← バイク')+label(252,106,'トラック ↓')+'<path stroke="#8ffade" stroke-width="4" fill="none" d="M142 138V76H316l-10-10m10 10-10 10"/>',
  car(126,38,'#ffd591',32,53)+Array.from({length:45},(_,j)=>`<path stroke="#b9dbff" d="M${j*71%360} ${j*37%205}l-5 10"/>`).join('')+label(36,57,'雨天')
 ]
 return `<svg viewBox="0 0 360 210" role="img" aria-label="${hazards[n][0]}"><rect width="360" height="210" fill="#bfd8cc"/>${road}${art[n]}${car(128,145,'#6df2cc')}${label(26,170,'自車 ↑')}</svg>`
}
let activeExam=null
const attempts=state.attempts||[]
const missedScenes=new Set(state.missedScenes||[])
function retryScene(n){
 const [text,items]=hazards[n]
 const picks=[null,null,null]
 function paint(done=false){
  app.innerHTML=`<article><strong>危険予測の復習</strong>${scene(n)}<h2>${text}</h2>
  ${items.map(([q,right,note],j)=>`<p>${q}</p><div class="choices">${[1,0,2].map(v=>`<button data-choice="${j},${v}" aria-pressed="${picks[j]===v}" ${done?'disabled':''}>${marks[v]}</button>`).join('')}</div>
  ${done?`<aside class="${picks[j]===right?'ok':''}">正解 ${marks[right]} ・ ${note}</aside>`:''}`).join( '')}${done?pageLinks(-n-1,true):''}</article>
  ${done?'<button onclick="examMenu()">効果測定に戻る</button>':'<button id="gradeScene" '+(picks.includes(null)?'disabled':'')+'>答え合わせ</button>'}`
  app.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>{
   const [j,v]=btn.dataset.choice.split(',').map(Number)
   picks[j]=v;paint()
  })
  if(!done)document.querySelector('#gradeScene').onclick=()=>{
   if(items.every((item,j)=>picks[j]===item[1]))missedScenes.delete(n)
   save();paint(true);scrollTo(0,0)
  }
 }
 paint();scrollTo(0,0)
}
function examMenu(){
 scrollTo(0,0)
 tab(3,true)
 app.innerHTML=examHeader()+`
 ${extraPanel(true)}
 ${printPractice()}
 ${missedScenes.size?'<h2>危険予測の復習</h2><small>3つすべて正解でこの一覧から外れるよ。</small>'+[...missedScenes].map(n=>`<button class="row" onclick="retryScene(${n})">${hazards[n][0]}</button>`).join(''):''}
 <article><h2>受験履歴</h2>${attempts.length?attempts.slice().reverse().map(([date,full,score,printed,extra])=>`<section class="day"><small>${date}　${extra?'実戦仮免':printed?'プリント仮免':full?'本免':'仮免'}</small><b>${score} / ${full?100:50}　${score>=(full?90:45)?'合格':'不合格'}</b></section>`).join(''):'まだ受験履歴はないよ。'}</article>
 <button class="row" onclick="home()">ホームへ</button>`
}
function beginExam(full,printed=false,extra=false){
 // 教材の増減で効果測定が標識だけに偏らないようにする。
 const eligible=all.filter(k=>full||meta[k].first)
 const signs=eligible.filter(k=>signId(k)!==null)
 const regulatory=signs.filter(k=>lessons[signId(k)][0]!==3)
 const guidance=signs.filter(k=>lessons[signId(k)][0]===3)
 const keys=extra?extraExamKeys():printed?sample(printKeys,50):shuffled([...sample(regulatory,full?14:9),...(full?sample(guidance,2):[]),
  ...sample(eligible.filter(k=>signId(k)===null),full?74:41)])
 if(full)keys.push(...shuffled([-1,-2,-3,-4,-5]))
 activeExam={full,printed,extra,keys,answers:keys.map(k=>Array(k<0?3:1).fill(null)),flags:new Set(),pos:0,end:Date.now()+(full?50:30)*60000}
 timer=setInterval(tick,500)
 renderExam()
}
function leaveExam(){
 if(!confirm('効果測定を中止する？ 今回の回答は保存されないよ。'))return false
 activeExam=null
 clearInterval(timer)
 return true
}
function tick(){
 if(!activeExam)return false
 const left=Math.ceil((activeExam.end-Date.now())/1000)
 if(left<=0){finishExam();return false}
 const node=document.querySelector('#remaining')
 if(node)node.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 return true
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activeExam)tick()})
const marks=['×','○','わからない']
function renderExam(){
 tab(3)
 if(!tick())return
 const {keys,pos,answers,flags,full}=activeExam,k=keys[pos],n=-k-1
 const texts=k<0?hazards[n][1].map(t=>t[0]):[qs[k][1]]
 document.querySelector('#badge').textContent=activeExam.extra?'実戦仮免':activeExam.printed?'プリント仮免':full?'本免':'仮免'
 app.innerHTML=`<section><b>問 ${pos+1} / ${keys.length}</b><strong id="remaining"></strong></section>
 <progress max="${keys.length}" value="${answers.filter(a=>!a.includes(null)).length}"></progress>
 <article class="paper">${k<0?scene(n)+'<h2>'+hazards[n][0]+'</h2><small>3つすべて正解で2点</small>':visual(k)}
 ${texts.map((t,j)=>`<p>${t}</p><div class="choices">${[1,0,2].map(v=>`<button aria-pressed="${answers[pos][j]===v}" onclick="choose(${j},${v})">${marks[v]}</button>`).join('')}</div>`).join('')}</article>
 <button class="row" onclick="flagQuestion()">${flags.has(pos)?'★ 見直しを解除':'☆ あとで見直す'}</button>
 <section class="tiles"><button ${pos?'':'disabled'} onclick="jump(${pos-1})">前へ</button>
 <button onclick="${pos+1<keys.length?'jump('+(pos+1)+')':'showList()'}">${pos+1<keys.length?'次へ →':'回答を確認'}</button></section>
 <details id="examList"><summary>問題一覧 ・ 未回答 ${answers.filter(a=>a.includes(null)).length}問</summary>
 <small>✓ 回答済み　★ 見直し</small><div class="numberGrid">${keys.map((_,j)=>`<button onclick="jump(${j})">${j+1}${flags.has(j)?'★':answers[j].includes(null)?'':'✓'}</button>`).join('')}</div></details>
 <button onclick="submitExam()">採点する</button>`
 tick()
}
function choose(j,v){
 if(!tick())return
 activeExam.answers[activeExam.pos][j]=v
 renderExam()
}
function showList(){
 const el=document.querySelector('#examList');el.open=true;el.scrollIntoView()
}
function flagQuestion(){
 if(!tick())return
 const {flags,pos}=activeExam
 if(flags.has(pos))flags.delete(pos);else flags.add(pos)
 renderExam()
}
function jump(j){
 if(!tick())return
 activeExam.pos=j;renderExam();scrollTo(0,0)
}
function submitExam(){
 if(tick()&&confirm('未回答は'+activeExam.answers.filter(a=>a.includes(null)).length+'問。ここで採点する？'))finishExam()
}
function finishExam(){
 if(!activeExam)return
 clearInterval(timer)
 const {keys,answers,full,printed,extra}=activeExam
 activeExam=null
 let score=0
 const groups=new Map(),wrong=[]
 const results=keys.map((k,j)=>{
  const n=-k-1,topic=k<0?'危険予測':meta[k].topic
  const items=k<0?hazards[n][1]:[[qs[k][1],qs[k][2],qs[k][3]]]
  const ok=items.every((t,a)=>answers[j][a]===t[1])
  const group=groups.get(topic)||[0,0]
  group[0]++;group[1]+=Number(ok);groups.set(topic,group)
  if(ok)score+=items.length===3?2:1
  if(k<0){if(ok)missedScenes.delete(n);else missedScenes.add(n)}
  if(k>=0){
   if(answers[j][0]!==null)recordAnswer(k,answers[j][0])
   else {trackReview(k,false);pending.set(k,{reason:'未回答',streak:0})}
   if(!ok)wrong.push(k)
  }
  return `<details><summary>問${j+1}　${ok?'正解':'要復習'} ・ ${topic}</summary>
  ${k<0?scene(n)+hazards[n][0]:visual(k)}
  ${items.map(([t,r,note],a)=>`<p>${t}</p><b>回答 ${marks[answers[j][a]]||'未回答'}　正解 ${marks[r]}</b><p>${note}</p>`).join('')}
  ${k>=0?'<aside>'+decision(k)+'</aside>':''}${extraAttribution(k)}${compareSigns(k)}${pageLinks(k,true)}</details>`
 })
 const breakdown=[...groups].sort(([,a],[,b])=>a[1]/a[0]-b[1]/b[0])
 const max=full?100:50
 attempts.push(extra?[dateKey(),full,score,printed,true]:[dateKey(),full,score,printed]);save()
 app.innerHTML=`<article class="scoreCard"><strong>${extra?'実戦仮免':printed?'プリント仮免':full?'本免':'仮免'} ・ 判定</strong>
 <h2>${score} / ${max}点　${score>=max*.9?'合格':'不合格'}</h2>
 ${examDelta(score,max,full,printed,extra)}
 <small>合格基準 ${max*.9}点　未回答 ${answers.filter(a=>a.includes(null)).length}問</small>
 ${meter(score,max,score<max*.9)}
 </article>
 ${score<max?`<article><strong>次の復習</strong><h2>${breakdown[0][0]}</h2>
 <p>今回の正答率が最も低い分野です。解説を読んでから解き直しましょう。</p></article>`:''}
 ${wrong.length?`<button onclick="start(false,[${wrong}])">${printed?"プリントの復習":"文章問題の復習"}　${wrong.length}問</button>`:''}
 <article><h2>分野別の正答率</h2>${breakdown.map(([t,[total,right]])=>`<section class="day"><small>${t}</small><b>${right}/${total}　${Math.round(right/total*100)}%</b></section>${meter(right,total,right/total<0.9)}`).join('')}</article>
 <button class="row" onclick="examMenu()">効果測定に戻る</button>
 ${full&&missedScenes.size?tile('危険予測を復習',missedScenes.size+'場面','sign','navigate(2)'):''}
 <article><h2>回答と解説</h2>${full?'<small>危険予測の間違いは効果測定から解き直せるよ。</small>':''}${results.join('')}</article>`
 scrollTo(0,0)
}
