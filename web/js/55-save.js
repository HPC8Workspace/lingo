function dailyBackup(){
 show(15,'สำรองข้อมูลเกม',`
 <p>เซฟรวมความคืบหน้าและของสะสมในเครื่องนี้</p>
 ${window.TownSave?`<button class="primary" onclick="dailyExport()">บันทึกไฟล์เซฟ</button>
 <button class="card" onclick="dailyOpenSave()">เลือกไฟล์เซฟเพื่อกู้คืน</button>`:`<button class="primary" onclick="dailyExport()">ดาวน์โหลดไฟล์เซฟ</button>
 <label class="card">เลือกไฟล์เซฟเพื่อกู้คืน <input type="file" accept=".json,application/json" onchange="dailyReadSave(this.files[0])"></label>`}
 <p id="saveStatus" role="status"></p><button class="soft" onclick="settings()">กลับการตั้งค่า</button>`)
}
// Android WebView has no downloads or file inputs, so the app saves and opens files natively.
function saveNote(text){const status=$('#saveStatus');if(status)status.textContent=text}
function dailyOpenSave(){saveNote('เลือกไฟล์เซฟ…');window.TownSave.openSave()}
function nativeSaveDone(state){saveNote({saved:'บันทึกไฟล์เซฟแล้ว เก็บไฟล์นี้ไว้กู้คืนภายหลังได้',cancel:'',error:'บันทึกไฟล์ไม่ได้ ลองเลือกที่เก็บอื่น'}[state]??'')}
function nativeSaveText(text,state){
 if(typeof text==='string')return dailyReadSave(new File([text],'save.json',{type:'application/json'}))
 saveNote(state==='cancel'?'':'เปิดไฟล์นี้ไม่ได้ กรุณาเลือกไฟล์สำรองของ Magic Lingo Town')
}
function dailyExport(){
 const text=JSON.stringify({game:'Magic Lingo Town',progress:s})
 if(window.TownSave){saveNote('เลือกที่เก็บไฟล์เซฟ…');window.TownSave.exportSave(text);return}
 const blob=new Blob([text],{type:'application/json'})
 const url=URL.createObjectURL(blob)
 const link=document.createElement('a')
 link.href=url
 link.download='Magic-Lingo-Town-save.json'
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}

function dailyValidateBackup(progress){
 const invalid=()=>{throw new Error('รูปแบบเซฟไม่ถูกต้อง')}
 const integer=(n,low=0,high=1000000000)=>Number.isSafeInteger(n)&&n>=low&&n<=high?n:invalid()
 const array=(list,limit,check)=>{
  if(!Array.isArray(list)||list.length>limit)invalid()
  return list.map((value,index)=>check(value,index))
 }
 const record=(value,pattern,check)=>{
  if(!value||typeof value!=='object'||Array.isArray(value))invalid()
  return Object.fromEntries(Object.entries(value).map(([k,v])=>{
   if(!pattern.test(k))invalid()
   return [k,check(v)]
  }))
 }
 if(!progress||typeof progress!=='object'||Array.isArray(progress))invalid()
 const result=JSON.parse(JSON.stringify(fresh))
 if(typeof progress.name!=='string'||!/^[A-Za-z ]{1,12}$/.test(progress.name.trim()))invalid()
 result.name=progress.name.trim()
 const limits={
  lv:[0,2],coins:[0,1000000000],stars:[0,1000000000],house:[0,2],mode:[-1,2],ability:[0,1000000000],
  xp:[0,100],pal:[-1,3],where:[0,points.length-1],tone:[0,5],artId:[0,2],best:[0,1000000000]
 }
 for(const [key,bounds] of Object.entries(limits))if(key in progress)result[key]=integer(progress[key],...bounds)
 // V0.19: the sex decides how many hair styles and which outfits exist. A backup from before has none: a woman.
 if('sex' in progress){if(!['f','m'].includes(progress.sex))invalid();result.sex=progress.sex}
 const man=result.sex==='m',allOutfits=man?outfitsM.filter(n=>n!==null&&n>=0):outfitsF
 // V0.20: a woman's old เบเรต์, ชาวสวน and กระต่าย (ids 1-3) are the new raincoat, gardener and winter (106-108).
 const upgrade=n=>man?n:legacyOutfitF[n]||n
 if('hair' in progress)result.hair=integer(progress.hair,0,3)
 if('hat' in progress){if(typeof progress.hat!=='boolean')invalid();result.hat=progress.hat}
 if('music' in progress){
  const m=progress.music
  if(!m||typeof m.on!=='boolean')invalid()
  result.music={on:m.on,vol:integer(m.vol,0,100)}
 }
 result.ready=true
 for(const key of ['auto','night'])if(key in progress){
  if(typeof progress[key]!=='boolean')invalid()
  result[key]=progress[key]
 }
 if([.75,.9,1,1.15].includes(progress.speed))result.speed=progress.speed
 result.wear=man?starterOf('m'):0
 if(allOutfits.includes(upgrade(progress.wear)))result.wear=upgrade(progress.wear)
 if('own' in progress)result.own=array(progress.own,allOutfits.length,n=>allOutfits.includes(upgrade(n))?upgrade(n):invalid())
 else if(man)result.own=[]
 if(!result.own.includes(result.wear))result.own.push(result.wear)
 const indexes={alt:2,book:17,pets:3,met:17,practiced:17,stamps:7,missed:17,gifts:3,homeBook:32,fieldBook:19,dates:3,returned:3,miniWins:4}
 for(const [key,max] of Object.entries(indexes))if(key in progress)result[key]=[...new Set(array(progress[key],64,n=>integer(n,0,max)))]
 if('care' in progress){
  if(![3,4].includes(progress.care?.length))invalid()
  result.care=array(progress.care,4,n=>integer(n,0,7))
  if(result.care.length===3)result.care.push(0)
 }
 const fixed={skills:[4,1000000000],bonds:[4,5],chats:[4,3]}
 for(const [key,[length,max]] of Object.entries(fixed))if(key in progress){
  if(progress[key]?.length!==length)invalid()
  result[key]=array(progress[key],length,n=>integer(n,0,max))
 }
 if(progress.palLog){
  const log=progress.palLog,day=result.daily?.day||integer(progress.daily?.day??1,1,1000000)
  if(typeof log.grove!=='boolean')invalid()
  result.palLog={grove:log.grove,egg:integer(log.egg,0,3),
   words:[...new Set(array(log.words,5,i=>integer(i,0,4)))],
   ribbonDay:integer(log.ribbonDay,0,day),pipDay:integer(log.pipDay,0,day),mintDay:integer(log.mintDay,0,day)}
  if(result.palLog.egg>0&&!log.grove)invalid()
  if((result.palLog.egg===3)!==result.pets.includes(3))invalid()
 }
 // V0.24: Lake Station. A file without it restores without it.
 if(progress.station!==undefined){
  if(!progress.station||typeof progress.station!=='object')invalid()
  result.station={words:[...new Set(array(progress.station.words,5,n=>integer(n,0,4)))],stamps:[...new Set(array(progress.station.stamps,2,n=>integer(n,0,1)))]}
  if(progress.station.miss!==undefined)result.station.miss=[...new Set(array(progress.station.miss,24,n=>integer(n,0,23)))]
 }
 // V0.25: the level of each skill. A file without it starts from ability.
 if(progress.learn!==undefined){
  const l=progress.learn
  if(!l||typeof l!=='object')invalid()
  const four=(list,check)=>{const out=array(list,4,check);if(out.length!==4)invalid();return out}
  result.learn={skill:four(l.skill,n=>integer(n,0,10)),step:four(l.step,n=>integer(n,0,2)),fell:four(l.fell,t=>typeof t==='string'&&/^(\d{4}-\d\d-\d\d)?$/.test(t)?t:invalid())}
  // The review book (12-review-book.js): up to 60 rows, each once.
  if(l.book!==undefined){
   const seen=new Set()
   result.learn.book=array(l.book,bookMax,row=>{
    const [id,round,due]=Array.isArray(row)&&row.length===3?row:invalid()
    if(typeof id!=='string'||!bookPattern.test(id)||seen.has(id)||typeof due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(due))invalid()
    seen.add(id);return [id,integer(round,0,2),due]
   })
  }
  // Today's practice: five rows and how many are done.
  if(l.today!==undefined){
   const t=l.today
   if(!t||typeof t!=='object'||typeof t.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(t.day))invalid()
   const rows=array(t.rows,practiceSize,id=>typeof id==='string'&&bookPattern.test(id)?id:invalid())
   result.learn.today={day:t.day,rows,at:integer(t.at,0,rows.length)}
  }
 }
 if(progress.growth){
  // XP and what was already rewarded. A file without it restores with the default: Lv1, nothing rewarded.
  const data=progress.growth,day=integer(progress.daily?.day??1,1,1000000)
  if(!data||typeof data!=='object'||Array.isArray(data)||!data.today||typeof data.today!=='object')invalid()
  const xp=integer(data.xp,0,10000000)
  const got=record(data.got,/^(lesson:[0-2]-[0-3]|star:[0-2]-[0-3]-[23]|mini:[0-4]|field:\d{1,2}|home:\d{1,2}|stamp:[0-7]|fair:[0-3]|fairWord:(?:\d|1[01])|fairTalk:[0-7]|station:[0-4]|stationStamp:[01]|crop:[0-5]|love:[0-7]-[1-3]|wed|movein|nursery|kid[01]|grow[01])$/,n=>n===1?1:invalid())
  if(Object.keys(got).length>200)invalid()
  // Until V0.20.0-b the caps were counted per game day (a number). Such a count starts again today.
  const capDay=typeof data.today.day==='string'?(/^(\d{4}-\d\d-\d\d)?$/.test(data.today.day)?data.today.day:invalid()):(integer(data.today.day,0,day),'')
  const by=record(data.today.by,/^(replay|miniAgain|care|station|practice|workAgain|order|stall|speak|love|kid|quest:[01]|shift:[0-2])$/,n=>integer(n,0,20))
  result.growth={xp,shown:integer(data.shown,1,levelAt(xp)),got,today:{day:capDay,by:capDay?by:{}},
   open:[...new Set(array(data.open,5,n=>n===9?9:integer(n,0,3)))]}
 }
 // V0.22: a file without "love" restores without it; the friend pages make it from bonds again.
 if(progress.love!==undefined){
  const v=progress.love
  if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.adult!=='boolean')invalid()
  const eight=(list,max)=>list?.length===8?array(list,8,n=>integer(n,0,max)):invalid()
  const made={adult:v.adult,path:eight(v.path,2),hearts:eight(v.hearts,5),warm:eight(v.warm,2),talks:eight(v.talks,9999),
   chap:eight(v.chap,2),end:eight(v.end,3),partner:integer(v.partner,-1,7),tie:integer(v.tie,0,15),prep:integer(v.prep,0,3),
   ring:integer(v.ring,0,1),wed:integer(v.wed,0,integer(progress.daily?.day??1,1,1000000)),
   review:array(v.review,12,x=>typeof x==='string'&&/^[0-7]:(1[ab]|2[ab]|R[12]|F1|D[1-3])$/.test(x)?x:invalid())}
  if(made.hearts.some((h,d)=>h===5&&made.warm[d]))invalid()
  if(made.partner>=0?!made.adult||!(made.end[made.partner]&2):made.tie||made.prep||made.wed)invalid()
  if(made.wed&&(made.prep!==3||made.tie!==15))invalid()
  result.love=made
 }
 // V0.23: a file without "family" restores without it.
 if(progress.family!==undefined){
  const v=progress.family
  if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.home!=='boolean')invalid()
  const yes=x=>x===undefined?false:typeof x==='boolean'?x:invalid()
  const made={home:v.home,pts:integer(v.pts,0,7),room:yes(v.room),stork:v.stork===undefined?'':typeof v.stork==='string'&&/^(\d{4}-\d\d-\d\d)?$/.test(v.stork)?v.stork:invalid(),
   kids:array(v.kids===undefined?[]:v.kids,kidMax,k=>{
    if(!k||typeof k!=='object'||typeof k.name!=='string'||!startName.test(k.name)||k.name!==k.name.trim()||!['f','m'].includes(k.sex))invalid()
    return {name:k.name,sex:k.sex,hair:integer(k.hair,0,3),tone:integer(k.tone,0,5),care:integer(k.care,0,kidGrow),
     day:integer(k.day,1,integer(progress.daily?.day??1,1,1000000)),words:[...new Set(array(k.words,words.length,n=>integer(n,0,words.length-1)))]}
   })}
  if(made.home?!result.love?.wed:made.pts)invalid()
  if(made.room&&!result.house||!made.room&&(made.kids.length||made.stork)||made.stork&&!made.home)invalid()
  // One baby at a time, and no letter while there is a baby or two children.
  if((made.kids[1]||made.stork)&&made.kids[0]&&made.kids[0].care<kidGrow||made.stork&&made.kids.length>=kidMax)invalid()
  result.family=made
 }
 if(progress.seasons){
  result.seasons={stamps:[...new Set(array(progress.seasons.stamps,4,n=>integer(n,0,3)))]}
  // V0.24: words and talks of the festival squares, absent in older files.
  for(const [key,most] of [['words',12],['talks',8]])if(progress.seasons[key]!==undefined)result.seasons[key]=[...new Set(array(progress.seasons[key],most,n=>integer(n,0,most-1)))]
 }
 if(progress.decor){
  const data=progress.decor
  const owned=[...new Set([0,...array(data.owned,decorItems.length,n=>integer(n,0,decorItems.length-1))])]
  // Three rooms, and a fourth list for the nursery of V0.23.
  if(![3,4].includes(data.rooms?.length))invalid()
  const placed=new Set()
  const rooms=array(data.rooms,4,(entries,room)=>{
   if((room===3?!result.family?.room:room>result.house)&&entries?.length)invalid()
   const used=new Set()
   return array(entries,decorItems.length,entry=>{
    if(!entry||typeof entry.flip!=='boolean')invalid()
    const item=integer(entry.item,0,decorItems.length-1),slot=integer(entry.slot,0,8)
    const floorKey=slot*2+Number(!!decorItems[item].flat)
    if(!owned.includes(item)||placed.has(item)||used.has(floorKey)||slot===6&&!decorItems[item].flat)invalid()
    used.add(floorKey)
    placed.add(item)
    return {item,slot,flip:entry.flip}
   })
  })
  result.decor={owned,rooms}
 }
 if(progress.farm){
  const data=progress.farm,day=integer(progress.daily?.day??1,1,1000000)
  if(typeof data!=='object'||Array.isArray(data)||typeof data.gift!=='boolean')invalid()
  const each=values=>{if(values?.length!==cropTable.length)invalid();return array(values,cropTable.length,n=>integer(n,0,cropKeep))}
  if(data.plots?.length!==plotMax)invalid()
  const plots=array(data.plots,plotMax,p=>{
   const c=integer(p?.c,-1,cropTable.length-1)
   return c<0?{c,g:0,w:0}:{c,g:integer(p.g,0,cropTable[c].days),w:integer(p.w,0,day)}
  })
  result.farm={plots,seeds:each(data.seeds),box:each(data.box),book:[...new Set(array(data.book,cropTable.length,n=>integer(n,0,cropTable.length-1)))],
   gift:data.gift,sold:integer(data.sold),grown:integer(data.grown)}
 }
 if(progress.stall){
  // V0.21: the player's stall. A file without it restores with no stall bought.
  const data=progress.stall
  if(typeof data!=='object'||Array.isArray(data))invalid()
  const tier=integer(data.tier,1,3)
  if(data.shelf?.length!==stallSlots(tier))invalid()
  const used=new Set()
  const shelf=array(data.shelf,stallSlots(tier),x=>{
   const c=integer(x?.c,-1,cropTable.length-1)
   if(c<0)return {c,n:0}
   if(used.has(c))invalid()
   used.add(c)
   return {c,n:integer(x.n,1,stallEach)}
  })
  const c=integer(data.sign?.c,-1,cropTable.length-1),open=data.sign.open
  if(typeof open!=='boolean'||c>=0&&!used.has(c)||open&&c<0)invalid()
  result.stall={tier,shelf,sign:{c,open},day:integer(data.day,0,integer(progress.daily?.day??1,1,1000000)),guests:array(data.guests,3,g=>{
   // One kind [crop, number], or two different kinds (V0.21 PR D).
   const order=g?.order===null?null:array(g?.order,4,n=>integer(n,0,9))
   if(order&&(![2,4].includes(order.length)||order[0]===order[2]))invalid()
   if(order)orderPairs(order).forEach(([kind,n])=>{integer(kind,0,cropTable.length-1);integer(n,1,guestItems)})
   if(!['','sold','practice'].includes(g.done))invalid()
   return {who:integer(g.who,4,7),greet:integer(g.greet,0,guestGreets.length-1),thanks:integer(g.thanks,0,guestThanks.length-1),pay:integer(g.pay,0,guestPays.length-1),order,done:g.done,...(g.tip?{tip:integer(g.tip,0,20)}:{})}
  })}
  // V0.21 PR C: sentences to practise again. An earlier file has none.
  if(data.review!==undefined)result.stall.review=[...new Set(array(data.review,reviewMax,id=>{
   const m=typeof id==='string'&&/^(greet|ask|order|price):(\d):(\d)(?::(\d):(\d))?$/.exec(id),talk=m&&{greet:guestGreets,ask:guestQuestions}[m[1]]
   if(!m||talk&&m[4]||m[4]===m[2])invalid()
   integer(+m[2],0,(talk||cropTable).length-1)
   integer(+m[3],talk?0:1,talk?cropTable.length-1:guestItems)
   if(m[4]){integer(+m[4],0,cropTable.length-1);integer(+m[5],1,guestItems)}
   return id
  }))]
 }
 if(progress.jobs){
  const work=progress.jobs,day=integer(progress.daily?.day??1,1,1000000)
  const triple=(values,max)=>{
   if(values?.length!==3)invalid()
   return array(values,3,n=>integer(n,0,max))
  }
  result.jobs={shifts:triple(work.shifts,1000000),lastDay:triple(work.lastDay,day),
   savings:integer(work.savings),earned:integer(work.earned),
   history:array(work.history,10,entry=>({day:integer(entry.day,1,day),shop:integer(entry.shop,0,2),
    wage:integer(entry.wage,0,48),tip:integer(entry.tip,0,10)}))}
 }
 if(progress.wardrobe){
  const data=progress.wardrobe
  const items=[...new Set([0,...array(data.items,4,n=>integer(n,0,3))])]
  const ornament=integer(data.ornament,0,3)
  if(!items.includes(ornament))invalid()
  const favorites=array(data.favorites,3,look=>{
   if(look===null)return null
   const id=upgrade(look.id)
   if(!result.own.includes(id)||!items.includes(look.a))invalid()
   return {id,h:integer(look.h,0,3),t:integer(look.t,0,5),a:look.a,hat:look.hat===undefined?true:typeof look.hat==='boolean'?look.hat:invalid()}
  })
  if(favorites.length!==3)invalid()
  result.wardrobe={items,ornament,favorites,fashionDay:integer(data.fashionDay,0,1000000)}
 }
 if('done' in progress)result.done=record(progress.done,/^[0-2]-[0-3]$/,n=>integer(n,1,3))
 const paintCheck=items=>array(items,40,n=>n===null?null:integer(n,0,7))
 if('painting' in progress)result.painting=paintCheck(progress.painting)
 if('album' in progress)result.album=record(progress.album,/^[12]$/,paintCheck)
 if(progress.bouquet){
  result.bouquet={flowers:array(progress.bouquet.flowers,5,n=>integer(n,26,28)),tie:integer(progress.bouquet.tie,0,3)}
 }
 if(typeof progress.lastBunch==='string'&&progress.lastBunch.length<40)result.lastBunch=progress.lastBunch
 if(progress.daily){
  const d=progress.daily,day=integer(d.day,1,1000000)
  const pair=(value,max)=>{if(value?.length!==2)invalid();return array(value,2,n=>integer(n,0,max))}
  const knownWords=new Set(dailyPeople.flatMap(person=>person.orders.flatMap(order=>order.words.map(([word])=>word))))
  result.daily={
   day,period:integer(d.period,0,2),friend:pair(d.friend,5),quests:pair(d.quests,day),gifts:pair(d.gifts,day),
   bag:[...new Set(array(d.bag,2,n=>integer(n,0,1)))],memories:pair(d.memories,day),
   words:[...new Set(array(d.words,20,word=>knownWords.has(word)?word:invalid()))],
   surpriseDay:d.surpriseDay===undefined?0:integer(d.surpriseDay,0,day)
  }
 }
 return result
}
let dailyPendingSave=null
async function dailyReadSave(file){
 const status=$('#saveStatus')
 if(!file||!status)return
 try{
  if(file.size>250000)throw new Error('large file')
  const data=JSON.parse(await file.text())
  if(data.game!=='Magic Lingo Town')throw new Error('different game')
  const imported=dailyValidateBackup(data.progress)
  if($('#saveStatus')!==status)return
  dailyPendingSave=imported
  show(15,'กู้คืนเซฟนี้ไหม',`<p>${safe(imported.name)} · Lv. ${levelAt(imported.growth.xp)} · บทเรียนขั้น ${imported.lv+1} · ${imported.coins} เหรียญ · ${imported.stars} ดาว</p>
  <p>เมื่อยืนยัน เซฟนี้จะใช้แทนความคืบหน้าปัจจุบันในเครื่อง</p><button class="primary" onclick="dailyRestore()">ยืนยันกู้คืน</button>
  <button class="soft" onclick="dailyBackup()">ยกเลิก</button>`)
 }catch{
  if($('#saveStatus')===status)status.textContent='เปิดเซฟนี้ไม่ได้ กรุณาเลือกไฟล์สำรองของ Magic Lingo Town'
 }
}
function dailyRestore(){
 if(!dailyPendingSave)return
 // The clock belongs to the device, not to the file: today's counts stay as they are.
 clockCheck();dailyPendingSave.clock=s.clock
 try{localStorage.setItem(key,JSON.stringify(dailyPendingSave))}
 catch{msg('บันทึกไม่ได้ ลองตรวจพื้นที่จัดเก็บของเบราว์เซอร์');return}
 s=dailyPendingSave
 useSex(s.sex)
 musicApply()
 fairRun=null
 jobDrafts.fill(null)
 dailyPendingSave=null
 closePanel()
 map()
 msg('กู้คืนเซฟเรียบร้อย')
}

