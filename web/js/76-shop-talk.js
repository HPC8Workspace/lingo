// Customers at the player's stall (V0.21 PR B): three townspeople a game day, each one a short talk in three beats:
// greet, put the order in the bag, say the price. Opened from 74-my-shop.js. No top-level gates or priceTable.

const guestsPerDay=3,guestItems=3,guestXp=3,guestXpCap=6
// Stall and Ben together per real day: 1.5 times Ben's own budget (180 / 270 / 360). Counted in s.clock.used.
const stallCap=()=>Math.round(benCap()*1.5)
const stallLeft=()=>{const u=clockCheck().used;return Math.max(0,stallCap()-(u.sell||0)-(u.stall||0))}
// Customers are townspeople: the key is their picture (places in 00-data.js, pic 4 + place).
const guestNames={4:'Mia',5:'Ben',6:'Lily',7:'Mr. Leo'}
const guestGreets=[
 {say:'Hello! Is your shop open?',th:'สวัสดี ร้านเปิดอยู่ไหม',reply:()=>'Yes, we are open.',ok:/\b(yes|we are open|were open|come in)\b/,hint:'บอกว่าเปิดอยู่ เช่น "Yes, ..."'},
 {say:'Good morning! What do you have today?',th:'อรุณสวัสดิ์ วันนี้มีอะไรบ้าง',reply:c=>'Good morning! I have fresh '+cropTable[c].plural+'.',ok:/\b(i|we) have\b/,hint:'บอกว่ามีอะไร ขึ้นต้นด้วย "I have ..."'},
 {say:'Hi! Your shop looks lovely.',th:'หวัดดี ร้านของคุณน่ารักจัง',reply:()=>'Welcome to my shop!',ok:/\b(thank you|thanks|welcome)\b/,hint:'ขอบคุณหรือต้อนรับ เช่น "Thank you!"'},
 {say:'Excuse me. Can you help me?',th:'ขอโทษนะ ช่วยหน่อยได้ไหม',reply:()=>'Good morning! How can I help you?',ok:/\b(help you|yes|sure|of course|how can i)\b/,hint:'ตอบรับว่าช่วยได้ เช่น "Sure." หรือ "How can I help you?"'}
]
const guestMen=[5,7],playerVoice=()=>s.sex==='m'?'joe:':''
const guestOtherReplies=['Thank you for coming!','Sorry, we are sold out.','Have a great day!']
const guestAsks={one:['How much is that?','อันนั้นราคาเท่าไร'],many:['How much are they?','ของพวกนั้นราคาเท่าไร'],total:["What's the total, please?",'ทั้งหมดเท่าไร']}
const guestPays=[['Here you are.','นี่เลย'],['Here are the coins.','นี่เหรียญนะ']]
const guestThanks=[['Thank you! See you tomorrow.','ขอบคุณ พรุ่งนี้เจอกัน'],['Perfect, thanks!','เยี่ยมเลย ขอบคุณ'],["That's very kind of you.",'คุณใจดีจัง'],['Have a nice day!','ขอให้เป็นวันที่ดีนะ']]
const guestWrongKind=['Sorry, I asked for something else.','ขอโทษนะ ฉันสั่งอย่างอื่น']
const guestWrongCount=["Sorry, that's not the right number.",'ขอโทษนะ จำนวนยังไม่ตรง']
const guestSoldOut=['Oh, is it sold out? Maybe next time.','อ้าว ของหมดเหรอ ไว้คราวหน้านะ']
// An order is saved flat: [crop, number] or, from tier 2, [crop, number, crop, number]. In the talk it is a list of pairs.
const orderPairs=flat=>flat.length>2?[flat.slice(0,2),flat.slice(2)]:[flat]
const orderTotal=items=>items.reduce((sum,[c,n])=>sum+n*stallPrice(c),0)
const guestOrderText=items=>"I'd like "+listText(items.map(([c,n])=>cropText(c,n)))+', please.'
const guestOrderThai=items=>'ขอ'+items.map(([c,n])=>cropTable[c].th+' '+n+' ชิ้น').join(' กับ')+'นะ'
// Tier 3: a question about the goods before the order. Corn has no plural, so it takes "is" and "it".
const cropColors=[['orange','สีส้ม'],['white','สีขาว'],['pink','สีชมพู'],['yellow','สีเหลือง'],['red','สีแดง'],['orange','สีส้ม']]
const guestQuestions=[
 {say:(t,one)=>one?'Is this '+t+' fresh?':'Are these '+t+' fresh?',th:t=>t+'พวกนี้สดไหม',reply:(c,one)=>'Yes, I picked '+(one?'it':'them')+' this morning.',ok:()=>/\b(yes|fresh|picked)\b/,hint:'บอกว่าสด เช่น "Yes, I picked them this morning."'},
 {say:(t,one)=>'What color '+(one?'is':'are')+' the '+t+'?',th:t=>t+'มีสีอะไร',reply:(c,one)=>(one?'It is ':'They are ')+cropColors[c][0]+'.',ok:c=>new RegExp('\\b'+cropColors[c][0]+'\\b'),hint:'บอกสี เช่น "They are ..."'},
 {say:(t,one)=>one?'Where does the '+t+' come from?':'Where do the '+t+' come from?',th:t=>t+'มาจากที่ไหน',reply:(c,one)=>one?'It comes from my farm.':'They come from my farm.',ok:()=>/\b(my|our|the) (farm|garden)\b/,hint:'บอกว่ามาจากไร่ เช่น "They come from my farm."'}
]
const oneWord=c=>cropTable[c].plural===cropTable[c].en.toLowerCase()
function guestQuestion(q,c){
 const one=oneWord(c),ask=guestQuestions[q]
 return {say:ask.say(cropTable[c].plural,one),th:ask.th(cropTable[c].th),right:ask.reply(c,one),ok:ask.ok(c),hint:ask.hint,
  wrong:guestQuestions.filter((_,i)=>i!==q).map(x=>x.reply(c,one))}
}

// ---- Today's three customers: drawn once a game day and saved, so reopening cannot change them.
function stallGuests(){
 const shop=s.stall,day=dailyState().day
 if(shop.day!==day||shop.guests?.length!==guestsPerDay){
  shop.day=day
  const greets=mix(guestGreets.map((_,i)=>i))
  shop.guests=mix(Object.keys(guestNames).map(Number)).slice(0,guestsPerDay)
   .map((who,i)=>({who,greet:greets[i],thanks:Math.floor(Math.random()*guestThanks.length),pay:Math.floor(Math.random()*guestPays.length),order:null,done:''}))
  save()
 }
 return shop.guests
}
const nextGuest=()=>stallGuests().findIndex(g=>!g.done)
const stocked=()=>s.stall.shelf.filter(x=>x.c>=0&&x.n>0)
// Keeps the order the customer already has while it can still be served. Otherwise: something on the shelf that fits
// in today's limit; when nothing fits, a practice round with no goods and no coins. Null means the shelf is empty.
// From tier 2 about two orders in three are for two kinds, one or two of each.
function guestOrder(g){
 const left=stallLeft(),goods=stocked(),counts=(x,max)=>Array.from({length:Math.min(x.n,max)},(_,i)=>[x.c,i+1])
 const singles=goods.flatMap(x=>counts(x,guestItems))
 if(!singles.length)return null
 const doubles=s.stall.tier<2?[]:goods.flatMap((x,i)=>goods.filter((_,j)=>j!==i).flatMap(y=>counts(x,2).flatMap(a=>counts(y,2).map(b=>[...a,...b]))))
 const cheap=list=>list.filter(o=>orderTotal(orderPairs(o))<=left),practice=!cheap(singles).length
 const [one,two]=practice?[singles,doubles]:[cheap(singles),cheap(doubles)]
 if(!g.order||![...one,...two].some(o=>o.join()===g.order.join())){
  const pool=two.length&&Math.random()<2/3?two:one
  g.order=pool[Math.floor(Math.random()*pool.length)];save()
 }
 const items=orderPairs(g.order)
 return {items,c:items[0][0],n:items[0][1],practice}
}
const practiceNote='<div class="note" role="status"><b>รอบฝึก</b> วันนี้ขายครบเพดานแล้ว ของบนชั้นไม่ลด และไม่ได้เหรียญ</div>'
function guestPanel(){
 const guests=stallGuests(),served=guests.filter(g=>g.done).length,i=nextGuest()
 if(i<0)return '<small>วันนี้รับลูกค้าครบ '+guestsPerDay+' คนแล้ว นอนแล้วพรุ่งนี้มาใหม่</small>'
 const full=!stocked().some(x=>stallPrice(x.c)<=stallLeft())
 return (full&&stocked().length?practiceNote:'')+'<button class="primary" onclick="guestStart()">รับลูกค้า ('+(served+1)+'/'+guestsPerDay+')</button>'+
  '<small>วันจริงนี้ขายได้อีก '+stallLeft()+' เหรียญ (รวมกับที่ขายให้ Ben)</small>'
}

// ---- The talk. guestTalk lives in memory only: leaving in the middle keeps the same customer and order.
let guestTalk=null
function guestStart(){
 if(!atBen()||!s.stall?.sign.open)return
 const i=nextGuest()
 if(i<0)return myShop()
 const g=stallGuests()[i],order=guestOrder(g)
 if(!order)return guestShow(g,bubble(...guestSoldOut,!!voice[guestSoldOut[0]])+'<button class="primary" onclick="myShop()">กลับไปวางของ</button>')
 guestTalk={i,day:s.stall.day,step:'greet',...order,bag:noItems(),built:[],miss:0}
 shopBell()
 guestGreetStep()
}
const guestNow=()=>guestTalk&&atBen()&&s.stall&&guestTalk.day===s.stall.day?s.stall.guests[guestTalk.i]:null
function guestShow(g,html){
 show(14,'ลูกค้า: '+guestNames[g.who],`<div class="stage dailyScene guestStage" style="background-image:url(${art.stallBg})"><span class="stageGuy">${pic(g.who)}<b>${guestNames[g.who]}</b></span><span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span></div>
 <div class="chat dailyChat">${guestTalk?.practice?practiceNote:''}${html}<button class="soft" onclick="myShop()">กลับไปที่ร้าน</button></div>`,'',true)
 speakAs=guestMen.includes(g.who)?'joe:':''
}
// A choice that has a sound can be heard first, in the player's own voice.
const guestChoices=(list,fn)=>`<div class="stack">${list.map((t,i)=>{
 const choice=`<button class="choice" lang="en" onclick="${fn}(guestTalk.choices[${i}],'choice')">${t}</button>`
 return voice[t]?`<div class="sayRow">${choice}<button class="round" aria-label="ฟังคำตอบที่ ${i+1}" onclick="playerSay(guestTalk.choices[${i}])">${ico('play')}</button></div>`:choice
}).join('')}</div>`
function playerSay(t){
 const guest=speakAs
 speakAs=playerVoice();play(t);speakAs=guest
}
// The bell of the door and the coins in the tin, made with Web Audio like ring().
function chime(notes,gap,length,volume){
 try{
  ctx??=new AudioContext()
  notes.forEach((freq,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*gap
   o.type='triangle';o.frequency.value=freq;o.connect(g);g.connect(ctx.destination)
   g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+length);o.start(t);o.stop(t+length+.02)
  })
 }catch{}
}
const shopBell=()=>chime([1319,1047],.16,.5,.05)
const coinSound=()=>chime([1976,2637,1976,2637,3136],.07,.16,.04)
function guestNext(step){Object.assign(guestTalk,{step,miss:0,choices:null});run={errors:0,miss:0,spoken:''}}
function guestMiss(text){
 guestTalk.miss++
 stallMissed(guestTalk.step)
 $('#warning').textContent=text
 if(guestTalk.miss>=2&&$('.benMore')){$('.benMore').hidden=false;$('.benMore').open=true}
}
// Stage 3 types or speaks; the choices stay hidden until two wrong answers.
const guestAnswer=(fn)=>rank()<2?guestChoices(guestTalk.choices,fn)+guestMic(fn):
 `<details class="benMore" hidden><summary>ดูตัวเลือก</summary>${guestChoices(guestTalk.choices,fn)}</details>${form('ตอบเป็นภาษาอังกฤษ…',fn)}${guestMicNote()}`
// The microphone is a bonus at every stage and never needed. Stages 1 and 2 open the answer box only when it is asked for.
const guestMicNote=()=>guestTalk.practice?'':`<small>ตอบด้วยไมค์ถูกได้ +${speakBonus} เหรียญ${quotaLeft('stallSpeak')?'':' (ครบโควตาวันนี้แล้ว)'} ไม่บังคับ</small>`
const guestMic=fn=>`<button class="soft guestSpeak" onclick="guestSpeak('${fn}')">${ico('mic')} พูดตอบเอง${!guestTalk.practice&&quotaLeft('stallSpeak')?' +'+speakBonus+' เหรียญ':''}</button>`
function guestSpeak(fn){
 const button=$('.guestSpeak')
 if(!button||!guestNow())return
 button.outerHTML=form('พูดหรือพิมพ์เป็นภาษาอังกฤษ…',fn)
 record(false)
}
// A right answer that was spoken: three small bonuses a real day, never in a practice round.
function guestPraise(reply,how){
 const spoken=!how&&!!run?.spoken&&run.spoken===reply
 learnAnswer(how==='built'?'order':how||(spoken?'voice':'typed'),!guestTalk.miss,rank())
 if(how)return
 s.skills[spoken?2:3]++
 if(!spoken||guestTalk.practice||!quotaTake('stallSpeak'))return
 const g=guestNow()
 s.coins+=speakBonus;g.tip=(g.tip||0)+speakBonus
 save();msg('พูดชัดเจน +'+speakBonus+' เหรียญ')
}

function guestGreetStep(){
 const g=guestNow(),greet=guestGreets[g.greet]
 guestNext('greet')
 guestTalk.choices=mix([greet.reply(guestTalk.c),...mix(guestOtherReplies).slice(0,rank()===0?1:2)])
 guestShow(g,bubble(greet.say,greet.th,!!voice[greet.say])+`<small>ทักตอบลูกค้า</small>${guestAnswer('guestGreet')}${warning}`)
 if(s.auto)play()
}
function guestGreet(reply,how){
 const g=guestNow()
 if(!g||guestTalk.step!=='greet')return
 const greet=guestGreets[g.greet]
 if(!(how==='choice'?reply===greet.reply(guestTalk.c):greet.ok.test(norm(reply))))return guestMiss(greet.hint)
 guestPraise(reply,how)
 if(s.stall.tier>=3)guestAskStep();else guestOrderStep()
}
// The question follows from the greeting, so it stays the same when the talk is started again.
const guestAskNow=()=>guestQuestion(guestNow().greet%guestQuestions.length,guestTalk.c)
function guestAskStep(){
 const g=guestNow()
 guestNext('ask')
 const ask=guestAskNow()
 guestTalk.choices=mix([ask.right,...mix(ask.wrong).slice(0,rank()===0?1:2)])
 guestShow(g,bubble(ask.say,ask.th,!!voice[ask.say])+`<div class="card goods row">${cropPic(guestTalk.c,'friend')}<div><h3>${cropTable[guestTalk.c].th}</h3><small>เก็บจากไร่ของคุณ</small></div></div>
 <small>ตอบคำถามเรื่องสินค้า</small>${guestAnswer('guestAsked')}${warning}`)
 if(s.auto)play()
}
function guestAsked(reply,how){
 if(!guestNow()||guestTalk.step!=='ask')return
 const ask=guestAskNow()
 if(!(how==='choice'?reply===ask.right:ask.ok.test(norm(reply))&&!/\b(not|no)\b/.test(norm(reply))))return guestMiss(ask.hint)
 guestPraise(reply,how)
 guestOrderStep()
}

// Stage 1 reads and hears the order, stage 2 hears it first, stage 3 only hears it. A sentence with no sound yet is
// always shown, and two wrong bags show it at every stage.
function guestOrderStep(keep=false){
 const g=guestNow()
 if(!keep){guestNext('order');guestTalk.bag=noItems()}
 const {items,miss}=guestTalk,say=guestOrderText(items),heard=!!voice[say],level=rank(1)
 const text=bubble(say,guestOrderThai(items),heard)
 const listen=`<div class="card stack"><button class="soft" onclick="play()">${ico('play')} ฟังออเดอร์</button><button class="link" lang="en" onclick="play(current,true)">Could you say that again, please?</button></div>`
 current=say
 const order=!heard||level===0||miss>=2?text:level===1?listen+`<details class="benMore"><summary>ดูข้อความ</summary>${text}</details>`:listen
 current=say
 const y=keep?panel.scrollTop:0
 guestShow(g,order+`<div class="card row bagRow">${pic('stallBag','bagPic')}<div><b>หยิบของใส่ถุงให้ตรงกับที่สั่ง</b><small>${kindsIn(guestTalk.bag).map(c=>cropPic(c,'inline')+' × '+guestTalk.bag[c]).join(' · ')||'ถุงยังว่าง'}</small></div></div><div class="stack">${stocked().map(x=>goodsRow(x.c,'บนชั้น '+x.n,stepper(x.c,guestTalk.bag[x.c],'guestBag',x.n))).join('')}</div>${warning}
 <button class="primary" onclick="guestPack()" ${kindsIn(guestTalk.bag).length?'':'disabled'}>ใส่ถุง</button>`)
 current=say
 if(keep)panel.scrollTop=y;else if(s.auto&&heard)play()
}
function guestBag(c,step){
 if(!guestNow()||guestTalk.step!=='order')return
 guestTalk.bag[c]=Math.max(0,Math.min(stallCount(c),guestTalk.bag[c]+step))
 guestOrderStep(true)
}
function guestPack(){
 if(!guestNow()||guestTalk.step!=='order')return
 const {items,bag}=guestTalk,kinds=kindsIn(bag),sameKinds=kinds.length===items.length&&items.every(([c])=>bag[c]>0)
 if(sameKinds&&items.every(([c,n])=>bag[c]===n)){practised(1,!guestTalk.miss);return guestPriceStep()}
 const line=sameKinds?guestWrongCount:guestWrongKind
 guestTalk.miss++
 stallMissed('order')
 guestOrderStep(true)
 $('#warning').innerHTML=bubble(...line,!!voice[line[0]])
 current=line[0]
 if(s.auto)play()
}

// ---- The price. One number in digits or words, said with "coins".
function spokenNumbers(reply){
 const found=[];let value=null
 const words=norm(reply).split(' ')
 words.forEach((w,i)=>{
  const unit=numberWords.indexOf(w),ten=tensWords.indexOf(w)
  if(/^\d+$/.test(w)){if(value!==null)found.push(value);found.push(+w);value=null}
  else if(unit>=0||ten>1)value=(value||0)+(unit>=0?unit:ten*10)
  else if(w==='hundred')value=(value||1)*100
  else if(w==='and'&&words[i-1]==='hundred')return
  else if(value!==null){found.push(value);value=null}
 })
 if(value!==null)found.push(value)
 return found
}
const samePrice=(reply,total)=>{const f=spokenNumbers(reply);return f.length===1&&f[0]===total&&/\bcoins?\b/.test(norm(reply))&&!/\b(not|no)\b/.test(norm(reply))}
const priceSay=(n,total)=>(n===1?'It is ':'They are ')+priceWords(total)+' coins.'
// Two kinds together are "the total", which takes "It is".
const priceCount=items=>items.length>1?1:items[0][1]
const priceAsk=(items,pay)=>guestAsks[items.length>1?'total':items[0][1]===1?'one':pay?'total':'many']
const priceSum=items=>items.map(([c,n])=>stallPrice(c)+' × '+n).join(' + ')
function guestPriceStep(){
 const g=guestNow(),{items}=guestTalk,n=priceCount(items),total=orderTotal(items)
 guestNext('price')
 const ask=priceAsk(items,g.pay),right=priceSay(n,total)
 guestTalk.choices=mix([right,priceSay(n,total+10),(n===1?'They are ':'It is ')+priceWords(total>10?total-10:total+20)+' coins.'])
 guestTalk.words=right.slice(0,-1).split(' ')
 let order=mix(guestTalk.words.map((_,i)=>i))
 if(order.every((v,i)=>v===i))order.reverse()
 guestTalk.tiles=order
 guestPriceForm(g,ask)
 if(s.auto)play()
}
function guestPriceForm(g,ask){
 const {items,words,tiles,built}=guestTalk,level=rank()
 const info=`<div class="orderGoods">${items.map(([c,n])=>`<div class="card goods row">${cropPic(c,'friend')}<div><h3>${cropTable[c].th} × ${n}</h3><small>ป้ายราคา: ชิ้นละ ${currency(stallPrice(c))}</small></div></div>`).join('')}</div>`
 const tile=(i,fn,off)=>`<button class="soft" lang="en" onclick="${fn}(${i})" ${off?'disabled':''}>${words[i]}</button>`
 const builder=`<div class="stallBuilt" lang="en" aria-label="ประโยคของคุณ">${built.map(i=>words[i]).join(' ')||'…'}</div>
 <div class="stallPicks">${tiles.map(i=>tile(i,'guestWord',built.includes(i))).join('')}</div>
 <div class="duos"><button class="primary" onclick="guestSayBuilt()" ${built.length===words.length?'':'disabled'}>บอกราคา</button><button class="soft" onclick="guestWord(-1)" ${built.length?'':'disabled'}>ลบคำ</button></div>
 <details class="benMore" hidden><summary>ดูตัวเลือก</summary>${guestChoices(guestTalk.choices,'guestPrice')}</details>${guestMic('guestPrice')}`
 guestShow(g,bubble(ask[0],ask[1],!!voice[ask[0]])+info+'<small>บอกราคารวมเป็นภาษาอังกฤษ</small>'+(level===1?builder:guestAnswer('guestPrice'))+warning)
 current=ask[0]
}
function guestWord(i){
 const g=guestNow()
 if(!g||guestTalk.step!=='price')return
 if(i<0)guestTalk.built.pop()
 else if(!guestTalk.built.includes(i))guestTalk.built.push(i)
 const y=panel.scrollTop,shown=$('.benMore')&&!$('.benMore').hidden
 guestPriceForm(g,priceAsk(guestTalk.items,g.pay))
 if(shown){$('.benMore').hidden=false;$('.benMore').open=true}
 panel.scrollTop=y
}
const guestSayBuilt=()=>guestPrice(guestTalk.built.map(i=>guestTalk.words[i]).join(' ')+'.','built')
function guestPrice(reply,how){
 if(!guestNow()||guestTalk.step!=='price')return
 const {items}=guestTalk,total=orderTotal(items)
 if(!(how==='choice'?reply===priceSay(priceCount(items),total):samePrice(reply,total))){
  if(how==='built')guestTalk.built=[]
  guestMiss('ราคายังไม่ตรง รวม '+priceSum(items)+' แล้วลงท้ายด้วย coins')
  if(how==='built'){const keep=$('#warning').textContent;guestWord(-1);$('#warning').textContent=keep}
  return
 }
 guestPraise(reply,how)
 guestSell()
}
// One customer, one sale: goods, coins, the day's limit and the mark "done" change together.
function guestSell(){
 const g=guestNow(),{items,practice}=guestTalk||{}
 if(!g||g.done||guestTalk.step!=='price')return
 const total=orderTotal(items)
 // The shelf or today's limit changed since the talk began: start the same customer again.
 if(!practice&&(items.some(([c,n])=>stallCount(c)<n)||total>stallLeft()))return guestStart()
 guestTalk.step='done'
 let gone=false
 if(!practice){
  for(const [c,n] of items){
   const slot=stallSlot(c)
   slot.n-=n
   if(!slot.n){
    slot.c=-1
    if(s.stall.sign.c===c){s.stall.sign={c:-1,open:false};gone=true}
   }
  }
  s.coins+=total
  const k=clockCheck();k.used.stall=(k.used.stall||0)+total
 }
 g.done=practice?'practice':'sold'
 s.skills[0]++
 const gain=grantXp('stall',guestXp,guestXpCap)
 save();practice?ring():coinSound()
 const pay=guestPays[g.pay],thanks=guestThanks[g.thanks],more=s.stall.sign.open&&nextGuest()>=0
 guestShow(g,bubble(...(practice?thanks:pay),!!voice[(practice?thanks:pay)[0]])+
  (practice?'':`<div class="card stack"><b lang="en">${thanks[0]}</b><small>${thanks[1]}</small></div>`)+
  `<div class="center">${practice?'':pic('stallTin','tinPic')+currency('+'+total)}${xpChip(gain)}</div>`+
  (gone?'<small class="title">ของบนป้ายหมดแล้ว ร้านปิดอยู่ วางของและเขียนป้ายใหม่</small>':'')+
  (more?'<button class="primary" onclick="guestStart()">ลูกค้าคนต่อไป</button>':nextGuest()<0?'<button class="primary" onclick="stallSummary()">สรุปยอดวันนี้</button>':''))
 guestTalk=null
 if(s.auto)play()
}

// ---- Today's sales (V0.21 PR C). Worked out from today's customers, so it always matches the coins that were paid.
const stallServed=()=>s.stall&&s.stall.day===dailyState().day?s.stall.guests.filter(g=>g.done).length:0
function stallSales(){
 const sold=noItems()
 stallGuests().filter(g=>g.done==='sold').forEach(g=>orderPairs(g.order).forEach(([c,n])=>{sold[c]+=n}))
 return {sold,coins:sold.reduce((sum,n,c)=>sum+n*stallPrice(c),0),tips:s.stall.guests.reduce((sum,g)=>sum+(g.tip||0),0),
  practice:s.stall.guests.filter(g=>g.done==='practice').length}
}
const noSales=['No sales today, but that was great practice!','วันนี้ไม่ได้ขาย แต่ฝึกได้ดีมาก']
function stallSummary(){
 if(!atBen()||!s.stall)return
 const {sold,coins,tips,practice}=stallSales(),kinds=kindsIn(sold),wrong=stallToReview().length
 const line=kinds.length?['Today I sold '+listText(kinds.map(c=>cropText(c,sold[c])))+'. I earned '+coins+' coins.',
  'วันนี้ฉันขาย'+kinds.map(c=>cropTable[c].th+' '+sold[c]+' ชิ้น').join(' กับ')+' ได้เงิน '+coins+' เหรียญ']:noSales
 show(14,'<span lang="en">Today\'s sales</span>',bubble(...line,!!voice[line[0]])+
 `<div class="stack">${kinds.map(c=>goodsRow(c,sold[c]+' × '+stallPrice(c)+' เหรียญ',`<span class="goodsSum">${currency(sold[c]*stallPrice(c))}</span>`)).join('')}</div>
 <div class="card stack salesTotal"><span class="spread"><b class="row">${pic('stallTin','tinPic')}<span><span lang="en">Total</span> · รวม</span></b>${currency(coins)}</span>
 ${tips?`<span class="spread"><span>โบนัสพูดผ่านไมค์</span>${currency('+'+tips)}</span>`:''}
 <span class="spread"><span>ลูกค้าวันนี้</span><b>${stallServed()} / ${guestsPerDay}</b></span>
 ${practice?`<small>เป็นรอบฝึก ${practice} คน ไม่คิดเหรียญ</small>`:''}</div>
 ${wrong?`<h3>ประโยคที่ควรทบทวน</h3><div class="card stack">${stallToReview().slice(-3).map(id=>`<span lang="en">${reviewTask(id).q}</span>`).join('')}</div>
 <button class="primary" onclick="stallReview()">ทบทวน ${wrong} ประโยค</button>`:'<p class="title">วันนี้ไม่มีประโยคที่ต้องทบทวน เก่งมาก</p>'}
 <button class="${wrong?'soft':'primary'}" onclick="myShop()">กลับไปที่ร้าน</button>`)
 speakAs=playerVoice()
}

// ---- Sentences answered wrong come back here until answered right once. Each is saved as "kind:numbers":
// greet:<greeting>:<crop>, ask:<question>:<crop>, order:<crop>:<how many>, price:<crop>:<how many>; an order for two kinds
// has four numbers. No coins, no goods.
const reviewMax=12
const stallToReview=()=>s.stall?.review||[]
function stallMissed(kind){
 const g=guestNow(),{c,items}=guestTalk
 const id=[kind,...(kind==='greet'?[g.greet,c]:kind==='ask'?[g.greet%guestQuestions.length,c]:items.flat())].join(':'),list=s.stall.review??=[]
 bookMiss('s:'+id)
 if(list.includes(id))return
 list.push(id)
 if(list.length>reviewMax)list.shift()
 save()
}
function reviewTask(id){
 const [kind,...nums]=id.split(':').map((x,i)=>i?+x:x),[a,b]=nums
 if(kind==='greet'){
  const greet=guestGreets[a],right=greet.reply(b)
  return {q:greet.say,th:greet.th,ask:'ทักตอบลูกค้าว่าอย่างไร',right,options:[right,...mix(guestOtherReplies).slice(0,2)],hint:greet.hint}
 }
 if(kind==='ask'){
  const ask=guestQuestion(a,b)
  return {q:ask.say,th:ask.th,ask:'ตอบคำถามเรื่องสินค้า',right:ask.right,options:[ask.right,...ask.wrong],hint:ask.hint}
 }
 const items=orderPairs(nums),rest=items.slice(1),total=orderTotal(items),goods=list=>list.map(([c,n])=>cropPic(c,'inline')+' '+cropTable[c].th+' × '+n).join(' + ')
 const other=cropTable.map((_,i)=>(a+1+i)%cropTable.length).find(i=>!items.some(([c])=>c===i))
 if(kind==='order')return {q:guestOrderText(items),th:guestOrderThai(items),ask:'ลูกค้าอยากได้อะไร',right:goods(items),
  options:[goods(items),goods([[a,b%guestItems+1],...rest]),goods([[other,b],...rest])],hint:'ดูจำนวนก่อน แล้วดูชื่อของ'}
 const n=priceCount(items),ask=priceAsk(items),right=priceSay(n,total)
 return {q:ask[0],th:ask[1],ask:goods(items)+'<br><small>'+priceSum(items)+'</small>',right,options:[right,priceSay(n,total+10),items.length>1?priceSay(n,total-10):priceSay(n===1?2:1,total)],
  hint:(items.length>1?'ยอดรวมใช้ It is':'ชิ้นเดียวใช้ It is หลายชิ้นใช้ They are')+' ราคารวม '+total}
}
let stallQuiz=null
const reviewBack=()=>`<button class="soft" onclick="${atBen()&&s.stall?'myShop()':'notebook()'}">${atBen()&&s.stall?'กลับไปที่ร้าน':'กลับสมุดศัพท์'}</button>`
function stallReview(){
 const list=stallToReview()
 if(!list.length)return show(33,'ทบทวนประโยค','<h3 class="title">ทบทวนครบแล้ว</h3>'+reviewBack())
 const task=reviewTask(list[0])
 stallQuiz={id:list[0],...task,options:mix(task.options)}
 show(31,'ทบทวนประโยคจากร้าน',bubble(task.q,task.th,!!voice[task.q])+`<b>${task.ask}</b>
 <div class="stack">${stallQuiz.options.map((t,i)=>`<button class="choice" onclick="stallReviewAnswer(${i})">${t}</button>`).join('')}</div>${warning}${reviewBack()}`,
 '<span class="chip">เหลือ '+list.length+'</span>')
 if(s.auto)play()
}
function stallReviewAnswer(i){
 const quiz=stallQuiz
 if(!quiz)return
 if(quiz.options[i]!==quiz.right){quiz.miss=true;$('#warning').textContent='ลองอีกครั้งนะ · '+quiz.hint;return}
 stallQuiz=null
 s.stall.review=stallToReview().filter(x=>x!==quiz.id)
 s.skills[0]++;practised(0,!quiz.miss)
 save();ring()
 const left=s.stall.review.length
 show(33,'ตอบถูกแล้ว!',bubble(quiz.q,quiz.th,!!voice[quiz.q])+`<div class="card sayRow"><span>✓ <b>${quiz.right}</b></span>${voice[quiz.right]?`<button class="round" aria-label="ฟังคำตอบ" onclick="playerSay(this.previousElementSibling.lastElementChild.textContent)">${ico('play')}</button>`:''}</div>
 ${left?`<button class="primary" onclick="stallReview()">ประโยคต่อไป (${left})</button>`:'<p class="title">ทบทวนครบทุกประโยคแล้ว</p>'}${reviewBack()}`)
}
const stallReviewButton=()=>stallToReview().length?`<button class="primary" onclick="stallReview()">ทบทวนประโยคจากร้าน · ${stallToReview().length}</button>`:''
// The way in from the task list: from anywhere to the stall.
function stallGo(){
 closePanel()
 if(!atBen()){if(region||indoors)map();journey(5)}
 myShop()
}
