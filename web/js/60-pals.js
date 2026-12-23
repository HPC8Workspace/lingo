const palContent=[["Firefly", "หิ่งห้อย", "The firefly glows at night.", "หิ่งห้อยเรืองแสงตอนกลางคืน", 59], ["Nest", "รัง", "The egg is in the nest.", "ไข่อยู่ในรัง", "palEgg"], ["Arch", "ซุ้มประตู", "Walk through the flower arch.", "เดินลอดซุ้มประตูดอกไม้", 27], ["Ribbon", "ริบบิ้น", "Can you find my ribbon?", "ช่วยหาริบบิ้นของฉันหน่อยได้ไหม", 28], ["Mint leaf", "ใบสะระแหน่", "Maple found a mint leaf.", "เมเปิลเจอใบสะระแหน่", 26]];
Object.assign(art,{"palMaple": "@@assets/webp/dfc4a1dbb043388e.webp@@", "palMapleStar": "@@assets/webp/26f2728dcd4120ab.webp@@", "palGrove": "@@assets/webp/e47b47e4b039e744.webp@@", "palEgg": "@@assets/webp/fc05d60e00bee6b2.webp@@"});
Object.assign(voice,{"Arch": "@@assets/mp3/fd2c60a54f3660d5.mp3@@", "Can you find my ribbon?": "@@assets/mp3/c7ca31a024fc9340.mp3@@", "Firefly": "@@assets/mp3/f5956d16d9a56951.mp3@@", "Hello, Maple!": "@@assets/mp3/e8c6967542082fb7.mp3@@", "Keep the egg warm.": "@@assets/mp3/fca276e5fd3c8f37.mp3@@", "Listen to the egg.": "@@assets/mp3/4596948a45cb48f3.mp3@@", "Maple found a mint leaf.": "@@assets/mp3/4a53a00fdc7f4774.mp3@@", "Mint leaf": "@@assets/mp3/a45719b85e3442f7.mp3@@", "Nest": "@@assets/mp3/2797b37656e35513.mp3@@", "Ribbon": "@@assets/mp3/dcf42eea759e5e97.mp3@@", "The egg is in the nest.": "@@assets/mp3/e86a6cee1b34cf5a.mp3@@", "The firefly glows at night.": "@@assets/mp3/d8b1d74255f81750.mp3@@", "Walk through the flower arch.": "@@assets/mp3/2cb7786198b70905.mp3@@"});
pets.push(["Maple","จิ้งจอกใบไม้"]);
const palPowers=[
 ['ตามรอยของหาย','Mochi ดมกลิ่นริบบิ้นที่ซ่อนอยู่ในเมือง'],
 ['เปิดประตูสวนลับ','พา Lumi ไปที่ถ้ำประกายดาวเพื่อเปิดทาง'],
 ['ช่วยเก็บดอกไม้','Pip ช่วยเก็บดอกที่ยังขาดให้หนึ่งดอกต่อวัน'],
 ['หาใบสะระแหน่','Maple ช่วยหาใบสะระแหน่ในสวนลับวันละครั้ง']
]
const groveIndex=8
districts.push({
 start:[50,82],host:[50,30],
 stops:[[29,53,30,65],[51,45,50,48],[79,50,80,58]],
 roads:['15,77 22,70 30,65 40,65 50,63 61,65 72,66 80,58 85,52',
        '50,82 50,72 50,63 50,55 50,48 50,42 50,35 50,30',
        '30,65 38,74 50,82 65,75 72,66']
})
districts[groveIndex].graph=roadGraph(districts[groveIndex].roads)
const mochiSites=[
 {node:18,pin:[62.5,59.5,64,59],hint:'ลองมองข้างทางเดินฝั่งร้านดอกไม้'},
 {node:5,pin:[42,45.5,43,44.5],hint:'ลองมองตรงทางแยกไปโรงเรียน'},
 {node:13,pin:[37,73,35,71],hint:'ลองมองข้างทางเดินไปบ้านมะลิ'}
]
const palProgress=()=>s.palLog??={grove:false,egg:0,words:[],ribbonDay:0,pipDay:0,mintDay:0}
const today=()=>dailyState().day
function relocatePal(){
 const area=region||indoors
 if(!area){map();return}
 area.pal?.remove()
 area.pal=null
 if(region){
  if(s.pal>=0){
   $('.fieldCast').insertAdjacentHTML('beforeend','<div class="roomPal fieldPet">'+pic(petArt(s.pal))+'</div>')
   area.pal=$('.fieldPet')
   area.pet=floorPoint(area,[area.p[0]-7,area.p[1]])
  }
  area.history=[]
  drawRegion(area)
  refreshRegion()
 }else{
  if(s.pal>=0){
   area.scene.insertAdjacentHTML('beforeend','<div class="roomPal">'+pic(petArt(s.pal))+'</div>')
   area.pal=$('.roomPal')
   ;[area.petX,area.petY]=inBounds(area.x-10,area.y+1,area.room)
  }
  positionHouse()
 }
}
function mochiSite(){return mochiSites[(today()-1)%mochiSites.length]}
function mochiPin(){
 if(s.pal!==0||palProgress().ribbonDay===today())return ''
 return `<button class="beacon palBeacon" aria-label="ให้ Mochi สำรวจริบบิ้น" onclick="mochiSearch()" style="${pinStyle(mochiSite().pin)}">${pic(40)}</button>`
}
function mochiSearch(){
 if(s.pal!==0||palProgress().ribbonDay===today())return
 if(region||indoors)map()
 walkTo(mochiSite().node,()=>{
  if(s.pal!==0||palProgress().ribbonDay===today())return
  palProgress().ribbonDay=today()
  palWord(3,true)
 })
}
function palAbility(index){
 if(s.pal!==index){
  show(29,'เดินทางกับ '+pets[index][0],`<p>ชวน ${pets[index][0]} มาเดินด้วยกันก่อนใช้ความสามารถ</p>
  <button class="primary" onclick="setPal(${index})">ชวนเดินด้วยกัน</button><button class="soft" onclick="companions()">กลับรายการคู่ใจ</button>`)
  return
 }
 const log=palProgress()
 if(index===0){
  if(log.ribbonDay===today())return msg('Mochi เจอริบบิ้นของวันนี้แล้ว')
  show(40,'ตามรอยกับ Mochi',`<p>${mochiSite().hint} หรือแตะเครื่องหมายรูป Mochi ในเมือง</p>
  <button class="primary" onclick="mochiSearch()">ตามรอยไปด้วยกัน</button><button class="soft" onclick="closePanel()">ออกตามหาเอง</button>`)
 }else if(index===1)journey(log.grove?groveIndex:3)
 else if(index===2)gather()
 else journey(groveIndex)
}
function groveGate(canUse=true){
 if(!canUse||region?.d!==3||(!palProgress().grove&&s.pal!==1))return ''
 return `<button class="beacon palBeacon groveGate" style="left:70%;top:48%" onclick="approachGrove()" aria-label="ประตูสวนลับ">${pic(petArt(1))}</button>`
}
function approachGrove(){
 if(region?.d!==3||(!palProgress().grove&&s.pal!==1))return
 if(panel.open)closePanel()
 walkField([70,50],()=>{
  if(region?.d!==3)return
  if(palProgress().grove){journey(groveIndex);return}
  show(41,'ประตูเถาวัลย์',`<div class="petStage">${pic(petArt(1))}</div>
  <p>Lumi ส่องแสงให้เห็นทางเล็ก ๆ หลังเถาวัลย์</p>
  <button class="primary" onclick="unlockGrove()">เปิดประตูสวนลับ</button>`)
 })
}
function unlockGrove(){
 if(region?.d!==3||s.pal!==1)return
 if(!palProgress().grove){palProgress().grove=true;save();ring()}
 journey(groveIndex)
}
function grovePins(){
 const log=palProgress()
 const words=region.land.stops.map(([x,y],i)=>`<button class="beacon ${log.words.includes(i)?'found':''}" style="left:${x}%;top:${y}%" aria-label="สำรวจ ${palContent[i][1]}" onclick="fieldStop(${i})"><span></span></button>`).join('')
 return words+(s.pal===3&&log.mintDay!==today()?'<button class="beacon palBeacon mintPin" aria-label="ให้ Maple หาใบสะระแหน่" style="left:61%;top:65%" onclick="mapleFind()">'+pic('palMaple')+'</button>':'')
}
function groveRefresh(){
 const log=palProgress()
 $('.fieldPins').innerHTML=grovePins()
 $('.fieldTime').innerHTML=iconTime()
 $('.fieldTime').setAttribute('aria-label','เปลี่ยนเวลากลางวันหรือกลางคืน')
 const badge=$('.fieldHost .badge')
 badge.hidden=log.egg>0
 $('.fieldHost strong').textContent=log.egg?'รังของ Maple':'รังลึกลับ'
 $('.fieldDock').innerHTML=`<button class="fieldGuide" onclick="groveOverview()">${pic(31)}<span>คำศัพท์ <b>${log.words.filter(i=>i<3).length}/3</b></span></button>
 <button class="fieldTalk active" onclick="seekHost()">${pic('palEgg')}<span>${log.egg===0?'ไปที่รัง':log.egg<3?'ดูแลไข่':'ดูรัง'}</span></button>`
}
function groveOverview(){
 show(8,'สวนหิ่งห้อย',`<div class="fieldMini">${pic('palGrove','miniArt')}${grovePins()}</div>
 <div class="stack"><button class="primary" onclick="seekHost()">เดินไปที่รัง</button>
 ${palContent.slice(0,3).map((w,i)=>`<button class="soft" onclick="fieldStop(${i})">${palProgress().words.includes(i)?w[0]:w[1]}</button>`).join('')}
 <button class="soft" onclick="journey(3)">กลับถ้ำประกายดาว</button></div>`)
}
function palWord(index,bonus=false){
 const log=palProgress()
 const [en,th,line,translation,icon]=palContent[index]
 const first=!log.words.includes(index),found=bonus&&quotaTake('pal')?12:0   // the coins come once per real day
 s.coins+=found
 if(first){log.words.push(index);s.coins+=5}
 save()
 if(region)refreshRegion()
 else if(!indoors)map()
 ring()
 show(31,first?'พบคำศัพท์ใหม่':bonus?'คู่ใจเจอของแล้ว':'ทบทวนคำศัพท์',`<div class="title">${pic(icon,'quizArt')}<h3 lang="en">${en}</h3>
 <button class="link" onclick="play(palContent[${index}][0])">ฟังคำศัพท์</button>
 <button class="link" onclick="this.textContent=palContent[${index}][1]">ดูความหมาย</button></div>
 ${bubble(line,translation)}
 ${found||first?'<div class="center">'+currency('+'+(found+(first?5:0)))+'</div>':bonus?'<small class="title">วันนี้รับเหรียญจากคู่ใจแล้ว</small>':''}
 <button class="primary" onclick="closePanel()">สำรวจต่อ</button>`)
 if(s.auto)play()
}
function eggNest(){
 const log=palProgress()
 if(log.egg>0){eggRoom();return}
 show('palEgg','ไข่ในสวนหิ่งห้อย',`<div class="petStage">${pic('palEgg')}</div><p>ไข่ลายใบไม้ขยับเบา ๆ อยู่ในรัง</p>
 <button class="primary" onclick="takePalEgg()">เก็บไข่มาดูแล</button>`)
}
function takePalEgg(){
 if(region?.d!==groveIndex||palProgress().egg!==0)return
 palProgress().egg=1
 save()
 groveRefresh()
 eggRoom()
}
function eggRoom(){
 const log=palProgress()
 if(log.egg===0)return companions()
 if(log.egg===3)return petRoom(3)
 const warm=log.egg===1
 show('palEgg','ดูแลไข่ใบไม้',`<div class="petStage">${pic('palEgg')}<h3>${warm?'ไข่กำลังรอความอบอุ่น':'ได้ยินเสียงเบา ๆ จากข้างใน'}</h3></div>
 ${bubble(warm?'Keep the egg warm.':'Listen to the egg.',warm?'ทำให้ไข่อุ่น':'ลองฟังเสียงจากไข่')}
 <button class="primary" onclick="${warm?'warmPalEgg()':'hearPalEgg()'}">${warm?'ห่มผ้าให้ไข่':'ฟังเสียงจากไข่'}</button>
 <button class="soft" onclick="companions()">กลับรายการคู่ใจ</button>`)
 if(s.auto)play()
}
function warmPalEgg(){
 if(palProgress().egg!==1)return
 palProgress().egg=2
 save()
 eggRoom()
}
function hearPalEgg(){
 if(palProgress().egg!==2)return
 show('palEgg','เรียกเพื่อนตัวใหม่',`<div class="petStage">${pic('palEgg')}</div>
 ${bubble('Hello, Maple!','สวัสดี เมเปิล!')}
 <p>เลือกคำทักทายเพื่อนที่กำลังฟักออกจากไข่</p>
 <div class="duos"><button class="soft" onclick="hatchMaple(false)" lang="en">Good night!</button>
 <button class="primary" onclick="hatchMaple(true)" lang="en">Hello, Maple!</button></div>${warning}`)
 if(s.auto)play()
}
function hatchMaple(greeted){
 const log=palProgress()
 if(log.egg!==2)return
 if(!greeted){$('#warning').textContent='ลองฟังอีกครั้ง แล้วเลือกคำทักทายตอนเจอกันนะ';return}
 log.egg=3
 if(!s.pets.includes(3))s.pets.push(3)
 s.care[3]??=0
 s.stars++
 save()
 if(region?.d===groveIndex)groveRefresh()
 ring()
 show('palMaple','Maple ฟักแล้ว!',`<div class="petStage">${pic('palMaple')}<h3>Maple · จิ้งจอกใบไม้</h3></div>
 <p>Maple ช่วยหาใบสะระแหน่ในสวนหิ่งห้อยได้</p>
 <button class="primary" onclick="petRoom(3)">ดูแล Maple</button><button class="soft" onclick="closePanel()">เดินสำรวจต่อ</button>`)
}
function mapleFind(){
 if(region?.d!==groveIndex||s.pal!==3||palProgress().mintDay===today())return
 if(panel.open)closePanel()
 walkField([61,65],()=>{
  if(region?.d!==groveIndex||s.pal!==3||palProgress().mintDay===today())return
  palProgress().mintDay=today()
  palWord(4,true)
 })
}
function pipFlower(){
 if(!order||s.pal!==2||palProgress().pipDay===today())return
 const index=order.got.findIndex((n,i)=>n<order.need[i])
 if(index<0)return msg('ดอกไม้ครบแล้ว')
 const extra=$('.garden button:not(:disabled)[onclick$=",'+index+')"]')
 if(!extra)return
 palProgress().pipDay=today()
 pluck(extra,index)
 $('#pipHelp').disabled=true
 $('#pipHelp').textContent='Pip ช่วยเก็บแล้ววันนี้'
 save()
 msg('Pip เจอ'+flowerNames[index]+'ให้หนึ่งดอก')
}
function palJournal(){
 const log=palProgress()
 show(40,'สมุดคู่ใจ',`<div class="stack">${pets.map(([name,type],i)=>`<button class="card row" onclick="${s.pets.includes(i)?'petRoom('+i+')':i===3&&log.egg>0?'eggRoom()':'companions()'}">
 ${pic(i===3&&!s.pets.includes(i)?'palEgg':petArt(i),'friend')}<div><h3>${s.pets.includes(i)?name:i===3?'ไข่ใบไม้':name}</h3><small>${s.pets.includes(i)?palPowers[i][0]:'ยังตามหาอยู่'}</small></div></button>`).join('')}</div>
 ${log.grove?'<button class="primary" onclick="journey(8)">ไปสวนหิ่งห้อย</button>':''}
 ${log.words.length?'<button class="soft" onclick="palVocabulary()">คำศัพท์ที่พบ · '+log.words.length+'</button>':''}
 <button class="soft" onclick="companions()">กลับรายการคู่ใจ</button>`)
}
function palVocabulary(){
 show(31,'ศัพท์จากการสำรวจกับคู่ใจ',palProgress().words.map(index=>{
  const [en,th,,,icon]=palContent[index]
  return `<button class="card row" onclick="palWord(${index})">${pic(icon,'friend')}<div><h3 lang="en">${en}</h3><small>${th}</small></div></button>`
 }).join(''))
}

