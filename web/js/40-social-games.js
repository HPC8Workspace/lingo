function social(){
 love()
 show(29,'เพื่อนต่างเมือง',`<div class="grid suitors">${lovers.map((_,d)=>loveCard(d)).join('')}</div>
 <small>คุยวันนี้ ช่วยหาของ หรือให้ดอกไม้ ได้ความสนิทคนละ 1 แต้มต่อวัน จะเป็นเพื่อนหรือคนรักก็ได้</small>${familyLink()}<button class="soft" onclick="loveAlbum()">สมุดภาพ</button>${backFun}`)
}
const loveMeter=d=>`<span class="loveMeter">${[0,1,2,3,4].map(i=>pic(29,i>=loveHearts(d)?'dim':'')).join('')}${s.love?.adult&&s.dates.includes(d)?' ✓':''}</span>`
const couple=(d,evening=false)=>`<div class="stage duoScene ${evening?'evening':''}" style="background-image:url(${art['place'+d%4]})"><span class="stageGuy">${pic(lovers[d].art)}<b>${lovers[d].name}</b></span>${evening?pic(29,'floatingLove'):''}<span class="stageGuy">${worn()}<b>${safe(s.name)}</b></span></div>`
// The sweet talk and the date of V0.21 (the four men) are on the partner path only, and give no hearts.
function meet(d){
 const p=lovers[d],l=love(),hearts=l.hearts[d],sweet=d<4&&loveRomance(d),ready=hearts>=4
 show(p.art,p.name+' · '+p.job,`${couple(d)}<div class="spread">${loveMeter(d)}<b>${lovePartner(d)?loveTitle(d):sweet&&l.partner<0&&s.dates.includes(d)?'คนพิเศษ':ready?'สนิทกันแล้ว':hearts?'เพื่อนใหม่':'เพิ่งรู้จักกัน'}</b></div>
 <small class="title">อายุ ${p.age} ปี · ${trips[d%4][0]}</small>${loveWarmBar(d)}
 ${weddingButton(d)}${loveChapterButton(d)}<button class="primary" onclick="loveTalk(${d})">คุยวันนี้${loveFree(d)?'':' · ฝึก'}</button>${lovePaths(d)}
 <div class="duos"><button class="soft" onclick="lost(${d})">${pic(p.item,'inline')} ${s.returned.includes(d)?'หาของอีกครั้ง':'ตามหาของ'}</button>
 ${sweet?`<button class="soft" onclick="flirt(${d})">ชวนคุยแบบหวาน</button>`:''}</div>
 <button class="card row" onclick="${s.bouquet?'giveFlowers':'arrange'}(${d})">${pic(p.flower,'friend')}<div>${s.bouquet?'มอบช่อดอกไม้':'จัดช่อดอกไม้ให้ '+p.name}<br><small>ดอกไม้โปรด · ${flowerNames[p.flower-26]}</small></div>${ico('next')}</button>
 ${sweet?`<button class="primary pink" onclick="flirt(${d},3)" ${ready?'':'disabled'}>${ready?(s.dates.includes(d)?'เดตอีกครั้ง':'ชวนไปเดต')+' · '+locals[d][5]:'ชวนไปเดตเมื่อครบ 4 หัวใจ'}</button>`:''}
 <div class="duos"><button class="soft" onclick="${['race()','gather()','arrange(2)','coloring()'][d%4]}">${['วิ่งแข่ง','เก็บดอกไม้','จัดดอกไม้','ระบายสี'][d%4]}</button><button class="soft" onclick="vocab(${d%4})">ศัพท์ที่นี่</button></div>
 ${region&&!region.shop&&region.d===d&&s.stamps.includes(mark(d))?`<button class="soft" onclick="challenge(${d})">ทำภารกิจอีกครั้ง</button>`:''}
 <div class="duos"><button class="soft" onclick="journey(${d%4})">ไป${trips[d%4][0]}</button><button class="soft" onclick="social()">ดูเพื่อนทุกคน</button></div>`)
}
function flirt(d,phase=0){
 const npc=locals[d],date=phase>=3
 if(d>3||!loveRomance(d)||date&&loveHearts(d)<4)return
 let q=npc[6+phase]
 if(phase===1||phase===2)q=q.slice(1)
 if(phase===4&&!s.dates.includes(d)){s.dates.push(d);save();ring()}
 show(29,date?npc[5]:npc[0],couple(d,date)+bubble(...q)+
 (phase===0?`${[1,2].map(i=>`<button class="soft" onclick="flirt(${d},${i})">${npc[i+6][0]}</button>`).join('')}`:
 phase===3?`<button class="primary pink" onclick="flirt(${d},4)">Yes, I'd love to!</button>`:'')+goBack(d,phase===3?'ไว้คราวหน้านะ':'กลับไปคุยต่อ'))
 if(s.auto)play()
}
function giveFlowers(d){
 if(!s.bouquet)return arrange(d)
 show(29,'ช่อดอกไม้ให้ '+lovers[d].name,bunchHTML(s.bouquet)+giveButtons('flowers',`deliver(${d}`)+goBack(d))
}
function deliver(d,said){
 if(!s.bouquet)return
 if(said!==loveGive.flowers[0])return giveWrong()
 s.bouquet=null
 const before=love().hearts[d],point=loveWarm(d)
 save();ring();meet(d)
 msg('ขอบคุณสำหรับดอกไม้นะ! '+(love().hearts[d]>before?'+1 ♥':point&&before<loveMax?'+1 ความสนิท':'♥'))
}
function lostList(){
 show(37,'ตามหาของ',lovers.map((p,d)=>`<button class="card row" onclick="lost(${d})">${pic(p.art,'friend')}<div><h3>${p.name} · ${p.itemName}</h3><small>${trips[d%4][0]}${s.returned.includes(d)?' · เคยช่วยแล้ว':''}</small></div>${pic(p.item,'friend')}</button>`).join('')+backFun)
}
function lost(d){
 const {name,art:face,item:it,itemName:n}=lovers[d],spots=mix([it,...mix([20,21,22,24,25,26,27,28,31,34,35,44,46,48,50,54,56,60].filter(k=>k!==it)).slice(0,11)])
 show(face,'ช่วย '+name,`<div class="center">${pic(it,'inline')} หา${n}ที่${trips[d%4][0]}</div>
 <div class="hiddenScene" style="background-image:url(${art['place'+d%4]})">${spots.map((k,i)=>`<button class="findIt" style="left:${11+25*(i%4)+Math.random()*5}%;top:${15+31*Math.floor(i/4)+Math.random()*6}%;rotate:${Math.random()*42-21}deg" onclick="${k===it?'foundItem('+d+')':"this.disabled=true;msg('ลองหาตรงอื่นดูนะ')"}" aria-label="สำรวจจุด ${i+1}">${pic(k)}</button>`).join('')}</div>
 <button class="soft" onclick="$('.findIt[onclick^=foundItem]').classList.add('helpMe')">ขอคำใบ้</button>${goBack(d)}`)
}
function foundItem(d){
 const {name,item,itemName}=lovers[d]
 show(33,'หาเจอแล้ว!',`<div class="title">${pic(item,'quizArt')}<h3>${itemName}ของ ${name}</h3></div>`+giveButtons('found',`returnLost(${d}`))
}
// The first return to each of the four men still pays 25 coins, as before.
function returnLost(d,said){
 if(said!==loveGive.found[0])return giveWrong()
 const first=d<4&&!s.returned.includes(d),before=love().hearts[d]
 if(first)s.returned.push(d)
 const point=loveWarm(d)
 prize(2,first?25:8,'ส่งคืนเรียบร้อย',couple(d)+`<div class="center">${loveMeter(d)} ${love().hearts[d]>before?'+1 ♥':point&&before<loveMax?'+1 ความสนิท':''}</div>${goBack(d)}`,'lostList()')
}


// The runner advances at a steady base speed. A timed tap in the green zone boosts one stride.
let sprint=null
function race(){
 sprint=null
 show('g0','วิ่งแข่งริมทะเล',`<div class="track" style="background-image:url(${art.place0})"><div class="finish"></div>${pic('g0','runner rival')}${worn('runner us')}</div>
 <div class="spread"><b id="meters">100 เมตร · แข่งกับ Kai</b><small id="clockRun">${s.best?'สถิติ '+s.best+' วิ':'พร้อมไหม?'}</small></div>
 <div class="pace"><i></i></div><button id="dash" class="primary" onclick="dash()">เริ่มวิ่ง</button>
 <small class="title">แตะเร่งฝีเท้าหรือกด Space ตอนขีดอยู่ในแถบสีเขียว เพื่อแซง Kai</small>${backFun}`)
}
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&panel.open&&$('#dash')&&!e.altKey){
  e.preventDefault();if(!e.repeat)dash()
 }
})
function dash(){
 if(!sprint){
  const r=sprint={time:0,last:performance.now(),burst:0,boost:0,marker:0,cool:0,btn:$('#dash'),user:$('.us'),kai:$('.rival'),needle:$('.pace i')}
  r.btn.textContent='เร่งฝีเท้า!'
  r.user.parentElement.classList.add('running')
  requestAnimationFrame(t=>stride(r,t));return
 }
 const r=sprint
 if(r.cool>r.time)return
 const ok=Math.abs(r.marker-.5)<.185
 r.cool=r.time+.46;r.burst+=ok?8:0
 r.btn.textContent=ok?'เยี่ยม! +8 เมตร':'ลองอีกที'
 r.btn.classList.toggle('pink',!ok)
}
function stride(r,t){
 if(sprint!==r||!panel.open||!r.btn.isConnected)return
 r.time+=Math.min(.12,Math.max(0,(t-r.last)/1000));r.last=t
 r.marker=1-Math.abs((r.time*1.18)%2-1)
 r.needle.style.left=r.marker*100+'%'
 if(r.cool<r.time&&r.btn.textContent!=='เร่งฝีเท้า!'){r.btn.textContent='เร่งฝีเท้า!';r.btn.classList.remove('pink')}
 r.boost+=(r.burst-r.boost)*.14
 const me=r.time*6+r.boost,kai=r.time*10
 r.user.style.left=9+me*.81+'%';r.kai.style.left=9+kai*.81+'%'
 $('#meters').textContent='คุณ '+Math.min(100,Math.floor(me))+' ม. · Kai '+Math.min(100,Math.floor(kai))+' ม.'
 $('#clockRun').textContent=r.time.toFixed(1)+' วิ'
 if(Math.max(me,kai)<100)return requestAnimationFrame(now=>stride(r,now))
 sprint=null
 if(me>=100){
  const result=+r.time.toFixed(2)
  s.best=Math.min(s.best||99,result)
  prize(0,35,'ชนะการแข่งขัน!',`<div class="title">${worn('quizArt')}<h3>100 เมตร · ${result} วินาที</h3><p>สถิติดีที่สุด ${s.best} วินาที</p></div>`,'race()')
 }else show('g0','Kai เข้าเส้นชัยก่อน',`<div class="title">${pic('g0','quizArt')}<p>คุณวิ่งได้ ${Math.floor(me)} เมตร ลองกดให้ตรงสีเขียว 6 ครั้งนะ</p></div><button class="primary" onclick="race()">แข่งอีกครั้ง</button>${backFun}`)
}
let order
function gather(){
 const need=mix([2,3,1+Math.floor(Math.random()*3)])
 order={need,got:[0,0,0],cells:mix([26,27,28,26,27,28,26,27,28,26,27,28])}
 show(26,'เก็บดอกไม้ตามสั่ง',`<div class="center">ตะกร้าของ Finn · เก็บให้ครบตามจำนวน</div>
 <div class="orderSlip">${need.map((n,j)=>`<span>${pic(26+j)}<b id="amount${j}">0/${n}</b></span>`).join('')}</div>
 <div class="garden">${order.cells.map((k,i)=>`<button aria-label="เก็บ${flowerNames[k-26]}" onclick="pluck(this,${k-26})">${pic(k)}</button>`).join('')}</div>
 ${s.pal===2?`<button id="pipHelp" class="soft" onclick="pipFlower()" ${palProgress().pipDay===today()?'disabled':''}>${palProgress().pipDay===today()?'Pip ช่วยเก็บแล้ววันนี้':'ให้ Pip ช่วยเก็บหนึ่งดอก'}</button>`:''}
 <button id="ship" class="primary" onclick="shipBasket()" disabled>ส่งตะกร้าให้ Finn</button>${backFun}`)
}
function pluck(btn,j){
 if(order.got[j]===order.need[j])return msg(flowerNames[j]+' ครบแล้ว ลองเก็บดอกอื่นนะ')
 btn.disabled=true;order.got[j]++
 const label=$('#amount'+j)
 label.textContent=order.got[j]+'/'+order.need[j]
 if(order.got[j]===order.need[j])label.parentElement.classList.add('full')
 $('#ship').disabled=!order.got.every((n,i)=>n===order.need[i])
}
function shipBasket(){
 if(!order||$('#ship').disabled)return
 order=null
 prize(1,20,'เก็บดอกไม้ครบแล้ว',`<div class="title">${pic('g1','quizArt')}<p>ขอบคุณนะ! มาลองจัดช่อดอกไม้กันไหม</p></div><button class="soft" onclick="arrange(1)">จัดดอกไม้ให้ Finn</button>`,'gather()')
}
const ribbons=['#e26982','#70bea1','#8780cf','#f6af4f']
let bunch
function bunchHTML(b,editing=false){
 return `<div class="florals" style="--tie:${ribbons[b.tie]}">
 <div class="paperCone"></div>${b.flowers.map((k,j)=>`<button style="--r:${[0,-30,30,-14,14][j]}deg" class="bloom b${j}" ${editing?`onclick="popBud(${j})" aria-label="เอาดอกที่ ${j+1} ออก"`:'disabled'}>${pic(k)}</button>`).join('')}
 <svg class="tie" viewBox="0 0 148 96" fill="var(--tie)" stroke="#843a3b55" stroke-width="2"><path d="M72 22L19 80L47 76L52 92L83 28L110 93L114 72L137 78L82 20Z"/><path d="M74 28C9 -13 2 3 6 28S21 66 74 37C132 73 138 57 142 28S136 -9 74 28Z"/><path d="M18 15Q29 9 52 24M96 24Q114 13 129 16" stroke="#fffeeb85" fill="none" stroke-width="4" stroke-linecap="round"/><rect x="59" y="15" width="30" height="33" rx="12"/></svg></div>`
}
function arrange(d=-1){
 bunch={d,tie:0,flowers:[]}
 drawBunch()
}
function drawBunch(){
 const {d,flowers,tie}=bunch
 show(28,'จัดช่อดอกไม้',`<div class="spread"><b>${d>=0?locals[d][0]+' ชอบ'+flowerNames[locals[d][4]-26]:'เลือกดอกไม้แล้วผูกโบ'} </b><span class="chip">${flowers.length}/5 ดอก</span></div>
 ${bunchHTML(bunch,true)}
 <div class="orderSlip buds">${flowerNames.map((n,i)=>`<button onclick="addBud(${26+i})">${pic(i+26)} ${n}</button>`).join('')}</div>
 <div class="center">สีโบ <div class="paints">${ribbons.map((c,i)=>`<button style="background:${c}" aria-label="โบสี${['ชมพู','เขียว','ม่วง','ส้ม'][i]}" aria-pressed="${i===tie}" onclick="bunch.tie=${i};drawBunch()"></button>`).join('')}</div></div>
 <button class="primary" onclick="wrapBunch()" ${flowers.length===5?'':'disabled'}>${s.bouquet?'เก็บแทนช่อเดิม':'เก็บช่อดอกไม้'}</button>
 <small class="title">แตะดอกไม้ในช่อเพื่อเอาออก · พกได้ครั้งละ 1 ช่อ</small>${d>=0?goBack(d):s.bouquet?'<button class="soft" onclick="social()">เลือกคนรับช่อที่เก็บไว้</button>':backFun}`)
}
function addBud(k){if(bunch.flowers.length<5){bunch.flowers.push(k);drawBunch()}else msg('แตะดอกในช่อเพื่อนำออกก่อนนะ')}
function popBud(j){bunch.flowers.splice(j,1);drawBunch()}
function wrapBunch(){
 if(!bunch||bunch.flowers.length!==5)return
 const {d,flowers,tie}=bunch;bunch=null
 const style=flowers.join('.')+':'+tie
 s.bouquet={flowers,tie}
 const reward=s.lastBunch===style?0:12
 s.lastBunch=style
 prize(4,reward,'ช่อดอกไม้ของฉัน',bunchHTML(s.bouquet)+`<button class="primary pink" onclick="${d>=0?'giveFlowers('+d+')':'social()'}">${d>=0?'มอบให้ '+locals[d][0]:'เลือกคนรับช่อดอกไม้'}</button>`,'arrange()')
}
const pigments=['#ff889d','#faae53','#ffdc6a','#93d687','#75dacf','#70b6ef','#ba99ed','#704637']
let canvasColors,undoStack,ink
function coloring(){
 canvasColors=(s.artId?s.album[s.artId]||[]:s.painting).slice();undoStack=[];ink=0
 show('palette','สมุดระบายสี',`<div class="duos hair">${templates.map((a,i)=>`<button class="${s.artId===i?'primary':'soft'}" onclick="selectDrawing(${i})">${a}</button>`).join('')}</div><div class="spread"><b>เลือกสีแล้วแตะช่องในภาพ</b><span class="chip" id="filled"></span></div>
 <div id="drawing"></div><div class="paints inks">${pigments.map((c,j)=>`<button aria-label="สีที่ ${j+1}" style="background:${c}" onclick="ink=${j};inkBoard()"></button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="undoInk()">ย้อนกลับ</button><button class="soft" onclick="clearInk()">เริ่มภาพใหม่</button></div>
 <button class="primary" id="saveArt" onclick="saveArt()">เก็บภาพของฉัน</button>${backFun}`)
 inkBoard()
}
function butterfly(colors,edit){
 let i=0
 function shape(tag){
  const n=i++
  return `<${tag} fill="${pigments[colors[n]]||'#fffdf9'}" ${edit?`role="button" tabindex="0" aria-label="พื้นที่ ${n+1}" onclick="paintPart(${n})" onkeydown="if(event.key==='Enter')paintPart(${n})"`:''}/>`
 }
 const wings=[-1,1].map(m=>`<g transform="translate(180,0) scale(${m},1)">
 ${shape('path d="M5 119 Q22 29 116 25 C170 23 158 124 70 143 L8 154 Z"')}
 ${shape('path d="M8 150 C122 91 143 201 82 215 Q22 231 8 150Z"')}
 ${shape('path d="M32 116 C85 38 158 43 110 86 Q90 106 32 116Z"')}
 ${shape('circle cx="73" cy="174" r="22"')}
 ${shape('circle cx="133" cy="202" r="10"')}
 </g>`).join('')
 return `<svg viewBox="0 0 360 246" class="butterfly" stroke="#864e40" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${wings}
 <path d="M175 85 Q165 37 146 39 M185 85 Q195 37 214 39" fill="none"/>
 ${shape('ellipse cx="180" cy="157" rx="17" ry="48"')}
 ${shape('circle cx="180" cy="105" r="35"')}
 <g pointer-events="none" stroke="#60342c"><path d="M166 100v5 M194 100v5 M175 113q5 6 10 0" fill="none"/><path d="M158 112h5 M197 112h5" stroke="#f4a290"/></g></svg>`
}
function inkBoard(){
 $('#drawing').innerHTML=drawing(canvasColors,true)
 document.querySelectorAll('.inks button').forEach((el,i)=>el.setAttribute('aria-pressed',i===ink))
 const n=canvasColors.filter(c=>c!=null).length
 $('#filled').textContent=n+'/12'
 $('#saveArt').disabled=!n
 $('#saveArt').textContent=n===12?'เก็บภาพที่ระบายเสร็จแล้ว':'บันทึกไว้ระบายต่อ'
}
function paintPart(i){undoStack.push(canvasColors.slice());canvasColors[i]=ink;inkBoard()}
function clearInk(){undoStack.push(canvasColors);canvasColors=[];inkBoard()}
function undoInk(){if(!undoStack.length)return msg('ยังไม่มีสีให้ย้อนกลับ');canvasColors=undoStack.pop();inkBoard()}
function saveArt(){
 const finish=canvasColors.filter(c=>c!=null).length===12
 const bonus=s.lastPainting!==s.artId+canvasColors.join('.')?15:0
 if(s.artId)s.album[s.artId]=canvasColors.slice();else s.painting=canvasColors.slice()
 if(!finish){save();festival();return msg('บันทึกไว้แล้ว กลับมาระบายต่อได้เลย')}
 s.lastPainting=s.artId+canvasColors.join('.')
 prize(3,bonus,templates[s.artId]+'ของฉัน',drawing(canvasColors,false),'coloring()')
}

art.palette='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 108">
<defs><linearGradient id="p" x2="0%" y2="100%"><stop stop-color="#fff6cb"/><stop offset="1" stop-color="#e99e66"/></linearGradient></defs>
<path d="M48 10C94 3 123 53 92 58Q55 58 74 78C95 106 32 114 12 76C-1 45 17 16 48 10" fill="#aa6038" transform="translate(0 5)"/>
<path d="M48 10C94 3 123 53 92 58Q55 58 74 78C95 106 32 114 12 76C-1 45 17 16 48 10" fill="url(#p)"/>
${[[28,66,'#ec6494'],[29,39,'#ff9a27'],[53,26,'#7ed895'],[79,35,'#52b3ed'],[49,83,'#a175ed']].map(([x,y,c])=>`<ellipse cx="${x}" cy="${y+2}" rx="11" ry="11" fill="#ae583b" opacity=".48"/><circle cx="${x}" cy="${y}" r="11" fill="${c}"/><ellipse cx="${x-3}" cy="${y-4}" rx="4" ry="2.5" fill="white" opacity=".55"/>`).join('')}
<g transform="rotate(38 69 65)"><rect x="67" y="4" width="10" height="69" rx="5" fill="#915035"/><rect x="65" y="51" width="14" height="22" rx="5" fill="#ffe2a9"/><path d="M66 71Q53 78 64 96Q67 99 63 104Q89 95 78 71Z" fill="#7f477e"/><path d="M64 96Q67 99 63 104Q82 97 81 85Q76 91 70 88Q63 87 61 90Z" fill="#ee6483"/></g></svg>`)


const templates=['สวนผีเสื้อ','ดอกไม้ยิ้ม','เจ้าเหมียว']
function selectDrawing(k){
 if(s.artId===k)return
 if(s.artId)s.album[s.artId]=canvasColors.slice()
 else s.painting=canvasColors.slice()
 s.artId=k;save();coloring()
}
function drawing(colors,edit){
 if(!s.artId)return butterfly(colors,edit)
 let index=0
 function part(tag){
  const n=index++
  return `<${tag} fill="${pigments[colors[n]]||'#fffdf9'}" ${edit?`role="button" tabindex="0" aria-label="พื้นที่ ${n+1}" onclick="paintPart(${n})" onkeydown="if(event.key==='Enter')paintPart(${n})"`:''}/>`
 }
 let body=''
 if(s.artId===1){
  body=part('path d="M165 142Q193 162 166 226L186 228Q215 167 186 139Z"')+
  part('path d="M183 216Q181 164 257 169Q246 216 183 216Z"')+
  part('path d="M174 213Q107 225 93 157Q173 155 174 213Z"')+
  Array.from({length:8},(_,i)=>part(`ellipse cx="180" cy="52" rx="23" ry="40" transform="rotate(${45*i} 180 92)"`)).join('')+
  part('circle cx="180" cy="92" r="39"')+
  '<g pointer-events="none" fill="none"><path d="M164 85v6 M196 85v6 M171 101Q180 112 189 101"/><path stroke="#ff97a6" d="M155 100h5 M200 100h5"/></g>'
 }else{
  body=part('path d="M206 216Q290 230 300 153C309 111 275 113 273 149Q270 194 201 179Z"')+
  part('ellipse cx="180" cy="175" rx="66" ry="53"')+
  part('ellipse cx="180" cy="191" rx="34" ry="36"')+
  part('ellipse cx="128" cy="214" rx="25" ry="17"')+part('ellipse cx="232" cy="214" rx="25" ry="17"')+
  part('path d="M92 90Q83 16 99 16Q107 13 149 44Q177 36 211 44Q249 12 261 16Q277 22 268 90C300 180 65 180 92 90Z"')+
  part('path d="M110 76L108 37L139 57Z"')+part('path d="M251 76L252 37L221 57Z"')+
  part('ellipse cx="180" cy="117" rx="42" ry="24"')+
  part('path d="M180 165C150 136 122 179 180 201C238 179 210 136 180 165Z"')+
  part('path d="M50 62Q52 86 72 92Q52 94 50 120Q48 94 27 92Q48 86 50 62Z"')+
  part('path d="M311 15Q314 42 334 47Q314 51 311 79Q308 51 288 47Q308 42 311 15Z"')+
  '<g pointer-events="none" fill="none"><path d="M140 84v6 M220 84v6 M163 117Q171 130 180 113Q189 130 197 117 M103 100L78 95 M104 111L80 118 M258 100L282 95 M256 111L280 118"/><path d="M175 107h10l-5 6Z" fill="#ff91aa"/></g>'
 }
 return `<svg viewBox="0 0 360 246" class="butterfly" stroke="#864e40" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
}


words.push(...newWords)
const wordArt=k=>k<6?43+k:50+k-6
const petArt=k=>k===3?(s.care[k]===7?'palMapleStar':'palMaple'):s.care[k]===7?62+k:40+k
const mark=(d,n=Number(s.night))=>d*2+n
const allFound=d=>[6,7,8].every(i=>s.book.includes(d*3+i))
const iconTime=()=>pic(s.night?27:65)
