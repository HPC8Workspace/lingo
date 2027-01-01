function addTravel(){
 document.body.classList.toggle('night',s.night)
 world.insertAdjacentHTML('beforeend','<button class="funEntry cream" onclick="festival()">'+pic(34)+'<span>เล่นสนุก</span></button><div class="tripBar"><button class="cream travel" onclick="passport()">'+pic(8)+'เดินทาง</button><button class="clock cream" aria-label="'+(s.night?'เปลี่ยนเป็นกลางวัน':'เปลี่ยนเป็นกลางคืน')+'" onclick="changeTime()">'+iconTime()+'</button>'+phoneButton()+'</div>')
}
function changeTime(n=!s.night,menu=false){
 if(region){if(n!==s.night)toggleFieldTime()}else{s.night=n;dailySyncNight();save();map()}
 if(menu)passport()
 if(s.night){if(!region)nightHint()}   // in the field, toggleFieldTime() shows the hint
 else if(!menu)msg('เช้าแล้ว • ลองแวะทักทายชาวเมือง')
}
function passport(){
 show(8,'สมุดเดินทาง',regionTabs()+'<div class="spread"><b>ตราประทับ '+stampCount()+' / '+stampTotal+'</b><div class="dayOptions"><button class="'+(!s.night?'on':'')+'" onclick="changeTime(false,true)">กลางวัน</button><button class="'+(s.night?'on':'')+'" onclick="changeTime(true,true)">กลางคืน</button></div></div><div class="album">'+[0,1,2,3,stationIndex].map(d=>[...districtTitle(d),d]).map(([th,en,d])=>'<button class="postcard" onclick="journey('+d+')">'+pic(districtArt(d))+'<div class="spread"><span><b>'+th+'</b><small>'+en+'</small></span>'+(areaOpen(d)?pic((d===stationIndex?s.station?.stamps.includes(Number(s.night)):s.stamps.includes(mark(d)))?33:8):areaTag(d))+'</div></button>').join('')+'</div><small>แตะทางเดินหรือใช้ลูกศร / WASD เก็บดาวสีทอง 3 ดวงแล้วคุยกับชาวเมือง ลองกลับมาอีกช่วงเวลาเพื่อเก็บตราอีกดวง</small>')
 panel.classList.add('excursion')
}
function travelCard(k){
 let [name,th,line,thai]=words[k],d=Math.floor((k-6)/3)
 show(31,trips[d][0],'<div class="title">'+pic(wordArt(k),'wordart')+'<h2>'+name+'</h2><div class="center"><button class="link" onclick="play(words['+k+'][0])">'+ico('play')+' ฟังคำศัพท์</button><button class="link" onclick="this.textContent=words['+k+'][1]">ดูความหมาย</button></div></div>'+bubble(line,thai)+'<button class="primary" onclick="travelLearn('+k+')">'+(s.book.includes(k)?'กลับไปสำรวจ':'เก็บลงสมุดศัพท์ '+currency('+10'))+'</button>')
 if(s.auto)play()
}
function travelLearn(k){
 if(!s.book.includes(k)){s.book.push(k);s.coins+=10;save();ring()}
 closePanel()
 if(region&&region.d===Math.floor((k-6)/3)){
  refreshRegion()
  if(allFound(region.d))msg('เก็บครบแล้ว • แตะภารกิจเพื่อไปหา '+localName(region.who))
 }else journey(Math.floor((k-6)/3))
}
function challenge(d){
 if(!allFound(d))return
 let a=trips[d],k=s.night?8:5,person=locals[d]
 puzzle={trip:d,right:6+d*3+a[k+2]}
 show(9,'ภารกิจ'+(s.night?'ยามค่ำ':'กลางวัน'),'<div class="title">'+pic("g"+d,'quizArt')+'<h3>'+person[0]+'</h3></div>'+bubble(a[k],a[k+1])+options([6,7,8].map(n=>n+d*3),rank()<2)+warning)
 if(s.auto)play()
}
function stamp(d){
 let fresh=!s.stamps.includes(mark(d)),gain=0
 if(fresh){s.stamps.push(mark(d));s.stars+=1;s.coins+=35;gain=grantXp('stamp:'+mark(d),xpRules.stamp)}
 s.skills[0]++;save();refreshRegion();ring()
 show(33,fresh?'ได้รับตราประทับ!':'ตอบถูกอีกครั้ง!', '<div class="petStage">'+pic(s.night?65:27)+'<h2>'+trips[d][0]+' · '+(s.night?'กลางคืน':'กลางวัน')+'</h2></div>'+(fresh?'<div class="center">'+currency('+1',13)+currency('+35')+xpChip(gain)+'</div>':'')+'<p class="title">'+(stampCount()===stampTotal?'สะสมครบทั้ง '+stampTotal+' ตราแล้ว!':'สะสมแล้ว '+stampCount()+' / '+stampTotal+' ตรา')+'</p><button class="primary" onclick="passport()">เปิดสมุดเดินทาง</button><button class="soft" onclick="closePanel();map()">กลับเมือง</button>')
}
function reviewButton(){
 return s.book.length<2?'':'<button class="primary" onclick="review()">ฝึกฟังคำศัพท์'+(s.missed.length?' • ทบทวนคำที่พลาด '+s.missed.length+' คำ':'')+'</button>'
}
function careButton(){return s.pal<0?'':'<button class="primary" onclick="petRoom('+s.pal+')">ดูแล '+pets[s.pal][0]+'</button>'}
function petRoom(j){
 if(!s.pets.includes(j))return
 let n=pets[j][0]
 show(29,n+' • '+pets[j][1],'<div class="petStage">'+pic(petArt(j))+'<h3>'+(s.care[j]===7?'ร่างวิเศษ • ดาวประจำใจ':'ดูแลครบ 3 อย่างเพื่อเปลี่ยนร่าง')+'</h3></div><div class="palActions"><p>'+palPowers[j][1]+'</p><button class="soft" onclick="palAbility('+j+')">'+palPowers[j][0]+'</button></div><div class="trailchoice">'+careLines.map(([line,t,name,img],k)=>'<button class="card" onclick="careTask('+j+','+k+')">'+pic(img)+name+(s.care[j]&(1<<k)?' ✓':'')+'</button>').join('')+'</div>'+(s.pal===j?'<small class="title">กำลังเดินทางไปด้วยกัน</small>':'<button class="primary" onclick="setPal('+j+')">ชวนเดินทางด้วยกัน</button>')+'<button class="soft" onclick="companions()">กลับไปดูเพื่อนทุกตัว</button>')
}
function careTask(j,k){
 const [q,th,name]=careLines[k];current=q
 let html=k===2?bubble(q,th)+'<small>ลองพูดตามหรือพิมพ์ประโยค แล้วกดส่ง</small>'+form('Come here, please.','callPal')+warning:replay+'<small>ฟังแล้วเลือกสิ่งที่เพื่อนต้องการ</small><div class="trailchoice">'+mix([0,1,2]).map(x=>'<button class="card" onclick="careAnswer('+j+','+k+','+x+')">'+pic([23,48,31][x])+['Snack','Bath','Book'][x]+'</button>').join('')+'</div><div id="clue" hidden>'+bubble(q,th)+'</div>'+warning
 run={pet:j,miss:0,answered:false}
 show(29,pets[j][0],'<div class="title">'+pic(petArt(j),'quizArt')+'</div>'+html+'<button class="soft" onclick="petRoom('+j+')">กลับไปดูแล</button>')
 if(s.auto)play()
}
function callPal(v){if(equal(v,careLines[2][0]))careAnswer(run.pet,2,2);else wrong('ลองพูดหรือพิมพ์อีกครั้งนะ',false)}
function careAnswer(j,k,x){
 if(x!==k){$('#warning').textContent='ลองฟังอีกครั้งนะ';$('#clue').hidden=false;return}
 const before=s.care[j];s.care[j]|=1<<k
 if(before!==s.care[j]){s.coins+=5;ring();if(grantXp('care',xpRules.care,xpRules.careCap))msg('ดูแลสำเร็จ +'+xpRules.care+' XP')}
 save();map();petRoom(j)
 if(before!==7&&s.care[j]===7)msg(pets[j][0]+' เปลี่ยนร่างแล้ว!')
}
function mailButton(){
 let count=places.filter((p,i)=>heart(i)>0&&!s.gifts.includes(i)).length+(mailReady()?1:0)
 return '<button class="soft" onclick="mailbox()">'+pic(44,'inline')+' จดหมายจากเพื่อน'+(count?' • ใหม่ '+count:'')+mailDot()+'</button>'
}
function mailbox(){
 show(44,'จดหมายของฉัน',morningMail()+places.map((p,i)=>'<button class="card row" '+(heart(i)?'onclick="readLetter('+i+')"':'disabled')+'>'+pic(i+4,'friend')+'<div><h3>'+p[2]+'</h3><small>'+(heart(i)?(s.gifts.includes(i)?'อ่านอีกครั้ง':'จดหมายใหม่พร้อมของขวัญ'):'ผ่านภารกิจแรกที่ '+p[0])+'</small></div></button>').join('')+'<button class="soft" onclick="friends()">กลับไปดูชาวเมือง</button>')
}
function readLetter(i){
 if(!heart(i))return
 let first=!s.gifts.includes(i)
 if(first){s.gifts.push(i);s.coins+=20;save();map()}
 show(44,'จาก '+places[i][2],'<div class="title">'+pic(i+4,'wordart')+'</div>'+bubble(...letters[i])+(first?'<div class="center">ได้รับของขวัญ '+currency('+20')+'</div>':'')+'<button class="primary" onclick="mailbox()">กลับกล่องจดหมาย</button>')
 if(s.auto)play()
}
function voicePrivacy(){return window.TownVoice?'แอปใช้ไมค์เมื่อแตะพูดและอนุญาตเท่านั้น รู้จำเสียงบนเครื่องเมื่อรองรับและไม่บันทึกเสียง ถ้าเครื่องไม่มีตัวรู้จำแบบออฟไลน์ เกมจะถามก่อนใช้บริการของเครื่องที่อาจประมวลผลออนไลน์':'การรู้จำเสียงอาจใช้บริการออนไลน์ของเบราว์เซอร์'}
function recognizer(){
 if(!window.TownVoice)return window.SpeechRecognition||window.webkitSpeechRecognition
 return class{
  start(){this.n=++requestId;window.TownVoice.listen(this.n,micSeen)}
  abort(){window.TownVoice.stopListening()}
 }
}
let requestId=0
// online=true: no offline recognizer, the app needs consent for the device's online one.
// reason and code say why nothing was heard, see micProblem().
function voiceReply(id,list,online,reason,code){
 if(!rec||rec.n!==id)return
 if(online&&!micSeen){rec.onconsent?.();return}
 if(!list.length){rec.onerror?.({error:reason,code});return}
 rec.onresult?.({results:[list.map(transcript=>({transcript}))]})
}
