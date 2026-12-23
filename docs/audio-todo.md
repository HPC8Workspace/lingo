# ประโยคที่ยังไม่มีเสียง

เสียงในเกมเป็นไฟล์ mp3 สร้างไว้ล่วงหน้าและฝังในเกม (จากข้อมูลใน licenses/ ทำด้วย Piper TTS เสียง joe และ ljspeech) เกมไม่ใช้ TTS ของเครื่อง ประโยคที่ไม่มีไฟล์จะแสดงเป็นข้อความอย่างเดียว

ไฟล์นี้รวบรวมประโยคใหม่ทั้งหมด เพื่อสร้างเสียงครั้งเดียวก่อน V1.0 แล้วเพิ่มลงตาราง `voice` ทุก PR ที่เพิ่มประโยคอังกฤษใหม่ต้องเพิ่มแถวที่นี่ ถ้าแก้ข้อความในโค้ด ต้องแก้ที่นี่ด้วย (ข้อความต้องตรงกันทุกตัวอักษร เพราะตาราง `voice` ใช้ข้อความเป็นคีย์)

ไม่ต้องสร้างเสียง: ประโยคที่ผู้เล่นตอบซึ่งสร้างจากแม่แบบ (จำนวน × ชนิดพืช) และป้ายปุ่มสองภาษา

เสียง: `ljspeech` = ผู้บรรยาย Mia Lily และคำศัพท์, `joe` = Ben และตัวละครชาย (วัดความถี่เสียงของไฟล์เดิม 335 ไฟล์: 64 ไฟล์เป็น joe ที่เหลือเป็น ljspeech) `tools/voices.py` อ่านคอลัมน์นี้ หนึ่งแถวต่อหนึ่งประโยค ห้ามรวมหลายแบบในแถวเดียว จดหมายสร้างเป็นไฟล์เดียวโดยไม่อ่านลายเซ็น "— Ben" `tests/voices.py` ตรวจว่ารายการนี้ตรงกับประโยคในเกม

สถานะ: ร่าง = เขียนในแผนแล้วแต่ยังไม่อยู่ในโค้ด, ในโค้ด = ใช้ในเกมแล้วแต่ยังไม่มีเสียง, มีเสียง = เพิ่มไฟล์แล้ว (ลบแถวออกได้)

## V0.20 นอนและวันใหม่ (PR A)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! It's a new day. | ljspeech | การ์ดเช้า | ในโค้ด |

ข้อความอย่างเดียว ไม่มีปุ่มฟัง จึงไม่สร้างเสียง: "Good night!" (ปุ่มและฉากนอน), "It's late. Go home and get some sleep." (คำใบ้กลางคืน), "Water" และป้ายปุ่มอื่นในแปลง

## V0.20 ฟาร์ม (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Your plants grew overnight! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your carrots are ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your daisies are ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your tulips are ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your corn is ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your roses are ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Your pumpkins are ready to harvest! | ljspeech | การ์ดเช้า | ในโค้ด |
| Don't forget to water your plants. | ljspeech | การ์ดเช้า เมื่อมีแปลงยังไม่รด | ในโค้ด |
| These carrots are crunchy and sweet. | ljspeech | สมุดผัก | ในโค้ด |
| Daisies grow well in the sun. | ljspeech | สมุดผัก | ในโค้ด |
| This pink tulip opened today. | ljspeech | สมุดผัก | ในโค้ด |
| The corn is tall and yellow. | ljspeech | สมุดผัก | ในโค้ด |
| Roses need lots of water. | ljspeech | สมุดผัก | ในโค้ด |
| What a big, round pumpkin! | ljspeech | สมุดผัก | ในโค้ด |

## V0.20 จดหมายตอนเช้าจาก Ben (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! Here are two seed packets for your farm. Have a nice day! — Ben | joe | จดหมายเช้า | ในโค้ด |
| Hi there! The sun is shining today. Don't forget to water your plants. — Ben | joe | จดหมายเช้า | ในโค้ด |
| Hello! I found some extra seeds in my shop. I hope they grow big and strong. — Ben | joe | จดหมายเช้า | ในโค้ด |
| Good morning! It might rain later, so bring an umbrella. Here are some seeds for you. — Ben | joe | จดหมายเช้า | ในโค้ด |
| Hi! My customers love fresh vegetables. Please bring me some when they're ready. — Ben | joe | จดหมายเช้า | ในโค้ด |
| Hello, neighbor! These seeds are a little gift. See you at the market! — Ben | joe | จดหมายเช้า | ในโค้ด |
| Good morning! I planted carrots behind my shop yesterday. Let's grow a garden together! — Ben | joe | จดหมายเช้า | ในโค้ด |
| Your farm opens at level 4. Keep practicing, and I'll send you seeds! — Ben | joe | จดหมายเช้า | ในโค้ด |

## V0.20 ร้านเมล็ดพันธุ์ของ Ben (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Welcome to my seed shop! | joe | เปิดร้าน | ในโค้ด |
| What would you like? | joe | จ่ายเงินตอนซื้อ | ในโค้ด |
| Here you are. Happy planting! | joe | ซื้อสำเร็จ | ในโค้ด |
| How many carrots do you have? | joe | ขาย | ในโค้ด |
| How many daisies do you have? | joe | ขาย | ในโค้ด |
| How many tulips do you have? | joe | ขาย | ในโค้ด |
| How many ears of corn do you have? | joe | ขาย | ในโค้ด |
| How many roses do you have? | joe | ขาย | ในโค้ด |
| How many pumpkins do you have? | joe | ขาย | ในโค้ด |
| Thank you! These look fresh. | joe | ขายสำเร็จ | ในโค้ด |
| Sorry, I can't buy any more today. Come back tomorrow! | joe | งบ Ben หมด | ในโค้ด |
| I need three carrots and a tulip for a picnic. | joe | ใบสั่งซื้อ | ในโค้ด |
| Could you bring me two daisies, please? | joe | ใบสั่งซื้อ | ในโค้ด |
| My customer wants four carrots for soup. | joe | ใบสั่งซื้อ | ในโค้ด |
| I'd like two tulips and two daisies for my shop. | joe | ใบสั่งซื้อ | ในโค้ด |
| Can you bring me three ears of corn? | joe | ใบสั่งซื้อ | ในโค้ด |
| I need one rose for a birthday card. | joe | ใบสั่งซื้อ | ในโค้ด |
| A family wants corn and carrots for dinner. Two of each, please. | joe | ใบสั่งซื้อ | ในโค้ด |
| Please bring me two red roses and one tulip. | joe | ใบสั่งซื้อ | ในโค้ด |
| I need one big pumpkin for the festival. | joe | ใบสั่งซื้อ | ในโค้ด |
| Could you bring two pumpkins for pumpkin soup? | joe | ใบสั่งซื้อ | ในโค้ด |
| I'm making a salad. Can you bring five carrots? | joe | ใบสั่งซื้อ | ในโค้ด |
| I need three daisies and three tulips for a wedding. | joe | ใบสั่งซื้อ | ในโค้ด |
| Thank you! That's exactly what I needed. | joe | ส่งใบสั่งซื้อสำเร็จ | ในโค้ด |
