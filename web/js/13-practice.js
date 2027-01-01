// Today's practice and the level check (V0.25 PR C). Both use the questions of the review book (12-review-book.js).
// s.learn.today={day, rows:[5 ids], at}: the set of this real day, kept so that it can be finished later. The first set of a
// real day pays once (quota "practice"); more sets are for practice only. Nothing here ever asks for the microphone.
const practiceSize=5,practicePay=15,practiceXp=10
const practiceDone=()=>quotaLeft('practice')===0
function practiceSet(){const t=s.learn?.today;return t&&t.day===realDay()&&t.at<t.rows.length?t:null}
// The questions of one skill that suit the player: lessons up to the stage now open, words already found.
function practicePool(skill){
 const upTo=n=>Array.from({length:n},(_,i)=>i),stages=upTo(Math.min(2,s.lv)+1),passed=stages.filter(d=>d<s.lv)
 if(skill===1)return [...s.book.filter(j=>words[j]).map(j=>'w:'+j),...upTo(3).flatMap(a=>upTo(3).map(b=>'o:'+a+'-'+b)),...passed.map(d=>'e:'+d+'-1')]
 if(skill===3)return [...upTo(18).map(j=>'y:'+j),...(s.station?.words||[]).map(j=>'y:'+(18+j)),...(s.seasons?.words||[]).map(j=>'y:'+(23+j))]
 return [...stages.flatMap(d=>upTo(3).flatMap(i=>[0,1].map(k=>'l:'+d+'-'+i+'-'+k))),...passed.map(d=>'e:'+d+'-0'),...upTo(8).map(g=>'g:'+g),'d:0-0','d:0-1','d:1-0','d:1-1',...(stationReady()?upTo(24).map(i=>'r:'+i):[])]
}
// What is due in the book comes first. The rest: three of the lowest skill, one each of the others.
function practicePick(){
 const rows=bookDue().sort((a,b)=>a[2]<b[2]?-1:a[2]>b[2]?1:0).slice(0,practiceSize).map(x=>x[0])
 const waiting=bookList().map(x=>x[0]),{skill}=learnData(),[a,b,c]=[0,1,3].sort((x,y)=>skill[x]-skill[y]),fill=[]
 for(const k of [a,a,b,a,c].slice(0,practiceSize-rows.length)){
  const free=practicePool(k).filter(id=>!rows.includes(id)&&!fill.includes(id)&&bookTask(id)),fresh=free.filter(id=>!waiting.includes(id))
  const id=mix(fresh)[0]??mix(free)[0]
  if(id)fill.push(id)
 }
 return [...rows,...mix(fill)]
}
const practiceCount=()=>practiceSet()?.at||0
const practiceRow=()=>`<button class="card row" onclick="practicePage()">${pic(31,'inline')}<div>ฝึกวันนี้</div><span class="chip">${practiceDone()?'✓':practiceCount()+'/'+practiceSize}</span>${ico('next')}</button>`
function practicePage(){
 const set=practiceSet(),done=practiceDone(),at=set?.at||0
 show(31,'ฝึกวันนี้',`<p>${practiceSize} ข้อสั้น ๆ เลือกจากสิ่งที่ถึงเวลาทบทวนและทักษะที่กำลังฝึก</p>
 <div class="center practiceDots" role="img" aria-label="ทำแล้ว ${done&&!set?practiceSize:at} จาก ${practiceSize} ข้อ">${Array.from({length:practiceSize},(_,i)=>`<i class="${done&&!set||i<at?'on':''}"></i>`).join('')}</div>
 ${done?'<p class="title">รับรางวัลวันนี้แล้ว พรุ่งนี้มีชุดใหม่ ระหว่างนี้ฝึกต่อได้โดยไม่ได้เหรียญ</p>':`<div class="center">${currency('+'+practicePay)}${xpChip(practiceXp)}</div>`}
 <button class="${done?'soft':'primary'}" onclick="practiceStart()">${set&&at?'ทำต่อจากข้อ '+(at+1):done?'ฝึกอีกชุด':'เริ่มฝึก'}</button>
 ${bookReady().length?'<button class="soft" onclick="bookPage()">สมุดทบทวน</button>':''}<button class="soft" onclick="quests()">กลับหน้าภารกิจ</button>`)
}
function practiceStart(){
 if(!practiceSet()){s.learn=learnData();s.learn.today={day:realDay(),rows:practicePick(),at:0};save()}
 practiceAsk()
}
function practiceAsk(){
 const set=practiceSet()
 if(!set)return practicePage()
 // A row this version cannot ask (an edited save) is replaced, so that a set is always five questions.
 if(!bookTask(set.rows[set.at]))set.rows[set.at]=practicePool(0)[0]
 askShow('day',set.rows[set.at],(set.at+1)+'/'+set.rows.length)
}
function practiceNext(task){
 const set=practiceSet()
 if(!set||set.rows[set.at]!==task.id)return practicePage()  // midnight passed: a new set waits
 set.at++
 const last=set.at>=set.rows.length,paid=last&&quotaTake('practice')
 let gain=0
 if(paid){s.coins+=practicePay;gain=grantXp('practice',practiceXp,realQuota.practice)}
 save()
 show(33,last?'ฝึกครบแล้ว!':'ตอบถูกแล้ว!',`${askRight(task)}${task.slip?'<p class="title">ข้อนี้อยู่ในสมุดทบทวนแล้ว จะกลับมาพรุ่งนี้</p>':''}
 ${last?`<p class="title"><b>${paid?'ฝึกครบ '+practiceSize+' ข้อของวันนี้':'ฝึกครบอีกชุด เก่งมาก'}</b></p><button class="primary" onclick="closePanel()">กลับไปเล่นต่อ</button><button class="soft" onclick="practicePage()">ดูหน้าฝึกวันนี้</button>`:
 `<button class="primary" onclick="practiceAsk()">ข้อต่อไป (${set.at+1}/${set.rows.length})</button><button class="soft" onclick="closePanel()">พักก่อน</button>`}`,paid?currency('+'+practicePay)+xpChip(gain):'')
 speakAs=task.who||''
}

// ---- The level check: six questions, an easier and a harder one for reading, listening and typing. One try each, no reward,
// no score shown as a mark. It only sets where the help starts. Offered once to a new player; anyone can take it from the profile.
const testRows=[
 [0,['d:0-0','e:0-0']],[1,['o:0-0','o:0-1','o:0-2']],[3,['y:0','y:2','y:3']],
 [0,['e:2-0','e:1-0']],[1,['e:2-1','e:1-1']],[3,['y:1','y:12','y:16']]
]
let testNow=null
function testOffer(again=false){
 show(9,'วัดระดับภาษาอังกฤษ',`<h3 class="title">${again?'ตั้งตัวช่วยให้พอดีอีกครั้ง':'อยากให้เกมเลือกความยากให้พอดีไหม'}</h3>
 <p>มี ${testRows.length} ข้อ อ่าน ฟัง และพิมพ์ ใช้เวลาประมาณ 2 นาที ไม่มีสอบตก และไม่ต้องใช้ไมค์</p>
 ${again?'<p>ผลใหม่จะแทนระดับอ่าน ฟัง และพิมพ์ตอนนี้ เหรียญและของทุกอย่างอยู่เหมือนเดิม</p>':''}
 <button class="primary" onclick="testStart()">เริ่มวัดระดับ</button><button class="soft" onclick="${again?'profile()':'closePanel()'}">${again?'กลับโปรไฟล์':'ข้าม เริ่มเล่นเลย'}</button>
 ${again?'':'<small>ข้ามได้ เกมจะเริ่มจากแบบง่าย แล้วปรับให้เองตอนเล่น หรือทำทีหลังได้ในโปรไฟล์</small>'}`)
}
function testStart(){
 testNow={at:0,got:[0,0,0,0],rows:testRows.map(([skill,list],i)=>({skill,id:mix(list)[0],hard:i>2}))}
 testAsk()
}
function testAsk(){
 const {rows,at}=testNow,{id,hard}=rows[at]
 askShow('test',id,(at+1)+'/'+rows.length,hard)
}
function testMark(ok){
 const t=testNow
 if(!t||bookNow?.from!=='test')return
 if(ok)t.got[t.rows[t.at].skill]++
 bookNow=null
 if(++t.at<t.rows.length)return testAsk()
 testNow=null
 const l=s.learn=learnData()
 for(const k of [0,1,3]){l.step[k]=t.got[k];l.skill[k]=stepStart[t.got[k]];l.fell[k]=''}
 s.ability=stepStart[helpLevel()]
 save();ring()
 show(33,'พร้อมแล้ว!',`<h3 class="title">เกมจะเริ่มจากระดับนี้</h3>
 <div class="stack">${[0,1,3].map(k=>`<div class="card spread"><b>${skillNames[k]}</b><span class="chip">${stepNames[l.step[k]]}</span></div>`).join('')}</div>
 <p class="title">ยิ่งเล่น เกมยิ่งปรับให้พอดีขึ้นเอง</p>
 ${s.mode>=0?`<p>ตอนนี้ตั้งระดับการฝึกเองไว้ที่ “${modes[s.mode]}” ผลนี้จะใช้เมื่อเปลี่ยนเป็นปรับอัตโนมัติ</p><button class="soft" onclick="settings()">ไปที่ตั้งค่า</button>`:''}
 <button class="primary" onclick="closePanel()">ไปเล่นกันเลย</button>`)
}
