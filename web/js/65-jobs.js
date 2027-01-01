const jobsData=[{"title": "บาริสต้า", "products": [["tea", "ชา", 20], ["cupcake", "คัพเค้ก", 21], ["orange juice", "น้ำส้ม", 22]], "orders": [["I'd like two cups of tea, please.", "ขอชาสองถ้วยค่ะ", [2, 0, 0]], ["One cupcake and one orange juice, please.", "ขอคัพเค้กหนึ่งชิ้นกับน้ำส้มหนึ่งแก้วค่ะ", [0, 1, 1]], ["Could I have one tea and two cupcakes?", "ขอชาหนึ่งถ้วยกับคัพเค้กสองชิ้นได้ไหมคะ", [1, 2, 0]], ["I'll take two orange juices and one tea.", "ขอน้ำส้มสองแก้วกับชาหนึ่งถ้วยค่ะ", [1, 0, 2]], ["We need three cups of tea and two cupcakes. No orange juice, thanks.", "ขอชาสามถ้วยกับคัพเค้กสองชิ้นค่ะ ไม่รับน้ำส้มนะคะ", [3, 2, 0]]]}, {"title": "ผู้ช่วยร้านผลไม้", "products": [["apple", "แอปเปิล", 23], ["carrot", "แครอต", 24], ["banana", "กล้วย", 25]], "orders": [["Please put two apples in my bag.", "ช่วยใส่แอปเปิลสองลูกลงถุงให้ด้วยค่ะ", [2, 0, 0]], ["One banana and two carrots, please.", "ขอกล้วยหนึ่งผลกับแครอตสองหัวค่ะ", [0, 2, 1]], ["I'd like one carrot and three apples.", "ขอแครอตหนึ่งหัวกับแอปเปิลสามลูกค่ะ", [3, 1, 0]], ["Could you pack two bananas and one apple?", "ช่วยจัดกล้วยสองผลกับแอปเปิลหนึ่งลูกได้ไหมคะ", [1, 0, 2]], ["Please pack three bananas, one carrot, and two apples.", "ช่วยจัดกล้วยสามผล แครอตหนึ่งหัว และแอปเปิลสองลูกให้ด้วยค่ะ", [2, 1, 3]]]}, {"title": "ผู้ช่วยจัดดอกไม้", "products": [["tulip", "ทิวลิป", 26], ["daisy", "เดซี่", 27], ["rose", "กุหลาบ", 28]], "orders": [["I'd like two daisies, please.", "ขอเดซี่สองดอกค่ะ", [0, 2, 0]], ["Can I get one tulip and one rose?", "ขอทิวลิปหนึ่งดอกกับกุหลาบหนึ่งดอกได้ไหมคะ", [1, 0, 1]], ["Please choose two roses and one daisy.", "ช่วยเลือกกุหลาบสองดอกกับเดซี่หนึ่งดอกให้ด้วยค่ะ", [0, 1, 2]], ["I'd like three tulips and one daisy.", "ขอทิวลิปสามดอกกับเดซี่หนึ่งดอกค่ะ", [3, 1, 0]], ["For the bouquet, I'd like two tulips, two daisies, and one rose.", "สำหรับช่อนี้ ขอทิวลิปสองดอก เดซี่สองดอก และกุหลาบหนึ่งดอกค่ะ", [2, 2, 1]]]}];
Object.assign(voice,{"Can I get one tulip and one rose?": "@@assets/mp3/ca5047e7470b8a91.mp3@@", "Could I have one tea and two cupcakes?": "@@assets/mp3/042826a58fa615c9.mp3@@", "Could you pack two bananas and one apple?": "@@assets/mp3/a451fd87bf76e486.mp3@@", "For the bouquet, I'd like two tulips, two daisies, and one rose.": "@@assets/mp3/469c971f6feb677c.mp3@@", "I'd like one carrot and three apples.": "@@assets/mp3/47833e13627a0d4a.mp3@@", "I'd like three tulips and one daisy.": "@@assets/mp3/d55af3fa0b54c4f8.mp3@@", "I'd like two cups of tea, please.": "@@assets/mp3/64e51698820535e4.mp3@@", "I'd like two daisies, please.": "@@assets/mp3/9a9585ee912b2263.mp3@@", "I'll take two orange juices and one tea.": "@@assets/mp3/8ed99509fd5032ac.mp3@@", "One banana and two carrots, please.": "@@assets/mp3/cdc222919fd9f684.mp3@@", "One cupcake and one orange juice, please.": "@@assets/mp3/5d274fcd2d076326.mp3@@", "Please choose two roses and one daisy.": "@@assets/mp3/718a4f89f55be678.mp3@@", "Please pack three bananas, one carrot, and two apples.": "@@assets/mp3/59fb6f3889551198.mp3@@", "Please put two apples in my bag.": "@@assets/mp3/d5960a27108b354b.mp3@@", "We need three cups of tea and two cupcakes. No orange juice, thanks.": "@@assets/mp3/bf9e33e899876f56.mp3@@", "apple": "@@assets/mp3/fde0dec0092d1ce9.mp3@@", "banana": "@@assets/mp3/72398ad6e8f41ced.mp3@@", "carrot": "@@assets/mp3/3fdea095642c115b.mp3@@", "cupcake": "@@assets/mp3/ef9137d5a406f8c1.mp3@@", "daisy": "@@assets/mp3/bbb0dbfe39e10b72.mp3@@", "orange juice": "@@assets/mp3/9f23a51e4f580171.mp3@@", "rose": "@@assets/mp3/c5e8d5ea0f836190.mp3@@", "tea": "@@assets/mp3/9e66837f512805aa.mp3@@", "tulip": "@@assets/mp3/a00c63f031a7f009.mp3@@"});
const jobMarks=[20,30,27]
const jobDrafts=[null,null,null]
const jobState=()=>s.jobs??={shifts:[0,0,0],lastDay:[0,0,0],savings:0,earned:0,history:[]}
const jobDay=()=>dailyState().day
const skilledAt=i=>jobState().shifts[i]>=2
const jobPaid=i=>jobState().lastDay[i]===jobDay()
const jobLevel=i=>skilledAt(i)?'ชำนาญงาน':'ฝึกงาน'
const jobWage=skilled=>skilled?48:28
const jobTip=skilled=>skilled?10:7
// What a shift finished now would pay: full for the first shifts of the real day, then a fifth and no tip.
const jobPay=(skilled,full=quotaLeft('shift')>0)=>full?{wage:jobWage(skilled),tip:jobTip(skilled),full}:{wage:lessPay(jobWage(skilled)),tip:0,full}
function jobsBoard(){
 const completed=jobState().lastDay.filter(day=>day===jobDay()).length
 show(9,'งานพิเศษในเมือง',`
 <div class="workSummary"><b>วันที่ ${jobDay()}</b><small>จบกะแล้ว ${completed}/3 ร้าน · รับค่าจ้างที่ละหนึ่งครั้งต่อวัน</small><small>${quotaLeft('shift')?'ค่าจ้างเต็มวันนี้เหลืออีก '+quotaLeft('shift')+' กะ (นับตามวันจริง)':quotaText('กะงานร้าน')}</small></div>
 <div class="workPlaces">${jobsData.map((job,i)=>`<button class="card row workPlace" onclick="jobDetails(${i})">
  ${pic(jobMarks[i],'friend')}<div><h3>${job.title}</h3><small>${places[i][1]} · ${jobLevel(i)}</small></div>
  ${jobPaid(i)?'<span class="chip">รับค่าจ้างแล้ว</span>':currency(jobPay(skilledAt(i)).wage)}</button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="jobsLedger()">สมุดรายได้</button><button class="soft" onclick="homeSavings()">เงินออมต่อเติมบ้าน</button></div>
 ${completed===jobsData.length?'<button class="soft" onclick="townPhone()">เปิดโทรศัพท์แล้วกลับบ้านไปนอน</button>':''}`)
}
function jobDetails(i){
 const job=jobsData[i],count=jobState().shifts[i],skilled=skilledAt(i),done=jobPaid(i)
 const atShop=region?.d===i+4,draft=jobDrafts[i]
 show(jobMarks[i],job.title,`<div class="workHero" style="background-image:url(${art['room'+i]})"><span>${places[i][1]}</span></div>
 <div class="workSummary"><b>${jobLevel(i)} · ${skilled?3:2} ออร์เดอร์</b><small>${skilled?'ปลดล็อกออร์เดอร์ชุดใหญ่แล้ว':'ทำกะที่ร้านนี้ครบ 2 ครั้งเพื่อปลดล็อกระดับชำนาญงาน ('+count+'/2)'}</small></div>
 <div class="spread"><span>ค่าจ้าง ${currency(jobPay(skilled).wage)}</span><span>ทิปสูงสุด ${currency(jobPay(skilled).tip)}</span></div>
 ${quotaLeft('shift')||done?'':'<small>'+quotaText('กะงานร้าน')+'</small>'}
 <button class="primary" onclick="${atShop?'clockIn('+i+')':'walkToJob('+i+')'}" ${done?'disabled':''}>
 ${done?'รับค่าจ้างวันนี้แล้ว':atShop?(draft?.day===jobDay()?'ทำกะต่อ':'เริ่มกะงาน'):'เดินไปทำงาน'}</button>
 <button class="soft" onclick="jobsBoard()">กลับกระดานงาน</button>`)
}
function walkToJob(i){
 if(jobPaid(i))return jobDetails(i)
 if(region?.d===i+4){jobDetails(i);return}
 if(region||indoors)map()
 walkTo(8+i,()=>{
  journey(i+4)
  walkField(region.host,()=>jobDetails(i))
 })
}
function clockIn(i){
 if(region?.d!==i+4||jobPaid(i))return jobDetails(i)
 if(jobDrafts[i]?.day!==jobDay()){
  const first=(jobDay()-1)%4
  const skilled=skilledAt(i)
  jobDrafts[i]={day:jobDay(),number:0,orders:skilled?[first,(first+1)%4,4]:[first,(first+1)%4],items:[0,0,0],errors:0,listening:false,read:0,heard:0,skilled}
 }
 showJobOrder(i,true)
}
function showJobOrder(i,playNow=false){
 const draft=jobDrafts[i]
 if(draft?.day!==jobDay()||jobPaid(i))return jobDetails(i)
 const job=jobsData[i],order=job.orders[draft.orders[draft.number]]
 const customer=[4,5,6,7][(i+draft.number+1)%4]
 show(jobMarks[i],places[i][1]+' · รับออร์เดอร์',`
 <div class="stage jobScene" style="background-image:url(${art['room'+i]})">
  <span class="stageGuy">${pic(customer)}<b>ลูกค้า</b></span><span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span>
 </div>
 <div class="chat workChat">
 <div class="spread"><b>ออร์เดอร์ ${draft.number+1}/${draft.orders.length}</b>
 <button class="soft workListen" aria-pressed="${draft.listening}" onclick="jobListen(${i})">${draft.listening?'แสดงข้อความอังกฤษ':'ฟังโดยซ่อนข้อความ'}</button></div>
 <div class="${draft.listening?'workAudioOnly':''}">${bubble(order[0],order[1])}</div>
 <div class="workProductRow">${job.products.map(([en,th,icon],j)=>`<div class="card workProduct">${pic(icon,'friend')}
 <b lang="en">${en}</b><small>${th}</small><div class="workQuantity">
 <button class="soft" aria-label="ลด ${th}" onclick="jobAdjust(${i},${j},-1)" ${draft.items[j]===0?'disabled':''}>−</button>
 <output id="jobQty${j}" aria-label="จำนวน ${th}">${draft.items[j]}</output>
 <button class="soft" aria-label="เพิ่ม ${th}" onclick="jobAdjust(${i},${j},1)" ${draft.items[j]>=6?'disabled':''}>+</button></div></div>`).join('')}</div>
 ${warning}<div class="duos"><button class="soft" onclick="jobDetails(${i})">พักกะ</button>
 <button id="jobDeliver" class="primary" onclick="jobDeliver(${i})" ${draft.items.some(Boolean)?'':'disabled'}>ส่งออร์เดอร์</button></div></div>`,'',true)
 if(playNow&&s.auto)play()
}
function jobListen(i){
 const draft=jobDrafts[i]
 if(!draft)return
 draft.listening=!draft.listening
 showJobOrder(i,draft.listening)
}
function jobAdjust(i,index,step){
 const draft=jobDrafts[i]
 if(draft?.day!==jobDay()||jobPaid(i))return
 const n=draft.items[index]=Math.min(6,Math.max(0,draft.items[index]+step))
 const output=$('#jobQty'+index)
 output.value=n
 output.previousElementSibling.disabled=n<=0
 output.nextElementSibling.disabled=n>=6
 $('#jobDeliver').disabled=!draft.items.some(Boolean)
 $('#warning').textContent=''
}
function jobDeliver(i){
 const draft=jobDrafts[i],state=jobState()
 if(draft?.day!==jobDay()||jobPaid(i)||!draft.items.some(Boolean))return
 const expected=jobsData[i].orders[draft.orders[draft.number]][2]
 if(draft.items.some((n,j)=>n!==expected[j])){
  draft.errors++;draft.slip=true
  $('#warning').textContent='จำนวนหรือชนิดยังไม่ตรง ลองฟังหรืออ่านข้อความอีกครั้งค่ะ'
  return
 }
 practised(draft.listening?1:0,!draft.slip);draft.slip=false
 if(draft.listening)draft.heard++
 else draft.read++
 draft.number++
 if(draft.number<draft.orders.length){draft.items=[0,0,0];showJobOrder(i,true);return}
 const pay=jobPay(draft.skilled,quotaTake('shift')),wage=pay.wage,tip=draft.errors===0?pay.tip:0
 state.lastDay[i]=draft.day
 state.shifts[i]++
 state.earned+=wage+tip
 state.history.unshift({day:draft.day,shop:i,wage,tip})
 state.history=state.history.slice(0,10)
 s.coins+=wage+tip
 const xp=pay.full&&grantXp('shift:'+i,draft.skilled?xpRules.skilledShift:xpRules.shift,1)||grantXp('workAgain',againXp,againCap)
 s.skills[0]+=draft.read
 s.skills[1]+=draft.heard
 const promoted=state.shifts[i]===2
 if(promoted)s.stars++
 jobDrafts[i]=null
 save()
 ring()
 show(33,'จบกะที่'+places[i][1],`
 <div class="workSummary"><b>ค่าจ้าง ${currency(wage)} ทิป ${currency(tip)} ${xpChip(xp)}</b><small>${promoted?'ปลดล็อกกะระดับชำนาญงานและได้รับ 1 ดาว':tip?'ส่งทุกออร์เดอร์ถูกตั้งแต่ครั้งแรก':'ส่งออร์เดอร์ครบแล้ว'}</small>${pay.full?'':'<small>'+quotaText('กะงานร้าน')+'</small>'}</div>
 <button class="primary" onclick="jobsBoard()">เลือกงานร้านอื่น</button><button class="soft" onclick="homeSavings()">เก็บเงินต่อเติมบ้าน</button>`,currency())
}
function jobsLedger(){
 const data=jobState()
 show(14,'สมุดรายได้',`<div class="workSummary"><b>รายได้จากกะทั้งหมด ${currency(data.earned)}</b><small>ทำงานครบ ${data.shifts.reduce((a,b)=>a+b,0)} กะ</small></div>
 ${data.history.length?`<div class="workPlaces">${data.history.map(item=>`<div class="card row">
 ${pic(jobMarks[item.shop],'friend')}<div><b>${places[item.shop][1]}</b><small>วันที่ ${item.day} · ค่าจ้าง ${item.wage} + ทิป ${item.tip}</small></div>${currency('+'+(item.wage+item.tip))}</div>`).join('')}</div>`:'<p>ค่าจ้างและทิปจะบันทึกเมื่อทำกะจบ</p>'}
 <button class="soft" onclick="jobsBoard()">กลับกระดานงาน</button>`)
}
function homeBalance(){return s.coins+jobState().savings}
function homeSavings(){
 const savings=jobState().savings,price=priceOf('build',s.house)?.coins
 show(12,'เงินออมต่อเติมบ้าน',`
 <div class="workSummary"><b>เงินออม ${currency(savings)}</b><small>กระเป๋า ${s.coins} เหรียญ</small></div>
 ${price?`<div class="workGoal"><b>${cottageNames[s.house+1]}</b><progress max="${price}" value="${Math.min(savings,price)}" aria-label="เป้าหมายเงินออม"></progress><small>เก็บไว้แล้ว ${savings} / ${price} เหรียญ</small></div>`:''}
 <p>ยอดออมใช้ต่อเติมบ้านได้ เงินทั้งสองส่วนใช้รวมกันได้ตอนยืนยัน</p>
 <label for="homeAmount">จำนวนเหรียญ</label><input id="homeAmount" type="number" min="1" step="1" value="${Math.max(1,Math.min(25,s.coins||savings||25))}" inputmode="numeric">
 <div class="duos"><button class="primary" onclick="transferHome(true)" ${s.coins?'':'disabled'}>ฝาก</button>
 <button class="soft" onclick="transferHome(false)" ${savings?'':'disabled'}>ถอน</button></div>
 <button class="soft" onclick="housePlans()">ดูแบบบ้าน</button><button class="soft" onclick="jobsBoard()">กลับกระดานงาน</button>`)
}
function transferHome(deposit){
 const data=jobState(),amount=$('#homeAmount').valueAsNumber
 if(!Number.isSafeInteger(amount)||amount<=0)return msg('ใส่จำนวนเหรียญเป็นเลขเต็ม')
 if(amount>(deposit?s.coins:data.savings))return msg('เหรียญไม่พอสำหรับยอดนี้')
 const movement=deposit?amount:-amount
 s.coins-=movement
 data.savings+=movement
 save()
 if(!region&&!indoors)map()
 homeSavings()
 msg(deposit?'ฝากเหรียญแล้ว':'ถอนเข้ากระเป๋าแล้ว')
}
function payForHome(price){
 const used=Math.min(jobState().savings,price)
 jobState().savings-=used
 s.coins-=price-used
}

