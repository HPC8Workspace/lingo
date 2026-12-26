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
| What is the weather like today? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Do you like swimming? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Where would you like to travel? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What did you eat for breakfast? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Which animal do you like best? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What time do you wake up? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| How do you feel today? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What should we bring on a hike? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Do you prefer mornings or evenings? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What is your favorite color? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What are you reading these days? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Can you draw? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What can you hear right now? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Have you ever seen a dolphin? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What do you do to relax? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Do you like tea or coffee? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What can you cook? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What makes you happy? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| How did you come here today? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Is your home far from here? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What are you good at? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| Did you sleep well last night? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What do you want to learn? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| What will you do tomorrow? | ljspeech + joe | คุยวันนี้ | ในโค้ด |
| It was nice talking to you. | ljspeech + joe | จบคุยวันนี้ | ในโค้ด |
| See you again tomorrow! | ljspeech + joe | จบคุยวันนี้ | ในโค้ด |
| Your English is getting better every day. | ljspeech + joe | จบคุยวันนี้ | ในโค้ด |
| Thank you. That made my day. | ljspeech + joe | จบคุยวันนี้ | ในโค้ด |
| Sorry, could you say that another way? | ljspeech + joe | ตอบผิด | ในโค้ด |
| I didn't catch that. Please try again. | ljspeech + joe | ตอบผิด | ในโค้ด |
| It costs ten coins. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| She is my sister. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| The shop closes at five. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| My favorite color is green. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| I wake up at six. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| I had eggs and toast. | ljspeech + joe | ตัวเลือกหลอก | ในโค้ด |
| These flowers are for you. | ljspeech + joe | ปุ่มมอบของ | ในโค้ด |
| I think this is yours. | ljspeech + joe | ปุ่มมอบของ | ในโค้ด |

## V0.22 ตอน 1 (PR B)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Good to see you! My boat is ready, but the wind is too strong. | joe | ตอน 1 · Kai | ในโค้ด |
| Good idea. Can you help me tie this rope? | joe | ตอน 1 · Kai | ในโค้ด |
| Well done! You would make a great sailor. | joe | ตอน 1 · Kai | ในโค้ด |
| Let's wait until it gets calm. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Sure. Show me how to do it. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Hi there! One of my sheep is missing. Have you seen it? | joe | ตอน 1 · Finn | ในโค้ด |
| Oh, there it is! It loves carrots. Would you like to feed it? | joe | ตอน 1 · Finn | ในโค้ด |
| Look, it likes you already! | joe | ตอน 1 · Finn | ในโค้ด |
| Yes, I saw it near the barn. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Yes, please. Can I have a carrot? | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Welcome to Pine Hill! Is this your first time here? | joe | ตอน 1 · Theo | ในโค้ด |
| The left path is easy, but the right one has a waterfall. | joe | ตอน 1 · Theo | ในโค้ด |
| Good choice. Watch your step, and stay close to me. | joe | ตอน 1 · Theo | ในโค้ด |
| Yes, it is. Which path is easy? | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Let's take the right path. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Careful, the floor is wet. Did you bring a lamp? | joe | ตอน 1 · Noah | ในโค้ด |
| You can use mine. What do you see on the wall? | joe | ตอน 1 · Noah | ในโค้ด |
| You have sharp eyes. I missed those for years! | joe | ตอน 1 · Noah | ในโค้ด |
| No, I forgot it at home. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| I see small blue crystals. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Hello! I'm counting shells today. Do you want to join me? | ljspeech | ตอน 1 · Mina | ในโค้ด |
| We start here. How many white shells can you see? | ljspeech | ตอน 1 · Mina | ในโค้ด |
| Correct! You have the eyes of a scientist. | ljspeech | ตอน 1 · Mina | ในโค้ด |
| Yes, I'd love to. Where do we start? | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| I can see five white shells. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Good timing! I just made fresh honey. Would you like to try some? | ljspeech | ตอน 1 · Hana | ในโค้ด |
| Be gentle near the bees. Are you afraid of them? | ljspeech | ตอน 1 · Hana | ในโค้ด |
| They can feel that you are kind. | ljspeech | ตอน 1 · Hana | ในโค้ด |
| Yes, please. It smells sweet. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| A little, but I trust you. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Excuse me! Do you know the way to the bridge? | ljspeech | ตอน 1 · Ruby | ในโค้ด |
| Thanks! I make maps, but I still get lost. Funny, right? | ljspeech | ตอน 1 · Ruby | ในโค้ด |
| I like you already. Come and explore with me! | ljspeech | ตอน 1 · Ruby | ในโค้ด |
| Go straight and turn left. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| It happens to everyone. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Shh. The stars are very clear tonight. Can you see the moon? | ljspeech | ตอน 1 · Iris | ในโค้ด |
| Try my telescope. Turn it slowly to the right. | ljspeech | ตอน 1 · Iris | ในโค้ด |
| Beautiful, isn't it? That light is very old. | ljspeech | ตอน 1 · Iris | ในโค้ด |
| Yes, it is big and bright. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |
| Like this? Now I can see it. | ljspeech + joe | ตอบในตอน 1 | ในโค้ด |

## V0.22 ตอน 2 ตอน 3 และแยกทาง (PR C)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| I got lost at sea once. The lighthouse brought me home. | joe | ตอน 2 · Kai | ในโค้ด |
| A little. What do you do when you feel scared? | joe | ตอน 2 · Kai | ในโค้ด |
| That helps me too. Thank you for listening. | joe | ตอน 2 · Kai | ในโค้ด |
| Were you scared? | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I call a friend and take a deep breath. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I planned this evening just for us. Do you like the lights? | joe | ตอน 3 คนรัก · Kai | ในโค้ด |
| I feel at home when I am with you. Will you be my partner? | joe | ตอน 3 คนรัก · Kai | ในโค้ด |
| Then let's watch the sunset together, hand in hand. | joe | ตอน 3 คนรัก · Kai | ในโค้ด |
| Yes, they are beautiful. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes, I'd be happy to. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You are my best friend in this town. Shall we sail again soon? | joe | ตอน 3 เพื่อน · Kai | ในโค้ด |
| Great! There is always a seat for you on my boat. | joe | ตอน 3 เพื่อน · Kai | ในโค้ด |
| Yes, let's sail next week. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| The rain broke my fence last night. I have so much work to do. | joe | ตอน 2 · Finn | ในโค้ด |
| Thank you. Could you hold this board for me? | joe | ตอน 2 · Finn | ในโค้ด |
| Everything is easier when we work together. | joe | ตอน 2 · Finn | ในโค้ด |
| Let me help you fix it. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| No problem. I've got it. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I set a table under the big tree. Are you hungry? | joe | ตอน 3 คนรัก · Finn | ในโค้ด |
| I want to share every season with you. Will you go out with me? | joe | ตอน 3 คนรัก · Finn | ในโค้ด |
| You just made me the happiest farmer in the world. | joe | ตอน 3 คนรัก · Finn | ในโค้ด |
| Yes, everything looks delicious. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes, I'd like that very much. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You are a true friend. Will you come to the harvest dinner? | joe | ตอน 3 เพื่อน · Finn | ในโค้ด |
| Just bring your smile. I will cook! | joe | ตอน 3 เพื่อน · Finn | ในโค้ด |
| Of course. What can I bring? | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| My grandfather gave me this compass. It is very old. | joe | ตอน 2 · Theo | ในโค้ด |
| It is. Do you keep anything from your family? | joe | ตอน 2 · Theo | ในโค้ด |
| Small things can hold big memories. | joe | ตอน 2 · Theo | ในโค้ด |
| It must be special to you. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| Yes, I keep old photos. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| We made it to the top. Are you cold? | joe | ตอน 3 คนรัก · Theo | ในโค้ด |
| Every path feels right with you. Will you be my partner? | joe | ตอน 3 คนรัก · Theo | ในโค้ด |
| Then take my hand. The stars are waiting for us. | joe | ตอน 3 คนรัก · Theo | ในโค้ด |
| A little. Can I use your scarf? | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes. I want to walk with you. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You are the best hiking friend I have. Where shall we go next? | joe | ตอน 3 เพื่อน · Theo | ในโค้ด |
| Perfect. I'll pack the tea and the map. | joe | ตอน 3 เพื่อน · Theo | ในโค้ด |
| Let's go to the river. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| I write down everything I find, but I never show anyone. | joe | ตอน 2 · Noah | ในโค้ด |
| You may. Please tell me what you think. | joe | ตอน 2 · Noah | ในโค้ด |
| That is kind. I feel braver now. | joe | ตอน 2 · Noah | ในโค้ด |
| May I read your notebook? | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I think your drawings are wonderful. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I found this crystal on the day we met. It is for you. | joe | ตอน 3 คนรัก · Noah | ในโค้ด |
| I am shy, so I practised this. Will you be my partner? | joe | ตอน 3 คนรัก · Noah | ในโค้ด |
| My heart is shining brighter than this cave. | joe | ตอน 3 คนรัก · Noah | ในโค้ด |
| Thank you. I'll keep it forever. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes, I will. You said it well. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| I trust you more than anyone. Will you help me with my book? | joe | ตอน 3 เพื่อน · Noah | ในโค้ด |
| Wonderful. Your name will be on the first page. | joe | ตอน 3 เพื่อน · Noah | ในโค้ด |
| Yes, let's write it together. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| There is plastic on the beach again. It makes me sad. | ljspeech | ตอน 2 · Mina | ในโค้ด |
| Thank you. Many people just walk away. | ljspeech | ตอน 2 · Mina | ในโค้ด |
| Then the sea has two friends today. | ljspeech | ตอน 2 · Mina | ในโค้ด |
| Let's clean it up together. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I care about the sea too. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| Look at the water! It glows at night. Isn't it amazing? | ljspeech | ตอน 3 คนรัก · Mina | ในโค้ด |
| I study the sea, but I think about you. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Mina | ในโค้ด |
| This is my favorite discovery of all. | ljspeech | ตอน 3 คนรัก · Mina | ในโค้ด |
| Yes, it looks like stars. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes. I think about you too. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You are a wonderful friend. Will you visit my lab? | ljspeech | ตอน 3 เพื่อน · Mina | ในโค้ด |
| I'm studying sea turtles. You can help me name one! | ljspeech | ตอน 3 เพื่อน · Mina | ในโค้ด |
| Sure. What are you working on? | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| My cake fell on the floor, and the guests are coming! | ljspeech | ตอน 2 · Hana | ในโค้ด |
| You are right. Can you mix the flour and eggs? | ljspeech | ตอน 2 · Hana | ในโค้ด |
| This cake tastes better than the first one! | ljspeech | ตอน 2 · Hana | ในโค้ด |
| Don't worry. We can bake another one. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| Yes. How many eggs do we need? | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I grew these flowers for you. Do you know what they mean? | ljspeech | ตอน 3 คนรัก · Hana | ในโค้ด |
| They mean "stay with me." Will you be my partner? | ljspeech | ตอน 3 คนรัก · Hana | ในโค้ด |
| My heart is buzzing like a hundred bees! | ljspeech | ตอน 3 คนรัก · Hana | ในโค้ด |
| No. Please tell me. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes, I'll stay with you. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You always make me smile. Shall we open a tea party for friends? | ljspeech | ตอน 3 เพื่อน · Hana | ในโค้ด |
| And I'll bring the honey. It will be so much fun! | ljspeech | ตอน 3 เพื่อน · Hana | ในโค้ด |
| Great idea. I'll make the cards. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| People say this hill is too dangerous for me. What do you think? | ljspeech | ตอน 2 · Ruby | ในโค้ด |
| Thank you. Will you check the rope with me? | ljspeech | ตอน 2 · Ruby | ในโค้ด |
| With a partner like you, I can climb anything. | ljspeech | ตอน 2 · Ruby | ในโค้ด |
| I think you are strong and careful. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| Yes. Safety comes first. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I drew a new map. Can you see the small heart on it? | ljspeech | ตอน 3 คนรัก · Ruby | ในโค้ด |
| It is where we first met. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Ruby | ในโค้ด |
| Now every road leads back to you. | ljspeech | ตอน 3 คนรัก · Ruby | ในโค้ด |
| Yes. What is that place? | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes, I will. I love this map. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You never give up on me. Shall we find a new trail? | ljspeech | ตอน 3 เพื่อน · Ruby | ในโค้ด |
| I'll name it after you! | ljspeech | ตอน 3 เพื่อน · Ruby | ในโค้ด |
| Yes, I'm ready to go. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| I often work alone at night. It gets quiet. | ljspeech | ตอน 2 · Iris | ในโค้ด |
| Sometimes. Tonight I don't, because you came. | ljspeech | ตอน 2 · Iris | ในโค้ด |
| Let's name a star tonight. You choose. | ljspeech | ตอน 2 · Iris | ในโค้ด |
| Do you ever feel lonely? | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I'm glad I came. | ljspeech + joe | ตอบในตอน 2 | ในโค้ด |
| I waited all year for this night. Look up! | ljspeech | ตอน 3 คนรัก · Iris | ในโค้ด |
| I made one wish, and it was you. Will you be my partner? | ljspeech | ตอน 3 คนรัก · Iris | ในโค้ด |
| Then tonight, the whole sky is ours. | ljspeech | ตอน 3 คนรัก · Iris | ในโค้ด |
| Wow! So many shooting stars! | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| Yes. You are my wish too. | ljspeech + joe | ตอบในตอน 3 คนรัก | ในโค้ด |
| You are like a bright star in my life. Can we watch the sky again? | ljspeech | ตอน 3 เพื่อน · Iris | ในโค้ด |
| Good friends are like stars. They're always there. | ljspeech | ตอน 3 เพื่อน · Iris | ในโค้ด |
| Yes, any time you like. | ljspeech + joe | ตอบในตอน 3 เพื่อน | ในโค้ด |
| I think we should be friends. | ljspeech + joe | แยกทาง | ในโค้ด |
| I understand. Thank you for being honest. | ljspeech + joe | แยกทาง | ในโค้ด |
| We can still be good friends. | ljspeech + joe | แยกทาง | ในโค้ด |

## V0.22 แต่งงาน (PR D)

| ประโยค | เสียง | ใช้ที่ | สถานะ |
|---|---|---|---|
| Which ring do you like? | ljspeech + joe | แหวน | ในโค้ด |
| I like it too. It is perfect. | ljspeech + joe | แหวน | ในโค้ด |
| Yes! Of course I will! | ljspeech + joe | ขอแต่งงาน | ในโค้ด |
| Let's write the invitation together. | ljspeech + joe | การ์ดเชิญ | ในโค้ด |
| I'm a little nervous. Shall we practise our vows? | ljspeech + joe | คำสัญญา | ในโค้ด |
| I do. | ljspeech + joe | พิธี | ในโค้ด |
| I'm so happy to share my life with you. | ljspeech + joe | พิธี | ในโค้ด |
| Good morning, my love. Did you sleep well? | ljspeech + joe | การ์ดเช้า | ในโค้ด |
| Have a good day. I believe in you. | ljspeech + joe | การ์ดเช้า | ในโค้ด |
| Don't forget to drink some water today. | ljspeech + joe | การ์ดเช้า | ในโค้ด |
| Let's have dinner together tonight. | ljspeech + joe | การ์ดเช้า | ในโค้ด |
| I feel lucky to be with you. | ljspeech + joe | การ์ดเช้า | ในโค้ด |
| Welcome, everyone. Today we celebrate two people in love. | joe | พิธี | ในโค้ด |
| Do you promise to care for each other? | joe | พิธี | ในโค้ด |
| Congratulations! You are now married. | joe | พิธี | ในโค้ด |
| I like the simple silver one. | ljspeech + joe | แหวน | ในโค้ด |
| I like the gold one with a blue stone. | ljspeech + joe | แหวน | ในโค้ด |
| Will you marry me? | ljspeech + joe | ขอแต่งงาน | ในโค้ด |
| You are invited to our wedding. | ljspeech + joe | การ์ดเชิญ | ในโค้ด |
| Please join us this Sunday. | ljspeech + joe | การ์ดเชิญ | ในโค้ด |
| I promise to listen to you. | ljspeech + joe | คำสัญญา | ในโค้ด |
| I promise to make you laugh. | ljspeech + joe | คำสัญญา | ในโค้ด |
| I promise to be kind every day. | ljspeech + joe | คำสัญญา | ในโค้ด |
| Yes, I do. | ljspeech + joe | พิธี | ในโค้ด |
