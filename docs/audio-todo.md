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
| Welcome to my shop! | ljspeech + joe | หน้าร้านของผู้เล่น | มีเสียง |

ข้อความอย่างเดียว ไม่สร้างเสียง: ป้ายร้าน (สร้างจากแม่แบบ จำนวน × ชนิดพืช) และ "Open" / "Closed"

## V0.21 ลูกค้าที่ร้านของผู้เล่น (PR B)

ลูกค้ามีทั้งชายและหญิง `ljspeech + joe` = สร้างทั้งเสียงหญิงและชาย เกมเลือกตามเพศของคนพูด

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Hello! Is your shop open? | ljspeech + joe | ลูกค้าทักทาย | มีเสียง |
| Good morning! What do you have today? | ljspeech + joe | ลูกค้าทักทาย | มีเสียง |
| Hi! Your shop looks lovely. | ljspeech + joe | ลูกค้าทักทาย | มีเสียง |
| Excuse me. Can you help me? | ljspeech + joe | ลูกค้าทักทาย | มีเสียง |
| I'd like one carrot, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like two carrots, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like three carrots, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like one daisy, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| joe:I'd like two daisies, please. | joe | ลูกค้าสั่งของ (เสียงหญิงมีอยู่แล้ว) | มีเสียง |
| I'd like three daisies, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like one tulip, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like two tulips, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like three tulips, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like one ear of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like two ears of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like three ears of corn, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like one rose, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like two roses, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like three roses, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like one pumpkin, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like two pumpkins, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| I'd like three pumpkins, please. | ljspeech + joe | ลูกค้าสั่งของ | มีเสียง |
| How much is that? | ljspeech + joe | ลูกค้าถามราคา | มีเสียง |
| How much are they? | ljspeech + joe | ลูกค้าถามราคา | มีเสียง |
| What's the total, please? | ljspeech + joe | ลูกค้าถามราคา | มีเสียง |
| Here you are. | ljspeech + joe | ลูกค้าจ่ายเงิน | มีเสียง |
| Here are the coins. | ljspeech + joe | ลูกค้าจ่ายเงิน | มีเสียง |
| Thank you! See you tomorrow. | ljspeech + joe | ลูกค้าขอบคุณ | มีเสียง |
| Perfect, thanks! | ljspeech + joe | ลูกค้าขอบคุณ | มีเสียง |
| That's very kind of you. | ljspeech + joe | ลูกค้าขอบคุณ | มีเสียง |
| Have a nice day! | ljspeech + joe | ลูกค้าขอบคุณ | มีเสียง |
| Sorry, I asked for something else. | ljspeech + joe | หยิบผิดชนิด | มีเสียง |
| Sorry, that's not the right number. | ljspeech + joe | หยิบผิดจำนวน | มีเสียง |
| Oh, is it sold out? Maybe next time. | ljspeech + joe | ชั้นว่าง | มีเสียง |
| No sales today, but that was great practice! | ljspeech + joe | สรุปยอดวันที่ไม่ได้ขาย (PR C) | มีเสียง |

ข้อความอย่างเดียว ไม่สร้างเสียง: ประโยคบอกราคา และประโยคสรุปยอด "Today I sold ..." (สร้างจากแม่แบบ)

## V0.21 ลูกค้าถามเรื่องสินค้า ร้านขั้น 3 (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Are these carrots fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Are these daisies fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Are these tulips fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Is this corn fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Are these roses fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Are these pumpkins fresh? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color are the carrots? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color are the daisies? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color are the tulips? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color is the corn? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color are the roses? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| What color are the pumpkins? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where do the carrots come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where do the daisies come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where do the tulips come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where does the corn come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where do the roses come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |
| Where do the pumpkins come from? | ljspeech + joe | ลูกค้าถามเรื่องสินค้า | มีเสียง |

ข้อความอย่างเดียว ไม่สร้างเสียง: คำสั่งซื้อ 2 ชนิด (สร้างจากแม่แบบ มีหลายแบบเกินไป)

## V0.21 คำพูดของผู้เล่น (PR E)

ปุ่มฟังข้างตัวเลือก ใช้เสียงตามเพศตัวละครของผู้เล่น

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! I have fresh carrots. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! I have fresh daisies. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! I have fresh tulips. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! I have fresh corn. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! I have fresh roses. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! I have fresh pumpkins. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Yes, we are open. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Good morning! How can I help you? | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Thank you for coming! | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Sorry, we are sold out. | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Have a great day! | ljspeech + joe | ทักตอบลูกค้า | มีเสียง |
| Yes, I picked them this morning. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| Yes, I picked it this morning. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| They come from my farm. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| It comes from my farm. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| They are orange. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| They are white. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| They are pink. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| They are red. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |
| It is yellow. | ljspeech + joe | ตอบเรื่องสินค้า | มีเสียง |

## V0.22 เพื่อนต่างเมือง (PR A)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| What is the weather like today? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Do you like swimming? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Where would you like to travel? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What did you eat for breakfast? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Which animal do you like best? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What time do you wake up? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| How do you feel today? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What should we bring on a hike? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Do you prefer mornings or evenings? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What is your favorite color? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What are you reading these days? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Can you draw? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What can you hear right now? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Have you ever seen a dolphin? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What do you do to relax? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Do you like tea or coffee? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What can you cook? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What makes you happy? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| How did you come here today? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Is your home far from here? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What are you good at? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| Did you sleep well last night? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What do you want to learn? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| What will you do tomorrow? | ljspeech + joe | คุยวันนี้ | มีเสียง |
| It was nice talking to you. | ljspeech + joe | จบคุยวันนี้ | มีเสียง |
| See you again tomorrow! | ljspeech + joe | จบคุยวันนี้ | มีเสียง |
| Your English is getting better every day. | ljspeech + joe | จบคุยวันนี้ | มีเสียง |
| Thank you. That made my day. | ljspeech + joe | จบคุยวันนี้ | มีเสียง |
| Sorry, could you say that another way? | ljspeech + joe | ตอบผิด | มีเสียง |
| I didn't catch that. Please try again. | ljspeech + joe | ตอบผิด | มีเสียง |
| It costs ten coins. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| She is my sister. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| The shop closes at five. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| My favorite color is green. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| I wake up at six. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| I had eggs and toast. | ljspeech + joe | ตัวเลือกหลอก | มีเสียง |
| These flowers are for you. | ljspeech + joe | ปุ่มมอบของ | มีเสียง |
| I think this is yours. | ljspeech + joe | ปุ่มมอบของ | มีเสียง |

## V0.22 ตอน 1 (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good to see you! My boat is ready, but the wind is too strong. | joe | ตอน 1 · Kai | มีเสียง |
| Good idea. Can you help me tie this rope? | joe | ตอน 1 · Kai | มีเสียง |
| Well done! You would make a great sailor. | joe | ตอน 1 · Kai | มีเสียง |
| Let's wait until it gets calm. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Sure. Show me how to do it. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Hi there! One of my sheep is missing. Have you seen it? | joe | ตอน 1 · Finn | มีเสียง |
| Oh, there it is! It loves carrots. Would you like to feed it? | joe | ตอน 1 · Finn | มีเสียง |
| Look, it likes you already! | joe | ตอน 1 · Finn | มีเสียง |
| Yes, I saw it near the barn. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Yes, please. Can I have a carrot? | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Welcome to Pine Hill! Is this your first time here? | joe | ตอน 1 · Theo | มีเสียง |
| The left path is easy, but the right one has a waterfall. | joe | ตอน 1 · Theo | มีเสียง |
| Good choice. Watch your step, and stay close to me. | joe | ตอน 1 · Theo | มีเสียง |
| Yes, it is. Which path is easy? | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Let's take the right path. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Careful, the floor is wet. Did you bring a lamp? | joe | ตอน 1 · Noah | มีเสียง |
| You can use mine. What do you see on the wall? | joe | ตอน 1 · Noah | มีเสียง |
| You have sharp eyes. I missed those for years! | joe | ตอน 1 · Noah | มีเสียง |
| No, I forgot it at home. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| I see small blue crystals. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Hello! I'm counting shells today. Do you want to join me? | ljspeech | ตอน 1 · Mina | มีเสียง |
| We start here. How many white shells can you see? | ljspeech | ตอน 1 · Mina | มีเสียง |
| Correct! You have the eyes of a scientist. | ljspeech | ตอน 1 · Mina | มีเสียง |
| Yes, I'd love to. Where do we start? | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| I can see five white shells. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Good timing! I just made fresh honey. Would you like to try some? | ljspeech | ตอน 1 · Hana | มีเสียง |
| Be gentle near the bees. Are you afraid of them? | ljspeech | ตอน 1 · Hana | มีเสียง |
| They can feel that you are kind. | ljspeech | ตอน 1 · Hana | มีเสียง |
| Yes, please. It smells sweet. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| A little, but I trust you. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Excuse me! Do you know the way to the bridge? | ljspeech | ตอน 1 · Ruby | มีเสียง |
| Thanks! I make maps, but I still get lost. Funny, right? | ljspeech | ตอน 1 · Ruby | มีเสียง |
| I like you already. Come and explore with me! | ljspeech | ตอน 1 · Ruby | มีเสียง |
| Go straight and turn left. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| It happens to everyone. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Shh. The stars are very clear tonight. Can you see the moon? | ljspeech | ตอน 1 · Iris | มีเสียง |
| Try my telescope. Turn it slowly to the right. | ljspeech | ตอน 1 · Iris | มีเสียง |
| Beautiful, isn't it? That light is very old. | ljspeech | ตอน 1 · Iris | มีเสียง |
| Yes, it is big and bright. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |
| Like this? Now I can see it. | ljspeech + joe | ตอบในตอน 1 | มีเสียง |

## V0.22 ตอน 2 ตอน 3 และแยกทาง (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| I got lost at sea once. The lighthouse brought me home. | joe | ตอน 2 · Kai | มีเสียง |
| A little. What do you do when you feel scared? | joe | ตอน 2 · Kai | มีเสียง |
| That helps me too. Thank you for listening. | joe | ตอน 2 · Kai | มีเสียง |
| Were you scared? | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I call a friend and take a deep breath. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I planned this evening just for us. Do you like the lights? | joe | ตอน 3 คนรัก · Kai | มีเสียง |
| I feel at home when I am with you. Will you be my partner? | joe | ตอน 3 คนรัก · Kai | มีเสียง |
| Then let's watch the sunset together, hand in hand. | joe | ตอน 3 คนรัก · Kai | มีเสียง |
| Yes, they are beautiful. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes, I'd be happy to. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You are my best friend in this town. Shall we sail again soon? | joe | ตอน 3 เพื่อน · Kai | มีเสียง |
| Great! There is always a seat for you on my boat. | joe | ตอน 3 เพื่อน · Kai | มีเสียง |
| Yes, let's sail next week. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| The rain broke my fence last night. I have so much work to do. | joe | ตอน 2 · Finn | มีเสียง |
| Thank you. Could you hold this board for me? | joe | ตอน 2 · Finn | มีเสียง |
| Everything is easier when we work together. | joe | ตอน 2 · Finn | มีเสียง |
| Let me help you fix it. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| No problem. I've got it. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I set a table under the big tree. Are you hungry? | joe | ตอน 3 คนรัก · Finn | มีเสียง |
| I want to share every season with you. Will you go out with me? | joe | ตอน 3 คนรัก · Finn | มีเสียง |
| You just made me the happiest farmer in the world. | joe | ตอน 3 คนรัก · Finn | มีเสียง |
| Yes, everything looks delicious. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes, I'd like that very much. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You are a true friend. Will you come to the harvest dinner? | joe | ตอน 3 เพื่อน · Finn | มีเสียง |
| Just bring your smile. I will cook! | joe | ตอน 3 เพื่อน · Finn | มีเสียง |
| Of course. What can I bring? | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| My grandfather gave me this compass. It is very old. | joe | ตอน 2 · Theo | มีเสียง |
| It is. Do you keep anything from your family? | joe | ตอน 2 · Theo | มีเสียง |
| Small things can hold big memories. | joe | ตอน 2 · Theo | มีเสียง |
| It must be special to you. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| Yes, I keep old photos. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| We made it to the top. Are you cold? | joe | ตอน 3 คนรัก · Theo | มีเสียง |
| Every path feels right with you. Will you be my partner? | joe | ตอน 3 คนรัก · Theo | มีเสียง |
| Then take my hand. The stars are waiting for us. | joe | ตอน 3 คนรัก · Theo | มีเสียง |
| A little. Can I use your scarf? | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes. I want to walk with you. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You are the best hiking friend I have. Where shall we go next? | joe | ตอน 3 เพื่อน · Theo | มีเสียง |
| Perfect. I'll pack the tea and the map. | joe | ตอน 3 เพื่อน · Theo | มีเสียง |
| Let's go to the river. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| I write down everything I find, but I never show anyone. | joe | ตอน 2 · Noah | มีเสียง |
| You may. Please tell me what you think. | joe | ตอน 2 · Noah | มีเสียง |
| That is kind. I feel braver now. | joe | ตอน 2 · Noah | มีเสียง |
| May I read your notebook? | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I think your drawings are wonderful. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I found this crystal on the day we met. It is for you. | joe | ตอน 3 คนรัก · Noah | มีเสียง |
| I am shy, so I practised this. Will you be my partner? | joe | ตอน 3 คนรัก · Noah | มีเสียง |
| My heart is shining brighter than this cave. | joe | ตอน 3 คนรัก · Noah | มีเสียง |
| Thank you. I'll keep it forever. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes, I will. You said it well. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| I trust you more than anyone. Will you help me with my book? | joe | ตอน 3 เพื่อน · Noah | มีเสียง |
| Wonderful. Your name will be on the first page. | joe | ตอน 3 เพื่อน · Noah | มีเสียง |
| Yes, let's write it together. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| There is plastic on the beach again. It makes me sad. | ljspeech | ตอน 2 · Mina | มีเสียง |
| Thank you. Many people just walk away. | ljspeech | ตอน 2 · Mina | มีเสียง |
| Then the sea has two friends today. | ljspeech | ตอน 2 · Mina | มีเสียง |
| Let's clean it up together. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I care about the sea too. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| Look at the water! It glows at night. Isn't it amazing? | ljspeech | ตอน 3 คนรัก · Mina | มีเสียง |
| I study the sea, but I think about you. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Mina | มีเสียง |
| This is my favorite discovery of all. | ljspeech | ตอน 3 คนรัก · Mina | มีเสียง |
| Yes, it looks like stars. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes. I think about you too. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You are a wonderful friend. Will you visit my lab? | ljspeech | ตอน 3 เพื่อน · Mina | มีเสียง |
| I'm studying sea turtles. You can help me name one! | ljspeech | ตอน 3 เพื่อน · Mina | มีเสียง |
| Sure. What are you working on? | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| My cake fell on the floor, and the guests are coming! | ljspeech | ตอน 2 · Hana | มีเสียง |
| You are right. Can you mix the flour and eggs? | ljspeech | ตอน 2 · Hana | มีเสียง |
| This cake tastes better than the first one! | ljspeech | ตอน 2 · Hana | มีเสียง |
| Don't worry. We can bake another one. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| Yes. How many eggs do we need? | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I grew these flowers for you. Do you know what they mean? | ljspeech | ตอน 3 คนรัก · Hana | มีเสียง |
| They mean "stay with me." Will you be my partner? | ljspeech | ตอน 3 คนรัก · Hana | มีเสียง |
| My heart is buzzing like a hundred bees! | ljspeech | ตอน 3 คนรัก · Hana | มีเสียง |
| No. Please tell me. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes, I'll stay with you. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You always make me smile. Shall we open a tea party for friends? | ljspeech | ตอน 3 เพื่อน · Hana | มีเสียง |
| And I'll bring the honey. It will be so much fun! | ljspeech | ตอน 3 เพื่อน · Hana | มีเสียง |
| Great idea. I'll make the cards. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| People say this hill is too dangerous for me. What do you think? | ljspeech | ตอน 2 · Ruby | มีเสียง |
| Thank you. Will you check the rope with me? | ljspeech | ตอน 2 · Ruby | มีเสียง |
| With a partner like you, I can climb anything. | ljspeech | ตอน 2 · Ruby | มีเสียง |
| I think you are strong and careful. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| Yes. Safety comes first. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I drew a new map. Can you see the small heart on it? | ljspeech | ตอน 3 คนรัก · Ruby | มีเสียง |
| It is where we first met. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Ruby | มีเสียง |
| Now every road leads back to you. | ljspeech | ตอน 3 คนรัก · Ruby | มีเสียง |
| Yes. What is that place? | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes, I will. I love this map. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You never give up on me. Shall we find a new trail? | ljspeech | ตอน 3 เพื่อน · Ruby | มีเสียง |
| I'll name it after you! | ljspeech | ตอน 3 เพื่อน · Ruby | มีเสียง |
| Yes, I'm ready to go. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| I often work alone at night. It gets quiet. | ljspeech | ตอน 2 · Iris | มีเสียง |
| Sometimes. Tonight I don't, because you came. | ljspeech | ตอน 2 · Iris | มีเสียง |
| Let's name a star tonight. You choose. | ljspeech | ตอน 2 · Iris | มีเสียง |
| Do you ever feel lonely? | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I'm glad I came. | ljspeech + joe | ตอบในตอน 2 | มีเสียง |
| I waited all year for this night. Look up! | ljspeech | ตอน 3 คนรัก · Iris | มีเสียง |
| I made one wish, and it was you. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Iris | มีเสียง |
| Then tonight, the whole sky is ours. | ljspeech | ตอน 3 คนรัก · Iris | มีเสียง |
| Wow! So many shooting stars! | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| Yes. You are my wish too. | ljspeech + joe | ตอบในตอน 3 คนรัก | มีเสียง |
| You are like a bright star in my life. Can we watch the sky again? | ljspeech | ตอน 3 เพื่อน · Iris | มีเสียง |
| Good friends are like stars. They're always there. | ljspeech | ตอน 3 เพื่อน · Iris | มีเสียง |
| Yes, any time you like. | ljspeech + joe | ตอบในตอน 3 เพื่อน | มีเสียง |
| I think we should be friends. | ljspeech + joe | แยกทาง | มีเสียง |
| I understand. Thank you for being honest. | ljspeech + joe | แยกทาง | มีเสียง |
| We can still be good friends. | ljspeech + joe | แยกทาง | มีเสียง |

## V0.22 แต่งงาน (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Which ring do you like? | ljspeech + joe | แหวน | มีเสียง |
| I like it too. It is perfect. | ljspeech + joe | แหวน | มีเสียง |
| Yes! Of course I will! | ljspeech + joe | ขอแต่งงาน | มีเสียง |
| Let's write the invitation together. | ljspeech + joe | การ์ดเชิญ | มีเสียง |
| I'm a little nervous. Shall we practise our vows? | ljspeech + joe | คำสัญญา | มีเสียง |
| I do. | ljspeech + joe | พิธี | มีเสียง |
| I'm so happy to share my life with you. | ljspeech + joe | พิธี | มีเสียง |
| Good morning, my love. Did you sleep well? | ljspeech + joe | การ์ดเช้า | มีเสียง |
| Have a good day. I believe in you. | ljspeech + joe | การ์ดเช้า | มีเสียง |
| Don't forget to drink some water today. | ljspeech + joe | การ์ดเช้า | มีเสียง |
| Let's have dinner together tonight. | ljspeech + joe | การ์ดเช้า | มีเสียง |
| I feel lucky to be with you. | ljspeech + joe | การ์ดเช้า | มีเสียง |
| Welcome, everyone. Today we celebrate two people in love. | joe | พิธี | มีเสียง |
| Do you promise to care for each other? | joe | พิธี | มีเสียง |
| Congratulations! You are now married. | joe | พิธี | มีเสียง |
| I like the simple silver one. | ljspeech + joe | แหวน | มีเสียง |
| I like the gold one with a blue stone. | ljspeech + joe | แหวน | มีเสียง |
| Will you marry me? | ljspeech + joe | ขอแต่งงาน | มีเสียง |
| You are invited to our wedding. | ljspeech + joe | การ์ดเชิญ | มีเสียง |
| Please join us this Sunday. | ljspeech + joe | การ์ดเชิญ | มีเสียง |
| I promise to listen to you. | ljspeech + joe | คำสัญญา | มีเสียง |
| I promise to make you laugh. | ljspeech + joe | คำสัญญา | มีเสียง |
| I promise to be kind every day. | ljspeech + joe | คำสัญญา | มีเสียง |
| Yes, I do. | ljspeech + joe | พิธี | มีเสียง |

## V0.23 คู่สมรสย้ายเข้า (PR A)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Would you like to live with me? | ljspeech + joe | ชวนย้ายเข้า ผู้เล่นพูด | มีเสียง |
| Yes! I would love to. | ljspeech + joe | ตอบตกลง | มีเสียง |
| This feels like home already. | ljspeech + joe | ย้ายเข้าแล้ว | มีเสียง |
| Breakfast is almost ready. | ljspeech + joe | ที่บ้าน เช้า | มีเสียง |
| I made some tea for you. | ljspeech + joe | ที่บ้าน เช้า | มีเสียง |
| Let's take a short break. | ljspeech + joe | ที่บ้าน บ่าย | มีเสียง |
| How is your day going? | ljspeech + joe | ที่บ้าน บ่าย | มีเสียง |
| You must be tired. Come and sit down. | ljspeech + joe | ที่บ้าน กลางคืน | มีเสียง |
| The stars are bright tonight. | ljspeech + joe | ที่บ้าน กลางคืน | มีเสียง |

## V0.23 ห้องเด็กและของแต่ง (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Blanket | ljspeech | คำในห้องเด็ก | มีเสียง |
| This blanket is soft and warm. | ljspeech | คำในห้องเด็ก | มีเสียง |
| Curtain | ljspeech | คำในห้องเด็ก | มีเสียง |
| Please close the curtain at night. | ljspeech | คำในห้องเด็ก | มีเสียง |
| Toy box | ljspeech | คำในห้องเด็ก | มีเสียง |
| Let's put the toys in the toy box. | ljspeech | คำในห้องเด็ก | มีเสียง |
| toy duck | ljspeech | ของแต่ง | มีเสียง |
| Can I play with the toy duck? | ljspeech | ของแต่ง | มีเสียง |
| toy boat | ljspeech | ของแต่ง | มีเสียง |
| The toy boat is red and white. | ljspeech | ของแต่ง | มีเสียง |
| moon lamp | ljspeech | ของแต่ง | มีเสียง |
| The moon lamp helps me sleep. | ljspeech | ของแต่ง | มีเสียง |
| play tent | ljspeech | ของแต่ง | มีเสียง |
| Let's read a story in the play tent. | ljspeech | ของแต่ง | มีเสียง |

## V0.23 นกกระสาและทารก (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Do you want to have a child someday? | ljspeech + joe | คุยเรื่องครอบครัว ลูกคนแรก | มีเสียง |
| Yes, I would love that. | ljspeech + joe | ผู้เล่นตอบ ลูกคนแรก | มีเสียง |
| Are you ready to be a parent? | ljspeech + joe | คุยเรื่องครอบครัว ลูกคนแรก | มีเสียง |
| I am ready. We can do it together. | ljspeech + joe | ผู้เล่นตอบ ลูกคนแรก | มีเสียง |
| Please bring us a little one to love. | ljspeech + joe | จดหมายถึงนกกระสา ลูกคนแรก | มีเสียง |
| Would you like to have another child? | ljspeech + joe | คุยเรื่องครอบครัว ลูกคนที่สอง | มีเสียง |
| Yes, one more would be lovely. | ljspeech + joe | ผู้เล่นตอบ ลูกคนที่สอง | มีเสียง |
| Will our little one like having company? | ljspeech + joe | คุยเรื่องครอบครัว ลูกคนที่สอง | มีเสียง |
| Yes, they can play together. | ljspeech + joe | ผู้เล่นตอบ ลูกคนที่สอง | มีเสียง |
| Please bring us another little one. | ljspeech + joe | จดหมายถึงนกกระสา ลูกคนที่สอง | มีเสียง |
| Let's write a letter to the stork. | ljspeech + joe | คู่สมรสชวนเขียนจดหมาย | มีเสียง |
| I can hardly wait! | ljspeech + joe | ก่อนส่งจดหมาย | มีเสียง |
| That's okay. We are happy as we are. | ljspeech + joe | ยังไม่พร้อม | มีเสียง |
| Look! The stork is here! | ljspeech + joe | นกกระสามาถึง | มีเสียง |
| Come and say hello. | ljspeech + joe | นกกระสามาถึง | มีเสียง |
| Welcome home, little one. | ljspeech + joe | ผู้เล่นทักทาย | มีเสียง |
| The baby is hungry. What should we do? | ljspeech + joe | ป้อนนม | มีเสียง |
| Let's warm up some milk. | ljspeech + joe | ป้อนนม ผู้เล่นพูด | มีเสียง |
| Is the milk too hot? | ljspeech + joe | ป้อนนม | มีเสียง |
| No, it is just right. | ljspeech + joe | ป้อนนม ผู้เล่นพูด | มีเสียง |
| Look, the bottle is empty! | ljspeech + joe | ป้อนนม จบ | มีเสียง |
| I think the baby is hungry again. | ljspeech + joe | ป้อนนม | มีเสียง |
| I will hold the baby. You get the bottle. | ljspeech + joe | ป้อนนม ผู้เล่นพูด | มีเสียง |
| Here you are. Be careful. | ljspeech + joe | ป้อนนม | มีเสียง |
| Slowly, little one. There is plenty. | ljspeech + joe | ป้อนนม ผู้เล่นพูด | มีเสียง |
| Good job! Time for a little burp. | ljspeech + joe | ป้อนนม จบ | มีเสียง |
| It's getting late. Is the baby sleepy? | ljspeech + joe | กล่อมนอน | มีเสียง |
| Yes, let's sing a song. | ljspeech + joe | กล่อมนอน ผู้เล่นพูด | มีเสียง |
| The baby's eyes are closing. | ljspeech + joe | กล่อมนอน | มีเสียง |
| Good night. Sleep tight. | ljspeech + joe | กล่อมนอน ผู้เล่นพูด | มีเสียง |
| Quiet now. The baby is asleep. | ljspeech + joe | กล่อมนอน จบ | มีเสียง |
| The moon is up. What does the baby need? | ljspeech + joe | กล่อมนอน | มีเสียง |
| A soft blanket and a quiet room. | ljspeech + joe | กล่อมนอน ผู้เล่นพูด | มีเสียง |
| Should I turn off the light? | ljspeech + joe | กล่อมนอน | มีเสียง |
| Yes, but leave the small lamp on. | ljspeech + joe | กล่อมนอน ผู้เล่นพูด | มีเสียง |
| Sweet dreams, little one. | ljspeech + joe | กล่อมนอน จบ | มีเสียง |
| The baby wants to play. Where are you? | ljspeech + joe | จ๊ะเอ๋ | มีเสียง |
| Peekaboo! I'm right here. | ljspeech + joe | จ๊ะเอ๋ ผู้เล่นพูด | มีเสียง |
| What a big smile! Do it again! | ljspeech + joe | จ๊ะเอ๋ | มีเสียง |
| Where is my nose? Here it is! | ljspeech + joe | จ๊ะเอ๋ ผู้เล่นพูด | มีเสียง |
| The baby is laughing so much! | ljspeech + joe | จ๊ะเอ๋ จบ | มีเสียง |
| Look, the baby is reaching for the toy duck. | ljspeech + joe | จ๊ะเอ๋ | มีเสียง |
| Here comes the duck! Quack, quack! | ljspeech + joe | จ๊ะเอ๋ ผู้เล่นพูด | มีเสียง |
| The baby wants you to hide again. | ljspeech + joe | จ๊ะเอ๋ | มีเสียง |
| One, two, three, peekaboo! | ljspeech + joe | จ๊ะเอ๋ ผู้เล่นพูด | มีเสียง |
| What a happy baby! I love that laugh. | ljspeech + joe | จ๊ะเอ๋ จบ | มีเสียง |

## V0.23 เด็กเล็ก (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good morning! What are we doing today? | ljspeech | ลูกทัก เช้า | มีเสียง |
| Look, I can put on my shoes! | ljspeech | ลูกทัก เช้า | มีเสียง |
| Can we play together? | ljspeech | ลูกทัก บ่าย | มีเสียง |
| I drew a picture for you. | ljspeech | ลูกทัก บ่าย | มีเสียง |
| I'm not sleepy yet. | ljspeech | ลูกทัก กลางคืน | มีเสียง |
| Can you read me a story? | ljspeech | ลูกทัก กลางคืน | มีเสียง |
| Look who can walk now! | ljspeech + joe | โตเป็นเด็กเล็ก คู่สมรสพูด | มีเสียง |
| Look at me! I'm big now! | ljspeech | โตเป็นเด็กเล็ก ลูกพูด | มีเสียง |
| What's this? | ljspeech | สอนพูด ลูกถาม | มีเสียง |
| This is a fountain. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a mailbox. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a bench. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a lantern. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a bridge. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a duck. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is an umbrella. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a shell. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a sailboat. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a sheep. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a barn. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a pumpkin. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a tent. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a pine tree. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a waterfall. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a crystal. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a pool. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| This is a treasure chest. | ljspeech + joe | สอนพูด ผู้เล่นตอบ | มีเสียง |
| Good job! Say it one more time. | ljspeech + joe | สอนพูด ผู้เล่นชม | มีเสียง |
| Once upon a time, a little duck got lost. | ljspeech + joe | นิทาน ผู้เล่นอ่าน | มีเสียง |
| Oh no! What did the duck do? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| She asked a kind rabbit for help. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| Did she find her home? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| Yes, and her family was waiting. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| One more story, please! | ljspeech | นิทาน จบ ลูกพูด | มีเสียง |
| There was a small star who was afraid of the dark. | ljspeech + joe | นิทาน ผู้เล่นอ่าน | มีเสียง |
| Why was the star afraid? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| Because it was all alone in the sky. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| What happened next? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| The moon smiled and held its hand. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| That was a good story. Good night! | ljspeech | นิทาน จบ ลูกพูด | มีเสียง |
| A hungry bear found a big pot of honey. | ljspeech + joe | นิทาน ผู้เล่นอ่าน | มีเสียง |
| Did the bear eat it all? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| No, he shared it with his friends. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| Were his friends happy? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| Very happy. They had a party together. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| A slow turtle wanted to see the ocean. | ljspeech + joe | นิทาน ผู้เล่นอ่าน | มีเสียง |
| Was the ocean far away? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| Yes, but he walked a little every day. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| Did he get there? | ljspeech | นิทาน ลูกถาม | มีเสียง |
| He did! The water was warm and blue. | ljspeech + joe | นิทาน ผู้เล่นตอบ | มีเสียง |
| Where does the toy duck go? | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| Put it in the toy box, please. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| And this book? | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| That goes on the shelf. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| All clean! Look at my room! | ljspeech | เก็บของเล่น จบ ลูกพูด | มีเสียง |
| Can I help you clean up? | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| Yes, please pick up your blocks. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| Where should I put my shoes? | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| Leave them next to the door. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| I'm a good helper, right? | ljspeech | เก็บของเล่น จบ ลูกพูด | มีเสียง |
| My blanket is on the floor! | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| Fold it and put it on the bed. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| My toys are everywhere! | ljspeech | เก็บของเล่น ลูกถาม | มีเสียง |
| Let's put them back in the basket. | ljspeech + joe | เก็บของเล่น ผู้เล่นตอบ | มีเสียง |
| That was fast! We are a good team. | ljspeech | เก็บของเล่น จบ ลูกพูด | มีเสียง |

## V0.24 สถานีทะเลสาบ (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Train | ljspeech | คำศัพท์สถานี | มีเสียง |
| The train leaves at nine. | ljspeech | คำศัพท์สถานี | มีเสียง |
| Ticket booth | ljspeech | คำศัพท์สถานี | มีเสียง |
| You can buy a ticket at the ticket booth. | ljspeech | คำศัพท์สถานี | มีเสียง |
| Rowing boat | ljspeech | คำศัพท์สถานี | มีเสียง |
| We crossed the lake in a rowing boat. | ljspeech | คำศัพท์สถานี | มีเสียง |
| Station clock | ljspeech | คำศัพท์สถานี | มีเสียง |
| The station clock is five minutes fast. | ljspeech | คำศัพท์สถานี | มีเสียง |
| Bench | ljspeech | คำศัพท์สถานี | มีเสียง |
| Let's wait on the bench. | ljspeech | คำศัพท์สถานี | มีเสียง |
| Welcome to Lake Station! Take a look around. | ljspeech | Olive | มีเสียง |
| I need two tickets to Pine Hill. Where should I go? | ljspeech | Olive | มีเสียง |
| The last train has left. How can we cross the lake? | ljspeech | Olive | มีเสียง |
| Thank you for your help. Have a nice trip! | ljspeech | Olive | มีเสียง |

## V0.24 ลานเทศกาล (PR B2)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Flower stall | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| The flower stall opens at eight. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Bunting | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| We hung bunting across the square. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Blossom | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| The trees are covered in pink blossom. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Lemonade stand | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| There is a long line at the lemonade stand. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Parasol | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Let's sit under the parasol. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| The sunflower turns toward the sun. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Garland | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| A garland of leaves hangs over the door. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Hay bale | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| You can sit on a hay bale. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Maple leaf | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| A red maple leaf fell on my hat. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Sky lantern | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| We made a wish and let the sky lantern go. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| String lights | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| The string lights come on at dusk. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Water mill | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| The water mill stops when the river freezes. | ljspeech | คำศัพท์เทศกาล | มีเสียง |
| Welcome to the flower festival! Can you help me? | ljspeech | Lily | มีเสียง |
| Welcome to the river market! Are you thirsty? | ljspeech | Mia | มีเสียง |
| Welcome to the harvest fair! Look at these pumpkins. | joe | Ben | มีเสียง |
| Welcome to the lantern night! Keep warm. | joe | Mr. Leo | มีเสียง |
| Which flowers do you like best? | ljspeech | Mia | มีเสียง |
| Me too! They smell so sweet. | ljspeech | Mia | มีเสียง |
| When does the parade start? | joe | Mr. Leo | มีเสียง |
| Great, we still have time for a walk. | joe | Mr. Leo | มีเสียง |
| It is so hot today! What would you like to drink? | joe | Ben | มีเสียง |
| Good idea. I will get two glasses. | joe | Ben | มีเสียง |
| Is this seat free? | ljspeech | Lily | มีเสียง |
| Thank you. The shade feels lovely. | ljspeech | Lily | มีเสียง |
| How much is this pumpkin? | ljspeech | Mia | มีเสียง |
| I will take it. I want to bake a pie. | ljspeech | Mia | มีเสียง |
| What are you going to make with the apples? | ljspeech | Lily | มีเสียง |
| Yum! Please save some for me. | ljspeech | Lily | มีเสียง |
| Are you cold? Would you like some hot tea? | ljspeech | Mia | มีเสียง |
| Here you are. Be careful, it is hot. | ljspeech | Mia | มีเสียง |
| What did you wish for? | joe | Ben | มีเสียง |
| I hope your wish comes true. | joe | Ben | มีเสียง |

## V0.24 งานผู้โดยสาร (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| One ticket to Pearl Beach, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Two tickets to Pearl Beach, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Three tickets to Pearl Beach, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| One ticket to Sunny Farm, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Two tickets to Sunny Farm, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Three tickets to Sunny Farm, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| One ticket to Pine Hill, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Two tickets to Pine Hill, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Three tickets to Pine Hill, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| One ticket to Star Cave, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Two tickets to Star Cave, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Three tickets to Star Cave, please. | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| What time does the train to Pearl Beach leave? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| What time does the train to Sunny Farm leave? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| What time does the train to Pine Hill leave? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| What time does the train to Star Cave leave? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| How do I get to the train? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Excuse me, where is the ticket booth? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| How do I get to the lake? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Which way is the bridge? | ljspeech + joe | ผู้โดยสารพูด | มีเสียง |
| Here is your ticket. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| Here are your tickets. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at seven o'clock. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at a quarter past eight. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at half past ten. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at a quarter to twelve. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at half past one. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at five past two. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at twenty past four. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| It leaves at ten to seven. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| Turn left and go up the steps. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| Go straight ahead. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| Turn right and follow the path. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
| Turn around and walk back. | ljspeech | คำตอบของผู้เล่น | มีเสียง |
