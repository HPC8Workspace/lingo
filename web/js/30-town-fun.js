const festivalWords=[
 ['wave','คลื่น','Watch the waves roll in.','ดูคลื่นที่ซัดเข้าฝั่งสิ'],
 ['shore','ชายฝั่ง','We walked along the shore.','เราเดินเลียบชายฝั่ง'],
 ['pearl','ไข่มุก','This pearl is round and smooth.','ไข่มุกเม็ดนี้กลมและเรียบ'],
 ['sailor','กะลาสี','The sailor waved at us.','กะลาสีโบกมือให้เรา'],
 ['race','การวิ่งแข่ง','The race starts on the beach.','การวิ่งแข่งเริ่มที่ชายหาด'],
 ['finish line','เส้นชัย','We crossed the finish line together.','เราวิ่งข้ามเส้นชัยพร้อมกัน'],
 ['harvest','เก็บเกี่ยว','We harvest carrots in the morning.','เราเก็บแครอตตอนเช้า'],
 ['sprout','ต้นอ่อน','A little sprout is growing.','ต้นอ่อนเล็ก ๆ กำลังเติบโต'],
 ['petal','กลีบดอกไม้','A pink petal fell on my hat.','กลีบดอกไม้สีชมพูตกลงบนหมวกฉัน'],
 ['bouquet','ช่อดอกไม้','I made this bouquet for you.','ฉันจัดช่อดอกไม้นี้ให้คุณ'],
 ['ribbon','ริบบิ้น','Tie a ribbon around the flowers.','ผูกริบบิ้นรอบดอกไม้'],
 ['seed','เมล็ดพันธุ์','Plant a seed in the soil.','ปลูกเมล็ดพันธุ์ลงในดิน'],
 ['summit','ยอดเขา','We reached the summit before noon.','เราถึงยอดเขาก่อนเที่ยง'],
 ['trail','เส้นทางเดินป่า','Follow the trail to the lake.','เดินตามทางไปที่ทะเลสาบ'],
 ['backpack','เป้สะพายหลัง','My backpack is too heavy.','เป้ของฉันหนักเกินไป'],
 ['picnic','การปิกนิก','Shall we have a picnic here?','ปิกนิกกันที่นี่ดีไหม'],
 ['breeze','สายลมอ่อน ๆ','I can feel a cool breeze.','ฉันรู้สึกถึงลมเย็นอ่อน ๆ'],
 ['hike','เดินป่า','We like to hike in the hills.','เราชอบเดินป่าบนเนินเขา'],
 ['echo','เสียงสะท้อน','Can you hear the echo?','ได้ยินเสียงสะท้อนไหม'],
 ['glow','เรืองแสง','These stones glow at night.','หินพวกนี้เรืองแสงตอนกลางคืน'],
 ['gem','อัญมณี','I found a purple gem.','ฉันเจออัญมณีสีม่วง'],
 ['shadow','เงา','Look at your shadow on the wall.','ดูเงาของคุณบนผนังสิ'],
 ['paintbrush','พู่กัน','Dip the paintbrush in water.','จุ่มพู่กันลงในน้ำ'],
 ['shade','เฉดสี','I love this shade of blue.','ฉันชอบสีฟ้าเฉดนี้']
]
// name, role, lost item, favorite flower, invitation and replies, outing
const locals=[
 ['Kai','กัปตันเรือ',52,'เรือใบจำลอง',27,'ชมอาทิตย์ตก',
 ['Want to hear a secret about the sea?','อยากรู้ความลับของทะเลไหม'],
 ['Tell me!','The waves sound like music when you are here.','พอมีคุณอยู่ด้วย เสียงคลื่นก็เหมือนเสียงเพลงเลย'],
 ['Let me guess.','Here is a hint. Listen to the waves.','ใบ้ให้นะ ลองฟังเสียงคลื่นดูสิ'],
 ['The sunset is beautiful. Can I hold your hand?','พระอาทิตย์ตกสวยจัง ขอจับมือคุณได้ไหม'],
 ['I will remember this evening forever.','ผมจะจดจำเย็นวันนี้ตลอดไป']],
 ['Finn','เจ้าของไร่',23,'แอปเปิล',26,'ปิกนิกในไร่',
 ['What should we grow together?','เราปลูกอะไรด้วยกันดี'],
 ['Pink tulips!','My favorite! Let’s plant a whole field.','ของโปรดผมเลย ปลูกให้เต็มทุ่งกันเถอะ'],
 ['Carrots!','Great! The rabbits will love you.','เยี่ยม กระต่ายต้องรักคุณแน่ ๆ'],
 ['I baked you an apple pie. Want to share it?','ผมอบพายแอปเปิลมาให้ แบ่งกันกินไหม'],
 ['You make every day feel like spring.','คุณทำให้ทุกวันสดใสเหมือนฤดูใบไม้ผลิ']],
 ['Theo','นักเดินป่า',37,'เป้สีเขียว',28,'ดูดาวบนยอดเขา',
 ['Would you like to see my favorite trail?','อยากไปดูเส้นทางโปรดของผมไหม'],
 ['Lead the way!','Stay close. We can see the whole valley from here.','ตามมาใกล้ ๆ นะ จากตรงนี้มองเห็นทั้งหุบเขาเลย'],
 ['Can we rest first?','Of course. I brought some tea for us.','ได้สิ ผมเอาชามาฝากด้วย'],
 ['A shooting star! Shall we make a wish together?','ดาวตกแน่ะ อธิษฐานด้วยกันไหม'],
 ['My wish came true when you arrived.','พรของผมเป็นจริงตอนที่คุณมาถึงแล้ว'],
 ],
 ['Noah','นักสำรวจผลึก',59,'ผลึกสีม่วง',27,'วาดรูปริมแอ่งน้ำ',
 ['Which color should I use for the cave?','ผมควรใช้สีอะไรวาดถ้ำดี'],
 ['A soft purple.','It reminds me of my first crystal.','สีนี้ทำให้ผมนึกถึงผลึกก้อนแรกของผม'],
 ['A bright blue.','Like the water! Let’s try it.','เหมือนน้ำเลย ลองกันเถอะ'],
 ['May I draw a picture of us together?','ขอวาดรูปเราสองคนคู่กันได้ไหม'],
 ['This is my favorite page in the whole book.','หน้านี้เป็นหน้าโปรดของผมในสมุดทั้งเล่มเลย']]
]

const localArt=i=>i>=4?'g'+(i-4):4+i
const localIcon=i=>i>=4?'gi'+(i-4):4+i
const localName=i=>i>=4?locals[i-4][0]:places[i][2]
const flowerNames=['ทิวลิป','เดซี่','กุหลาบ']
const socialButton=()=>`<button class="primary pink" onclick="social()">${pic(29,'inline')} เพื่อนต่างเมือง · รู้จัก ${loveKnown()}/8</button>`
const vocabButton=()=>`<button class="soft" onclick="vocab()">ศัพท์ท่องเที่ยวและงานอดิเรก · ${s.festivalBook.length}/24</button>`
const backFun='<button class="soft" onclick="festival()">กลับลานกิจกรรม</button>'
const goBack=(d,label='กลับไปคุยต่อ')=>`<button class="soft" onclick="meet(${d})">${label}</button>`
function refreshTown(){
 if(region)refreshRegion()
 else if(!indoors)map()
}
function festival(){
 const items=[
 ['g0','วิ่งแข่ง','ชิงชัยริมทะเล','race()','#ceeffe'],
 [26,'เก็บดอกไม้','ตามใบสั่ง','gather()','#e2f3be'],
 [37,'ตามหาของ','ช่วยเพื่อนต่างเมือง','lostList()','#ffe7ae'],
 ['palette','ระบายสี','เลือกได้ 3 ภาพ','coloring()','#e8ddff'],
 [28,'จัดช่อดอกไม้',s.bouquet?'มีช่อพร้อมให้':'ส่งให้คนพิเศษ','arrange()','#ffdae4'],
 [29,'เพื่อนต่างเมือง','คุย · ให้ของ · สนิทกัน','social()','#ffe2ce'],
 [11,'แต่งตัว','ร้านทำผมและชุด','closet()','#ffdfed'],
 [35,'สมุดศัพท์ใหม่',s.festivalBook.length+' / 24 คำ','vocab()','#c9f3e7']]
 show(34,'ลานกิจกรรม',`${currentFairButton()}<div class="spread"><b>งานเทศกาลมะลิ</b><span class="chip">${pic(13)} เล่นสำเร็จ ${s.miniWins.length}/5 เกม</span></div>
 <div class="funGrid">${items.map(([a,b,c,act,bg],i)=>`<button class="card" style="--bg:${bg}" onclick="${act}">${s.miniWins.includes(i)?pic(33,'won'):''}${pic(a)}<b>${b}</b><small>${c}</small></button>`).join('')}</div>
 <small class="title">รับดาวเมื่อเล่นสำเร็จครั้งแรกในแต่ละเกม • เล่นซ้ำเพื่อเก็บเหรียญได้</small>`,currency())
 panel.classList.add('excursion')
}
function prize(game,coins,title,body,again){
 const first=!s.miniWins.includes(game),full=quotaTake('mini')
 if(!full)coins=lessPay(coins)
 if(first){s.miniWins.push(game);s.stars++}
 const gain=first?grantXp('mini:'+game,xpRules.mini):grantXp('miniAgain',xpRules.miniAgain,xpRules.miniAgainCap)
 s.coins+=coins;save();refreshTown();ring()
 show(33,title,`<div class="center">${first?currency('+1',13):''}${currency('+'+coins)}${xpChip(gain)}</div>${full?'':'<small class="title">'+quotaText('มินิเกม')+'</small>'}${body}
 ${again?`<button class="primary" onclick="${again}">เล่นอีกครั้ง</button>`:''}${backFun}`,currency())
}
function vocab(d=0){
 show(31,'ศัพท์แสนสนุก',`<div class="duos">${trips.map(([a],i)=>`<button class="${d===i?'primary':'soft'}" onclick="vocab(${i})">${a}</button>`).join('')}</div>
 <div class="grid">${festivalWords.slice(6*d,6*d+6).map(([en],j)=>`<button class="card" onclick="flash(${6*d+j})">${pic(s.festivalBook.includes(6*d+j)?33:35,'inline')} ${en}</button>`).join('')}</div>
 <button class="primary" onclick="soundMatch(${d})">ทายคำจากเสียง</button>${backFun}`,`<span class="chip">${s.festivalBook.length}/24</span>`)
}
function flash(i){
 const [en,th,q,t]=festivalWords[i],d=Math.floor(i/6)
 if(!s.festivalBook.includes(i)){s.festivalBook.push(i);save()}
 show(31,trips[d][0],`<div class="title"><h2>${en}</h2><button class="link" onclick="play(festivalWords[${i}][0])">${ico('play')} ฟังคำศัพท์</button>
 <button class="link" onclick="this.textContent=festivalWords[${i}][1]">ดูความหมาย</button></div>${bubble(q,t)}
 <button class="primary" onclick="flash(${6*d+(i+1)%6})">คำถัดไป</button><button class="soft" onclick="vocab(${d})">กลับสมุดศัพท์</button>`)
 if(s.auto)play()
}
function soundMatch(d){
 const ids=mix([0,1,2,3,4,5]).slice(0,3).map(i=>d*6+i)
 current=festivalWords[ids[0]][0]
 show(35,'ฟังแล้วเลือกความหมาย',`<button class="primary" onclick="play()">${ico('play')} ฟังคำศัพท์</button>
 ${mix(ids).map(i=>`<button class="soft" onclick="if(${i===ids[0]}){ring();flash(${i})}else{this.disabled=true;play(current,true);msg('ฟังช้า ๆ อีกครั้งนะ')}">${festivalWords[i][1]}</button>`).join('')}
 <button class="link" onclick="vocab(${d})">กลับสมุดศัพท์</button>`)
 play()
}
// The salon sheet uses violet as a hair mask. Cache tinted sprites, never change skin or clothing.
