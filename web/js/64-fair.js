// The festival squares (V0.24 PR B2): the picture of the season now on is a place to walk in. Its index is 10, and only the
// festival of today's season can be entered. The activity, its stamp and its reward are still those of 75-seasons.js.
const fairIndex=10
// By season: [word, Thai, sentence, Thai, star on the picture, where the player stops]. Picture: art['fair'+season+j].
const fairWords=[
 [['Flower stall','แผงขายดอกไม้','The flower stall opens at eight.','แผงขายดอกไม้เปิดตอนแปดโมง',[17,48],[31,72]],
  ['Bunting','ธงราว','We hung bunting across the square.','เราแขวนธงราวข้ามลาน',[54,29],[41,51]],
  ['Blossom','ดอกไม้บนต้นไม้','The trees are covered in pink blossom.','ต้นไม้เต็มไปด้วยดอกไม้สีชมพู',[91,45],[75.5,66]]],
 [['Lemonade stand','ซุ้มน้ำมะนาว','There is a long line at the lemonade stand.','ที่ซุ้มน้ำมะนาวมีคนต่อแถวยาว',[17,48],[31,72]],
  ['Parasol','ร่มกันแดด',"Let's sit under the parasol.",'ไปนั่งใต้ร่มกันแดดกันเถอะ',[56,33],[41,51]],
  ['Sunflower','ดอกทานตะวัน','The sunflower turns toward the sun.','ดอกทานตะวันหันไปทางดวงอาทิตย์',[88,56],[75.5,66]]],
 [['Garland','พวงใบไม้ประดับ','A garland of leaves hangs over the door.','พวงใบไม้ประดับแขวนอยู่เหนือประตู',[36,24],[41,51]],
  ['Hay bale','ก้อนฟาง','You can sit on a hay bale.','นั่งบนก้อนฟางได้นะ',[89,62],[75.5,66]],
  ['Maple leaf','ใบเมเปิล','A red maple leaf fell on my hat.','ใบเมเปิลสีแดงร่วงลงบนหมวกฉัน',[41,80],[36,83]]],
 [['Sky lantern','โคมลอย','We made a wish and let the sky lantern go.','เราอธิษฐานแล้วปล่อยโคมลอย',[66.5,20],[71,57]],
  ['String lights','ไฟประดับเส้น','The string lights come on at dusk.','ไฟประดับเส้นเปิดตอนพลบค่ำ',[36,24],[41,51]],
  ['Water mill','กังหันน้ำ','The water mill stops when the river freezes.','กังหันน้ำหยุดหมุนเมื่อแม่น้ำเป็นน้ำแข็ง',[88,24],[75.5,66]]]
]
// Who runs the festival (places[i]), by season: Lily, Mia, Ben, Mr. Leo. The guests are two of the others.
const fairHosts=[2,0,1,3]
const fairHello=[
 ['Welcome to the flower festival! Can you help me?','ยินดีต้อนรับสู่งานดอกไม้บาน ช่วยฉันหน่อยได้ไหม'],
 ['Welcome to the river market! Are you thirsty?','ยินดีต้อนรับสู่ตลาดน้ำริมธาร หิวน้ำไหม'],
 ['Welcome to the harvest fair! Look at these pumpkins.','ยินดีต้อนรับสู่งานเก็บเกี่ยว ดูฟักทองพวกนี้สิ'],
 ['Welcome to the lantern night! Keep warm.','ยินดีต้อนรับสู่คืนโคมไฟ ทำตัวให้อุ่นนะ']
]
// [place index, question, Thai, right reply, its Thai, wrong replies, answer, Thai]. Numbers in s.seasons.talks: season*2+guest.
const fairTalks=[
 [[0,'Which flowers do you like best?','คุณชอบดอกไม้ชนิดไหนที่สุด','I like the pink ones.','ฉันชอบสีชมพู',['I like to swim.','At ten o\'clock.'],'Me too! They smell so sweet.','ฉันก็เหมือนกัน กลิ่นหอมมากเลย'],
  [3,'When does the parade start?','ขบวนพาเหรดเริ่มเมื่อไหร่','It starts at noon.','เริ่มตอนเที่ยง',['It is by the door.','Yes, I do.'],'Great, we still have time for a walk.','เยี่ยม เรายังมีเวลาเดินเล่น']],
 [[1,'It is so hot today! What would you like to drink?','วันนี้ร้อนจัง อยากดื่มอะไรดี','Cold lemonade, please.','ขอน้ำมะนาวเย็น ๆ หน่อย',['On the table.','I drank it yesterday.'],'Good idea. I will get two glasses.','ความคิดดี ฉันจะไปเอามาสองแก้ว'],
  [2,'Is this seat free?','ที่นั่งตรงนี้ว่างไหม','Yes, please sit down.','ว่าง เชิญนั่งเลย',['It costs two coins.','No, it is not cold.'],'Thank you. The shade feels lovely.','ขอบคุณ ในร่มสบายจังเลย']],
 [[0,'How much is this pumpkin?','ฟักทองลูกนี้ราคาเท่าไหร่','It is five coins.','ห้าเหรียญ',['It is very round.','There are five people.'],'I will take it. I want to bake a pie.','ฉันเอาลูกนี้ ฉันอยากอบพาย'],
  [2,'What are you going to make with the apples?','คุณจะเอาแอปเปิลไปทำอะไร','I am going to make jam.','ฉันจะทำแยม',['I bought them here.','They are red.'],'Yum! Please save some for me.','น่าอร่อย เก็บไว้ให้ฉันบ้างนะ']],
 [[0,'Are you cold? Would you like some hot tea?','หนาวไหม อยากดื่มชาร้อนไหม','Yes, please. That sounds nice.','อยาก ฟังดูดีเลย',['Yes, I can see it.','It is under the snow.'],'Here you are. Be careful, it is hot.','นี่จ้ะ ระวังร้อนนะ'],
  [1,'What did you wish for?','คุณอธิษฐานว่าอะไร','I wished for a happy new year.','ฉันขอให้ปีใหม่มีความสุข',['I am wishing now.','It was a big lantern.'],'I hope your wish comes true.','ขอให้คำอธิษฐานเป็นจริงนะ']]
]
const fairGuestAt=[[[69,53],[74,60]],[[67,90],[59,87]]]     // [feet, the player's stop]
const fairRoads=['41,51 39.3,56 35.5,62 31,68 30.5,74 32,79 37,84 46,87 52,87.5 59,87 67,83.5 73,77 75.5,71 75.5,65 74,60 70.5,56.5','30.5,74 28.5,79 32,79']
const fairGraph=roadGraph(fairRoads)
const fairLand=i=>({start:[46,87],host:[22,86],stops:fairWords[i].map(w=>[...w[4],...w[5]]),roads:fairRoads,graph:fairGraph})
const fairWordId=j=>region.season*3+j
const fairKnows=j=>!!s.seasons?.words?.includes(fairWordId(j))
const fairLists=()=>{const b=fairBook();b.words??=[];b.talks??=[];return b}
const fairPicture=i=>art['full'+i]?'full'+i:'season'+i

function fairPins(){
 return region.land.stops.map(([x,y],j)=>`<button aria-label="สำรวจ ${j+1}" class="beacon ${fairKnows(j)?'found':''}" style="left:${x}%;top:${y}%" onclick="fieldStop(${j})"><span></span></button>`).join('')
}
const fairGuestMarkup=i=>fairTalks[i].map(([who],g)=>{
 const [x,y]=fairGuestAt[g][0]
 return `<button class="fieldHost fairGuest" aria-label="คุยกับ ${localName(who)}" style="left:${x}%;top:${y}%;z-index:${Math.round(y)}" onclick="seekGuest(${g})">${pic(localArt(who))}<span class="badge">!</span><strong>${localName(who)}</strong></button>`
}).join('')
function fairRefresh(){
 const i=region.season,stamped=fairBook().stamps.includes(i),badge=$('.fieldHost .badge'),n=[0,1,2].filter(fairKnows).length
 $('.fieldPins').innerHTML=fairPins()
 $('.fieldTime').innerHTML=iconTime()
 $('.fieldTime').setAttribute('aria-label',s.night?'เปลี่ยนเป็นกลางวัน':'เปลี่ยนเป็นกลางคืน')
 badge.textContent=stamped?'✓':'!'
 badge.classList.toggle('ready',stamped)
 document.querySelectorAll('.fairGuest .badge').forEach((e,g)=>e.hidden=!!s.seasons?.talks?.includes(i*2+g))
 $('.fieldDock').innerHTML=`<button onclick="fairNext()" class="fieldGuide">${pic(31)}<span>คำศัพท์ <b>${n}/3</b></span></button>
 <button class="fieldTalk ${stamped?'':'active'}" onclick="seekHost()">${pic('dec'+(6+i))}<span>${stamped?'เล่นอีกครั้ง':'เริ่มกิจกรรม'}</span></button>`
}
function fairNext(){
 const j=[0,1,2].find(j=>!fairKnows(j))
 if(j===undefined)return fieldOverview()
 fieldStop(j)
}
function fairOverview(){
 const {land,p,season}=region,host=fairHosts[season]
 show('dec'+(6+season),seasonContent[season].fair,`<div class="fieldMini">${pic(fairPicture(season),'miniArt')}${fairPins()}
 <button class="miniHost" aria-label="คุยกับ ${localName(host)}" style="left:${land.host[0]}%;top:${land.host[1]}%" onclick="seekHost()">${pic(localArt(host))}</button>
 ${fairTalks[season].map(([who],g)=>`<button class="miniHost" aria-label="คุยกับ ${localName(who)}" style="left:${fairGuestAt[g][0][0]}%;top:${fairGuestAt[g][0][1]}%" onclick="seekGuest(${g})">${pic(localArt(who))}</button>`).join('')}<i style="left:${p[0]}%;top:${p[1]}%"></i></div>
 <div class="pad"><small>แตะแผนที่เพื่อเดิน แตะคำที่เก็บแล้วเพื่อทบทวน</small>
 <div class="fieldList">${fairWords[season].map((w,j)=>`<button class="card" onclick="fieldStop(${j})">${fairKnows(j)?w[0]:'สำรวจ '+(j+1)}</button>`).join('')}
 <button class="card equipped" onclick="seekHost()">${localName(host)}</button>${fairTalks[season].map(([who],g)=>`<button class="card equipped" onclick="seekGuest(${g})">${localName(who)}</button>`).join('')}</div>
 <button class="soft" onclick="seasonCalendar()">ปฏิทินฤดูกาล</button></div>`,'',true)
 panel.classList.add('excursion')
 $('.fieldMini').onclick=e=>{
  if(e.target.closest('button'))return
  const b=e.currentTarget.getBoundingClientRect()
  closePanel();fieldTap([(e.clientX-b.x)*100/b.width,(e.clientY-b.y)*100/b.height])
 }
}
function fairWord(j){
 const i=region.season,id=fairWordId(j),[en,th,line,thai]=fairWords[i][j],fresh=!fairKnows(j)
 let gain=0
 if(fresh){fairLists().words.push(id);s.coins+=10;gain=grantXp('fairWord:'+id,xpRules.word);save();fairRefresh();ring()}
 show(31,fresh?'พบคำศัพท์เทศกาล':'ทบทวนคำศัพท์',`<div class="title">${pic('fair'+i+j,'wordart stationPic')}<h2 lang="en">${en}</h2>
 <div class="center"><button class="link" onclick="play(fairWords[${i}][${j}][0])">${ico('play')} ฟังคำศัพท์</button>
 <button class="link" onclick="this.textContent=fairWords[${i}][${j}][1]">ดูความหมาย</button></div></div>
 ${bubble(line,thai)}<button class="primary" onclick="closePanel()">เดินเที่ยวต่อ</button>`,fresh?currency('+10')+xpChip(gain):currency())
 if(s.auto)play()
}
function fairHost(){
 const i=region.season,host=fairHosts[i]
 show('dec'+(6+i),seasonContent[i].fair,`<div class="title">${pic(localArt(host),'quizArt')}<h3>${localName(host)}</h3></div>${bubble(...fairHello[i])}
 <button class="primary" onclick="seasonWelcome(${i},${i!==seasonIndex()})">ดูกิจกรรม · ${seasonContent[i].game}</button>
 <button class="soft" onclick="closePanel()">เดินเที่ยวต่อ</button>`)
 if(s.auto)play()
}
function seekGuest(g){
 if(!region?.fair)return
 if(panel.open)closePanel()
 walkField(fairGuestAt[g][1],()=>fairTalk(g))
}
let fairSlip=false
function fairTalk(g){
 if(!region?.fair)return
 fairSlip=false
 const [who,q,th,right,,wrong]=fairTalks[region.season][g]
 show(9,'คุยกับ '+localName(who),`<div class="title">${pic(localArt(who),'quizArt')}<h3>${localName(who)}</h3></div>${bubble(q,th)}
 <small>เลือกคำตอบที่เข้ากับคำถาม</small>
 <div class="stack">${mix([right,...wrong]).map(t=>`<button class="choice" lang="en" onclick="fairReply(${g},this.textContent)">${t}</button>`).join('')}</div>${warning}`)
 if(s.auto)play()
}
function fairReply(g,text){
 if(!region?.fair)return
 const i=region.season,[who,,,right,rightTh,,answer,answerTh]=fairTalks[i][g],id=i*2+g
 if(text!==right){fairSlip=true;bookMiss('g:'+id);$('#warning').textContent='ยังไม่เข้ากับคำถาม ลองฟังอีกครั้งหรือเปิดคำแปลดูนะ';return}
 const fresh=!fairLists().talks.includes(id)
 let gain=0
 if(fresh){fairLists().talks.push(id);s.coins+=8;gain=grantXp('fairTalk:'+id,xpRules.word)}
 s.skills[0]++;practised(0,!fairSlip);save();fairRefresh();ring()
 show(33,'ตอบได้ดีเลย!',`<div class="title">${pic(localArt(who),'quizArt')}<h3>${localName(who)}</h3></div>
 <p class="title"><b lang="en">${right}</b><br><small>${rightTh}</small></p>${bubble(answer,answerTh)}
 <button class="primary" onclick="closePanel()">เดินเที่ยวต่อ</button>`,fresh?currency('+8')+xpChip(gain):currency())
 if(s.auto)play()
}
