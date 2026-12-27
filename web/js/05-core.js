const $=s=>document.querySelector(s),world=$('#world'),panel=$('#panel'),toast=$('#toast')
const isRomance=i=>typeof i==='string'&&/^(g\d|mina|hana|ruby|iris)$/.test(i)   // the eight slender romance characters (tools/npcs.py)
const pic=(i,c='')=>typeof i==='number'&&i>=100?styled(i,s.hair,s.tone,c):'<img draggable="false" alt="" class="'+c+(isRomance(i)?' guy':'')+'" src="'+art[i]+'">'
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" aria-hidden="true"><path d="'+({
close:'M6 6L18 18M6 18L18 6',next:'M9 5l7 7-7 7',play:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 4q7 8 0 16',mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v4M9 21h6',send:'M3 4l18 8-18 8 3-8zM6 12h14',tick:'M4 12l5 5L20 6'
})[k]+'"/></svg>'
const appVersion='0.24.0-a2'
// The build number of the GitHub Actions run that made this app. pack.py writes it in; a local build has none.
const buildRun='@@run@@'
// True only in a test build (package th.lingotown.adventure.trial). pack.py leaves the test panel out of every other build.
const buildTrial='@@trial@@'==='trial'
const versionText=()=>appVersion+(buildRun?' (run '+buildRun+')':'')
const fresh={name:'Mali',sex:'f',hat:true,music:{on:true,vol:35},lv:0,coins:120,stars:0,own:[0],wear:0,house:0,done:{},auto:true,speed:1,mode:-1,ability:0,skills:[0,0,0,0],alt:[],xp:0,book:[],pets:[],pal:-1,where:0,met:[],practiced:[],stamps:[],night:false,care:[0,0,0,0],missed:[],gifts:[],homeBook:[],fieldBook:[],hair:0,tone:0,bonds:[0,0,0,0],dates:[],chats:[0,0,0,0],returned:[],bouquet:null,painting:[],artId:0,album:{},festivalBook:[],best:0,miniWins:[],lastBunch:null,growth:{xp:0,shown:1,got:{},today:{day:'',by:{}},open:[]}}
let s=JSON.parse(JSON.stringify(fresh)),key='lingo-town-homes-v1',temp=false
try{
 const here=localStorage.getItem(key),prior=here===null?(localStorage.getItem('lingo-town-journey-v1')||localStorage.getItem('lingo-town-walk-v1')):null
 Object.assign(s,JSON.parse(here||prior||'{}'))
 // A save from before V0.19 has no start screen to fill in: it keeps its name and plays as the woman it was.
 s.ready=here!==null||!!prior?s.ready!==false:false
 // V0.20: a woman's old ids 1-3 (เบเรต์, ชาวสวน, กระต่าย) are now the raincoat, gardener and winter outfits (106-108).
 if(s.sex!=='m'){
  const up=n=>({1:106,2:107,3:108})[n]||n
  s.wear=up(s.wear)
  if(Array.isArray(s.own))s.own=[...new Set(s.own.map(up))]
  if(s.wardrobe&&Array.isArray(s.wardrobe.favorites))s.wardrobe.favorites=s.wardrobe.favorites.map(f=>f&&{...f,id:up(f.id)})
 }
 if(prior){s.wear=0;save()}
}catch{temp=true}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{temp=true}}
const safe=v=>String(v).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
let timer
function msg(t){clearTimeout(timer);toast.textContent=t;toast.hidden=false;toast.showPopover?.();timer=setTimeout(()=>{toast.hidePopover?.();toast.hidden=true},3000)}
const cleared=(i,d=s.lv)=>s.done[d+'-'+i]||0
const count=()=>[0,1,2].filter(i=>cleared(i)).length
const heart=i=>[0,1,2].filter(d=>cleared(i,d)).length
const next=()=>[0,1,2,3].find(i=>!cleared(i))
const rank=()=>s.mode>=0?s.mode:Math.min(2,Math.max(0,Math.floor(s.ability/4)))
const modes=['มีตัวเลือก','มีคำใบ้','ตอบเอง']
const currency=(n=s.coins,k=14)=>'<span class="cost">'+pic(k)+n+'</span>'
function paint(){
const loc=[[23,38.8,19,44.3,20],[79.6,38.7,80,44.6,30],[80.5,71.2,79,68.2,27],[50,34,50,32.7,31],[23.6,70.7,21.5,67.7,12]]
function xy([x,y,a,b]){return '--x:'+x+'%;--y:'+y+'%;--mx:'+a+'%;--my:'+b+'%'}
// Above a head: a red "!" while today's friend task is open (it returns every day), a small tick once it is done today,
// and the old lesson cue only while that shop's lesson is not cleared.
function npcBadge(i,me,visitor,cue){
 if(me)return ''
 if(visitor>=0&&!shopTaskDone(i,visitor))return '<span class="badge" role="img" aria-label="มีภารกิจวันนี้">!</span>'
 // After the friend's task the red "!" goes away; a lesson not yet cleared shows only the quiet "•••".
 if(visitor>=0)cue=false
 if(!cleared(i))return '<span class="badge '+(cue?'':'ready')+'">'+(cue?'!':'•••')+'</span>'
 return visitor>=0?'<span class="badge ready today" role="img" aria-label="ภารกิจวันนี้ทำแล้ว">✓</span>':''
}
function npc(i,points){
let me=i===4, cue=i===next()
const visitor=me?-1:dailyVisitor(i),actor=visitor<0?i:dailyPeople[visitor].shop
const title=me?'แต่งตัว':places[actor][2]
return '<button class="person '+(me?'main':'')+'" style="'+xy(points)+'" aria-label="'+title+'" onclick="'+(me?'closet()':'greet('+i+')')+'">'+(me?worn('actor'):pic(actor+4,'actor'))+npcBadge(i,me,visitor,cue)+'</button>'
}
let dots=[[9,38],[49,41],[51.3,46],[13,87],[33,93],[82,91],[93,86],[6,67],[56,61],[37,56],[65,32],[52,39]]
world.innerHTML='<div class="map">'+loc.map((p,i)=>{
let name=i===4?'My Home':places[i][0]
let status=i===4?'':cleared(i)?33:i===3&&count()<3?32:null   // the lesson tick: for good, never resets
// Today's shift (resets when the player sleeps): a small "งาน" chip, a small tick once it is paid today.
const shift=i<3?(jobPaid(i)?'<span class="jobChip done" role="img" aria-label="กะงานวันนี้ทำแล้ว">✓</span>':'<span class="jobChip">งาน</span>'):i===4&&storkHere()?'<span class="jobChip stork">นกกระสามาแล้ว</span>':''
return '<button class="spot" style="'+xy(p)+'" onclick="visit('+i+')" aria-label="'+name+(i<3&&!jobPaid(i)?' · มีงานวันนี้':'')+'"><span class="tag">'+pic(p[4],i===0?'wide':'')+name+shift+(status?pic(status,'status'):'')+'</span></button>'}).join('')+
npc(0,[32.6,46.2,36,49.3])+npc(1,[68.7,45.8,63,49.3])+npc(2,[68.4,68.8,62,78.8])+npc(4,[50,77.7,50,70.3])+
dots.map(([x,y],i)=>'<i class="shine" style="--x:'+x+'%;--y:'+y+'%;--d:-'+(i*.63)+'s"></i>').join('')+'</div>'+
'<div class="top"><button class="profile cream" onclick="profile()" aria-label="โปรไฟล์ '+safe(s.name)+'"><span class="portrait">'+worn()+'</span><div class="playerInfo"><div class="playerName"><b>'+safe(s.name)+'</b><span class="lv">Lv. '+playerLevel()+'</span></div><div class="progress" title="'+levelBar()+'"><i style="--p:'+levelInfo().pct+'%"></i></div></div></button>'+
'<button class="cream wallet" onclick="quests()" aria-label="ดาว '+s.stars+'">'+pic(13)+s.stars+'</button><button class="cream wallet" onclick="storeMenu()" aria-label="เหรียญ '+s.coins+'">'+pic(14)+s.coins+'</button><button class="cream settings" aria-label="ตั้งค่า" onclick="settings()">'+pic(15)+'</button></div>'+pic(16,'logo')+
dockHTML()
}
world.style.setProperty('--land','url('+art.town+')')
world.style.setProperty('--tall','url('+art.tall+')')
let audio=new Audio(),rec=null,ctx,run=null,current='',token=0
function halt(){
 token++
 audio.pause()
 if(typeof clipStop==='function')clipStop()
 if(rec){rec.onend=rec.onerror=rec.onresult=null;try{rec.abort()}catch{}rec=null}
}
// Customers and the player come in both sexes: a man's sound has the key 'joe:' + the sentence. show() clears it.
// 'kid:' is a child of the family: the woman's sound, played higher.
let speakAs=''
const kidPitch=1.18
function play(t=current,slow=false){
 halt()
 const clip=voice[speakAs+t]||voice[t]
 if(!clip)return
 const rate=slow?.73:s.speed,child=speakAs==='kid:'
 // In the Android app the voice goes through Web Audio (no audio focus taken); the web page keeps <audio>.
 if(window.TownAudio||child)return clipPlay(clip,rate,child?kidPitch:1)
 audio.src=clip
 audio.playbackRate=rate
 audio.play().catch(e=>{if(e.name!=='AbortError')msg('แตะปุ่มฟังอีกครั้งเพื่อเปิดเสียง')})
}
function ring(){
 try{
 ctx??=new AudioContext()
 ;[523,659,784,1047].forEach((freq,i)=>{
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.115
 o.frequency.value=freq;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.start(t);o.stop(t+.4)
 })
 }catch{}
}
function closePanel(){halt();panel.close();run=null}
panel.oncancel=()=>{halt();run=null}
panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}}
function show(icon,title,html,tag='',stage=false){
 panel.classList.remove('excursion','loveFull')
 pauseRegion();stopWalking()
 halt()
 speakAs=''
 panel.innerHTML='<div class="bar">'+pic(/^g\d$/.test(icon)?'gi'+icon.slice(1):icon)+'<h2 id="heading">'+title+'</h2>'+tag+'<button class="round" aria-label="ปิด" onclick="closePanel()">'+ico('close')+'</button></div>'+levelNote()+(stage?html:'<div class="pad">'+html+'</div>')
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function taskList(d=s.lv,onlyShops=false){
 return places.slice(0,onlyShops?3:4).map((p,i)=>'<button class="card row" onclick="go('+i+','+d+')">'+pic(i+4,'friend')+'<div><h3>'+p[0]+'</h3><div class="muted">'+(i===3?'ทดสอบฟัง พูด อ่าน พิมพ์':stories[d+1][i])+'</div></div>'+(cleared(i,d)?currency(cleared(i,d),13):i===3&&count()<3?pic(32,'inline'):ico('next'))+'</button>').join('')
}
function quests(d=s.lv){
 show(9,'ภารกิจ', '<button class="card row" onclick="dailyBoard()">'+pic(9,'inline')+'<div>ภารกิจวันนี้</div>'+(dailyPending()?'<span class="chip">เหลือ '+dailyPending()+'</span>':'<span class="chip">✓</span>')+ico('next')+'</button><button class="card row" onclick="companions()">'+pic(40,'inline')+'<div>ภารกิจลับ · สัตว์วิเศษ '+s.pets.length+'/4</div>'+ico('next')+'</button><div class="spread">'+[0,1,2].map(j=>'<button class="'+(d===j?'primary':'soft')+'" onclick="quests('+j+')" '+(j>s.lv?'disabled':'')+'>'+(j>s.lv?pic(32,'inline'):'')+' ขั้น '+(j+1)+'</button>').join('')+'</div><div class="spread"><h3>'+stories[0][d]+'</h3>'+currency(s.stars,13)+'</div><div class="stack">'+taskList(d)+'</div><small>ทำภารกิจทั้ง 3 ร้านให้ครบ แล้วไปโรงเรียนเพื่อผ่านด่าน • เล่นซ้ำเพื่อเก็บดาวเพิ่มได้</small>')
}
function overview(){
 show(8,'แผนที่เมือง','<h3>บทเรียนขั้น '+(s.lv+1)+' · '+stories[0][s.lv]+'</h3><p>แตะร้านหรือชาวเมืองเพื่อพูดคุย มองหาเครื่องหมาย ! เพื่อไปภารกิจแนะนำ ลองฟังเสียงแล้วตอบเป็นภาษาอังกฤษ</p><button class="primary" onclick="quests()">ดูภารกิจ '+count()+' / 3 '+ico('next')+'</button><button class="soft" onclick="closePanel()">สำรวจเมืองต่อ</button>')
}
function friends(){
 show(10,'ชาวเมือง','<button class="primary" onclick="townPhone()">โทรศัพท์ชาวเมือง</button>'+socialButton()+mailButton()+places.map((p,i)=>'<button class="row card" onclick="go('+i+')">'+pic(i+4,'friend')+'<div><h3>'+p[2]+' · '+p[1]+'</h3><small>'+p[3]+' · '+(heart(i)?p[4]:'ลองแวะไปทักทายสิ')+'</small><div class="hearts">'+[0,1,2].map(n=>pic(29,n<heart(i)?'':'dim')).join('')+'</div></div>'+ico('next')+'</button>').join('')+'<small>ได้หัวใจเมื่อผ่านภารกิจของเพื่อนแต่ละคนครั้งแรกในแต่ละระดับ</small>')
}
function storeMenu(){
 show(14,'กระเป๋าเหรียญ','<div class="center">'+currency()+' '+currency(s.stars,13)+'</div><button class="card row" onclick="closet()">'+pic(11,'friend')+'<div>เลือกชุดใหม่ '+(closetOpen()?'':lockTag(gates.closet))+'</div>'+ico('next')+'</button><button class="card row" onclick="housePlans()">'+pic(12,'friend')+'<div>ขยายบ้าน</div>'+ico('next')+'</button><button class="primary" onclick="jobsBoard()">ดูงานพิเศษ</button><button class="soft" onclick="decorShop()">ร้านของแต่งบ้าน</button><button class="soft" onclick="homeSavings()">เงินออมต่อเติมบ้าน</button><button class="soft" onclick="quests()">ทำภารกิจหาเหรียญ</button>')
}
function profile(){
 show(s.wear,'โปรไฟล์','<div class="spread"><h2>'+safe(s.name)+'</h2></div>'+levelProfile()+'<h3>บทเรียนขั้น '+(s.lv+1)+'</h3><div class="progress"><i style="--p:'+s.xp+'%"></i></div><small>ความคืบหน้าขั้นนี้ '+s.xp+'%</small><p>การฝึกตอนนี้ · '+(s.mode<0?'อัตโนมัติ · ':'')+modes[rank()]+'</p><div class="grid">'+['อ่าน','ฟัง','พูดผ่านไมค์','พิมพ์'].map((x,i)=>'<div class="card">'+x+'<h3>'+s.skills[i]+' ครั้ง</h3></div>').join('')+'</div><small>นับคำตอบที่ถูกต้อง • ผ่าน 3 ร้านได้ 75% และการสอบอีก 25% ของขั้นนี้'+(s.alt.length?'<br>ใช้โหมดทดแทนการพูดในด่าน '+s.alt.map(d=>d+1).join(', '):'')+'</small><button class="soft" onclick="settings()">แก้ไขชื่อและการฝึก</button>')
}
function settings(){
 show(15,'ตั้งค่า','<form class="stack" onsubmit="prefs(event)"><label>ชื่อเล่นในเกม (ภาษาอังกฤษ)<input id="nickname" maxlength="12" required pattern="[A-Za-z ]{1,12}" value="'+safe(s.name)+'"></label><label class="spread">เสียงบทพูดอัตโนมัติ <input type="checkbox" id="auto" '+(s.auto?'checked':'')+'></label><label class="spread">ความเร็วเสียง <select id="speed">'+[.75,.9,1,1.15].map(v=>'<option '+(s.speed===v?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></label><label class="spread">เพลงในเกม <input type="checkbox" id="musicOn" '+(s.music.on?'checked':'')+' onchange="musicPreview()"></label><label class="spread">ระดับเสียงเพลง <input type="range" id="musicVol" min="0" max="100" step="5" value="'+s.music.vol+'" oninput="musicPreview()"></label>'+musicNote2()+'<label class="spread">ระดับการฝึก<select id="mode">'+['ปรับอัตโนมัติ',...modes].map((v,i)=>'<option value="'+(i-1)+'" '+(s.mode===i-1?'selected':'')+'>'+v+'</option>').join('')+'</select></label><small>โหมดอัตโนมัติจะลดคำใบ้เมื่อคุณตอบถูกต่อเนื่อง และเพิ่มตัวช่วยเมื่อเริ่มติดขัด</small><button class="primary">บันทึก</button></form><small>'+(temp?'เบราว์เซอร์นี้ไม่อนุญาตให้บันทึกข้อมูล':'เกมบันทึกความคืบหน้าในเบราว์เซอร์นี้')+' • '+voicePrivacy()+' เกมไม่เก็บไฟล์เสียงของคุณ</small><a class="soft" style="text-decoration:none" href="./index.html" download="Lingo-Town-Adventure.html" id="download">ดาวน์โหลดเกม HTML พร้อมเสียง</a><button class="link" onclick="safetyInfo()">ข้อมูลส่วนตัวและการใช้ไมค์</button><button class="link" onclick="confirmReset()">เริ่มเกมใหม่</button><small class="version">'+versionText()+'</small>')
 $('.pad').insertAdjacentHTML('beforeend','<button class="soft" onclick="dailyBackup()">สำรองและกู้คืนเซฟ</button>')
 if(location.protocol==='file:'||window.TownVoice)$('#download').hidden=true
}
function prefs(e){
 e.preventDefault();let name=$('#nickname').value.trim()
 if(!name)return msg('ใส่ชื่อภาษาอังกฤษก่อนนะ')
 Object.assign(s,{name,auto:$('#auto').checked,speed:+$('#speed').value,mode:+$('#mode').value})
 s.music={on:$('#musicOn').checked,vol:+$('#musicVol').value}
 musicApply()
 save();map();closePanel();msg('บันทึกแล้ว')
}
function confirmReset(){
 show(15,'เริ่มเกมใหม่?','<p>เหรียญ ดาว ของสะสม และความคืบหน้าทุกด่านจะถูกลบจากเกมนี้</p><button class="soft" onclick="settings()">กลับไปตั้งค่า</button><button class="primary pink" onclick="resetGame()">ลบข้อมูลและเริ่มใหม่</button>')
}
function resetGame(){fairRun=null;jobDrafts.fill(null);s=JSON.parse(JSON.stringify(fresh));s.ready=false;useSex('f');save();closePanel();startScreen()}
function mix(list){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const norm=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
// {he} {He} {him} {his} stand for the player in the English lines of the NPCs, chosen by the sex picked at the start.
const pronouns=()=>s.sex==='m'?{he:'he',He:'He',him:'him',his:'his'}:{he:'she',He:'She',him:'her',his:'her'}
const speak=text=>{const p=pronouns();return text.replaceAll('{name}',s.name).replace(/\{(he|He|him|his)\}/g,(_,k)=>p[k])}
const lines=t=>speak(t).split('|')
function go(i,d=s.lv){
 if(i===4)return home()
 if(d>s.lv)return
 if(i===3&&[0,1,2].some(j=>!cleared(j,d)))return show(32,'ทดสอบที่โรงเรียน','<div class="title">'+pic(7,'tryon')+'<h3>ทำภารกิจครบ 3 ร้านก่อนนะ</h3></div><div class="stack">'+taskList(d,true)+'</div>')
 run={i,d,k:0,errors:0,miss:0,history:[],answered:false,usedAlt:false,idx:0,order:mix([0,1,2]),difficulty:rank()}
 if(i===3)return show(31,'ทดสอบขั้น '+(d+1),'<div class="title">'+pic(7,'tryon')+'<h3>พร้อมสอบกับ Mr. Leo ไหม?</h3></div><div class="card">อ่านเรื่องสั้น • ฟังจับใจความ • พูดตาม • พิมพ์ตามเสียง</div><small>ทำให้ถูกครบ 4 ข้อเพื่อผ่านด่าน ลองใหม่ได้ทุกข้อ หากไม่มีไมค์ สามารถเลือกแบบฝึกทดแทนได้</small><button class="primary" onclick="test()">เริ่มทดสอบ</button>')
 chat()
}
function stage(html,step,title){
 let {i,d}=run,p=places[i]
 show([20,30,27,31][i],title||p[0],'<div class="stage" style="background-image:url('+art['room'+i]+')"><span class="stageGuy">'+pic(4+i)+'<b>'+p[2]+'</b></span><span class="stageGuy">'+worn()+'<b>'+safe(s.name)+'</b></span></div><div class="chat">'+html+'</div>','<span class="chip">ขั้น '+(d+1)+' · '+step+'</span>',true)
}
function translateBtn(th){
 return '<button onclick="toggleThai(this)">ดูคำแปล</button></div><div hidden class="muted" id="translation">'+safe(th)+'</div>'
}
function toggleThai(btn){
 let t=$('#translation');t.hidden=!t.hidden;btn.textContent=t.hidden?'ดูคำแปล':'ซ่อนคำแปล'
}
function bubble(q,th,canPlay=true){
 current=q
 return '<div class="bubble"><p class="english" lang="en">'+safe(q)+'</p><div class="actions">'+(canPlay?'<button onclick="play()">'+ico('play')+' ฟังอีกครั้ง</button><button onclick="play(current,true)">ฟังช้า</button>':'')+translateBtn(th)+'</div>'
}
const warning='<div class="note" id="warning" role="status"></div>'
const replay='<button class="song" onclick="play()">'+pic(35,'inline')+' ฟังอีกครั้ง '+ico('play')+'</button>'
function form(placeholder,fn,mic=true){
 return '<form class="entry" onsubmit="event.preventDefault();'+fn+'(this.reply.value)"><input name="reply" id="reply" required autocomplete="off" autocapitalize="sentences" maxlength="150" aria-label="'+placeholder+'" placeholder="'+placeholder+'">'+(mic?'<button class="round" aria-label="พูดตอบ" type="button" onclick="record(false)">'+ico('mic')+'</button>':'')+'<button class="primary" aria-label="ส่งคำตอบ">'+ico('send')+'</button></form>'
}
