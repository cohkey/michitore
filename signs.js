// 画像番号は学習記録のキー。既存のクイズ番号3〜6は信号に割り当て済み。
const categories=['規制','指示','警戒','案内','補助']
const lessons=[
[0,'一時停止','停止線の直前で一度完全に止まる。停止線がなければ交差点の直前で止まるよ。','赤い逆三角形に白い「止まれ」。','徐行だけでは足りないよ。','停止線がある場合、交差点の手前の停止線の直前で一時停止する。',1],
[0,'最高速度','この例では最高速度は時速50km。','赤い輪は上限、数字は速度。','必ず50km/hで走るという指示ではないよ。','この標識は最低速度が時速50kmという意味だ。',0],
[0,'指定方向外進行禁止','この例で進める方向は直進だけ。','青い円の白矢印は進める方向。','四角い一方通行の標識と形を比べよう。','この標識では右折もできる。',0],
[0,'車両進入禁止','車両はこの向きから進入できない。','白い横棒を入口のバーに見立てよう。','反対側からも通れないとは限らないよ。','普通車はこの方向から進入できない。',1],
[0,'駐停車禁止','この例では8時から20時まで駐車も停車も禁止。','赤い線が2本なら駐車と停車の両方。','時間外でもほかの禁止規定は有効だよ。','昼12時なら人を降ろすための停車ができる。',0],
[0,'駐車禁止','この例では8時から20時まで駐車禁止。','斜線1本は駐車の禁止。','停車も禁止する赤い×印と区別しよう。','この標識だけで駐車と停車の両方を禁止している。',0],
[1,'横断歩道','ここが横断歩道であることを示す。','歩く人の足元の白線が目印。','黄色いひし形の警戒標識とは役割が違うよ。','この標識は横断歩道の位置を示す。',1],
[1,'停止線','停止する場合の位置を示す。','白い横棒を道路上の線に重ねよう。','一時停止の義務と止まる位置は別。','この標識だけで常に一時停止が必要になる。',0],
[2,'十形道路交差点あり','この先に十字形の交差点がある。','十字の形を上から見た道路として読もう。','どちらが優先かはこの図だけでは決まらないよ。','この先に十字形の交差点がある。',1],
[2,'踏切あり','この先に踏切があることを知らせる。','黄色の中に電車の絵。','駅の場所を示す案内ではないよ。','この標識は駅の入口を示す。',0],
[2,'信号機あり','この先に信号機があることを知らせる。','黄色いひし形は先の状況を予告するよ。','絵の信号の色で進んでよいかは判断できないよ。','前方に信号機があることを知らせている。',1],
[2,'すべりやすい','この先に滑りやすい路面がある。','車の後ろの曲がった跡はスリップの跡。','連続カーブを示す絵とは違うよ。','この標識は連続カーブだけを知らせている。',0],
[3,'駐車場','駐車場の場所を案内する。','Parking の頭文字のP。','青い四角に白いPの「駐車可」と配色を比べよう。','この標識は駐車場を案内している。',1],
[3,'非常電話','非常時に使う電話の位置を案内する。','受話器の下の文字にも注目。','携帯電話の使用許可を示すものではないよ。','この標識は非常電話の場所を示す。',1],
[4,'距離・区域（この先）','本標識が示す場所が100m先にある。','「この先」はそこまでの距離。','今から100mの区間という意味とは違うよ。','本標識の内容がここから100mの区間に適用される。',0],
[4,'日・時間','本標識の時間帯を示す。この例では8時から20時まで。','左が開始、右が終了。','20分間という意味ではないよ。','この表示では午後7時は時間帯に含まれる。',1],
[1,'軌道敷内通行可','自動車が路面電車の軌道敷内を通行できることを示す。','車の下のレールが目印。','路面電車の通行を妨げてはいけないよ。','この標識は自動車の軌道敷内の通行を禁止する。',0],
[2,'動物が飛び出すおそれあり','動物が道路に飛び出す危険を知らせる。','跳びはねる動物は飛び出しの合図。','動物園の案内ではないよ。','動物の飛び出しに注意する場所を示す。',1],
[4,'距離・区域（ここから）','本標識の対象区間はここから50m。','「ここから」がスタート地点。','50m先から始まるという読み方に注意。','この場所から50mの区間を示す。',1],
[0,'徐行','すぐに停止できる速度で進む。','逆三角形の青い文字に注目。','一律の速度の数字で決まるものではないよ。','徐行とは必ず時速10kmで走ることだ。',0]
]
const quizId=id=>id<3?id:id+4
const signId=k=>k<3?k:k>=7&&k<24?k-4:null
const learned=new Set(JSON.parse(localStorage.getItem('michi-known')||'[]'))
let group='',filter='',query='',deck=[]
function signImage(id,alt=''){
 return `<img class="sign-img" src="signs/${id}.png" alt="${alt}">`
}
function buildSigns(){
 lessons.forEach(([type,name,rule,tip,trap,q,right],id)=>{
  const k=quizId(id)
  qs[k]=[signImage(id),q,right,rule]
  guides[k]=[name,rule+' '+trap,'覚え方は？',tip,/覚え|コツ/]
  tips[k]=tip
 })
}
let sortSigns='標識順'
function book(){
 clearInterval(timer)
 document.querySelector('#badge').textContent='標識学習'
 app.innerHTML=`<section><h2>標識図鑑</h2><small>覚えた ${learned.size} / ${lessons.length}</small></section>
 <progress max="${lessons.length}" value="${learned.size}"></progress>
 <input type="search" aria-label="標識を検索" placeholder="名称やキーワードで検索" oninput="query=this.value;grid()">
 <section class="filters"><select aria-label="分類" onchange="group=this.value;grid()"><option value="">全分類</option>${categories.map(c=>'<option>'+c+'標識</option>').join('')}</select>
 <select aria-label="学習状況" onchange="filter=this.value;grid()"><option value="">すべて</option><option>未習得</option><option>覚えた</option><option>お気に入り</option><option>要復習</option></select></section>
 <select aria-label="標識の並び順" onchange="sortSigns=this.value;grid()"><option>標識順</option><option>重要度順</option><option>苦手順</option><option>未習得順</option></select>
 <div id="grid"></div><footer><small>要復習にはクイズの不正解と「わからない」が入るよ。</small></footer>`
 app.querySelector('input').value=query
 const selects=app.querySelectorAll('select')
 selects[0].value=group;selects[1].value=filter;selects[2].value=sortSigns
 grid();scrollTo(0,0)
}
function grid(){
 deck=lessons.map((_,id)=>id).filter(id=>{
  const [type,name,rule]=lessons[id],k=quizId(id)
  return (!group||categories[type]+'標識'===group)&&
   (name+rule).normalize('NFKC').includes(query.trim().normalize('NFKC'))&&
   (!filter||({'覚えた':learned.has(id),'未習得':!learned.has(id),'お気に入り':stars.has(k),'要復習':pending.has(k)})[filter])
 })
 const rank=id=>{
  const k=quizId(id),[n,r]=stats[k]||[0,0]
  if(sortSigns==='重要度順')return meta[k].core?-1:0
  if(sortSigns==='未習得順')return Number(learned.has(id))
  if(sortSigns==='苦手順')return (pending.has(k)?-2:0)+(n?r/n:1.1)
  return id
 }
 deck.sort((a,b)=>rank(a)-rank(b))
 document.querySelector('#grid').innerHTML=deck.map(id=>`<button onclick="card(${id})">${signImage(id)}${lessons[id][1]}<small>${meta[quizId(id)].core?'重点 ・ ':''}${stars.has(quizId(id))?'★ ':''}${pending.has(quizId(id))?'要復習':learned.has(id)?'✓ 覚えた':'未習得'}</small></button>`).join('')||'<p>該当する標識はないよ。</p>'
}
function cardContent(id){
 const [type,name,rule,tip,trap]=lessons[id],k=quizId(id)
 return ` <article><section><strong>${categories[type]}標識</strong><button class="star" aria-label="お気に入り" onclick="star(this,${k})">${stars.has(k)?'★':'☆'}</button></section>
 ${signImage(id,name)}<h2>${name}</h2><p>${rule}</p>
 <aside class="ok"><b>覚え方</b><p>${tip}</p></aside><aside><b>間違えやすいポイント</b><p>${trap}</p></aside></article>`
}
function card(id){
 const k=quizId(id),pos=deck.indexOf(id)
 app.innerHTML=`<section><button class="brand" onclick="book()">‹ 図鑑</button><small>${pos+1} / ${deck.length}</small></section>
 ${cardContent(id)}
 <button onclick="start(false,[${k}])">関連クイズに挑戦 →</button>
 <section class="tiles"><button aria-pressed="${learned.has(id)}" onclick="toggleKnown(${id})">${learned.has(id)?'✓ 覚えた':'覚えた'}</button>
 <button onclick="${pos+1<deck.length?'card('+deck[pos+1]+')':'book()'}">${pos+1<deck.length?'次の標識 →':'図鑑へ戻る'}</button></section>`
 scrollTo(0,0)
}
function toggleKnown(id,button){
 if(learned.has(id))learned.delete(id);else learned.add(id)
 localStorage.setItem('michi-known',JSON.stringify([...learned]))
 if(button){
  button.setAttribute('aria-pressed',learned.has(id))
  button.textContent=learned.has(id)?'✓ 覚えた':'覚えた'
 }else card(id)
}
