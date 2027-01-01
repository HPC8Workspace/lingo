const pets=[
 ['Mochi','แมวเมฆ','เสียงเหมียวข้างน้ำพุ',[0,2],'I need a place to sit near the fountain. Where should I go?','อยากได้ที่นั่งใกล้น้ำพุ ไปที่ไหนดีนะ',2, 'You found me! Let’s explore together.','เจอฉันแล้ว ออกสำรวจด้วยกันเถอะ'],
 ['Lumi','มังกรแสงดาว','จดหมายใต้แสงดาว',[1,3],'I have a letter for you. Where should I put it?','ฉันมีจดหมายมาให้ ควรใส่ไว้ที่ไหนนะ',1,'Here’s your letter. Can I come with you?','นี่จดหมายของคุณ ให้ฉันไปด้วยนะ'],
 ['Pip','กระต่ายใบไม้','รอยเท้าริมธาร',[4,5],'A duck can swim, but I can’t. What can I use to cross the river?','เป็ดว่ายน้ำได้ แต่ฉันว่ายไม่ได้ ใช้อะไรข้ามแม่น้ำดีนะ',4,'Thanks for showing me the way!','ขอบคุณที่ช่วยบอกทางนะ']
]

const portrait=matchMedia('(max-aspect-ratio:9/10)')
// paved junctions and short paths to interactive objects
const points=[
 [50,76,50,70],[50,66,50,63],[50,59,50,56],[40,53,38,51],[60,53,61,51],[42,46,43,45],[58,46,57,45],[50,40,50,38],
 [28,42,27,47],[73,42,74,47],[73,68,71,72],[50,36,50,35],[29,74,27,70],
 [37,73,35,71],[27,80,26,77],[50,82,50,84],[50,55,50,53],[40,58,36,58],[59,59,64,58],[52,49,54,49],
 [50,77.4,50,75],[50,79,50,79],[34,49,34,48],[66,49,66,48],[55,74,55,73],[45,74,45,73]]
const roads=[[0,20,21,15],[0,1,2,16],[2,17,3,5,7,6,4,18,2],[3,22,8],[4,23,9],[7,11],[18,10],[17,13,12,14],[0,25,13],[0,24,10],[16,17],[16,18]]
const targets=[16,13,5,18,15,14]
const markers=[[50,46,50,48],[34,67,35,63],[40.8,40.5,17,52],[63.8,51,67,54],[45.2,81,44,77],[22,87,17,77.5]]
const secrets=[[59,52,60,52],[37,64,35,60],[36,80,32,79]]
const secretNodes=[4,17,13]
const unlocked=j=>j>=0&&j<3&&pets[j][3].every(x=>s.book.includes(x))
const pending=j=>unlocked(j)&&!s.pets.includes(j)
const xyTrail=v=>portrait.matches?v.slice(2):v.slice(0,2)
const pinStyle=([x,y,mx,my])=>'--x:'+x+'%;--y:'+y+'%;--mx:'+mx+'%;--my:'+my+'%'
function dockHTML(){
 return '<nav class="dock cream">'+['สมุดศัพท์','ภารกิจ','คู่ใจ','ชาวเมือง','แต่งตัว','บ้าน'].map((t,i)=>'<button onclick="'+['notebook','quests','companions','friends','closet','home'][i]+'()">'+pic([31,9,s.pal<0?40:petArt(s.pal),10,11,12][i])+t+(i===4&&!closetOpen()?'<span class="dockLock" role="img" aria-label="ปลดล็อกที่ Lv '+gates.closet+'">'+pic(32)+'</span>':'')+((i===2&&pets.some((_,j)=>pending(j))||i===1&&dailyPending()>0||i===3&&mailReady())?'<span class="dot"></span>':'')+'</button>').join('')+'</nav>'
}
let frame,mode=false,heroPos,petPos,dest=-1
function put(el,p){if(!el)return;el.style.left=p[0]+'%';el.style.top=p[1]+'%'}
function stopWalking(){
 cancelAnimationFrame(frame);dest=-1
 if(mode){mode=false;put($('.main'),xyTrail(points[s.where]));restPet()}
}
function restPet(){
 let [x,y]=xyTrail(points[s.where]);if(s.where===4)y+=5;petPos=[x+(x>55?-1:1)*(portrait.matches?9:5),y+.4];put($('.follower'),petPos)
}
function map(){
 endRegion();clearHouse()
 stopWalking();paint();addTravel()
 let tile=$('.map')
 tile.insertAdjacentHTML('beforeend',markers.map((p,j)=>'<button aria-label="สำรวจจุดที่ '+(j+1)+'" class="beacon '+(s.book.includes(j)?'found':'')+'" style="'+pinStyle(p)+'" onclick="explore('+j+')"><span></span></button>').join('')+
 secrets.map((p,j)=>pending(j)?'<button class="beacon mystery" aria-label="ตามเสียงปริศนา '+(j+1)+'" style="'+pinStyle(p)+'" onclick="seek('+j+')"><span>?</span></button>':'').join('')+
 mochiPin()+(s.pal>=0?'<span class="person follower">'+pic(petArt(s.pal))+'</span>':''))
 if(!s.book.length&&!s.met.length)world.insertAdjacentHTML('beforeend','<button class="trailtip cream" onclick="explore(0)">แตะประกายสีทองเพื่อเดินสำรวจ</button>')
 heroPos=xyTrail(points[s.where]);put($('.main'),heroPos);restPet()
 paintSeason()
 tile.addEventListener('click',evt=>{
 if(evt.target.closest('button'))return
 const rect=tile.getBoundingClientRect()
 let x=evt.clientX-rect.x,y=evt.clientY-rect.y
 let near=0,min=Infinity
 points.forEach((pt,j)=>{if(j===19)return;let [a,b]=xyTrail(pt),d=Math.hypot(a*rect.width/100-x,b*rect.height/100-y);if(d<min){near=j;min=d}})
 // A tap on the ground only walks. Nodes 8-12 are doors: a place opens from its building, sign or friend, so that
 // a tap that just misses a word sparkle does not throw the player into a shop.
 walkTo(near,()=>{if(near<8||near>12)arrival(near)})
 })
}
portrait.onchange=()=>{if(!indoors&&!region)map()}
function arrival(node){
 if(node===12)return home()
 if(node>=8&&node<=11)return journey(node-4)
 let j=secretNodes.indexOf(node)
 if(j>=0&&pending(j))return meetPet(j)
 j=targets.indexOf(node)
 if(j>=0&&!s.book.includes(j))wordPage(j)
}
function route(start,end){
 const open=[[start]],seen=new Set([start])
 while(open.length){
 let path=open.shift(),node=path.at(-1)
 if(node===end)return path.slice(1)
 roads.forEach(line=>{
 let n=line.indexOf(node)
 if(n<0)return
 for(let v of [line[n-1],line[n+1]])if(v!==undefined&&!seen.has(v)){seen.add(v);open.push([...path,v])}
 })
 }
 return []
}
function walkTo(node,done){
 if(panel.open)closePanel()
 clearTimeout(timer);toast.hidePopover?.();toast.hidden=true
 $('.trailtip')?.remove()
 cancelAnimationFrame(frame)
 const player=$('.main'),pal=$('.follower'),rect=$('.map').getBoundingClientRect()
 const via=route(s.where,node)
 if(!mode)heroPos=xyTrail(points[s.where])
 if(mode)via.unshift(s.where)
 mode=true;dest=node
 const speed=matchMedia('(prefers-reduced-motion:reduce)').matches?50000:Math.max(rect.width,rect.height)*.31
 let clock=performance.now(),foot=0,lastStep=0
 function step(t){
 let delta=Math.min(.06,Math.max(0,(t-clock)/1000));clock=t
 if(via.length){
 let [a,b]=xyTrail(points[via[0]]),dx=a-heroPos[0],dy=b-heroPos[1]
 let dist=Math.hypot(dx*rect.width,dy*rect.height)/100
 let f=dist?Math.min(1,speed*delta/dist):1
 heroPos=[heroPos[0]+dx*f,heroPos[1]+dy*f]
 if(f===1)s.where=via.shift()
 put(player,heroPos)
 if(t-lastStep>155&&speed<50000&&dist>3){lastStep=t;foot++;let mark=document.createElement('i');mark.className='stepstone';let dir=Math.atan2(dy*rect.height,dx*rect.width);let offset=(foot%2?1:-1)*rect.height*.009;mark.style.rotate=(dir+Math.PI/2)+'rad';put(mark,[heroPos[0]+Math.sin(dir)*offset*100/rect.width,heroPos[1]-Math.cos(dir)*offset*100/rect.height]);player.parentElement.append(mark);setTimeout(()=>mark.remove(),1000)}
 if(pal){petPos=petPos.map((v,i)=>v+(heroPos[i]-v)*Math.min(1,delta*4.1));put(pal,petPos)}
 frame=requestAnimationFrame(step);return
 }
 mode=false;dest=-1;s.where=node;save();restPet();done?.()
 }
 frame=requestAnimationFrame(step)
}
document.addEventListener('keydown',e=>{
 if(region||indoors||panel.open||e.ctrlKey||e.metaKey||e.altKey)return
 let direction=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
 if(direction<0)direction=['a','w','d','s'].indexOf(e.key.toLowerCase())
 if(direction<0)return
 e.preventDefault()
 if(mode)return
 let adjacent=points.map((p,j)=>j).filter(j=>route(s.where,j).length===1)
 let max=.1,choose=null
 adjacent.forEach(j=>{
 let [dx,dy]=xyTrail(points[j]).map((v,i)=>v-heroPos[i])
 let score=[-dx,-dy,dx,dy][direction]/Math.hypot(dx,dy)
 if(score>max){max=score;choose=j}
 })
 if(choose!==null)walkTo(choose,()=>arrival(choose))
})
function visit(i){walkTo(8+i,()=>i===4?home():journey(i+4))}
// Tapping a friend talks to them where they stand; only the building or its sign goes inside.
function greet(i){walkTo(8+i,()=>{
 const visitor=dailyVisitor(i)
 if(visitor<0)return go(i)
 dailyMeet(visitor,i)
 if(i===0)dailySurprise()
})}
function explore(j){if(j>=6)return journey(Math.floor((j-6)/3));walkTo(targets[j],()=>wordPage(j))}
function seek(j){walkTo(secretNodes[j],()=>meetPet(j))}
function wordPage(j){
 let [name,th,line,thai]=words[j],owned=s.book.includes(j)
 if(!owned&&!s.met.includes(j)){s.met.push(j);save()}
 let body='<div class="title">'+pic(wordArt(j),'wordart')+'<h2 lang="en">'+name+'</h2><div class="center"><button class="link" onclick="play(words['+j+'][0])">'+ico('play')+' ฟังคำศัพท์</button><button class="link" onclick="this.textContent=words['+j+'][1]">ดูความหมาย</button></div></div>'
 body+=bubble(line,thai)
 body+=owned?'<button class="primary" onclick="notebook()">เปิดสมุดศัพท์</button>':'<button class="primary" onclick="learn('+j+')">เก็บลงสมุดศัพท์ '+currency('+10')+'</button>'
 show(31,owned?'ทบทวนคำศัพท์':'พบคำศัพท์ใหม่',body,'<span class="chip">'+s.book.length+' / 18</span>')
 if(s.auto)play()
}
function learn(j){
 if(j>=6)return travelLearn(j)
 if(s.book.includes(j))return
 s.book.push(j);s.coins+=10
 save();map();ring()
 let n=pets.findIndex(p=>p[3]?.includes(j))
 if(pending(n))return show(34,'ได้ยินเสียงปริศนา!','<div class="title">'+pic(40+n,'wordart sneak')+'<h2>'+pets[n][2]+'</h2></div><p>มีเสียงเล็ก ๆ ดังมาจากพุ่มไม้ ลองเดินตามเครื่องหมายคำถามสีม่วงไปดูกัน</p><button class="primary" onclick="seek('+n+')">ตามเสียงไป</button><button class="soft" onclick="closePanel()">สำรวจต่อเอง</button>')
 let other=pets[n][3].find(x=>x!==j)
 closePanel();msg('เก็บ '+words[j][0]+' แล้ว • ลองเดินไปดู'+words[other][1])
}
function notebook(){
 show(31,'สมุดศัพท์',vocabButton()+reviewButton()+bookButton()+'<p>แตะประกายสีทองเพื่อเดินไปเก็บคำศัพท์ หรือแตะภาพในสมุดเพื่อทบทวน</p><div class="wordbook">'+words.map(([en],j)=>{
 let has=s.book.includes(j)
 return '<button class="card" onclick="'+(has?'wordPage':'explore')+'('+j+')">'+pic(wordArt(j),has?'':'sneak')+'<b>'+(has?en:'เดินไปดู')+'</b></button>'
 }).join('')+'</div>' +'<button class="soft" onclick="companions()">ดูเบาะแสสัตว์วิเศษ</button><small>แตะทางเดินหรือใช้ปุ่มลูกศร / WASD เดินตามทางในเมือง</small>','<span class="chip">'+s.book.length+' / 18</span>')
}
function companions(){
 show(s.pal<0?40:petArt(s.pal),'สัตว์คู่ใจ','<button class="primary" onclick="palJournal()">สมุดคู่ใจ</button>'+careButton()+pets.slice(0,3).map(([n,t,q,pair],j)=>{
 let has=s.pets.includes(j),ready=unlocked(j),need=pair.find(x=>!s.book.includes(x))
 return '<button class="card trailcard '+(s.pal===j?'equipped':'')+'" onclick="'+(has?'petRoom('+j+')':ready?'seek('+j+')':'explore('+need+')')+'">'+pic(petArt(j),has?'':'sneak')+'<div><b>'+(has?n+' · '+t:q)+'</b><small>'+(has?(s.pal===j?'กำลังเดินด้วยกัน':'ชวนเดินด้วยกัน'):ready?'ตามเสียงปริศนาไป':pair.map(x=>(s.book.includes(x)?'✓ ':'')+words[x][1]).join(' + '))+'</small></div>'+ico('next')+'</button>'
 }).join('')+(s.pets.includes(3)?'<button class="card trailcard palMapleRow" onclick="petRoom(3)">'+pic(petArt(3))+'<div><b>Maple · จิ้งจอกใบไม้</b><small>ช่วยหาใบสะระแหน่</small></div>'+ico('next')+'</button>':palProgress().egg?'<button class="card trailcard" onclick="eggRoom()">'+pic('palEgg')+'<b>ดูแลไข่ใบไม้</b></button>':'<button class="card trailcard" onclick="palJournal()">'+pic('palEgg')+'<div><b>ไข่ใบไม้</b><small>ตาม Lumi ไปที่ถ้ำประกายดาว</small></div></button>')+'<small>เก็บคำศัพท์เป็นคู่เพื่อเปิดภารกิจลับ แล้วช่วยสัตว์วิเศษแก้ปริศนา</small>'+(s.pal>=0?'<button class="soft" onclick="setPal(-1)">ให้เพื่อนพักที่บ้าน</button>':'')+'<button class="primary" onclick="notebook()">เปิดสมุดศัพท์</button>', '<span class="chip">'+s.pets.length+' / 4</span>')
}
function setPal(j){if(j>=0&&!s.pets.includes(j))return;s.pal=j;save();closePanel();relocatePal();msg(j<0?'เพื่อนกลับบ้านแล้ว':pets[j][0]+' จะเดินไปด้วยกัน')}
let puzzle
function options(list,showNames){
 return '<div class="trailchoice">'+mix(list).map(j=>'<button class="card" aria-label="'+words[j][0]+'" onclick="solve('+j+')">'+pic(wordArt(j))+(showNames?'<b>'+words[j][0]+'</b>':'')+'</button>').join('')+'</div>'
}
function meetPet(j){
 if(!pending(j))return
 let p=pets[j],choices=[...p[3],mix([0,1,2,3,4,5].filter(x=>!p[3].includes(x)))[0]]
 puzzle={pet:j,right:p[6]}
 show(34,'ภารกิจลับ','<div class="title">'+pic(40+j,'wordart')+'<h3>'+p[2]+'</h3></div>'+bubble(p[4],p[5])+'<small>เลือกสิ่งที่เพื่อนกำลังตามหา</small>'+options(choices,rank()<2)+warning)
 if(s.auto)play()
}
function review(){
 let j=mix(s.missed.filter(k=>s.book.includes(k)))[0]??mix(s.book)[0],a=[j,...mix(s.book.filter(v=>v!==j)).slice(0,2)]
 puzzle={pet:-1,right:j}
 current=words[j][0]
 show(35,'ฟังแล้วเลือกภาพ',replay+options(a,false)+warning+'<button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>')
 play()
}
function solve(v){
 if(!puzzle)return
 let {pet:j,right,trip}=puzzle
 if(right!==v){puzzle.miss=true;if(!s.missed.includes(right)){s.missed.push(right);save()}if(right<words.length&&s.book.includes(right))bookMiss('w:'+right);$('#warning').textContent='ลองอีกครั้งนะ • '+words[v][0]+' เป็นคำอื่น';play();return}
 practised(j<0?1:0,!puzzle.miss)
 puzzle=null;s.missed=s.missed.filter(k=>k!==v)
 if(trip!==undefined)return stamp(trip)
 if(j<0){
 let w=words[right],first=!s.practiced.includes(right)
 if(first){s.practiced.push(right);s.coins+=5}
 s.skills[1]++;save();map()
 show(33,'ตอบถูกแล้ว!', '<div class="title">'+pic(wordArt(right),'wordart')+'<h2>'+w[0]+'</h2>'+(first?currency('+5'):'')+'</div>'+bubble(w[2],w[3])+'<button class="primary" onclick="review()">ฟังคำต่อไป</button><button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>')
 if(s.auto)play()
 return
 }
 if(!pending(j))return
 let p=pets[j];s.pets.push(j);s.pal=j;s.stars++;s.coins+=30
 save();map();ring()
 show(29,'ได้เพื่อนใหม่!','<div class="title">'+pic(40+j,'wordart')+'<h2>'+p[0]+' · '+p[1]+'</h2></div>'+bubble(p[7],p[8])+'<div class="center">'+currency('+1',13)+currency('+30')+'</div><button class="primary" onclick="closePanel()">ออกเดินทางด้วยกัน</button><button class="soft" onclick="companions()">ดูสัตว์คู่ใจ</button>')
 if(s.auto)play()
}

