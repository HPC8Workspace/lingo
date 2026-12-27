// V0.22 PR D: from the ring to the wedding. Four steps with the partner, opened by the bond (tie, one a real day): ring 5,
// engagement 10, invitation 13, vows and ceremony 15. s.love.prep counts the first three, s.love.wed is the game day of the
// wedding. No step costs coins, stars or things. A step is a list of beats and is saved only by the button of its last beat,
// so leaving half way starts that step again. The sentences are in 41-love-lines.js. Parting is loveLeave() in 43.
const weddingSteps=[[5,'เลือกแหวน'],[10,'ขอแต่งงาน'],[13,'เขียนการ์ดเชิญ'],[15,'ซ้อมคำสัญญาและเข้าพิธี']]
const weddingRings=['วงสีเงินเรียบ','วงสีทองพลอยสีฟ้า']
let wedScene=null
const weddingOpen=(d,step)=>lovePartner(d)&&!s.love.wed&&s.love.prep===step&&s.love.tie>=weddingSteps[step][0]
const weddingRing=i=>`<span class="wedRing ${i?'gold':''}" role="img" aria-label="แหวน${weddingRings[i]}"></span>`

function weddingButton(d){
 const l=love()
 if(!lovePartner(d))return ''
 if(l.wed)return familyButton(d)+`<button class="soft" onclick="weddingCard()">${pic(29,'inline')} การ์ดแต่งงานของเรา</button>`
 const [need,name]=weddingSteps[l.prep]
 return l.tie<need?`<button class="soft" disabled>${pic(32,'inline')} ${name} เมื่อความผูกพันครบ ${need}</button>`:
  `<button class="primary pink" onclick="weddingStart(${d},${l.prep})">${pic(29,'inline')} ${name}</button>`
}
// A beat: say = a line of the partner, leo = a line of Mr. Leo, ask = a row to answer in English, order = at least put the
// words in order, pick = choose the ring, fill = the missing word of the invitation, button = text of the button that goes on.
function weddingBeats(step){
 return [
  [{say:wedSay.ring,pick:true},{say:wedSay.ring,ask:()=>wedReply.ring[wedScene.ring]},{say:wedSay.ringYes,button:'ใส่แหวน'}],
  [{ask:()=>wedReply.ask},{say:wedSay.yes,button:'หมั้นกันแล้ว'}],
  [{say:wedSay.card},{fill:true},{ask:()=>wedReply.join,order:true},{card:true,button:'ส่งการ์ดเชิญ'}],
  [{say:wedSay.vows},...wedReply.vows.map(row=>({ask:()=>row,order:true})),{leo:wedLeo.welcome},{leo:wedLeo.ask,ask:()=>wedReply.ido,vow:true},
   {say:wedSay.ido},{leo:wedLeo.done},{say:wedSay.happy,button:'จบพิธี'}]
 ][step]
}
function weddingStart(d,step){
 if(!weddingOpen(d,step))return meet(d)
 wedScene={d,step,i:0,ring:s.love.ring,beats:weddingBeats(step)}
 weddingBeat()
}
function weddingBeat(){
 const scene=wedScene,{d,step,i,beats}=scene,beat=beats[i],line=beat.say||beat.leo,own=lovers[d].name
 const face=beat.leo?7:art['wed'+own]&&step===3?'wed'+own:loveFace(d,beat.say===wedSay.ring||beat.say===wedSay.card||beat.fill||beat.ask?1:2),place=step===3&&art.wedBg?'wedBg':undefined
 const next=()=>{if(wedScene!==scene||scene.i!==i)return;scene.i++;weddingBeat()}
 const has=line&&(beat.leo?!!(voice['joe:'+line[0]]||voice[line[0]]):loveHas(d,line[0]))
 const leave=`<button class="link" onclick="meet(${d})">ไว้ทำต่อวันหลัง (เริ่มขั้นนี้ใหม่)</button>`
 let html=line?bubble(...line,has):''
 loveTask=null
 if(beat.pick)html+=(art.wedRing?`<div class="center">${pic('wedRing','wedBox')}</div>`:'')+`<div class="duos">${weddingRings.map((name,k)=>`<button class="card wedPick" onclick="weddingPick(${k})">${weddingRing(k)}<small>${name}</small></button>`).join('')}</div>`+leave
 else if(beat.fill)html+=`<div class="card wedCard"><p class="english" lang="en">You are <b>_____</b> to our wedding.</p><small>${wedReply.invited[3]}</small></div>
  <div class="duos wedWords" lang="en">${mix(['invited','invite','inviting']).map(w=>`<button class="soft" onclick="weddingFill(this)">${w}</button>`).join('')}</div>${warning}${leave}`
 else if(beat.ask){
  loveTask=loveTurn(beat.ask(),next)
  if(beat.order)loveTask.level=Math.max(1,loveTask.level)
  if(beat.vow)loveTask.refuse=()=>{wedScene=loveTask=null;meet(d);msg('ไม่เป็นไรเลย พร้อมเมื่อไรค่อยจัดพิธีนะ')}
  html+=`${loveTask.level===1?'':`<p class="title">พูดเป็นภาษาอังกฤษ: “${loveTask.rightTh}”</p>`}${loveAnswer()}${warning}${leave}`
 }else html+=(beat.card?weddingInvite(d):'')+`<button class="primary ${i===beats.length-1?'pink':''}" onclick="${i===beats.length-1?'weddingFinish()':`weddingNext(${i})`}">${beat.button||'ต่อไป'}</button>`
 loveStage(d,beat.leo?'พิธีแต่งงาน · Mr. Leo':weddingSteps[step][1]+' · '+own,html,face,place)
 if(beat.leo){speakAs='joe:';$('.loveActor').classList.add('wedLeo')}
 if(!line)current=''
 // A double tap must not end the ceremony or answer the next question.
 if(i)loveHold('.loveBox')
 if(s.auto&&line)play()
}
function weddingNext(i){
 if(!wedScene||wedScene.i!==i)return
 wedScene.i++
 weddingBeat()
}
function weddingPick(k){
 if(!wedScene||!wedScene.beats[wedScene.i].pick)return
 wedScene.ring=k
 weddingNext(wedScene.i)
}
function weddingFill(button){
 if(!wedScene||!wedScene.beats[wedScene.i].fill)return
 if(button.textContent==='invited')return weddingNext(wedScene.i)
 button.disabled=true
 $('#warning').textContent=loveSorry[0][0]+' · '+loveSorry[0][1]
}
const weddingNames=d=>`<div class="wedNames"><b>${safe(s.name)}</b><span aria-hidden="true">♥</span><b>${lovers[d].name}</b></div>`
const weddingPaper=()=>art.wedCard?` paper" style="background-image:url(${art.wedCard})`:''
const weddingInvite=d=>`<div class="card wedCard${weddingPaper()}">${weddingNames(d)}<p class="english" lang="en">${wedReply.invited[2]}<br>${wedReply.join[2]}</p><small>${wedReply.invited[3]} ${wedReply.join[3]}</small></div>`

function weddingFinish(){
 const scene=wedScene
 if(!scene||scene.i!==scene.beats.length-1)return
 wedScene=null
 const {d,step}=scene,l=love()
 if(!weddingOpen(d,step))return meet(d)            // the save changed meanwhile (a restored file)
 let gain=0
 if(step<3){
  l.prep=step+1
  if(!step)l.ring=scene.ring
 }else{
  l.wed=dailyState().day
  gain=grantXp('wed',80)
 }
 save();ring()
 if(step===3)return weddingCard(gain)
 const next=weddingSteps[l.prep]
 show(33,['ได้แหวนแล้ว!','หมั้นกันแล้ว!','ส่งการ์ดเชิญแล้ว!'][step],`<div class="loveDone">${couple(d,true)}${weddingRing(l.ring)}
 <p class="title">ขั้นต่อไป: ${next[1]}${l.tie<next[0]?` เมื่อความผูกพันครบ ${next[0]} (ตอนนี้ ${l.tie})`:''}</p>${goBack(d,'กลับ')}</div>`)
 loveHold('.loveDone')
}
// The wedding card: both names and the game day. Seen again from the partner's page and the picture book.
function weddingCard(gain=0){
 const l=love(),d=l.partner
 if(d<0||!l.wed)return loveAlbum()
 show(29,'การ์ดแต่งงาน',`<div class="loveDone">${art['wed'+lovers[d].name]?`<div class="wedPhoto" style="background-image:url(${art.wedBg||art['place'+d%4]})">${pic('wed'+lovers[d].name)}</div>`:couple(d,true)}<div class="card wedCard${weddingPaper()}">${weddingRing(l.ring)}${weddingNames(d)}<p lang="en">Day ${l.wed}</p><small>แต่งงานกันวันที่ ${l.wed} ในเกม</small></div>
 <div class="center">${xpChip(gain)}</div>${goBack(d,'กลับ')}</div>`)
 loveHold('.loveDone')
}
// The greeting on the morning card, one of five by game day. Empty when not married, then the usual line is shown.
function weddingMorning(day){
 const l=s.love
 if(!l?.wed)return ''
 const line=wedMorning[day%wedMorning.length]
 return `<div class="row wedMorning">${pic(lovers[l.partner].art,'friend')}<div>${bubble(...line,loveHas(l.partner,line[0]))}</div></div>`
}
