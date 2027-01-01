// Start screen (V0.19): only for a new save. Name, boy or girl, hair style and colour, then into the game.
let startDraft=null,startBusy=false
const startName=/^[A-Za-z ]{1,12}$/
function startScreen(){
 startDraft=startDraft||{name:'',sex:'f',hair:0,tone:0,hat:true}
 startBusy=false
 startShow()
 // The start screen cannot be closed with Escape or a tap outside until the player is in.
 panel.onclose=()=>{if(!s.ready&&!startBusy)setTimeout(startShow,0)}
}
function startShow(){
 const d=startDraft,id=starterOf(d.sex),names=d.sex==='m'?salonHairM:salonHairF
 useSex(d.sex)
 show(16,'ยินดีต้อนรับสู่เมืองเวทมนตร์',`<form class="stack startForm" onsubmit="startGo(event)">
  <div class="mirror startMirror">${lookPicture({id,h:d.hair,t:d.tone,a:0,hat:d.hat},'',true)}</div>
  <label>ชื่อเล่นในเกม (ภาษาอังกฤษ ไม่เกิน 12 ตัว)<input id="startName" maxlength="12" required pattern="[A-Za-z ]{1,12}" autocomplete="off" autocapitalize="words" value="${safe(d.name)}" oninput="startDraft.name=this.value"></label>
  <b>ตัวละคร</b>
  <div class="sexes">${[['f','ผู้หญิง'],['m','ผู้ชาย']].map(([k,label])=>`<button type="button" class="${d.sex===k?'primary':'soft'}" aria-pressed="${d.sex===k}" onclick="startPick('sex','${k}')">${label}</button>`).join('')}</div>
  <b>ทรงผม</b>
  <div class="hair hair${names.length}">${names.map((label,i)=>`<button type="button" class="${d.hair===i?'primary':'soft'}" aria-pressed="${d.hair===i}" onclick="startPick('hair',${i})">${styled(id,i,d.tone,'',d.hat)}<span>${label}</span></button>`).join('')}</div>
  <b>สีผม · ${dyeNames[d.tone]}</b>
  <div class="paints">${dyeColors.map((color,i)=>`<button type="button" style="background:${color}" aria-label="${dyeNames[i]}" aria-pressed="${d.tone===i}" onclick="startPick('tone',${i})"></button>`).join('')}</div>
  <label class="spread hatSwitch"><span>หมวกแม่มด</span><input type="checkbox" id="startHat" ${d.hat?'checked':''} onchange="startPick('hat',this.checked)"></label>
  <small id="startWarn" role="alert"></small>
  <button class="primary">เข้าเกม</button></form>`)
 panel.classList.add('startup')
}
function startPick(key,value){
 const d=startDraft
 d[key]=value
 if(key==='sex'){d.hair=0;d.tone=0}
 const top=panel.scrollTop
 startShow()
 panel.scrollTop=top
}
function startGo(e){
 e.preventDefault()
 const d=startDraft,name=d.name.trim()
 if(!startName.test(name))return $('#startWarn').textContent='ใส่ชื่อภาษาอังกฤษ 1–12 ตัวอักษรก่อนนะ'
 startBusy=true
 const id=starterOf(d.sex)
 Object.assign(s,{name,sex:d.sex,hair:d.hair,tone:d.tone,hat:d.hat,wear:id,own:d.sex==='m'?[id]:[0,id],ready:true})
 startDraft=null
 useSex(s.sex)
 save()
 panel.classList.remove('startup')
 panel.onclose=null
 closePanel()
 map()
 musicApply()
 testOffer()                                           // six questions, or straight into the town
}
