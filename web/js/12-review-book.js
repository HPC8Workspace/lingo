// One review book (V0.25 PR B): what was answered wrong anywhere comes back after 1, 3 and 7 real days. Three first-try answers
// and it leaves the book; a slip starts it again. s.learn.book=[[id, round 0-2, due day]]. The id holds numbers, never text, so
// a sentence can be reworded without breaking a save:
//   w:word  l:stage-shop-question  o:shop-order  e:stage-question  t:station task  r:passenger line  g:festival talk  d:person-order
//   y:sentence to put in order or type (0-17 town words, 18-22 station, 23-34 festivals)
//   s:<id of s.stall.review>  f:<id of s.love.review>
const bookDays=[1,3,7],bookMax=60
const bookPattern=/^(w:\d{1,2}|y:\d{1,2}|l:[0-2]-[0-2]-[01]|o:[0-2]-[0-2]|e:[0-2]-[01]|t:[01]|r:\d{1,2}|g:[0-7]|d:[01]-[01]|s:(greet|ask):\d:[0-5]|s:(order|price):[0-5]:[1-3](:[0-5]:[1-3])?|f:[0-7]:(1[ab]|2[ab]|R[12]|F1|D[1-3]))$/
const dayPlus=(day,n)=>{const [y,m,d]=day.split('-').map(Number);return dayText(new Date(y,m-1,d+n,12).getTime())}
// The lists of older versions are the start of the book, due at once.
function bookList(){
 if(s.learn?.book)return s.learn.book
 const today=realDay()
 return [...(s.missed||[]).map(j=>'w:'+j),...(s.stall?.review||[]).map(x=>'s:'+x),...(s.love?.review||[]).map(x=>'f:'+x),...(s.station?.miss||[]).map(i=>'r:'+i)].map(id=>[id,0,today])
}
function bookSave(list){s.learn=learnData();s.learn.book=list}
function bookMiss(id){
 const list=bookList().filter(x=>x[0]!==id)
 // Full: the one nearest to leaving goes first.
 if(list.length>=bookMax)list.splice(list.reduce((best,x,i)=>x[1]>list[best][1]?i:best,0),1)
 list.push([id,0,dayPlus(realDay(),bookDays[0])])
 bookSave(list);save()
}
function bookPass(id){
 const list=bookList(),row=list.find(x=>x[0]===id)
 if(!row||!bookIsDue(row))return                          // asked twice in a day (book and practice): one round only
 if(row[1]===2){
  bookSave(list.filter(x=>x!==row))
  const [kind,rest]=[id[0],id.slice(2)]
  if(kind==='w')s.missed=s.missed.filter(j=>j!==+rest)
  if(kind==='s'&&s.stall?.review)s.stall.review=s.stall.review.filter(x=>x!==rest)
  if(kind==='f'&&s.love?.review)s.love.review=s.love.review.filter(x=>x!==rest)
  if(kind==='r'&&s.station?.miss)s.station.miss=s.station.miss.filter(i=>i!==+rest)
 }else bookSave(list.map(x=>x===row?[id,row[1]+1,dayPlus(realDay(),bookDays[row[1]+1])]:x))
}
const bookSentence=j=>j<18?words[j]:j<23?stationWords[j-18]:fairWords.flat()[j-23]
// What the book asks for an id: {q,th,ask,right,options,hint} with optional listen (the text stays hidden), extra (a picture) and who (the voice).
function bookTask(id){
 const kind=id[0],rest=id.slice(2),n=rest.split('-').map(Number)
 try{
  if(kind==='w'){
   const j=n[0],face=k=>pic(wordArt(k))+`<small>${words[k][1]}</small>`
   if(!s.book.includes(j))return null
   return {q:words[j][0],th:words[j][1],listen:true,cards:true,ask:'ฟังแล้วเลือกภาพ',right:face(j),options:[j,...mix(words.map((_,k)=>k).filter(k=>k!==j)).slice(0,2)].map(face),hint:'ลองฟังช้า ๆ อีกครั้ง'}
  }
  if(kind==='y'){const a=bookSentence(n[0]);return a?{q:a[2],th:a[3],listen:true,build:true,right:a[2],hint:'ลองฟังช้า ๆ ทีละคำ'}:null}
  if(kind==='l'){const a=lines(talk[n[0]][n[1]][n[2]]);return {q:a[0],th:a[1],ask:'ตอบว่าอย่างไร',right:a[2],options:[a[2],a[4]],hint:a[6]}}
  if(kind==='o'){
   const names=places[n[0]][5].split('|'),face=k=>pic(places[n[0]][6]+k)+`<small lang="en">${names[k]}</small>`
   return {q:orders[n[0]][n[1]],th:orderTH[n[0]][n[1]],listen:true,cards:true,ask:'ฟังแล้วเลือกของที่ได้ยิน',right:face(n[1]),options:[0,1,2].map(face),hint:'ลองฟังช้า ๆ อีกครั้ง'}
  }
  if(kind==='e'){const a=lines(exam[n[0]][n[1]]);return {q:a[0],th:a[1],listen:n[1]===1,ask:n[1]===1?listenQ[n[0]]:'เลือกคำตอบ',right:a[2],options:a.slice(2),hint:'สังเกตคำสำคัญในประโยค'}}
  if(kind==='t'){const a=stationTasks[n[0]];return {q:a[0],th:a[1],ask:'เลือกคำตอบ',right:stationWords[a[2]][0],options:[0,1,2].map(k=>stationWords[k][0]),hint:'ลองเปิดคำแปลดู'}}
  if(kind==='r'){const a=riderLine(n[0]);return {q:a.say,th:a.th,ask:'ตอบผู้โดยสารว่าอย่างไร',right:a.right,options:[a.right,...a.wrong],hint:a.hint,extra:a.kind===1?riderClock(a.h,a.m):a.kind===2?riderMap(a):''}}
  if(kind==='g'){const a=fairTalks[Math.floor(n[0]/2)][n[0]%2];return {q:a[1],th:a[2],ask:'ตอบว่าอย่างไร',right:a[3],options:[a[3],...a[5]],hint:'ลองเปิดคำแปลดู'}}
  if(kind==='d'){const a=dailyPeople[n[0]].orders[n[1]];return {q:a.line,th:a.thai,ask:'ตอบว่าอย่างไร',right:a.answers[0],options:a.answers,hint:'ดูชนิดและจำนวน'}}
  if(kind==='s')return reviewTask(rest)
  if(kind==='f'){
   const [d,code]=rest.split(':'),a=loveRow(+d,code)
   if(!a||code[0]==='R'&&!s.love?.adult)return null
   return {q:a[0],th:a[1],ask:'ตอบ '+lovers[d].name+' ว่าอย่างไร',right:a[2],options:[a[2],a[4]],hint:'ลองเปิดคำแปลดู',who:loveVoice(+d)}
  }
 }catch{}
 return null                                            // a row this version does not have
}
const bookReady=()=>bookList().filter(x=>bookTask(x[0]))
// More than a week ahead can only come from a clock that was wrong: due now.
const bookIsDue=(x,today=realDay())=>x[2]<=today||x[2]>dayPlus(today,7)
function bookDue(){const today=realDay();return bookReady().filter(x=>bookIsDue(x,today))}
const bookButton=()=>{
 const all=bookReady().length,due=bookDue().length
 return all?`<button class="${due?'primary pink':'soft'}" onclick="bookPage()">สมุดทบทวน${due?' · ถึงเวลา '+due+' ข้อ':' · '+all+' ข้อ'}</button>`:''
}
const bookRow=()=>{const due=bookDue().length;return due?`<button class="card row" onclick="bookPage()">${pic(31,'inline')}<div>สมุดทบทวน</div><span class="chip">ถึงเวลา ${due}</span>${ico('next')}</button>`:''}
const bookWhen=day=>{const today=realDay();for(let n=1;n<8;n++)if(dayPlus(today,n)===day)return n===1?'พรุ่งนี้':'อีก '+n+' วัน';return 'เร็ว ๆ นี้'}
function bookPage(){
 const all=bookReady(),due=bookDue(),next=all.map(x=>x[2]).sort()[0]
 show(31,'สมุดทบทวน',`${all.length?`<p>คำและประโยคที่เคยตอบผิดจะกลับมาให้ลองอีก 3 รอบ ห่างกัน 1, 3 และ 7 วัน</p>
 <div class="grid bookRounds">${[0,1,2].map(r=>`<div class="card"><b>${all.filter(x=>x[1]===r).length}</b><small>รอบที่ ${r+1}</small></div>`).join('')}</div>
 ${due.length?`<button class="primary" onclick="bookAsk()">ทบทวน ${due.length} ข้อ</button>`:`<p class="title">วันนี้ทบทวนครบแล้ว ข้อต่อไป${bookWhen(next)}</p>`}`:
 '<h3 class="title">สมุดว่างอยู่ เก่งมาก!</h3><p class="title">ถ้าตอบผิดที่ไหน ข้อนั้นจะมารอที่นี่</p>'}
 <button class="soft" onclick="notebook()">กลับสมุดศัพท์</button>`)
}
// ---- One question on the screen, for the book, for today's practice and for the level check (13-practice.js).
// bookNow: the task, where it came from, and for a sentence to build the words picked so far.
let bookNow=null
const askFrom={
 book:{title:'สมุดทบทวน',back:'bookPage()',stop:'พักก่อน'},
 day:{title:'ฝึกวันนี้',back:'practicePage()',stop:'พักก่อน'},
 test:{title:'วัดระดับ',back:'testMark(false)',stop:'ไม่แน่ใจ ข้ามข้อนี้'}
}
function bookAsk(){
 const row=bookDue()[0]
 if(!row)return bookPage()
 askShow('book',row[0],'เหลือ '+bookDue().length)
}
function askShow(from,id,chip,typed=rank(3)===2){
 const task=bookTask(id)
 bookNow={id,from,chip,round:bookList().find(x=>x[0]===id)?.[1]??0,slip:false,tries:0,...task,options:mix(task.options||[])}
 if(task.build){
  const list=task.right.split(' ').map(w=>w.replace(/[.,!?]+$/,''))
  Object.assign(bookNow,{typed,built:[],words:mix(list)})
 }
 askDraw(true)
}
const askHeard=t=>!!(voice[(t.who||'')+t.q]||voice[t.q])
function askDraw(first=false){
 const t=bookNow,{title,back,stop}=askFrom[t.from],heard=askHeard(t),hidden=t.listen&&heard,test=t.from==='test',y=first?0:panel.scrollTop
 // The level check shows neither the text of a listening question nor a translation.
 const sound=`${replay}<div class="center">${test||t.build?'':`<button class="link" onclick="this.closest('.pad').querySelector('.bookText').hidden=false">ดูข้อความ</button>`}<button class="link" onclick="play(current,true)">ฟังช้า</button></div>`
 show(31,title,`${t.build?`${heard?sound:''}<p class="title"><b>${t.th}</b></p>`:hidden?`${sound}<div class="bookText" hidden>${bubble(t.q,t.th,heard)}</div>`:test?`<div class="card"><b lang="en">${t.q}</b></div>`:bubble(t.q,t.th,heard)}
 ${t.extra||''}<b>${t.build?t.typed?'พิมพ์ประโยคที่ได้ยิน':'แตะคำเรียงเป็นประโยคที่ได้ยิน':t.ask}</b>
 ${t.build?askBuild(t):`<div class="${t.cards?'trailchoice':'stack'}">${t.options.map((o,i)=>`<button class="${t.cards?'card':'choice'}" onclick="bookAnswer(${i})">${o}</button>`).join('')}</div>`}
 ${warning}<button class="soft" onclick="${back}">${stop}</button>`,`<span class="chip">${t.chip}</span>`)
 current=t.q;speakAs=t.who||''
 panel.scrollTop=y
 if(first&&(hidden||s.auto&&heard))play()
}
function askBuild(t){
 if(t.typed)return form('พิมพ์เป็นภาษาอังกฤษ…','askTyped',false)
 return `<div class="riderLine" lang="en" role="status">${t.built.map(i=>t.words[i]).join(' ')||'…'}</div>
 <div class="riderWords">${t.words.map((w,i)=>`<button class="soft" lang="en" onclick="askWord(${i})" ${t.built.includes(i)?'disabled':''}>${w}</button>`).join('')}</div>
 <div class="duos"><button class="soft" onclick="askUndo()" ${t.built.length?'':'disabled'}>ลบคำล่าสุด</button><button class="primary" onclick="askBuilt()" ${t.built.length===t.words.length?'':'disabled'}>ตอบ</button></div>`
}
function askWord(i){const t=bookNow;if(t?.build&&!t.typed&&!t.built.includes(i)){t.built.push(i);askDraw()}}
function askUndo(){const t=bookNow;if(t?.build&&t.built.length){t.built.pop();askDraw()}}
function askBuilt(){const t=bookNow;if(t?.build&&t.built.length===t.words.length)askTry(equal(t.built.map(i=>t.words[i]).join(' '),t.right))}
function askTyped(text){const t=bookNow;if(t?.build&&norm(text))askTry(equal(text,t.right))}
function bookAnswer(i){const t=bookNow;if(t&&!t.build)askTry(t.options[i]===t.right)}
function askTry(ok){
 const t=bookNow
 if(t.from==='test')return testMark(ok)
 if(!ok){
  if(!t.slip){t.slip=true;bookMiss(t.id)}
  t.tries++
  if(t.build){
   const help=t.typed&&t.tries>=2                       // typing is too hard here: the same sentence with its words
   if(help)t.typed=false
   if(!t.typed){t.built=[];askDraw()}
   $('#warning').textContent=help?'ลองเรียงจากคำเหล่านี้แทนนะ':'ลองอีกครั้งนะ · '+t.hint
  }else $('#warning').textContent='ลองอีกครั้งนะ · '+t.hint
  return
 }
 bookNow=null
 const skill=t.build?3:t.listen?1:0
 if(!t.slip)bookPass(t.id)
 s.skills[skill]++;practised(skill,!t.slip)
 save();ring()
 if(t.from==='day')return practiceNext(t)
 const left=bookDue().length
 show(33,'ตอบถูกแล้ว!',askRight(t)+`<p class="title">${t.slip?'ข้อนี้จะกลับมาให้ลองอีกพรุ่งนี้':t.round===2?'จำได้แล้ว! ข้อนี้ออกจากสมุด':'กลับมาทบทวนอีกครั้งในอีก '+bookDays[t.round+1]+' วัน'}</p>
 ${left?`<button class="primary" onclick="bookAsk()">ข้อต่อไป (${left})</button>`:'<p class="title"><b>วันนี้ทบทวนครบแล้ว</b></p>'}<button class="soft" onclick="bookPage()">กลับสมุดทบทวน</button>`)
 speakAs=t.who||''
}
const askRight=t=>bubble(t.q,t.th,askHeard(t))+(t.build?'':`<div class="card bookRight"><span>✓</span><div>${t.right}</div></div>`)
