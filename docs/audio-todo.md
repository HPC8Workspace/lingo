# ประโยคที่ยังไม่มีเสียง

เสียงในเกมเป็นไฟล์ mp3 สร้างไว้ล่วงหน้าและฝังในเกม (จากข้อมูลใน licenses/ ทำด้วย Piper TTS เสียง joe และ ljspeech) เกมไม่ใช้ TTS ของเครื่อง ประโยคที่ไม่มีไฟล์จะแสดงเป็นข้อความอย่างเดียว

ไฟล์นี้รวบรวมประโยคใหม่ทั้งหมด เพื่อสร้างเสียงครั้งเดียวก่อน V1.0 แล้วเพิ่มลงตาราง `voice` ทุก PR ที่เพิ่มประโยคอังกฤษใหม่ต้องเพิ่มแถวที่นี่ ถ้าแก้ข้อความในโค้ด ต้องแก้ที่นี่ด้วย (ข้อความต้องตรงกันทุกตัวอักษร เพราะตาราง `voice` ใช้ข้อความเป็นคีย์)

ไม่ต้องสร้างเสียง: ประโยคที่ผู้เล่นตอบซึ่งสร้างจากแม่แบบ (จำนวน × ชนิดพืช) และป้ายปุ่มสองภาษา

สถานะ: ร่าง = เขียนในแผนแล้วแต่ยังไม่อยู่ในโค้ด, ในโค้ด = ใช้ในเกมแล้วแต่ยังไม่มีเสียง, มีเสียง = เพิ่มไฟล์แล้ว (ลบแถวออกได้)

## V0.20 นอนและวันใหม่ (PR A)

| ประโยค | ใช้ที่ | ผู้พูด | สถานะ |
|---|---|---|---|
| Good night! | ปุ่มยืนยันนอน (ป้ายสองภาษา "Good night! · นอนเลย") และชื่อฉากนอน | ผู้เล่น | ในโค้ด |
| Good morning! It's a new day. | การ์ดเช้า (`morningCard()` ใน 52-sleep.js) | ผู้บรรยาย | ในโค้ด |
| It's late. Go home and get some sleep. | คำใบ้กลางคืน (ข้อความแจ้งตอนเข้าสู่กลางคืนและกล่องในโทรศัพท์ `sleepLine` ใน 52-sleep.js) | ผู้บรรยาย | ในโค้ด |

## V0.20 ฟาร์ม (PR B)

| ประโยค | ใช้ที่ | ผู้พูด | สถานะ |
|---|---|---|---|
| Your plants grew overnight! | การ์ดเช้า | ผู้บรรยาย | ในโค้ด |
| Your carrots are ready to harvest! | การ์ดเช้า (เปลี่ยนชื่อพืชได้ 6 แบบ: carrots, daisies, tulips, corn, roses, pumpkins) | ผู้บรรยาย | ในโค้ด |
| Don't forget to water your plants. | การ์ดเช้า เมื่อมีแปลงยังไม่รด | ผู้บรรยาย | ในโค้ด |
| These carrots are crunchy and sweet. | สมุดผัก แครอต | ผู้บรรยาย | ในโค้ด |
| Daisies grow well in the sun. | สมุดผัก เดซี่ | ผู้บรรยาย | ในโค้ด |
| This pink tulip opened today. | สมุดผัก ทิวลิป | ผู้บรรยาย | ในโค้ด |
| The corn is tall and yellow. | สมุดผัก ข้าวโพด | ผู้บรรยาย | ในโค้ด |
| Roses need lots of water. | สมุดผัก กุหลาบ | ผู้บรรยาย | ในโค้ด |
| What a big, round pumpkin! | สมุดผัก ฟักทอง | ผู้บรรยาย | ในโค้ด |
| Water | ปุ่มในแปลง (แตะฟังคำ) | ผู้บรรยาย | ในโค้ด |
| daisy seeds / tulip seeds ฯลฯ | ไม่ต้องสร้าง ใช้คำเดี่ยวที่มีแล้ว | – | – |

## V0.20 จดหมายตอนเช้าจาก Ben (PR C)

หมุนเวียน 7 ฉบับ ฉบับละ 2–3 ประโยค สร้างเสียงทั้งฉบับเป็นไฟล์เดียว

| # | จดหมาย | สถานะ |
|---|---|---|
| 1 | Good morning! Here are two seed packets for your farm. Have a nice day! — Ben | ในโค้ด |
| 2 | Hi there! The sun is shining today. Don't forget to water your plants. — Ben | ในโค้ด |
| 3 | Hello! I found some extra seeds in my shop. I hope they grow big and strong. — Ben | ในโค้ด |
| 4 | Good morning! It might rain later, so bring an umbrella. Here are some seeds for you. — Ben | ในโค้ด |
| 5 | Hi! My customers love fresh vegetables. Please bring me some when they're ready. — Ben | ในโค้ด |
| 6 | Hello, neighbor! These seeds are a little gift. See you at the market! — Ben | ในโค้ด |
| 7 | Good morning! I planted carrots behind my shop yesterday. Let's grow a garden together! — Ben | ในโค้ด |
| – | Your farm opens at level 4. Keep practicing, and I'll send you seeds! — Ben (ฉบับเมื่อยังไม่เปิดไร่) | ในโค้ด |

## V0.20 ร้านเมล็ดพันธุ์ของ Ben (PR D)

| ประโยค | ใช้ที่ | ผู้พูด | สถานะ |
|---|---|---|---|
| Welcome to my seed shop! | เปิดร้าน | Ben | ในโค้ด |
| What would you like? | จ่ายเงินตอนซื้อ | Ben | ในโค้ด |
| Here you are. Happy planting! | ซื้อสำเร็จ | Ben | ในโค้ด |
| How many carrots do you have? | ขาย (เปลี่ยนชื่อพืชได้ 6 แบบ) | Ben | ในโค้ด |
| Thank you! These look fresh. | ขายสำเร็จ | Ben | ในโค้ด |
| Sorry, I can't buy any more today. Come back tomorrow! | งบ Ben หมด | Ben | ในโค้ด |
| I need three carrots and a tulip for a picnic. | คำสั่งซื้อ | Ben | ในโค้ด |
| Could you bring me two daisies, please? | คำสั่งซื้อ | Ben | ในโค้ด |
| My customer wants four carrots for soup. | คำสั่งซื้อ | Ben | ในโค้ด |
| I'd like two tulips and two daisies for my shop. | คำสั่งซื้อ | Ben | ในโค้ด |
| Can you bring me three ears of corn? | คำสั่งซื้อ | Ben | ในโค้ด |
| I need one rose for a birthday card. | คำสั่งซื้อ | Ben | ในโค้ด |
| A family wants corn and carrots for dinner. Two of each, please. | คำสั่งซื้อ | Ben | ในโค้ด |
| Please bring me two red roses and one tulip. | คำสั่งซื้อ | Ben | ในโค้ด |
| I need one big pumpkin for the festival. | คำสั่งซื้อ | Ben | ในโค้ด |
| Could you bring two pumpkins for pumpkin soup? | คำสั่งซื้อ | Ben | ในโค้ด |
| I'm making a salad. Can you bring five carrots? | คำสั่งซื้อ | Ben | ในโค้ด |
| I need three daisies and three tulips for a wedding. | คำสั่งซื้อ | Ben | ในโค้ด |
| Thank you! That's exactly what I needed. | ส่งคำสั่งซื้อสำเร็จ | Ben | ในโค้ด |
