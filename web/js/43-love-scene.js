// V0.22 PR B: the story scenes, the picture book and the sentences to practise again. A scene is a full window: the place,
// the friend from the knees up and the dialogue box. Nothing is saved before the last line, so leaving costs nothing.
// Chapter n of person d is the rows of loveCodes(): lines to answer, then a closing line, all in 41-love-lines.js. Chapter 3
// has two endings: R asks the player to be a partner (needs the age check), F is the friend's one.
const loveChapterHearts=[1,3,5]
const loveChapterNames=['เจอกันครั้งแรก','เรื่องในใจ','คนพิเศษ']
const loveEndBit={F:1,R:2}
let loveScene=null
const loveCodes=(n,kind)=>kind==='R'?['R1','R2','Rz']:kind==='F'?['F1','Fz']:[n+'a',n+'b',n+'z']
const loveRow=(d,code)=>lovers[d][/^\d/.test(code)?'t'+code:code]
const loveKind=(d,n)=>n<3?'':loveRomance(d)?'R':'F'
const loveChapterName=(n,kind)=>kind==='F'?'เพื่อนสนิท':loveChapterNames[n-1]
const loveSeen=(d,n,kind='')=>n<3?(s.love?.chap[d]||0)>=n:!!((s.love?.end[d]||0)&loveEndBit[kind])
const loveTaken=d=>love().partner>=0&&!lovePartner(d)          // the player already has another partner
const loveReady=(d,n)=>love().hearts[d]>=loveChapterHearts[n-1]&&love().chap[d]>=n-1

// The next chapter of this person. After parting, the partner ending can be played again to be together again.
function loveChapterButton(d){
 const l=love(),n=Math.min(3,l.chap[d]+1),kind=loveKind(d,n),need=loveChapterHearts[n-1],name=`ตอน ${n} · ${loveChapterName(n,kind)}`
 const seen=loveSeen(d,n,kind),album=l.chap[d]?`<button class="soft" onclick="loveAlbum()">ดูตอนเก่าในสมุดภาพ</button>`:''
 if(seen&&(kind==='F'||lovePartner(d)))return album
 if(l.hearts[d]<need)return `<button class="soft" disabled>${pic(32,'inline')} ตอน ${n} เปิดเมื่อมี ${need} หัวใจ</button>`+album
 if(kind==='R'&&loveTaken(d))return `<button class="soft" onclick="loveBusy(${d})">${name} · คุยกับ ${lovers[l.partner].name} ก่อน</button>`+album
 if(!seen&&!loveFree2(d))return `<button class="soft" disabled>${name} · ดูได้พรุ่งนี้</button>`+album
 return `<button class="primary pink" onclick="loveStart(${d},${n})">${pic(29,'inline')} ${name}${seen?' · กลับมาคบกัน':''}</button>`+album
}
// album=true only shows a chapter again: it never changes who the partner is.
function loveStart(d,n,kind=loveKind(d,n),album=false){
 const l=love(),seen=loveSeen(d,n,kind),replay=seen&&(album||kind!=='R'||lovePartner(d))
 if(kind==='R'&&!l.adult||album&&!seen)return meet(d)
 if(!replay){
  if(!loveReady(d,n)||kind==='R'&&!loveRomance(d))return meet(d)
  if(kind==='R'&&loveTaken(d))return loveBusy(d)
  if(!seen&&!loveFree2(d))return msg('วันนี้ดูตอนใหม่ของ '+lovers[d].name+' แล้ว พรุ่งนี้มาต่อนะ')
 }
 loveScene={d,n,kind,i:0,replay}
 loveStep()
}
const loveFree2=d=>quotaLeft('chap'+d)>0           // one new chapter per person per real day
const loveScenePage=(d,n,html,mood=1)=>loveStage(d,lovers[d].name+' · ตอน '+n,html,mood?loveFace(d,mood):null,mood?undefined:'scene'+lovers[d].name)
// The big portraits of 39-love-art.js: 1 calm, 2 happy and a little shy. Without them the small figure is used.
const loveFace=(d,mood=1)=>art['love'+lovers[d].name+mood]?'love'+lovers[d].name+mood:lovers[d].art
// face and place replace the friend and the friend's place (the wedding uses both). No face: the friend is in the picture.
function loveStage(d,title,html,face=loveFace(d),place='place'+d%4){
 show(face===7?7:lovers[d].art,title,`<div class="loveSceneArt${face===null?' whole':''}" style="background-image:url(${art[place]})">${face===null?'':`<span class="loveActor">${pic(face)}</span>`}</div><div class="chat loveBox">${html}</div>`,'',true)
 panel.classList.add('loveFull')
 speakAs=loveVoice(d)
}
function loveStep(){
 const scene=loveScene,{d,n,kind,i}=scene,codes=loveCodes(n,kind),code=codes[i],row=loveRow(d,code),asks=code==='R2'
 const line=bubble(row[0],row[1],loveHas(d,row[0]))
 if(i<codes.length-1){
  loveTask=loveTurn(row,()=>{if(loveScene!==scene||scene.i!==i)return;scene.i++;loveStep()},d+':'+code)
  if(asks)loveTask.refuse=loveNotYet
  loveScenePage(d,n,line+loveAnswer()+warning+(asks?'<button class="soft" onclick="loveNotYet()">ยังไม่พร้อม</button>':'')+`<button class="link" onclick="meet(${d})">ออกจากตอน (ครั้งหน้าเริ่มใหม่)</button>`,asks?2:1)
  if(asks)loveHold('.loveBox')
 }else{
  loveTask=null
  loveScenePage(d,n,line+`<button class="primary pink" onclick="loveFinish()">จบตอน</button>`,kind==='R'&&art['scene'+lovers[d].name]?0:2)
 }
 if(s.auto)play()
}
// A double tap must not press what appears under the finger.
function loveHold(where){
 const box=$(where)
 box.setAttribute('inert','')
 setTimeout(()=>box.removeAttribute('inert'),450)
}
// "Not ready yet": a kind answer, nothing is lost and the chapter stays open.
function loveNotYet(){
 const scene=loveScene
 if(!scene||scene.kind!=='R')return
 const d=scene.d
 loveScene=loveTask=null
 loveShow(d,lovers[d].name,bubble(...lovePart[1],loveHas(d,lovePart[1][0]))+`<div class="center">${loveMeter(d)}</div><p class="title">ไม่เป็นไรเลย หัวใจอยู่ครบ พร้อมเมื่อไรค่อยเล่นตอนนี้ใหม่</p>${goBack(d,'กลับ')}`)
 if(s.auto)play()
}
function loveFinish(){
 const scene=loveScene
 if(!scene||scene.i<loveCodes(scene.n,scene.kind).length-1)return
 loveScene=null
 const {d,n,kind,replay}=scene,l=love()
 if(replay)return loveAlbum()
 // The save may have changed since the scene began (a restored file), so the conditions are checked again.
 if(!loveReady(d,n)||kind==='R'&&!loveRomance(d))return meet(d)
 if(kind==='R'&&loveTaken(d))return loveBusy(d)
 let gain=0
 if(!loveSeen(d,n,kind)){
  quotaTake('chap'+d)
  if(n<3)l.chap[d]=n
  else l.end[d]|=loveEndBit[kind]
  gain=grantXp('love:'+d+'-'+n,30)
 }
 if(kind==='R'&&!lovePartner(d)){
  l.partner=d;l.tie=l.prep=l.ring=l.wed=0
  quotaTake('heart'+d);friendBadge()                // the bond starts to grow on the next real day
 }
 save();ring()
 const p=lovers[d]
 show(33,kind==='R'?'เป็นแฟนกันแล้ว!':'จบตอน '+n+' แล้ว!',`<div class="loveDone">`+couple(d,kind==='R')+`<div class="center">${loveMeter(d)}${xpChip(gain)}</div>
 ${kind==='R'?`<p class="title">ตอนนี้คุณกับ ${p.name} เป็นแฟนกัน</p>${loveWarmBar(d)}`:kind==='F'?`<p class="title">คุณกับ ${p.name} เป็นเพื่อนสนิทกันแล้ว</p>`:''}
 ${n===1?(l.path[d]?'':`<p class="title">อยากเป็นอะไรกับ ${p.name}? เปลี่ยนใจได้ตลอด</p>`)+lovePaths(d):''}
 <button class="soft" onclick="loveAlbum()">ดูสมุดภาพ</button>${goBack(d,'กลับ')}</div>`)
 loveHold('.loveDone')
}

// ---- One partner at a time, and parting kindly. Hearts, chapters and the picture book stay; only the bond starts again.
function loveBusy(d){
 const now=love().partner
 if(now<0)return meet(d)
 show(29,'คุยกันก่อนนะ',`${couple(now)}<p class="title">ตอนนี้คุณเป็นแฟนกับ ${lovers[now].name} คบได้ครั้งละ 1 คน<br>ถ้าอยากเริ่มกับ ${lovers[d].name} ให้คุยกับ ${lovers[now].name} ก่อน</p>
 <button class="primary" onclick="meet(${now})">ไปหา ${lovers[now].name}</button><button class="soft" onclick="lovePath(${d},1)">เป็นเพื่อนกับ ${lovers[d].name}</button>${goBack(d,'กลับ')}`)
}
function loveLeave(d,step=0){
 const l=love(),p=lovers[d],[say,th]=lovePart[0]
 if(step<2&&!lovePartner(d))return meet(d)
 if(!step)return show(p.art,'คุยกับ '+p.name,`${couple(d)}<p class="title">กลับไปเป็นเพื่อนกันได้เสมอ หัวใจ ตอนที่ดูแล้ว และสมุดภาพอยู่ครบ<br>ความผูกพันจะเริ่มนับใหม่ถ้ากลับมาคบกัน${l.prep?`<br>${familyHome()?p.name+' จะย้ายออกจากบ้านอย่างเข้าใจกัน '+(kids().length?'ลูกอยู่กับคุณเหมือนเดิม ':''):''}${l.wed?'การ์ดแต่งงานจะหายไป และ':''}ขั้นเตรียมแต่งงานจะเริ่มใหม่ทั้งหมด`:''}</p>
 <div class="sayRow"><button class="choice loveChoice" onclick="loveLeave(${d},1)"><span><span lang="en">${say}</span><small>${th}</small></span></button>${voice[playerVoice()+say]?`<button class="round" aria-label="ฟังประโยค" onclick="playerSay(lovePart[0][0])">${ico('play')}</button>`:''}</div>${goBack(d,'ยังก่อน')}`)
 if(step===1){
  l.partner=-1;l.tie=l.prep=l.ring=l.wed=0;l.path[d]=1
  familyLeave()
  save()
 }
 const line=lovePart[step]
 loveShow(d,p.name,bubble(...line,loveHas(d,line[0]))+(step===1?`<button class="primary" onclick="loveLeave(${d},2)">ต่อไป</button>`:`<div class="center">${loveMeter(d)}</div>${goBack(d,'กลับ')}`))
 if(s.auto)play()
}

function loveAlbum(){
 const l=love()
 const pages=lovers.map((p,d)=>{
  const dated=l.adult&&s.dates.includes(d)
  const seen=[[1,''],[2,''],[3,'F'],[3,'R']].filter(([n,kind])=>loveSeen(d,n,kind)&&(kind!=='R'||l.adult))
  if(!seen.length&&!dated)return ''
  return `<div class="card row">${pic(p.art,'friend')}<div class="stack"><h3>${p.name}${l.adult&&lovePartner(d)?' · '+loveTitle(d):''}</h3>${seen.map(([n,kind])=>`<button class="soft" onclick="loveStart(${d},${n},'${kind}',true)">ดูซ้ำ ตอน ${n} · ${loveChapterName(n,kind)}</button>`).join('')}${lovePartner(d)&&l.wed?'<button class="soft" onclick="weddingCard()">การ์ดแต่งงาน</button>':''}${dated?`<small>เคยเดต · ${locals[d][5]}</small>`:''}</div></div>`
 }).join('')
 show(29,'สมุดภาพ',(pages||'<p class="title">ยังไม่มีภาพ ดูตอนแรกได้เมื่อมี 1 หัวใจ</p>')+'<button class="soft" onclick="social()">ดูเพื่อนทุกคน</button>')
}

// ---- Sentences answered wrong (in a talk or a scene) wait here until answered right once. Saved as "person:row".
// Partner lines are shown only after the age check.
const loveToReview=()=>(s.love?.review||[]).filter(id=>s.love.adult||!id.includes(':R'))
const loveReviewButton=()=>loveToReview().length?`<button class="primary pink" onclick="loveReview()">ทบทวนประโยคกับเพื่อน · ${loveToReview().length}</button>`:''
function loveReview(){
 const list=loveToReview()
 if(!list.length)return show(33,'ทบทวนประโยค','<h3 class="title">ทบทวนครบแล้ว</h3><button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>')
 const id=list[0],[d,code]=id.split(':'),row=loveRow(+d,code)
 if(!row){s.love.review=s.love.review.filter(x=>x!==id);save();return loveReview()}       // a row of a later version
 loveTask=loveTurn(row,()=>{
  s.love.review=s.love.review.filter(x=>x!==id);save();ring()
  const left=loveToReview().length
  show(33,'ตอบถูกแล้ว!',bubble(row[0],row[1],loveHas(+d,row[0]))+`<div class="card">✓ <b lang="en">${safe(row[2])}</b></div>
  ${left?`<button class="primary" onclick="loveReview()">ประโยคต่อไป (${left})</button>`:'<p class="title">ทบทวนครบทุกประโยคแล้ว</p>'}<button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>`)
  speakAs=loveVoice(+d)
 })
 if(code==='R2')loveTask.refuse=()=>{$('#warning').textContent='นี่เป็นการฝึกเท่านั้น ลองพูดประโยคที่ตอบตกลงดูนะ'}
 show(31,'ทบทวนประโยคกับเพื่อน',bubble(row[0],row[1],loveHas(+d,row[0]))+loveAnswer()+warning+'<button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>','<span class="chip">เหลือ '+list.length+'</span>')
 speakAs=loveVoice(+d)
 if(s.auto)play()
}
