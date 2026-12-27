const newWords=[
 ['umbrella','ร่ม','Let’s sit under the umbrella.','ไปนั่งใต้ร่มกันเถอะ'],
 ['shell','เปลือกหอย','There’s a pearl inside the shell.','มีไข่มุกอยู่ในเปลือกหอย'],
 ['sailboat','เรือใบ','The sailboat is near the pier.','เรือใบอยู่ใกล้ท่าเรือ'],
 ['sheep','แกะ','The sheep has soft wool.','แกะมีขนนุ่ม'],
 ['barn','โรงนา','We keep hay in the barn.','เราเก็บหญ้าแห้งไว้ในโรงนา'],
 ['pumpkin','ฟักทอง','Let’s make pumpkin soup.','มาทำซุปฟักทองกันเถอะ'],
 ['tent','เต็นท์','Can you help me put up the tent?','ช่วยฉันกางเต็นท์หน่อยได้ไหม'],
 ['pine tree','ต้นสน','I can smell the pine tree.','ฉันได้กลิ่นต้นสน'],
 ['waterfall','น้ำตก','Can you hear the waterfall?','ได้ยินเสียงน้ำตกไหม'],
 ['crystal','ผลึก','This crystal glows in the dark.','ผลึกนี้เรืองแสงในที่มืด'],
 ['pool','แอ่งน้ำ','The water in this pool is clear.','น้ำในแอ่งนี้ใส'],
 ['treasure chest','หีบสมบัติ','I found a key to the treasure chest!','ฉันเจอกุญแจเปิดหีบสมบัติแล้ว']
]
const trips=[
 ['หาดไข่มุก','Pearl Beach',[15,52,87],[35,48,36],0,'I need some shade while I wait for the boat. Where can I sit?','ฉันอยากนั่งในร่มระหว่างรอเรือ ไปนั่งตรงไหนดี',0,'Would you like to sail with me at sunset?','อยากล่องเรือกับฉันตอนพระอาทิตย์ตกไหม',2],
 ['ไร่แสงอุ่น','Sunny Farm',[18,51,86],[47,32,48],1,'Please bring me the orange vegetable for our soup.','ช่วยหยิบผักสีส้มสำหรับทำซุปให้ฉันหน่อย',2,'It’s getting chilly. Where did we leave the hay for the sheep?','อากาศเริ่มเย็นแล้ว เราเก็บหญ้าให้แกะไว้ที่ไหนนะ',1],
 ['เขาต้นสน','Pine Hill',[17,51,85],[43,39,42],2,'I can hear rushing water. Where is that sound coming from?','ฉันได้ยินเสียงน้ำไหลแรง เสียงมาจากไหนนะ',2,'It’s dark outside. Where should we sleep tonight?','ข้างนอกมืดแล้ว คืนนี้เราควรนอนที่ไหน',0],
 ['ถ้ำประกายดาว','Star Cave',[16,50,85],[40,52,48],3,'I found a little golden key. What can I open with it?','ฉันเจอกุญแจทองดอกเล็ก ใช้เปิดอะไรได้บ้าง',2,'We need a light to find our way out. What glows in the dark?','เราต้องใช้แสงส่องทางออก อะไรเรืองแสงในความมืด',0]
]
const careLines=[
 ['Time for a snack!','ถึงเวลากินของว่างแล้ว','ให้อาหาร',23],
 ['Let’s take a bath!','อาบน้ำกันเถอะ','อาบน้ำ',48],
 ['Come here, please.','มานี่หน่อยนะ','ฝึกเรียก',29]
]
const letters=[
 ['I saved you a cupcake. Thanks for helping at the café!','ฉันเก็บคัพเค้กไว้ให้ ขอบคุณที่มาช่วยที่คาเฟ่นะ'],
 ['I picked these apples for you this morning.','ฉันเก็บแอปเปิลพวกนี้มาให้คุณเมื่อเช้า'],
 ['These daisies are for our next picnic!','ดอกเดซี่พวกนี้เอาไว้ไปปิกนิกครั้งหน้าด้วยกันนะ'],
 ['You have learned so much. Keep exploring!','คุณเรียนรู้มาเยอะเลย ออกสำรวจต่อไปนะ']
]

// Horizontal and vertical anchors are percentages of the illustrated room.
// Room 3 is the nursery (V0.23). It is built once and kept in s.family.room: it has nothing to do with the size of the house.
const cottageRooms=['ห้องนั่งเล่น','ห้องนอน','เรือนกระจก','ห้องเด็ก']
const cottageNames=['บ้านหลังเล็ก','บ้านสองชั้น','บ้านพร้อมเรือนกระจก']
const cottageWords=[
 [[11,29,'Lamp','โคมไฟ','I turn on the lamp at night.','ฉันเปิดโคมไฟตอนกลางคืน'],
 [25,42,'Sofa','โซฟา','Come sit on the sofa with me.','มานั่งบนโซฟากับฉันสิ'],
 [72,32,'Kettle','กาต้มน้ำ','The kettle is on the stove.','กาต้มน้ำอยู่บนเตา']],
 [[18,39,'Bed','เตียง','I make my bed every morning.','ฉันจัดเตียงทุกเช้า'],
 [50,22,'Window','หน้าต่าง','Can you open the window?','ช่วยเปิดหน้าต่างหน่อยได้ไหม'],
 [78,33,'Desk','โต๊ะเขียนหนังสือ','I do my homework at my desk.','ฉันทำการบ้านที่โต๊ะเขียนหนังสือของฉัน']],
 [[16,29,'Sunflower','ดอกทานตะวัน','Look at that tall sunflower!','ดูดอกทานตะวันสูง ๆ ดอกนั้นสิ'],
 [50,35,'Fountain','น้ำพุ','I can hear the water in the fountain.','ฉันได้ยินเสียงน้ำในน้ำพุ'],
 [69,34,'Watering can','บัวรดน้ำ','Please fill the watering can.','ช่วยเติมน้ำในบัวรดน้ำหน่อยนะ']],
 [[18,41,'Blanket','ผ้าห่ม','This blanket is soft and warm.','ผ้าห่มผืนนี้นุ่มและอุ่น'],
 [37,25,'Curtain','ผ้าม่าน','Please close the curtain at night.','ช่วยปิดม่านตอนกลางคืนด้วยนะ'],
 [82,46,'Toy box','กล่องของเล่น',"Let's put the toys in the toy box.",'มาเก็บของเล่นใส่กล่องกันเถอะ']]
]
const homeWordMax=()=>hasNursery()?12:9
// A room is shown in the smallest house that has it. The nursery is always seen in the player's own house.
const roomSize=(room,size)=>room===3?s.house:Math.max(size,room)

let indoors=null
function home(size=s.house,room=0){
 if(indoors)return enterHouse(size,room)
 if(region)map()
 walkTo(12,()=>enterHouse(size,room))
}
function housePlans(){
 const h=s.house,build=priceOf('build',h),price=build?.coins
 const list=cottageNames.map((label,i)=>`<button class="card row plan ${i===h?'equipped':''}" onclick="home(${i},${i})">
 ${pic(i+17,'friend')}<div><b>${label}</b><small>${['ห้องนั่งเล่นและมุมครัว','เพิ่มห้องนอนชั้นบน','เพิ่มเรือนกระจกดอกไม้'][i]}</small></div>
 <span>${i===h?'บ้านฉัน':'ลองเดินชม'} ${ico('next')}</span></button>`).join('')
 show(12,'บ้าน 3 ขนาด',`<p>ลองเดินชมได้ฟรีทุกหลัง บ้านของคุณได้โบนัสภารกิจละ ${5*h} เหรียญ</p>${list}${nurseryCard()}
 <button class="soft" onclick="openDecor()">ตกแต่งบ้าน</button>
 ${price?`<button class="soft" onclick="homeSavings()">เงินออม ${currency(jobState().savings)}</button><button class="primary enlarge ${hasLevel(build.lv)?'':'lockedBtn'}" onclick="confirmBuild(${h})">${h?'เพิ่มเรือนกระจก':'ต่อเติมชั้นสอง'} ${hasLevel(build.lv)?currency(price):lockTag(build.lv)}</button>`:'<div class="chip">ขยายบ้านครบแล้ว</div>'}`,currency())
}
function confirmBuild(h){
 const build=priceOf('build',h),price=build?.coins
 if(!price||h!==s.house)return
 if(!hasLevel(build.lv))return msg(lockText(build.lv))
 if(homeBalance()<price)return msg('เก็บเพิ่มอีก '+(price-homeBalance())+' เหรียญ')
 show(12,'ยืนยันการขยายบ้าน',`<div class="title">${pic(18+h,'tryon')}<h3>${cottageNames[h+1]}</h3></div>
 <p>ใช้ ${price} เหรียญ เพื่อเพิ่ม${cottageRooms[h+1]} หลังต่อเติมจะเหลือรวม ${homeBalance()-price} เหรียญ และได้โบนัสภารกิจละ ${5*(h+1)} เหรียญ</p>
 <button class="primary" onclick="expandHome(${h})">ยืนยัน ${currency(price)}</button><button class="soft" onclick="housePlans()">ยกเลิก</button>`,currency())
}
function expandHome(h){
 const build=priceOf('build',h),price=build?.coins
 if(h!==s.house||!price||!hasLevel(build.lv)||homeBalance()<price)return
 payForHome(price);s.house++;save();ring();home(s.house,s.house)
}
function clearHouse(){
 if(!indoors)return
 cancelAnimationFrame(indoors.frame);indoors=null
}
function leaveHome(){
 if(panel.open)closePanel()
 halt();map()
}
function enterHouse(size,room){
 if(panel.open)closePanel()
 stopWalking();clearHouse()
 const demo=size!==s.house
 const a=indoors={size,room,x:50,y:78,dx:1,petX:40,petY:79,keys:new Set(),route:[],target:null,frame:0}
 const tabs=cottageRooms.map((name,i)=>i===3&&!hasNursery()?'':`<button class="${i===room?'here':''}" aria-pressed="${i===room}" onclick="changeRoom(${i})">${pic(i===3&&!art.inside3?48:'inside'+i)}<span>${name}${i<3&&i>size?'<small>ลองชมฟรี</small>':''}</span></button>`).join('')
 const stars=cottageWords[room].map(([x,y,en],i)=>`<button class="beacon homeStar ${s.homeBook.includes(3*room+i)?'found':''}" style="left:${x}%;top:${y}%" aria-label="${en}" onclick="visitObject(${i})"><span></span></button>`).join('')
 world.innerHTML=`<section class="houseView">
 <div class="houseScene" style="${roomPicture(room)}">
 ${room===3?nurseryProps():''}<div class="decorFloor"></div>
 ${stars}
 ${room===0?`<button class="cream frontDoor" onclick="exitDoor()">ออกจากบ้าน ${ico('next')}</button>`:''}
 <i class="floorDot" hidden></i>
 ${s.pal>=0?`<div class="roomPal">${pic(petArt(s.pal))}</div>`:''}
 <div class="roomMali">${worn()}</div></div>
 <div class="houseBar"><button class="cream townBack" onclick="leaveHome()">${ico('next')} กลับเมือง</button>
 <button class="cream homeWords" onclick="roomBook()">${pic(31)}<span>${s.homeBook.length} / ${homeWordMax()}</span></button>
 <button class="cream plans" onclick="housePlans()">${pic(17+size)}<span>${demo?'บ้านตัวอย่าง':'บ้านของฉัน'} · ${['เล็ก','กลาง','ใหญ่'][size]}<small>บ้าน 3 ขนาด ${ico('next')}</small></span></button></div>
 <button class="cream houseCloset" onclick="closet()">${pic(11)} แต่งตัว</button>
 <button class="cream houseDecor" onclick="openDecor()">${pic(12)} ตกแต่งห้อง</button>
 <nav aria-label="เลือกห้อง" class="cream roomTabs">${tabs}</nav>
 <button class="cream panorama prev" aria-label="เดินไปทางซ้าย" onclick="homeStride(-1)">${ico('next')}</button>
 <button class="cream panorama next" aria-label="เดินไปทางขวา" onclick="homeStride(1)">${ico('next')}</button>
 </section>`
 a.scene=$('.houseScene');a.hero=$('.roomMali');a.pal=$('.roomPal');a.dot=$('.floorDot')
 a.scene.onclick=e=>{
  if(e.target.closest('button'))return
  const rect=a.scene.getBoundingClientRect()
  const x=(e.clientX-rect.left)*100/rect.width,y=(e.clientY-rect.top)*100/rect.height
  if(room===0&&x>43&&x<58&&y<53)return exitDoor()
  const obj=cottageWords[room].findIndex(([ox,oy])=>Math.abs(ox-x)<7&&Math.abs(oy-y)<12)
  if(obj>=0)return visitObject(obj)
  indoorWalk(x,y)
 }
 layoutHouse()
 renderDecor()
}
function layoutHouse(){
 if(!indoors)return
 const a=indoors,w=world.clientWidth,h=world.clientHeight
 // Follow the player on narrow screens while keeping doors and objects in world space.
 a.width=Math.max(w,h*1.48)
 a.scene.style.width=a.width+'px'
 a.height=h
 a.maxY=Math.max(76,Math.min(88,100*($('.roomTabs').getBoundingClientRect().top/h)-2))
 a.y=Math.min(a.y,a.maxY)
 $('.houseView').classList.toggle('panMode',a.width>w+1)
 positionHouse()
}
window.addEventListener('resize',layoutHouse)
function positionHouse(){
 const a=indoors
 const pan=Math.max(0,Math.min(a.width-world.clientWidth,a.x*a.width/100-world.clientWidth/2))
 a.scene.style.transform='translate3d('+(-pan)+'px,0,0)'
 put(a.hero,[a.x,a.y])
 a.hero.style.zIndex=Math.round(a.y*10)+1
 a.hero.style.transform='translate(-50%,-100%) scale('+a.dx*(.74+.0035*a.y)+','+(.74+.0035*a.y)+')'
 if(a.pal){put(a.pal,[a.petX,a.petY]);a.pal.style.zIndex=Math.round(a.petY*10)}
}
function homeStride(dir){indoorWalk(indoors.x+dir*20,indoors.y)}
  function inBounds(x,y,r){
 x=Math.max(11,Math.min(89,x))
 let minY=r===1||r===3?(x<29?65:56):r===0&&x>43&&x<58?55:61
 return [x,Math.min(indoors.maxY,Math.max(minY,y))]
}
function indoorWalk(x,y,done){
 const a=indoors
 if(!a||panel.open)return
 ;[x,y]=inBounds(x,y,a.room)
 const route=decorPath(a,[x,y])
 if(!route.length)return msg('ลองแตะพื้นว่างข้างเครื่องเรือน')
 a.keys.clear()
 a.route=route.map(([x,y],index)=>({x,y,done:index===route.length-1?done:null}))
 a.target=a.route.shift()
 a.dot.hidden=false;put(a.dot,route.at(-1));activateWalk()
}
function activateWalk(){
 const a=indoors
 if(a.frame)return
 a.clock=performance.now()
 a.hero.classList.add('stepping')
 function tick(t){
  if(a!==indoors)return
  const dt=Math.min(.055,Math.max(0,t-a.clock)*.001)
  a.clock=t
  if(panel.open){a.keys.clear();a.route=[];a.target=null}
  const moving=a.keys.size&&!panel.open
  if(moving){
   const k=d=>Number(a.keys.has(d)),dx=k(2)-k(0),dy=k(3)-k(1)
   const speed=dt*46/Math.max(1,Math.hypot(dx,dy))
   a.route=[]
   a.target={x:a.x+dx*speed*a.height/a.width,y:a.y+dy*speed}
  }
  let end=false,cmd=a.target
  if(cmd){
   const dx=cmd.x-a.x,dy=cmd.y-a.y
   const len=Math.hypot(dx*a.width/a.height,dy)
   const f=(!moving&&len>0&&!matchMedia('(prefers-reduced-motion:reduce)').matches)?Math.min(1,dt*57/len):1
   if(Math.abs(dx)>.1)a.dx=dx>0?1:-1
   ;[a.x,a.y]=decorFootStep(a,a.x+dx*f,a.y+dy*f,moving)
   if(moving&&a.room===0&&a.y<=55&&a.keys.has(1))return leaveHome()
   if(f===1&&!moving){end=true;a.target=a.route.shift()||null}
  }
  if(a.pal){
   const px=a.x+(a.x>65?-10:a.x<35?10:-10*a.dx),r=Math.min(1,dt*9)
   ;[a.petX,a.petY]=inBounds(a.petX+(px-a.petX)*r,a.petY+(a.y+1-a.petY)*r,a.room)
  }
  positionHouse()
  if(!moving&&!a.target){
   a.dot.hidden=true;a.hero.classList.remove('stepping');a.frame=0
   if(end)cmd.done?.()
  }else a.frame=requestAnimationFrame(tick)
 }
 a.frame=requestAnimationFrame(tick)
}
function changeRoom(i){
 const a=indoors
 if(i===a.room)return
 indoorWalk([50,13,87,87][i],68,()=>enterHouse(roomSize(i,a.size),i))
}
function exitDoor(){indoorWalk(50,55,leaveHome)}
function visitObject(i){
 const room=indoors.room
 indoorWalk(cottageWords[room][i][0],64,()=>isSleepSpot(room,i)&&s.homeBook.includes(room*3+i)?sleepAsk():homeWord(room*3+i))
}
function homeWord(id){
 const [x,y,en,th,line,thai]=cottageWords[Math.floor(id/3)][id%3]
 const first=!s.homeBook.includes(id)
 let gain=0
 if(first){
  s.homeBook.push(id);s.coins+=5;gain=grantXp('home:'+id,xpRules.word);save()
  $('.homeWords span').textContent=s.homeBook.length+' / '+homeWordMax()
  if(indoors.room===Math.floor(id/3))document.querySelectorAll('.homeStar')[id%3].classList.add('found')
 }
 show(31,first?'พบคำศัพท์ในบ้าน':'ทบทวนคำศัพท์',`<div class="title"><h2 lang="en">${en}</h2>
 ${voice[en]?`<button class="link" onclick="play('${en}')">${ico('play')} ฟังคำศัพท์</button>`:''} <button class="link" onclick="this.textContent='${th}'">ดูความหมาย</button></div>
 ${bubble(line,thai,!!voice[line])}<button class="primary" onclick="closePanel()">เดินสำรวจต่อ</button>${isSleepSpot(Math.floor(id/3),id%3)?'<button class="soft" onclick="sleepAsk()">นอนพัก</button>':''}`,first?currency('+5')+xpChip(gain):currency())
 if(s.auto)play()
}
function roomBook(){
 show(31,'สมุดศัพท์ในบ้าน',`<p>แตะพื้นเพื่อเดิน แตะดาวเพื่อเรียนรู้คำศัพท์ใหม่ รับคำละ 5 เหรียญ</p>`+
 cottageRooms.slice(0,homeWordMax()/3).map((label,r)=>`<div><h3>${label}</h3><div class="roomList">${cottageWords[r].map((word,i)=>{
  const id=r*3+i,has=s.homeBook.includes(id)
  return `<button class="card" onclick="findHomeWord(${id})">${has?word[2]:pic(13,'inline')+' สำรวจ'}</button>`
 }).join('')}</div></div>`).join(''),currency())
}
function findHomeWord(id){
 const r=Math.floor(id/3)
 if(s.homeBook.includes(id))return homeWord(id)
 closePanel()
 if(r!==indoors.room)enterHouse(roomSize(r,indoors.size),r)
 visitObject(id%3)
}
function houseKey(e){
 const k=e.key.toLowerCase()
 return ['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(k)%4
}
document.addEventListener('keydown',e=>{
 if(!indoors||panel.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape')return leaveHome()
 const k=houseKey(e)
 if(k<0)return
 e.preventDefault()
 if(e.repeat)return
 const a=indoors
 a.keys.add(k)
 a.target={x:a.x+[-1.5,0,1.5,0][k],y:a.y+[0,-2,0,2][k]}
 a.dot.hidden=true;activateWalk()
})
document.addEventListener('keyup',e=>indoors?.keys.delete(houseKey(e)))
window.addEventListener('blur',()=>indoors?.keys.clear())


// Optional discoveries do not gate the original missions. IDs are stable across saves.
