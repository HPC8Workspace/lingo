const fieldNotes=[
 ['Sandcastle','ปราสาททราย','We built a sandcastle on the beach.','พวกเราสร้างปราสาททรายบนชายหาด'],
 ['Lemonade','น้ำมะนาว','May I have a glass of lemonade?','ขอน้ำมะนาวหนึ่งแก้วได้ไหม'],
 ['Apple tree','ต้นแอปเปิล','The apples on this tree are ripe.','แอปเปิลบนต้นนี้สุกแล้ว'],
 ['Well','บ่อน้ำ','There is a well beside the barn.','มีบ่อน้ำอยู่ข้างโรงนา'],
 ['Campfire','กองไฟ','We sit by the campfire at night.','ตอนกลางคืนเรานั่งข้างกองไฟ'],
 ['Bridge','สะพาน','Cross the bridge to see the waterfall.','ข้ามสะพานไปดูน้ำตกกัน'],
 ['Lantern','ตะเกียง','The lantern lights up the cave.','ตะเกียงทำให้ถ้ำสว่างขึ้น'],
 ['Mushroom','เห็ด','Can you see the pink mushroom?','คุณเห็นเห็ดสีชมพูไหม'],
 ['Table','โต๊ะ','Is this table free?','โต๊ะนี้ว่างไหม'],
 ['Cake','เค้ก','I would like a slice of cake, please.','ขอเค้กหนึ่งชิ้นค่ะ'],
 ['Coffee machine','เครื่องชงกาแฟ','Mia is using the coffee machine.','มีอากำลังใช้เครื่องชงกาแฟ'],
 ['Basket','ตะกร้า','Put the apples in the basket.','ใส่แอปเปิลลงในตะกร้า'],
 ['Carrot','แครอต','Can you pass me a carrot?','ช่วยส่งแครอตให้ฉันหนึ่งหัวได้ไหม'],
 ['Corn','ข้าวโพด','How much is the corn?','ข้าวโพดราคาเท่าไหร่'],
 ['Tulip','ดอกทิวลิป','I like the pink tulips.','ฉันชอบดอกทิวลิปสีชมพู'],
 ['Rose','ดอกกุหลาบ','This red rose smells sweet.','ดอกกุหลาบสีแดงดอกนี้มีกลิ่นหอม'],
 ['Daisy','ดอกเดซี่','The daisy has white petals.','ดอกเดซี่มีกลีบสีขาว'],
 ['Globe','ลูกโลก','Can you find Thailand on the globe?','คุณหาประเทศไทยบนลูกโลกเจอไหม'],
 ['Blackboard','กระดานดำ','Look at the blackboard, please.','กรุณามองที่กระดานดำ'],
 ['Bookshelf','ชั้นหนังสือ','Put the book back on the bookshelf.','วางหนังสือกลับไว้บนชั้นหนังสือ']
]

// Ground paths use percentage coordinates in the original art. Repeated pairs are junctions.
// Each discovery stores a marker and the safe point to approach it from.
const districts=[
 {start:[50,76],host:[40,64],stops:[[10,42,12,66],[50,27,50,33],[88,31,82,34],[25,50,25,62],[20,32,29,42]],
 roads:[
 '12,66 19,62 25,62 32,66 41,67 50,66 61,66 68,64 75,60 81,62 88,65 92,70 91,78 86,84 76,89 63,91 50,90 38,92 25,90 16,86 11,80 10,74 12,66',
 '41,67 45,72 50,76 56,72 61,66','50,90 50,76 50,66 49,55 49,45 49,38 50,33','75,60 74,49 75,44 78,39 82,34',
 '12,66 7,57 4,49 5,46','25,62 30,56 31,48 29,42 31,37 37,38 44,38 49,38'
 ]},
 {start:[50,76],host:[40,66],stops:[[13,44,15,56],[50,25,50,33],[90,44,85,56],[6,26,14,29],[69,31,74,41]],
 roads:[
 '15,60 22,66 30,68 40,68 50,68 60,68 73,68 80,65 85,60 91,65 94,72 93,79 89,85 81,89 65,90 50,90 34,90 19,89 11,86 6,80 6,73 9,66 15,60',
 '40,68 45,73 50,76 55,73 60,68','50,90 50,76 50,68 49.5,57 49.5,47 50,39 50,33',
 '15,56 15,60 19,58 23,51 25,42 24,36 21,32 17,29 14,29','17,29 19,25 26,22 33,21',
 '85,56 85,60 81,57 77,49 74,41 76,35 82,29 87,30 90,32','82,29 79,25 73,22 66,20'
 ]},
 {start:[49,76],host:[39,66],stops:[[15,39,18,50],[50,24,54,31],[85,37,88,60],[22,49,24,54],[52,84,50,87]],
 roads:[
 '15,82 14,76 16,71 21,67 29,65 38,66 49,66 61,66 69,65 75,60 81,56 88,60 92,61 95,68 94,76 90,82 83,87 75,89 63,88 50,87 38,88 27,88 20,86 15,82',
 '38,66 44,72 49,76 55,72 61,66','50,87 49,76 49,66 49,51 47,45 49,43 53,40 52,38 47,36 47,34 54,31',
 '29,65 27,61 27,56 24,54 22,52 18,50',
 '15,82 9,78 6,71 6,62 3,55 2,48 4,37 7,30 13,25 20,20 30,17 37,16',
 '92,61 96,58 98,51 98,44 97,34 95,27 91,22 85,19 76,17 66,15 60,15'
 ]},
 {start:[54,84],host:[39,66],stops:[[13,32,19,52],[50,29,50,38],[87,34,80,52],[24,18,32,30],[47,68,60,78]],
 roads:[
 '19,52 13,56 9,59 6,65 6,72 9,78 14,82 20,83 27,78 34,73 37,67 42,63 50,61 58,63 63,68 66,73 73,79 81,83 87,81 92,76 94,69 92,62 88,57 80,52',
 '34,73 39,79 44,84 50,86 56,83 60,78 66,73','50,61 50,52 49,45 50,38',
 '19,52 24,51 27,47 26,43 24,38 26,34 32,30 36,27',
 '80,52 73,49 72,44 74,38 73,34 68,30 65,28','73,49 70,50 65,43 60,45 56,46 49,45'
 ]}
]
// Points are normalized against the full room artwork. Each star sits above its
// object, with a separate standing position on the open floor.
const shops=[
 [[15,30,18,62],[39,25,36,65],[60,24,70,64]],
 [[19,29,20,63],[51,25,45,64],[71,29,73,63]],
 [[39,26,32,64],[49,26,45,64],[59,26,69,64]],
 [[25,27,25,63],[50,29,45,64],[74,27,74,63]]
]
const roomRatio=1672/941
// V0.24: the second friend of each outside area (lovers[d+4]) stands across the plaza from the host: [her feet, the player's stop].
const areaFriends=[[[72,60],[66,66]],[[74,66],[67,68]],[[66,63],[60,66]],[[73,76],[66,73]]]
shops.forEach(stops=>districts.push({start:[43.8,81],host:[57.2,73],stops,limits:[8,92,61]}))
const metric=(p,q)=>Math.hypot((p[0]-q[0])*16/9,p[1]-q[1])
const between=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
function roadGraph(lines){
 const nodes=[],edges=[],links=[]
 function node(xy){
  let i=nodes.findIndex(p=>metric(p,xy)<.001)
  if(i<0){i=nodes.length;nodes.push(xy);links.push([])}
  return i
 }
 for(const line of lines){
  let last=null
  for(const pair of line.split(' ')){
   const i=node(pair.split(',').map(Number))
   if(last!==null){edges.push([last,i]);links[i].push(last);links[last].push(i)}
   last=i
  }
 }
 function snap(p){
  let best
  edges.forEach(([i,j],edge)=>{
   const a=nodes[i],b=nodes[j],ab=metric(a,b)
   const t=Math.min(1,Math.max(0,(metric(p,a)**2+ab**2-metric(p,b)**2)/(2*ab**2)))
   const xy=between(a,b,t),gap=metric(p,xy)
   if(!best||gap<best.gap)best={xy,gap,i,j,edge}
  })
  return best
 }
 // Connect partial edges at both ends, so changing direction never teleports the player.
 function path(p,q){
  const a=snap(p),b=snap(q)
  if(a.edge===b.edge)return [b.xy]
  const d=nodes.map(()=>Infinity),prev=[],open=new Set(nodes.keys())
  for(const n of [a.i,a.j])d[n]=metric(a.xy,nodes[n])
  while(open.size){
   let n
   for(const i of open)if(n===undefined||d[n]>d[i])n=i
   open.delete(n)
   for(const i of links[n]){
    const cost=d[n]+metric(nodes[n],nodes[i])
    if(cost<d[i]){d[i]=cost;prev[i]=n}
   }
  }
  const route=[b.xy],total=i=>d[i]+metric(nodes[i],b.xy)
  let n=total(b.i)<total(b.j)?b.i:b.j
  while(n!==undefined){route.unshift(nodes[n]);n=prev[n]}
  return route
 }
 function steer(p,dx,dy){
  const a=snap(p),n=[a.i,a.j].find(i=>metric(nodes[i],p)<.035)
  let best=.08,goal
  for(const i of n===undefined?[a.i,a.j]:links[n]){
   const b=nodes[i],len=metric(p,b)
   const score=((b[0]-p[0])*16/9*dx+(b[1]-p[1])*dy)/len
   if(score>best){best=score;goal=b}
  }
  return goal
 }
 return {snap,path,steer,nodes,links}
}
districts.forEach(d=>{if(d.roads)d.graph=roadGraph(d.roads)})
let region=null
function endRegion(){
 if(!region)return
 pauseRegion()
 region=null
}
function pauseRegion(){
 if(!region)return
 cancelAnimationFrame(region.frame)
 region.frame=0;region.keys.clear();region.route=[];region.after=null
 region.hero.classList.remove('stepping');region.dot.hidden=true
}
const districtTitle=d=>d===10?[seasonContent[seasonIndex()].fair,seasonContent[seasonIndex()].en+' festival']:d===9?['สถานีทะเลสาบ','Lake Station']:d===8?['สวนหิ่งห้อย','Firefly Grove']:d<4?trips[d].slice(0,2):[places[d-4][1],places[d-4][0]]
const districtArt=d=>d===10?fairPicture(seasonIndex()):d===9?'place4':d===8?'palGrove':(d<4?'place':'room')+(d%4)
const mainIndex=(d,j)=>6+d*3+j
const noteIndex=(d,j)=>d<4?d*2+j-3:8+(d-4)*3+j
const known=(d,j)=>d===10?fairKnows(j):d===9?stationKnows(j):d<4&&j<3?s.book.includes(mainIndex(d,j)):s.fieldBook.includes(noteIndex(d,j))
function journey(d){
 if(d===8&&!palProgress().grove)return
 if(!areaOpen(d))return areaGate(d)
 const grove=d===8,station=d===9,fair=d===10,season=fair?seasonIndex():0
 if(panel.open)closePanel()
 clearTimeout(timer);toast.hidePopover?.();toast.hidden=true
 stopWalking();clearHouse();endRegion()
 document.body.classList.toggle('night',s.night)
 const land=fair?fairLand(season):districts[d],shop=d>=4&&!grove&&!station&&!fair,who=fair?fairHosts[season]:shop?d-4:4+d
 const hostName=grove?'รังลึกลับ':station?'Olive':localName(who)
 const r=region={d,shop,grove,station,fair,season,who,land,keys:new Set(),frame:0,route:[],foot:0,history:[],dir:1}
 r.p=land.start.slice();r.pet=shop?[51.7,83]:[r.p[0]-7,r.p[1]]
 r.host=grove?land.host:station?stationHost:fair?[29,79]:shop?[44.6,74]:[[48,66],[49,68],[49,66],[49,61]][d]
 r.stops=land.stops.map(a=>a.slice(2))
 r.friend=areaFriends[d]||null
 const [th,en]=districtTitle(d)
 world.innerHTML=`<section class="fieldView ${shop?'shopWalk':grove?'groveView':''}">
 <div class="fieldPlane" style="--image:url(${art[districtArt(d)]})">
 <div class="fieldPins"></div>
 <i class="floorDot" hidden></i>
 <div class="fieldCast"><button class="fieldHost" aria-label="${grove?'สำรวจรัง':'คุยกับ '+hostName}" onclick="seekHost()">${pic(grove?'palEgg':station?'olive':localArt(who))}<span class="badge">!</span><strong>${hostName}</strong></button>
 ${r.friend?`<button class="fieldHost fieldFriend" aria-label="คุยกับ ${lovers[d+4].name}" onclick="seekFriend()">${pic(lovers[d+4].art)}<span class="badge">!</span><strong>${lovers[d+4].name}</strong></button>`:''}
 ${fair?fairGuestMarkup(season):''}
 ${s.pal>=0?`<div class="roomPal fieldPet">${pic(petArt(s.pal))}</div>`:''}
 <div class="roomMali fieldHero">${worn()}</div></div>
 </div>
 <div class="fieldBar"><button class="townBack cream" onclick="${grove?'journey(3)':'map()'}">${ico('next')}<span>${grove?'กลับถ้ำ':'กลับเมือง'}</span></button>
 <button class="fieldName cream" onclick="passport()"><b>${th}</b><small>${en} ${ico('next')}</small></button>
 <div class="fieldCorner"><button class="fieldTime cream" onclick="toggleFieldTime()"></button>${phoneButton()}${shop||grove||station||fair?'':`<button class="fieldLove cream" aria-label="ทำความรู้จักเพื่อนที่นี่" onclick="walkField(region.host,()=>lovePick(${d}))">${pic(29)}<b>เพื่อน</b></button>`}</div></div>
 <button class="fieldPassport cream" onclick="passport()">${pic(8)}<span>เดินทาง</span></button>
 <div class="fieldDock cream"></div>
 ${shop&&who<3?`<button class="cream shopWork" onclick="jobDetails(${who})">${pic(9)}<span>ทำงานที่ร้าน</span></button>`: ''}${d===5?benShopButton()+myShopButton():''}
 <button class="fieldOverview cream" aria-label="ดูแผนที่ทั้งหมด" onclick="fieldOverview()"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="none"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg><span>แผนที่</span></button></section>`
 r.plane=$('.fieldPlane');r.hero=$('.fieldHero');r.dot=$('.floorDot');r.pal=$('.fieldPet')
 const host=$('.fieldHost')
 put(host,land.host)
 host.style.zIndex=Math.round(land.host[1])
 if(r.friend){put($('.fieldFriend'),r.friend[0]);$('.fieldFriend').style.zIndex=Math.round(r.friend[0][1])}
 bindField(r)
 refreshRegion()
 sizeRegion()
 if(d===farmTrip)farmArrive()
}

function fieldPins(){
 if(region.grove)return grovePins()
 const {land,d,shop}=region
 return land.stops.map(([x,y],j)=>{
  const bonus=!shop&&j>=3,has=known(d,j)
  return `<button aria-label="${bonus?'จุดลับ '+(j-2):'สำรวจ '+(j+1)}" class="beacon ${has?'found':bonus?'mystery':''}" style="left:${x}%;top:${y}%" onclick="fieldStop(${j})"><span>${bonus&&!has?'?':''}</span></button>`
 }).join('')+groveGate()
}
function refreshRegion(){
 if(region.grove){groveRefresh();return}
 if(region.station){stationRefresh();return}
 if(region.fair){fairRefresh();return}
 const {d,shop,who}=region
 const activeWho=dailyHostPosition(region)
 const ready=shop||allFound(d),stamped=shop?shopMarkDone(who,region.dailyIndex):s.stamps.includes(mark(d))
 $('.fieldPins').innerHTML=fieldPins()+farmPin()
 $('.fieldTime').innerHTML=iconTime()
 $('.fieldTime').setAttribute('aria-label',s.night?'เปลี่ยนเป็นกลางวัน':'เปลี่ยนเป็นกลางคืน')
 const badge=$('.fieldHost .badge')
 badge.hidden=shop&&stamped
 badge.textContent=stamped?'✓':ready?'!':'•••'
 $('.fieldHost .badge').classList.toggle('ready',!ready||!!stamped)
 friendBadge()
 const n=[0,1,2].filter(j=>known(d,j)).length
 const side=[3,4].filter(j=>!shop&&known(d,j)).length
 $('.fieldDock').innerHTML=`<button onclick="guideNext()" class="fieldGuide">${pic(31)}<span>คำศัพท์ <b>${n}/3</b></span></button>
 ${shop?'':`<button class="clues" onclick="bonusNext()"><i>?</i> ${side}/2</button>`}
 ${farmDock()}
 ${groveGate()?'<button class="clues" onclick="approachGrove()">สวนลับ</button>':''}
 <button class="fieldTalk ${ready?'active':''}" onclick="seekHost()">${pic(localIcon(activeWho))}<span>${shop?'คุยกับ '+localName(activeWho):stamped?'ชวนคุย':ready?'รับภารกิจ':'ภารกิจ'}</span></button>`
}
function guideNext(){
 const j=[0,1,2].find(i=>!known(region.d,i))
 if(j===undefined)return fieldOverview()
 fieldStop(j)
}
function bonusNext(){
 const j=[3,4].find(i=>!known(region.d,i))
 if(j===undefined)return fieldOverview()
 fieldStop(j)
}
function toggleFieldTime(){
 s.night=!s.night;dailySyncNight();save()
 document.body.classList.toggle('night',s.night)
 if(region)refreshRegion()
 if(s.night)nightHint()
}
function fieldOverview(){
 if(region.grove){groveOverview();return}
 if(region.station){stationOverview();return}
 if(region.fair){fairOverview();return}
 const {land,d,p,who,shop}=region
 const [th,en]=districtTitle(d)
 show(8,th,`<div class="fieldMini">${pic(districtArt(d),'miniArt')}${fieldPins()}
 <button class="miniHost" style="left:${land.host[0]}%;top:${land.host[1]}%" onclick="seekHost()">${pic(localArt(who))}</button>${region.friend?`<button class="miniHost" aria-label="คุยกับ ${lovers[d+4].name}" style="left:${region.friend[0][0]}%;top:${region.friend[0][1]}%" onclick="seekFriend()">${pic(lovers[d+4].art)}</button>`:''}<i style="left:${p[0]}%;top:${p[1]}%"></i></div>
 <div class="pad"><div class="spread"><b>${en}</b>${currency()}</div>
 <small>แตะแผนที่เพื่อเดิน หรือใช้ลูกศร / WASD กด E เพื่อไปยังจุดใกล้ที่สุด จอแนวตั้งลากเพื่อมองรอบ ๆ ได้</small>
 <div class="fieldList">${land.stops.map((_,j)=>{
  const primary=!shop&&j<3,name=primary?words[mainIndex(d,j)][0]:fieldNotes[noteIndex(d,j)][0]
  return `<button class="card" onclick="fieldStop(${j})">${known(d,j)?name:(!shop&&j>=3?'จุดลับ '+(j-2):'สำรวจ '+(j+1))}</button>`
 }).join('')}<button class="card equipped" onclick="seekHost()">${localName(who)}</button>${region.friend?`<button class="card equipped" onclick="seekFriend()">${lovers[d+4].name}</button>`:''}</div>
 <button class="soft" onclick="passport()">เปลี่ยนจุดหมาย</button></div>`,'',true)
 panel.classList.add('excursion')
 $('.fieldMini').onclick=e=>{
  if(e.target.closest('button'))return
  const b=e.currentTarget.getBoundingClientRect()
  closePanel();fieldTap([(e.clientX-b.x)*100/b.width,(e.clientY-b.y)*100/b.height])
 }
}
function fieldStop(j){
 if(panel.open)closePanel()
 const r=region
 walkField(r.stops[j],()=>discover(j))
}
function discover(j){
 if(region.grove){palWord(j);return}
 if(region.station){stationWord(j);return}
 if(region.fair){fairWord(j);return}
 const {d,shop}=region
 if(!shop&&j<3)return travelCard(mainIndex(d,j))
 const id=noteIndex(d,j),[name,th,line,thai]=fieldNotes[id],fresh=!known(d,j)
 let gain=0
 if(fresh){s.fieldBook.push(id);s.coins+=5;gain=grantXp('field:'+id,xpRules.word);save();refreshRegion()}
 show(31,fresh?(shop?'พบคำศัพท์ใหม่':'พบคำศัพท์ลับ'):'ทบทวนคำศัพท์',`<div class="title"><h2 lang="en">${name}</h2>
 <button class="link" onclick="play(fieldNotes[${id}][0])">${ico('play')} ฟังคำศัพท์</button>
 <button class="link" onclick="this.textContent=fieldNotes[${id}][1]">ดูความหมาย</button></div>
 ${bubble(line,thai)}<button class="primary" onclick="closePanel()">เดินสำรวจต่อ</button>`,fresh?currency('+5')+xpChip(gain):currency())
 if(s.auto)play()
}
function seekHost(){
 if(panel.open)closePanel()
 const r=region
 walkField(r.host,talkLocal)
}
// "!" while today's talk with her still counts (the same quota as the friend page).
function friendBadge(){if(region?.friend)$('.fieldFriend .badge').hidden=!loveFree(region.d+4)}
function seekFriend(){
 if(!region?.friend)return
 if(panel.open)closePanel()
 const d=region.d
 walkField(region.friend[1],()=>meet(d+4))
}
function talkLocal(){
 if(region.grove){eggNest();return}
 if(region.station){stationTalk();return}
 if(region.fair){fairHost();return}
 const {d,who,shop}=region
 if(region.dailyIndex>=0){
  dailyMeet(region.dailyIndex,who)
  if(who===0)dailySurprise()
  return
 }
 if(shop)return go(who)
 // The mission is for the first time (of this day or night stamp); after it a tap opens the friend page.
 if(allFound(d))return s.stamps.includes(mark(d))?meet(d):challenge(d)
 const n=[0,1,2].filter(j=>!known(d,j)).length
 show(9,'ภารกิจของ '+localName(who),`<div class="title">${pic(localArt(who),'quizArt')}<h3>เหลืออีก ${n} คำ</h3></div>
 <p>เก็บคำศัพท์จากดาวสีทองให้ครบ 3 คำ แล้วกลับมาหาฉันนะ จุดสีม่วงมีคำศัพท์พิเศษให้ค้นพบด้วย</p>
 <button class="primary" onclick="guideNext()">พาไปหาดาวดวงถัดไป</button><button class="soft" onclick="closePanel()">เดินสำรวจเอง</button>`)
}
// Hold the two speakers in frame near the counter. Continue to track Mali
// beyond that area, including when the screen rotates midway through a walk.
function fieldCamera(r){
 const x=r.p[0],focus=r.shop?Math.max(x-6,Math.min(x+6,49.8)):x
 return Math.min(r.maxPan,Math.max(0,r.width*focus/100-world.clientWidth/2))
}
function sizeRegion(){
 if(!region)return
 const r=region,w=world.clientWidth,h=world.clientHeight
 if(r.shop){
  // One uniform scale for scenery, furniture, actors and touch coordinates.
  // A narrow screen pans across the room. Wide screens crop ceiling/floor.
  const height=Math.min(Math.max(h*.956,w/roomRatio),h*1.24,w*2.17)
  r.width=height*roomRatio
  r.plane.style.height=height+'px'
  r.plane.style.top=(height>=h?(h-height)*.62:Math.max(0,(h*.956-height)*.5))+'px'
  r.plane.style.left=Math.max(0,(w-r.width)/2)+'px'
 }else r.width=Math.max(w,Math.round(h*1.5))
 r.plane.style.width=r.width+'px'
 r.height=r.plane.offsetHeight
 r.maxPan=Math.max(0,r.width-w)
 r.pan=fieldCamera(r)
 drawRegion(r)
}
window.addEventListener('resize',sizeRegion)
function drawRegion(r){
 r.plane.style.transform='translate3d('+(-r.pan)+'px,0,0)'
 const scale=r.shop ? .92+(r.p[1]-61)*.004 : .65+r.p[1]*.0047
 put(r.hero,r.p)
 r.hero.style.transform='translate(-50%,-100%) scale('+r.dir*scale+','+scale+')'
 r.hero.style.zIndex=Math.round(r.p[1])+1
 if(r.pal){
  put(r.pal,r.pet)
  r.pal.style.zIndex=Math.round(r.pet[1])
  const palScale=r.shop ? .92+(r.pet[1]-61)*.004 : scale
  r.pal.style.transform='translate(-50%,-100%) scale('+palScale+')'
 }
}
function floorPoint(r,[x,y]){
 if(!r.shop)return r.land.graph.snap([x,y]).xy
 const [left,right,top]=r.land.limits
 return [Math.min(right,Math.max(left,x)),Math.min(84,Math.max(top,y))]
}
function walkField(p,after){
 const r=region
 if(!r||panel.open)return
 pauseRegion()
 const q=floorPoint(r,p)
 r.route=r.shop?[q]:r.land.graph.path(r.p,q)
 r.after=after
 put(r.dot,q);r.dot.hidden=false
 animateField(r)
}
function followFeet(r,p){
 const dist=metric(p,r.p)
 if(dist<.0001)return
 if(Math.abs(p[0]-r.p[0])>.01)r.dir=p[0]>r.p[0]?1:-1
 r.foot+=dist
 if(r.foot>=6&&!r.quick){
  r.foot=0
  const dot=document.createElement('i')
  dot.className='stepstone'
  dot.style.rotate=(Math.atan2(p[1]-r.p[1],(p[0]-r.p[0])*16/9)+Math.PI/2)+'rad'
  put(dot,r.p);r.plane.append(dot);setTimeout(()=>dot.remove(),1050)
 }
 if(r.pal){
  // Sample the trail by distance, including corners, so the pet crosses the same bridges.
  r.history.unshift([r.p,dist])
  let left=r.shop?17:10
  for(let i=0;i<r.history.length;i++){
   const [a,len]=r.history[i]
   if(left<=len){
    r.pet=between(i?r.history[i-1][0]:p,a,left/len)
    r.history.length=i+1;break
   }
   left-=len
  }
 }
 r.p=p
}
function animateField(r){
 if(r.frame)return
 r.quick=matchMedia('(prefers-reduced-motion:reduce)').matches
 r.clock=performance.now()
 r.hero.classList.add('stepping')
 function step(t){
  if(region!==r||panel.open)return pauseRegion()
  const dt=Math.min(.06,Math.max(.001,(t-r.clock)/1000))
  r.clock=t
  const held=r.keys.size
  let budget=held?dt*47:r.quick?2000:dt*74
  if(held){
   const k=i=>Number(r.keys.has(i)),dx=k(2)-k(0),dy=k(3)-k(1)
   const q=r.shop?floorPoint(r,[r.p[0]+dx*6,r.p[1]+dy*10]):r.land.graph.steer(r.p,dx,dy)
   r.route=q?[q]:[]
  }
  while(budget>0&&r.route.length){
   const q=r.route[0],len=metric(q,r.p)
   if(len<=budget){followFeet(r,q);r.route.shift()}
   else followFeet(r,between(r.p,q,budget/len))
   budget-=len
  }
  const pan=fieldCamera(r)
  r.pan+=(pan-r.pan)*(r.quick?1:Math.min(1,dt*12))
  drawRegion(r)
  if(held||r.route.length||Math.abs(pan-r.pan)>2){r.frame=requestAnimationFrame(step);return}
  const done=r.after
  pauseRegion();done?.()
 }
 r.frame=requestAnimationFrame(step)
}
function fieldTap(p){
 const r=region
 if(r.shop&&p[1]>54){
  if(metric(p,r.host)<5)return seekHost()
  if(!r.stops.some(q=>metric(p,q)<3))return walkField(p)
 }
 if(r.shop&&p[1]<=48){
  const near=r.land.stops.findIndex(([x,y])=>Math.abs(p[0]-x)<5&&p[1]>=y-3&&p[1]<=y+17)
  if(near>=0)return fieldStop(near)
 }

 if(inFarmBed(p))return farmWalk()
 if(metric(p,r.land.host)<5)return seekHost()
 if(r.friend&&metric(p,r.friend[0])<5)return seekFriend()
 if(r.fair){const g=fairGuestAt.findIndex(a=>metric(p,a[0])<5);if(g>=0)return seekGuest(g)}
 const idx=r.land.stops.findIndex(([x,y],j)=>metric(p,[x,y])<(j>=3?6:8)||metric(p,r.stops[j])<3)
 if(idx!==-1)return fieldStop(idx)
 walkField(p)
}
function bindField(r){
 const el=r.plane
 let drag=null,ignore=false
 el.onpointerdown=e=>{
  ignore=false
  if(!e.isPrimary||e.target.closest('button')||!r.maxPan)return
  drag={x:e.clientX,pan:r.pan}
 }
 el.onpointermove=e=>{
  if(!e.isPrimary||!drag)return
  const dx=e.clientX-drag.x
  if(!ignore&&Math.abs(dx)<7)return
  if(!ignore){pauseRegion();el.setPointerCapture(e.pointerId);ignore=true}
  r.pan=Math.max(0,Math.min(r.maxPan,drag.pan-dx));drawRegion(r)
 }
 el.onpointercancel=el.onpointerup=()=>{drag=null}
 el.onclick=e=>{
  if(ignore||e.target.closest('button'))return
  const b=el.getBoundingClientRect()
  fieldTap([(e.clientX-b.x)*100/b.width,(e.clientY-b.y)*100/b.height])
 }
}
function nearestField(){
 const r=region
 const sites=[r.land.host,...r.stops,...(r.friend?[r.friend[1]]:[])]
 let best=0
 sites.forEach((p,i)=>{if(metric(r.p,p)<metric(r.p,sites[best]))best=i})
 if(best===0)seekHost();else if(best>r.stops.length)seekFriend();else fieldStop(best-1)
}
document.addEventListener('keydown',e=>{
 const r=region
 if(!r||panel.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){map();return}
 if(e.key.toLowerCase()==='e'&&!e.repeat)return nearestField()
 const k=houseKey(e)
 if(k<0)return
 e.preventDefault()
 if(e.repeat)return
 if(!r.keys.size)pauseRegion()
 r.keys.add(k);r.keyStart=r.p;animateField(r)
})
document.addEventListener('keyup',e=>{
 if(!region)return
 const r=region,k=houseKey(e)
 if(!r.keys.delete(k)||r.keys.size)return
 r.route=[]
 // A quick keyboard tap can start and finish between animation frames.
 if(r.p===r.keyStart){
  const dx=[-1,0,1,0][k],dy=[0,-1,0,1][k]
  const q=r.shop?floorPoint(r,[r.p[0]+dx*3,r.p[1]+dy*3]):r.land.graph.steer(r.p,dx,dy)
  if(q){const p=between(r.p,q,Math.min(1,4/Math.max(.01,metric(r.p,q))))
   const near=r.stops.findIndex(v=>metric(p,v)<2.4)
   if(near>=0&&!known(r.d,near))return fieldStop(near)
   return walkField(p)
  }
 }
 const j=r.stops.findIndex(p=>metric(r.p,p)<3.6)
 if(j>=0&&!known(r.d,j))fieldStop(j)
})
window.addEventListener('blur',pauseRegion)


function regionTabs(shops=false){
 return `<div class="regionTabs"><button class="${shops?'soft':'primary'}" onclick="passport()">สถานที่ท่องเที่ยว</button>
 <button class="${shops?'primary':'soft'}" onclick="localTrips()">ในเมือง</button></div>`
}
function localTrips(){
 show(8,'สมุดเดินทาง',regionTabs(true)+`<div class="album">${shops.map((a,i)=>`<button class="postcard" onclick="townTrip(${i})">${pic('room'+i)}<div class="spread"><span><b>${places[i][1]}</b><small>${places[i][0]}</small></span><span>${a.filter((_,j)=>known(i+4,j)).length}/3</span></div></button>`).join('')}</div>
 <small>แตะพื้นเพื่อเดิน แตะดาวเพื่อเก็บคำศัพท์ หรือแตะชาวเมืองเพื่อคุย</small>`)
 panel.classList.add('excursion')
}
function townTrip(i){
 if(region){s.where=i+8;save();journey(i+4)}
 else visit(i)
}


