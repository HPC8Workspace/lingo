// V0.23: the husband or wife moves in, stands in the room of that time of the day, the family points (one a real day, with
// today's talk) and the nursery. Everything saved is in s.family. Parting is loveLeave() in 43-love-scene.js, which calls
// familyLeave(): the partner goes, the nursery and the children (48-kids.js) stay.
const familyMax=7
const familyFresh=()=>({home:false,pts:0,room:false,stork:'',kids:[]})
function family(){
 const f=s.family??={}
 for(const [k,v] of Object.entries(familyFresh()))if(f[k]===undefined)f[k]=v
 return f
}
const familyHome=()=>!!(s.family?.home&&s.love?.wed)
// Sentences: docs/v0.23-lines.md. ask is a row like those of 41-love-lines.js.
const familySay={ask:['','','Would you like to live with me?','มาอยู่ด้วยกันไหม','The shop closes at five.','live with me|live together|move in'],
 yes:['Yes! I would love to.','ได้เลย ฉันอยากอยู่ด้วย'],in:['This feels like home already.','รู้สึกเหมือนเป็นบ้านแล้ว']}
// Greetings at home by dailyState().period: morning, afternoon, night.
const familyHello=[
 [['Breakfast is almost ready.','มื้อเช้าใกล้เสร็จแล้ว'],['I made some tea for you.','ฉันชงชาไว้ให้คุณ']],
 [["Let's take a short break.",'มาพักสักหน่อยกันเถอะ'],['How is your day going?','วันนี้เป็นยังไงบ้าง']],
 [['You must be tired. Come and sit down.','เหนื่อยแล้วใช่ไหม มานั่งพักก่อน'],['The stars are bright tonight.','คืนนี้ดาวสว่างจัง']]
]

// ---- Moving in: from the day (in the game) after the wedding, in a house of any size.
const moveInOpen=d=>lovePartner(d)&&!!s.love.wed&&!familyHome()&&dailyState().day>s.love.wed
function familyButton(d){
 if(!lovePartner(d)||!s.love.wed)return ''
 if(familyHome())return storkButton()+familyLink()
 return moveInOpen(d)?`<button class="primary pink" onclick="moveIn(${d})">${pic(12,'inline')} ชวนมาอยู่ด้วยกัน</button>`:
  `<button class="soft" disabled>${pic(12,'inline')} ชวนมาอยู่ด้วยกันได้หลังตื่นนอนพรุ่งนี้</button>`
}
let moveStep=null
function moveIn(d){
 if(!moveInOpen(d))return meet(d)
 moveStep={d}
 loveTask=loveTurn(familySay.ask,()=>moveInYes(d))
 loveStage(d,'ชวน '+lovers[d].name+' มาอยู่ด้วยกัน',`<p class="title">พูดเป็นภาษาอังกฤษ: “${familySay.ask[3]}”</p>${loveAnswer()}${warning}${goBack(d,'ไว้ก่อน')}`,loveFace(d),'inside0')
 current=''
}
function moveInYes(d){
 const line=familySay.yes
 loveStage(d,lovers[d].name,bubble(...line,loveHas(d,line[0]))+`<button class="primary pink" onclick="moveInDone()">ยินดีต้อนรับกลับบ้าน</button>`,loveFace(d,2),'inside0')
 loveHold('.loveBox')
 if(s.auto)play()
}
function moveInDone(){
 const scene=moveStep
 moveStep=null
 if(!scene)return
 if(!moveInOpen(scene.d))return meet(scene.d)      // the save changed meanwhile (a restored file)
 family().home=true
 const gain=grantXp('movein',20)
 save();ring()
 const d=scene.d,line=familySay.in
 loveShow(d,'บ้านของเรา',`${bubble(...line,loveHas(d,line[0]))}<div class="center">${xpChip(gain)}</div>
 <p class="title">${lovers[d].name} ย้ายมาอยู่บ้านคุณแล้ว คุยกันวันละครั้งได้แต้มครอบครัว</p>
 <button class="primary" onclick="familyVisit()">ดูที่บ้าน</button>${goBack(d,'กลับ')}`)
 if(s.auto)play()
 homePeople()
}
function familyVisit(){
 if(region)map()
 enterHouse(s.house,spouseRoom())
}
// Today's talk at home. Says whether a point was added; called by loveWarm() after the day's limit was counted.
function familyPoint(){
 if(!familyGrows()||s.family.pts>=familyMax)return
 s.family.pts++
}
const familyBar=()=>!familyGrows()?'':`<div class="warmBar"><small>แต้มครอบครัว ${s.family.pts}/${familyMax} ${s.family.pts<familyMax?'· คุยวันละครั้งได้ 1 ไม่ลดเมื่อหยุดเล่น':'· เต็มแล้ว'}</small><div class="progress"><i style="--p:${s.family.pts*100/familyMax}%"></i></div></div>`
function familyLeave(){
 if(s.family)Object.assign(s.family,{home:false,pts:0,stork:''})
 homePeople()
}

// ---- In the house. Mornings in the living room, afternoons in the greenhouse if there is one, nights in the bedroom.
const spouseRoom=()=>[0,s.house>=2?2:0,s.house>=1?1:0][dailyState().period]
// Places on the floor away from the word stars and the door, the first one beside the player's own so that a narrow screen
// shows it at once. The first one with no furniture in front is used.
const spouseSpots=[[[41,65],[61,65],[83,65]],[[41,64],[60,64],[70,64]],[[41,65],[59,65],[84,65]]]
const homeSpotFree=(room,[x,y])=>!floorProps(room).some(e=>{
 const [tx,ty]=decorSlots[room][e.slot]
 return !decorItems[e.item].flat&&Math.abs(tx-x)<9&&ty>=y-2&&ty<y+13
})
const spouseSpot=room=>spouseSpots[room].find(spot=>homeSpotFree(room,spot))||spouseSpots[room][0]
// Walks up to somebody in the room, then opens the talk. With furniture all around it opens from where the player stands.
function homeApproach(x,y,talk){
 const to=inBounds(x+(x>50?-9:9),y+4,indoors.room)
 if(decorPath(indoors,to).length)indoorWalk(...to,talk)
 else talk()
}
function spousePlace(){
 $('.roomSpouse')?.remove()
 const a=indoors
 if(!a||!a.scene||a.size!==s.house||!familyHome()||a.room!==spouseRoom())return
 const d=s.love.partner,[x,y]=spouseSpot(a.room),el=document.createElement('button')
 el.className='roomSpouse'
 el.setAttribute('aria-label','คุยกับ '+lovers[d].name)
 el.innerHTML=pic(lovers[d].art)
 el.onclick=()=>homeApproach(x,y,spouseTalk)
 put(el,[x,y])
 el.style.zIndex=Math.round(y*10)
 a.scene.append(el)
}
function spouseTalk(){
 if(!familyHome())return
 const d=s.love.partner,state=dailyState(),list=familyHello[state.period],line=list[state.day%list.length]
 loveShow(d,lovers[d].name+' · ที่บ้าน',`${bubble(...line,loveHas(d,line[0]))}${familyBar()}${storkButton()}
 <button class="primary" onclick="loveTalk(${d})">คุยวันนี้${loveFree(d)?'':' · ฝึก'}</button><button class="soft" onclick="meet(${d})">หน้าของ ${lovers[d].name}</button>${familyLink()}<button class="soft" onclick="closePanel()">ไว้คุยกันใหม่</button>`)
 if(s.auto)play()
}

// ---- The nursery: room 3 of the house. It needs the second floor and level 10, and is paid once. Coins never buy a child.
const hasNursery=()=>!!s.family?.room
const ownsRoom=room=>room===3?hasNursery():room<=s.house
// Should the owner's picture inside3 be missing, the bedroom in softer colours with things of the game stands in for it. The
// words, the floor and the places for furniture are the same for both pictures (docs/v0.23-art-prompts.md).
const roomPicture=room=>room===3&&!art.inside3?`background-image:linear-gradient(#a4e6cc4d,#ffe6a84d),linear-gradient(#8fdcf0,#fff0b8),url(${art.inside1});background-blend-mode:color,soft-light,normal`:`background-image:url(${art['inside'+room]})`
const nurseryThings=[['dec5',82,59,14],[48,79,45.5,6],[52,87,43.5,6.4],[65,50,17,6.5]]
const nurseryProps=()=>art.inside3?'':nurseryThings.map(([k,x,y,w])=>`<span class="nurseryProp" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}%">${pic(k)}</span>`).join('')
function nurseryCard(){
 if(!hasNursery()&&!familyHome())return ''
 const {coins,lv}=priceOf('nursery')
 return `<button class="card row plan nurseryPlan" onclick="nurseryAsk()">${pic(48,'friend')}<div><b>ห้องเด็ก</b><small>${hasNursery()?'ห้องที่เพิ่มให้ครอบครัว':'เพิ่มในบ้านที่มีชั้นสอง สร้างเมื่อไรก็ได้'}</small></div>
 <span>${hasNursery()?'เดินชม '+ico('next'):s.house<1?'ต่อเติมชั้นสองก่อน':hasLevel(lv)?currency(coins):lockTag(lv)}</span></button>`
}
// What is still missing, as a sentence. Empty: it can be built now.
function nurseryNeeds(){
 const {coins,lv}=priceOf('nursery')
 return !familyHome()?'สร้างได้เมื่อคู่สมรสย้ายเข้ามาแล้ว':s.house<1?'ต่อเติมชั้นสองก่อน แล้วค่อยสร้างห้องเด็ก':!hasLevel(lv)?lockText(lv):
  homeBalance()<coins?'เก็บเพิ่มอีก '+(coins-homeBalance())+' เหรียญ':''
}
function nurseryAsk(){
 if(hasNursery())return home(s.house,3)
 const need=nurseryNeeds(),{coins}=priceOf('nursery')
 if(need)return msg(need)
 show(12,'สร้างห้องเด็ก',`<div class="decorMap nurseryLook" style="${roomPicture(3)}">${nurseryProps()}</div>
 <p>ใช้ ${coins} เหรียญ จ่ายครั้งเดียว หลังสร้างจะเหลือรวม ${homeBalance()-coins} เหรียญ</p><small>ได้ห้องใหม่ให้แต่ง และคำศัพท์ใหม่ 3 คำ</small>
 <button class="primary" onclick="nurseryBuild()">ยืนยัน ${currency(coins)}</button><button class="soft" onclick="housePlans()">ยกเลิก</button>`,currency())
}
function nurseryBuild(){
 if(hasNursery()||nurseryNeeds())return
 payForHome(priceOf('nursery').coins)
 family().room=true
 const gain=grantXp('nursery',20)
 save();ring();home(s.house,3)
 msg('ห้องเด็กเสร็จแล้ว +'+gain+' XP')
}
