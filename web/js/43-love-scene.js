// V0.22 PR B: the story scenes, the picture book and the sentences to practise again. A scene is a full window: the place,
// the friend from the knees up and the dialogue box. Nothing is saved before the last line, so leaving costs nothing.
// Chapter n of person d is the rows t<n>a, t<n>b (answered) and t<n>z (closing line) of 41-love-lines.js.
const loveChapterHearts=[1]                       // chapter 1; PR C adds chapters 2 and 3
const loveChapterNames=['เจอกันครั้งแรก']
let loveScene=null
const loveSeen=(d,n)=>(s.love?.chap[d]||0)>=n

function loveChapterButton(d){
 const n=1,need=loveChapterHearts[n-1]
 if(loveSeen(d,n))return `<button class="soft" onclick="loveStart(${d},${n})">ตอน ${n} · ${loveChapterNames[n-1]} ✓ ดูซ้ำ</button>`
 if(love().hearts[d]<need)return `<button class="soft" disabled>${pic(32,'inline')} ตอน ${n} เปิดเมื่อมี ${need} หัวใจ</button>`
 return `<button class="primary pink" onclick="loveStart(${d},${n})">${pic(29,'inline')} ตอน ${n} · ${loveChapterNames[n-1]}</button>`
}
function loveStart(d,n){
 const seen=loveSeen(d,n)
 if(!seen&&love().hearts[d]<loveChapterHearts[n-1])return meet(d)
 if(!seen&&!loveFree2(d))return msg('วันนี้ดูตอนใหม่ของ '+lovers[d].name+' แล้ว พรุ่งนี้มาต่อนะ')
 loveScene={d,n,i:0,replay:seen}
 loveStep()
}
const loveFree2=d=>quotaLeft('chap'+d)>0           // one new chapter per person per real day
const loveScenePage=(d,n,html)=>{
 show(lovers[d].art,lovers[d].name+' · ตอน '+n,`<div class="loveSceneArt" style="background-image:url(${art['place'+d%4]})"><span class="loveActor">${pic(lovers[d].art)}</span></div><div class="chat loveBox">${html}</div>`,'',true)
 panel.classList.add('loveFull')
 speakAs=loveVoice(d)
}
function loveStep(){
 const {d,n,i}=loveScene,code=n+'ab'[i],row=lovers[d]['t'+(i<2?code:n+'z')]
 const line=bubble(row[0],row[1],loveHas(d,row[0]))
 if(i<2){
  const scene=loveScene
  loveTask=loveTurn(row,()=>{if(loveScene!==scene||scene.i!==i)return;scene.i++;loveStep()},d+':'+code)
  loveScenePage(d,n,line+loveAnswer()+warning+`<button class="link" onclick="meet(${d})">ออกจากตอน (ครั้งหน้าเริ่มใหม่)</button>`)
 }else{
  loveTask=null
  loveScenePage(d,n,line+`<button class="primary pink" onclick="loveFinish()">จบตอน</button>`)
 }
 if(s.auto)play()
}
function loveFinish(){
 const scene=loveScene
 if(!scene||scene.i<2)return
 loveScene=null
 const {d,n,replay}=scene,l=love()
 let gain=0
 if(!replay&&!loveSeen(d,n)){
  quotaTake('chap'+d)
  l.chap[d]=n
  gain=grantXp('love:'+d+'-'+n,30)
  save();ring()
 }
 if(replay)return loveAlbum()
 show(33,'จบตอน '+n+' แล้ว!',`<div class="loveDone" inert>`+couple(d)+`<div class="center">${loveMeter(d)}${xpChip(gain)}</div>
 ${l.path[d]?'':`<p class="title">อยากเป็นอะไรกับ ${lovers[d].name}? เปลี่ยนใจได้ตลอด</p>`}${lovePaths(d)}
 <button class="soft" onclick="loveAlbum()">ดูสมุดภาพ</button>${goBack(d,'กลับ')}</div>`)
 // A double tap on "end of chapter" must not press what appears under the finger.
 setTimeout(()=>$('.loveDone')?.removeAttribute('inert'),450)
}

function loveAlbum(){
 const l=love()
 const pages=lovers.map((p,d)=>{
  const dated=l.adult&&s.dates.includes(d)
  if(!l.chap[d]&&!dated)return ''
  return `<div class="card row">${pic(p.art,'friend')}<div><h3>${p.name}</h3>${l.chap[d]?`<button class="soft" onclick="loveStart(${d},1)">ดูซ้ำ ตอน 1</button>`:''}${dated?`<small>เคยเดต · ${locals[d][5]}</small>`:''}</div></div>`
 }).join('')
 show(29,'สมุดภาพ',(pages||'<p class="title">ยังไม่มีภาพ ดูตอนแรกได้เมื่อมี 1 หัวใจ</p>')+'<button class="soft" onclick="social()">ดูเพื่อนทุกคน</button>')
}

// ---- Sentences answered wrong (in a talk or a scene) wait here until answered right once. Saved as "person:row".
const loveToReview=()=>s.love?.review||[]
const loveReviewButton=()=>loveToReview().length?`<button class="primary pink" onclick="loveReview()">ทบทวนประโยคกับเพื่อน · ${loveToReview().length}</button>`:''
function loveReview(){
 const list=loveToReview()
 if(!list.length)return show(33,'ทบทวนประโยค','<h3 class="title">ทบทวนครบแล้ว</h3><button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>')
 const id=list[0],[d,code]=id.split(':'),row=lovers[+d][/^\d/.test(code)?'t'+code:code]
 if(!row){s.love.review=list.slice(1);save();return loveReview()}       // a row of a later version
 loveTask=loveTurn(row,()=>{
  s.love.review=loveToReview().filter(x=>x!==id);save();ring()
  const left=s.love.review.length
  show(33,'ตอบถูกแล้ว!',bubble(row[0],row[1],loveHas(+d,row[0]))+`<div class="card">✓ <b lang="en">${safe(row[2])}</b></div>
  ${left?`<button class="primary" onclick="loveReview()">ประโยคต่อไป (${left})</button>`:'<p class="title">ทบทวนครบทุกประโยคแล้ว</p>'}<button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>`)
  speakAs=loveVoice(+d)
 })
 show(31,'ทบทวนประโยคกับเพื่อน',bubble(row[0],row[1],loveHas(+d,row[0]))+loveAnswer()+warning+'<button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>','<span class="chip">เหลือ '+list.length+'</span>')
 speakAs=loveVoice(+d)
 if(s.auto)play()
}
