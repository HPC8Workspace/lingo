// V0.23: the letter to the stork, the day it comes, the children and today's care. Everything saved is in s.family:
// stork = the real day the letter was sent ('' = none), kids = two at most, each {name, sex, hair, tone, care, day, words}.
// A baby while care is below kidGrow. Care goes up by one on a real day the player comes; staying away costs nothing, and
// coins, stars or ads never bring a child or make one grow. The children are never part of the love pages.
const kidMax=2,kidGrow=10
const kids=()=>s.family?.kids||[]
const kidBig=k=>k.care>=kidGrow
// Today's talk gives a family point only while there is something to save them for.
const familyGrows=()=>familyHome()&&!s.family.stork&&kids().length<kidMax&&kids().every(kidBig)
const kidSpeaker=()=>familyHome()?loveVoice(s.love.partner):''
const kidHas=t=>!!(voice[kidSpeaker()+t]||voice[t])
const kidFree=i=>quotaLeft('kid'+i)>0

// ---- Pictures. babyAwake, babySleep and storkScene come from the owner later (tools/family_art.py). Until then the baby is
// the player's kind of figure, head only, in the basket of the market.
const babyBasket=inside=>`<span class="babyBasket">${pic('stallBasket')}${inside?`<span class="babyHead">${inside}</span>`:''}</span>`
const kidFigure=(k,c='')=>styled(k.sex==='m'?205:103,k.hair,k.tone,c,false)
function kidPic(k,c='',asleep=false){
 if(kidBig(k))return kidFigure(k,c)
 const drawn=asleep&&art.babySleep?'babySleep':art.babyAwake?'babyAwake':''
 return `<span class="kidPic ${c}">${drawn?pic(drawn):babyBasket(kidFigure(k))}</span>`
}
const kidAsleep=k=>!kidBig(k)&&dailyState().period===2
// A full window like loveStage() with anything standing in the picture. place = a number of a room of the house or an art key.
function kidStage(title,html,actor='',place=3){
 show(29,title,`<div class="loveSceneArt kidStage${actor?'':' whole'}" style="${typeof place==='number'?roomPicture(place):`background-image:url(${art[place]})`}">${actor}</div><div class="chat loveBox">${html}</div>`,'',true)
 panel.classList.add('loveFull')
 speakAs=kidSpeaker()
}
const kidCast=(k,asleep=false)=>`<span class="kidCast${familyHome()?'':' alone'}">${familyHome()?pic(lovers[s.love.partner].art,'kidParent'):''}${worn('kidParent')}${kidPic(k,'kidActor',asleep)}</span>`

// ---- A scene is a list of beats: {ask: row to answer} or {say: line, button}. end() saves; leaving before it costs nothing.
let kidScene=null
function kidPlay(scene){
 kidScene={i:0,...scene}
 kidBeat()
}
function kidBeat(){
 const scene=kidScene,i=scene.i,{ask,say,order,refuse,button}=scene.beats[i],line=say||(ask[0]?ask:null)
 scene.next=()=>{
  if(kidScene!==scene||scene.i!==i)return
  if(i+1<scene.beats.length){scene.i++;kidBeat()}
  else{kidScene=null;scene.end()}
 }
 loveTask=null
 let html=line?bubble(line[0],line[1],kidHas(line[0])):''
 if(ask){
  loveTask=loveTurn(ask,scene.next)
  if(order)loveTask.level=Math.max(1,loveTask.level)
  if(refuse)loveTask.refuse=storkNotYet
  html+=`${line||loveTask.level===1?'':`<p class="title">พูดเป็นภาษาอังกฤษ: “${ask[3]}”</p>`}${loveAnswer()}${warning}${refuse?'<button class="soft" onclick="storkNotYet()">ยังไม่พร้อม</button>':''}`
 }else html+=`<button class="primary pink" onclick="kidScene?.next()">${button}</button>`
 kidStage(scene.title,html+`<button class="link" onclick="${scene.back||'closePanel()'}">${scene.leave}</button>`,scene.actor,scene.place)
 if(!line)current=''
 if(i)loveHold('.loveBox')                         // a double tap must not answer the next question
 if(s.auto&&line)play()
}

// ---- The family talk and the letter. Open with seven family points, the nursery, and no baby or letter already.
const storkOpen=()=>familyGrows()&&s.family.pts>=familyMax&&hasNursery()
// The stork comes on the next real day. A letter "from the future" (the device clock was once far ahead) counts from today.
function storkHere(){
 const f=s.family
 if(!f?.stork||!familyHome()||!hasNursery()||kids().length>=kidMax||!kids().every(kidBig))return false
 const c=clockCheck()
 if(f.stork>c.day){f.stork=c.day;save()}
 return !c.hold&&c.day>f.stork
}
function storkButton(){
 if(!familyHome())return ''
 if(storkHere())return `<button class="primary pink" onclick="storkArrive()">${pic(29,'inline')} นกกระสามาถึงแล้ว!</button>`
 if(s.family.stork)return `<button class="soft" disabled>${pic(44,'inline')} ส่งจดหมายแล้ว · นกกระสามาถึงพรุ่งนี้</button>`
 if(storkOpen())return `<button class="primary pink" onclick="storkTalk()">${pic(44,'inline')} คุยเรื่องครอบครัว</button>`
 return familyGrows()&&s.family.pts>=familyMax?`<button class="soft" onclick="housePlans()">${pic(48,'inline')} คุยเรื่องครอบครัวได้เมื่อมีห้องเด็ก</button>`:''
}
const storkSet=()=>storkRows[Math.min(kids().length,1)]
function storkTalk(){
 if(!storkOpen())return familyPage()
 const d=s.love.partner,set=storkSet()
 kidPlay({title:'คุยเรื่องครอบครัว · '+lovers[d].name,leave:'ไว้คุยกันวันหลัง',actor:`<span class="loveActor">${pic(loveFace(d))}</span>`,place:0,
  beats:[...set.talk.map(ask=>({ask,refuse:true})),{say:storkSay.write,button:'เขียนจดหมาย'},{ask:set.letter,order:true},{say:storkSay.sent,button:'ส่งจดหมาย'}],end:storkSend})
}
// "Not ready": a kind answer, nothing is lost and the talk stays open.
function storkNotYet(){
 kidScene=loveTask=null
 if(!familyHome())return closePanel()
 const d=s.love.partner,line=storkSay.wait
 loveShow(d,lovers[d].name,`${bubble(...line,loveHas(d,line[0]))}<p class="title">แต้มครอบครัวอยู่ครบ พร้อมเมื่อไรค่อยคุยกันใหม่</p>${goBack(d,'กลับ')}`)
 if(s.auto)play()
}
function storkSend(){
 if(!storkOpen())return familyPage()                // the save changed meanwhile (a restored file)
 s.family.stork=realDay();s.family.pts=0
 save();ring()
 const d=s.love.partner
 loveShow(d,'ส่งจดหมายแล้ว',`<div class="card wedCard">${pic(44,'wordart')}<p class="english" lang="en">${storkSet().letter[2]}</p><small>${storkSet().letter[3]}</small></div>
 <p class="title">นกกระสาจะมาถึงในวันจริงถัดไป</p>${goBack(d,'กลับ')}`)
 current=''
 homePeople()
}

// ---- The stork is here. The child is saved by the last button only, so leaving at any point brings the stork again.
let kidDraft=null
function storkArrive(){
 if(!storkHere())return familyPage()
 kidDraft={sex:'f',hair:0,tone:s.tone,name:''}
 const scene=art.storkScene
 kidPlay({title:'นกกระสามาแล้ว!',leave:'ไว้เปิดประตูทีหลัง',actor:scene?'':`<span class="kidCast">${babyBasket(pic(29))}</span>`,place:scene?'storkScene':0,
  beats:[{say:storkSay.here,button:'เปิดประตู'},{ask:storkHello}],end:kidForm})
}
function kidForm(){
 const d=kidDraft
 if(!d||!storkHere())return familyPage()
 const names=d.sex==='m'?salonHairM:salonHairF,look={...d,care:0}
 show(29,'ลูกของเรา',`<form class="stack startForm kidForm" onsubmit="kidNamed(event)">
 <div class="kidLooks"><span>${kidPic(look)}<small>ตอนนี้</small></span><span>${kidFigure(d)}<small>ตอนโต</small></span></div>
 <div class="sexes">${[['f','เด็กหญิง'],['m','เด็กชาย']].map(([k,t])=>`<button type="button" class="${d.sex===k?'primary':'soft'}" aria-pressed="${d.sex===k}" onclick="kidPick('sex','${k}')">${t}</button>`).join('')}</div>
 <b>ทรงผม</b><div class="hair hair4">${names.map((label,i)=>`<button type="button" class="${d.hair===i?'primary':'soft'}" aria-pressed="${d.hair===i}" onclick="kidPick('hair',${i})">${kidFigure({...d,hair:i})}<span>${label}</span></button>`).join('')}</div>
 <b>สีผม · ${dyeNames[d.tone]}</b><div class="paints">${dyeColors.map((c,i)=>`<button type="button" style="background:${c}" aria-label="${dyeNames[i]}" aria-pressed="${d.tone===i}" onclick="kidPick('tone',${i})"></button>`).join('')}</div>
 <label>ชื่อเล่น (ภาษาอังกฤษ ไม่เกิน 12 ตัว)<input id="kidName" maxlength="12" required pattern="[A-Za-z ]{1,12}" autocomplete="off" autocapitalize="words" value="${safe(d.name)}" oninput="kidDraft.name=this.value"></label>
 <div class="center kidNames">${kidNames[d.sex].map(n=>`<button type="button" class="chip" lang="en" onclick="$('#kidName').value=kidDraft.name='${n}'">${n}</button>`).join('')}</div>
 <small id="kidWarn" role="alert"></small><button class="primary">ต่อไป</button></form>`)
}
function kidPick(key,value){
 if(!kidDraft)return
 kidDraft[key]=value
 if(key==='sex')kidDraft.hair=0
 const top=panel.scrollTop
 kidForm()
 panel.scrollTop=top
}
// The name as it is saved, or the reason why not.
function kidNameCheck(text,own=-1){
 const name=String(text).trim()
 return !startName.test(name)?{why:'ใส่ชื่อภาษาอังกฤษ 1–12 ตัวอักษรก่อนนะ'}:kids().some((k,i)=>i!==own&&k.name.toLowerCase()===name.toLowerCase())?{why:'พี่ใช้ชื่อนี้แล้ว ลองชื่ออื่นนะ'}:{name}
}
function kidNamed(e){
 e.preventDefault()
 const d=kidDraft,{name,why}=kidNameCheck(d?.name||'')
 if(!d)return familyPage()
 if(why)return $('#kidWarn').textContent=why
 d.name=name
 show(29,'ยืนยัน',`<div class="kidLooks"><span>${kidPic({...d,care:0})}</span></div><h2 class="title" lang="en">${safe(name)}</h2>
 <p class="title">${d.sex==='m'?'เด็กชาย':'เด็กหญิง'} · ผมสี${dyeNames[d.tone]}<br>เปลี่ยนชื่อได้ภายหลัง ส่วนอื่นเปลี่ยนไม่ได้</p>
 <button class="primary pink" onclick="kidBorn()">ยินดีต้อนรับ ${safe(name)}</button><button class="soft" onclick="kidForm()">กลับไปแก้</button>`)
}
function kidBorn(){
 const d=kidDraft
 kidDraft=null
 if(!d||!d.name||!storkHere())return familyPage()
 const f=family(),i=f.kids.length
 f.kids.push({name:d.name,sex:d.sex,hair:d.hair,tone:d.tone,care:0,day:dailyState().day,words:[]})
 f.stork='';f.pts=0
 const gain=grantXp('kid'+i,40),k=f.kids[i]
 save();ring()
 show(33,'ยินดีต้อนรับ '+safe(k.name),`<div class="loveDone"><div class="kidLooks"><span>${kidPic(k)}</span></div><div class="center">${xpChip(gain)}</div>
 <p class="title">${safe(k.name)} อยู่ที่ห้องเด็ก มาดูแลได้วันละครั้ง ไม่ว่างวันไหนก็ไม่เป็นไร</p>
 <button class="primary" onclick="kidVisit()">ไปห้องเด็ก</button><button class="soft" onclick="kidPage(${i})">ดูแลเลย</button></div>`)
 loveHold('.loveDone')
 homePeople()
}

// ---- The page of a child, and today's care: one point a real day for each child, whatever the activity.
const kidActs={milk:['ป้อนนม',29],sleep:['กล่อมนอน',65],peek:['เล่นจ๊ะเอ๋',48]}
const kidBar=k=>`<div class="warmBar"><small>ดูแล ${k.care}/${kidGrow} · วันละ 1 ไม่ลดเมื่อหยุดเล่น</small><div class="progress"><i style="--p:${k.care*100/kidGrow}%"></i></div></div>`
function kidPage(i){
 const k=kids()[i]
 if(!k)return familyPage()
 show(29,safe(k.name),`<div class="kidLooks room" style="${roomPicture(3)}"><span>${kidPic(k,'',kidAsleep(k))}</span></div>
 <small class="title">${k.sex==='m'?'เด็กชาย':'เด็กหญิง'} · มาถึงวันที่ ${k.day}</small>${kidBar(k)}
 ${kidFree(i)?'':'<small class="title">วันนี้ดูแลแล้ว เล่นฝึกต่อได้ตามสบาย</small>'}
 <div class="grid kidActs">${Object.entries(kidActs).map(([key,[name,icon]])=>`<button class="card" onclick="kidStart(${i},'${key}')">${pic(icon,'friend')}<b>${name}</b></button>`).join('')}</div>
 <button class="soft" onclick="familyPage()">ครอบครัวของฉัน</button><button class="link" onclick="kidRename(${i})">เปลี่ยนชื่อ</button>`)
}
let kidTurn=0                                       // another version each time in one visit
function kidStart(i,act){
 const k=kids()[i],list=babyCare[act]
 if(!k||kidBig(k)||!list)return kidPage(i)
 const set=list[(k.care+kidTurn++)%list.length]
 kidPlay({title:kidActs[act][0]+' · '+safe(k.name),leave:'กลับ',back:`kidPage(${i})`,actor:kidCast(k,act==='sleep'),
  beats:set.rows.map(ask=>({ask})),end:()=>kidCared(i,set.end)})
}
function kidCared(i,line){
 const k=kids()[i]
 if(!k)return familyPage()
 const point=quotaTake('kid'+i)&&!kidBig(k)
 if(point)k.care++
 const gain=grantXp('kid',5,2)
 save();ring()
 kidStage(safe(k.name),`${bubble(...line,kidHas(line[0]))}<div class="center">${point?'<span class="chip">+1 ดูแล</span>':''}${xpChip(gain)}</div>${kidBar(k)}
 ${point?'':'<small class="title">รอบฝึก วันนี้ดูแลแล้ว</small>'}<button class="primary" onclick="kidPage(${i})">กลับไปหา ${safe(k.name)}</button><button class="soft" onclick="closePanel()">ไว้มาใหม่</button>`,kidCast(k,kidAsleep(k)))
 loveHold('.loveBox')
 if(s.auto)play()
}
function kidRename(i){
 const k=kids()[i]
 if(!k)return familyPage()
 show(29,'เปลี่ยนชื่อ',`<form class="stack" onsubmit="kidRenamed(event,${i})"><label>ชื่อเล่น (ภาษาอังกฤษ ไม่เกิน 12 ตัว)<input id="kidName" maxlength="12" required pattern="[A-Za-z ]{1,12}" autocomplete="off" value="${safe(k.name)}"></label>
 <small id="kidWarn" role="alert"></small><button class="primary">บันทึก</button><button type="button" class="soft" onclick="kidPage(${i})">ยกเลิก</button></form>`)
}
function kidRenamed(e,i){
 e.preventDefault()
 const {name,why}=kidNameCheck($('#kidName').value,i)
 if(why)return $('#kidWarn').textContent=why
 kids()[i].name=name
 save();kidPage(i);homePeople()
}

// ---- The family: who is at home and how the children are. Separate from the picture book of the love story.
function familyPage(){
 const list=kids(),home=familyHome(),d=home?s.love.partner:-1
 if(!home&&!list.length)return social()
 show(29,'ครอบครัวของฉัน',`<div class="stage duoScene familyScene" style="${roomPicture(0)}">${home?`<span class="stageGuy">${pic(lovers[d].art)}<b>${lovers[d].name}</b></span>`:''}<span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span>${list.map(k=>`<span class="stageGuy kidGuy${kidBig(k)?' big':''}">${kidPic(k)}<b>${safe(k.name)}</b></span>`).join('')}</div>
 ${list.map((k,i)=>`<button class="card row" onclick="kidPage(${i})">${kidPic(k,'friend')}<div><h3>${safe(k.name)}</h3><small>${kidBig(k)?'เด็กเล็ก':'ทารก · ดูแล '+k.care+'/'+kidGrow} · มาถึงวันที่ ${k.day}</small></div>${kidFree(i)?'<span class="chip">วันนี้ยังไม่ได้ดูแล</span>':ico('next')}</button>`).join('')}
 ${home?familyBar()+storkButton():''}
 ${list.length?'<button class="soft" onclick="kidVisit()">ไปห้องเด็ก</button>':''}${home?`<button class="soft" onclick="meet(${d})">หน้าของ ${lovers[d].name}</button>`:''}`)
}
const familyLink=()=>kids().length?`<button class="soft" onclick="familyPage()">${pic(10,'inline')} ครอบครัวของฉัน · ${kids().map(k=>safe(k.name)).join(' และ ')}</button>`:''
// One friendly button on the morning card: the stork first, then a child not cared for today.
function familyMorning(){
 if(storkHere())return storkButton()
 const i=kids().findIndex((k,n)=>!kidBig(k)&&kidFree(n))
 return i<0?'':`<button class="soft" onclick="kidPage(${i})">ไปหา ${safe(kids()[i].name)} ที่ห้องเด็ก</button>`
}

// ---- In the house: the basket of the stork waits at the front door, the children are in the nursery.
const kidSpots=[[40,66],[60,66],[46,62],[54,62],[30,68],[70,68]]
const homePeople=()=>{spousePlace();kidPlace()}
function kidVisit(){
 if(region)map()
 enterHouse(s.house,3)
}
function homeActor(cls,[x,y],label,html,go){
 const el=document.createElement('button')
 el.className='roomKid '+cls
 el.setAttribute('aria-label',label)
 el.innerHTML=html
 el.onclick=()=>homeApproach(x,y,go)
 put(el,[x,y])
 el.style.zIndex=Math.round(y*10)
 indoors.scene.append(el)
}
function kidPlace(){
 document.querySelectorAll('.roomKid').forEach(e=>e.remove())
 const a=indoors
 if(!a||!a.scene||a.size!==s.house)return
 if(a.room===0&&storkHere())homeActor('stork',[61,60],'นกกระสามาถึงแล้ว',babyBasket(pic(29)),storkArrive)
 if(a.room!==3)return
 const free=kidSpots.filter(spot=>homeSpotFree(3,spot)),spots=[...free,...kidSpots.filter(x=>!free.includes(x))]
 kids().forEach((k,i)=>homeActor(kidBig(k)?'big':'',spots[i],'ไปหา '+k.name,kidPic(k,'',kidAsleep(k)),()=>kidPage(i)))
}
