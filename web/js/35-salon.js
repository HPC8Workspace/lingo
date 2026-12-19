const dyeColors=['#894c34','#383346','#ebb950','#ea7491','#a844b1','#599fac']
const dyeNames=['เกาลัด','ดำ','น้ำผึ้ง','กุหลาบ','องุ่น','ฟ้าหม่น']
Object.assign(art,{"f0-0": "@@assets/webp/96f5ee1d907a6ec1.webp@@", "f0-1": "@@assets/webp/f47923eed4f51143.webp@@", "f0-2": "@@assets/webp/eeafa660c91853c6.webp@@", "f1-0": "@@assets/webp/d91a26526eea8561.webp@@", "f1-1": "@@assets/webp/8741c4db65652580.webp@@", "f1-2": "@@assets/webp/dd1f2af40a3a0848.webp@@", "orn1": "@@assets/webp/6b9ae37b962c78a2.webp@@", "orn2": "@@assets/webp/ac692991d442a957.webp@@", "orn3": "@@assets/webp/b5eca92620027868.webp@@", "f0-0-0": "@@assets/webp/e17b1d9b97a01fb5.webp@@", "f0-0-1": "@@assets/webp/2a10f4449842b257.webp@@", "f0-0-2": "@@assets/webp/0fe394ad18621ce5.webp@@", "f0-0-3": "@@assets/webp/17ccdb2355d930ac.webp@@", "f0-0-5": "@@assets/webp/13c85446a6c2c211.webp@@", "f0-1-0": "@@assets/webp/6f96a87b1787de3b.webp@@", "f0-1-1": "@@assets/webp/9ea2ad2012f0a60f.webp@@", "f0-1-2": "@@assets/webp/69c800d7245c5387.webp@@", "f0-1-3": "@@assets/webp/f1563426cd18780a.webp@@", "f0-1-5": "@@assets/webp/ebb940282e7117ed.webp@@", "f0-2-0": "@@assets/webp/715f8036cccebf83.webp@@", "f0-2-1": "@@assets/webp/c0a20a0f345022b3.webp@@", "f0-2-2": "@@assets/webp/c734162a963d9cbf.webp@@", "f0-2-3": "@@assets/webp/4cdfdbd933f4dc9f.webp@@", "f0-2-5": "@@assets/webp/bba96aaf93c3a630.webp@@", "f1-0-0": "@@assets/webp/d6c9413106191211.webp@@", "f1-0-1": "@@assets/webp/d7cc9bf0574d3500.webp@@", "f1-0-2": "@@assets/webp/d133cf8782813e44.webp@@", "f1-0-3": "@@assets/webp/49ed0d46c293928a.webp@@", "f1-0-5": "@@assets/webp/938014f80d0a9aeb.webp@@", "f1-1-0": "@@assets/webp/6e1c1f8c91e42696.webp@@", "f1-1-1": "@@assets/webp/cb476ae09c805244.webp@@", "f1-1-2": "@@assets/webp/8485368c27371c9e.webp@@", "f1-1-3": "@@assets/webp/a002be111373a876.webp@@", "f1-1-5": "@@assets/webp/48b1e8f3dc23c0c2.webp@@", "f1-2-0": "@@assets/webp/ef7aec02eb7805b9.webp@@", "f1-2-1": "@@assets/webp/8892dfe2bb468f2e.webp@@", "f1-2-2": "@@assets/webp/c8466729e8a86fd9.webp@@", "f1-2-3": "@@assets/webp/89900a8448289088.webp@@", "f1-2-5": "@@assets/webp/a206641d13804f9c.webp@@", "s0-0": "@@assets/webp/9896c50266c4fcb6.webp@@", "s0-1": "@@assets/webp/6ee2d04e4dbccd28.webp@@", "s0-2": "@@assets/webp/f90977a6cc1034c8.webp@@", "s0-3": "@@assets/webp/c390a9b055a5be07.webp@@", "s0-5": "@@assets/webp/6c735adf90593680.webp@@", "s1-0": "@@assets/webp/d671ed7477d90df4.webp@@", "s1-1": "@@assets/webp/9686bd17fd067184.webp@@", "s1-2": "@@assets/webp/fd6c3482e9f693a1.webp@@", "s1-3": "@@assets/webp/fb2029268855fed8.webp@@", "s1-5": "@@assets/webp/dfc3b8a3c0e4e376.webp@@", "s10-0": "@@assets/webp/9d579d4fcdc82139.webp@@", "s10-1": "@@assets/webp/38a3dd969ef588a7.webp@@", "s10-2": "@@assets/webp/e29e7b229706524f.webp@@", "s10-3": "@@assets/webp/483e07f2ca321a00.webp@@", "s10-5": "@@assets/webp/3609b820b5300dd1.webp@@", "s11-0": "@@assets/webp/fa0cd073017c1102.webp@@", "s11-1": "@@assets/webp/f97f5359e3ce2552.webp@@", "s11-2": "@@assets/webp/3d4076a7fed2d478.webp@@", "s11-3": "@@assets/webp/38958befc50a282c.webp@@", "s11-5": "@@assets/webp/dcdd0a86aa91f786.webp@@", "s2-0": "@@assets/webp/9c80b2fa583493dc.webp@@", "s2-1": "@@assets/webp/c1ebc0f211a26cbf.webp@@", "s2-2": "@@assets/webp/6de21879ec001573.webp@@", "s2-3": "@@assets/webp/3b2c9d5b9f66beef.webp@@", "s2-5": "@@assets/webp/b111b20d624c22ae.webp@@", "s3-0": "@@assets/webp/30eec08384e53f5b.webp@@", "s3-1": "@@assets/webp/c4963c9c3ba26dca.webp@@", "s3-2": "@@assets/webp/d8836c449d74e00f.webp@@", "s3-3": "@@assets/webp/1103794dcb7d23d9.webp@@", "s3-5": "@@assets/webp/e7dcf38f93fbe527.webp@@", "s4-0": "@@assets/webp/99f93346cc1be277.webp@@", "s4-1": "@@assets/webp/8770e27c0b2adee4.webp@@", "s4-2": "@@assets/webp/44a118efcb7bd852.webp@@", "s4-3": "@@assets/webp/9f380747dd3b47e2.webp@@", "s4-5": "@@assets/webp/0497bba6e2dc3916.webp@@", "s5-0": "@@assets/webp/ebe0869a2ba4c342.webp@@", "s5-1": "@@assets/webp/3a9d748b34b058ed.webp@@", "s5-2": "@@assets/webp/003ddba13662f426.webp@@", "s5-3": "@@assets/webp/31ea1ea739c96a85.webp@@", "s5-5": "@@assets/webp/62cd031c5698e773.webp@@", "s6-0": "@@assets/webp/7da7b2a9d3d4f8a8.webp@@", "s6-1": "@@assets/webp/7e0257c94b36a7fb.webp@@", "s6-2": "@@assets/webp/da36321523acda3a.webp@@", "s6-3": "@@assets/webp/7232a997963b2711.webp@@", "s6-5": "@@assets/webp/34a1b8bec99abb8f.webp@@", "s7-0": "@@assets/webp/69cacf37d9f24ef2.webp@@", "s7-1": "@@assets/webp/11d662ce47c119ac.webp@@", "s7-2": "@@assets/webp/31a5b65fe321dd91.webp@@", "s7-3": "@@assets/webp/a0e232ae26f8278d.webp@@", "s7-5": "@@assets/webp/7702a2a0c6d56bec.webp@@", "s8-0": "@@assets/webp/3d509875de7751cc.webp@@", "s8-1": "@@assets/webp/8df308a8c6b7bfdd.webp@@", "s8-2": "@@assets/webp/dada174d1bcb9a95.webp@@", "s8-3": "@@assets/webp/f72aaaf88ed874dc.webp@@", "s8-5": "@@assets/webp/40bc6e5159b03a7c.webp@@", "s9-0": "@@assets/webp/3f8963f6bb66057e.webp@@", "s9-1": "@@assets/webp/b1ca3c1799d5c2ea.webp@@", "s9-2": "@@assets/webp/354fd80308b34f62.webp@@", "s9-3": "@@assets/webp/3ee019f672c55d07.webp@@", "s9-5": "@@assets/webp/d1675e9bb6fb114e.webp@@"});
const salonHair=['บ๊อบ','ลอนยาว','เปียคู่']
const outfits=[0,1,2,3,100,101,102,103,104,105]
const labels=['แม่มดใบไม้','เบเรต์ชมพู','ชาวสวน','กระต่าย','แม่มดมิ้นต์','สตรอว์เบอร์รี','ดาราราตรี','ทานตะวัน','บาริสต้าเดซี่','นักสำรวจฟ้าใส']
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
 return {id:s.wear,h:s.hair,t:s.tone,a:wardrobe().ornament}
}
function salonSource(id,h){
 return id>=104?'f'+(id-104)+'-'+h:'s'+(id-100+h*4)
}
function hairSprite(id,h,t){
 const sprite=salonSource(id,h)
 return t===4?sprite:sprite+'-'+t
}
function styled(id,h,t,c=''){
 return pic(hairSprite(id,h,t),c)
}
const combinedLooks=new Map()
function lookPicture({id,h,t,a},c=''){
 if(!a)return id>=100?styled(id,h,t,c):pic(id,c)
 const pose=id>=100?salonSource(id,h):String(id)
 const sprite=id>=100?hairSprite(id,h,t):pose
 const key=sprite+':'+a,cached=combinedLooks.get(key)
 const handler=cached?'':` onload="paintAccessory(this,'${pose}','${key}',${a})"`
 return `<img draggable="false" alt="" class="${c}" src="${cached||art[sprite]}"${handler}>`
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
 const [x,y,size]=ornament===3&&witchClipFit[pose]?witchClipFit[pose]:ornamentPositions[id][ornament-1]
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

let trial,salonTab='clothes',ownedOnly=false
// Hair already on the player, or in a saved favourite look, is not charged again.
const hairOwned=(h,t)=>h===s.hair&&t===s.tone||wardrobe().favorites.some(f=>f&&f.id>=100&&f.h===h&&f.t===t)
const needsHair=({id,h,t})=>id>=100&&!hairOwned(h,t)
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
  <div class="mirror salonMirror">${lookPicture(trial)}<b>${labels[index]}</b></div>
  <div class="salonDetails">
   <strong>${id>=100?salonHair[h]+' · '+dyeNames[t]:'ทรงเดิมประจำชุด'}</strong>
   <small>${ornaments[a].name}</small>
   <button class="primary ${locked?'lockedBtn':''}" onclick="buyLook()" ${!locked&&total>s.coins?'disabled':''}>${total?'ซื้อและใส่ '+currency(total):'ใส่ลุคนี้'}</button>
   ${locked?`<small>${lockText(need.lv)}</small>`:total>s.coins?`<small>ขาดอีก ${total-s.coins} เหรียญ</small>`:''}
  </div>
 </div>
 <nav class="salonTabs" aria-label="เลือกหมวด">${tabBar}</nav>
 ${salonTab==='clothes'?salonClothes():salonTab==='hair'?salonHairControls():salonTab==='extras'?salonJewelry():salonFavorites()}
 <div class="duos"><button class="soft" onclick="fashionShow()">แต่งตัวตามธีม</button><button class="soft" onclick="festival()">ลานกิจกรรม</button></div>`,currency())
}
function salonClothes(){
 const items=[4,5,6,7,8,9,0,1,2,3].filter(i=>!ownedOnly||s.own.includes(outfits[i]))
 return `<div class="spread"><strong>ตู้เสื้อผ้า</strong><button class="soft" aria-pressed="${ownedOnly}" onclick="ownedOnly=!ownedOnly;fitting()">${ownedOnly?'ดูทุกชุด':'เฉพาะชุดที่มี'}</button></div>
 <div class="looks salonGrid">${items.map(i=>{
  const id=outfits[i],owned=s.own.includes(id),price=priceOf('outfit',i)
  return `<button class="card ${trial.id===id?'equipped':''}" aria-pressed="${trial.id===id}" onclick="styleChange('id',${id})">
   ${id>=100?styled(id,trial.h,trial.t):pic(id)}
   <b>${labels[i]}</b><small>${s.wear===id?'ใส่อยู่':owned?'มีแล้ว':!hasLevel(price.lv)?lockTag(price.lv):price.coins?currency(price.coins):'ฟรี'}</small></button>`
 }).join('')}</div>`
}
function salonHairControls(){
 return `<div class="salon salonHair"><b>ทรงผม</b>
 <div class="hair">${salonHair.map((label,index)=>`<button class="${trial.id>=100&&trial.h===index?'primary':'soft'}" aria-pressed="${trial.id>=100&&trial.h===index}" onclick="styleChange('h',${index})">${styled(trial.id>=100?trial.id:100,index,trial.t)}<span>${label}</span></button>`).join('')}</div>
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
 save();ring();closePanel()
 if(region)region.hero.innerHTML=worn()
 else if(indoors)indoors.hero.innerHTML=worn()
 else map()
 msg(total?'ซื้อและใส่เรียบร้อย':'ใส่ลุคนี้แล้ว')
}
function fashionShow(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 const look=wornLook(),entered=wardrobe().fashionDay===day
 const pass=theme.dresses.includes(look.id)&&theme.accessories.includes(look.a)
 show(11,'แต่งตัวตามธีม',`<div class="salonTop"><div class="mirror salonMirror">${worn()}</div><div class="salonDetails">
 <h3>${theme.name}</h3><small>${theme.help}</small><small>รางวัล ${currency(25)} ${currency(1,13)}</small></div></div>
 <button class="primary" onclick="enterFashion()" ${entered||!pass?'disabled':''}>${entered?'รับรางวัลวันนี้แล้ว':pass?'ส่งลุคเข้าประกวด':'เปลี่ยนชุดให้ตรงธีม'}</button>
 <button class="soft" onclick="closet()">กลับห้องแต่งตัว</button>`)
}
function enterFashion(){
 const day=dailyState().day,theme=stylePrompts[(day-1)%stylePrompts.length]
 if(wardrobe().fashionDay===day||!theme.dresses.includes(s.wear)||!theme.accessories.includes(wardrobe().ornament))return
 wardrobe().fashionDay=day
 s.coins+=25
 s.stars++
 save()
 if(!region&&!indoors)map()
 ring()
 fashionShow()
 msg('ได้รางวัล 25 เหรียญและ 1 ดาว')
}

