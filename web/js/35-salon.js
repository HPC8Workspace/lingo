const dyeColors=['#894c34','#383346','#ebb950','#ea7491','#a844b1','#599fac']
const dyeNames=['เกาลัด','ดำ','น้ำผึ้ง','กุหลาบ','องุ่น','ฟ้าหม่น']
Object.assign(art,{"orn1": "@@assets/webp/6b9ae37b962c78a2.webp@@", "orn2": "@@assets/webp/ac692991d442a957.webp@@", "orn3": "@@assets/webp/b5eca92620027868.webp@@"})
const salonHairF=['บ๊อบ','ลอนยาว','เปียคู่','หางม้า'],salonHairM=['ผมสั้นฟู','ทรงกะลา','ผมหยิก','ผมลอนปัดข้าง']
// One slot per price in priceTable.outfit. Women and men share the slot, so a pair costs the same and opens at the same level.
// -1 = no picture of the man yet: the closet shows "เร็วๆ นี้" (never the woman's picture). null = hidden for that sex.
const outfitsF=[0,106,107,108,100,101,102,103,104,105]
const outfitsM=[null,204,206,208,200,203,207,205,201,202]
const labelsF=['แม่มดใบไม้','เสื้อกันฝน','ชุดคนสวน','ชุดกันหนาว','แม่มดมิ้นต์','กะลาสี','เจ้าหญิง','ชาวไร่','เชฟ','นักสำรวจ']
const labelsM=[null,'เสื้อกันฝน','คนสวน','ชุดหนาว','แม่มดใบไม้','กะลาสี','เจ้าชาย','ชาวไร่','เชฟ','นักผจญภัย']
// V0.20: the woman is drawn like the man. The pictures are in figArt (tools/sprites.py). Her id 0 (แม่มดใบไม้) is the one old picture left.
const figOutfit={100:'starter',101:'sailor',102:'prince',103:'farmer',104:'chef',105:'adventurer',106:'raincoat',107:'gardener',108:'winter',
 200:'starter',201:'chef',202:'adventurer',203:'sailor',204:'raincoat',205:'farmer',206:'gardener',207:'prince',208:'winter'}
const legacyOutfitF={1:106,2:107,3:108}   // the old เบเรต์, ชาวสวน and กระต่าย slots (same price) now hold the new raincoat, gardener and winter
let outfits=outfitsF,labels=labelsF,salonHair=salonHairF
const isBoy=id=>id>=200,isFig=id=>id>=100,sexOfId=id=>id>=200?'m':'f'
function useSex(sex){
 outfits=sex==='m'?outfitsM:outfitsF
 labels=sex==='m'?labelsM:labelsF
 salonHair=sex==='m'?salonHairM:salonHairF
}
const hairCount=()=>4
const starterOf=sex=>sex==='m'?200:100
const ornaments=[
 {name:'ไม่ใส่'},
 {name:'โบชมพู'},
 {name:'เข็มกลัดดาว'},
 {name:'กิ๊บเดซี่'}
]
const stylePrompts=[
 {name:'เช้าที่คาเฟ่',dresses:[104,101],accessories:[1,2]},
 {name:'เดินเล่นในสวน',dresses:[0,103],accessories:[3,1]},
 {name:'ออกสำรวจเมือง',dresses:[105,107],accessories:[2,3]}
]
const freshWardrobe=()=>({ornament:0,items:[0],favorites:[null,null,null],fashionDay:0})
function wardrobe(){
 if(!s.wardrobe)s.wardrobe=freshWardrobe()
 return s.wardrobe
}
function wornLook(){
 return {id:s.wear,h:s.hair,t:s.tone,a:wardrobe().ornament,hat:s.hat!==false}
}
function styled(id,h,t,c='',hat=s.hat!==false,hi=false){
 if(!isFig(id))return pic(id,c)
 return figPicture({id,h,t,a:0,hat},c,hi)
}
const combinedLooks=new Map()
// hi=true: the 512px picture, used by the big salon mirror and the start screen.
function lookPicture(look,c='',hi=false){
 const {id,a}=look
 if(isFig(id))return figPicture(look,c,hi)
 // id 0 (แม่มดใบไม้): the one old picture. Its ornament is drawn on top once and kept.
 const base=art[id]
 if(!a)return '<img draggable="false" alt="" class="'+c+'" src="'+base+'">'
 const key='o'+id+':'+a,cached=combinedLooks.get(key)
 return `<img draggable="false" alt="" class="${c}" src="${cached||base}"${cached?'':` onload="paintAccessory(this,'${key}',${a})"`}>`
}
function worn(c=''){return lookPicture(wornLook(),c)}

// Where the ornament goes on the old picture of id 0, as ratios of the trimmed picture (leafFit carries the first tuning to it).
const leafOrnaments=[[.68,.38,.19],[.39,.629,.16],[.35,.391,.20]]
const leafFit=[1.32254,-0.17949,1.04029,-0.02564]
async function paintAccessory(img,key,ornament){
 img.onload=null
 let source=combinedLooks.get(key)
 if(!source){
  try{
   const icon=new Image()
   icon.src=art['orn'+ornament]
   await icon.decode()
   if(!img.isConnected)return
   const canvas=document.createElement('canvas')
   const {naturalWidth:width,naturalHeight:height}=img
   canvas.width=width
   canvas.height=height
   const context=canvas.getContext('2d')
   context.drawImage(img,0,0)
   const [x0,y0,size0]=leafOrnaments[ornament-1]
   drawAccessory(context,icon,x0*leafFit[0]+leafFit[1],y0*leafFit[2]+leafFit[3],size0*leafFit[0],ornament,width,height)
   source=canvas.toDataURL()
   if(combinedLooks.size>=48)combinedLooks.delete(combinedLooks.keys().next().value)
   combinedLooks.set(key,source)
  }catch{return}
 }
 img.src=source
}
function drawAccessory(context,icon,x,y,size,ornament,width,height){
 const iconWidth=width*size,iconHeight=iconWidth*icon.naturalHeight/icon.naturalWidth
 context.save()
 context.translate(x*width,y*height)
 context.rotate(ornament===3?-.11:-.04)
 context.shadowColor='#51302566'
 context.shadowBlur=height*.007
 context.shadowOffsetY=height*.004
 context.drawImage(icon,-iconWidth/2,-iconHeight/2,iconWidth,iconHeight)
 context.restore()
}

// ---- The figure (man and woman): a head (hair x hat x dye) drawn over a body (outfit x hat), cut at the chin.
// The woman has a third part, the hair that hangs below the chin (braids, long waves, ponytail), drawn over the body.
// x, y and size are ratios of the canvas, per ornament (bow, star pin, daisy clip), without and with the witch hat.
const figOrnaments={
 m:{0:[[.30,.215,.22],[.40,.60,.15],[.27,.275,.19]],
    1:[[.50,.30,.22],[.40,.60,.15],[.29,.30,.19]]},
 f:{0:[[.31,.27,.20],[.40,.60,.15],[.28,.315,.17]],
    1:[[.50,.30,.22],[.40,.60,.15],[.29,.30,.19]]}
}
const partCache=new Map()
function loadPart(url){
 let p=partCache.get(url)
 if(!p){p=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});partCache.set(url,p)}
 return p
}
const blankPicture=(w,h)=>'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 '+w+' '+h+'%27/%3E'
// A look is drawn once into one image and kept. Until then an empty picture of the same shape holds the place,
// so the layout does not jump.
function figPicture(look,c='',hi=false){
 const {id,h,t,a}=look,hat=look.hat!==false,key=[id,h,t,a||0,hat?1:0,hi?1:0].join('.'),cached=combinedLooks.get('b'+key)
 const box=figBox[sexOfId(id)],w=hi?box.LW:box.W,ht=hi?box.LH:box.H
 return `<img draggable="false" alt="" class="${c} fig fig-${sexOfId(id)}${hat?'':' nohat'}" src="${cached||blankPicture(w,ht)}"${cached?'':` data-fig="${key}" onload="paintFig(this)"`}>`
}
async function figCompose(id,h,t,a,hat,hi){
 const sex=sexOfId(id),box=figBox[sex],parts=figArt[sex]
 const W=hi?box.LW:box.W,H=hi?box.LH:box.H,cut=hi?box.Lcut:box.cut,tier=hi?1:0
 const low=parts['l-'+h+'-'+hat+'-'+t]
 const [body,head,hang,icon]=await Promise.all([loadPart(parts['b-'+figOutfit[id]+'-'+hat][tier]),loadPart(parts['h-'+h+'-'+hat+'-'+t][tier]),low?loadPart(low[tier]):null,a?loadPart(art['orn'+a]):null])
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const context=canvas.getContext('2d')
 context.drawImage(body,0,cut)
 if(hang)context.drawImage(hang,0,cut)
 context.drawImage(head,0,0)
 if(a){const [x,y,size]=figOrnaments[sex][hat][a-1];drawAccessory(context,icon,x,y,size,a,W,H)}
 return canvas.toDataURL('image/webp',.92)
}
async function paintFig(img){
 img.onload=null
 const key='b'+img.dataset.fig
 let source=combinedLooks.get(key)
 if(!source){
  const [id,h,t,a,hat,hi]=img.dataset.fig.split('.').map(Number)
  try{source=await figCompose(id,h,t,a,hat,hi)}catch{return}
  if(combinedLooks.size>=48)combinedLooks.delete(combinedLooks.keys().next().value)
  combinedLooks.set(key,source)
 }
 img.src=source
}

let trial,salonTab='clothes',ownedOnly=false
// Hair already on the player, or in a saved favourite look, is not charged again.
const hairOwned=(h,t)=>h===s.hair&&t===s.tone||wardrobe().favorites.some(f=>f&&f.id>=100&&f.h===h&&f.t===t)
const needsHair=({id,h,t})=>id>=100&&!hairOwned(h,t)
const hatOf=look=>isFig(look.id)?look.hat!==false:true
// Coins and level for the look being tried on. Things the player already has are free at any level.
function lookNeeds(look){
 const buyDress=!s.own.includes(look.id),buyOrnament=!wardrobe().items.includes(look.a),restyle=needsHair(look)
 const dress=priceOf('outfit',outfits.indexOf(look.id)),ornament=priceOf('ornament',look.a),hair=priceOf('hair')
 return {coins:(buyDress?dress.coins:0)+(buyOrnament?ornament.coins:0)+(restyle?hair.coins:0),
  lv:Math.max(1,buyDress?dress.lv:1,buyOrnament?ornament.lv:1,restyle?hair.lv:1)}
}
function closet(){
 if(!closetOpen())return lockNotice(11,'ร้านเสริมสวยมะลิ',gates.closet)
 trial=wornLook()
 salonTab='clothes'
 ownedOnly=false
 fitting()
}
function styleTab(tab){
 salonTab=tab
 fitting()
}
function fitting(){
 const {id,h,t,a}=trial,index=outfits.indexOf(id),data=wardrobe()
 const need=lookNeeds(trial),total=need.coins,locked=need.lv>playerLevel()
 const tabs=[['clothes','เสื้อผ้า'],['hair','ทำผม'],['extras','เครื่องประดับ'],['favorites','ลุคโปรด']]
 const tabBar=tabs.map(([key,label])=>`<button class="${salonTab===key?'primary':'soft'}" aria-pressed="${salonTab===key}" onclick="styleTab('${key}')">${label}</button>`).join('')
 show(11,'ร้านเสริมสวยมะลิ',`
 <div class="salonTop">
  <div class="mirror salonMirror">${lookPicture(trial,'',true)}<b>${labels[index]}</b></div>
  <div class="salonDetails">
   <strong>${id>=100?salonHair[h]+' · '+dyeNames[t]:'ทรงเดิมประจำชุด'}</strong>
   <small>${ornaments[a].name}</small>
   ${isFig(id)?`<label class="spread hatSwitch"><span>หมวกแม่มด</span><input type="checkbox" id="hatSwitch" ${trial.hat!==false?'checked':''} onchange="styleChange('hat',this.checked)"></label>`:''}
   <button class="primary ${locked?'lockedBtn':''}" onclick="buyLook()" ${!locked&&total>s.coins?'disabled':''}>${total?'ซื้อและใส่ '+currency(total):'ใส่ลุคนี้'}</button>
   ${locked?`<small>${lockText(need.lv)}</small>`:total>s.coins?`<small>ขาดอีก ${total-s.coins} เหรียญ</small>`:''}
  </div>
 </div>
 <nav class="salonTabs" aria-label="เลือกหมวด">${tabBar}</nav>
 ${salonTab==='clothes'?salonClothes():salonTab==='hair'?salonHairControls():salonTab==='extras'?salonJewelry():salonFavorites()}
 <div class="duos"><button class="soft" onclick="fashionShow()">แต่งตัวตามธีม</button><button class="soft" onclick="festival()">ลานกิจกรรม</button></div>`,currency())
}
function salonClothes(){
 const items=[4,5,6,7,8,9,0,1,2,3].filter(i=>outfits[i]!==null&&(!ownedOnly||s.own.includes(outfits[i])))
 return `<div class="spread"><strong>ตู้เสื้อผ้า</strong><button class="soft" aria-pressed="${ownedOnly}" onclick="ownedOnly=!ownedOnly;fitting()">${ownedOnly?'ดูทุกชุด':'เฉพาะชุดที่มี'}</button></div>
 <div class="looks salonGrid">${items.map(i=>{
  const id=outfits[i],owned=s.own.includes(id),price=priceOf('outfit',i)
  if(id<0)return `<div class="card soon" aria-disabled="true"><span class="emptyOrnament">?</span><b>${labels[i]||'ชุดนี้'}</b><small>เร็วๆ นี้</small></div>`
  return `<button class="card ${trial.id===id?'equipped':''}" aria-pressed="${trial.id===id}" onclick="styleChange('id',${id})">
   ${id>=100?styled(id,trial.h,trial.t,'',trial.hat):pic(id)}
   <b>${labels[i]}</b><small>${s.wear===id?'ใส่อยู่':owned?'มีแล้ว':!hasLevel(price.lv)?lockTag(price.lv):price.coins?currency(price.coins):'ฟรี'}</small></button>`
 }).join('')}</div>`
}
function salonHairControls(){
 return `<div class="salon salonHair"><b>ทรงผม</b>
 <div class="hair hair${salonHair.length}">${salonHair.map((label,index)=>`<button class="${trial.id>=100&&trial.h===index?'primary':'soft'}" aria-pressed="${trial.id>=100&&trial.h===index}" onclick="styleChange('h',${index})">${styled(trial.id>=100?trial.id:100,index,trial.t,'',trial.hat)}<span>${label}</span></button>`).join('')}</div>
 <b>สีผม · ${trial.id>=100?dyeNames[trial.t]:'ดั้งเดิม'}</b>
 <div class="paints">${dyeColors.map((color,index)=>`<button style="background:${color}" aria-label="${dyeNames[index]}" aria-pressed="${trial.id>=100&&trial.t===index}" onclick="styleChange('t',${index})"></button>`).join('')}</div>
 <small>${hasLevel(gates.hair)?'เปลี่ยนทรงหรือสีครั้งละ '+currency(priceOf('hair').coins)+' · ลองดูได้ฟรี':lockTag(gates.hair)+' ลองดูได้ฟรี แต่ต้องปลดล็อกก่อนจึงจะทำผมได้'}</small>
 ${trial.id<100?'<small>ลองทรงผมกับชุดแม่มดมิ้นต์ฟรีได้</small>':''}</div>`
}
function salonJewelry(){
 return `<div class="looks salonGrid salonJewelry">${ornaments.map((item,index)=>`<button class="card ${trial.a===index?'equipped':''}" aria-pressed="${trial.a===index}" onclick="styleChange('a',${index})">
 ${index?pic('orn'+index):'<span class="emptyOrnament">—</span>'}<b>${item.name}</b><small>${wardrobe().items.includes(index)?(wardrobe().ornament===index?'ใส่อยู่':'มีแล้ว'):hasLevel(priceOf('ornament',index).lv)?currency(priceOf('ornament',index).coins):lockTag(priceOf('ornament',index).lv)}</small></button>`).join('')}</div>`
}
function salonFavorites(){
 const canSave=s.own.includes(trial.id)&&wardrobe().items.includes(trial.a)&&!needsHair(trial)
 return `<div class="salonFavorites">${wardrobe().favorites.map((look,index)=>`<div class="card row">
 ${look?lookPicture(look,'friend'):pic(11,'friend')}<div><strong>ลุค ${index+1}</strong><br><small>${look?labels[outfits.indexOf(look.id)]:'ว่าง'}</small></div>
 <div class="salonSlots">${look?`<button class="soft" onclick="loadFavorite(${index})">ลองใส่</button>`:''}
 <button class="soft" onclick="saveFavorite(${index})" ${canSave?'':'disabled'}>${look?'บันทึกทับ':'เก็บลุค'}</button></div></div>`).join('')}</div>
 ${canSave?'':'<small>ซื้อชิ้นที่กำลังลองก่อนเก็บลุค</small>'}`
}
function saveFavorite(index){
 if(!s.own.includes(trial.id)||!wardrobe().items.includes(trial.a)||needsHair(trial))return
 wardrobe().favorites[index]={...trial}
 save()
 fitting()
 msg('บันทึกลุค '+(index+1)+' แล้ว')
}
function loadFavorite(index){
 const look=wardrobe().favorites[index]
 if(!look)return
 trial={...look}
 fitting()
}
function styleChange(key,value){
 trial[key]=value
 if((key==='h'||key==='t')&&trial.id<100)trial.id=100
 if(key==='id'&&isFig(value)&&trial.hat===undefined)trial.hat=true
 const top=panel.scrollTop
 fitting()
 panel.scrollTop=top
}
function buyLook(){
 const {id,h,t,a}=trial,data=wardrobe(),need=lookNeeds(trial),total=need.coins
 if(need.lv>playerLevel())return msg(lockText(need.lv))
 if(total>s.coins)return msg('เก็บเพิ่มอีก '+(total-s.coins)+' เหรียญ')
 s.coins-=total
 if(!s.own.includes(id))s.own.push(id)
 if(!data.items.includes(a))data.items.push(a)
 data.ornament=a
 Object.assign(s,{wear:id,hair:id>=100?h:s.hair,tone:id>=100?t:s.tone})
 if(isFig(id))s.hat=trial.hat!==false
 save();ring();closePanel()
 if(region)region.hero.innerHTML=worn()
 else if(indoors)indoors.hero.innerHTML=worn()
 else map()
 msg(total?'ซื้อและใส่เรียบร้อย':'ใส่ลุคนี้แล้ว')
}
// The themes name the women's dresses. A man wears the one in the same slot (same price, same level).
const themeDresses=theme=>theme.dresses.map(id=>outfits[outfitsF.indexOf(id)]).filter(id=>id!==null&&id>=0)
const themeHelp=theme=>'ใส่ชุด'+themeDresses(theme).map(id=>labels[outfits.indexOf(id)]).join('หรือ')+' คู่กับ'+theme.accessories.map(a=>ornaments[a].name).join('หรือ')
function fashionShow(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 const look=wornLook(),entered=wardrobe().fashionDay===day
 const pass=themeDresses(theme).includes(look.id)&&theme.accessories.includes(look.a)
 show(11,'แต่งตัวตามธีม',`<div class="salonTop"><div class="mirror salonMirror">${worn()}</div><div class="salonDetails">
 <h3>${theme.name}</h3><small>${themeHelp(theme)}</small><small>รางวัล ${quotaLeft('style')?currency(25)+' '+currency(1,13):currency(lessPay(25))+' · '+quotaText('ประกวดแต่งตัว')}</small></div></div>
 <button class="primary" onclick="enterFashion()" ${entered||!pass?'disabled':''}>${entered?'รับรางวัลวันนี้แล้ว':pass?'ส่งลุคเข้าประกวด':'เปลี่ยนชุดให้ตรงธีม'}</button>
 <button class="soft" onclick="closet()">กลับห้องแต่งตัว</button>`)
}
function enterFashion(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 if(wardrobe().fashionDay===day||!themeDresses(theme).includes(s.wear)||!theme.accessories.includes(wardrobe().ornament))return
 const full=quotaTake('style'),pay=full?25:lessPay(25)
 wardrobe().fashionDay=day
 s.coins+=pay
 if(full)s.stars++
 save()
 if(!region&&!indoors)map()
 ring()
 fashionShow()
 msg(full?'ได้รางวัล 25 เหรียญและ 1 ดาว':'ได้รางวัล '+pay+' เหรียญ')
}


useSex(s.sex)
