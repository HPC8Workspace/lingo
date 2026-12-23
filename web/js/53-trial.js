// Test panel (V0.20). Only a test build contains this file: pack.py reads it when LINGO_TRIAL=1, and apk.sh sets that
// only for the package th.lingotown.adventure.trial. Later V0.20 PRs add their own buttons here (real day, quota).
// It adds nothing to the save, so a save from a test build opens in a normal build.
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
 <button class="soft" onclick="trialSeeds()">+เมล็ดอย่างละ 5</button>
 <button class="primary" onclick="trialSleep()">นอนทันที</button>
 <small>เหรียญตอนนี้ ${s.coins} · วันที่ ${dailyState().day}</small>
 <button class="soft" onclick="settings()">กลับการตั้งค่า</button>`)
}
function trialLevel(){
 const lv=Math.max(1,Math.min(levelMax,+$('#trialLv').value||1)),g=growth()
 g.xp=xpTotalFor(lv);g.shown=lv   // shown = the level whose card was already seen, so no level-up card pops up
 save();map();trialPanel();msg('ตั้งเป็น Lv '+lv)
}
function trialCoins(){s.coins+=200;save();trialPanel();msg('+200 เหรียญ')}
function trialSeeds(){const f=farm();f.seeds=f.seeds.map(n=>keepMax(n+5));save();trialPanel();msg('+เมล็ดอย่างละ 5 ซอง')}
function trialSleep(){closePanel();goSleep()}
