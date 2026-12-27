// Player levels (V0.18). Data tables first, logic below.
// The level is never saved: it is worked out from growth.xp every time, so editing a table
// later can never leave a save with a wrong level. Lesson stage (s.lv, s.xp) is a separate thing
// and the screen calls it "ขั้น"; the word "Lv" belongs to the player level only.

// XP needed to go from level n to n+1 (index 0 = Lv1 to Lv2). To go past Lv20, only add values here.
const levelSteps=[60,90,120,150,180,210,240,270,300,330,360,390,420,450,480,510,540,570,600]
const levelMax=levelSteps.length+1

// What each source pays. "Again" and "replay" sources have a cap per real day (see grantXp).
const xpRules={
 lesson:40,exam:80,star:10,replay:5,replayCap:4,
 quest:20,shift:25,skilledShift:30,
 mini:30,miniAgain:8,miniAgainCap:5,
 word:5,crop:15,order:10,stamp:15,fair:40,care:10,careCap:3
}

// Level needed for each locked thing. Everything not listed here stays open from Lv1.
const gates={closet:3,farm:4,hair:5,stall:6,mountain:7,plot6:8,stall2:9,floor2:10,nursery:10,cave:12,plot8:12,stall3:13,station:14,greenhouse:15,badge:20}
// Text for the level-up card and the profile list. Same numbers as gates, so the two cannot drift.
const levelUnlocks=[
 [gates.closet,'เปลี่ยนชุดและซื้อเครื่องประดับที่ห้องแต่งตัว'],
 [gates.farm,'ไร่แสงอุ่น'],
 [5,'เมล็ดทิวลิปที่ร้านของ Ben'],
 [gates.hair,'ร้านทำผม (เปลี่ยนทรงและสีผม)'],
 [gates.stall,'ร้านของคุณเองในตลาด'],
 [gates.mountain,'เขาต้นสน'],
 [7,'เมล็ดข้าวโพด'],
 [gates.plot6,'แปลงผัก 6 แปลง และปุ่มรดน้ำทั้งหมด'],
 [9,'เมล็ดกุหลาบ'],
 [gates.stall2,'ขยายร้านของคุณเป็นขั้น 2'],
 [gates.floor2,'ต่อเติมชั้นสอง'],
 [gates.nursery,'ห้องเด็กในบ้าน (หลังแต่งงาน)'],
 [gates.cave,'ถ้ำประกายดาว'],
 [gates.plot8,'แปลงผัก 8 แปลง และเมล็ดฟักทอง'],
 [gates.stall3,'ขยายร้านของคุณเป็นขั้น 3'],
 [gates.station,'สถานีทะเลสาบ'],
 [gates.greenhouse,'เพิ่มเรือนกระจก'],
 [gates.badge,'ตรา Town Star ในโปรไฟล์']
]
const levelStart='เมือง บทเรียน ภารกิจรายวัน งานร้าน มินิเกม และหาดไข่มุก'
const levelBonus=lv=>10*lv

// Every price in one place as {coins, lv}. V1.1 can add stars or hearts here without touching callers.
// Home decoration prices stay with their items in 70-decor.js: they have no level condition.
const priced=(coins,lv=1)=>({coins,lv})
const priceTable={
 outfit:[priced(0,gates.closet),priced(90,gates.closet),priced(150,gates.closet),priced(240,gates.closet),priced(0,gates.closet),
  priced(85,gates.closet),priced(165,gates.closet),priced(115,gates.closet),priced(55,gates.closet),priced(75,gates.closet)],
 ornament:[priced(0,gates.closet),priced(18,gates.closet),priced(24,gates.closet),priced(32,gates.closet)],
 hair:[priced(60,gates.hair)],                                   // each change of style or colour
 stall:[priced(300,gates.stall),priced(500,gates.stall2),priced(900,gates.stall3)], // the player's market stall, index = tier - 1, each paid once
 build:[priced(180,gates.floor2),priced(330,gates.greenhouse)],     // index = current house size
 nursery:[priced(400,gates.nursery)],                           // one room, needs the second floor and a partner at home
 area:Object.assign([priced(0,1),priced(200,gates.farm),priced(200,gates.mountain),priced(200,gates.cave)],{9:priced(300,gates.station)}) // opened once, index = trip, 9 = Lake Station
}
const priceOf=(kind,i=0)=>priceTable[kind][i]??null

const growthFresh=()=>({xp:0,shown:1,got:{},today:{day:'',by:{}},open:[]})
// Old saves have no growth: they start at Lv1 and keep everything they already own.
function growth(){
 const g=s.growth&&typeof s.growth==='object'&&!Array.isArray(s.growth)?s.growth:(s.growth=growthFresh())
 if(!Number.isFinite(g.xp)||g.xp<0)g.xp=0
 if(!Number.isInteger(g.shown)||g.shown<1)g.shown=1
 if(!g.got||typeof g.got!=='object')g.got={}
 if(!g.today||typeof g.today!=='object'||!g.today.by)g.today={day:'',by:{}}
 if(!Array.isArray(g.open))g.open=[]
 return g
}
function levelInfo(xp=growth().xp){
 let lv=1,left=xp
 for(const step of levelSteps){if(left<step)break;left-=step;lv++}
 const need=lv<levelMax?levelSteps[lv-1]:0
 return {lv,into:need?left:0,need,pct:need?Math.floor(left*100/need):100}
}
const levelAt=xp=>levelInfo(xp).lv
const levelBar=()=>{const i=levelInfo();return i.need?i.into+' / '+i.need+' XP':'เลเวลสูงสุด'}
const playerLevel=()=>levelInfo().lv
const xpTotalFor=lv=>levelSteps.slice(0,lv-1).reduce((a,b)=>a+b,0)
const xpLeft=lv=>Math.max(0,xpTotalFor(lv)-growth().xp)
const hasLevel=lv=>playerLevel()>=lv
const lockText=lv=>'ปลดล็อกที่ Lv '+lv+' · เหลืออีก '+xpLeft(lv)+' XP'
const lockTag=lv=>hasLevel(lv)?'':'<span class="lockTag">'+pic(32,'inline')+' ปลดล็อกที่ Lv '+lv+'</span>'
const xpChip=n=>n>0?'<span class="chip">+'+n+' XP</span>':''
const unlocksAt=lv=>levelUnlocks.filter(([need])=>need===lv).map(([,text])=>text)

// The one place XP is given. Without cap the reward is once ever per key (growth.got).
// With cap it is limited to that many per real day per key (growth.today, realDay() in 57-clock.js), cleared on a new day, so
// the save does not grow. Same call as the coin reward, so pressing twice or reloading pays nothing twice.
function grantXp(key,amount,cap){
 const g=growth()
 if(cap===undefined){
  if(g.got[key])return 0
  g.got[key]=1
 }else{
  const day=realDay()
  if(g.today.day!==day)g.today={day,by:{}}
  const used=g.today.by[key]||0
  if(used>=cap)return 0
  g.today.by[key]=used+1
 }
 const before=levelAt(g.xp)
 g.xp+=amount
 const after=levelAt(g.xp)
 for(let lv=before+1;lv<=after;lv++)s.coins+=levelBonus(lv)
 save()
 return amount
}

// Shown once at the top of the next window that opens after a level-up (called from show()).
function levelNote(){
 const g=growth(),lv=playerLevel()
 if(g.shown>=lv)return ''
 let coins=0
 const rows=[]
 for(let n=g.shown+1;n<=lv;n++){coins+=levelBonus(n);rows.push(...unlocksAt(n))}
 g.shown=lv
 save()
 return '<div class="levelNote" role="status"><b>'+pic(13,'inline')+' เลเวลอัป! Lv '+lv+'</b> '+currency('+'+coins)+
  (rows.length?'<ul>'+rows.map(t=>'<li>ปลดล็อก: '+t+'</li>').join('')+'</ul>':'')+'</div>'
}

// Entry doors: a full window that says what is missing.
function lockNotice(icon,title,lv){
 show(icon,title,'<div class="title">'+pic(32,'tryon')+'<h3>ปลดล็อกที่ Lv '+lv+'</h3></div><p class="title">ตอนนี้ Lv '+playerLevel()+
  ' · เหลืออีก '+xpLeft(lv)+' XP</p><small class="title">ทำบทเรียน งานร้าน มินิเกม และภารกิจเพื่อรับ XP</small><button class="primary" onclick="closePanel()">เข้าใจแล้ว</button>')
}

// Things the player already has stay usable at any level.
const closetOpen=()=>hasLevel(gates.closet)||s.own.length>1||wardrobe().items.length>1
// An outside area the save has already explored stays open without paying.
const areaVisited=d=>[0,1,2,3,4].some(j=>known(d,j))||s.stamps.includes(mark(d,0))||s.stamps.includes(mark(d,1))
const areaFree=d=>{const a=priceOf('area',d);return !!a&&a.coins===0&&hasLevel(a.lv)}   // the first area (beach) costs nothing
const areaOpen=d=>d===stationIndex?growth().open.includes(d):d>=4||areaFree(d)||growth().open.includes(d)||areaVisited(d)
function areaGate(d){
 const {coins,lv}=priceOf('area',d),levelOk=hasLevel(lv),coinsOk=s.coins>=coins
 show(8,districtTitle(d)[0],'<div class="title">'+pic(districtArt(d),'tryon')+'<h3>เปิดพื้นที่ใหม่</h3></div>'+
  '<p class="title">'+(levelOk?'ถึง Lv '+lv+' แล้ว':lockText(lv))+'</p>'+
  '<p class="title">เปิดครั้งเดียว '+currency(coins)+(levelOk&&!coinsOk?' · ขาดอีก '+(coins-s.coins)+' เหรียญ':'')+'</p>'+
  '<button class="primary" onclick="openArea('+d+')" '+(levelOk&&coinsOk?'':'disabled')+'>เปิดและเดินทาง</button>'+
  '<button class="soft" onclick="closePanel()">ไว้ทีหลัง</button>')
}
const areaTag=d=>areaOpen(d)?'':'<span class="lockTag">'+pic(32,'inline')+' '+(hasLevel(priceOf('area',d).lv)?priceOf('area',d).coins+' เหรียญ':'Lv '+priceOf('area',d).lv)+'</span>'
function openArea(d){
 const {coins,lv}=priceOf('area',d)
 if(areaOpen(d)||!hasLevel(lv)||s.coins<coins)return
 s.coins-=coins
 growth().open.push(d)
 save();ring()
 journey(d)
}

// Profile: level, bar, next unlock and the full list.
function levelProfile(){
 const {lv,into,need,pct}=levelInfo(),next=levelUnlocks.find(([n])=>n>lv)
 return '<div class="spread"><b>Lv '+lv+'</b><span class="chip">'+(need?into+' / '+need+' XP':'เลเวลสูงสุด')+'</span></div>'+
  '<div class="progress"><i style="--p:'+pct+'%"></i></div>'+
  (hasLevel(gates.badge)?'<div class="chip">'+pic(13,'inline')+' Town Star</div>':'')+
  (next?'<small>ถัดไปที่ Lv '+next[0]+' · '+next[1]+' · เหลืออีก '+xpLeft(next[0])+' XP</small>':'')+
  '<details><summary>ปลดล็อกตามเลเวล</summary><ul class="unlockList"><li>Lv 1 · '+levelStart+'</li>'+
  levelUnlocks.map(([n,t])=>'<li>'+(hasLevel(n)?'✓ ':'')+'Lv '+n+' · '+t+'</li>').join('')+'</ul></details>'
}
