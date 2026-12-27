const decorItems=[{"th": "พรมเดซี่", "en": "flower rug", "line": "Put the flower rug by the chair.", "thai": "วางพรมลายดอกไม้ข้างเก้าอี้", "price": 0, "width": 17, "flat": true}, {"th": "โต๊ะข้างมิ้นต์", "en": "side table", "line": "Leave the book on the side table.", "thai": "วางหนังสือไว้บนโต๊ะข้าง", "price": 40, "width": 10.5}, {"th": "เก้าอี้อ่านหนังสือ", "en": "armchair", "line": "I like to read in this armchair.", "thai": "ฉันชอบอ่านหนังสือบนเก้าอี้ตัวนี้", "price": 68, "width": 12}, {"th": "โคมไฟเห็ด", "en": "floor lamp", "line": "Turn on the floor lamp, please.", "thai": "ช่วยเปิดโคมไฟตั้งพื้นให้หน่อย", "price": 52, "width": 7.5}, {"th": "กระถางใบมิ้นต์", "en": "potted plant", "line": "The potted plant needs water.", "thai": "ต้นไม้ในกระถางต้องการน้ำ", "price": 32, "width": 8.2}, {"th": "หีบของเล่นดาว", "en": "toy chest", "line": "Put your toys in the toy chest.", "thai": "เก็บของเล่นไว้ในหีบ", "price": 46, "width": 11}];
Object.assign(art,{"dec1": "@@assets/webp/98f82e62330e85eb.webp@@", "dec0": "@@assets/webp/5edc8539ba57efee.webp@@", "dec4": "@@assets/webp/f57df400056fab83.webp@@", "dec5": "@@assets/webp/0aab354818ae1799.webp@@", "dec2": "@@assets/webp/a173ef4715bb0d25.webp@@", "dec3": "@@assets/webp/7260cf3d661a77a6.webp@@"});
Object.assign(voice,{"flower rug": "@@assets/mp3/177cf32263b841c0.mp3@@", "Put the flower rug by the chair.": "@@assets/mp3/8c21690afa237e18.mp3@@", "side table": "@@assets/mp3/062380bd390b2d5f.mp3@@", "Leave the book on the side table.": "@@assets/mp3/1622d6db74614349.mp3@@", "armchair": "@@assets/mp3/369e608fb6c7d84f.mp3@@", "I like to read in this armchair.": "@@assets/mp3/07f061e18fd30582.mp3@@", "floor lamp": "@@assets/mp3/34b940f86d10ca9d.mp3@@", "Turn on the floor lamp, please.": "@@assets/mp3/35cb2da4f4c5a4a1.mp3@@", "potted plant": "@@assets/mp3/52b9734a01013bb9.mp3@@", "The potted plant needs water.": "@@assets/mp3/e24d84ad3880238b.mp3@@", "toy chest": "@@assets/mp3/f6bea6f6e0bfd3b4.mp3@@", "Put your toys in the toy chest.": "@@assets/mp3/34dc56b9e77165f6.mp3@@"});
// rooms has a fourth list once the nursery is built (room 3); older saves have three.
function homeDecor(){
 const data=s.decor??={owned:[0],rooms:[[],[],[]]}
 if(hasNursery()&&!data.rooms[3])data.rooms[3]=[]
 return data
}
const decorSlots=[
 [[24,68],[37,69],[63,69],[76,68],[21,80],[35,80],[50,80],[65,80],[79,80]],
 [[25,72],[37,65],[64,65],[76,69],[20,81],[34,79],[50,80],[66,79],[80,81]],
 [[25,71],[38,67],[62,67],[75,70],[21,80],[34,80],[50,81],[66,80],[79,80]],
 [[25,72],[37,65],[63,65],[76,70],[20,81],[34,79],[50,80],[66,79],[80,81]]
]
let decorDraft=null
function itemPlace(item){
 const rooms=homeDecor().rooms
 const room=rooms.findIndex(list=>list.some(entry=>entry.item===item))
 return room<0?null:{room,...rooms[room].find(entry=>entry.item===item)}
}
function decorRoom(){return indoors&&ownsRoom(indoors.room)?indoors.room:null}
function openDecor(){
 if(indoors){decorCatalog();return}
 browseHomeDecor()
}
function decorShop(){
 const data=homeDecor()
 show(12,'ร้านของแต่งบ้าน',`<div class="decorCatalog">${decorItems.map((item,i)=>item.festival?'':`
 <div class="card decorProduct">${pic('dec'+i)}<b>${item.th}</b><small lang="en">${item.en}</small>
 <button class="soft" onclick="buyDecor(${i})" ${data.owned.includes(i)||s.coins<item.price?'disabled':''}>${data.owned.includes(i)?'มีแล้ว':currency(item.price)}</button>
 </div>`).join('')}</div>
 <button class="primary" onclick="${decorRoom()!==null?'decorCatalog()':'browseHomeDecor()'}">ไปจัดของที่บ้าน</button>`,currency())
}
function browseHomeDecor(){
 if(indoors&&!ownsRoom(indoors.room)){enterHouse(s.house,s.house);decorCatalog();return}
 if(region)map()
 if(!indoors){
  walkTo(12,()=>{enterHouse(s.house,s.house);decorCatalog()})
  return
 }
 decorCatalog()
}
function buyDecor(i){
 const item=decorItems[i],data=homeDecor()
 if(!item||item.festival||data.owned.includes(i)||s.coins<item.price)return
 s.coins-=item.price
 data.owned.push(i)
 save()
 if(!indoors&&!region)map()
 decorShop()
 msg('เก็บ'+item.th+'เข้าคลังแล้ว')
}
function decorCatalog(){
 const room=decorRoom()
 if(room===null)return decorLocked()
 const data=homeDecor()
 show(12,'ตกแต่ง'+cottageRooms[room],`<div class="decorCatalog">${[...data.owned].sort((a,b)=>a-b).map(i=>{
  const item=decorItems[i],placed=itemPlace(i)
  return `<div class="card decorProduct">${pic('dec'+i)}<b>${item.th}</b>
   <small>${placed?cottageRooms[placed.room]:'อยู่ในคลัง'}</small>
   <button class="primary" onclick="startDecor(${i})">${placed?'ย้าย':'จัดวาง'}</button>
   <button class="link" onclick="decorWord(${i})">ฟังคำศัพท์</button></div>`
 }).join('')}</div><div class="duos"><button class="soft" onclick="decorShop()">ร้านของแต่งบ้าน</button>
 <button class="soft" onclick="closePanel()">เดินดูห้อง</button></div>`,currency())
}
function decorLocked(){
 show(12,'ห้องตัวอย่าง',`<p>ต่อเติมบ้านให้มีห้องนี้ก่อน แล้วค่อยเลือกของมาตกแต่งได้ค่ะ</p>
 <button class="primary" onclick="housePlans()">ดูแบบบ้าน</button>
 <button class="soft" onclick="browseHomeDecor()">ไปห้องที่แต่งได้</button>`)
}
function decorWord(i){
 const item=decorItems[i]
 show(31,'คำศัพท์ของแต่งบ้าน',`<div class="title">${pic('dec'+i,'quizArt')}
  <h3 lang="en">${item.en}</h3><p>${item.th}</p>
  ${voice[item.en]?`<button class="link" onclick="play(decorItems[${i}].en)">ฟังคำศัพท์</button>`:''}</div>
  ${bubble(item.line,item.thai,!!voice[item.line])}<button class="soft" onclick="decorCatalog()">กลับไปตกแต่งห้อง</button>`)
 if(s.auto)play()
}
function decorateMarkup(room,entry,preview=false){
 const [x,y]=decorSlots[room][entry.slot],item=decorItems[entry.item]
 const cls=item.flat?' rug':''
 return `<span class="decorSprite${cls}${preview?' decorGhost':''}" aria-hidden="true" style="left:${x}%;top:${y}%;width:${item.width}%;z-index:${item.flat?1:Math.round(y*10)}">${pic('dec'+entry.item,entry.flip?'decorMirror':'')}</span>`
}
function floorProps(room){
 if(!ownsRoom(room))return []
 return homeDecor().rooms[room]
}
function renderDecor(){
 const area=indoors
 if(!area)return
 const layer=$('.decorFloor')
 if(layer)layer.innerHTML=floorProps(area.room).map(entry=>decorateMarkup(area.room,entry)).join('')
 spousePlace()
}
function startDecor(item){
 const room=decorRoom()
 if(room===null)return decorLocked()
 if(!homeDecor().owned.includes(item))return
 const placed=itemPlace(item)
 decorDraft={item,room,slot:placed?.room===room?placed.slot:null,flip:placed?.flip??false}
 decorEditor()
}
function decorSpotFits(room,item,slot){
 if(!decorSlots[room][slot])return false
 const flat=!!decorItems[item].flat
 if(slot===6&&!flat)return false
 return !floorProps(room).some(entry=>entry.item!==item&&entry.slot===slot&&!!decorItems[entry.item].flat===flat)
}
function decorChoose(slot){
 if(!decorDraft||decorDraft.room!==decorRoom())return
 if(!decorSpotFits(decorDraft.room,decorDraft.item,slot))return
 decorDraft.slot=slot
 decorEditor()
}
function decorTurn(){
 if(!decorDraft)return
 decorDraft.flip=!decorDraft.flip
 decorEditor()
}
function decorEditor(){
 if(!decorDraft||decorDraft.room!==decorRoom())return decorCatalog()
 const {room,item,slot}=decorDraft,placed=itemPlace(item)
 const existing=floorProps(room).filter(entry=>entry.item!==item||slot===null).map(entry=>decorateMarkup(room,entry)).join('')
 const options=decorSlots[room].map(([x,y],index)=>decorSpotFits(room,item,index)?
 `<button class="decorPoint" style="left:${x}%;top:${y}%" aria-label="จุดวาง ${index+1}" aria-pressed="${slot===index}" onclick="decorChoose(${index})">${slot===index?'✓':''}</button>`:'').join('')
 show(12,decorItems[item].th,`
 <div class="decorMap" aria-label="แผนผัง${cottageRooms[room]}" style="${roomPicture(room)}">${room===3?nurseryProps():''}
  ${existing}${slot===null?'':decorateMarkup(room,decorDraft,true)}${options}</div>
 <p>${slot===null?'แตะจุดว่างบนพื้นเพื่อเลือกตำแหน่ง':cottageRooms[room]+' · จุดวาง '+(slot+1)}${placed&&placed.room!==room?' · ย้ายมาจาก'+cottageRooms[placed.room]:''}</p>
 <div class="duos"><button class="soft" onclick="decorTurn()" ${slot===null?'disabled':''}>กลับด้าน</button>
 <button class="primary" onclick="commitDecor()" ${slot===null?'disabled':''}>บันทึกตำแหน่ง</button></div>
 ${placed?'<button class="soft" onclick="stowDecor()">เก็บเข้าคลัง</button>':''}
 <button class="soft" onclick="decorCatalog()">กลับรายการ</button>`)
}
function commitDecor(){
 if(!decorDraft)return
 const {item,room,slot,flip}=decorDraft
 if(room!==decorRoom()||slot===null||!homeDecor().owned.includes(item)||!decorSpotFits(room,item,slot))return
 const data=homeDecor()
 data.rooms=data.rooms.map(list=>list.filter(entry=>entry.item!==item))
 data.rooms[room].push({item,slot,flip})
 decorDraft=null
 save()
 renderDecor()
 if(decorCollision([indoors.x,indoors.y],room)){
  ;[indoors.x,indoors.y]=clearFoot([indoors.x,indoors.y],room)
  positionHouse()
 }
 closePanel()
 msg('จัดวาง'+decorItems[item].th+'แล้ว')
}
function stowDecor(){
 if(!decorDraft||decorDraft.room!==decorRoom())return
 const item=decorDraft.item
 homeDecor().rooms=homeDecor().rooms.map(list=>list.filter(entry=>entry.item!==item))
 decorDraft=null
 save()
 renderDecor()
 decorCatalog()
 msg('เก็บเข้าคลังแล้ว')
}
function decorBlocks(room){
 return floorProps(room).filter(entry=>!decorItems[entry.item].flat).map(entry=>{
  const [x,y]=decorSlots[room][entry.slot],half=decorItems[entry.item].width*.32
  return [x-half,y-3.6,x+half,y+1.8]
 })
}
function decorCollision([x,y],room){
 return decorBlocks(room).some(([left,top,right,bottom])=>x>left&&x<right&&y>top&&y<bottom)
}
function clearFoot(point,room){
 if(!decorCollision(point,room))return point
 for(let distance=2;distance<=16;distance+=2){
  for(const [dx,dy] of [[distance,0],[-distance,0],[0,distance],[0,-distance]]){
   const next=inBounds(point[0]+dx,point[1]+dy,room)
   if(!decorCollision(next,room))return next
  }
 }
 return inBounds(50,point[1],room)
}
function decorPath(area,target){
 const start=[area.x,area.y],room=area.room
 const end=clearFoot(target,room)
 const blocks=decorBlocks(room)
 if(!blocks.length)return [end]
 function passable(a,b){
  const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)
  for(let i=1;i<=steps;i++){
   const x=a[0]+(b[0]-a[0])*i/steps,y=a[1]+(b[1]-a[1])*i/steps
   const [inX,inY]=inBounds(x,y,room)
   if(Math.abs(inX-x)>.04||Math.abs(inY-y)>.04||blocks.some(([l,t,r,d])=>x>l&&x<r&&y>t&&y<d))return false
  }
  return true
 }
 if(passable(start,end))return [end]
 const points=[start,end,...blocks.flatMap(([l,t,r,b])=>[[l-.7,t-.7],[l-.7,b+.7],[r+.7,t-.7],[r+.7,b+.7]])]
 const best=points.map(()=>Infinity),paths=new Map([[0,[]]])
 const checked=new Set()
 best[0]=0
 while(checked.size<points.length){
  let next=-1
  for(let i=0;i<points.length;i++)if(!checked.has(i)&&Number.isFinite(best[i])&&(next<0||best[i]<best[next]))next=i
  if(next<0)break
  if(next===1)return paths.get(1)
  checked.add(next)
  for(let i=1;i<points.length;i++){
   if(!checked.has(i)&&passable(points[next],points[i])){
    const distance=best[next]+Math.hypot(points[next][0]-points[i][0],points[next][1]-points[i][1])
    if(distance<best[i]){best[i]=distance;paths.set(i,[...paths.get(next),points[i]])}
   }
  }
 }
 return []
}
function decorFootStep(area,x,y,moving){
 const candidate=inBounds(x,y,area.room)
 if(!moving||!decorCollision(candidate,area.room))return candidate
 const xOnly=inBounds(x,area.y,area.room)
 if(!decorCollision(xOnly,area.room))return xOnly
 const yOnly=inBounds(area.x,y,area.room)
 return decorCollision(yOnly,area.room)?[area.x,area.y]:yOnly
}

