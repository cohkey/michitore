// Overhead diagrams. Cars point up at rotation 0. Distances are schematic.
function courseFigure(page,sign){
 const {art,title}=page
 if(art.startsWith('sign')){
  const ids=sign===null?lessons.flatMap(([t],i)=>t===Number(art.at(-1))?[i]:[]).slice(0,2):[sign]
  return ids.map(i=>`<figure>${signImage(i,lessons[i][1])}<figcaption><strong>${lessons[i][1]}</strong>　${lessons[i][2]}<br>${lessons[i][3]}</figcaption></figure>`).join('')
 }
 if(art.includes('→'))return '<div class="steps">'+art.split('→').map(s=>'<b>'+s+'</b>').join('')+'</div>'
 const green='#69e1c1',yellow='#ffd27c',road='#46596c'
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
 const line=(d,c='white',w=3,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`
 const txt=(x,y,t,c='#14324a')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-weight="700" font-size="14">${t}</text>`
 const car=(x,y,r=0,c=green)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-12" y="-21" width="24" height="42" rx="6" fill="${c}" stroke="#15283b"/><path fill="#244460" d="M-10-12H10L8-5H-8ZM-8 9H8L10 14H-10Z"/><path stroke="white" stroke-width="3" d="M-9-18h6m6 0h6"/></g>`
 const route=(d,c=green)=>`<path d="${d}" stroke="${c}" stroke-width="4" marker-end="url(#arr${art}${c.slice(1)})" fill="none"/>`
 const marker=c=>`<marker id="arr${art}${c.slice(1)}" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path fill="${c}" d="M0 0L5 2.5 0 5Z"/></marker>`
 const h=box(0,52,340,96,road),v=box(122,0,96,200,road)
 const lanes=box(90,0,160,200,road)+line('M170 0V200','white',2,'10 7')
 const zebra=Array.from({length:8},(_,n)=>box(96+n*19,38,12,30,'white')).join('')
 let s='',caption='',interaction=''
 switch(art){
 case 'stop':
  s=box(0,54,340,68,road)+line('M0 106H340','white',2,'12 9')
  ;[36,148,300].forEach((x,j)=>s+=car(x,82,90,j===2?green:'#e9f6ff')+txt(x,34,['危険発見','効き始め','停止'][j])+line('M'+x+' 104V158',road,2,'4 4'))
  s+=line('M36 140H148','#af6106',5)+line('M148 140H300','#007361',5)+txt(92,178,'空走距離','#904600')+txt(224,178,'制動距離','#006853')
  caption='同じ車の位置を、時間を追って表示'
  interaction=`<div class="experiment"><label>時速 <output>36</output> kmで1秒進むと
   <input type="range" value="36" min="18" max="90" step="9" oninput="showReaction(this)" aria-label="時速"></label>
   <div><i style="width:40%"></i></div>
   <small aria-live="polite">約10m進みます（反応時間を1秒と仮定）。</small></div>`

  break
 case 'energy':
  s=txt(170,31,'同じ条件での制動距離')+txt(52,79,'速度 1倍')+box(102,60,52,28,'#13765e',6)+txt(180,80,'1倍')+txt(52,137,'速度 2倍')+box(102,118,208,28,'#13765e',6)+txt(207,138,'約4倍','white')
  break
 case 'gap':
  s=h+car(50,100,90)+car(285,100,90,yellow)+line('M75 89v22m0-11h185m0-11v22')+txt(166,85,'車間距離','white')+txt(52,35,'自車 →')+txt(285,35,'前車 →')
  break
 case 'left':case 'width':case 'priority':
  s=v+(art==='width'?box(0,34,340,118,road):h)+car(146,176)+route('M146 153V139')
  if(art==='width')s+=car(290,117,-90,yellow)+route('M267 117H195',yellow)
  else s+=car(51,76,90,yellow)+route('M74 76H178',yellow)
  if(art==='priority')s+=line('M0 100H340','white',3,'14 7')
  s+=txt(62,23,art==='left'?'左から来る車':art==='width'?'広い交差道路':'中央線が続く')+txt(270,183,'自車は譲る')
  break
 case 'turn':case 'across':case 'inside':
  s=v+h+car(art==='inside'?144:159,175)
  if(art==='inside')s+=route('M144 150V138 Q144 107 86 107H38')+line('M131 153Q130 129 85 129H42',yellow,4,'6 4')+txt(61,28,'前輪は外側')+txt(58,182,'後輪は内側')
  else{
   s+=route('M159 151Q159 77 236 77H310')
   if(art==='turn')s+=route('M126 186V157Q126 139 100 139H32',yellow)+txt(58,180,'左折')+txt(283,26,'右折')
   else s+=car(194,25,180,yellow)+route('M194 48V174',yellow)+txt(62,28,'対向直進')+txt(282,181,'右折は待つ')
  }
  break
 case 'hidden':
  s=box(90,0,160,200,road)+zebra+car(126,94,0,yellow)+car(202,162)+route('M202 139V101')+line('M171 92h60',yellow,5)+txt(45,105,'停止車')+txt(289,95,'止まる')+'<circle cx="109" cy="54" r="9" fill="#ae3440"/>'
  caption='赤い点は停止車の陰にいる歩行者'
  break
 case 'lanes':case 'change':case 'pass':
  s=lanes+car(130,174)+txt(44,31,'進行 ↑')
  if(art==='lanes')s+=line('M170 0V200',yellow,5)+txt(45,98,'黄実線')+route('M130 149V28')+route('M209 176V28')+txt(294,90,'変更')+txt(294,111,'禁止')
  if(art==='change')s+=car(210,173,0,yellow)+route('M130 151C130 90 210 120 210 40')+txt(290,162,'後続車')
  if(art==='pass')s+=car(130,94,0,yellow)+route('M130 151C130 120 210 156 210 110V70C210 34 130 74 130 15')+txt(294,98,'追越し')
  break
 case 'blind':
  s=box(64,0,212,200,road)+'<path fill="#ffd27c" opacity=".75" d="M154 97L71 129V181ZM186 97L269 129V181Z"/>'+car(170,89)+route('M170 64V20')+txt(170,190,'斜め後ろ','white')
  caption='黄色は見落としやすい方向の例。範囲は車種で変わります'
  break
 case 'rail':
  s=v+line('M0 52H340M0 88H340',road,8)+line('M0 52H340M0 88H340','#c0cad0',3)+line('M123 123H169','white',5)+car(146,155)+txt(58,119,'停止線')+txt(278,26,'出口の空き')+txt(58,25,'左右を確認')
  break
 case 'merge':
  s=box(0,91,340,74,road)+line('M0 31H96Q200 31 245 128',road,54)+line('M0 92H221','white',2,'12 6')+car(45,31,90)+car(295,130,90,yellow)+route('M70 31C190 31 155 130 243 130')+txt(265,25,'加速車線')+txt(85,138,'本線 →','white')
  break
 case 'ban':case 'zone':
  s=h+Array.from({length:6},(_,i)=>box(198,56+i*15,32,9,'white')).join('')+car(39,100,90)+txt(215,32,'横断歩道')+line('M90 169H198M90 161V177M198 161V177','#a75d05',3)+txt(144,194,art==='ban'?'手前30m':'5m')
  if(art==='zone')s+=line('M230 169H338M230 161V177M338 161V177','#a75d05',3)+txt(284,194,'5m')
  caption=art==='ban'?'横断歩道上と手前での追越しは禁止':'横断歩道上と両側の範囲で駐停車禁止'
  break
 case 'lights':
  s=box(30,30,280,85,'#22344b',42)+['#41d6ac','#ffd450','#ff686c'].map((c,i)=>`<circle cx="${80+i*90}" cy="72" r="29" fill="${c}"/>`+txt(80+i*90,151,['進める','原則停止','停止'][i])).join('')
  caption='各色が単独で点灯したときの意味'
  break
 default:throw Error(art)
 }
 return `<figure><svg viewBox="0 0 340 200" role="img" aria-label="${title} ${caption}"><defs>${marker(green)}${marker(yellow)}</defs>${s}</svg>${caption?'<figcaption>'+caption+'</figcaption>':''}</figure>${interaction}`
}
function showReaction(input){
 const panel=input.closest('.experiment')
 panel.querySelector('output').textContent=input.value
 panel.querySelector('i').style.width=input.value/90*100+'%'
 panel.querySelector('small').textContent='約'+Number((input.value/3.6).toFixed(1))+'m進みます（反応時間を1秒と仮定）。'
}
