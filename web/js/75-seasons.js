const seasonContent=[{"season": "ใบไม้ผลิ", "en": "Spring", "fair": "งานดอกไม้บาน", "game": "จัดช่อหน้าลานน้ำพุ", "mode": "basket", "color": "#f3ccda", "icons": [26, 27, 28], "objects": ["ทิวลิป", "เดซี่", "กุหลาบ"], "line": "Pick two daisies and one tulip for the parade.", "thai": "เลือกเดซี่สองดอกกับทิวลิปหนึ่งดอกสำหรับขบวนพาเหรด", "help": "เลือกดอกไม้ให้ครบตามคำขอ แล้วส่งตะกร้า", "goal": [0, 1, 1]}, {"season": "ร้อน", "en": "Summer", "fair": "ตลาดน้ำริมธาร", "game": "จัดถาดเครื่องดื่มฤดูร้อน", "mode": "basket", "color": "#ffe6a7", "icons": ["dec7", 22, 20], "objects": ["น้ำมะนาว", "น้ำส้ม", "ชา"], "line": "Could you bring two lemonades and one orange juice?", "thai": "ช่วยนำน้ำมะนาวสองแก้วกับน้ำส้มหนึ่งแก้วมาให้หน่อยได้ไหม", "help": "จัดเครื่องดื่มตามจำนวนที่ลูกค้าขอ", "goal": [0, 0, 1]}, {"season": "ใบไม้ร่วง", "en": "Autumn", "fair": "งานเก็บเกี่ยว", "game": "จับคู่ผลผลิต", "mode": "memory", "color": "#f5d2a7", "icons": [23, "dec8", 24], "objects": ["แอปเปิล", "ฟักทอง", "แครอต"], "line": "Find the matching apples, pumpkins, and carrots.", "thai": "หาคู่ของแอปเปิล ฟักทอง และแครอตให้ครบ", "help": "เปิดตะกร้าทีละสองใบ แล้วจับคู่ผลผลิตให้ครบทั้งสามคู่"}, {"season": "หนาว", "en": "Winter", "fair": "คืนโคมไฟหิมะ", "game": "จุดโคมตามลำดับ", "mode": "lights", "color": "#dedaf5", "icons": ["dec9", "dec9", "dec9"], "objects": ["ซ้าย", "กลาง", "ขวา"], "line": "Light the middle lantern first, then the left one, and finish with the right one.", "thai": "จุดโคมตรงกลางก่อน จากนั้นจุดโคมด้านซ้าย แล้วปิดท้ายด้วยโคมด้านขวา", "help": "แตะโคมตามลำดับจากคำใบ้", "goal": [1, 0, 2]}];
decorItems.push(...[{"th": "เหยือกลายเดซี่", "en": "daisy pitcher", "line": "Set the daisy pitcher near the window.", "thai": "วางเหยือกลายเดซี่ไว้ใกล้หน้าต่าง", "width": 6.8, "festival": true}, {"th": "เหยือกน้ำมะนาว", "en": "lemonade jug", "line": "The lemonade jug is full of ice.", "thai": "เหยือกน้ำมะนาวมีน้ำแข็งเต็มเลย", "width": 6.8, "festival": true}, {"th": "ฟักทองประดับ", "en": "pumpkin ornament", "line": "I brought home a pumpkin ornament.", "thai": "ฉันเอาฟักทองประดับกลับบ้านมาด้วย", "width": 9, "festival": true}, {"th": "โคมหิมะ", "en": "snow lantern", "line": "The snow lantern glows at dusk.", "thai": "โคมหิมะส่องแสงตอนพลบค่ำ", "width": 7.2, "festival": true}]);
// V0.23: things for the nursery, with pictures the game already has. They can stand in any room. Numbers 10-13: only add after them.
decorItems.push({th:'เป็ดของเล่น',en:'toy duck',line:'Can I play with the toy duck?',thai:'ขอเล่นเป็ดของเล่นได้ไหม',price:35,width:7},
 {th:'เรือของเล่น',en:'toy boat',line:'The toy boat is red and white.',thai:'เรือของเล่นมีสีแดงกับสีขาว',price:45,width:8},
 {th:'โคมไฟพระจันทร์',en:'moon lamp',line:'The moon lamp helps me sleep.',thai:'โคมไฟพระจันทร์ช่วยให้ฉันหลับสบาย',price:60,width:7.5},
 {th:'เต็นท์เล่น',en:'play tent',line:"Let's read a story in the play tent.",thai:'มาอ่านนิทานในเต็นท์เล่นกันเถอะ',price:80,width:14})
;[48,52,65,56].forEach((k,i)=>art['dec'+(10+i)]=art[k])
Object.assign(art,{"dec9": "@@assets/webp/204fbdbef4442455.webp@@", "dec8": "@@assets/webp/4b25e91e8ba9edcf.webp@@", "season3": "@@assets/webp/e2676e190035a82d.webp@@", "dec6": "@@assets/webp/0f6acf8d79c2dcac.webp@@", "season1": "@@assets/webp/2b6230a47f428c21.webp@@", "season2": "@@assets/webp/133dd0395d2d67c6.webp@@", "dec7": "@@assets/webp/6d1dc675b95ab0d7.webp@@", "season0": "@@assets/webp/802efd2908eead3f.webp@@"});
Object.assign(voice,{"Could you bring two lemonades and one orange juice?": "@@assets/mp3/edcdd13c0050ac5a.mp3@@", "Find the matching apples, pumpkins, and carrots.": "@@assets/mp3/d03ac7eaa81d9a5b.mp3@@", "I brought home a pumpkin ornament.": "@@assets/mp3/e95d55e487b05663.mp3@@", "Light the middle lantern first, then the left one, and finish with the right one.": "@@assets/mp3/22706173ab12de82.mp3@@", "Pick two daisies and one tulip for the parade.": "@@assets/mp3/2c4c581fd48711fc.mp3@@", "Set the daisy pitcher near the window.": "@@assets/mp3/a09e639884f3f545.mp3@@", "The lemonade jug is full of ice.": "@@assets/mp3/85a904ead16a2f65.mp3@@", "The snow lantern glows at dusk.": "@@assets/mp3/a3ff4602c9a92773.mp3@@", "daisy pitcher": "@@assets/mp3/58abbbf6a0603c78.mp3@@", "lemonade jug": "@@assets/mp3/b4977b07189d6677.mp3@@", "pumpkin ornament": "@@assets/mp3/ce745ead709d77e9.mp3@@", "snow lantern": "@@assets/mp3/54e87010205501fa.mp3@@"});
const seasonLength=3
const seasonIndex=()=>Math.floor((dailyState().day-1)/seasonLength)%seasonContent.length
const seasonDaysLeft=()=>seasonLength-((dailyState().day-1)%seasonLength)
const fairBook=()=>s.seasons??={stamps:[]}
const seasonIcons=['✿','☀','◆','❄']
let fairRun=null
function seasonBackdrop(index,small=false){
 return `<div class="seasonArt${small?' seasonSmall':''}">${pic('season'+index)}</div>`
}
function paintSeason(){
 const index=seasonIndex()
 const season=seasonContent[index]
 const layer=document.createElement('div')
 layer.className='seasonAtmosphere'
 layer.dataset.season=String(index)
 layer.setAttribute('aria-hidden','true')
 layer.innerHTML=Array.from({length:11},(_,i)=>`<i style="--sx:${(i*37+6)%99}%;--sy:${(i*19+8)%92}%;--sd:${-(i%6)*1.7}s">${seasonIcons[index]}</i>`).join('')
 world.prepend(layer)
 world.insertAdjacentHTML('beforeend',`<button class="cream seasonCity" onclick="seasonCalendar()" aria-label="ปฏิทินฤดูกาล">${pic('dec'+(6+index))}<span>ฤดู${season.season}</span></button>`)
}
function currentFairButton(){
 const i=seasonIndex()
 return `<button class="card row fairEntry" onclick="seasonCalendar()">${pic('dec'+(i+6),'friend')}<div><b>${seasonContent[i].fair}</b><small>เทศกาลประจำฤดู · เหลือ ${seasonDaysLeft()} วันในเกม</small></div>${ico('next')}</button>`
}
function seasonCalendar(){
 const index=seasonIndex(),season=seasonContent[index],stamps=fairBook().stamps
 show('dec'+(index+6),'ปฏิทินฤดูกาล',`
 ${seasonBackdrop(index)}
 <div class="spread"><div><b>${season.fair}</b><small class="fairDate">วันที่ ${dailyState().day} · ฤดู${season.season} · เหลือ ${seasonDaysLeft()} วัน</small></div>
 <span class="chip">ตรา ${stamps.length}/4</span></div>
 <button class="primary" onclick="goCurrentFair()">เดินไปงาน</button>
 <div class="seasonTiles">${seasonContent.map((entry,i)=>`<button class="card" style="--seasonTint:${entry.color}" onclick="${i===index?'goCurrentFair()':'seasonWelcome('+i+',true)'}" aria-label="ชมฤดู${entry.season}">
 ${pic('dec'+(6+i))}<b>${entry.season}</b><small>${stamps.includes(i)?'ได้ตราแล้ว':i===index?'ฤดูนี้':'ลองเล่น'}</small></button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="seasonPassport()">สมุดตราเทศกาล</button><button class="soft" onclick="festival()">ลานกิจกรรม</button></div>`)
}
function goCurrentFair(){
 // V0.24: the town's fountain leads into the festival square itself (64-fair.js).
 if(region?.fair&&region.season===seasonIndex())return seekHost()
 if(region||indoors)map()
 walkTo(16,()=>journey(fairIndex))
}
function seasonWelcome(index,practice=false){
 const season=seasonContent[index]
 if(!season)return
 const canEarn=!practice&&index===seasonIndex()&&!fairBook().stamps.includes(index)
 show('dec'+(6+index),season.fair,`
 ${seasonBackdrop(index)}
 <div class="fairTask"><b>${season.game}</b><small>${canEarn?'รางวัลครั้งแรก · ตราฤดู 30 เหรียญ 1 ดาว และ'+decorItems[6+index].th:practice?'โหมดลองเล่น · รับของสะสมได้ที่งานจริงตามฤดู':fairBook().stamps.includes(index)?'รับรางวัลฤดูนี้แล้ว · เล่นซ้ำได้':'กิจกรรมฝึกเล่น'}</small></div>
 <button class="primary" onclick="startFair(${index},${practice})">เริ่มกิจกรรม</button>
 <button class="soft" onclick="seasonCalendar()">กลับปฏิทินฤดูกาล</button>`)
}
function startFair(index,practice){
 const season=seasonContent[index]
 fairRun={index,day:dailyState().day,practice,selected:[],deck:season.mode==='memory'?mix([0,0,1,1,2,2]):[],matched:[],open:[],waiting:false,finished:false}
 fairRound(true)
}
function fairRound(playNow=false){
 const run=fairRun,season=seasonContent[run.index]
 const content=season.mode==='memory'?fairMemory():season.mode==='lights'?fairLanterns():fairBasket()
 show('dec'+(6+run.index),season.game,`
 ${seasonBackdrop(run.index,true)}
 ${bubble(season.line,season.thai)}
 <small>${season.help}</small>
 ${content}
 ${warning}
 <button class="soft" onclick="seasonWelcome(${run.index},${run.practice})">กลับหน้างาน</button>`)
 if(playNow&&s.auto)play()
}
function fairBasket(){
 const {index,selected}=fairRun,season=seasonContent[index]
 return `<div class="fairTray" aria-label="ตะกร้าที่เลือกไว้">${selected.map(i=>pic(season.icons[i])).join('')||'<small>ตะกร้าว่าง</small>'}</div>
 <div class="fairChoices">${season.objects.map((object,i)=>`<button class="card" onclick="pickFair(${i})" ${selected.length>=season.goal.length?'disabled':''}>${pic(season.icons[i])}<b>${object}</b></button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="undoFair()" ${selected.length?'':'disabled'}>เอาชิ้นล่าสุดออก</button>
 <button class="primary" onclick="checkBasket()" ${selected.length===season.goal.length?'':'disabled'}>ส่งตะกร้า</button></div>`
}
function pickFair(i){
 const run=fairRun
 if(!run||run.finished||run.selected.length>=seasonContent[run.index].goal.length)return
 run.selected.push(i)
 fairRound()
}
function undoFair(){
 if(!fairRun||fairRun.finished)return
 fairRun.selected.pop()
 fairRound()
}
function checkBasket(){
 const run=fairRun,expected=seasonContent[run.index].goal
 if(run.finished||run.selected.length!==expected.length)return
 const signature=list=>[...list].sort().join(',')
 if(signature(run.selected)!==signature(expected)){
  $('#warning').textContent='ชนิดหรือจำนวนยังไม่ตรง ลองฟังแล้วจัดใหม่ได้ค่ะ'
  return
 }
 finishFair()
}
function fairMemory(){
 const run=fairRun,season=seasonContent[run.index]
 return `<div class="fairChoices fairMemory">${run.deck.map((value,index)=>{
 const found=run.matched.includes(index),reveal=found||run.open.includes(index)
 return `<button class="card${found?' paired':''}" onclick="flipHarvest(${index})" aria-label="${reveal?season.objects[value]:'เปิดตะกร้า '+(index+1)}" ${reveal||run.waiting?'disabled':''}>
 ${pic(reveal?season.icons[value]:30)}<b>${reveal?season.objects[value]:'ตะกร้า '+(index+1)}</b></button>`
 }).join('')}</div><div class="fairStatus" role="status">จับคู่ได้ ${run.matched.length/2}/3</div>`
}
function flipHarvest(index){
 const run=fairRun
 if(!run||run.finished||run.waiting||run.matched.includes(index)||run.open.includes(index))return
 run.open.push(index)
 if(run.open.length===2){
  const [a,b]=run.open
  if(run.deck[a]===run.deck[b]){
   run.matched.push(a,b)
   run.open=[]
   if(run.matched.length===run.deck.length){finishFair();return}
  }else{
   run.waiting=true
   setTimeout(()=>{
    if(fairRun!==run||!run.waiting)return
    run.open=[]
    run.waiting=false
    if(panel.open&&$('.fairMemory'))fairRound()
   },650)
  }
 }
 fairRound()
}
function fairLanterns(){
 const run=fairRun,season=seasonContent[run.index]
 return `<div class="fairChoices lanternRow">${season.objects.map((object,i)=>`<button class="card${run.selected.includes(i)?' lit':''}" onclick="lightFair(${i})"
 aria-pressed="${run.selected.includes(i)}">${pic('dec9')}<b>${object}</b></button>`).join('')}</div>
 <div class="fairStatus" role="status">จุดแล้ว ${run.selected.length}/3 โคม</div>`
}
function lightFair(i){
 const run=fairRun,goal=seasonContent[run.index].goal
 if(run.finished||run.selected.includes(i))return
 if(i!==goal[run.selected.length]){
  run.selected=[]
  fairRound()
  $('#warning').textContent='ลองฟังลำดับอีกครั้ง แล้วเริ่มจุดจากโคมแรกนะ'
  return
 }
 run.selected.push(i)
 if(run.selected.length===goal.length)finishFair()
 else fairRound()
}
function finishFair(){
 const run=fairRun
 if(!run||run.finished)return
 run.finished=true
 const {index,day,practice}=run,stamps=fairBook().stamps
 const eligible=!practice&&day===dailyState().day&&index===seasonIndex()&&!stamps.includes(index)
 let gain=0
 if(eligible){
  stamps.push(index)
  if(!homeDecor().owned.includes(6+index))homeDecor().owned.push(6+index)
  s.coins+=30
  s.stars++
  gain=grantXp('fair:'+index,xpRules.fair)
  save()
  if(region?.fair)fairRefresh()
  else if(!region&&!indoors)map()
 }
 ring()
 show(33,'จบกิจกรรมแล้ว',`<div class="petStage">${pic('dec'+(6+index))}<h3>${eligible?'ได้รับ'+decorItems[6+index].th:seasonContent[index].fair}</h3></div>
 ${eligible?`<p class="title">ได้ตราฤดู ${currency('+30')} ${currency('+1',13)} ${xpChip(gain)} ของแต่งบ้านอยู่ในคลังแล้ว</p>`:'<p class="title">เล่นกิจกรรมสำเร็จ</p>'}
 <button class="primary" onclick="seasonPassport()">ดูสมุดตราเทศกาล</button><button class="soft" onclick="seasonCalendar()">กลับปฏิทิน</button>`)
}
function seasonPassport(){
 const stamps=fairBook().stamps
 show(31,'สมุดตราเทศกาล',`<div class="seasonStamps">${seasonContent.map((season,index)=>`
 <div class="card" style="--seasonTint:${season.color}">${pic('dec'+(6+index),stamps.includes(index)?'':'seasonLocked')}
 <b>${season.season} · ${stamps.includes(index)?'ได้ตราแล้ว':'รอเก็บตรา'}</b><small>${decorItems[6+index].th}</small></div>`).join('')}</div>
 ${stamps.length?'<button class="soft" onclick="browseHomeDecor()">ไปจัดของที่บ้าน</button>':''}
 <button class="primary" onclick="seasonCalendar()">กลับปฏิทินฤดูกาล</button>`,'<span class="chip">'+stamps.length+' / 4</span>')
}

