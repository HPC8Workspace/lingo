// The player's own market stall (V0.21 PR A): buy it, put harvest on the shelf, write the English sign, open or close.
// The customers are in 76-shop-talk.js. Opened from a button in the market, next to Ben.
// This file is loaded before 77-levels.js: never read gates or priceTable at the top level.

// s.stall exists only after the stall is bought. day and guests hold that game day's customers.
const stallSlots=tier=>tier+1,stallEach=9,stallRate=1.2
const stallFresh=()=>({tier:1,shelf:Array.from({length:stallSlots(1)},()=>({c:-1,n:0})),sign:{c:-1,open:false},day:0,guests:[]})
const stallSlot=c=>s.stall?.shelf.find(x=>x.c===c)
const stallCount=c=>stallSlot(c)?.n||0
const stallPrice=c=>Math.round(cropTable[c].sell*stallRate)
// numberText() stops at 99; a price on a sign can be higher.
const priceWords=n=>n<100?numberText(n):numberText(Math.floor(n/100))+' hundred'+(n%100?' and '+numberText(n%100):'')
const signText=c=>'Fresh '+cropTable[c].plural+' • '+priceWords(stallPrice(c))+' coins each'

const myShopButton=()=>`<button class="cream shopWork myShop" onclick="myShop()">${pic('stallGate')}<span>ร้านของฉัน</span></button>`

// The hanging board: Open or Closed on the player's stall, and the sentence while the sign is being written.
const stallBoard=(html,cls='')=>`<div class="stallBoard ${cls}" style="background-image:url(${art.stallBoard})"><div lang="en">${html}</div></div>`

function myShop(keep=false){
 if(!atBen())return
 if(!s.stall)return stallOffer()
 const y=keep?panel.scrollTop:0,f=farm(),shop=s.stall,sign=shop.sign
 const rows=cropTable.map((_,c)=>c).filter(c=>f.box[c]>0||stallCount(c))
 const room=c=>stallSlot(c)?stallCount(c)<stallEach:shop.shelf.some(x=>x.c<0)
 show(14,'ร้านของฉัน',`<div class="stallScene tier${shop.tier}" style="background-image:url(${art.stallBg})">
 ${stallBoard(`<b>${sign.open?'Open':'Closed'}</b>${sign.c>=0?`<span>${signText(sign.c)}</span>`:''}`,sign.open?'open':'')}
 <div class="stallFront">${pic('stallCounter'+shop.tier,'stallCounter')}<div class="stallShelf">${shop.shelf.map(x=>x.c<0?`<span class="stallSpot empty">${pic('stallBasket','basket')}<small>ว่าง</small></span>`
  :`<span class="stallSpot">${pic('stallBasket','basket')}${cropPic(x.c,'inBasket')}<b class="stallTag" style="background-image:url(${art.stallTag})">× ${x.n}</b></span>`).join('')}</div></div></div>
 ${bubble('Welcome to my shop!','ยินดีต้อนรับสู่ร้านของฉัน',!!voice['Welcome to my shop!'])}
 ${sign.c>=0?`<div class="duos"><button class="primary" onclick="stallFlip()">${sign.open?'ปิดร้าน':'เปิดร้าน'}</button><button class="soft" onclick="stallWrite()">เขียนป้ายใหม่</button></div>`
  :`<button class="primary" onclick="stallWrite()" ${shop.shelf.some(x=>x.c>=0)?'':'disabled'}>เขียนป้าย</button>`}
 ${sign.open?guestPanel():''}
 ${stallServed()?`<button class="soft" onclick="stallSummary()"><span lang="en">Today's sales</span> · สรุปยอดวันนี้</button>`:''}${stallReviewButton().replace('primary','soft')}
 ${shop.tier<stallTiers?`<button class="soft" onclick="stallGrow()">ขยายร้านเป็นขั้น ${shop.tier+1}${hasLevel(priceOf('stall',shop.tier).lv)?'':' · Lv '+priceOf('stall',shop.tier).lv}</button>`:''}
 <small>${sign.open?'ร้านเปิดแล้ว':sign.c>=0?'ป้ายพร้อมแล้ว พลิกป้ายเพื่อเปิดร้าน':'วางของบนชั้น แล้วเขียนป้ายภาษาอังกฤษให้ถูกจึงเปิดร้านได้'}</small>
 <h3>วางของบนชั้น (ช่องละไม่เกิน ${stallEach})</h3>
 ${rows.length?`<div class="stack">${rows.map(c=>goodsRow(c,'ในกล่อง '+f.box[c],`<div class="workQuantity"><button class="soft" aria-label="เก็บ ${cropTable[c].th} คืน" onclick="stallMove(${c},-1)" ${stallCount(c)&&f.box[c]<cropKeep?'':'disabled'}>−</button>
  <output aria-label="บนชั้น ${cropTable[c].th}">${stallCount(c)}</output><button class="soft" aria-label="วาง ${cropTable[c].th}" onclick="stallMove(${c},1)" ${f.box[c]&&room(c)?'':'disabled'}>+</button></div>`)).join('')}</div>`
  :'<p>กล่องเก็บของยังว่าง ปลูกและเก็บเกี่ยวที่ไร่ก่อนนะ</p>'}
 <button class="soft" onclick="closePanel()">กลับไปที่ตลาด</button>`,currency())
 speakAs=playerVoice()
 panel.scrollTop=y
}

function stallOffer(){
 const {coins,lv}=priceOf('stall'),levelOk=hasLevel(lv),coinsOk=s.coins>=coins
 show(14,'ร้านของฉัน','<div class="title">'+pic('stallGate','tryon')+'<h3>เปิดร้านของคุณเอง</h3></div>'+
  '<p class="title">'+(levelOk?'ถึง Lv '+lv+' แล้ว':lockText(lv))+'</p>'+
  '<p class="title">จ่ายครั้งเดียว '+currency(coins)+(levelOk&&!coinsOk?' · ขาดอีก '+(coins-s.coins)+' เหรียญ':'')+'</p>'+
  '<button class="primary" onclick="stallBuy()" '+(levelOk&&coinsOk?'':'disabled')+'>เปิดร้าน</button>'+
  '<button class="soft" onclick="closePanel()">ไว้ทีหลัง</button>',currency())
}
function stallBuy(){
 const {coins,lv}=priceOf('stall')
 if(!atBen()||s.stall||!hasLevel(lv)||s.coins<coins)return
 s.coins-=coins
 s.stall=stallFresh()
 save();ring()
 myShop()
}
// Tiers 2 and 3 (V0.21 PR D): one more shelf slot each time, longer orders, then questions about the goods.
const stallTiers=3,stallGains=[,['ชั้นวาง 3 ช่อง','ลูกค้าสั่งของ 2 ชนิดในครั้งเดียวได้'],['ชั้นวาง 4 ช่อง','ลูกค้าถามเรื่องสินค้าก่อนสั่ง ได้ฝึกตอบมากขึ้น']]
function stallGrow(){
 const tier=s.stall?.tier
 if(!atBen()||!tier||tier>=stallTiers)return
 const {coins,lv}=priceOf('stall',tier),levelOk=hasLevel(lv),coinsOk=s.coins>=coins
 show(14,'ขยายร้าน','<div class="title">'+pic('stallCounter'+(tier+1),'tryon')+'<h3>ร้านขั้น '+(tier+1)+'</h3></div><div class="card stack">'+stallGains[tier].map(t=>'<span>✓ '+t+'</span>').join('')+'<span>✓ ของบนชั้นอยู่ครบ</span></div>'+
  '<p class="title">'+(levelOk?'ถึง Lv '+lv+' แล้ว':lockText(lv))+'</p>'+
  '<p class="title">จ่ายครั้งเดียว '+currency(coins)+(levelOk&&!coinsOk?' · ขาดอีก '+(coins-s.coins)+' เหรียญ':'')+'</p>'+
  '<button class="primary" onclick="stallGrowBuy('+(tier+1)+')" '+(levelOk&&coinsOk?'':'disabled')+'>ขยายร้าน</button>'+
  '<button class="soft" onclick="myShop()">ไว้ทีหลัง</button>',currency())
}
// "to" is the tier the button was drawn for, so a second press cannot buy the next one.
function stallGrowBuy(to){
 const shop=s.stall
 if(!atBen()||!shop||to!==shop.tier+1||to>stallTiers)return
 const {coins,lv}=priceOf('stall',shop.tier)
 if(!hasLevel(lv)||s.coins<coins)return
 s.coins-=coins
 shop.tier=to
 while(shop.shelf.length<stallSlots(to))shop.shelf.push({c:-1,n:0})
 save();ring()
 myShop();msg('ร้านเป็นขั้น '+to+' แล้ว')
}
// Moves one piece between the box and the shelf, so the two together never change.
function stallMove(c,step){
 if(!atBen()||!s.stall||step!==1&&step!==-1)return
 const f=farm()
 let slot=stallSlot(c)
 if(step>0){
  slot??=s.stall.shelf.find(x=>x.c<0)
  if(!slot||!f.box[c]||slot.n>=stallEach)return
  slot.c=c;slot.n++;f.box[c]--
 }else{
  if(!slot||f.box[c]>=cropKeep)return
  slot.n--;f.box[c]++
  if(!slot.n){
   slot.c=-1
   // The sign advertises something that is gone: it comes down and the stall closes.
   if(s.stall.sign.c===c)s.stall.sign={c:-1,open:false}
  }
 }
 save();myShop(true)
}
function stallFlip(){
 if(!atBen()||!s.stall||s.stall.sign.c<0)return
 s.stall.sign.open=!s.stall.sign.open
 save();ring()
 // Closing after serving someone ends the working day with the sales card.
 if(!s.stall.sign.open&&stallServed())return stallSummary()
 myShop()
}

// ---- The sign: pick what to advertise, then the right English for the goods and for the price.
let stallDraft=null
function stallWrite(c){
 if(!atBen()||!s.stall)return
 const stocked=s.stall.shelf.filter(x=>x.c>=0).map(x=>x.c)
 if(!stocked.length)return myShop()
 if(!stocked.includes(c))c=stocked[0]
 const item=cropTable[c],other=cropTable[(c+1)%cropTable.length].plural,price=stallPrice(c)
 const single=item.plural===item.en.toLowerCase()?item.plural+'s':item.en.toLowerCase()
 stallDraft={c,word:'',price:'',words:mix([item.plural,single,other]),prices:mix([price,price+10,price-10].map(priceWords))}
 stallSignForm(stocked)
}
function stallSignForm(stocked){
 const d=stallDraft,item=cropTable[d.c]
 const pick=(field,list)=>`<div class="stallPicks">${list.map((t,i)=>`<button class="${d[field]===t?'primary':'soft'}" lang="en" aria-pressed="${d[field]===t}" onclick="stallPick('${field}',${i})">${t}</button>`).join('')}</div>`
 const y=panel.scrollTop
 show(14,'เขียนป้าย',`${stocked.length>1?`<div class="stallPicks">${stocked.map(c=>`<button class="${c===d.c?'primary':'soft'}" onclick="stallWrite(${c})">${cropTable[c].th}</button>`).join('')}</div>`:''}
 <div class="card goods row">${cropPic(d.c,'friend')}<div><h3>${item.th}</h3><small>ราคาชิ้นละ ${currency(stallPrice(d.c))}</small></div></div>
 ${stallBoard(`<span>Fresh <u>${d.word||'___'}</u> • <u>${d.price||'___'}</u> coins each</span>`,'writing')}
 <small>ของที่ขาย (มีหลายชิ้น)</small>${pick('word',d.words)}
 <small>ราคาเป็นภาษาอังกฤษ</small>${pick('price',d.prices)}
 ${warning}<button class="primary" onclick="stallCheck()" ${d.word&&d.price?'':'disabled'}>ติดป้าย</button>
 <button class="soft" onclick="myShop()">กลับไปที่ร้าน</button>`)
 panel.scrollTop=y
}
function stallPick(field,i){
 const d=stallDraft
 if(!d||!atBen())return
 d[field]=d[field+'s'][i]
 stallSignForm(s.stall.shelf.filter(x=>x.c>=0).map(x=>x.c))
}
function stallCheck(){
 const d=stallDraft
 if(!d||!atBen()||!stallCount(d.c))return
 const wordOk=d.word===cropTable[d.c].plural,priceOk=d.price===priceWords(stallPrice(d.c))
 if(!wordOk||!priceOk){
  d.miss=true
  $('#warning').textContent=!wordOk?'ดูชื่อของอีกครั้ง ของมีหลายชิ้นต้องใช้รูปพหูพจน์':'ราคายังไม่ตรง ลองอ่านตัวเลขอีกครั้ง'
  return
 }
 s.stall.sign={c:d.c,open:false}
 s.skills[0]++;practised(0,!d.miss)
 stallDraft=null
 save();ring();myShop()
}
