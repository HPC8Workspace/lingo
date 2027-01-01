function chat(){
 let r=run,{i,d,k,history}=r
 let [q,th,a,b,c]=r.line=lines(talk[d][i][k])
 r.difficulty=rank();r.answered=false;r.miss=0;r.review=k<2?'l:'+d+'-'+i+'-'+k:''     // its name in the review book
 let last=norm(history.at(-1)||'')
 let branch=-1
 if(k===0&&r.difficulty===2)[q,th]=harder[d][i]
 if(k===2&&d===0&&i===0)branch=last.includes('tea')?0:1
 if(k===1&&d===0&&i===1&&/^(no|i dont)/.test(last))branch=2
 if(k===1&&d===0&&i===2&&/tired|sad|bad|not good/.test(last))branch=3
 if(k===2&&d===2&&i===1)branch=/refund|money back/.test(last)?4:5
 if(k===2&&d===2&&i===2)branch=/deliver|bring/.test(last)?6:7
 if(branch>=0)[q,th]=special[branch]
 r.line[0]=q;r.line[1]=th
 let prev=history.length?'<div class="mine" lang="en">'+safe(history.at(-1))+'</div>':''
 let answers=''
 if(k<2){
 r.opts=mix([a,b,c])
 answers='<div id="answers" class="stack"><div class="spread"><small>'+(r.difficulty?'ลองพูดหรือพิมพ์ตอบ':'เลือก พูด หรือพิมพ์ตอบ')+'</small><button class="link" onclick="hint()">ขอคำใบ้</button></div><div id="tips" class="muted" '+(r.difficulty===1?'':'hidden')+'>'+r.line[6]+' · '+safe(a.split(' ').slice(0,1).join(' '))+'…</div><div class="stack" id="options" '+(r.difficulty?'hidden':'')+'>'+r.opts.map((t,j)=>'<button class="choice" lang="en" onclick="answer(run.opts['+j+'],true)"><b>'+'ABC'[j]+'</b>'+safe(t)+'</button>').join('')+'</div>'+form('พิมพ์คำตอบภาษาอังกฤษ…','answer')+warning+'</div>'
 }else answers='<button class="primary" onclick="mini()">เล่นมินิเกม · '+['จัดออร์เดอร์','จัดถุงผลไม้','เรียงคำบนการ์ด'][i]+' '+ico('next')+'</button>'
 stage(prev+bubble(q,th)+answers,(k+1)+'/3')
 if(s.auto)play()
}
function hint(){let tips=$('#tips');if(!tips.hidden)$('#options').hidden=false;tips.hidden=false;$('#answers .link').textContent=$('#options').hidden?'ดูตัวเลือก':'คำใบ้';}
function wrong(t,penalty=true){
 let r=run;if(!r||r.answered)return
 if(penalty){r.errors++;r.miss++;if(r.review)bookMiss(r.review)}
 $('#warning').textContent=t
 if(r.miss&&$('#tips'))$('#tips').hidden=false
 if(r.miss>=2&&$('#options'))$('#options').hidden=false
 if(r.miss>=2&&$('#clue'))$('#clue').hidden=false
 if(panel.scrollHeight>panel.clientHeight)$('#warning').scrollIntoView({block:'nearest'})
}
function correct(skill){
 let r=run;r.answered=true;halt()
 // In the talk (the first two questions) the help decides what was asked for; everywhere else it is the skill itself.
 if(skill===2)learnAnswer('voice',!r.miss)
 else if(skill!==null)practised(r.i<3&&r.k<2&&!skill&&r.miss&&r.difficulty===2?3:skill,!r.miss)
 if(skill!==null)s.skills[skill]++
 r.miss=0;save()
}
function answer(v,choice=false){
 let r=run;if(!r||r.answered||r.k>=2)return
 const t=norm(v),[, ,a,b,c,match,tip]=r.line
 if(!t)return wrong('ลองตอบเป็นภาษาอังกฤษนะ',false)
 let ok=t===norm(a)||t===norm(b)||match.split('/').some(m=>(' '+t+' ').includes(' '+norm(m)+' '))
 if(r.i===0&&r.d===2&&r.k===0&&/\b(?:1|2|3|4|5|6|7|13|14|15|16|17|18|19|20|21|22|23)\b/.test(t)&&!ok)return wrong('ลองเลือกเวลารับของก่อนเที่ยงนะ')
 if(r.i===0&&r.d===0&&r.k===0){
 let hit=t.match(/^(?:(?:hi|hello|hey|hi mia|hello mia) )?(?:im|i am|my name is|call me|my names) ([a-z]{1,12})$/)
 ok=t===norm(a)||t===norm(b)||t===norm(s.name)||!!hit&&!['hungry','fine','sad','happy','okay','good','thirsty'].includes(hit[1])
 }
 if(t===norm(c)||!ok)return wrong('ลองอีกครั้ง • '+tip+' หรือแตะขอคำใบ้')
 correct(r.spoken===v?2:choice?0:3);r.spoken=''
 r.history.push(v.trim());r.k++
 chat()
}
function mini(){
 run.review=''
 if(run.i===1)return basket()
 if(run.i===2)return bouquet()
 let r=run,{i,d,idx}=r
 r.answered=false
 if(!idx){r.rounds=d+rank(1)===0?2:3;r.memory=rank(1)===2||d===2}
 let target=r.order[idx],items=places[i][5].split('|')
 current=orders[i][target];r.target=target;r.review='o:'+i+'-'+target
 let done=Array.from({length:r.rounds},(_,x)=>'<span class="chip">'+(x<idx?pic(places[i][6]+r.order[x]):x+1)+'</span>').join('')
 stage('<div class="spread"><b>ฟังแล้วเลือกของที่ได้ยิน</b><div class="row">'+done+'</div></div>'+replay+
 '<div class="center"><button class="link" onclick="document.querySelector(\'#transcript\').hidden=false">ดูข้อความ</button><button class="link" onclick="play(current,true)">ฟังช้า</button></div>'+
 '<div id="transcript" hidden class="bubble"><b>'+current+'</b><div class="actions">'+translateBtn(orderTH[i][target])+'</div>'+
 '<div class="shelf">'+mix([0,1,2]).map(j=>'<button aria-label="'+items[j]+'" class="card" onclick="pick('+j+')">'+pic(places[i][6]+j)+(r.memory?'':'<b>'+items[j]+'</b>')+'</button>').join('')+'</div>'+warning,(idx+1)+'/'+r.rounds,['จัดออร์เดอร์','จัดถุงผลไม้','เรียงคำบนการ์ด'][i])
 if(s.auto)play()
}
function pick(j){
 let r=run;if(!r||r.answered)return
 if(j!==r.target)return wrong('ยังไม่ใช่ ลองฟังช้า ๆ หรือเปิดดูข้อความนะ')
 correct(1);r.idx++
 if(r.idx===r.rounds)return finish()
 mini()
}
function test(){
 let r=run,{k,d}=r
 let [q,th,...opts]=lines(exam[d][k])
 current=q;r.answered=false;r.miss=0;r.expected=q;r.review=k<2?'e:'+d+'-'+k:''
 let html=''
 if(k<=1){
 r.opts=mix(opts);r.right=opts[0]
 html=(k===0?bubble(q,th,false):replay+'<div class="title english">'+listenQ[d]+'</div><button class="link" onclick="play(current,true)">ฟังช้า</button>')+
 '<div class="stack">'+r.opts.map((a,j)=>'<button class="choice" onclick="chooseTest('+j+')"><b>'+'ABC'[j]+'</b>'+a+'</button>').join('')+'</div>'+(k===1?'<div id="clue" hidden>'+bubble(q,th)+'</div>':'')
 }else if(k===2){
 html=bubble(q,th)+'<button class="primary pink" id="speak" onclick="record(true)">'+ico('mic')+' แตะแล้วพูดตาม</button><small class="title">'+voicePrivacy()+'</small><button class="link" onclick="fallback()">ใช้ไมค์ไม่ได้ • ฝึกแบบทดแทน</button><div id="alternate" hidden></div>'
 }else{
 html='<b>ฟังแล้วพิมพ์ประโยคที่ได้ยิน</b>'+replay+'<button class="link" onclick="play(current,true)">ฟังช้า</button>'+form('พิมพ์ประโยคภาษาอังกฤษ…','dictation',false)+'<div id="clue" hidden>'+bubble(q,th)+'</div>'
 }
 stage(html+warning,(k+1)+'/4',['การอ่าน','การฟัง','การพูด','การพิมพ์'][k])
 if(k&&s.auto)play()
}
function chooseTest(j){
 if(run.opts[j]!==run.right)return wrong('ลองอีกครั้งนะ สังเกตคำสำคัญในประโยค')
 pass(run.k)
}
function pass(skill){
 let r=run
 if(r.answered)return
 correct(skill)
 if(++r.k===4)return finish()
 test()
}
function fallback(){
 halt();let el=$('#alternate')
 el.hidden=false;el.innerHTML='<div class="stack"><small>ลองพูดตามด้วยตัวเอง แล้วพิมพ์ประโยคข้างบน ระบบจะบันทึกว่าฝึกทดแทน โดยไม่มีผลประเมินเสียงพูด</small>'+form('พิมพ์ประโยคที่พูด…','dictation',false)+'</div>'
 $('#warning').textContent='';$('#reply').focus()
}
function equal(a,b){
 const simplify=t=>norm(t).replace(/\b2\b/g,'two')
 return simplify(a)===simplify(b)
}
function dictation(v){
 if(!equal(v,run.expected))return wrong('ลองตรวจคำและลำดับอีกครั้ง ไม่ต้องใส่เครื่องหมายวรรคตอน')
 if(run.k===2)run.usedAlt=true
 pass(3)
}
// The app asks the same consent as the browser before it may use an online recognizer.
function micConsent(examMode){
 halt()
 const box=$('#warning')
 box.innerHTML=(window.TownVoice?'เครื่องนี้ไม่มีตัวรู้จำเสียงภาษาอังกฤษแบบออฟไลน์ บริการรู้จำเสียงของเครื่องอาจส่งเสียงไปประมวลผลออนไลน์':'เบราว์เซอร์อาจส่งเสียงไปประมวลผลออนไลน์เพื่อแปลงเสียงเป็นข้อความ')+' คุณพิมพ์แทนได้เสมอ <button class="sm" onclick="micSeen=true;record('+examMode+')">ยินยอมและเริ่มพูด</button>'
}
// Says what to do about it. The app sends its own reasons, a browser its error names; the code helps a bug report.
function micProblem(examMode,e){
 const other=examMode?' หรือใช้แบบฝึกทดแทน':' หรือพิมพ์ตอบแทนได้',reason={'no-speech':'quiet','not-allowed':'denied','audio-capture':'busy'}[e?.error]||e?.error
 const text={
  quiet:'ยังไม่ได้ยินคำพูดชัด ๆ แตะไมค์แล้วลองพูดอีกครั้ง',
  denied:'เกมยังไม่ได้รับสิทธิ์ใช้ไมค์ เปิดสิทธิ์ไมโครโฟนก่อน',
  network:'บริการรู้จำเสียงต่ออินเทอร์เน็ตไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่',
  busy:'ไมค์กำลังถูกแอปอื่นใช้อยู่ ปิดแอปนั้นแล้วลองใหม่',
  none:'เครื่องนี้ไม่มีบริการรู้จำเสียง ติดตั้งหรือเปิดใช้แอป Google ก่อน'
 }[reason]||(e?.code===9?'แอป Google ยังไม่ได้รับสิทธิ์ไมค์ ไปที่ตั้งค่าของเครื่อง > แอป > Google > สิทธิ์ > ไมโครโฟน':'รับเสียงไม่ได้ ลองตรวจสิทธิ์ไมค์และภาษาอังกฤษ')
 wrong(text+other+(e?.code?' (รหัส '+Number(e.code)+')':''),false)
 if(reason==='denied'&&window.TownVoice?.openSettings)$('#warning').insertAdjacentHTML('beforeend',' <button class="sm" onclick="TownVoice.openSettings()">เปิดการตั้งค่าแอป</button>')
}
function record(examMode){
 if(!window.TownVoice&&!micSeen)return micConsent(examMode)
 let Speech=recognizer()
 halt()
 const problem=e=>micProblem(examMode,e)
 if(!Speech)return problem()
 let id=token,got=false
 try{
 rec=new Speech();rec.lang='en-US';rec.maxAlternatives=4;rec.interimResults=false
 $('#warning').textContent='กำลังฟัง… พูดภาษาอังกฤษได้เลย'
 rec.onresult=e=>{
 if(id!==token)return
 got=true
 const choices=Array.from(e.results[0],a=>a.transcript.trim())
 if(examMode){
 if(choices.some(t=>equal(t,run.expected)))pass(2)
 else wrong('ได้ยินว่า “'+choices[0]+'” ลองพูดประโยคเต็มอีกครั้ง')
 }else{
 $('#reply').value=run.spoken=choices[0]
 $('#warning').textContent='ตรวจข้อความ แล้วกดส่งได้เลย'
 }
 }
 rec.onerror=e=>{if(id===token){got=true;problem(e)}}
 rec.onend=()=>{if(id===token&&!got)problem()}
 rec.onconsent=()=>{if(id===token){got=true;micConsent(examMode)}}
 rec.start()
 }catch{problem()}
}
function finish(){
 const r=run,{i,d,errors,usedAlt}=r
 if(r.paid)return
 r.paid=true
 let best=cleared(i,d),score=Math.max(1,3-errors),bonus=Math.max(0,score-best),pay=(best?15:i===3?85:45)+score*5+5*s.house
 s.coins+=pay;s.stars+=bonus;s.done[d+'-'+i]=Math.max(best,score)
 if(i===3){if(usedAlt&&!best)s.alt.push(d);if(!usedAlt)s.alt=s.alt.filter(x=>x!==d)}
 let up=!best&&i===3&&d<2,gain=0
 if(!best)s.xp+=25
 if(up){s.lv++;s.xp=0}
 if(!best)gain+=grantXp('lesson:'+d+'-'+i,i===3?xpRules.exam:xpRules.lesson)
 else{
  gain+=grantXp('replay',xpRules.replay,xpRules.replayCap)
  for(let n=best+1;n<=score;n++)gain+=grantXp('star:'+d+'-'+i+'-'+n,xpRules.star)
 }
 save();map();ring()
 let end=i===3&&d===2, n=next()
 stage('<div class="center crown">'+[1,2,3].map(j=>pic(13,j>score?'dim':'')).join('')+'</div><h2 class="title">'+(up?'ปลดล็อกบทเรียนขั้น '+(s.lv+1)+' แล้ว!':end?'ผ่านครบทั้ง 3 ระดับแล้ว!':i===3?'สอบผ่านแล้ว!':'ภารกิจสำเร็จ!')+'</h2>'+
 bubble(bye[i],byeTH[i])+'<div class="center">'+currency('+'+pay)+currency('+'+bonus,13)+xpChip(gain)+(best?'':'<span class="chip">ขั้นนี้ +25%</span>')+'</div>'+
 '<small class="title">'+(usedAlt?'ใช้แบบฝึกทดแทนการพูด • ':'')+(best?'เล่นซ้ำจะได้รับดาวเฉพาะส่วนที่ดีขึ้น':'+1 หัวใจจาก '+places[i][2])+'</small><button class="primary" onclick="closePanel()">กลับแผนที่</button>'+(n!=null?'<button class="soft" onclick="go('+n+')">ไปต่อที่ '+places[n][0]+' '+ico('next')+'</button>':'<button class="soft" onclick="quests()">กลับไปเก็บดาว</button>'),'✓')
 if(s.auto)play()
}
function basket(){
 let r=run,[q,th]=bags[r.d]
 r.answered=false;r.bag=[0,0,0]
 stage('<b>แตะหยิบของลงถุงให้ครบตามที่ Ben สั่ง</b>'+bubble(q,th)+
 '<div class="shelf">'+[0,1,2].map(j=>'<button class="card" onclick="addItem('+j+',1)">'+pic(23+j)+'<b>+ '+places[1][5].split('|')[j]+'</b></button>').join('')+'</div><div id="contents" class="spread"></div>'+warning+'<button class="primary" onclick="checkBag()">ส่งถุงให้ Ben</button>','1/1','จัดถุงผลไม้')
 bagView()
 if(s.auto)play()
}
function addItem(j,n){run.bag[j]=Math.max(0,Math.min(9,run.bag[j]+n));bagView()}
function bagView(){
 $('#contents').innerHTML=run.bag.map((n,j)=>'<button class="chip" aria-label="เอา '+places[1][5].split('|')[j]+' ออก" '+(!n?'disabled':'')+' onclick="addItem('+j+',-1)">− '+pic(23+j)+' × '+n+'</button>').join('')
}
function checkBag(){
 let r=run
 if(r.bag.some((n,j)=>n!==bags[r.d][2][j]))return wrong('จำนวนยังไม่ตรง ลองนับอีกครั้ง แตะปุ่ม − เพื่อหยิบออก')
 correct(0);finish()
}
function bouquet(){
 let r=run,[q,th,asset]=bouquets[r.d]
 current=q;r.answered=false;r.words=q.split(' ');r.chosen=[]
 r.stock=mix(r.words.map((v,j)=>j))
 if(r.stock.every((v,j)=>v===j))r.stock.reverse()
 stage('<div class="spread"><b>เรียงคำตามเสียงเพื่อแนบการ์ดให้ Lily</b>'+pic(asset,'inline')+'</div>'+replay+
 '<div class="card flex" id="poem" style="min-height:65px"></div><div class="flex" id="stock"></div><div class="spread"><button class="link" onclick="play(current,true)">ฟังช้า</button><button class="link" onclick="document.getElementById(\'clue\').hidden=false">ดูข้อความ</button></div><div id="clue" hidden>'+bubble(q,th)+'</div>'+warning+'<button class="primary" onclick="checkWords()">ส่งการ์ด</button>','1/1','การ์ดดอกไม้')
 renderWords()
 if(s.auto)play()
}
function renderWords(){
 let r=run
 const w=j=>'<button class="sm" onclick="word('+j+')">'+r.words[j]+'</button>'
 $('#poem').innerHTML=r.chosen.map(w).join('')||'<small>แตะคำด้านล่างเพื่อเริ่มเรียง</small>'
 $('#stock').innerHTML=r.stock.filter(j=>!r.chosen.includes(j)).map(w).join('')||'<small>แตะคำบนการ์ดเพื่อเอาออก</small>'
}
function word(j){let a=run.chosen;a.includes(j)?a.splice(a.indexOf(j),1):a.push(j);renderWords()}
function checkWords(){
 let r=run
 if(r.chosen.length!==r.words.length)return wrong('เลือกคำให้ครบก่อนส่งนะ',false)
 if(r.chosen.some((j,k)=>j!==k))return wrong('ลำดับยังไม่ตรง แตะคำที่ต้องการเอาออกแล้วลองใหม่')
 correct(1);finish()
}

const words=[
 ['fountain','น้ำพุ','Meet me by the fountain.','มาเจอกันข้างน้ำพุนะ'],
 ['mailbox','ตู้จดหมาย','Is there a letter in the mailbox?','มีจดหมายในตู้ไหม'],
 ['bench','ม้านั่ง','Let’s sit on the bench.','ไปนั่งที่ม้านั่งกันเถอะ'],
 ['lantern','โคมไฟ','Please turn on the lantern.','ช่วยเปิดโคมไฟหน่อยนะ'],
 ['bridge','สะพาน','Let’s walk across the bridge.','เดินข้ามสะพานกันเถอะ'],
 ['duck','เป็ด','Look! A duck is swimming in the river.','ดูสิ เป็ดกำลังว่ายน้ำอยู่ในแม่น้ำ']
]
