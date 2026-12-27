// Test panel (V0.20). Only a test build contains this file: pack.py reads it when LINGO_TRIAL=1, and apk.sh sets that
// only for the package th.lingotown.adventure.trial.
// The only thing it adds to the save is s.test (days the real day was moved), which other builds ignore, so a save from a test build opens in a normal build.
{
 const base=settings
 settings=function(){
  base()
  $('.pad').insertAdjacentHTML('beforeend','<button class="soft" onclick="trialPanel()">แผงทดสอบ (แอปทดลอง)</button>')
 }
}
function trialPanel(){
 show(15,'แผงทดสอบ (แอปทดลอง)',`<p>ปุ่มเหล่านี้มีเฉพาะแอปทดลอง ไม่มีในแอปจริง</p>
 <div class="card stack"><label class="spread">เลเวลผู้เล่น <select id="trialLv">${Array.from({length:levelMax},(_,i)=>`<option ${playerLevel()===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label>
 <button class="soft" onclick="trialLevel()">ตั้งเลเวล</button></div>
 <button class="soft" onclick="trialCoins()">+200 เหรียญ</button>
 <button class="soft" onclick="trialCoins(1000)">+1000 เหรียญ</button>
 <button class="soft" onclick="trialSeeds()">+เมล็ดอย่างละ 5</button>
 <button class="soft" onclick="trialBox()">+ผลผลิตอย่างละ 5</button>
 <button class="soft" onclick="trialDay()">เลื่อนวันจริง +1</button>
 <button class="soft" onclick="trialQuota()">ล้างโควตาวันนี้</button>
 <button class="soft" onclick="trialGuests()">เรียกลูกค้า</button>
 <button class="soft" onclick="trialHearts()">+1 หัวใจทุกคน</button>
 <button class="soft" onclick="trialChapters()">เปิดทุกตอน</button>
 <button class="soft" onclick="trialTie()">ความผูกพัน +5</button>
 <button class="soft" onclick="trialWed()">แต่งงานกับแฟนเลย</button>
 <button class="soft" onclick="trialFamily()">แต้มครอบครัว +3</button>
 <button class="soft" onclick="trialNursery()">สร้างห้องเด็กเลย</button>
 <button class="soft" onclick="trialStork()">นกกระสามาเลย</button>
 <button class="soft" onclick="trialCare()">แต้มดูแลลูก +5</button>
 <button class="primary" onclick="trialSleep()">นอนทันที</button>
 <small>เหรียญตอนนี้ ${s.coins} · วันที่ ${dailyState().day}<br>วันจริงที่นับ ${realDay()}${clock().hold?' (พักรางวัล: เวลาเครื่องถูกปรับ)':''}<br>ใช้ไป ${safe(JSON.stringify(clock().used))}</small>
 <button class="soft" onclick="settings()">กลับการตั้งค่า</button>`)
}
function trialLevel(){
 const lv=Math.max(1,Math.min(levelMax,+$('#trialLv').value||1)),g=growth()
 g.xp=xpTotalFor(lv);g.shown=lv   // shown = the level whose card was already seen, so no level-up card pops up
 save();map();trialPanel();msg('ตั้งเป็น Lv '+lv)
}
function trialCoins(n=200){s.coins+=n;save();trialPanel();msg('+'+n+' เหรียญ')}
function trialSeeds(){const f=farm();f.seeds=f.seeds.map(n=>keepMax(n+5));save();trialPanel();msg('+เมล็ดอย่างละ 5 ซอง')}
function trialBox(){const f=farm();f.box=f.box.map(n=>keepMax(n+5));save();trialPanel();msg('+ผลผลิตอย่างละ 5')}
function trialDay(){s.test={realShift:(s.test?.realShift||0)+1};clockCheck();save();trialPanel();msg('วันจริงเลื่อนไป 1 วัน')}
function trialQuota(){const c=clockCheck();c.used={};c.mail='';c.orders=[];growth().today={day:'',by:{}};save();trialPanel();msg('ล้างโควตาแล้ว')}
// Three new customers for today's game day, then straight to the stall.
function trialGuests(){
 if(!s.stall)return msg('ยังไม่ได้เปิดร้าน')
 s.stall.day=0;s.stall.guests=[];save();closePanel();journey(5);myShop()
}
function trialHearts(){
 const l=love()
 l.hearts=l.hearts.map(h=>Math.min(loveMax,h+1));l.warm=l.warm.map((w,d)=>l.hearts[d]<loveMax?w:0)
 save();trialPanel();msg('+1 หัวใจทุกคน')
}
// Chapters 1 and 2 count as seen, chapter 3 can be played at once with everybody.
function trialChapters(){
 const l=love(),c=clockCheck()
 l.hearts=loveEight(loveMax);l.warm=loveEight(0);l.chap=loveEight(2)
 for(let d=0;d<8;d++)delete c.used['chap'+d]
 save();trialPanel();msg('เปิดทุกตอนแล้ว')
}
function trialTie(){
 const l=love()
 if(l.partner<0)return msg('ยังไม่มีแฟน')
 l.tie=Math.min(tieMax,l.tie+5)
 save();trialPanel();msg('ความผูกพัน '+l.tie+'/'+tieMax)
}
// Married since yesterday, so the partner can be asked to move in at once.
function trialWed(){
 const l=love(),state=dailyState()
 if(l.partner<0)return msg('ยังไม่มีแฟน')
 if(state.day<2)state.day=2
 l.tie=tieMax;l.prep=3;l.wed=state.day-1
 save();trialPanel();msg('แต่งงานแล้ว')
}
function trialFamily(){
 if(!familyHome())return msg('คู่สมรสยังไม่ได้ย้ายเข้าบ้าน')
 s.family.pts=Math.min(familyMax,s.family.pts+3)
 save();trialPanel();msg('แต้มครอบครัว '+s.family.pts+'/'+familyMax)
}
function trialNursery(){
 s.house=Math.max(1,s.house);family().room=true
 save();trialPanel();msg('มีบ้านสองชั้นและห้องเด็กแล้ว')
}
function trialStork(){
 if(!familyHome())return msg('คู่สมรสยังไม่ได้ย้ายเข้าบ้าน')
 if(kids().length>=kidMax||!kids().every(kidBig))return msg('ลูกคนแรกต้องเป็นเด็กเล็กก่อน และมีได้ 2 คน')
 s.house=Math.max(1,s.house)
 Object.assign(family(),{room:true,stork:'2000-01-01',pts:0})
 save();closePanel();storkArrive()
}
function trialCare(){
 const k=kids().find(x=>!kidBig(x))
 if(!k)return msg('ไม่มีทารกตอนนี้')
 k.care=Math.min(kidGrow-1,k.care+5)                   // the last point is always earned by an activity
 save();trialPanel();msg('ดูแล '+k.care+'/'+kidGrow)
}
function trialSleep(){closePanel();goSleep()}
