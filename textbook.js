const readingKey='michi-reading-v1'
function validReading(data){
 return data && [data.seen,data.read,data.again].every(a=>Array.isArray(a)&&a.every(id=>course.has(id))) &&
 (!data.last||course.has(data.last))
}
const storedReading=JSON.parse(localStorage.getItem(readingKey)||'null')
const reading=validReading(storedReading)?storedReading:{seen:[],read:[],again:[],last:null}
const saveReading=()=>localStorage.setItem(readingKey,JSON.stringify(reading))
const readCount=pages=>pages.filter(p=>reading.read.includes(p.id)).length
const readStatus=id=>reading.read.includes(id)?'読了':reading.seen.includes(id)?'学習中':'未学習'
const pageRow=p=>`<button class="row" onclick="readPage('${p.id}')"><span>${p.title}</span><small>${readStatus(p.id)}</small></button>`
function studyIndex(y=0){
 tab(1)
 app.innerHTML=heading('ジャンル別学習',`読了 ${reading.read.length} / ${course.size} レッスン`)+
 `<progress aria-label="教本の読了" max="${course.size}" value="${reading.read.length}"></progress>
 ${reading.last?`<button onclick="readPage('${reading.last}')">前回の続き　${course.get(reading.last).title} →</button>`:''}
 ${reading.again.length?'<h2>もう一度学ぶ</h2>'+reading.again.map(id=>pageRow(course.get(id))).join(''):''}
 <h2>デジタル教本</h2>
 ${chapters.map(({name,pages},j)=>`<button class="row" onclick="openChapter(${j})"><strong>${String(j+1).padStart(2,'0')}</strong><span>${name}<small>${pages[0].title} ほか</small></span><small>${readCount(pages)} / ${pages.length}</small></button>`).join('')}
 <button class="row" onclick="book()">標識図鑑</button>
 <button class="row" onclick="quickIndex()">問題別の要点集　読了 ${studyDone.size} / ${studyTopics.length}分野</button>`
 scrollTo(0,y)
}
let chapterOrigin=0
function openChapter(j){
 history.scrollRestoration='manual'
 chapterOrigin=scrollY
 history.pushState({chapter:j},'')
 chapterMenu(j)
}
function chapterMenu(j,y=0){
 const {name,pages}=chapters[j]
 app.innerHTML=`<button class="brand" id="chapterBack" onclick="history.back()">‹ ジャンル一覧</button>
 ${heading(name,`読了 ${readCount(pages)} / ${pages.length}`)}
 <progress aria-label="分野の読了" value="${readCount(pages)}" max="${pages.length}"></progress>${pages.map(pageRow).join('')}`
 scrollTo(0,y)
}
const textbook=document.createElement('dialog')
textbook.id='textbook'
textbook.setAttribute('aria-labelledby','lessonTitle')
document.body.append(textbook)
let lessonOrigin=null
function pageLinks(k,exam=false){
 return pageIds(k).map((id,j)=>`<button class="row textbookLink" onclick="readPage('${id}',${k},${exam})">${icon('book')}<span><small>${j?'関連レッスン':'図解で詳しく学ぶ'}</small>${signId(k)!==null&&j===0?lessons[signId(k)][1]:course.get(id).title}</span></button>`).join('')
}
function readPage(id,k=null,exam=false){
 if(activeExam||textbook.open)return
 history.scrollRestoration='manual'
 lessonOrigin={y:scrollY,k,exam,chapter:document.querySelector('#chapterBack')?history.state?.chapter:null}
 history.pushState({textbook:id},'')
 displayPage(id)
 textbook.showModal()
 textbook.scrollTop=0
}
function toggleReading(key,id,btn){
 const values=reading[key],j=values.indexOf(id)
 if(j===-1)values.push(id)
 else values.splice(j,1)
 saveReading()
 btn.setAttribute('aria-pressed',j===-1)
 btn.textContent=readingLabel(key,id)
}
function readingLabel(key,id){
 return key==='read'?(reading.read.includes(id)?'✓ 読了済み':'読了にする'):(reading.again.includes(id)?'★ 再学習リストから外す':'☆ もう一度学ぶ')
}
function relatedKeys(id){
 return catalog().filter(k=>pageIds(k).includes(id))
}
function displayPage(id){
 const page=course.get(id),{chapter,title,rule,example,contrast}=page
 const {pages,name}=chapter,{source}=page,pos=pages.indexOf(page)
 const {k,exam}=lessonOrigin,keys=relatedKeys(id)
 const art=meta[k]?.art
 const sign=k!==null&&page.art.startsWith('sign')&&pageIds(k).includes(id)?(/^\d+$/.test(art)?Number(art):signId(k)):null
 const answered=keys.filter(n=>stats[n]?.[0])
 const total=answered.reduce((s,n)=>s+stats[n][0],0),correct=answered.reduce((s,n)=>s+stats[n][1],0)
 const back=k===null?'目次に戻る':exam?'解説に戻る':'クイズに戻る'
 if(!reading.seen.includes(id))reading.seen.push(id)
 reading.last=id
 saveReading()
 textbook.innerHTML=`<section class="bookBar"><button class="brand" onclick="history.back()">‹ ${back}</button><small>${pos+1} / ${pages.length}</small></section>
 <progress aria-label="レッスンの位置" max="${pages.length}" value="${pos+1}"></progress>
 <small>${name}</small><h1 id="lessonTitle" tabindex="-1">${title}</h1>
 <p>${rule}</p>${courseFigure(page,sign)}
 ${meta[k]?.print&&art&&sign===null?`<details><summary>出題図と見比べる</summary>${visual(k)}<p>${qs[k][3]}</p></details>`:''}
 <p>${example}</p>
 <aside class="ok"><b>覚えておこう</b><p>${contrast}</p></aside>
 <details><summary>根拠を確認</summary>${lawReference(id)}<a target="_blank" rel="noopener" href="https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf">警察庁「交通の方法に関する教則」${String(source).startsWith('付')?source:'第'+source+'章'} ↗</a>${id==='bike'?'<br><a href="https://www.npa.go.jp/bureau/traffic/bicycle/202603.pdf" target="_blank" rel="noopener">警察庁・自転車等の右側を通過する場合 ↗</a>':''}</details>
 <div class="readingActions">${['read','again'].map(key=>`<button class="row" aria-pressed="${reading[key].includes(id)}" onclick="toggleReading('${key}','${id}',this)">${readingLabel(key,id)}</button>`).join('')}</div>
 ${keys.length?`<small>関連問題　回答済み ${answered.length} / ${keys.length}問${total?' ・ 累計 '+total+'回中 '+correct+'回正解':''}</small>
 ${k===null?`<button class="row" id="pageQuiz" onclick="pageQuiz('${id}')">確認クイズに挑戦　${Math.min(5,new Set(keys.map(n=>meta[n].unit)).size)}問</button>`:''}`:''}
 ${selfChecks[id]?`<details><summary>理解チェック（採点外）</summary><p>${selfChecks[id][0]}</p><section><button onclick="checkPage('${id}',1)">○</button><button onclick="checkPage('${id}',0)">×</button></section><p role="status"></p></details>`:''}
 <section class="bookFoot">${pos&&k===null?`<button class="row" onclick="displayPage('${pages[pos-1].id}')">‹ 前へ</button>`:''}
 ${k!==null||pos===pages.length-1?`<button onclick="history.back()">${back}</button>`:`<button onclick="displayPage('${pages[pos+1].id}')">次のレッスンへ →</button>`}</section>`
 if(textbook.open)textbook.querySelector('h1').focus({preventScroll:true})
 textbook.scrollTop=0
}
function checkPage(id,a){
 const [,right,note]=selfChecks[id]
 textbook.querySelector('[role=status]').textContent=(a===right?'正解！ ':'正解は '+(right?'○':'×')+'。 ')+note
}
function pageQuiz(id){
 const keys=sample(relatedKeys(id),5)
 if(!keys.length)return
 related={lesson:id,lessonOrigin,top:textbook.scrollTop}
 textbook.close()
 history.pushState({related:true},'')
 start(false,keys,false,true)
}
function resumePage({lesson,top,lessonOrigin:previous}){
 lessonOrigin=previous
 displayPage(lesson)
 textbook.showModal()
 textbook.scrollTop=top
}
textbook.oncancel=e=>{e.preventDefault();history.back()}
window.addEventListener('popstate',()=>{
 if(history.state?.textbook&&textbook.open&&lessonOrigin.k===null)return
 if(textbook.open){
  textbook.close()
  const {chapter,y,k}=lessonOrigin
  if(k===null){
   if(chapter!=null)chapterMenu(chapter,y)
   else studyIndex(y)
  }else scrollTo(0,y)
  lessonOrigin=null
 }else if(document.querySelector('#chapterBack')&&history.state?.chapter==null)studyIndex(chapterOrigin)
})

function lawReference(id){
 const articles={left:36,priority:36,width:36,across:37,turn:34,zone:44,space:45,cross:38,hidden:38,slow:42,rail:33,exit:33,ban:30,crash:72,bike:18,rescue:40,change:26.2}
 const decrees={lights:2,flash:2,arrow:2,police:4,limit:11,signal:21}
 const decree=decrees[id]
 const number=decree||articles[id]
 if(!number)return ''
 return `<a target="_blank" rel="noopener" href="https://laws.e-gov.go.jp/law/${decree?'335CO0000000270':'335AC0000000105'}">道路交通法${decree?'施行令':''} 第${String(number).replace('.','条の')}${Number.isInteger(number)?'条':''} ↗</a><br>`
}
