// Keep 0–428 for bundled questions and 429–561 for the device-only print pack.
// Never renumber an existing upstream ID when refreshing the pinned dataset.
const extraKey='michi-menkyo-practice', extraKeys=[]
const extraGroups=new Map()
const extraCredit='menkyo-quiz © 2026 Naixiao Zhang — CC BY-NC-SA 4.0'
const lessonByUnit={
 '1-1-1':'publicRoad','1-1-2':'publicRoad','1-4-1':'publicRoad','1-4-2':'publicRoad',
 '11-1-4':'papers','11-1-5':'papers','4-1-1':'permit','4-1-2':'focus','4-1-3':'focus',
 '4-2':'permit','4-2-3':'tow','5-1-2':'focus','5-3-1':'bus','5-3-6':'access',
 '5-3-8':'practice','5-3-10':'publicRoad','5-4-3':'brake','5-4-4':'slow',
 '5-6-5':'side','5-7-4':'circle','6-1-2':'exit','8-6-3':'pushing','法64-1':'permit'
}
function extraLesson(row){
 if(lessonByUnit[row.unit])return [lessonByUnit[row.unit]]
 const q=row.q+' '+row.note
 const topics={
 '運転前の心得':'focus','運転者の心得':'publicRoad','初心運転者などの保護':'practice','道路でしてはいけないこと':'publicRoad','行き違い':'side','二輪車':'pushing','信号':'lights','標示板':'arrow','警察官などの指示':'police','乗車と積載':'load',
 'シートベルト':'belt','チャイルドシート':'belt','踏切':'rail','徐行':'slow','坂道・カーブ':'hill',
 '夜間の運転':'night','駐車と停車':'park','オートマチック車':'shift','安全な発進':'seat',
 '運転免許':'permit','進路変更など':'change','通行区分':'lanes','合図と警音器':'signal',
 '緊急自動車と路線バス':'rescue','歩行者の保護':'walk','交差点':'priority','追越し':'pass',
 '安全な速度と車間距離':'gap','標示':'ind','標識・標示':'reg','標識':'reg'
 }
 const match=[[/赤色の灯火の点滅|黄色の灯火の点滅|点滅信号/,'flash'],[/矢印信号|矢印の灯火|左折可/,'arrow'],[/仮免許/,'practice'],[/踏切内/,'exit'],[/路線バス|乗合自動車/,'bus'],[/緊急自動車/,'rescue'],[/一時停止の標識|優先道路/,'priority'],[/歩道を横|路側帯/,'edge'],[/追越し禁止|追い越し禁止|追越しを禁止|追い越しては|追い越しを禁止/,'ban'],[/横断歩道|自転車横断帯/,'cross'],[/警音器|警笛/,'horn'],[/空走|停止距離|制動距離/,'stop'],[/最高速度/,'limit'],[/環状交差点/,'circle'],[/右折車|対向直進/,'across'],[/左方から/,'left'],[/右折|左折/,'turn'],[/飲酒|酒気/,'drink'],[/駐停車禁止/,'zone'],[/信号機のない踏切/,'rail']].find(([re])=>re.test(q))
 const id=match?.[1]||topics[row.topic]
 return id?[id]:[]
}
function normalizedQuestion(q){
 return q.normalize('NFKC').replace(/[\s、。,.「」]/g,'')
}
const existingText=new Set(all.map(k=>normalizedQuestion(qs[k][1])))
const extraImages=new Map()
for(const [i,row] of menkyoData.rows.entries()){
 if(row.skip)continue
 const fingerprint=normalizedQuestion(row.q)+'|'+row.image
 if(existingText.has(fingerprint)||(!row.image&&existingText.has(normalizedQuestion(row.q))))continue
 existingText.add(fingerprint)
 const k=562+i
 let html=''
 if(row.image){
  if(!extraImages.has(row.image)){
   const bytes=Uint8Array.from(atob(menkyoData.images[row.image].bytes),c=>c.charCodeAt(0))
   extraImages.set(row.image,URL.createObjectURL(new Blob([bytes],{type:'image/svg+xml'})))
  }
  html=`<img class="sign-img extraImage" src="${extraImages.get(row.image)}" alt="設問の道路標識・標示または信号">`
 }
 qs[k]=[html,row.q,row.right,row.note]
 meta[k]={topic:row.topic,first:true,unit:'menkyo:'+row.id,external:row,links:extraLesson(row)}
 tips[k]=row.source
 guides[k]=[row.topic,row.note,'根拠は？',row.source,/根拠|出典/]
 extraKeys.push(k)
 if(!extraGroups.has(row.topic))extraGroups.set(row.topic,[])
 extraGroups.get(row.topic).push(k)
}
function extraAttribution(k){
 const row=meta[k]?.external
 if(!row)return ''
 const img=menkyoData.images[row.image]
 return `<details class="extraSource"><summary>出典・利用条件　${row.id}</summary>
 <p>${row.source}</p>${img?`<p>図版　${img.file} ・ ${img.license}</p>`:''}${extraLicense()}</details>`
}
function extraLicense(){
 return `<small><a href="https://github.com/nxzh/menkyo-quiz/tree/${menkyoData.revision}" target="_blank" rel="noopener">menkyo-quiz © 2026 Naixiao Zhang</a> ・ <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ja" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a><br>日本語版を統合・分類し、出題対象を選別。加工した教材も同じ条件で提供します。図版の出典は同梱データに収録。</small>`
}
function extraExamKeys(){
 // Draw once per knowledge point before repeating similar statements.
 const seen=new Set(),keys=[],rest=[]
 for(const k of shuffled(extraKeys)){
  const kp=meta[k].external.unit
  if(seen.has(kp))rest.push(k)
  else{keys.push(k);seen.add(kp)}
 }
 return keys.concat(rest).slice(0,50)
}
function extraPanel(exam=false){
 const tried=extraKeys.filter(k=>stats[k]).length
 return `<article class="extraPanel"><strong>仮免 ・ 追加教材</strong><h2>実戦問題集</h2>
 <small>回答済み ${tried} / ${extraKeys.length}問 ・ 公式の過去問ではありません</small>
 ${meter(tried,extraKeys.length)}
 ${exam?'<button id="extraExam" onclick="beginExam(false,false,true)">追加問題で模試　50問・30分</button>':practiceMenu('extra')+setButton('ランダムに10問',sample(extraKeys,10))+
 `<details><summary>分野を選んで練習</summary>${[...extraGroups].map(([name,keys])=>setButton(name+'　'+keys.length+'問',shuffled(keys))).join('')}</details>`}
 ${extraLicense()}</article>`
}
