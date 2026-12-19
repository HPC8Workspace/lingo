const dyeColors=['#894c34','#383346','#ebb950','#ea7491','#a844b1','#599fac']
const dyeNames=['เกาลัด','ดำ','น้ำผึ้ง','กุหลาบ','องุ่น','ฟ้าหม่น']
Object.assign(art,{"f0-0": "@@assets/webp/ccd3d8392400674a.webp@@", "f0-1": "@@assets/webp/a0d06bb2a9163338.webp@@", "f0-2": "@@assets/webp/b661bbc60dd0cb80.webp@@", "f1-0": "@@assets/webp/33c9ae0a4626b347.webp@@", "f1-1": "@@assets/webp/530f2063f3cd5766.webp@@", "f1-2": "@@assets/webp/0b2b37d74c61c327.webp@@", "orn1": "@@assets/webp/6b9ae37b962c78a2.webp@@", "orn2": "@@assets/webp/ac692991d442a957.webp@@", "orn3": "@@assets/webp/b5eca92620027868.webp@@", "f0-0-0": "@@assets/webp/f5b93541738a96d5.webp@@", "f0-0-1": "@@assets/webp/73b6ce7facfe0565.webp@@", "f0-0-2": "@@assets/webp/cb278247a0ec04b7.webp@@", "f0-0-3": "@@assets/webp/17518b40e0b5ccbc.webp@@", "f0-0-5": "@@assets/webp/277dd39c7423af01.webp@@", "f0-1-0": "@@assets/webp/15c224e304357740.webp@@", "f0-1-1": "@@assets/webp/4218870fc8f82d50.webp@@", "f0-1-2": "@@assets/webp/efa7a355fd4e9021.webp@@", "f0-1-3": "@@assets/webp/80b51f175bc49235.webp@@", "f0-1-5": "@@assets/webp/b42865839585b4ab.webp@@", "f0-2-0": "@@assets/webp/eba0cbcf2baab72b.webp@@", "f0-2-1": "@@assets/webp/b06f019e3c820918.webp@@", "f0-2-2": "@@assets/webp/a63dbb51d0321ff3.webp@@", "f0-2-3": "@@assets/webp/99a2553723e55a75.webp@@", "f0-2-5": "@@assets/webp/9029b6411e4f4c4e.webp@@", "f1-0-0": "@@assets/webp/982472d21dc22ad5.webp@@", "f1-0-1": "@@assets/webp/a6158b9a1e0f2278.webp@@", "f1-0-2": "@@assets/webp/625c1bfff90b8ba5.webp@@", "f1-0-3": "@@assets/webp/a9cbc7c1dbeca527.webp@@", "f1-0-5": "@@assets/webp/412ef017880fe27e.webp@@", "f1-1-0": "@@assets/webp/15075d2f32ba2500.webp@@", "f1-1-1": "@@assets/webp/562536367f7eebe7.webp@@", "f1-1-2": "@@assets/webp/f2e07edbbab94359.webp@@", "f1-1-3": "@@assets/webp/ee3a778a74a3c488.webp@@", "f1-1-5": "@@assets/webp/a4314f4aab38084e.webp@@", "f1-2-0": "@@assets/webp/bb6f256c3d6d249a.webp@@", "f1-2-1": "@@assets/webp/89fcc40a3290733f.webp@@", "f1-2-2": "@@assets/webp/0b359c5de665c230.webp@@", "f1-2-3": "@@assets/webp/3a6d3d668aede9a7.webp@@", "f1-2-5": "@@assets/webp/d55f7c05b728cb88.webp@@", "s0-0": "@@assets/webp/21f1bf2f28d93552.webp@@", "s0-1": "@@assets/webp/ff10fe1f385dff37.webp@@", "s0-2": "@@assets/webp/a065285a166e2802.webp@@", "s0-3": "@@assets/webp/37db44501a447847.webp@@", "s0-5": "@@assets/webp/6cad7f7b466cd878.webp@@", "s1-0": "@@assets/webp/69c70edee477978c.webp@@", "s1-1": "@@assets/webp/c793eef5108f4bad.webp@@", "s1-2": "@@assets/webp/846c2eaea842a7c4.webp@@", "s1-3": "@@assets/webp/0e7bfcf6ae911885.webp@@", "s1-5": "@@assets/webp/53ee07c2fddb5bce.webp@@", "s10-0": "@@assets/webp/aaf97d8f91265d60.webp@@", "s10-1": "@@assets/webp/6d34f9709b877716.webp@@", "s10-2": "@@assets/webp/ea0cb33df7f820f0.webp@@", "s10-3": "@@assets/webp/d606fe19873a044f.webp@@", "s10-5": "@@assets/webp/adc3f71668b4d80d.webp@@", "s11-0": "@@assets/webp/c3bcf8e7b9776d05.webp@@", "s11-1": "@@assets/webp/120bc944498dd398.webp@@", "s11-2": "@@assets/webp/3fc5bc385d1b97a8.webp@@", "s11-3": "@@assets/webp/7a1b765218c54d7e.webp@@", "s11-5": "@@assets/webp/8925c5f0965ff4d4.webp@@", "s2-0": "@@assets/webp/9a96954ab4f5433d.webp@@", "s2-1": "@@assets/webp/c4febea2d4fcb3c8.webp@@", "s2-2": "@@assets/webp/80ef9249f75dc97f.webp@@", "s2-3": "@@assets/webp/a8ebbb85db40e3cb.webp@@", "s2-5": "@@assets/webp/19d8bb4a8fe4e678.webp@@", "s3-0": "@@assets/webp/20a41f8c90ac09b0.webp@@", "s3-1": "@@assets/webp/b2efefa8e36d66df.webp@@", "s3-2": "@@assets/webp/6987a43fa68fdfa0.webp@@", "s3-3": "@@assets/webp/9543d4bef315eef6.webp@@", "s3-5": "@@assets/webp/ce623eb322cd2576.webp@@", "s4-0": "@@assets/webp/08b91b69871da939.webp@@", "s4-1": "@@assets/webp/157473b9a7f35c65.webp@@", "s4-2": "@@assets/webp/442c5e0fce855086.webp@@", "s4-3": "@@assets/webp/85d2529222315fcc.webp@@", "s4-5": "@@assets/webp/3a4772283e619de8.webp@@", "s5-0": "@@assets/webp/a47a5a0a91efd87c.webp@@", "s5-1": "@@assets/webp/18a1cdfa365c8f28.webp@@", "s5-2": "@@assets/webp/4fe59112b36a7e97.webp@@", "s5-3": "@@assets/webp/a2a49bf954fc3f44.webp@@", "s5-5": "@@assets/webp/fa11ba69a3db4136.webp@@", "s6-0": "@@assets/webp/9116f4de1b129d82.webp@@", "s6-1": "@@assets/webp/ebb3e7019f1c8c3d.webp@@", "s6-2": "@@assets/webp/e093bc8e4a7c03ae.webp@@", "s6-3": "@@assets/webp/d5c14751e8463a72.webp@@", "s6-5": "@@assets/webp/bd70ce313dd68609.webp@@", "s7-0": "@@assets/webp/93ec94d2424c339d.webp@@", "s7-1": "@@assets/webp/fad3eb754a3688f9.webp@@", "s7-2": "@@assets/webp/5a9c636812d9fd7e.webp@@", "s7-3": "@@assets/webp/b8e24a61a7d5e74c.webp@@", "s7-5": "@@assets/webp/2d9c8ca1394cc8ac.webp@@", "s8-0": "@@assets/webp/41ac97e2208003d3.webp@@", "s8-1": "@@assets/webp/e187384987cb48ab.webp@@", "s8-2": "@@assets/webp/6f0ec90baded1b6e.webp@@", "s8-3": "@@assets/webp/8d7440ec076e7d01.webp@@", "s8-5": "@@assets/webp/55a38857db5a505e.webp@@", "s9-0": "@@assets/webp/b4bc3ce13bf78305.webp@@", "s9-1": "@@assets/webp/48091d77f26e1e9b.webp@@", "s9-2": "@@assets/webp/ccc208e1952c540a.webp@@", "s9-3": "@@assets/webp/73821f237e796725.webp@@", "s9-5": "@@assets/webp/4da1d2a1bd4a632c.webp@@"});
const salonHairF=['บ๊อบ','ลอนยาว','เปียคู่'],salonHairM=['ผมสั้นฟู','ทรงกะลา','ผมหยิก','ผมลอนปัดข้าง']
// One slot per price in priceTable.outfit. Women and men share the slot, so a pair costs the same and opens at the same level.
// -1 = no picture of the man yet: the closet shows "เร็วๆ นี้" (never the woman's picture). null = hidden for that sex.
const outfitsF=[0,1,2,3,100,101,102,103,104,105]
const outfitsM=[null,204,206,208,200,203,207,205,201,202]
const labelsF=['แม่มดใบไม้','เบเรต์ชมพู','ชาวสวน','กระต่าย','แม่มดมิ้นต์','สตรอว์เบอร์รี','ดาราราตรี','ทานตะวัน','บาริสต้าเดซี่','นักสำรวจฟ้าใส']
const labelsM=[null,'เสื้อกันฝน','คนสวน','ชุดหนาว','แม่มดใบไม้','กะลาสี','เจ้าชาย','ชาวไร่','เชฟ','นักผจญภัย']
const boyOutfit={200:'starter',201:'chef',202:'adventurer',203:'sailor',204:'raincoat',205:'farmer',206:'gardener',207:'prince',208:'winter'}
let outfits=outfitsF,labels=labelsF,salonHair=salonHairF
const isBoy=id=>id>=200
function useSex(sex){
 outfits=sex==='m'?outfitsM:outfitsF
 labels=sex==='m'?labelsM:labelsF
 salonHair=sex==='m'?salonHairM:salonHairF
}
const hairCount=sex=>sex==='m'?4:3
const starterOf=sex=>sex==='m'?200:100
const ornaments=[
 {name:'ไม่ใส่'},
 {name:'โบชมพู'},
 {name:'เข็มกลัดดาว'},
 {name:'กิ๊บเดซี่'}
]
const stylePrompts=[
 {name:'เช้าที่คาเฟ่',help:'ใส่ชุดบาริสต้าเดซี่หรือสตรอว์เบอร์รี คู่กับโบชมพูหรือเข็มกลัดดาว',dresses:[104,101],accessories:[1,2]},
 {name:'เดินเล่นในสวน',help:'ใส่ชุดแม่มดใบไม้หรือทานตะวัน คู่กับกิ๊บเดซี่หรือโบชมพู',dresses:[0,103],accessories:[3,1]},
 {name:'ออกสำรวจเมือง',help:'ใส่ชุดนักสำรวจฟ้าใสหรือชาวสวน คู่กับเข็มกลัดดาวหรือกิ๊บเดซี่',dresses:[105,2],accessories:[2,3]}
]
const freshWardrobe=()=>({ornament:0,items:[0],favorites:[null,null,null],fashionDay:0})
function wardrobe(){
 if(!s.wardrobe)s.wardrobe=freshWardrobe()
 return s.wardrobe
}
function wornLook(){
 return {id:s.wear,h:s.hair,t:s.tone,a:wardrobe().ornament,hat:s.hat!==false}
}
function salonSource(id,h){
 return id>=104?'f'+(id-104)+'-'+h:'s'+(id-100+h*4)
}
function hairSprite(id,h,t){
 const sprite=salonSource(id,h)
 return t===4?sprite:sprite+'-'+t
}
function styled(id,h,t,c='',hat=s.hat!==false,hi=false){
 if(isBoy(id))return boyPicture({id,h,t,a:0,hat},c,hi)
 return pic(hairSprite(id,h,t),c)
}
const combinedLooks=new Map()
// hi=true: the 512px picture, used only by the big salon mirror. Women have one only when girlHi lists it.
function lookPicture(look,c='',hi=false){
 const {id,h,t,a}=look
 if(isBoy(id))return boyPicture(look,c,hi)
 const pose=id>=100?salonSource(id,h):String(id)
 const sprite=id>=100?hairSprite(id,h,t):pose
 const base=hi&&girlHi[sprite]||art[sprite]
 if(!a)return id>=100&&!(hi&&girlHi[sprite])?styled(id,h,t,c):'<img draggable="false" alt="" class="'+c+'" src="'+base+'">'
 const key=(base===art[sprite]?'':'H')+sprite+':'+a,cached=combinedLooks.get(key)
 const handler=cached?'':` onload="paintAccessory(this,'${pose}','${key}',${a})"`
 return `<img draggable="false" alt="" class="${c}" src="${cached||base}"${handler}>`
}
function worn(c=''){return lookPicture(wornLook(),c)}

const ornamentPositions={
 0:[[.68,.38,.19],[.39,.629,.16],[.35,.391,.20]],
 1:[[.71,.29,.20],[.38,.629,.16],[.33,.367,.20]],
 2:[[.69,.36,.19],[.58,.667,.16],[.34,.393,.19]],
 3:[[.65,.44,.18],[.597,.656,.16],[.361,.414,.18]],
 100:[[.70,.365,.20],[.353,.604,.17],[.312,.398,.19]],
 101:[[.72,.25,.18],[.38,.618,.16],[.307,.32,.20]],
 102:[[.70,.29,.20],[.375,.616,.16],[.326,.41,.18]],
 103:[[.72,.24,.19],[.395,.589,.16],[.285,.29,.19]],
 104:[[.73,.23,.20],[.60,.56,.16],[.30,.235,.20]],
 105:[[.73,.23,.20],[.56,.59,.16],[.31,.25,.20]]
}
const witchClipFit={
 s0:[.294,.381,.188],s4:[.33,.386,.184],s8:[.312,.409,.181]
}
async function paintAccessory(img,pose,key,ornament){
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
   paintSmallAccessory(context,icon,pose,ornament)
   source=canvas.toDataURL()
   if(combinedLooks.size>=48)combinedLooks.delete(combinedLooks.keys().next().value)
   combinedLooks.set(key,source)
  }catch{return}
 }
 img.src=source
}
function paintSmallAccessory(context,icon,pose,ornament){
 const {width,height}=context.canvas
 const id=/^\d+$/.test(pose)?Number(pose):pose.startsWith('f')?104+Number(pose[1]):100+(Number(pose.slice(1))%4)
 const [x0,y0,size0]=ornament===3&&witchClipFit[pose]?witchClipFit[pose]:ornamentPositions[id][ornament-1]
 // The positions were tuned on the old canvases. girlFit carries them to the trimmed ones (tools/sprites.py).
 const fit=girlFit[pose]||[1,0,1,0],x=x0*fit[0]+fit[1],y=y0*fit[2]+fit[3],size=size0*fit[0]
 drawAccessory(context,icon,x,y,size,ornament,width,height)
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

// ---- The man: a head (hair x hat x dye) drawn over a body (outfit x hat), cut at the chin. See tools/sprites.py.
// x, y and size are ratios of the canvas, per ornament (bow, star pin, daisy clip), without and with the witch hat.
const boyOrnaments={
 0:[[.30,.215,.22],[.40,.60,.15],[.27,.275,.19]],
 1:[[.50,.30,.22],[.40,.60,.15],[.29,.30,.19]]
}
const partCache=new Map()
function loadPart(url){
 let p=partCache.get(url)
 if(!p){p=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});partCache.set(url,p)}
 return p
}
const blankPicture=(w,h)=>'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 '+w+' '+h+'%27/%3E'
// A look is drawn once into one image and kept, like the woman's accessory pictures. Until then an empty picture of the
// same shape holds the place, so the layout does not jump.
function boyPicture(look,c='',hi=false){
 const {id,h,t,a}=look,hat=look.hat!==false,key=[id,h,t,a||0,hat?1:0,hi?1:0].join('.'),cached=combinedLooks.get('b'+key)
 const w=hi?boyBox.LW:boyBox.W,ht=hi?boyBox.LH:boyBox.H
 return `<img draggable="false" alt="" class="${c}" src="${cached||blankPicture(w,ht)}"${cached?'':` data-boy="${key}" onload="paintBoy(this)"`}>`
}
async function boyCompose(id,h,t,a,hat,hi){
 const W=hi?boyBox.LW:boyBox.W,H=hi?boyBox.LH:boyBox.H,cut=hi?boyBox.Lcut:boyBox.cut,tier=hi?1:0
 const [body,head,icon]=await Promise.all([loadPart(boyArt['b-'+boyOutfit[id]+'-'+hat][tier]),loadPart(boyArt['h-'+h+'-'+hat+'-'+t][tier]),a?loadPart(art['orn'+a]):null])
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const context=canvas.getContext('2d')
 context.drawImage(body,0,cut)
 context.drawImage(head,0,0)
 if(a){const [x,y,size]=boyOrnaments[hat][a-1];drawAccessory(context,icon,x,y,size,a,W,H)}
 return canvas.toDataURL('image/webp',.92)
}
async function paintBoy(img){
 img.onload=null
 const key='b'+img.dataset.boy
 let source=combinedLooks.get(key)
 if(!source){
  const [id,h,t,a,hat,hi]=img.dataset.boy.split('.').map(Number)
  try{source=await boyCompose(id,h,t,a,hat,hi)}catch{return}
  if(combinedLooks.size>=48)combinedLooks.delete(combinedLooks.keys().next().value)
  combinedLooks.set(key,source)
 }
 img.src=source
}

let trial,salonTab='clothes',ownedOnly=false
// Hair already on the player, or in a saved favourite look, is not charged again.
const hairOwned=(h,t)=>h===s.hair&&t===s.tone||wardrobe().favorites.some(f=>f&&f.id>=100&&f.h===h&&f.t===t)
const needsHair=({id,h,t})=>id>=100&&!hairOwned(h,t)
const hatOf=look=>isBoy(look.id)?look.hat!==false:true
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
   ${isBoy(id)?`<label class="spread hatSwitch"><span>หมวกแม่มด</span><input type="checkbox" id="hatSwitch" ${trial.hat!==false?'checked':''} onchange="styleChange('hat',this.checked)"></label>`:''}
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
 if(key==='id'&&isBoy(value)&&trial.hat===undefined)trial.hat=true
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
 if(isBoy(id))s.hat=trial.hat!==false
 save();ring();closePanel()
 if(region)region.hero.innerHTML=worn()
 else if(indoors)indoors.hero.innerHTML=worn()
 else map()
 msg(total?'ซื้อและใส่เรียบร้อย':'ใส่ลุคนี้แล้ว')
}
// The themes name the women's dresses. A man wears the one in the same slot (same price, same level).
const themeDresses=theme=>theme.dresses.map(id=>outfits[outfitsF.indexOf(id)]).filter(id=>id!==null&&id>=0)
const themeHelp=theme=>isBoy(s.wear)||s.sex==='m'?'ใส่ชุด'+themeDresses(theme).map(id=>labels[outfits.indexOf(id)]).join('หรือ')+' คู่กับ'+theme.accessories.map(a=>ornaments[a].name).join('หรือ'):theme.help
function fashionShow(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 const look=wornLook(),entered=wardrobe().fashionDay===day
 const pass=themeDresses(theme).includes(look.id)&&theme.accessories.includes(look.a)
 show(11,'แต่งตัวตามธีม',`<div class="salonTop"><div class="mirror salonMirror">${worn()}</div><div class="salonDetails">
 <h3>${theme.name}</h3><small>${themeHelp(theme)}</small><small>รางวัล ${currency(25)} ${currency(1,13)}</small></div></div>
 <button class="primary" onclick="enterFashion()" ${entered||!pass?'disabled':''}>${entered?'รับรางวัลวันนี้แล้ว':pass?'ส่งลุคเข้าประกวด':'เปลี่ยนชุดให้ตรงธีม'}</button>
 <button class="soft" onclick="closet()">กลับห้องแต่งตัว</button>`)
}
function enterFashion(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 if(wardrobe().fashionDay===day||!themeDresses(theme).includes(s.wear)||!theme.accessories.includes(wardrobe().ornament))return
 wardrobe().fashionDay=day
 s.coins+=25
 s.stars++
 save()
 if(!region&&!indoors)map()
 ring()
 fashionShow()
 msg('ได้รางวัล 25 เหรียญและ 1 ดาว')
}


useSex(s.sex)
