const dailyContent=[{"shop": 0, "gift": 21, "giftName": "คัพเค้กวานิลลา", "price": 15, "memory": ["เวลาพักของ Mia", "Would you like to share a cup of tea?", "มาดื่มชาด้วยกันไหม", "I'd love to.", "Here's to more afternoons like this!", "ขอให้เรามีช่วงบ่ายแบบนี้อีกบ่อย ๆ นะ"], "orders": [{"line": "Can you set out two cups of tea?", "thai": "ช่วยจัดชาสองถ้วยให้หน่อยได้ไหม", "answers": ["Two cups of tea.", "Two cupcakes.", "One cup of tea."], "items": [21, 20, 22], "sequence": [1, 1], "words": [["cup", "ถ้วย"], ["tray", "ถาด"]]}, {"line": "Could you bring a cupcake and some orange juice?", "thai": "ช่วยเอาคัพเค้กกับน้ำส้มมาให้หน่อยได้ไหม", "answers": ["A cupcake and orange juice.", "A cupcake and tea.", "Just orange juice."], "items": [21, 20, 22], "sequence": [0, 2], "words": [["cupcake", "คัพเค้ก"], ["orange juice", "น้ำส้ม"]]}]}, {"shop": 2, "gift": 27, "giftName": "เดซี่ห่อริบบิ้น", "price": 15, "memory": ["ช่อแรกของ Lily", "Would you like to make a bouquet together?", "มาจัดช่อดอกไม้ด้วยกันไหม", "Let's do it!", "I'll remember the flowers we picked today.", "ฉันจะจำดอกไม้ที่เราเลือกด้วยกันวันนี้ไว้"], "orders": [{"line": "Could you pick a tulip and a daisy?", "thai": "ช่วยเลือกทิวลิปหนึ่งดอกกับเดซี่หนึ่งดอกได้ไหม", "answers": ["A tulip and a daisy.", "Two roses.", "A rose and a daisy."], "items": [26, 27, 28], "sequence": [0, 1], "words": [["tulip", "ทิวลิป"], ["daisy", "เดซี่"]]}, {"line": "I'd like two roses and a daisy, please.", "thai": "ขอกุหลาบสองดอกกับเดซี่หนึ่งดอกค่ะ", "answers": ["Two roses and a daisy.", "Two daisies and a rose.", "A rose and a tulip."], "items": [26, 27, 28], "sequence": [2, 2, 1], "words": [["rose", "กุหลาบ"], ["bouquet", "ช่อดอกไม้"]]}]}];
Object.assign(voice,{"Can you set out two cups of tea?": "@@assets/mp3/5e1346abb5aadc6d.mp3@@", "Could you bring a cupcake and some orange juice?": "@@assets/mp3/6079f011c39b7e01.mp3@@", "Could you pick a tulip and a daisy?": "@@assets/mp3/7a90700424b8f859.mp3@@", "Here's to more afternoons like this!": "@@assets/mp3/66b4c5070d84b1eb.mp3@@", "I'd like two roses and a daisy, please.": "@@assets/mp3/56e35003740b8987.mp3@@", "I'll remember the flowers we picked today.": "@@assets/mp3/4281580b39428942.mp3@@", "Would you like to make a bouquet together?": "@@assets/mp3/7a54432db5763acf.mp3@@", "Would you like to share a cup of tea?": "@@assets/mp3/03ef2a12b91400a3.mp3@@", "bouquet": "@@assets/mp3/fe36a15f89cbde56.mp3@@", "cup": "@@assets/mp3/ffccf6db0ed4c831.mp3@@", "cupcake": "@@assets/mp3/178383dd32091172.mp3@@", "daisy": "@@assets/mp3/e2e83a5d32e771b8.mp3@@", "orange juice": "@@assets/mp3/bd8e60f85cde4ce4.mp3@@", "rose": "@@assets/mp3/b7fc80a9d0ee3fb2.mp3@@", "tray": "@@assets/mp3/6eca5b5c2de1d87c.mp3@@", "tulip": "@@assets/mp3/4ff9ca114249096e.mp3@@"});
const dailyPeriods=[['09:00','เช้า'],['14:00','บ่าย'],['19:00','เย็น']]
const dailyPeople=dailyContent.map(person=>({...person,name:places[person.shop][2],icon:4+person.shop}))
const newDaily=()=>({day:1,period:0,friend:[0,0],quests:[0,0],gifts:[0,0],bag:[],memories:[0,0],words:[]})

function dailyState(){
 if(!s.daily)s.daily={...newDaily(),period:s.night?2:0}
 return s.daily
}
function dailyLocation(index){
 return dailyPeople[dailyState().period===1?1-index:index].shop
}
function dailyVisitor(shop){
 return dailyPeople.findIndex((_,index)=>dailyLocation(index)===shop)
}
// Done today: only the visiting friend's task of this game day, so it comes back after sleeping.
// A lesson cleared for good (cleared()) is a separate thing and never answers this.
function shopTaskDone(shop,visitor){
 if(visitor<0)return false
 const state=dailyState()
 return state.quests[visitor]===state.day
}
// The check or "!" inside a shop: today's task if a friend visits, otherwise (no daily task there) the lesson.
const shopMarkDone=(shop,visitor)=>visitor<0?cleared(shop):shopTaskDone(shop,visitor)
// Everything to do today, from one place: the map marks, the task list, the sleep sheet, the morning card and the dot on the task button.
function dailyTasks(){
 const state=dailyState()
 return {
  day:state.day,
  friends:dailyPeople.map((person,index)=>({index,name:person.name,icon:person.icon,where:places[dailyLocation(index)][1],done:state.quests[index]===state.day})),
  shifts:jobsData.map((job,shop)=>({shop,title:job.title,where:places[shop][1],done:jobPaid(shop)})),
  // Only for a player who has a stall. With nothing on the shelf or in the box there is nobody to serve: idle, not open work.
  stall:s.stall?{served:stallServed(),done:stallServed()>=guestsPerDay,idle:!s.stall.shelf.some(x=>x.c>=0)&&!s.farm?.box.some(n=>n>0)}:null
 }
}
const stallPending=t=>!!t.stall&&!t.stall.done&&!t.stall.idle
const dailyPending=()=>{const t=dailyTasks();return Number(stallPending(t))+t.friends.filter(x=>!x.done).length+t.shifts.filter(x=>!x.done).length}
function dailyBoard(){
 const t=dailyTasks(),left=dailyPending()
 const row=(x,action,icon,title)=>`<button class="card row" onclick="${action}">${pic(icon,'friend')}<div><h3>${title}</h3><small>${x.where}</small></div>${x.done?'<span class="chip">✓ ทำแล้ว</span>':ico('next')}</button>`
 show(9,'ภารกิจวันนี้',`<div class="spread"><b>วันที่ ${t.day}</b><span class="chip">${left?'เหลือ '+left+' งาน':'ครบแล้ว'}</span></div>
 ${practiceRow()}
 <h3>ภารกิจเพื่อน</h3><div class="stack">${t.friends.map(x=>row(x,'dailyContact('+x.index+')',x.icon,x.name)).join('')}</div>
 <h3>งานพิเศษที่ร้าน</h3><div class="stack">${t.shifts.map(x=>row(x,'jobDetails('+x.shop+')',jobMarks[x.shop],x.title)).join('')}</div>
 ${t.stall?`<h3>ร้านของฉัน</h3><button class="card row" onclick="stallGo()">${pic(14,'friend')}<div><h3>รับลูกค้าที่ร้าน</h3><small>${t.stall.done||!t.stall.idle?'รับแล้ว '+t.stall.served+' / '+guestsPerDay+' คน':'ยังไม่มีของขาย เก็บเกี่ยวที่ไร่ก่อน'}</small></div>${t.stall.done?'<span class="chip">✓ ทำแล้ว</span>':ico('next')}</button>`:''}
 <small>นอนแล้วทุกอย่างเปิดใหม่ในวันถัดไป</small><button class="soft" onclick="townPhone()">โทรศัพท์ชาวเมือง</button>`)
}
function dailyOrder(index){
 return dailyPeople[index].orders[(dailyState().day-1)%2]
}
function dailyLabel(){
 const state=dailyState()
 return 'วันที่ '+state.day+' · '+dailyPeriods[state.period].join(' ')
}
// Morning and afternoon move the clock. The evening step is sleeping, which is the only thing that changes the day.
function dailyAdvance(){
 const state=dailyState()
 if(state.period===2)sleepNight()
 else{
  state.period++
  s.night=state.period===2
  save()
  sleepRefresh()
  if(s.night)nightHint()
 }
 townPhone()
}
function dailySyncNight(){
 dailyState().period=s.night?2:0
 updatePhone()
}
function phoneButton(){
 return '<button class="cream townPhone" onclick="townPhone()" aria-label="โทรศัพท์ชาวเมือง'+(mailReady()?' · มีจดหมายใหม่':'')+'">'+mailDot()+pic(44)+'<span>'+dailyPeriods[dailyState().period][0]+'</span></button>'
}
function updatePhone(){
 const phone=$('.townPhone span:not(.dot)')
 if(phone)phone.textContent=dailyPeriods[dailyState().period][0]
}
function townPhone(){
 const state=dailyState()
 show(44,'โทรศัพท์ชาวเมือง',`
 <div class="spread"><strong>${dailyLabel()}</strong>${state.period===2?'<button class="primary" onclick="phoneSleep()">กลับบ้านไปนอน</button>':'<button class="soft" onclick="dailyAdvance()">รอถึง'+dailyPeriods[state.period+1][1]+'</button>'}</div>
 ${state.period===2?sleepNote():''}
 <div class="stack dailyCards">${dailyPeople.map((person,index)=>`<button class="card row" onclick="dailyContact(${index})">
 ${pic(person.icon,'friend')}<div><h3>${person.name}</h3><small>${places[dailyLocation(index)][1]} · ${state.quests[index]===state.day?'ช่วยแล้ววันนี้':'มีงานให้ช่วย'}</small></div><span class="chip">♥ ${state.friend[index]}</span></button>`).join('')}</div>
 <div class="grid"><button class="soft" onclick="dailyBoard()">ภารกิจวันนี้${dailyPending()?' · '+dailyPending():''}</button><button class="soft" onclick="jobsBoard()">งานพิเศษ</button><button class="soft" onclick="seasonCalendar()">ปฏิทินฤดูกาล</button><button class="soft" onclick="dailyStore()">ร้านของขวัญ</button><button class="soft" onclick="dailyMemories()">ความทรงจำ</button><button class="soft mailShort" onclick="mailbox()">กล่องจดหมาย${mailDot()}</button><button class="soft" onclick="dailyWords()">คำศัพท์ใหม่ · ${state.words.length}</button><button class="soft" onclick="social()">เพื่อนต่างเมือง</button></div>`)
}
function dailyContact(index){
 const state=dailyState(),person=dailyPeople[index],shop=dailyLocation(index)
 show(person.icon,'ข้อความจาก '+person.name,`
 <div class="card"><strong>${person.name} · ${dailyPeriods[state.period][0]}</strong>
 <p>${state.period===1?'บ่ายนี้ฉันมาเยี่ยมเพื่อนที่':'วันนี้เจอกันที่'}${places[shop][1]}นะ ${state.quests[index]!==state.day?'มีงานเล็ก ๆ ให้ช่วยด้วย':''}</p></div>
 <button class="primary" onclick="dailyVisit(${index})">เดินไปหา ${person.name}</button>
 <button class="soft" onclick="townPhone()">กลับโทรศัพท์</button>`)
}
function dailyVisit(index){
 const shop=dailyLocation(index)
 if(region?.d===shop+4){seekHost();return}
 if(region||indoors)map()
 visit(shop)
}
function dailyHostPosition(r){
 const index=r.shop?dailyVisitor(r.who):-1
 r.host=index<0?(r.shop?[44.6,74]:[[48,66],[49,68],[49,66],[49,61]][r.d]):[[57.2,73],[63,77],[35,77]][dailyState().period]
 r.dailyIndex=index
 const host=$('.fieldHost')
 const who=index<0?r.who:dailyPeople[index].shop
 if(host.dataset.character!==String(who)){
  host.dataset.character=String(who)
  host.innerHTML=pic(localArt(who))+'<span class="badge">!</span><strong>'+localName(who)+'</strong>'
  host.setAttribute('aria-label','คุยกับ '+localName(who))
 }
 put(host,index<0?r.land.host:r.host)
 host.style.zIndex=Math.round(r.host[1])
 return who
}
function dailyMeet(index,shop){
 const state=dailyState(),person=dailyPeople[index]
 const done=state.quests[index]===state.day
 const hasGift=state.bag.includes(index)&&state.gifts[index]!==state.day
 show(person.icon,person.name,dailyScene(index,shop)+`
 <div class="chat dailyChat"><div class="spread"><strong>${places[shop][1]}</strong><span class="chip">♥ ${state.friend[index]} / 5</span></div>
 <button class="primary" onclick="dailyChallenge(${index},${shop})">${done?'ทบทวนงานวันนี้':'ช่วยงานวันนี้'}</button>
 ${hasGift?`<button class="soft" onclick="dailyGive(${index},${shop})">มอบ${person.giftName}</button>`:''}
 ${state.friend[index]>=3?`<button class="soft" onclick="dailyMemory(${index})">${state.memories[index]?'ดูความทรงจำ':'ชวนใช้เวลาด้วยกัน'}</button>`:''}
 <div class="duos"><button class="soft" onclick="go(${shop})">ภารกิจแนะนำตัว${cleared(shop)?'':' • ยังไม่ผ่าน'}</button><button class="soft" onclick="townPhone()">โทรศัพท์</button></div>${leaveShopButton()}</div>`,'',true)
}
const leaveShopButton=(cls='soft')=>region?.shop?'<button class="'+cls+' leaveShop" onclick="closePanel();map()">ออกจากร้าน กลับเมือง</button>':''
function dailyScene(index,shop){
 const person=dailyPeople[index]
 return `<div class="stage dailyScene" style="background-image:url(${art['room'+shop]})">
 <span class="stageGuy">${pic(person.icon)}<b>${person.name}</b></span><span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span></div>`
}
const questPay=25
const quotaText=what=>what+'ครบโควตาของวันจริงวันนี้แล้ว รางวัลลดลงจนถึงพรุ่งนี้'
let dailyRun
function dailyChallenge(index,shop){
 const order=dailyOrder(index),person=dailyPeople[index]
 dailyRun={index,shop,day:dailyState().day,items:[],choices:mix(order.answers),locked:false}
 show(person.icon,'งานของ '+person.name,dailyScene(index,shop)+`<div class="chat dailyChat">
 ${bubble(order.line,order.thai)}
 <p>ตอบกลับเป็นภาษาอังกฤษ</p>
 ${rank()===0?dailyOptions():`<details ${rank()===1?'open':''}><summary>ดูตัวเลือก</summary>${dailyOptions()}</details>`}
 ${form('พิมพ์ตอบเป็นภาษาอังกฤษ…','dailyTypedReply',false)}${warning}
 <button class="soft" onclick="dailyMeet(${index},${shop})">กลับ</button></div>`,'',true)
 if(s.auto)play()
}
function dailyOptions(){
 return dailyRun.choices.map((answer,i)=>`<button class="choice" lang="en" onclick="dailyReply(dailyRun.choices[${i}])">${answer}</button>`).join('')
}
function dailyTypedReply(reply){
 dailyReply(reply,'typed')
}
function dailyReply(reply,method='choice'){
 const task=dailyRun,order=dailyOrder(task.index)
 if(task.day!==dailyState().day||task.locked)return
 if(!equal(reply,order.answers[0])){
  task.miss=true;bookMiss('d:'+task.index+'-'+(dailyState().day-1)%2)
  $('#warning').textContent='ลองตรวจชนิดและจำนวนอีกครั้งนะ'
  return
 }
 task.locked=true
 task.method=method
 learnAnswer(method,!task.miss,rank())
 dailyPack()
}
function dailyPack(){
 const task=dailyRun,order=dailyOrder(task.index),person=dailyPeople[task.index]
 const shopOrder=person.shop===0
 show(person.icon,shopOrder?'จัดถาดให้ Mia':'เลือกดอกไม้ให้ Lily',`
 ${bubble(order.line,order.thai)}
 <div class="dailyTray" aria-label="ของที่เลือก">${task.items.map(i=>pic(order.items[i],'friend')).join('')||'<small>แตะของด้านล่างเพื่อใส่ลงตะกร้า</small>'}</div>
 <div class="dailyItems">${order.items.map((icon,i)=>`<button class="card" onclick="dailyPick(${i})" ${task.items.length===order.sequence.length?'disabled':''}>${pic(icon,'friend')}<span>${(shopOrder?['คัพเค้ก','ชา','น้ำส้ม']:flowerNames)[i]}</span></button>`).join('')}</div>
 ${warning}<div class="duos"><button class="soft" onclick="dailyUndo()" ${task.items.length?'':'disabled'}>เอาชิ้นล่าสุดออก</button>
 <button class="primary" onclick="dailyFinish()" ${task.items.length===order.sequence.length?'':'disabled'}>ส่งให้ ${person.name}</button></div>`)
}
function dailyPick(index){
 if(dailyRun.items.length>=dailyOrder(dailyRun.index).sequence.length)return
 dailyRun.items.push(index)
 dailyPack()
}
function dailyUndo(){
 dailyRun.items.pop()
 dailyPack()
}
function dailyFinish(){
 const {index,shop,day,items,method}=dailyRun,order=dailyOrder(index),state=dailyState()
 if(day!==state.day)return townPhone()
 const tally=list=>list.slice().sort().join(',')
 if(tally(items)!==tally(order.sequence)){
  $('#warning').textContent='ชนิดหรือจำนวนยังไม่ตรง ลองฟังแล้วจัดใหม่ได้ค่ะ'
  return
 }
 const earns=state.quests[index]!==day
 let xpGain=0,full=true
 const learned=order.words.filter(([word])=>!state.words.includes(word))
 state.words.push(...learned.map(([word])=>word))
 if(earns){
  state.quests[index]=day
  full=quotaTake('quest')
  if(full)state.friend[index]=Math.min(5,state.friend[index]+1)
  s.coins+=full?questPay:lessPay(questPay)
  xpGain=full&&grantXp('quest:'+index,xpRules.quest,1)||grantXp('workAgain',againXp,againCap)
  s.skills[method==='typed'?3:0]++
  const other=state.quests[1-index]
  if(full&&other===day)s.stars++
  ring()
 }
 save()
 if(region?.shop)refreshRegion()
 else if(!region&&!indoors)map()          // the mark above the friend follows at once
 dailyRun=null
 show(33,'ส่งงานให้ '+dailyPeople[index].name,`<p>${earns&&!full?quotaText('ภารกิจเพื่อน')+' ได้รับ '+lessPay(questPay)+' เหรียญ '+xpChip(xpGain):earns?'ได้รับ 25 เหรียญ และเพิ่มหัวใจ 1 ดวงจนถึงระดับสูงสุด'+(state.quests[1-index]===day?' · ทำครบสองงานวันนี้ รับ 1 ดาว':'')+' '+xpChip(xpGain):'ทบทวนงานวันนี้เรียบร้อย'}</p>
 ${learned.length?`<button class="soft" onclick="dailyWords()">คำศัพท์ใหม่ · ${learned.map(([word])=>word).join(', ')}</button>`:''}
 ${leaveShopButton('primary')||'<button class="primary" onclick="closePanel()">กลับเมือง</button>'}<button class="soft" onclick="dailyMeet(${index},${shop})">กลับไปคุย</button>`)
}
function dailyWords(){
 const words=new Map(dailyPeople.flatMap(person=>person.orders.flatMap(order=>order.words)))
 const collected=dailyState().words
 show(31,'คำศัพท์จากงานประจำวัน',collected.length?collected.map(word=>`<div class="card row"><div><strong lang="en">${word}</strong><br><small>${words.get(word)}</small></div><button class="soft" onclick="play('${word}')">ฟังคำศัพท์</button></div>`).join(''):'<p>ช่วยงาน Mia หรือ Lily เพื่อเก็บคำศัพท์ลงสมุด</p>')
}
function dailyStore(){
 const state=dailyState()
 show(14,'ร้านของขวัญ',dailyPeople.map((person,i)=>`<div class="card row">${pic(person.gift,'friend')}<div><h3>${person.giftName}</h3><small>${person.name} ชอบของชิ้นนี้</small></div>
 <button class="soft" onclick="dailyBuy(${i})" ${state.bag.includes(i)||s.coins<person.price?'disabled':''}>${state.bag.includes(i)?'อยู่ในกระเป๋า':currency(person.price)}</button></div>`).join('')+
 '<button class="soft" onclick="townPhone()">กลับโทรศัพท์</button>',currency())
}
function dailyBuy(index){
 const person=dailyPeople[index],state=dailyState()
 if(!person||state.bag.includes(index)||s.coins<person.price)return
 state.bag.push(index)
 s.coins-=person.price
 save()
 dailyStore()
}
function dailyGive(index,shop){
 const state=dailyState(),position=state.bag.indexOf(index)
 if(position<0||state.gifts[index]===state.day)return
 state.bag.splice(position,1)
 state.gifts[index]=state.day
 state.friend[index]=Math.min(5,state.friend[index]+1)
 save()
 dailyMeet(index,shop)
 msg('ส่งของขวัญแล้ว ♥')
}
function dailyMemories(){
 const state=dailyState()
 show(29,'สมุดความทรงจำ',dailyPeople.map((person,index)=>`<button class="card row" onclick="dailyMemory(${index})" ${state.friend[index]>=3?'':'disabled'}>
 ${pic(person.icon,'friend')}<div><strong>${person.memory[0]}</strong><br><small>${state.memories[index]?'วันที่ '+state.memories[index]:state.friend[index]>=3?'มีคำชวนใหม่':'ปลดล็อกเมื่อสนิทกัน 3 หัวใจ'}</small></div></button>`).join('')+
 '<button class="soft" onclick="townPhone()">กลับโทรศัพท์</button>')
}
function dailyMemory(index,accepted=false){
 const state=dailyState(),person=dailyPeople[index]
 if(state.friend[index]<3)return
 const [title,line,thai,reply,end,endThai]=person.memory
 if(accepted&&!state.memories[index]){state.memories[index]=state.day;save()}
 const remembered=state.memories[index]>0
 show(29,title,dailyScene(index,person.shop)+`<div class="chat dailyChat">${bubble(remembered?end:line,remembered?endThai:thai)}
 ${remembered?`<p>บันทึกไว้เมื่อวันที่ ${state.memories[index]}</p>`:`<button class="primary" lang="en" onclick="dailyMemory(${index},true)">${reply}</button>`}
 <button class="soft" onclick="dailyMemories()">กลับสมุดความทรงจำ</button></div>`,'',true)
 if(s.auto)play()
}

function dailySurprise(){
 const state=dailyState()
 if(state.day<2||state.day%3!==2||state.period!==1||state.surpriseDay===state.day||!quotaLeft('surprise'))return
 quotaTake('surprise')
 state.surpriseDay=state.day
 s.coins+=10
 save()
 msg('เจอซองขอบคุณใต้ถาดชา · +10 เหรียญ')
}
