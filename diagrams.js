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
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const person=(x,y)=>`<g transform="translate(${x} ${y})">${line('M-6 14L0 0L6 14M-9-2H9','#18344d',4)}${dot(0,-2,8,'#c44e30')}${dot(0,-11,6,'#773b20')}</g>`
 switch(art){
 case 'cross':
  s=box(90,0,160,200,road)+zebra+line('M170 80V200','white',2,'9 6')+car(130,139)+person(68,56)+route('M82 54H120',yellow)+txt(45,104,'渡る人')+txt(293,142,'停止')
  caption='歩道で渡ろうとしている段階で、手前に止まる'
  break
 case 'edge':
  s=box(0,100,340,100,road)+box(0,51,340,45,'#b7cbc8')+box(118,0,98,51,'#91adae')+txt(167,27,'店舗入口')+txt(41,80,'歩道')+person(245,72)+route('M229 73H185',yellow)+car(160,130)+txt(254,143,'ここで停止','white')+line('M0 172H340','white',2,'12 7')
  caption='車の先端が歩道に入る前に止まり、左右を確認'
  break
 case 'walk':case 'bike':{
  const bike=art==='bike'
  s=box(60,0,220,200,road)+car(171,125)+route('M171 100V38')+line('M97 115v20m0-10h58m0-10v20',yellow,3)+txt(124,157,'横の間隔',yellow)
  s+=bike?line('M83 104v42','#172538',6)+dot(83,124,10,yellow)+line('M69 115h28',yellow,4)+route('M83 97V62',yellow)+box(66,0,35,47,'#9cb3c5',5)+txt(142,25,'駐車車両','white'):person(83,124)+txt(102,72,'歩行者','white')
  caption=bike?'駐車車両を避けて自転車が右へ出る可能性も考える':'間隔が取れないときは徐行。無理に並ばない'
  break
 }
 case 'circle':
  s=box(142,0,56,200,road)+box(0,72,340,56,road)+dot(170,100,77,road)+dot(170,100,40,'#a3d6c1')+txt(170,105,'中央島')+route('M118 74A58 58 0 0 1 198 49')+route('M228 100A58 58 0 0 1 152 155')+car(108,100,0,yellow)+'<g transform="translate(155 186) scale(.58)">'+car(0,0)+'</g>'+txt(50,38,'時計回り')+txt(263,180,'入る前に譲る')
  caption='黄色は環道内の車。緑の自車から見て島は右側'
  break
 case 'rescue':
  s=v+h+car(137,174)+car(180,153,0,'white')+line('M172 155h16m-8-8v16','#c03646',5)+route('M180 129V26',yellow)+txt(63,170,'左に寄せる')+txt(63,190,'一時停止')+txt(275,173,'緊急車両')
  caption='交差点の手前で止まれる場合。中央を空ける'
  break
 case 'side':
  s=box(48,0,244,200,road)+line('M145 0V200','white',3,'14 7')+car(96,150)+route('M96 126V40')+car(225,44,180,yellow)+route('M225 68V151',yellow)+txt(183,100,'中央線','white')
  caption='道路の中央線が片寄っていても、左側を基準に走る'
  break
 case 'slow':
  s=v+h+box(8,152,110,48,'#809599',4)+box(222,152,110,48,'#809599',4)+txt(64,181,'建物')+txt(277,181,'建物')+car(147,174)+car(45,75,90,yellow)+route('M69 75H118',yellow)+line('M147 163L118 152L8 110',yellow,2,'5 4')
  caption='交通整理がなく優先道路でもない場合。建物の陰に注意'
  break
 case 'exit':
  s=v+line('M0 62H340M0 99H340',road,9)+line('M0 62H340M0 99H340','#a3b8bf',3)+car(146,23,0,yellow)+car(146,162)+line('M123 131H169','white',5)+txt(57,31,'前車が停止')+txt(275,48,'空きが不足')+line('M171 51H227','#aa4a25',2)+txt(63,166,'手前で待つ')
  caption='前車と線路の間に自車の後部まで収まらない例'
  break
 case 'space':
  s=box(0,46,340,115,road)+car(165,64,90)+line('M164 80V160m-9-80h18m-18 80h18',yellow,3)+txt(242,125,'原則3.5m以上',yellow)+txt(168,30,'進行方向 →')+txt(170,186,'駐車車両の右側に残る幅')
  break
 case 'night':
  s=box(0,26,340,148,'#192e48')+line('M0 100H340','#c4d4de',2,'12 7')+'<path d="M65 51L182 30V93L65 75Z M272 124L163 104V166L272 151Z" fill="#ffeaa6" opacity=".72"/>'+car(44,64,90)+car(294,137,-90,yellow)+txt(173,18,'自車は下向きに切替')+txt(236,193,'← 対向車')
  caption='対向車の目に強い光が入らないようにする'
  break
 case 'curve':
  s=line('M114 200V133Q114 58 194 58H340',road,94)+line('M114 200V133Q114 58 194 58H340','white',2,'9 7')+car(90,170)+route('M90 146Q90 34 192 34H270')+route('M113 65L56 20',yellow)+txt(43,87,'外側')+txt(237,161,'手前で減速')
  caption='緑は進路、黄色は外へふくらむ方向'
  break
 case 'focus':
  s=h+car(43,100,90)+car(289,100,90)+line('M70 90v20m0-10h192m0-10v20',yellow)+txt(166,86,'10m',yellow)+txt(49,33,'脇見開始')+txt(286,33,'1秒後')+txt(167,179,'時速36kmで走行中')
  caption='視線を外した1秒間に進む距離'
  break
 case 'load':
  s=box(70,60,200,86,road,14)+box(86,66,27,74,'#9cb3c5',6)+box(227,66,27,74,'#9cb3c5',6)+box(50,84,240,39,yellow,4)+txt(170,109,'荷物 4.8m')+line('M70 51V33H270V51M50 127V157H70V149M270 149V157H290V127',road,2)+txt(170,23,'車長 4m')+txt(61,181,'0.4m')+txt(279,181,'0.4m')
  caption='長さの上限まで積む例。前後の突出を別々に測る'
  break
 case 'shift':
  s=box(125,10,90,180,road,18)+['P','R','N','D'].map((t,j)=>box(149,17+j*42,42,36,j===1?yellow:j===3?green:'#d7e3ea',8)+txt(170,40+j*42,t)+txt(j%2?264:75,40+j*42,['駐車','後退','中立','前進'][j])).join('')
  caption='シフト表示の一例。実際の車の表示を確認する'
  break
 case 'flash':
  s=[['#ff6767','赤点滅','一時停止'],['#ffd450','黄点滅','周囲に注意']].map(([c,t,u],j)=>{
   const x=85+170*j
   return dot(x,80,42,'#213749')+dot(x,80,30,c)+txt(x,22,t)+txt(x,167,u)+line('M'+(x-56)+' 80h9m94 0h9M'+x+' 127v12',road,3)
  }).join('')
  caption='普通車の場合。点灯とは意味が異なる'
  break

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
