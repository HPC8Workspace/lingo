// Sleep and the game day (V0.20 PR A). The game day (dailyState().day) moves only when the player sleeps.
// The moon button still switches day and night inside the same day. A night never lasts into the next
// day by itself: sleeping always wakes up in the daytime, at home.

// English sentences shown here are text only (no audio yet). Keep them identical to docs/audio-todo.md.
const sleepLine="It's late. Go home and get some sleep."
const sleepThai='กลางคืนแล้ว · กลับบ้านไปนอนเพื่อเริ่มวันใหม่'
let sleeping=false,sceneNow=null

// A full-screen scene in the top layer. Resolves when it ends or is skipped. Built to be reused: V1.1 can
// call it with tone:'celebrate' for reward scenes. It knows nothing about beds or days.
//   bg      art key shown faintly behind (optional)       icon   art key of the big picture
//   title   big text      lines  small text lines        ms     length in milliseconds
//   at      called once at the darkest moment (or when skipped) so the caller can change the screen unseen
function overlayScene({bg='',icon=65,title='',lines=[],ms=2500,skippable=true,tone='night',at=null}={}){
 if(sceneNow)sceneNow.finish()
 return new Promise(resolve=>{
  const slow=matchMedia('(prefers-reduced-motion:reduce)').matches
  const len=slow?500:ms
  const el=document.createElement('div')
  el.className='scene '+(tone==='celebrate'?'celebrate':'night')
  el.setAttribute('popover','manual')
  el.setAttribute('role','status')
  el.setAttribute('aria-label',title)
  el.tabIndex=-1
  el.style.setProperty('--ms',len+'ms')
  if(bg&&art[bg])el.style.setProperty('--bg','url('+art[bg]+')')
  const marks=tone==='celebrate'?'<i>✦</i><i>✧</i><i>✦</i>':'<i>Z</i><i>z</i><i>z</i>'
  el.innerHTML='<div class="sceneBody">'+pic(icon,'sceneIcon')+'<span class="sceneMarks" aria-hidden="true">'+marks+'</span><h2 lang="en">'+safe(title)+'</h2>'+
   lines.map(l=>'<p>'+safe(l)+'</p>').join('')+(skippable&&!slow?'<small>แตะเพื่อข้าม</small>':'')+'</div>'
  let done=false,called=false,mid,end
  const middle=()=>{if(called)return;called=true;try{at?.()}catch(e){console.error(e)}}
  const finish=()=>{
   if(done)return
   done=true;clearTimeout(mid);clearTimeout(end)
   middle()
   try{el.hidePopover?.()}catch{}
   el.remove()
   sceneNow=null
   resolve()
  }
  mid=setTimeout(middle,len*.45)
  end=setTimeout(finish,len)
  sceneNow={finish,skippable}
  if(skippable){
   el.onclick=finish
   el.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();finish()}}
  }
  document.body.append(el)
  try{el.showPopover?.()}catch{}
  el.focus({preventScroll:true})
 })
}

// Where the player sleeps: the sofa in the small house, the bed once there is a bedroom.
const isSleepSpot=(room,i)=>s.house>=1?room===1&&i===0:room===0&&i===1
const sleepRoom=()=>s.house>=1?1:0

// Moves the game to the next day: morning, daytime. Everything that depends on the game day reads dailyState().
// render=false is for the sleep scene, which changes the screen itself while it is dark.
function sleepNight(render=true){
 const state=dailyState()
 farmNight(state.day)
 state.day++;state.period=0;s.night=false
 save()
 if(render)sleepRefresh()
 return state.day
}
function sleepRefresh(){
 document.body.classList.toggle('night',s.night)
 if(region)refreshRegion()
 else if(!indoors)map()
 else homePeople()                       // the time of day moves the partner to another room
 updatePhone()
}
function nightHint(){msg(sleepThai+'\n'+sleepLine)}
function sleepNote(){return '<div class="card note" role="status"><b>'+sleepThai+'</b><small lang="en">'+sleepLine+'</small></div>'}

// Tapping the bed or sofa: asks first, because both are also vocabulary spots.
// What is still open today, as one sentence: the same data as the task list (dailyTasks in 50-daily.js).
function openTasksText(){
 const t=dailyTasks(),friends=t.friends.filter(x=>!x.done),shifts=t.shifts.filter(x=>!x.done)
 return friends.length||shifts.length||stallPending(t)?'ยังไม่ได้ทำวันนี้: '+[friends.length?'ภารกิจ '+friends.map(x=>x.name).join(' · '):'',shifts.length?'งานร้าน '+shifts.map(x=>x.where).join(' · '):'',stallPending(t)?'ลูกค้าที่ร้านของฉัน':''].filter(Boolean).join(' · ')
  :'ทำงานของวันนี้ครบแล้ว'
}
function sleepAsk(){
 const day=dailyState().day
 const spot=s.house>=1?'เตียงในห้องนอน':'โซฟาในห้องนั่งเล่น'
 show(65,'นอนพักไหม',`<div class="title">${pic(65,'tryon')}<h3>${spot}</h3></div>
 <p>นอนแล้วจะขึ้นวันที่ ${day+1} ตื่นมาเป็นเช้าที่บ้าน</p>
 <div class="card">${openTasksText()}${farmDry()?'<br>แปลงผักที่ยังไม่รดน้ำ '+farmDry()+' แปลง':''}</div>
 <button class="primary" onclick="sleepConfirm()">Good night! · นอนเลย</button>
 <button class="soft" onclick="closePanel()">ยังก่อน</button>
 <button class="link" onclick="homeWord(${s.house>=1?3:1})">ดูคำศัพท์</button>`)
}
function sleepConfirm(){closePanel();goSleep()}
// The phone: one press, no question, no walking. The scene starts on the screen the player is on.
function phoneSleep(){closePanel();goSleep()}

function goSleep(){
 if(sleeping)return false
 sleeping=true
 const day=sleepNight(false)            // the new day is saved at once; the screen follows in the dark
 overlayScene({bg:'inside'+sleepRoom(),icon:65,title:'Good night!',lines:['Zzz…'],at:sleepWake}).then(()=>{
  sleeping=false
  morningCard(day)
 })
 return true
}
// Runs while the screen is dark: wake up in the daytime in the player's own home.
function sleepWake(){
 if(panel.open)closePanel()
 document.body.classList.toggle('night',s.night)
 endRegion()
 enterHouse(s.house,sleepRoom())
 updatePhone()
}
// What opened again this morning, by name. Only a card the player asked for by sleeping: never shown when the game starts.
function morningNotes(){
 const t=dailyTasks(),friends=t.friends.filter(x=>!x.done),shifts=t.shifts.filter(x=>!x.done)
 const notes=[]
 if(friends.length)notes.push('ภารกิจเพื่อนเปิดใหม่: '+friends.map(x=>x.name).join(' และ '))
 if(shifts.length)notes.push('งานพิเศษเปิดใหม่: '+shifts.map(x=>x.where).join(' · '))
 if(stallPending(t))notes.push('มีลูกค้าใหม่รอที่ร้านของคุณ')
 return notes
}
function morningCard(day=dailyState().day){
 const notes=morningNotes()
 show(65,'Good morning! · Day '+day,`<div class="title"><h2 lang="en">Day ${day}</h2><small>วันที่ ${day}</small></div>
 ${weddingMorning(day)||bubble("Good morning! It's a new day.",'อรุณสวัสดิ์ วันใหม่เริ่มแล้ว',!!voice["Good morning! It's a new day."])}
 ${notes.length?'<div class="card stack">'+notes.map(n=>'<span>'+n+'</span>').join('')+'</div>':''}
 ${farmMorning()}
 ${mailReady()?'<button class="soft" onclick="mailbox()">มีจดหมายตอนเช้าจาก Ben</button>':''}
 ${s.love?.wed&&day===s.love.wed+1&&moveInOpen(s.love.partner)?familyButton(s.love.partner):''}${familyMorning()}
 <button class="primary" onclick="closePanel()">เริ่มวันใหม่</button>
 ${notes.length?'<button class="soft" onclick="dailyBoard()">ดูภารกิจวันนี้</button>':''}`)
 if(s.love?.wed)speakAs=loveVoice(s.love.partner)       // the partner's greeting takes the place of the usual one
 if(s.auto)play(s.love?.wed?wedMorning[day%wedMorning.length][0]:"Good morning! It's a new day.")
}
