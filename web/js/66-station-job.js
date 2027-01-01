// Helping passengers at Lake Station (V0.24 PR C): sell tickets, tell the time, show the way. Opens with Olive's task (three words).
// Three passengers pay on a real day, one of each kind; more can be helped for practice. A line that went wrong is kept in
// s.station.miss and comes back first. Numbers of the lines: 0-11 tickets (place*3+count-1), 12-19 times, 20-23 ways.
const riderPlaces=[0,1,2,3],riderCounts=['One','Two','Three'],riderCountsTh=['หนึ่ง','สอง','สาม']
const riderPay=8,riderXp=5
// [place, hour, minute, in words, Thai]
const riderTrains=[
 [0,7,0,"seven o'clock",'เจ็ดโมง'],[1,8,15,'a quarter past eight','แปดโมงสิบห้านาที'],[2,10,30,'half past ten','สิบโมงครึ่ง'],[3,11,45,'a quarter to twelve','สิบเอ็ดโมงสี่สิบห้านาที'],
 [0,1,30,'half past one','บ่ายโมงครึ่ง'],[1,2,5,'five past two','บ่ายสองโมงห้านาที'],[2,4,20,'twenty past four','บ่ายสี่โมงยี่สิบนาที'],[3,6,50,'ten to seven','หกโมงห้าสิบนาที']
]
// [question, Thai, answer, Thai, target on the map, words the answer needs, words it must not have]
const riderWays=[
 ['How do I get to the train?','ไปขึ้นรถไฟทางไหน','Turn left and go up the steps.','เลี้ยวซ้ายแล้วขึ้นบันได',[17,52],/\bleft\b/,/\bright\b|\bstraight\b/],
 ['Excuse me, where is the ticket booth?','ขอโทษนะ ห้องขายตั๋วอยู่ที่ไหน','Go straight ahead.','ตรงไปข้างหน้า',[50,24],/\b(straight|ahead)\b/,/\b(left|right|around|back)\b/],
 ['How do I get to the lake?','ไปทะเลสาบทางไหน','Turn right and follow the path.','เลี้ยวขวาแล้วเดินตามทาง',[83,41],/\bright\b/,/\bleft\b|\bstraight\b/],
 ['Which way is the bridge?','สะพานไปทางไหน','Turn around and walk back.','หันหลังแล้วเดินกลับไป',[50,86],/\b(around|back|behind)\b/,/\b(left|right|ahead)\b/]
]
const riderFrom=[50,62]
let rider=null
const riderKinds=['ขายตั๋ว','บอกเวลา','บอกทาง']
const riderKind=id=>id<12?0:id<20?1:2
const riderMisses=()=>stationLog().miss??=[]
const riderTimeText=(h,m)=>h+':'+String(m).padStart(2,'0')
function riderLine(id){
 const kind=riderKind(id)
 if(kind===0){
  const place=Math.floor(id/3),n=id%3+1,many=n>1
  return {kind,place,n,say:`${riderCounts[n-1]} ticket${many?'s':''} to ${trips[place][1]}, please.`,th:`ขอตั๋วไป${trips[place][0]}${riderCountsTh[n-1]}ใบ`,
   right:many?'Here are your tickets.':'Here is your ticket.',rightTh:many?'นี่ตั๋วของคุณ (หลายใบ)':'นี่ตั๋วของคุณ (ใบเดียว)',
   wrong:[many?'Here is your ticket.':'Here are your tickets.','Where are my tickets?'],hint:many?'มีตั๋วมากกว่าหนึ่งใบ ใช้ are และ tickets':'มีตั๋วใบเดียว ใช้ is และ ticket'}
 }
 if(kind===1){
  const [place,h,m,words,th]=riderTrains[id-12],others=riderTrains.filter((_,i)=>i!==id-12)
  return {kind,place,h,m,say:`What time does the train to ${trips[place][1]} leave?`,th:`รถไฟไป${trips[place][0]}ออกกี่โมง`,
   right:`It leaves at ${words}.`,rightTh:'ออกตอน'+th,wrong:mix(others).slice(0,2).map(t=>`It leaves at ${t[3]}.`),hint:'ดูเข็มสั้นก่อนว่ากี่โมง แล้วดูเข็มยาวว่ากี่นาที'}
 }
 const w=riderWays[id-20]
 return {kind,say:w[0],th:w[1],right:w[2],rightTh:w[3],target:w[4],need:w[5],not:w[6],wrong:mix(riderWays.filter(x=>x!==w)).slice(0,2).map(x=>x[2]),hint:'หันหน้าไปทางห้องขายตั๋ว แล้วดูว่าจุดหมายอยู่ด้านไหน'}
}
// A typed or spoken answer passes when its meaning is right: 10:30, ten thirty and half past ten are the same time.
const smallNumbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tensNumbers={twenty:20,thirty:30,forty:40,fifty:50}
function riderTime(text){
 const t=text.toLowerCase().replace(/[’']/g,'').replace(/\b(\d{1,2})[.:](\d{2})\b/g,'$1 $2').replace(/[^a-z0-9]+/g,' ').replace(/\ba quarter\b|\bquarter\b/g,'15').replace(/\bhalf\b/g,'30').replace(/\boh\b/g,'')
  .replace(/\b(twenty|thirty|forty|fifty)(?: (one|two|three|four|five|six|seven|eight|nine))?\b/g,(_,a,b)=>tensNumbers[a]+(b?smallNumbers.indexOf(b):0))
  .replace(/\b[a-z]+\b/g,w=>smallNumbers.includes(w)?smallNumbers.indexOf(w):w).replace(/\bminutes?\b/g,'').replace(/ +/g,' ').trim()
 let m=t.match(/\b(\d{1,2}) (past|after|to|before) (\d{1,2})\b/)
 if(m){const back=m[2]==='to'||m[2]==='before',h=Number(m[3])%12,n=Number(m[1]);return back?((h+11)%12)*60+60-n:h*60+n}
 m=t.match(/\b(\d{1,2})(?: (\d{1,2}))?\b/)
 return m&&Number(m[1])<=12&&Number(m[2]||0)<60?(Number(m[1])%12)*60+Number(m[2]||0):-1
}
function riderRight(line,text){
 const t=norm(text)
 if(t===norm(line.right))return true
 if(line.kind===0)return line.n>1?/\bhere are (your|the)( \w+)? tickets\b/.test(t):/\bhere(s| is) (your|the)( \w+)? ticket\b/.test(t)
 if(line.kind===1)return riderTime(text)===(line.h%12)*60+line.m
 return line.need.test(t)&&!line.not.test(t)
}
const riderOpen=()=>stationReady()
function riderStart(){
 if(!region?.station)return
 if(!riderOpen())return stationTalk()
 const done=3-quotaLeft('station'),kind=done<3?done:Math.floor(Math.random()*3)
 const all=[[0,12],[12,20],[20,24]][kind],last=rider?.id,ids=Array.from({length:all[1]-all[0]},(_,i)=>i+all[0]).filter(i=>i!==last)
 const again=riderMisses().filter(i=>ids.includes(i)),id=(again.length?again:mix(ids))[0]
 const people=Object.keys(guestNames).map(Number).filter(w=>w!==rider?.who)
 const line=riderLine(id)
 rider={id,line,who:mix(people)[0],miss:0,step:line.kind===0?'pick':'say',place:-1,n:1,built:[],locked:false,
  choices:mix([line.right,...line.wrong]),words:mix(line.right.replace(/[.]/g,'').split(' '))}
 run={errors:0,miss:0,answered:false,spoken:''}
 riderShow(true)
}
function riderClock(h,m){
 const hand=(turn,length,width)=>{const a=turn*2*Math.PI;return `<line x1="50" y1="50" x2="${(50+Math.sin(a)*length).toFixed(1)}" y2="${(50-Math.cos(a)*length).toFixed(1)}" stroke="#6b4226" stroke-width="${width}" stroke-linecap="round"/>`}
 return `<svg class="riderClock" viewBox="0 0 100 100" role="img" aria-label="นาฬิกาสถานี"><circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#a9693f" stroke-width="6"/>${Array.from({length:12},(_,i)=>{const a=(i+1)*Math.PI/6;return `<text x="${(50+Math.sin(a)*35).toFixed(1)}" y="${(54-Math.cos(a)*35).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#6b4226">${i+1}</text>`}).join('')}${hand((h%12+m/60)/12,20,5)}${hand(m/60,30,3)}<circle cx="50" cy="50" r="4" fill="#e9785f"/></svg>`
}
const riderMap=line=>`<div class="fieldMini riderMap">${pic('place4','miniArt')}<i style="left:${riderFrom[0]}%;top:${riderFrom[1]}%"></i><b class="riderArrow" style="left:${riderFrom[0]}%;top:${riderFrom[1]-9}%">▲</b><b class="riderFlag" style="left:${line.target[0]}%;top:${line.target[1]}%">★</b></div><small>จุดสีชมพูคือที่ที่ยืนอยู่ หันหน้าตามลูกศร ดาวคือจุดหมาย</small>`
function riderShow(first=false){
 const {line,step}=rider,left=quotaLeft('station'),y=rider.shown===step?panel.scrollTop:0
 rider.shown=step
 const body=step==='pick'?riderTickets():(line.kind===1?riderClock(line.h,line.m):line.kind===2?riderMap(line):`<div class="riderGiven">${pic('place'+line.place)}<b lang="en">${trips[line.place][1]} × ${line.n}</b></div>`)+riderAnswer()
 show(9,riderKinds[line.kind],`<div class="title">${pic(rider.who,'quizArt')}<h3>${guestNames[rider.who]}</h3></div>${bubble(line.say,line.th)}
 ${body}${warning}<button class="soft" onclick="closePanel()">ไว้ทีหลัง</button>`,left?`<span class="chip">${4-left}/3</span>`:'<span class="chip">รอบฝึก</span>')
 speakAs=guestMen.includes(rider.who)?'joe:':''
 panel.scrollTop=y                                       // tapping the words must not throw the window back to the top
 if(first&&s.auto)play()
}
function riderTickets(){
 return `<small>เลือกปลายทางและจำนวนตั๋วตามที่ผู้โดยสารขอ</small>
 <div class="riderPlaces">${riderPlaces.map(d=>`<button class="card" aria-pressed="${rider.place===d}" onclick="riderPick(${d})">${pic('place'+d)}<b lang="en">${trips[d][1]}</b></button>`).join('')}</div>
 <div class="center riderCount"><button class="round" aria-label="ลดจำนวน" onclick="riderMore(-1)" ${rider.n<2?'disabled':''}>−</button><b role="status">${rider.n} ใบ</b><button class="round" aria-label="เพิ่มจำนวน" onclick="riderMore(1)" ${rider.n>2?'disabled':''}>+</button></div>
 <button class="primary" onclick="riderGive()" ${rider.place<0?'disabled':''}>หยิบตั๋ว</button>`
}
function riderPick(d){if(rider?.step==='pick'){rider.place=d;riderShow()}}
function riderMore(n){if(rider?.step==='pick'){rider.n=Math.min(3,Math.max(1,rider.n+n));riderShow()}}
function riderGive(){
 if(rider?.step!=='pick')return
 if(rider.place!==rider.line.place||rider.n!==rider.line.n)return riderWrong(rider.place!==rider.line.place?'ปลายทางยังไม่ตรง ลองฟังชื่อสถานที่อีกครั้ง':'จำนวนตั๋วยังไม่ตรง ลองฟังตัวเลขอีกครั้ง')
 rider.step='say';rider.miss=0;riderShow()
}
function riderAnswer(){
 const level=rank(),choices=`<div class="stack">${rider.choices.map((t,i)=>`<button class="choice" lang="en" onclick="riderReply(rider.choices[${i}],'choice')">${t}</button>`).join('')}</div>`
 if(level===0)return `<small>เลือกคำตอบ</small>${choices}`
 if(level===1)return `<small>แตะคำเรียงเป็นคำตอบ</small><div class="riderLine" lang="en" role="status">${rider.built.map(i=>rider.words[i]).join(' ')||'…'}</div>
 <div class="riderWords">${rider.words.map((w,i)=>`<button class="soft" lang="en" onclick="riderWord(${i})" ${rider.built.includes(i)?'disabled':''}>${w}</button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="riderUndo()" ${rider.built.length?'':'disabled'}>ลบคำล่าสุด</button><button class="primary" onclick="riderReply(rider.built.map(i=>rider.words[i]).join(' '),'order')" ${rider.built.length===rider.words.length?'':'disabled'}>ตอบ</button></div>`
 return `${form('ตอบเป็นภาษาอังกฤษ…','riderReply')}<details class="riderHelp" ${rider.miss>=2?'open':'hidden'}><summary>ดูตัวเลือก</summary>${choices}</details>`
}
function riderWord(i){if(rider?.step==='say'&&!rider.built.includes(i)){rider.built.push(i);riderShow()}}
function riderUndo(){if(rider?.step==='say'){rider.built.pop();riderShow()}}
function riderWrong(text){
 rider.miss++
 const miss=riderMisses()
 if(!miss.includes(rider.id)){miss.push(rider.id);save()}
 if(!rider.slip)bookMiss('r:'+rider.id)
 if(rider.built.length){rider.built=[];riderShow()}
 const help=$('.riderHelp')
 if(help&&rider.miss>=2){help.hidden=false;help.open=true}
 $('#warning').textContent=text
 $('#warning').scrollIntoView({block:'nearest'})
 rider.slip=true
}
function riderReply(text,how){
 if(!rider||rider.step!=='say'||rider.locked||!region?.station)return
 const {line,id}=rider
 if(!riderRight(line,text))return riderWrong(line.hint)
 rider.locked=true
 const spoken=!how&&run?.spoken&&run.spoken===text,level=rank(),paid=quotaTake('station')
 if(!rider.slip){const log=stationLog();log.miss=riderMisses().filter(i=>i!==id)}
 let gain=0
 if(paid){s.coins+=riderPay;gain=grantXp('station',riderXp,realQuota.station)}
 s.skills[spoken?2:how?0:3]++
 learnAnswer(how||(spoken?'voice':'typed'),!rider.slip,level)
 save();stationRefresh();ring()
 const left=quotaLeft('station')
 show(33,'ช่วยผู้โดยสารแล้ว!',`<div class="title">${pic(rider.who,'quizArt')}<h3>${guestNames[rider.who]}</h3></div>${bubble(line.right,line.rightTh)}
 <p class="title">${paid?left?'เหลือผู้โดยสารที่ได้รางวัลอีก '+left+' คนวันนี้':'ช่วยครบ 3 คนแล้ววันนี้ ฝึกต่อได้โดยไม่ได้เหรียญ':'รอบฝึก ไม่ได้เหรียญ'}</p>
 <button class="primary" onclick="riderStart()">${left?'ผู้โดยสารคนต่อไป':'ฝึกต่อ'}</button><button class="soft" onclick="closePanel()">เดินสำรวจต่อ</button>`,paid?currency('+'+riderPay)+xpChip(gain):'')
 if(s.auto)play()
}
// The passenger waiting beside the ticket booth.
const riderAt=[[57,40],[49.5,38]]                         // [feet, the player's stop]
const riderWaiting=()=>riderOpen()?`<button class="riderGuest" aria-label="ช่วยผู้โดยสาร" style="left:${riderAt[0][0]}%;top:${riderAt[0][1]}%" onclick="seekRider()">${pic(Number(Object.keys(guestNames)[0]))}${quotaLeft('station')?'<span class="badge">!</span>':''}</button>`:''
function seekRider(){
 if(!region?.station)return
 if(panel.open)closePanel()
 walkField(riderAt[1],riderStart)
}
