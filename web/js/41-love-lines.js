// V0.22: the eight friends from out of town and their sentences, copied from docs/v0.22-lines.md. Data only, no logic.
// Order: 0 Kai, 1 Finn, 2 Theo, 3 Noah, 4 Mina, 5 Hana, 6 Ruby, 7 Iris. A person lives in place i%4. The first four are
// the friends of locals (30-town-fun.js); locals itself stays four long.
// A turn is [sentence, Thai, right reply, Thai, wrong reply, key]. The key is matched on the reply in small letters
// with every mark turned into a space. A closing line has only the sentence and its Thai.
const lovers=[
 {name:locals[0][0],job:locals[0][1],age:28,man:true,art:'g0',item:locals[0][2],itemName:locals[0][3],flower:locals[0][4],
  D1:['What is the weather like today?','วันนี้อากาศเป็นอย่างไร','It is sunny and warm.','แดดออกและอุ่น','She is my sister.','sunny|warm|hot|cold|rain|rainy|cloudy|windy|cool|nice'],
  D2:['Do you like swimming?','คุณชอบว่ายน้ำไหม','Yes, I swim every weekend.','ชอบ ฉันว่ายทุกสุดสัปดาห์','The shop closes at five.','yes|no|swim|a little|i do|i don t'],
  D3:['Where would you like to travel?','คุณอยากไปเที่ยวที่ไหน','I would like to visit an island.','ฉันอยากไปเที่ยวเกาะ','It costs ten coins.','would like|want|island|visit|go to']},
 {name:locals[1][0],job:locals[1][1],age:27,man:true,art:'g1',item:locals[1][2],itemName:locals[1][3],flower:locals[1][4],
  D1:['What did you eat for breakfast?','เช้านี้คุณกินอะไร','I had eggs and toast.','ฉันกินไข่กับขนมปังปิ้ง','The shop closes at five.','had|ate|eggs|rice|bread|toast|nothing|soup|coffee'],
  D2:['Which animal do you like best?','คุณชอบสัตว์อะไรที่สุด','I like rabbits best.','ฉันชอบกระต่ายที่สุด','It costs ten coins.','i like|rabbit|cat|dog|sheep|horse|bird|duck|i love'],
  D3:['What time do you wake up?','คุณตื่นกี่โมง','I wake up at six.','ฉันตื่นหกโมง','She is my sister.','at \\w+|o clock|early|late']},
 {name:locals[2][0],job:locals[2][1],age:30,man:true,art:'g2',item:locals[2][2],itemName:locals[2][3],flower:locals[2][4],
  D1:['How do you feel today?','วันนี้รู้สึกอย่างไร','I feel good, thank you.','รู้สึกดี ขอบคุณ','It costs ten coins.','good|fine|great|tired|happy|okay|sad|well|sleepy'],
  D2:['What should we bring on a hike?','ไปเดินป่าควรเอาอะไรไปบ้าง','We should bring water and snacks.','ควรเอาน้ำกับของว่างไป','She is my sister.','water|snack|snacks|food|map|jacket|hat|tent'],
  D3:['Do you prefer mornings or evenings?','ชอบตอนเช้าหรือตอนเย็นมากกว่า','I prefer mornings.','ฉันชอบตอนเช้ามากกว่า','The shop closes at five.','morning|mornings|evening|evenings|both']},
 {name:locals[3][0],job:locals[3][1],age:32,man:true,art:'g3',item:locals[3][2],itemName:locals[3][3],flower:locals[3][4],
  D1:['What is your favorite color?','คุณชอบสีอะไร','My favorite color is green.','ฉันชอบสีเขียว','She is my sister.','green|blue|red|pink|purple|yellow|white|black|orange'],
  D2:['What are you reading these days?','ช่วงนี้อ่านอะไรอยู่',"I'm reading a story about a dragon.",'กำลังอ่านเรื่องมังกร','The shop closes at five.','story|book|news|comic|novel|nothing|about'],
  D3:['Can you draw?','คุณวาดรูปได้ไหม','Yes, I can draw flowers.','ได้ ฉันวาดดอกไม้ได้','It costs ten coins.','can draw|a little|not very|no|can t|cannot']},
 {name:'Mina',job:'นักวิจัยทางทะเล',age:26,man:false,art:'mina',item:51,itemName:'หอยมุก',flower:27,
  D1:['What can you hear right now?','ตอนนี้ได้ยินเสียงอะไร','I can hear the waves.','ได้ยินเสียงคลื่น','The shop closes at five.','wave|waves|music|bird|birds|wind|people|nothing|cars'],
  D2:['Have you ever seen a dolphin?','เคยเห็นโลมาไหม','Yes, I saw one last year.','เคย เห็นเมื่อปีที่แล้ว','It costs ten coins.','saw|no|never|not yet|have'],
  D3:['What do you do to relax?','คุณทำอะไรเพื่อผ่อนคลาย','I listen to music.','ฉันฟังเพลง','She is my sister.','listen|music|read|walk|sleep|watch|swim|cook|garden']},
 {name:'Hana',job:'คนเลี้ยงผึ้ง',age:27,man:false,art:'hana',item:20,itemName:'ถ้วยชา',flower:26,
  D1:['Do you like tea or coffee?','ชอบชาหรือกาแฟ','I like tea with honey.','ฉันชอบชาใส่น้ำผึ้ง','It costs ten coins.','tea with (?!shoes)\\w+|like tea$|coffee|both|neither|tea please'],
  D2:['What can you cook?','ทำอาหารอะไรได้บ้าง','I can cook fried rice.','ฉันทำข้าวผัดได้','She is my sister.','rice|egg|eggs|soup|noodles|curry|nothing|chicken|salad'],
  D3:['What makes you happy?','อะไรทำให้คุณมีความสุข','My family makes me happy.','ครอบครัวทำให้ฉันมีความสุข','The shop closes at five.','family|friend|friends|music|food|child|children|cat|dog|makes me happy']},
 {name:'Ruby',job:'นักทำแผนที่',age:29,man:false,art:'ruby',item:8,itemName:'แผนที่',flower:28,
  D1:['How did you come here today?','วันนี้มาที่นี่อย่างไร','I came here on foot.','ฉันเดินมา','She is my sister.','on foot|walk|walked|by \\w+|bus|car|bike'],
  D2:['Is your home far from here?','บ้านคุณอยู่ไกลจากที่นี่ไหม','No, it is very close.','ไม่ไกล ใกล้มาก','The shop closes at five.','close|near|far|minutes|not'],
  D3:['What are you good at?','คุณเก่งเรื่องอะไร','I am good at cooking.','ฉันเก่งทำอาหาร','It costs ten coins.','good at \\w+ing|good at english|good at math|not sure|nothing']},
 {name:'Iris',job:'นักดาราศาสตร์',age:31,man:false,art:'iris',item:31,itemName:'สมุด',flower:27,
  D1:['Did you sleep well last night?','เมื่อคืนหลับสบายไหม','Yes, I slept very well.','หลับสบายมาก','The shop closes at five.','slept (very |so )?(well|badly|late)|well|not really|no'],
  D2:['What do you want to learn?','คุณอยากเรียนรู้อะไร','I want to learn English.','ฉันอยากเรียนภาษาอังกฤษ','It costs ten coins.','learn (?!at)\\w+|english|music|cooking|how to'],
  D3:['What will you do tomorrow?','พรุ่งนี้จะทำอะไร','I will visit my friend.','ฉันจะไปหาเพื่อน','She is my sister.','i will (?!yesterday)\\w+|going to|i ll|nothing|work']}
]
// Lines every friend shares.
const loveBye=[['It was nice talking to you.','คุยกับคุณแล้วดีจัง'],['See you again tomorrow!','พรุ่งนี้เจอกันอีกนะ'],['Your English is getting better every day.','ภาษาอังกฤษของคุณดีขึ้นทุกวันเลย'],['Thank you. That made my day.','ขอบคุณ ทำให้วันนี้เป็นวันที่ดีเลย']]
const loveSorry=[['Sorry, could you say that another way?','ขอโทษนะ พูดอีกแบบได้ไหม'],["I didn't catch that. Please try again.",'ฉันฟังไม่ทัน ลองอีกครั้งนะ']]
// The six wrong choices used all through the story, with their Thai.
const loveOdd={'It costs ten coins.':'ราคาสิบเหรียญ','She is my sister.':'เธอเป็นพี่สาวของฉัน','The shop closes at five.':'ร้านปิดห้าโมง','My favorite color is green.':'ฉันชอบสีเขียว','I wake up at six.':'ฉันตื่นหกโมง','I had eggs and toast.':'ฉันกินไข่กับขนมปังปิ้ง'}
