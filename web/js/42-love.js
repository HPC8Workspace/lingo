// V0.22 PR A: hearts, friend or partner path, the age check, and today's talk. The friend pages themselves are social() and
// meet() in 40-social-games.js; the sentences are in 41-love-lines.js. Everything saved is in s.love.
const loveMax=5,warmPerHeart=3,tieMax=15
const loveEight=n=>Array(8).fill(n)
// Made the first time the friend pages are opened. Hearts of an older save come over once; bonds stays as it was.
function love(){
 if(!s.love){
  s.love={adult:false,path:loveEight(0),hearts:loveEight(0).map((n,d)=>d<4?s.bonds[d]:n),warm:loveEight(0),talks:loveEight(0),
   chap:loveEight(0),end:loveEight(0),partner:-1,tie:0,prep:0,ring:0,wed:0,review:[]}
  save()
 }
 return s.love
}
const loveHearts=d=>s.love?s.love.hearts[d]:d<4?s.bonds[d]:0
const loveRomance=d=>!!s.love?.adult&&s.love.path[d]===2
const lovePartner=d=>s.love?.partner===d
const loveTitle=d=>lovePartner(d)?s.love.wed?'คู่สมรส':'แฟน':''
const loveKnown=()=>lovers.filter((_,d)=>loveHearts(d)||s.love?.talks[d]).length
// One point of closeness per person per real day, whatever gave it (talk, flowers, lost thing). Three make a heart.
// Says whether today's point of this person was still free. With five hearts nothing is added, the talk still counts.
// A talk with the partner adds one to the bond (tie) instead. A gift does not, so it must not use up that point of today.
function loveWarm(d,talk=false){
 const l=love()
 if(lovePartner(d)&&!talk&&l.hearts[d]>=loveMax)return false
 if(!quotaTake('heart'+d))return false
 friendBadge()
 if(l.hearts[d]<loveMax&&++l.warm[d]>=warmPerHeart){l.warm[d]=0;l.hearts[d]++}
 if(talk&&lovePartner(d)){l.tie=Math.min(tieMax,l.tie+1);familyPoint()}
 save()
 return true
}
const loveFree=d=>quotaLeft('heart'+d)>0
const loveWarmBar=d=>lovePartner(d)&&familyHome()?familyBar():lovePartner(d)?`<div class="warmBar"><small>ความผูกพัน ${love().tie}/${tieMax} ${love().tie<tieMax?'· คุยวันละครั้งได้ 1 ไม่ลดเมื่อหยุดเล่น':'· เต็มแล้ว'}</small><div class="progress"><i style="--p:${love().tie*100/tieMax}%"></i></div></div>`:love().hearts[d]>=loveMax?'<small class="title">หัวใจเต็มแล้ว</small>':
 `<div class="warmBar"><small>ความสนิท ${love().warm[d]}/${warmPerHeart} · ครบแล้วได้ 1 หัวใจ</small><div class="progress"><i style="--p:${love().warm[d]*100/warmPerHeart}%"></i></div></div>`

// ---- Friend or partner. Offered after chapter 1 (a path chosen in 0.22.0-a stays).
function lovePaths(d){
 const l=love()
 if(lovePartner(d))return `<button class="link" onclick="loveLeave(${d})">ขอกลับไปเป็นเพื่อน</button>`
 if(!loveCanChoose(d))return '<small class="title">ดูตอน 1 จบแล้วเลือกได้ว่าจะเป็นเพื่อนหรือคนรัก</small>'
 return `<div class="duos">${[[1,'เส้นทางเพื่อน'],[2,'เส้นทางคนรัก']].map(([v,t])=>`<button class="${l.path[d]===v?'primary':'soft'}" aria-pressed="${l.path[d]===v}" onclick="lovePath(${d},${v})">${t}${l.path[d]===v?' ✓':''}</button>`).join('')}</div>`
}
const loveCanChoose=d=>!!(love().chap[d]||love().path[d])
function lovePath(d,v){
 const l=love()
 if(!loveCanChoose(d))return
 if(lovePartner(d))return v===2?meet(d):loveLeave(d)
 if(v===2&&!l.adult)return show(29,'ก่อนเข้าเส้นทางคนรัก',`<p class="title">เส้นทางคนรักมีสำหรับผู้เล่นอายุ 18 ปีขึ้นไป</p>
 <small class="title">เล่นแบบเพื่อนได้ครบทุกตอน และได้ฝึกอังกฤษเท่ากัน</small>
 <button class="primary pink" onclick="loveAdult(${d})">ฉันอายุ 18 ปีขึ้นไป</button><button class="soft" onclick="lovePath(${d},1)">เล่นแบบเพื่อน</button>`)
 l.path[d]=v;save();meet(d)
}
function loveAdult(d){
 love().adult=true
 lovePath(d,2)
}
// The two friends of one place, for the button in the outdoor scene.
function lovePick(place){
 show(29,'เพื่อนที่'+trips[place][0],`<div class="grid suitors">${[place,place+4].map(loveCard).join('')}</div>`)
}
const loveCard=d=>{const p=lovers[d];return `<button class="card" onclick="meet(${d})">${pic(d<4?'gc'+d:p.art,'suit')}<b>${p.name} · ${p.job}</b>${lovePartner(d)?`<span class="chip">${loveTitle(d)}</span>`:''}<small>${p.age} ปี · ${trips[d%4][0]}</small>${loveMeter(d)}</button>`}

// ---- Answering in English, three stages by rank(): pick one of two, put the words in order, type or say it.
// A turn is a row of 41-love-lines.js. V0.22 PR B uses the same answerer in the story scenes.
let loveTask=null
const loveNorm=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
// "No", "not", "I don't…" to "Will you be my partner?" is an answer, not a mistake.
const loveRefusal=t=>/\b(no|nope|not|never|maybe|later|cannot|(don|won|can) ?t(?! wait)|think about it)\b/.test(loveNorm(t))
const loveMatch=(key,t)=>new RegExp('\\b(?:'+key+')(?:\\b|$)').test(loveNorm(t))
function loveTurn([q,th,right,rightTh,odd,key],done,code){
 run={errors:0,miss:0,spoken:''}
 return {q,th,right,rightTh,key,done,code,level:rank(),miss:0,picked:[],
  choices:mix([[right,rightTh],[odd,loveOdd[odd]]]),words:mix(right.split(' '))}
}
function loveChoices(){
 const list=loveTask.choices,who=playerVoice(),heard=list.every(([t])=>voice[who+t])     // all or none: no hint by the button
 return `<div class="stack">${list.map(([t,th],i)=>{
  const choice=`<button class="choice loveChoice" onclick="loveReply(loveTask.choices[${i}][0],'choice')"><span><span lang="en">${safe(t)}</span><small>${th}</small></span></button>`
  return heard?`<div class="sayRow">${choice}<button class="round" aria-label="ฟังคำตอบที่ ${i+1}" onclick="playerSay(loveTask.choices[${i}][0])">${ico('play')}</button></div>`:choice
 }).join('')}</div>`
}
const loveWords=()=>{const t=loveTask;return `<div class="wordLine" lang="en">${t.picked.map(i=>`<button class="chip" onclick="loveWord(${i})">${safe(t.words[i])}</button>`).join('')||'<small>แตะคำด้านล่างตามลำดับ</small>'}</div>
 <div class="wordBank" lang="en">${t.words.map((w,i)=>`<button class="soft" ${t.picked.includes(i)?'disabled':''} onclick="loveWord(${i})">${safe(w)}</button>`).join('')}</div>`}
function loveWord(i){
 const t=loveTask
 if(!t)return
 t.picked=t.picked.includes(i)?t.picked.filter(n=>n!==i):[...t.picked,i]
 $('#loveWords').innerHTML=loveWords()
}
const loveSend=()=>loveReply(loveTask.picked.map(i=>loveTask.words[i]).join(' '),'order')
function loveAnswer(){
 const t=loveTask,mic=`<button class="soft loveSpeak" onclick="loveSpeak()">${ico('mic')} พูดตอบเอง</button>`
 if(t.level<1)return loveChoices()+mic
 const more=`<details class="benMore loveMore" ${t.miss<2?'hidden':'open'}><summary>ดูตัวเลือก</summary>${loveChoices()}</details>`
 if(t.level<2)return `<small>เรียงคำ: “${t.rightTh}”</small><div id="loveWords">${loveWords()}</div><button class="primary" onclick="loveSend()">ส่งคำตอบ</button>${mic}${more}`
 return form('ตอบเป็นภาษาอังกฤษ…','loveReply')+more
}
function loveSpeak(){
 const button=$('.loveSpeak')
 if(!button||!loveTask)return
 button.outerHTML=form('พูดหรือพิมพ์เป็นภาษาอังกฤษ…','loveReply')
 record(false)
}
function loveReply(text,how){
 const t=loveTask
 if(!t)return
 if(t.refuse&&how!=='choice'&&how!=='order'&&loveRefusal(text))return t.refuse()
 const ok=how==='choice'||how==='order'?loveNorm(text)===loveNorm(t.right):loveMatch(t.key,text)
 if(!ok){
  t.miss++
  if(t.code)loveMissed(t.code)
  const [say,th]=loveSorry[(t.miss-1)%loveSorry.length]
  $('#warning').textContent=say+' · '+th
  if(t.miss>=2&&$('.loveMore')){$('.loveMore').hidden=false;$('.loveMore').open=true}
  return
 }
 loveTask=null                                     // a second press finds no task
 s.skills[how==='choice'||how==='order'?0:run?.spoken===text?2:3]++
 learnAnswer(how||(run?.spoken===text?'voice':'typed'),!t.miss,t.level?2:0)     // choices at stage 2 and 3 only open after slips
 t.done(text)
}

function loveMissed(code){
 bookMiss('f:'+code)
 const list=love().review
 if(list.includes(code))return
 list.push(code)
 if(list.length>12)list.shift()
 save()
}

// ---- Today's talk. Everybody asks all 24 questions, their own three first, in a fixed order: no repeat before the 25th.
function loveQuestion(d){
 const k=love().talks[d]%24,who=(d+Math.floor(k/3))%8
 return lovers[who]['D'+(k%3+1)]
}
const loveVoice=d=>lovers[d].man?'joe:':''
// A man's own line may be saved under the bare sentence (a "joe" row), a shared one under "joe:" + sentence.
const loveHas=(d,t)=>!!(voice[loveVoice(d)+t]||voice[t])
function loveShow(d,title,html){
 show(lovers[d].art,title,couple(d)+html)
 speakAs=loveVoice(d)
}
function loveTalk(d){
 const p=lovers[d],row=loveQuestion(d)
 const k=love().talks[d]%24
 loveTask=loveTurn(row,()=>loveTalkDone(d,row),(d+Math.floor(k/3))%8+':D'+(k%3+1))
 loveShow(d,'คุยกับ '+p.name,`${loveFree(d)?'':`<small class="title">วันนี้รับแต้มของ ${p.name} แล้ว คุยฝึกได้ตามสบาย</small>`}
 ${bubble(row[0],row[1],loveHas(d,row[0]))}${loveAnswer()}${warning}${goBack(d,'ไว้คราวหน้า')}`)
 if(s.auto)play()
}
function loveTalkDone(d,row){
 const l=love(),before=l.hearts[d],bond=l.tie,home=s.family?.pts||0,point=loveWarm(d,true)
 if(point)l.talks[d]=Math.min(9999,l.talks[d]+1)
 const gain=grantXp('love',5,3)
 save();ring()
 const [bye,th]=loveBye[(l.talks[d]+d)%loveBye.length]
 loveShow(d,lovers[d].name,`${bubble(bye,th,loveHas(d,bye))}
 <div class="center">${loveMeter(d)} ${l.hearts[d]>before?'<span class="chip">+1 หัวใจ</span>':point&&before<loveMax?'<span class="chip">+1 ความสนิท</span>':l.tie>bond?'<span class="chip">+1 ความผูกพัน</span>':(s.family?.pts||0)>home?'<span class="chip">+1 ครอบครัว</span>':''}${xpChip(gain)}</div>${loveWarmBar(d)}
 ${point?'':'<small class="title">รอบฝึก วันนี้รับแต้มแล้ว</small>'}<button class="soft" onclick="loveTalk(${d})">คุยต่อ</button>${goBack(d,'กลับ')}`)
 if(s.auto)play()
}

// ---- One English sentence with a gift.
const loveGive={flowers:['These flowers are for you.','ดอกไม้นี้ให้คุณ','I had eggs and toast.'],found:['I think this is yours.','ฉันคิดว่านี่ของคุณ','The shop closes at five.']}
function giveButtons(kind,fn){
 const [right,th,odd]=loveGive[kind]
 return `<small class="title">พูดว่าอะไรตอนยื่นให้? · “${th}”</small><div class="stack">${mix([right,odd]).map(t=>`<button class="choice" lang="en" onclick="${fn},this.textContent)">${t}</button>`).join('')}</div>${warning}`
}
function giveWrong(){
 $('#warning').textContent=loveSorry[0][0]+' · '+loveSorry[0][1]
}
