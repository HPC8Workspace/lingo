# ประโยคใหม่และสถานะเสียง

เสียงในเกมเป็นไฟล์ mp3 สร้างไว้ล่วงหน้าและฝังในเกม (จากข้อมูลใน licenses/ ทำด้วย Piper TTS เสียง joe และ ljspeech) เกมไม่ใช้ TTS ของเครื่อง ประโยคที่ไม่มีไฟล์จะแสดงเป็นข้อความอย่างเดียว

ไฟล์นี้รวบรวมประโยคใหม่ทั้งหมด เพื่อสร้างเสียงครั้งเดียวก่อน V1.0 แล้วเพิ่มลงตาราง `voice` ทุก PR ที่เพิ่มประโยคอังกฤษใหม่ต้องเพิ่มแถวที่นี่ ถ้าแก้ข้อความในโค้ด ต้องแก้ที่นี่ด้วย (ข้อความต้องตรงกันทุกตัวอักษร เพราะตาราง `voice` ใช้ข้อความเป็นคีย์)

ไม่ต้องสร้างเสียง: ประโยคที่ผู้เล่นตอบซึ่งสร้างจากแม่แบบ (จำนวน × ชนิดพืช) และป้ายปุ่มสองภาษา

เสียง: `ljspeech` = ผู้บรรยาย Mia Lily และคำศัพท์, `joe` = Ben และตัวละครชาย (วัดความถี่เสียงของไฟล์เดิม 335 ไฟล์: 64 ไฟล์เป็น joe ที่เหลือเป็น ljspeech) `tools/voices.py` อ่านคอลัมน์นี้ หนึ่งแถวต่อหนึ่งประโยค ห้ามรวมหลายแบบในแถวเดียว จดหมายสร้างเป็นไฟล์เดียวโดยไม่อ่านลายเซ็น "— Ben" `tests/voices.py` ตรวจว่ารายการนี้ตรงกับประโยคในเกม

สถานะ: ร่าง = เขียนในแผนแล้วแต่ยังไม่อยู่ในโค้ด, ในโค้ด = ใช้ในเกมแล้วแต่ยังไม่มีเสียง, มีเสียง = สร้างไฟล์แล้ว (47 ประโยคของ V0.20 สร้างเมื่อ 23 ธ.ค. 2569)

## V0.20 นอนและวันใหม่ (PR A)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! It's a new day. | ljspeech | การ์ดเช้า | มีเสียง |

ข้อความอย่างเดียว ไม่มีปุ่มฟัง จึงไม่สร้างเสียง: "Good night!" (ปุ่มและฉากนอน), "It's late. Go home and get some sleep." (คำใบ้กลางคืน), "Water" และป้ายปุ่มอื่นในแปลง

## V0.20 ฟาร์ม (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Your plants grew overnight! | ljspeech | การ์ดเช้า | มีเสียง |
| Your carrots are ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Your daisies are ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Your tulips are ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Your corn is ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Your roses are ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Your pumpkins are ready to harvest! | ljspeech | การ์ดเช้า | มีเสียง |
| Don't forget to water your plants. | ljspeech | การ์ดเช้า เมื่อมีแปลงยังไม่รด | มีเสียง |
| These carrots are crunchy and sweet. | ljspeech | สมุดผัก | มีเสียง |
| Daisies grow well in the sun. | ljspeech | สมุดผัก | มีเสียง |
| This pink tulip opened today. | ljspeech | สมุดผัก | มีเสียง |
| The corn is tall and yellow. | ljspeech | สมุดผัก | มีเสียง |
| Roses need lots of water. | ljspeech | สมุดผัก | มีเสียง |
| What a big, round pumpkin! | ljspeech | สมุดผัก | มีเสียง |

## V0.20 จดหมายตอนเช้าจาก Ben (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! Here are two seed packets for your farm. Have a nice day! — Ben | joe | จดหมายเช้า | มีเสียง |
| Hi there! The sun is shining today. Don't forget to water your plants. — Ben | joe | จดหมายเช้า | มีเสียง |
| Hello! I found some extra seeds in my shop. I hope they grow big and strong. — Ben | joe | จดหมายเช้า | มีเสียง |
| Good morning! It might rain later, so bring an umbrella. Here are some seeds for you. — Ben | joe | จดหมายเช้า | มีเสียง |
| Hi! My customers love fresh vegetables. Please bring me some when they're ready. — Ben | joe | จดหมายเช้า | มีเสียง |
| Hello, neighbor! These seeds are a little gift. See you at the market! — Ben | joe | จดหมายเช้า | มีเสียง |
| Good morning! I planted carrots behind my shop yesterday. Let's grow a garden together! — Ben | joe | จดหมายเช้า | มีเสียง |
| Your farm opens at level 4. Keep practicing, and I'll send you seeds! — Ben | joe | จดหมายเช้า | มีเสียง |

## V0.20 ร้านเมล็ดพันธุ์ของ Ben (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Welcome to my seed shop! | joe | เปิดร้าน | มีเสียง |
| What would you like? | joe | จ่ายเงินตอนซื้อ | มีเสียง |
| Here you are. Happy planting! | joe | ซื้อสำเร็จ | มีเสียง |
| How many carrots do you have? | joe | ขาย | มีเสียง |
| How many daisies do you have? | joe | ขาย | มีเสียง |
| How many tulips do you have? | joe | ขาย | มีเสียง |
| How many ears of corn do you have? | joe | ขาย | มีเสียง |
| How many roses do you have? | joe | ขาย | มีเสียง |
| How many pumpkins do you have? | joe | ขาย | มีเสียง |
| Thank you! These look fresh. | joe | ขายสำเร็จ | มีเสียง |
| Sorry, I can't buy any more today. Come back tomorrow! | joe | งบ Ben หมด | มีเสียง |
| I need three carrots and a tulip for a picnic. | joe | ใบสั่งซื้อ | มีเสียง |
| Could you bring me two daisies, please? | joe | ใบสั่งซื้อ | มีเสียง |
| My customer wants four carrots for soup. | joe | ใบสั่งซื้อ | มีเสียง |
| I'd like two tulips and two daisies for my shop. | joe | ใบสั่งซื้อ | มีเสียง |
| Can you bring me three ears of corn? | joe | ใบสั่งซื้อ | มีเสียง |
| I need one rose for a birthday card. | joe | ใบสั่งซื้อ | มีเสียง |
| A family wants corn and carrots for dinner. Two of each, please. | joe | ใบสั่งซื้อ | มีเสียง |
| Please bring me two red roses and one tulip. | joe | ใบสั่งซื้อ | มีเสียง |
| I need one big pumpkin for the festival. | joe | ใบสั่งซื้อ | มีเสียง |
| Could you bring two pumpkins for pumpkin soup? | joe | ใบสั่งซื้อ | มีเสียง |
| I'm making a salad. Can you bring five carrots? | joe | ใบสั่งซื้อ | มีเสียง |
| I need three daisies and three tulips for a wedding. | joe | ใบสั่งซื้อ | มีเสียง |
| Thank you! That's exactly what I needed. | joe | ส่งใบสั่งซื้อสำเร็จ | มีเสียง |

## V0.21 ร้านของฉัน (PR A)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Welcome to my shop! | ljspeech + joe | หน้าร้านของผู้เล่น | ในโค้ด |

ข้อความอย่างเดียว ไม่สร้างเสียง: ป้ายร้าน (สร้างจากแม่แบบ จำนวน × ชนิดพืช) และ "Open" / "Closed"

## V0.21 ลูกค้าที่ร้านของผู้เล่น (PR B)

ลูกค้ามีทั้งชายและหญิง `ljspeech + joe` = สร้างทั้งเสียงหญิงและชาย เกมเลือกตามเพศของคนพูด

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Hello! Is your shop open? | ljspeech + joe | ลูกค้าทักทาย | ในโค้ด |
| Good morning! What do you have today? | ljspeech + joe | ลูกค้าทักทาย | ในโค้ด |
| Hi! Your shop looks lovely. | ljspeech + joe | ลูกค้าทักทาย | ในโค้ด |
| Excuse me. Can you help me? | ljspeech + joe | ลูกค้าทักทาย | ในโค้ด |
| I'd like one carrot, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like two carrots, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like three carrots, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like one daisy, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| joe:I'd like two daisies, please. | joe | ลูกค้าสั่งของ (เสียงหญิงมีอยู่แล้ว) | ในโค้ด |
| I'd like three daisies, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like one tulip, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like two tulips, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like three tulips, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like one ear of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like two ears of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like three ears of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like one rose, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like two roses, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like three roses, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like one pumpkin, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like two pumpkins, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| I'd like three pumpkins, please. | ljspeech + joe | ลูกค้าสั่งของ | ในโค้ด |
| How much is that? | ljspeech + joe | ลูกค้าถามราคา | ในโค้ด |
| How much are they? | ljspeech + joe | ลูกค้าถามราคา | ในโค้ด |
| What's the total, please? | ljspeech + joe | ลูกค้าถามราคา | ในโค้ด |
| Here you are. | ljspeech + joe | ลูกค้าจ่ายเงิน | ในโค้ด |
| Here are the coins. | ljspeech + joe | ลูกค้าจ่ายเงิน | ในโค้ด |
| Thank you! See you tomorrow. | ljspeech + joe | ลูกค้าขอบคุณ | ในโค้ด |
| Perfect, thanks! | ljspeech + joe | ลูกค้าขอบคุณ | ในโค้ด |
| That's very kind of you. | ljspeech + joe | ลูกค้าขอบคุณ | ในโค้ด |
| Have a nice day! | ljspeech + joe | ลูกค้าขอบคุณ | ในโค้ด |
| Sorry, I asked for something else. | ljspeech + joe | หยิบผิดชนิด | ในโค้ด |
| Sorry, that's not the right number. | ljspeech + joe | หยิบผิดจำนวน | ในโค้ด |
| Oh, is it sold out? Maybe next time. | ljspeech + joe | ชั้นว่าง | ในโค้ด |
| No sales today, but that was great practice! | ljspeech + joe | สรุปยอดวันที่ไม่ได้ขาย (PR C) | ในโค้ด |

ข้อความอย่างเดียว ไม่สร้างเสียง: ประโยคบอกราคา และประโยคสรุปยอด "Today I sold ..." (สร้างจากแม่แบบ)

## V0.21 ลูกค้าถามเรื่องสินค้า ร้านขั้น 3 (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Are these carrots fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Are these daisies fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Are these tulips fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Is this corn fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Are these roses fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Are these pumpkins fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color are the carrots? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color are the daisies? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color are the tulips? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color is the corn? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color are the roses? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| What color are the pumpkins? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where do the carrots come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where do the daisies come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where do the tulips come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where does the corn come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where do the roses come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |
| Where do the pumpkins come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | ในโค้ด |

ข้อความอย่างเดียว ไม่สร้างเสียง: คำสั่งซื้อ 2 ชนิด (สร้างจากแม่แบบ มีหลายแบบเกินไป)

## V0.21 คำพูดของผู้เล่น (PR E)

ปุ่มฟังข้างตัวเลือก ใช้เสียงตามเพศตัวละครของผู้เล่น

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! I have fresh carrots. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! I have fresh daisies. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! I have fresh tulips. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! I have fresh corn. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! I have fresh roses. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! I have fresh pumpkins. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Yes, we are open. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Good morning! How can I help you? | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Thank you for coming! | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Sorry, we are sold out. | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Have a great day! | ljspeech + joe | ทักตอบลูกค้า | ในโค้ด |
| Yes, I picked them this morning. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| Yes, I picked it this morning. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| They come from my farm. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| It comes from my farm. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| They are orange. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| They are white. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| They are pink. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| They are red. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
| It is yellow. | ljspeech + joe | ตอบเรื่องสินค้า | ในโค้ด |
