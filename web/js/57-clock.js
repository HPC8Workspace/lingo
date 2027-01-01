// The real day (V0.20 PR C). The game day moves by sleeping (52-sleep.js); rewards are counted per real calendar day, so
// sleeping again and again still trains English but does not print coins. The game is offline, so a determined player can
// always cheat the clock: the aim is only that it does not pay.
const clockKey='lingo-town-clock-v1',clockSlack=10*60*1000,dayMs=86400000
const holdMax=7*dayMs                                  // after this long on hold the device clock is believed again

// Every daily limit in one place. The count of today is in s.clock.used and is cleared when the real day changes.
const realQuota={shift:3,quest:2,pal:1,surprise:1,mini:5,style:1,speak:3,stallSpeak:3,station:3,practice:1,
 heart0:1,heart1:1,heart2:1,heart3:1,heart4:1,heart5:1,heart6:1,heart7:1,chap0:1,chap1:1,chap2:1,chap3:1,chap4:1,chap5:1,chap6:1,chap7:1,kid0:1,kid1:1}
const quotaShare=.2                                    // what a reward pays after its limit
const lessPay=n=>Math.max(1,Math.round(n*quotaShare))
const againXp=5,againCap=10                            // XP after the limit: shifts and friend tasks together

//  seen  highest device time ever seen (ms)     at/el/boot  last trusted time with the phone's uptime and boot number
//  day   real day being counted 'YYYY-MM-DD'    hold  the device clock was changed: no morning letter until it is right again
//  held  how long the hold has lasted (ms)       last  device time at the last check
//  used  rewards of this real day               mail  real day of the last morning letter    orders  Ben's orders of this day
const clockFresh=()=>({seen:0,day:'',hold:false,at:0,el:0,boot:-1,used:{},mail:'',orders:[],held:0,last:0})
function clock(){
 const c=s.clock&&typeof s.clock==='object'?s.clock:(s.clock=clockFresh())
 for(const [k,v] of Object.entries(clockFresh()))if(typeof c[k]!==typeof v||c[k]===null)c[k]=v
 return c
}
const dayText=ms=>{const d=new Date(ms),two=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}
// Moved forward by the test panel only. A normal build ignores the value.
const testShift=()=>buildTrial&&Number.isInteger(s.test?.realShift)?s.test.realShift*dayMs:0
function seenCopy(){try{return Number(localStorage.getItem(clockKey))||0}catch{return 0}}

// Works out the time to believe. Called when the game opens, when it comes back to the front, and before every daily reward.
function clockCheck(){
 const c=clock(),now=Date.now()
 c.seen=Math.max(c.seen,seenCopy())
 let time=now,el=0,boot=-1,passed=Math.max(0,now-c.last)
 try{if(window.TownClock){el=Number(TownClock.elapsed());boot=Number(TownClock.boot())}}catch{boot=-1}
 if(boot>=0&&c.boot===boot&&el>=c.el&&c.at>0){
  // Same boot of the phone: its uptime cannot be changed by the user, so it says how much time really passed.
  time=c.at+el-c.el;passed=el-c.el
  c.hold=Math.abs(now-time)>clockSlack
  if(!c.hold)time=now
 }else{
  // No uptime to compare with (web page, or the phone was restarted): a clock behind what was seen before is not believed.
  c.hold=now<c.seen-clockSlack
  if(c.hold)time=c.seen
 }
 // A clock that was once far in the future must not freeze the rewards for months: after a week on hold, start again from now.
 c.held=c.hold?c.held+(c.last?passed:0):0
 if(c.held>=holdMax){
  c.hold=false;c.held=0;time=now
  c.seen=now;c.day='';c.used={};c.orders=[]
 }
 c.last=now;c.at=time;c.el=el;c.boot=boot
 c.seen=Math.max(c.seen,time)
 // The copy outside the save: restoring an old backup must not turn the clock back.
 try{localStorage.setItem(clockKey,String(c.seen))}catch{}
 const day=dayText(time+testShift())
 if(day>c.day){c.day=day;c.used={};c.orders=[];save()}           // forward only, so changing the time zone back and forth gives nothing
 return c
}
const realDay=()=>clockCheck().day
const quotaLeft=key=>Math.max(0,realQuota[key]-(clockCheck().used[key]||0))
// Counts one reward and says whether it is still inside today's limit.
function quotaTake(key){
 const c=clockCheck(),n=c.used[key]||0
 c.used[key]=Math.min(9999,n+1)
 return n<realQuota[key]
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clockCheck();save()}})

// The morning letter from Ben: one per real day, English first, with two seed packets when the farm is open.
const benLetters=[
 ['Good morning! Here are two seed packets for your farm. Have a nice day! — Ben','อรุณสวัสดิ์ นี่เมล็ดพันธุ์สองซองสำหรับไร่ของคุณ ขอให้เป็นวันที่ดีนะ — เบน'],
 ["Hi there! The sun is shining today. Don't forget to water your plants. — Ben",'สวัสดี วันนี้แดดออก อย่าลืมรดน้ำต้นไม้นะ — เบน'],
 ['Hello! I found some extra seeds in my shop. I hope they grow big and strong. — Ben','สวัสดี ฉันเจอเมล็ดเหลือในร้าน หวังว่าจะโตใหญ่แข็งแรงนะ — เบน'],
 ['Good morning! It might rain later, so bring an umbrella. Here are some seeds for you. — Ben','อรุณสวัสดิ์ เดี๋ยวฝนอาจตก พกร่มไปด้วยนะ นี่เมล็ดสำหรับคุณ — เบน'],
 ["Hi! My customers love fresh vegetables. Please bring me some when they're ready. — Ben",'สวัสดี ลูกค้าของฉันชอบผักสดมาก ถ้าผักพร้อมแล้วเอามาให้ฉันบ้างนะ — เบน'],
 ['Hello, neighbor! These seeds are a little gift. See you at the market! — Ben','สวัสดีเพื่อนบ้าน เมล็ดพวกนี้เป็นของขวัญเล็ก ๆ แล้วเจอกันที่ตลาดนะ — เบน'],
 ["Good morning! I planted carrots behind my shop yesterday. Let's grow a garden together! — Ben",'อรุณสวัสดิ์ เมื่อวานฉันปลูกแครอตไว้หลังร้าน มาทำสวนด้วยกันเถอะ — เบน']
]
const benWaiting=["Your farm opens at level 4. Keep practicing, and I'll send you seeds! — Ben",'ไร่ของคุณจะเปิดที่เลเวล 4 ฝึกต่อไปนะ แล้วฉันจะส่งเมล็ดไปให้ — เบน']
const mailSeedMax=18                                   // only seeds up to this price come by letter
const mailReady=()=>{const c=clockCheck();return !c.hold&&c.mail!==c.day}
const mailDot=()=>mailReady()?'<span class="dot"></span>':''
function morningMail(){
 const ready=mailReady(),c=clock()
 return `<button class="card row morningMail" onclick="benLetter()" ${ready||c.mail===c.day?'':'disabled'}>${pic(5,'friend')}<div><h3>จดหมายตอนเช้าจาก Ben</h3><small>${ready?'ฉบับใหม่ของวันนี้':c.mail===c.day?'อ่านแล้ววันนี้ · พรุ่งนี้มีฉบับใหม่':'ยังไม่มาถึง · ตรวจวันที่และเวลาของเครื่อง'}</small></div>${ready?'<span class="chip">ใหม่</span>':''}</button>`
}
function benLetter(){
 const ready=mailReady(),c=clock()
 if(!ready&&c.mail!==c.day)return mailbox()
 const farmOpen=areaOpen(farmTrip),got=ready?mailGift(farmOpen):[]
 const letter=farmOpen?benLetters[Math.floor(Date.parse(c.day)/dayMs)%benLetters.length]:benWaiting
 show(44,'จดหมายจาก Ben',`<div class="title">${pic(5,'wordart')}</div>${bubble(...letter,!!voice[letter[0]])}
 ${got.length?`<div class="card stack"><b>แนบเมล็ดมา 2 ซอง</b>${got.map(i=>`<span class="spread">${seedPic(i,'friend')}<span><span lang="en">${cropTable[i].en} seeds</span> · เมล็ด${cropTable[i].th}</span></span>`).join('')}</div>`:''}
 <button class="primary" onclick="mailbox()">กลับกล่องจดหมาย</button>`)
 if(s.auto)play()
}
function mailGift(farmOpen){
 clock().mail=clock().day
 const got=[]
 if(farmOpen){
  const f=farm(),kinds=cropTable.map((_,i)=>i).filter(i=>cropTable[i].seed<=mailSeedMax&&(hasLevel(cropTable[i].lv)||i===0))
  for(let n=0;n<2;n++){const i=mix(kinds)[0];f.seeds[i]=keepMax(f.seeds[i]+1);got.push(i)}
 }
 save();refreshTown()
 return got
}
