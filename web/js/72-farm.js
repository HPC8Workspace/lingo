// The farm (V0.20 PR B). Data first, logic below. A plant grows one step each night, only when it was watered that day.
// Nothing here may read gates or priceTable (77-levels.js) at the top level: this file is loaded earlier.

// One row per crop: seed price, player level, nights to grow, what Ben pays. The index is saved, so only add at the end.
// en/plural/th are the button texts, say = the word that already has a sound, icon = art key of the picked crop
// (null: no picture yet, the emoji stands in until the owner's art arrives, see docs/v0.20-plan.md section 10).
const cropTable=[
 {en:'Carrot',plural:'carrots',th:'แครอต',say:'Carrot',icon:24,emoji:'🥕',seed:10,lv:4,days:2,sell:22,line:'These carrots are crunchy and sweet.',thai:'แครอตพวกนี้กรอบและหวาน'},
 {en:'Daisy',plural:'daisies',th:'เดซี่',say:'Daisy',icon:27,emoji:'🌼',seed:12,lv:4,days:2,sell:26,line:'Daisies grow well in the sun.',thai:'ดอกเดซี่โตได้ดีกลางแดด'},
 {en:'Tulip',plural:'tulips',th:'ทิวลิป',say:'Tulip',icon:26,emoji:'🌷',seed:18,lv:5,days:3,sell:40,line:'This pink tulip opened today.',thai:'ทิวลิปสีชมพูดอกนี้บานวันนี้'},
 {en:'Corn',plural:'corn',th:'ข้าวโพด',say:'Corn',icon:null,emoji:'🌽',seed:25,lv:7,days:3,sell:55,line:'The corn is tall and yellow.',thai:'ข้าวโพดต้นสูงและเป็นสีเหลือง'},
 {en:'Rose',plural:'roses',th:'กุหลาบ',say:'Rose',icon:28,emoji:'🌹',seed:30,lv:9,days:4,sell:70,line:'Roses need lots of water.',thai:'กุหลาบต้องการน้ำมาก'},
 {en:'Pumpkin',plural:'pumpkins',th:'ฟักทอง',say:'pumpkin',icon:null,emoji:'🎃',seed:45,lv:12,days:5,sell:115,line:'What a big, round pumpkin!',thai:'ฟักทองลูกใหญ่กลมจังเลย'}
]
const plotMax=8,cropKeep=999,farmTrip=1
const farmFresh=()=>({plots:Array.from({length:plotMax},()=>({c:-1,g:0,w:0})),seeds:cropTable.map(()=>0),box:cropTable.map(()=>0),book:[],gift:false,sold:0,grown:0})
// A save from before the farm gets an empty one the first time the farm is used.
function farm(){return s.farm??=farmFresh()}
const plotCount=()=>hasLevel(gates.plot8)?8:hasLevel(gates.plot6)?6:4
const cropReady=p=>p.c>=0&&p.g>=cropTable[p.c].days
const cropDry=p=>p.c>=0&&!cropReady(p)&&p.w!==dailyState().day
const farmPlots=()=>s.farm?s.farm.plots.slice(0,plotCount()):[]
// Plots waiting for the player today: dry ones and ripe ones. Empty plots do not nag.
const farmWaiting=()=>farmPlots().filter(p=>cropDry(p)||cropReady(p)).length
const farmDry=()=>farmPlots().filter(cropDry).length
const keepMax=n=>Math.min(cropKeep,n)

// Called by sleepNight() with the day that is ending. Says what changed, for the morning card.
let farmNews=null
function farmNight(day){
 farmNews=null
 if(!s.farm)return
 let grew=0
 const ripe=[]
 s.farm.plots.forEach(p=>{
  if(p.c<0||cropReady(p)||p.w!==day)return
  p.g++;grew++
  if(cropReady(p)&&!ripe.includes(p.c))ripe.push(p.c)
 })
 farmNews={grew,ripe}
}
function farmMorning(){
 if(!s.farm)return ''
 const rows=[]
 if(farmNews?.grew)rows.push(['Your plants grew overnight!','ต้นไม้ของคุณโตขึ้นเมื่อคืน'])
 farmNews?.ripe.forEach(c=>rows.push(['Your '+cropTable[c].plural+(cropTable[c].plural==='corn'?' is':' are')+' ready to harvest!',cropTable[c].th+'พร้อมเก็บเกี่ยวแล้ว']))
 if(farmDry())rows.push(["Don't forget to water your plants.",'อย่าลืมรดน้ำต้นไม้นะ'])
 return rows.length?'<div class="card stack farmNews">'+rows.map(([en,th])=>'<span><b lang="en">'+en+'</b>'+(voice[en]?' <button class="link" aria-label="ฟังประโยคนี้" onclick="play(this.previousElementSibling.textContent)">'+ico('play')+'</button>':'')+'<small>'+th+'</small></span>').join('')+
  '<button class="soft" onclick="closePanel();journey('+farmTrip+')">ไปที่ไร่</button></div>':''
}

// Real art is picked up by its key as soon as it is in the art table; until then CSS soil, an emoji sprout and the crop icons.
function cropPic(c,cls=''){
 const item=cropTable[c],own=art['crop'+c+'item']?'crop'+c+'item':item.icon
 return own===null?'<span class="cropEmoji '+cls+'" aria-hidden="true">'+item.emoji+'</span>':pic(own,cls)
}
// A packet with the crop on it. Until the packet art is there, the crop alone.
const seedPic=(c,cls='')=>art.seedPacket?'<span class="seedPack '+cls+'">'+pic('seedPacket')+cropPic(c)+'</span>':cropPic(c,cls)
const canPic=()=>art.wateringCan?pic('wateringCan','inline')+' ':''
function plotPic(p){
 const wet=p.c>=0&&p.w===dailyState().day&&!cropReady(p),soil=art[wet?'soilWet':'soilDry']
 let plant=''
 if(p.c>=0){
  const step=cropReady(p)?'ready':p.g>0?'grow':'sprout',own=step==='sprout'?'cropSprout':'crop'+p.c+step
  plant=art[own]?pic(own,'plant'):step==='ready'?cropPic(p.c,'plant'):'<span class="cropEmoji plant '+step+'" aria-hidden="true">'+(step==='sprout'?'🌱':'🌿')+'</span>'
 }
 return '<div class="soil'+(wet?' wet':'')+(soil?' drawn':'')+'"'+(soil?' style="background-image:url('+soil+')"':'')+'>'+plant+'</div>'
}

function farmBoard(keep=false){
 const f=farm(),n=plotCount(),y=keep?panel.scrollTop:0,dry=farmDry(),day=dailyState().day
 show(24,'แปลงผัก',`<div class="spread"><b>วันที่ ${day} · ${n} แปลง</b><span class="chip">เมล็ด ${f.seeds.reduce((a,b)=>a+b,0)} ซอง</span></div>
 ${hasLevel(gates.plot6)?`<button class="primary" onclick="farmWaterAll()" ${dry?'':'disabled'}>${canPic()}Water all · รดทั้งหมด${dry?' ('+dry+')':''}</button>`:''}
 <div class="plots">${f.plots.slice(0,n).map(plotCard).join('')}</div>
 ${n<plotMax?`<small>แปลงเพิ่มเป็น ${n===4?6:8} แปลงที่ Lv ${n===4?gates.plot6:gates.plot8}</small>`:''}
 <small>รดน้ำแล้วไปนอน พืชจะโตขึ้นหนึ่งขั้น คืนที่ไม่ได้รดพืชจะไม่โต แต่ไม่ตาย</small>
 <div class="duos"><button class="soft" onclick="farmBox()">กล่องเก็บของ · ${f.box.reduce((a,b)=>a+b,0)}</button><button class="soft" onclick="farmBook()">สมุดผัก · ${f.book.length}/${cropTable.length}</button></div>
 <button class="soft" onclick="closePanel()">กลับไปที่ไร่</button>`)
 panel.classList.add('excursion')
 if(keep)panel.scrollTop=y
}
function plotCard(p,i){
 const crop=cropTable[p.c],button=(cls,act,text,off='')=>`<button class="${cls}" onclick="${act}" ${off}>${text}</button>`
 return `<div class="card plot" data-plot="${i}">${plotPic(p)}
 ${crop?`<button class="link" onclick="play(cropTable[${p.c}].say)" aria-label="ฟังคำว่า ${crop.en}">${ico('play')} <span lang="en">${crop.en}</span> · ${crop.th}</button><small>${cropReady(p)?'พร้อมเก็บแล้ว':'โตแล้ว '+p.g+'/'+crop.days+' คืน'}</small>`:`<b>แปลง ${i+1}</b><small>ว่าง</small>`}
 ${!crop?button('soft','farmSeeds('+i+')','Plant · ปลูก'):cropReady(p)?button('primary','farmHarvest('+i+')','Harvest · เก็บเกี่ยว'):cropDry(p)?button('primary water','farmWater('+i+')',canPic()+'Water · รดน้ำ'):button('soft','','Watered · รดแล้ว','disabled')}</div>`
}
function farmSeeds(i){
 const f=farm(),have=cropTable.map((_,c)=>c).filter(c=>f.seeds[c]>0)
 show(31,'Plant · ปลูก',`<h3>แปลง ${i+1} · เลือกเมล็ด</h3>
 ${have.length?bubble('Plant a seed in the soil.','ปลูกเมล็ดพันธุ์ลงในดิน')+`<div class="stack">${have.map(c=>`<button class="card row" onclick="farmPlant(${i},${c})">${seedPic(c,'friend')}<div><h3><span lang="en">${cropTable[c].en}</span> · ${cropTable[c].th}</h3><small>รดน้ำ ${cropTable[c].days} คืนจึงเก็บได้</small></div><span class="chip">${f.seeds[c]} ซอง</span></button>`).join('')}</div>`
  :`<p>${farmNoSeeds()}</p>`}
 <button class="soft" onclick="farmBoard()">กลับแปลงผัก</button>`)
}
const farmNoSeeds=()=>'เมล็ดหมดแล้ว ซื้อได้ที่แผงของ Ben ในตลาด และ Ben แนบมากับจดหมายตอนเช้าด้วย</p><button class="primary" onclick="closePanel();journey(5)">ไปที่แผงของ Ben</button><p>'
function farmPlant(i,c){
 const f=farm(),p=f.plots[i]
 if(i>=plotCount()||!p||p.c>=0||!(f.seeds[c]>0))return farmBoard()
 f.seeds[c]--
 Object.assign(p,{c,g:0,w:0})
 save();farmChanged()
 farmBoard()
}
function farmWater(i){
 const p=farm().plots[i]
 if(i<plotCount()&&p&&cropDry(p)){p.w=dailyState().day;save();farmChanged()}
 farmBoard(true)
}
function farmWaterAll(){
 if(!hasLevel(gates.plot6))return
 farmPlots().forEach(p=>{if(cropDry(p))p.w=dailyState().day})
 save();farmChanged()
 farmBoard(true)
}
function farmHarvest(i){
 const f=farm(),p=f.plots[i],c=p?.c
 if(!p||!cropReady(p))return farmBoard(true)
 Object.assign(p,{c:-1,g:0,w:0})
 f.box[c]=keepMax(f.box[c]+1);f.grown++
 const first=!f.book.includes(c)
 let gain=0
 if(first){f.book.push(c);s.coins+=5;gain=grantXp('crop:'+c,xpRules.crop)}
 save();farmChanged()
 if(!first){farmBoard(true);return msg('เก็บ'+cropTable[c].th+'ลงกล่องแล้ว')}
 ring()
 farmWord(c,currency('+5')+xpChip(gain))
}
function farmWord(c,tag=''){
 const crop=cropTable[c]
 show(24,tag?'ผลผลิตใหม่ในสมุดผัก':'สมุดผัก',`<div class="title">${cropPic(c,'wordart')}<h2 lang="en">${crop.en}</h2><button class="link" onclick="play(cropTable[${c}].say)">${ico('play')} ฟังคำศัพท์</button><p>${crop.th}</p></div>
 ${bubble(crop.line,crop.thai,!!voice[crop.line])}<button class="primary" onclick="farmBoard()">กลับแปลงผัก</button><button class="soft" onclick="farmBook()">เปิดสมุดผัก</button>`,tag)
 if(s.auto)play(crop.say)
}
function farmBook(){
 const f=farm()
 show(24,'สมุดผัก',`<div class="grid">${cropTable.map((crop,c)=>f.book.includes(c)?`<button class="card" onclick="farmWord(${c})">${cropPic(c,'friend')}<br><b lang="en">${crop.en}</b><br><small>${crop.th}</small></button>`
  :`<div class="card">${pic(32,'friend dim')}<br><b>?</b><br><small>เก็บเกี่ยวครั้งแรกเพื่อเปิด</small></div>`).join('')}</div><button class="soft" onclick="farmBoard()">กลับแปลงผัก</button>`)
}
function farmBox(){
 const f=farm(),have=cropTable.map((_,c)=>c).filter(c=>f.box[c]>0)
 show(24,'กล่องเก็บของ',(have.length?`<div class="stack">${have.map(c=>`<div class="card row">${cropPic(c,'friend')}<div><h3><span lang="en">${cropTable[c].en}</span> · ${cropTable[c].th}</h3></div><span class="chip">× ${f.box[c]}</span></div>`).join('')}</div>`:'<p>ยังไม่มีผลผลิต เก็บเกี่ยวแล้วจะมาอยู่ที่นี่</p>')+
 '<button class="soft" onclick="farmBoard()">กลับแปลงผัก</button>')
}

// The farm scene: the vegetable bed drawn in the picture opens the plots, and so does the dock button.
const farmBed=[28,31,47,50]
const inFarmBed=([x,y])=>region?.d===farmTrip&&x>farmBed[0]&&x<farmBed[2]&&y>farmBed[1]&&y<farmBed[3]
function farmWalk(){
 if(panel.open)closePanel()
 walkField([36,68],()=>farmBoard())
}
const farmPin=()=>region?.d===farmTrip?`<button class="farmPin cream" aria-label="แปลงผัก" style="left:41.5%;top:32%" onclick="farmWalk()">${pic(24)}<span>แปลงผัก</span></button>`:''
const farmDock=()=>region?.d===farmTrip?`<button class="farmShort" aria-label="แปลงผัก${farmWaiting()?' รออยู่ '+farmWaiting()+' แปลง':''}" onclick="farmBoard()">${pic(24)}<span>แปลงผัก</span>${farmWaiting()?`<em>${farmWaiting()}</em>`:''}</button>`:''
function farmChanged(){if(region?.d===farmTrip)refreshRegion()}
// Four free carrot seeds once: when the farm is opened, or the first visit of a save that had it open already.
function farmArrive(){
 const f=farm()
 if(f.gift)return
 f.gift=true;f.seeds[0]=keepMax(f.seeds[0]+4)
 save();refreshRegion()
 msg('ได้เมล็ดแครอตฟรี 4 ซอง\nแตะแปลงผักเพื่อเริ่มปลูก')
}
