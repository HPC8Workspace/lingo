// Ben's seed shop at his market stall (V0.20 PR D): buy seeds, sell the harvest, and two written orders a real day.
// One English answer per visit to the stall, whichever comes first: paying for seeds or selling. Ben's prices are in
// cropTable (72-farm.js), his daily budget and the other limits in 57-clock.js. Every sentence is listed in docs/audio-todo.md.

// Each order: the sentence, its translation and what to bring as [crop, number]. The index is kept in s.clock.orders.
const benOrders=[
 ['I need three carrots and a tulip for a picnic.','ฉันต้องการแครอตสามหัวกับทิวลิปหนึ่งดอกไปปิกนิก',[[0,3],[2,1]]],
 ['Could you bring me two daisies, please?','ช่วยเอาดอกเดซี่สองดอกมาให้หน่อยได้ไหม',[[1,2]]],
 ['My customer wants four carrots for soup.','ลูกค้าของฉันอยากได้แครอตสี่หัวไปทำซุป',[[0,4]]],
 ["I'd like two tulips and two daisies for my shop.",'ฉันอยากได้ทิวลิปสองดอกกับเดซี่สองดอกไว้ที่ร้าน',[[2,2],[1,2]]],
 ['Can you bring me three ears of corn?','ช่วยเอาข้าวโพดสามฝักมาให้ได้ไหม',[[3,3]]],
 ['I need one rose for a birthday card.','ฉันต้องการกุหลาบหนึ่งดอกสำหรับการ์ดวันเกิด',[[4,1]]],
 ['A family wants corn and carrots for dinner. Two of each, please.','ครอบครัวหนึ่งอยากได้ข้าวโพดกับแครอตไปทำมื้อเย็น ขออย่างละสอง',[[3,2],[0,2]]],
 ['Please bring me two red roses and one tulip.','ช่วยเอากุหลาบแดงสองดอกกับทิวลิปหนึ่งดอกมาให้หน่อย',[[4,2],[2,1]]],
 ['I need one big pumpkin for the festival.','ฉันต้องการฟักทองลูกใหญ่หนึ่งลูกสำหรับงานเทศกาล',[[5,1]]],
 ['Could you bring two pumpkins for pumpkin soup?','ช่วยเอาฟักทองสองลูกมาทำซุปฟักทองได้ไหม',[[5,2]]],
 ["I'm making a salad. Can you bring five carrots?",'ฉันกำลังทำสลัด ช่วยเอาแครอตห้าหัวมาได้ไหม',[[0,5]]],
 ['I need three daisies and three tulips for a wedding.','ฉันต้องการเดซี่สามดอกกับทิวลิปสามดอกสำหรับงานแต่ง',[[1,3],[2,3]]]
]
const orderRate=1.5,ordersPerDay=2,cartKinds=3,cartEach=9
const benCap=()=>hasLevel(12)?240:hasLevel(8)?180:120              // coins Ben can spend per real day
// Ben's own budget, and never past the shared limit with the player's stall (stallLeft in 76-shop-talk.js).
const benLeft=()=>Math.max(0,Math.min(benCap()-(clockCheck().used.sell||0),stallLeft()))
const benSpend=n=>{const c=clockCheck();c.used.sell=(c.used.sell||0)+n}
let benCart=[],benSell=[],benGive=[],benTask=null
const noItems=()=>cropTable.map(()=>0)
const cartSum=(cart,price)=>cart.reduce((sum,n,c)=>sum+n*cropTable[c][price],0)
const kindsIn=cart=>cart.map((_,c)=>c).filter(c=>cart[c]>0)
const atBen=()=>region?.d===5

// ---- English: numbers, singular and plural, and a fair check of a typed or spoken answer.
const numberWords='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tensWords=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
const numberText=n=>n<20?numberWords[n]:n<100?tensWords[Math.floor(n/10)]+(n%10?'-'+numberWords[n%10]:''):String(n)
const seedText=(c,n)=>numberText(n)+' '+cropTable[c].en.toLowerCase()+(n===1?' seed':' seeds')
const cropText=(c,n)=>numberText(n)+' '+(c===3?(n===1?'ear':'ears')+' of corn':n===1?cropTable[c].en.toLowerCase():cropTable[c].plural)
const listText=parts=>parts.length<2?parts[0]:parts.slice(0,-1).join(', ')+' and '+parts[parts.length-1]
const capital=t=>t[0].toUpperCase()+t.slice(1)
const politeWords=new Set('please thanks thank you i id would like ill take have ive got want need can could may get and some hi hello ben'.split(' '))
// "3 tulip seeds and a carrot seed" and "One carrot seed, three tulip seeds, please." are the same answer. A wrong
// number, a wrong kind or a missing plural is not.
function sameItems(reply,parts){
 const words=norm(reply).split(' ').map(w=>w==='a'||w==='an'?'one':/^\d{1,2}$/.test(w)?norm(numberText(+w)):w).join(' ').split(' ').filter(w=>w&&!politeWords.has(w))
 let left=' '+words.join(' ')+' '
 for(const part of parts){
  const found=[part,...(/ears? of corn$/.test(part)?[part.replace(/ears? of /,'')]:[])].map(t=>' '+norm(t)+' ').find(t=>left.includes(t))
  if(!found)return false
  left=left.replace(found,'  ')
 }
 return !left.trim()
}

// ---- The stall
const benShopButton=()=>`<button class="cream shopWork seedShop" onclick="benShop()">${art.seedPacket?pic('seedPacket'):'<span class="cropEmoji" aria-hidden="true">🌱</span>'}<span>ร้านเมล็ดพันธุ์</span></button>`
const benTabs=on=>`<div class="benTabs">${[['buy','ซื้อเมล็ด'],['sell','ขายผลผลิต'],['orders','คำสั่งซื้อ'+(areaOpen(farmTrip)&&ordersOpen()?' · '+ordersOpen():'')]].map(([id,t])=>`<button class="${on===id?'primary':'soft'}" ${on===id?'aria-current="page"':''} onclick="benShop('${id}')">${t}</button>`).join('')}</div>`
function benShop(tab='buy',keep=false){
 if(!atBen())return
 if(!keep){benCart=noItems();benSell=noItems();benGive=noItems()}
 ;({buy:benBuyTab,sell:benSellTab,orders:benOrdersTab})[tab]()
 if(!keep&&tab==='buy'&&s.auto)play()
}
// tail: one more argument for the handler (the order number).
const stepper=(c,n,fn,max,tail='')=>`<div class="workQuantity"><button class="soft" aria-label="ลด ${cropTable[c].th}" onclick="${fn}(${c},-1${tail})" ${n<=0?'disabled':''}>−</button>
 <output aria-label="จำนวน ${cropTable[c].th}">${n}</output><button class="soft" aria-label="เพิ่ม ${cropTable[c].th}" onclick="${fn}(${c},1${tail})" ${n>=max?'disabled':''}>+</button></div>`
const goodsRow=(c,sub,right,seeds=false)=>`<div class="card row goods">${seeds?seedPic(c,'friend'):cropPic(c,'friend')}<div><h3><span lang="en">${cropTable[c].en}</span> · <span class="whole">${cropTable[c].th}</span></h3><small>${sub}</small></div>${right}</div>`
function redraw(tab){const y=panel.scrollTop;benShop(tab,true);panel.scrollTop=y}

function benBuyTab(){
 const total=cartSum(benCart,'seed'),kinds=kindsIn(benCart)
 show(5,'ร้านเมล็ดพันธุ์ของ Ben',benTabs('buy')+bubble('Welcome to my seed shop!','ยินดีต้อนรับสู่ร้านเมล็ดพันธุ์ของฉัน',!!voice['Welcome to my seed shop!'])+
 `<div class="stack">${cropTable.map((crop,c)=>hasLevel(crop.lv)
  ?goodsRow(c,`${currency(crop.seed)} / ซอง<br>โต ${crop.days} คืน · มี ${s.farm?.seeds[c]||0} ซอง`,stepper(c,benCart[c],'benCartStep',!benCart[c]&&kinds.length>=cartKinds||total+crop.seed>s.coins?benCart[c]:cartEach),true)
  :goodsRow(c,'ปลดล็อกที่ Lv '+crop.lv,pic(32,'inline'),true)).join('')}</div>
 <small>ซื้อได้ครั้งละไม่เกิน ${cartKinds} ชนิด</small>
 <button class="primary benPay" onclick="benCheckout()" ${total?'':'disabled'}>จ่ายเงิน ${currency(total)}</button>${areaOpen(farmTrip)?'':'<small>ไร่เปิดที่ Lv '+gates.farm+' ซื้อเมล็ดเก็บไว้ก่อนได้</small>'}`,currency())
}
function benCartStep(c,step){
 const next=benCart[c]+step
 if(next<0||next>cartEach||step>0&&(!hasLevel(cropTable[c].lv)||!benCart[c]&&kindsIn(benCart).length>=cartKinds||cartSum(benCart,'seed')+cropTable[c].seed>s.coins))return
 benCart[c]=next;redraw('buy')
}
function benCheckout(){
 const kinds=kindsIn(benCart)
 if(!atBen()||!kinds.length||cartSum(benCart,'seed')>s.coins)return
 if(region.benAnswered)return benBought()
 const say=cart=>capital(listText(kindsIn(cart).map(c=>seedText(c,cart[c]))))+', please.'
 // Wrong choices change one number, or swap one kind for another.
 const wrongOnes=[],other=(cart,c)=>{const o=cropTable.map((_,i)=>i).filter(i=>!cart[i]);return o[(c+cart[c])%o.length]}
 for(const c of mix(kinds)){
  const more=[...benCart];more[c]+=1
  const swap=[...benCart];swap[c]=0;swap[other(benCart,c)]=benCart[c]
  wrongOnes.push(say(more),say(swap))
 }
 benAsk({q:'What would you like?',th:'คุณอยากได้อะไร',parts:kinds.map(c=>seedText(c,benCart[c])),right:say(benCart),wrong:wrongOnes.slice(0,2),
  goods:kinds.map(c=>[c,benCart[c]]),unit:'ซอง',hint:'บอกจำนวนก่อน แล้วตามด้วยชื่อเมล็ด เช่น "two carrot seeds" ถ้ามากกว่าหนึ่งซองเติม s',tab:'buy',done:benBought})
}
function benBought(bonus=''){
 const total=cartSum(benCart,'seed'),kinds=kindsIn(benCart)
 if(!kinds.length||total>s.coins)return benShop('buy')
 const f=farm()
 s.coins-=total
 kinds.forEach(c=>{f.seeds[c]=keepMax(f.seeds[c]+benCart[c])})
 save();ring()
 const got=kinds.map(c=>[c,benCart[c]])
 benCart=noItems()
 show(5,'ซื้อเรียบร้อย',bubble('Here you are. Happy planting!','นี่เลย ขอให้สนุกกับการปลูกนะ',!!voice['Here you are. Happy planting!'])+bonus+
 `<div class="stack">${got.map(([c,n])=>goodsRow(c,'ได้เมล็ด '+n+' ซอง · มี '+f.seeds[c]+' ซอง','',true)).join('')}</div>
 <button class="primary" onclick="benShop('buy')">ซื้อต่อ</button><button class="soft" onclick="closePanel()">กลับไปที่ร้าน</button>`,currency())
}

function benSellTab(){
 const f=s.farm,left=benLeft(),total=cartSum(benSell,'sell'),have=cropTable.map((_,c)=>c).filter(c=>f?.box[c]>0)
 show(5,'ร้านเมล็ดพันธุ์ของ Ben',benTabs('sell')+
 (left?`<div class="workSummary"><b>Ben ซื้อได้อีก ${currency(left)} วันนี้</b><small>งบ ${benCap()} เหรียญต่อวันจริง ส่วนที่เหลือเก็บไว้ขายวันถัดไปได้</small></div>`
  :bubble("Sorry, I can't buy any more today. Come back tomorrow!",'ขอโทษนะ วันนี้ฉันซื้อเพิ่มไม่ได้แล้ว พรุ่งนี้มาใหม่นะ',!!voice["Sorry, I can't buy any more today. Come back tomorrow!"]))+
 (have.length?`<div class="stack">${have.map(c=>goodsRow(c,`ชิ้นละ ${currency(cropTable[c].sell)} · มี ${f.box[c]}`,stepper(c,benSell[c],'benSellStep',total+cropTable[c].sell>left?benSell[c]:f.box[c]))).join('')}</div>
 <button class="primary benPay" onclick="benOffer()" ${total?'':'disabled'}>ขาย ${currency(total)}</button>`:'<p>กล่องเก็บของยังว่าง ปลูกและเก็บเกี่ยวที่ไร่ก่อนนะ</p>'),currency())
}
function benSellStep(c,step){
 const next=benSell[c]+step
 if(next<0||next>(s.farm?.box[c]||0)||step>0&&cartSum(benSell,'sell')+cropTable[c].sell>benLeft())return
 benSell[c]=next;redraw('sell')
}
function benOffer(){
 const kinds=kindsIn(benSell)
 if(!atBen()||!kinds.length)return
 if(region.benAnswered)return benSold()
 // He asks about the biggest pile only.
 const c=kinds.reduce((a,b)=>benSell[b]>benSell[a]?b:a),n=benSell[c],say=(i,k)=>'I have '+cropText(i,k)+'.'
 benAsk({q:'How many '+(c===3?'ears of corn':cropTable[c].plural)+' do you have?',th:'คุณมี'+cropTable[c].th+'กี่ชิ้น',parts:[cropText(c,n)],right:say(c,n),
  wrong:[say(c,n===1?2:n-1),say((c+1)%cropTable.length,n)],goods:[[c,n]],unit:'ชิ้นที่จะขาย',hint:'ตอบว่า "I have" แล้วบอกจำนวนกับชื่อ ถ้ามากกว่าหนึ่งใช้พหูพจน์ เช่น "daisies"',tab:'sell',done:benSold})
}
function benSold(bonus=''){
 const f=farm(),kinds=kindsIn(benSell),total=cartSum(benSell,'sell')
 if(!kinds.length||total>benLeft()||kinds.some(c=>benSell[c]>f.box[c]))return benShop('sell')
 kinds.forEach(c=>{f.box[c]-=benSell[c];f.sold+=benSell[c]})
 s.coins+=total;benSpend(total)
 benSell=noItems()
 save();ring()
 show(5,'ขายเรียบร้อย',bubble('Thank you! These look fresh.','ขอบคุณ ของพวกนี้ดูสดมากเลย',!!voice['Thank you! These look fresh.'])+bonus+`<div class="center">${currency('+'+total)}</div>
 <small class="title">Ben ซื้อได้อีก ${benLeft()} เหรียญวันนี้</small><button class="primary" onclick="benShop('sell')">ขายต่อ</button><button class="soft" onclick="closePanel()">กลับไปที่ร้าน</button>`,currency())
}

// ---- The question. Lesson difficulty decides the help: choices, hidden choices, or typing and speaking only.
function benAsk(task){
 benTask={...task,choices:mix([...new Set([task.right,...task.wrong])]),locked:false}
 run={errors:0,miss:0,answered:false,spoken:''}
 const level=rank(),options=`<div class="stack">${benTask.choices.map((t,i)=>`<button class="choice" lang="en" onclick="benReply(benTask.choices[${i}],'choice')">${t}</button>`).join('')}</div>`
 show(5,'คุยกับ Ben',`<div class="stage dailyScene" style="background-image:url(${art.room1})"><span class="stageGuy">${pic(5)}<b>Ben</b></span><span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span></div>
 <div class="chat dailyChat">${bubble(task.q,task.th,!!voice[task.q])}
 <div class="card benGoods">${task.goods.map(([c,n])=>`<span>${cropPic(c,'inline')} ${cropTable[c].th} × ${n} ${task.unit}</span>`).join('')}</div>
 ${level===0?options:level===1?`<details class="benMore"><summary>ดูตัวเลือก</summary>${options}</details>`:`<details class="benMore" hidden><summary>ดูตัวเลือก</summary>${options}</details>`}
 ${form('ตอบเป็นภาษาอังกฤษ…','benReply')}<small>ตอบด้วยไมค์ถูกได้ +${speakBonus} เหรียญ${quotaLeft('speak')?'':' (ครบโควตาวันนี้แล้ว)'} ไม่บังคับ</small>${warning}
 <button class="soft" onclick="benShop('${task.tab}',true)">กลับไปแก้รายการ</button></div>`,'',true)
 if(s.auto)play()
}
const speakBonus=2
function benReply(reply,how){
 const task=benTask
 if(!task||task.locked||!atBen())return
 const method=how||(run?.spoken&&run.spoken===reply?'voice':'typed')
 if(!(how==='choice'?reply===task.right:sameItems(reply,task.parts))){
  if(run)run.miss++
  $('#warning').textContent=task.hint
  if((run?.miss||0)>=2&&$('.benMore')){$('.benMore').hidden=false;$('.benMore').open=true}
  return
 }
 task.locked=true
 region.benAnswered=true                    // one answer per visit: the rest of this visit is plain shopping
 s.skills[method==='voice'?2:method==='typed'?3:0]++
 learnAnswer(method,!run?.miss,rank())
 const paid=method==='voice'&&quotaTake('speak')
 if(paid)s.coins+=speakBonus
 save()
 benTask=null
 task.done(paid?`<div class="center">พูดชัดเจน ${currency('+'+speakBonus)}</div>`:'')
}

// ---- Orders: two a real day, only crops the player can grow. Reading is the exercise; the numbers are not repeated in Thai.
// An order pays more than selling, but never more than Ben still has today: the budget is the one ceiling on farm coins.
const orderBase=([, ,items])=>items.reduce((sum,[c,n])=>sum+n*cropTable[c].sell,0)
const orderPay=order=>Math.min(Math.round(orderBase(order)*orderRate),benLeft())
const orderAffordable=order=>benLeft()>=orderBase(order)
function dayOrders(){
 const c=clockCheck()
 if(!Array.isArray(c.orders)||c.orders.length!==ordersPerDay){
  const open=benOrders.map((_,i)=>i).filter(i=>benOrders[i][2].every(([k])=>hasLevel(cropTable[k].lv)||k<2)&&orderBase(benOrders[i])<=benCap())
  const first=Math.floor(Date.parse(c.day)/dayMs)*ordersPerDay
  c.orders=Array.from({length:ordersPerDay},(_,n)=>({id:open[(first+n)%open.length],done:false}))
  save()
 }
 return c.orders
}
const ordersOpen=()=>dayOrders().filter(o=>!o.done).length
function benOrdersTab(){
 show(5,'ร้านเมล็ดพันธุ์ของ Ben',benTabs('orders')+`<div class="stack">${dayOrders().map((o,n)=>`<div class="card stack benOrder"><b>ใบที่ ${n+1}</b><p class="english" lang="en">${benOrders[o.id][0]}</p>
 ${o.done?'<span class="chip">✓ ส่งแล้ว</span>':orderAffordable(benOrders[o.id])?`<div class="spread">${currency(orderPay(benOrders[o.id]))}<button class="primary" onclick="benOrder(${n},true)">จัดของ</button></div>`:'<small>งบของ Ben วันนี้เหลือไม่พอสำหรับใบนี้</small>'}</div>`).join('')}</div>
 <small>วันละ ${ordersPerDay} ใบตามวันจริง จ่ายสูงสุด ${orderRate} เท่าของราคาขาย แต่ไม่เกินงบที่ Ben เหลือวันนี้ (${benLeft()} เหรียญ) ส่งใบสั่งก่อนขายของอื่นจะได้มากกว่า</small>`,currency())
}
function benOrder(n,fresh=false){
 const o=dayOrders()[n],order=benOrders[o?.id],box=s.farm?.box||noItems()
 if(!order||o.done||!atBen()||!orderAffordable(order))return benShop('orders')
 if(fresh)benGive=noItems()
 const y=fresh?0:panel.scrollTop,have=cropTable.map((_,c)=>c).filter(c=>box[c]>0)
 show(5,'จัดของตามใบสั่ง',bubble(order[0],order[1],!!voice[order[0]])+
 (have.length?`<div class="stack">${have.map(c=>goodsRow(c,'ในกล่องมี '+box[c],stepper(c,benGive[c],'benGiveStep',Math.min(box[c],cartEach),','+n))).join('')}</div>`:'<p>กล่องเก็บของยังว่าง ปลูกและเก็บเกี่ยวที่ไร่ก่อนนะ</p>')+
 `${warning}<button class="primary benPay" onclick="benDeliver(${n})" ${kindsIn(benGive).length?'':'disabled'}>ส่งของ ${currency(orderPay(order))}</button>
 <button class="soft" onclick="benShop('orders')">กลับใบสั่งซื้อ</button>`,currency())
 panel.scrollTop=y
 if(fresh&&s.auto)play()
}
function benGiveStep(c,step,n){
 benGive[c]=Math.max(0,Math.min(s.farm?.box[c]||0,cartEach,benGive[c]+step))
 benOrder(n)
}
function benDeliver(n){
 const o=dayOrders()[n],order=benOrders[o?.id]
 if(!order||o.done||!atBen()||!orderAffordable(order))return benShop('orders')
 const need=noItems();order[2].forEach(([c,k])=>{need[c]=k})
 if(need.some((k,c)=>k!==benGive[c])){benGive.slip=true;$('#warning').textContent='ชนิดหรือจำนวนยังไม่ตรงกับใบสั่ง ลองอ่านอีกครั้ง หรือดูคำแปล';return}
 const f=farm(),pay=orderPay(order)
 if(need.some((k,c)=>k>f.box[c]))return benShop('orders')
 need.forEach((k,c)=>{f.box[c]-=k;f.sold+=k})
 practised(0,!benGive.slip)
 o.done=true;benGive=noItems()
 s.coins+=pay;benSpend(pay);s.skills[0]++
 const gain=grantXp('order',xpRules.order,ordersPerDay)
 save();ring()
 show(5,'ส่งของเรียบร้อย',bubble("Thank you! That's exactly what I needed.",'ขอบคุณ ตรงกับที่ฉันต้องการเลย',!!voice["Thank you! That's exactly what I needed."])+`<div class="center">${currency('+'+pay)}${xpChip(gain)}</div>
 <button class="primary" onclick="benShop('orders')">ดูใบสั่งซื้อ</button><button class="soft" onclick="closePanel()">กลับไปที่ร้าน</button>`,currency())
}
