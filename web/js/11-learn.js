// How good the player is at each skill (V0.25): 0 reading, 1 listening, 2 speaking, 3 typing. The order is that of s.skills.
// s.learn={skill:[0-10 x4], step:[0-2 x4], fell:[real day of the last step down x4]}. A save from before has only s.ability:
// every skill starts from it, so the help stays as it was. Coins and XP never depend on any of this.
const skillNames=['อ่าน','ฟัง','พูดผ่านไมค์','พิมพ์'],skillMax=10
const stepNames=['กำลังฝึก','คล่องขึ้น','คล่องแล้ว']
const stepStart=[0,4,8]                                // the score where a step begins
function learnData(){
 if(s.learn)return s.learn
 const n=Math.min(skillMax,Math.max(0,s.ability||0)),step=Math.min(2,Math.floor(n/4))
 return {skill:[n,n,n,n],step:[step,step,step,step],fell:['','','','']}
}
// The help with an answer: choices, hints, or none. Putting words in order is the first stage of writing, so it lifts "typing",
// and only a good typist loses the choices.
function helpLevel(){
 const [read,,,type]=learnData().step
 return read===0?0:type===2?2:1
}
// One finished question: clean is right at the first try. A step goes up one point past its start and down two points below
// it, at most one step down a real day, so one good or bad answer changes nothing by itself.
function practised(k,clean){
 const l=s.learn=learnData()
 l.skill[k]=Math.min(skillMax,Math.max(0,l.skill[k]+(clean?1:-1)))
 const at=l.skill[k],step=l.step[k]
 if(step<2&&at>stepStart[step+1])l.step[k]++
 else if(step&&at<=stepStart[step]-2&&l.fell[k]!==realDay()){l.step[k]--;l.fell[k]=realDay()}
 s.ability=stepStart[helpLevel()]                      // an older version of the game reads only this
}
// how: 'choice', 'order', 'voice' or 'typed'. After a slip the skill that was asked for goes down, not the one that helped out;
// a microphone that misheard never counts against the player.
function learnAnswer(how,clean,level){
 if(how==='voice'){if(clean)practised(2,true);return}
 const k=how==='choice'?0:3
 practised(clean?k:level===2?3:k,clean)
}
// The skill worth practising now: the lowest one. Speaking only for a player who has used the microphone.
function weakSkill(){
 const {skill,step}=learnData(),list=[0,1,3,...(s.skills[2]?[2]:[])].filter(k=>step[k]<2)
 return list.length?list.reduce((a,b)=>skill[b]<skill[a]?b:a):-1
}
const learnTips=[
 ['อ่านบทสนทนาในบทเรียน','quests()'],
 ['ฟังแล้วเลือกของตามออเดอร์ในงานพิเศษ','jobsBoard()'],
 ['ตอบด้วยไมค์ในบทเรียน','quests()'],
 ['พิมพ์ตอบในบทเรียน','quests()']
]
function learnProfile(){
 const {skill,step}=learnData(),weak=weakSkill()
 return `<h3>ทักษะภาษาอังกฤษ</h3><div class="grid skillGrid">${skillNames.map((name,k)=>`<div class="card"><div class="spread"><b>${name}</b><small>${k===2&&!s.skills[2]?'ยังไม่ได้ลอง':stepNames[step[k]]}</small></div>
 <div class="progress"><i style="--p:${skill[k]*100/skillMax}%"></i></div><small>ตอบถูก ${s.skills[k]} ครั้ง</small></div>`).join('')}</div>
 ${weak<0?'<small>คล่องทุกทักษะแล้ว เก่งมาก!</small>':`<button class="card row skillTip" onclick="${learnTips[weak][1]}"><div><b>แนะนำ: ฝึก${skillNames[weak]}</b><small>${learnTips[weak][0]}</small></div>${ico('next')}</button>`}
 <button class="soft" onclick="testOffer(true)">วัดระดับใหม่</button>`
}
