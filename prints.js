function printCrossing(priority){
const car=(x,y,r,color)=>`<g transform="translate(${x} ${y}) rotate(${r})">
<rect x="-19" y="-38" width="42" height="84" rx="13" fill="#33435b" opacity=".22"/>
<path d="M-20 32V-26Q-20-42-9-42H9Q20-42 20-26V32Q20 41 10 41H-10Q-20 41-20 32" fill="${color}" stroke="#344458" stroke-width="1.5"/>
<path fill="#233d56" d="M-17-18Q0-25 17-18L13-5H-13ZM-16 30L-12 19H12L16 30Q0 34-16 30M-17-12L-14-4V18L-17 24ZM17-12L14-4V18L17 24Z"/>
<path stroke="#fff" opacity=".55" stroke-width="2" fill="none" d="M-15-25Q0-29 15-25M-10 14V-2H10"/>
<path stroke="#fff6bd" stroke-width="5" d="M-15-36h7M8-36h7"/><path stroke="#9d243a" stroke-width="5" d="M-16 36h8M8 36h8"/>
<path stroke="#314157" stroke-width="4" stroke-linecap="round" d="M-19-10l-4 2M19-10l4 2"/></g>`
const label=(x,y,t)=>`<text x="${x}" y="${y}" font-size="23" fill="#152e44" text-anchor="middle" font-family="sans-serif" font-weight="bold">${t}</text>`
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<rect width="400" height="400" fill="#b9dbf4"/>
<path stroke="#eaf4fa" stroke-width="172" d="M200 0V400M0 200H400"/>
<path stroke="#acb8c4" stroke-width="156" d="M200 0V400M0 200H400"/>
${priority?`<path stroke="white" stroke-width="5" stroke-dasharray="23 17" d="M200 0V400"/>
<path stroke="white" stroke-width="7" d="M109 122V200M291 200V278"/>
<path fill="#bd343d" d="M105 189v22l-17-11zM295 189v22l17-11z"/>
${[56,344].map((x,i)=>`<g transform="translate(${x} 54)"><rect x="-5" width="10" height="40" fill="#815f47"/><path fill="#32866f" d="M0-38L-31 23H31Z"/><path fill="#53ac84" d="M0-38L-31 23H0Z"/></g><rect x="${x-36}" y="310" width="72" height="69" rx="4" stroke="#435975" stroke-width="3" fill="#fffaf0"/>${label(x,353,i?'家':'店')}`).join('')}
${car(54,161,90,'#fff')}${label(54,236,'B車')}${car(161,329,0,'#ef474c')}${label(161,395,'A車')}`:
car(341,239,-90,'#fff')+label(340,184,'A車')+car(161,344,0,'#ef474c')+label(84,355,'B車')}
</svg>`
return svg
}

function printArt(id){
 if(!id)return ''
 const img=(n,w=134)=>`<img src="signs/${n}.png" alt="設問の道路標識" style="width:${w}px;max-width:100%;height:auto">`
 const panel=(html,row=false)=>`<div class="printed ${row?'side':''}">${html}</div>`
 if(/^\d+$/.test(id))return panel(img(id))
 if(id==='pair')return panel(img(43,98)+img(3,98),true)
 if(id==='end')return panel(img(142,98)+img(140,116))
 if(id==='truck')return panel(img(54)+img(126,116))
 if(id==='bus')return panel(img(89)+'<b style="border:2px solid;border-radius:5px;width:122px;text-align:center">7 − 9</b>')
 if(id==='priority'||id==='equal')return '<div class="sheetArt">'+printCrossing(id==='priority')+'</div>'
 const svg=(body,h=200,bg='#bcdff5')=>`<div class="sheetArt"><svg role="img" aria-label="設問の図" viewBox="0 0 320 ${h}"><rect width="320" height="${h}" fill="${bg}"/>${body}</svg></div>`
 const path=(d,c='white',w=5,dash='')=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}" d="${d}"/>`
 const text=(x,y,t,size=18,c='#17314a')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="bold">${t}</text>`
 const road=body=>svg(body,200,'#687989')
 const car=(x,y,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-14" y="-28" width="28" height="56" rx="8" fill="white" stroke="#304058"/><path fill="#234361" d="M-12-13H12L9-4H-9ZM-10 14H10V21H-10Z"/></g>`
 if(id==='park')return panel(img(5,82)+img(135,82)+svg('<rect width="320" height="90" fill="#75869a"/>'+car(79,44,90)+text(78,83,'A車',17,'white')+path('M160 0V18','#33465c'),90))
 if(id==='left')return svg('<path fill="#165797" d="M40 60L124 17V46H279V74H124V103Z"/>',120,'white')
 if(id==='plate')return svg(text(160,39,'仮 免 許',24)+text(160,92,'練 習 中',44),120,'white')
 if(id==='yield')return road(path('M97 0V200M223 0V200M128 22H192L160 84ZM128 115H192L160 177Z'))
 if(id==='speed')return road('<text x="160" y="88" transform="scale(1 1.9)" text-anchor="middle" font-size="92" fill="#ffd14d">30</text>')
 if(id==='box')return road(path('M103 17H217V183H103Z M103 55L141 17M103 93L179 17M103 131L128 106M103 169L128 144M128 183L153 158M166 183L217 132M204 183L217 170M192 119L217 94M192 81L217 56M192 43L217 18'))
 if(id==='yellow')return road(path('M0 23H320M0 176H320')+path('M0 74H320M0 125H320','#ffc144')+car(51,99,90)+path('M85 99H131L195 150H265L248 140M265 150L248 160','#132133')+text(160,195,'中央線',16,'white'))
 if(id==='mixed')return road(path('M151 0V200','white',5,'19 12')+path('M168 0V200','#ffc144',7)+car(96,164)+path('M96 131C96 93 213 89 213 21L203 39M213 21L223 39','#10283f'))
 if(id==='lanes')return road(path('M40 0V200M280 0V200')+path('M120 0V200M200 0V200','white',4,'15 12')+[0,98].map(y=>`<g transform="translate(0 ${y})">`+path('M80 80V45H55L68 33M55 45L68 57M160 80V19L147 32M160 19L173 32M240 80V45H265L252 33M265 45L252 57')+'</g>').join(''))
 if(id==='curve')return svg(path('M104 -8Q250 100 104 208','#647787',100)+path('M104 -8Q250 100 104 208','white',3,'18 12')+path('M105 15L171 79L151 74M171 79L168 60M110 154L182 118L162 117M182 118L170 135'))
 if(id==='diamond')return road(path('M160 33Q180 74 227 100Q180 126 160 167Q140 126 93 100Q140 74 160 33ZM118 111L153 61M135 133L177 68M157 145L196 89')+[0,90,180,270].map(r=>`<g transform="rotate(${r} 160 100)">`+path('M229 81Q194 62 175 27L175 45M175 27L193 33')+'</g>').join(''))
 if(id==='flash'||id.startsWith('light')){
 const blink=id==='flash'
 return svg('<rect x="48" y="17" width="224" height="73" rx="36" fill="#314156"/>'+[90,160,230].map((x,i)=>`<circle cx="${x}" cy="53" r="27" fill="${i===(blink?1:2)?blink?'#ffca23':'#fe4256':'#607080'}"/>`).join('')+(blink?text(160,122,'黄色の灯火の点滅'): (id==='lightL'?['←','↑','']:['↑','→']).map((a,i)=>`<circle cx="${90+70*i+(id==='lightR'?35:0)}" cy="128" r="31" fill="${a?'#005495':'#536170'}"/>`+text(90+70*i+(id==='lightR'?35:0),141,a,40,'#68ffce')).join('')),blink?140:175)
 }
 if(id==='hand')return svg('<path fill="#1467a7" d="M45 180V88L72 29H201L227 88V180Z"/><path fill="#def3ff" d="M62 83L81 39H193L210 83Z"/><circle cx="172" cy="60" r="16"/><rect x="90" y="114" width="78" height="34" fill="white"/>'+path('M180 82L220 78L289 129','#18324c',10)+path('M57 103H90M180 103H214','#ff5055',11))
 const officer=(x,arm)=>`<g transform="translate(${x} 105)" stroke-linecap="round">${path('M-9 21V71M9 21V71','#253952',14)}${path(arm,'#174c87',13)}<rect x="-20" y="-29" width="40" height="61" rx="6" fill="#20548c"/><circle cy="-48" r="16" fill="#ffdbb7"/><path fill="#12375e" d="M-20-58Q0-80 20-58V-53H-20Z"/><circle cy="-60" r="4" fill="#ffc74c"/><path stroke="#243344" stroke-width="4" d="M-6-48h1m9 0h1"/></g>`
 if(id==='raised')return svg(officer(160,'M-16-22L-45-38V-78M15-20L29 23')+path('M115 27V4','#ec4949',8))
 if(id==='arms'||id==='police')return svg(officer(82,'M-65-21H65')+officer(238,id==='arms'?'M-65-21H15L25 25':'M-44 22L-15-21H15L44 22'))
 throw Error('図が未登録 '+id)
}


const packDigest='ac0648a96fd564a6c61cbf34f6e2be919531e11fd1c10478ccebcfa0a1db6fe2'
const packStorage='michitore-print-pack-v1'
const printKeys=[],printRefs=new Map()
let printFamilies=[]
function parsePack(raw){
 const {format,printSource,printFamilies}=JSON.parse(raw)
 if(format!=='michitore-1'||typeof printSource!=='string'||/[<>&]/.test(printSource))throw Error()
 const items=[],printRefs=new Map()
 let sheet,ordinal
 for(const line of printSource.trim().split('\n')){
  if(/^\d{4}$/.test(line)){sheet=line;ordinal=0;continue}
  const ref=sheet+'.'+(++ordinal)
  if(line.startsWith('=')){
   const key=printRefs.get(line.slice(1))
   if(key===undefined)throw Error(ref)
   printRefs.set(ref,key)
   continue
  }
  const [head,note,tip]=line.split('|'),space=head.indexOf(' ')
  const art=head.slice(1,space),q=head.slice(space+1),k=all.length+items.length
  const family=printFamilies.findIndex(g=>g.includes(ref))
  const topic=art&&(/^\d+$/.test(art)||['bus','pair','end','truck','park'].includes(art))?'標識':
  /点滅|信号機|手信号|合図|矢印/.test(q)?'信号と合図':
  /交差点|右折|左折|優先道路/.test(q)?'交差点':
  /歩行者|横断|歩道|通園|子ども/.test(q)?'歩行者保護':
  /追い越|通行帯|進路|通行/.test(q)?'通行方法':'運転の基本'
  printRefs.set(ref,k)
  items.push({art,q,right:Number(head[0]),note,tip,topic,unit:family<0?ref:"組"+family,html:printArt(art)})
 }
 if(items.length!==133||printRefs.size!==149)throw Error()
 return {items,printRefs,printFamilies}
}
function installPack(pack){
 if(printKeys.length)return
 printFamilies=pack.printFamilies
 pack.printRefs.forEach((v,k)=>printRefs.set(k,v))
 for(const {art,q,right,note,tip,topic,unit,html} of pack.items){
  const k=all.length+printKeys.length
  printKeys.push(k)
  qs[k]=[html,q,right,note]
  meta[k]={print:true,topic,unit,art}
  tips[k]=tip
  guides[k]=[topic,note+' '+tip,'覚え方は？',tip,/覚え|コツ/]
 }
}
function printPractice(){
 if(!printKeys.length)return printImportPanel()
 const unseen=printKeys.filter(k=>!stats[k])
 return `<article id="printCourse"><strong>仮免前 ・ 教習所プリント</strong><h2>プリントで効果測定</h2>
 <p>この端末に保存済みの${printKeys.length}問。毎回50問を出題し、45点以上で合格。</p>
 <button onclick="beginExam(false,true)">プリント模試　50問・30分</button>
 <section class="day"><small>回答済み</small><b>${printKeys.length-unseen.length} / ${printKeys.length}問</b></section>
 <progress max="${printKeys.length}" value="${printKeys.length-unseen.length}"></progress>
 ${unseen.length?`<button class="row" onclick="start(false,[${unseen.slice(0,10)}])">未回答から練習　${Math.min(10,unseen.length)}問</button>`:''}
 <button class="row" onclick="start(false,printKeys)">全問を順に練習　${printKeys.length}問</button></article>`
}

function printImportPanel(){
 return `<article><strong>この端末専用</strong><h2>教習所プリント</h2>
 <p>専用の問題ファイルを選ぶと、模試と一問一答が使えます。</p>
 <button onclick="document.getElementById('printFile').click()">プリントを読み込む</button>
 <input hidden id="printFile" type="file" accept=".json,application/json" onchange="importPrint(this)">
 <small id="printStatus" role="status">問題はこの端末のアプリ内に保存します。通信は不要です。学習記録はそのまま残ります。</small></article>`
}
async function importPrint(input){
 const file=input.files[0],status=document.getElementById('printStatus')
 if(!file)return
 input.value=''
 status.textContent='ファイルを確認しています…'
 try{
  if(file.size>200000)throw Error()
  const raw=await file.text()
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
  if(Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')!==packDigest)throw Error()
  const pack=parsePack(raw)
  try{localStorage.setItem(packStorage,raw)}catch{
   status.textContent='保存できません。端末の空き容量を確認してください。'
   return
  }
  installPack(pack)
  if(status.isConnected){
   examMenu()
   document.getElementById('printCourse').scrollIntoView({block:'center'})
  }
 }catch{
  status.textContent='専用の michitore-133.json を選んでください。記録のバックアップとは別のファイルです。'
 }
}
try{
 const saved=localStorage.getItem(packStorage)
 if(saved)installPack(parsePack(saved))
}catch{console.warn('プリントを再度読み込んでください。')}
