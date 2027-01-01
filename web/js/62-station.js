// Lake Station (V0.24 PR B), the fifth outside area. Its index is 9: 0-3 are the first areas, 4-7 the shops, 8 the grove.
// It keeps its own table and its own save (s.station), so the numbers in s.book, s.fieldBook and s.stamps stay as they were.
const stationIndex=9
// [word, Thai, sentence, Thai]. The first three are the main words, the last two the hidden ones. Picture: art['station'+i].
const stationWords=[
 ['Train','รถไฟ','The train leaves at nine.','รถไฟออกตอนเก้าโมง'],
 ['Ticket booth','ห้องขายตั๋ว','You can buy a ticket at the ticket booth.','ซื้อตั๋วได้ที่ห้องขายตั๋ว'],
 ['Rowing boat','เรือพาย','We crossed the lake in a rowing boat.','เราข้ามทะเลสาบด้วยเรือพาย'],
 ['Station clock','นาฬิกาสถานี','The station clock is five minutes fast.','นาฬิกาสถานีเดินเร็วไปห้านาที'],
 ['Bench','ม้านั่ง',"Let's wait on the bench.",'ไปนั่งรอที่ม้านั่งกันเถอะ']
]
const stationHello=['Welcome to Lake Station! Take a look around.','ยินดีต้อนรับสู่สถานีทะเลสาบ เดินดูรอบ ๆ ได้เลย']
// [question, Thai, right word]: by day and by night, one stamp each.
const stationTasks=[
 ['I need two tickets to Pine Hill. Where should I go?','ฉันต้องการตั๋วไปเขาต้นสนสองใบ ควรไปที่ไหนดี',1],
 ['The last train has left. How can we cross the lake?','รถไฟเที่ยวสุดท้ายออกไปแล้ว เราจะข้ามทะเลสาบได้ยังไง',2]
]
const stationThanks=['Thank you for your help. Have a nice trip!','ขอบคุณที่ช่วยนะ เดินทางให้สนุก']
districts[stationIndex]={
 start:[50,79],host:[43,64],
 stops:[[11,36,18,50],[50,20,49,33],[90,42,83,41],[32.7,23,27,29],[78,66,77,79]],
 roads:[
 '12.5,75.5 12,69 15,62.5 21,59 28,57.5 34,59 42,60.5 50,60.5 58,60.5 66,59 73,60.5 82,63.5 88,67.5 91,73 90.5,79 87,84 80,87.5 70,89 60,88.5 50,87 40,88 30,87.5 20,84.5 12.5,75.5',
 '42,60.5 44,69 50,73 56,69 58,60.5','50,87 50,80 50,73 50,60.5 49,52 49,44 49,36 49,33',
 '42,60.5 43,54 42.6,49 41,46 38,43.5 32,40 27.5,36 25.5,32 27,29 28.5,26',
 '66,59 64.4,54 63.3,49 65,44.5 69,42.5 74,41.5 79,41 83,41',
 '15,62.5 15,59 16.5,54.5 18,50 20.5,44.5','80,87.5 79,82 77,79',
 '12.5,75.5 7,70 3.5,62 1.5,52 1.5,41 4,33 9,26 16,20 23,16.5'
 ]}
districts[stationIndex].graph=roadGraph(districts[stationIndex].roads)
const stationHost=[50,60.5]                              // where the player stands to talk to Olive
const stationLog=()=>s.station??={words:[],stamps:[]}
const stationKnows=j=>!!s.station?.words.includes(j)
const stationReady=()=>[0,1,2].every(stationKnows)
const stampCount=()=>s.stamps.length+(s.station?.stamps.length||0),stampTotal=10

const stationName=j=>stationKnows(j)?stationWords[j][0]:j>=3?'จุดลับ '+(j-2):'สำรวจ '+(j+1)
const stationPins=()=>region.land.stops.map(([x,y],j)=>{
 const has=stationKnows(j)
 return `<button aria-label="${j>=3?'จุดลับ '+(j-2):'สำรวจ '+(j+1)}" class="beacon ${has?'found':j>=3?'mystery':''}" style="left:${x}%;top:${y}%" onclick="fieldStop(${j})"><span>${j>=3&&!has?'?':''}</span></button>`
}).join('')
function stationRefresh(){
 const ready=stationReady(),stamped=stationLog().stamps.includes(Number(s.night)),badge=$('.fieldHost .badge')
 $('.fieldPins').innerHTML=stationPins()+riderWaiting()
 $('.fieldTime').innerHTML=iconTime()
 $('.fieldTime').setAttribute('aria-label',s.night?'เปลี่ยนเป็นกลางวัน':'เปลี่ยนเป็นกลางคืน')
 badge.textContent=stamped?'✓':ready?'!':'•••'
 badge.classList.toggle('ready',!ready||stamped)
 $('.fieldDock').innerHTML=`${ready?`<button onclick="seekRider()" class="fieldGuide" aria-label="ช่วยผู้โดยสาร">${pic(4)}<span>ผู้โดยสาร <b>${3-quotaLeft('station')}/3</b></span></button>`:`<button onclick="stationNext(0,3)" class="fieldGuide">${pic(31)}<span>คำศัพท์ <b>${[0,1,2].filter(stationKnows).length}/3</b></span></button>`}
 <button class="clues" onclick="stationNext(3,5)"><i>?</i> ${[3,4].filter(stationKnows).length}/2</button>
 <button class="fieldTalk ${ready&&!stamped?'active':''}" onclick="seekHost()">${pic('station1','stationPic')}<span>${stamped?'ทบทวน':ready?'รับภารกิจ':'ภารกิจ'}</span></button>`
}
function stationNext(from,to){
 for(let j=from;j<to;j++)if(!stationKnows(j))return fieldStop(j)
 fieldOverview()
}
function stationOverview(){
 const {land,p}=region
 show(8,'สถานีทะเลสาบ',`<div class="fieldMini">${pic('place4','miniArt')}${stationPins()}
 <button class="miniHost" aria-label="คุยกับ Olive" style="left:${land.host[0]}%;top:${land.host[1]}%" onclick="seekHost()">${pic('olive')}</button><i style="left:${p[0]}%;top:${p[1]}%"></i></div>
 <div class="pad"><div class="spread"><b>Lake Station</b>${currency()}</div>
 <small>แตะแผนที่เพื่อเดิน แตะคำที่เก็บแล้วเพื่อทบทวน</small>
 <div class="fieldList">${stationWords.map((_,j)=>`<button class="card" onclick="fieldStop(${j})">${stationName(j)}</button>`).join('')}<button class="card equipped" onclick="seekHost()">Olive</button>${riderOpen()?'<button class="card equipped" onclick="seekRider()">ผู้โดยสาร</button>':''}</div>
 <button class="soft" onclick="passport()">เปลี่ยนจุดหมาย</button></div>`,'',true)
 panel.classList.add('excursion')
 $('.fieldMini').onclick=e=>{
  if(e.target.closest('button'))return
  const b=e.currentTarget.getBoundingClientRect()
  closePanel();fieldTap([(e.clientX-b.x)*100/b.width,(e.clientY-b.y)*100/b.height])
 }
}
function stationWord(j){
 const [en,th,line,thai]=stationWords[j],fresh=!stationKnows(j),coins=j<3?10:5
 let gain=0
 if(fresh){stationLog().words.push(j);s.coins+=coins;gain=grantXp('station:'+j,xpRules.word);save();stationRefresh();ring()}
 show(31,fresh?(j<3?'พบคำศัพท์ใหม่':'พบคำศัพท์ลับ'):'ทบทวนคำศัพท์',`<div class="title">${pic('station'+j,'wordart stationPic')}<h2 lang="en">${en}</h2>
 <div class="center"><button class="link" onclick="play(stationWords[${j}][0])">${ico('play')} ฟังคำศัพท์</button>
 <button class="link" onclick="this.textContent=stationWords[${j}][1]">ดูความหมาย</button></div></div>
 ${bubble(line,thai)}<button class="primary" onclick="closePanel()">เดินสำรวจต่อ</button>`,fresh?currency('+'+coins)+xpChip(gain):currency())
 if(s.auto)play()
}
function stationTalk(){
 if(stationReady())return stationTask()
 const n=[0,1,2].filter(j=>!stationKnows(j)).length
 show(9,'Olive · นายสถานี',`<div class="title">${pic('olive','quizArt')}<h3>เหลืออีก ${n} คำ</h3></div>${bubble(...stationHello)}
 <p>เก็บคำศัพท์จากดาวสีทองให้ครบ 3 คำ แล้วกลับมาช่วย Olive นะ</p>
 <button class="primary" onclick="closePanel();stationNext(0,3)">พาไปหาดาวดวงถัดไป</button><button class="soft" onclick="closePanel()">เดินสำรวจเอง</button>`)
 if(s.auto)play()
}
let stationSlip=false
function stationTask(){
 stationSlip=false
 const [q,th]=stationTasks[Number(s.night)]
 show(9,'ภารกิจ'+(s.night?'ยามค่ำ':'กลางวัน'),`<div class="title">${pic('olive','quizArt')}<h3>Olive</h3></div>${bubble(q,th)}
 <div class="trailchoice">${mix([0,1,2]).map(j=>`<button class="card" aria-label="${stationWords[j][0]}" onclick="stationAnswer(${j})">${pic('station'+j,'stationPic')}${rank()<2?'<b>'+stationWords[j][0]+'</b>':''}</button>`).join('')}</div>${warning}`)
 if(s.auto)play()
}
function stationAnswer(j){
 if(region?.d!==stationIndex||!stationReady())return
 const n=Number(s.night),log=stationLog()
 if(j!==stationTasks[n][2]){stationSlip=true;bookMiss('t:'+n);$('#warning').textContent='ยังไม่ใช่ ลองฟังช้า ๆ หรือเปิดคำแปลดูนะ';return}
 const fresh=!log.stamps.includes(n)
 let gain=0
 if(fresh){log.stamps.push(n);s.stars++;s.coins+=35;gain=grantXp('stationStamp:'+n,xpRules.stamp)}
 s.skills[0]++;practised(0,!stationSlip);save();stationRefresh();ring()
 show(33,fresh?'ได้รับตราประทับ!':'ตอบถูกอีกครั้ง!',`<div class="petStage">${pic(n?65:27)}<h2>สถานีทะเลสาบ · ${n?'กลางคืน':'กลางวัน'}</h2></div>${bubble(...stationThanks)}
 ${fresh?`<div class="center">${currency('+1',13)}${currency('+35')}${xpChip(gain)}</div>`:''}<p class="title">${stampCount()===stampTotal?'สะสมครบทั้ง '+stampTotal+' ตราแล้ว!':'สะสมแล้ว '+stampCount()+' / '+stampTotal+' ตรา'}</p>
 <button class="primary" onclick="seekRider()">ช่วยงานผู้โดยสาร</button><button class="soft" onclick="passport()">เปิดสมุดเดินทาง</button>`)
 if(s.auto)play()
}
