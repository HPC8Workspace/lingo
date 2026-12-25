// V0.22: the eight friends from out of town and their sentences, copied from docs/v0.22-lines.md. Data only, no logic.
// Order: 0 Kai, 1 Finn, 2 Theo, 3 Noah, 4 Mina, 5 Hana, 6 Ruby, 7 Iris. A person lives in place i%4. The first four are
// the friends of locals (30-town-fun.js); locals itself stays four long.
// A turn is [sentence, Thai, right reply, Thai, wrong reply, key]. The key is matched on the reply in small letters
// with every mark turned into a space. A closing line has only the sentence and its Thai.
const lovers=[
 {name:locals[0][0],job:locals[0][1],age:28,man:true,art:'g0',item:locals[0][2],itemName:locals[0][3],flower:locals[0][4],
  t1a:['Good to see you! My boat is ready, but the wind is too strong.','ดีใจที่ได้เจอ เรือพร้อมแล้ว แต่ลมแรงเกินไป',"Let's wait until it gets calm.",'รอให้ลมสงบก่อนเถอะ','It costs ten coins.','wait|calm|later|tomorrow'],
  t1b:['Good idea. Can you help me tie this rope?','ความคิดดี ช่วยผมผูกเชือกเส้นนี้ได้ไหม','Sure. Show me how to do it.','ได้สิ สอนฉันหน่อย','She is my sister.','sure|yes|ok|of course|show me'],
  t1z:['Well done! You would make a great sailor.','เก่งมาก คุณน่าจะเป็นนักเดินเรือที่ดีได้'],
  D1:['What is the weather like today?','วันนี้อากาศเป็นอย่างไร','It is sunny and warm.','แดดออกและอุ่น','She is my sister.','sunny|warm|hot|cold|rain|rainy|cloudy|windy|cool|nice'],
  D2:['Do you like swimming?','คุณชอบว่ายน้ำไหม','Yes, I swim every weekend.','ชอบ ฉันว่ายทุกสุดสัปดาห์','The shop closes at five.','yes|no|swim|a little|i do|i don t'],
  D3:['Where would you like to travel?','คุณอยากไปเที่ยวที่ไหน','I would like to visit an island.','ฉันอยากไปเที่ยวเกาะ','It costs ten coins.','would like|want|island|visit|go to']},
 {name:locals[1][0],job:locals[1][1],age:27,man:true,art:'g1',item:locals[1][2],itemName:locals[1][3],flower:locals[1][4],
  t1a:['Hi there! One of my sheep is missing. Have you seen it?','สวัสดี แกะของผมหายไปตัวหนึ่ง เห็นบ้างไหม','Yes, I saw it near the barn.','เห็นอยู่ใกล้โรงนา','I wake up at six.','saw|near|barn|no|not|look'],
  t1b:['Oh, there it is! It loves carrots. Would you like to feed it?','อ้าว อยู่นั่นเอง มันชอบแครอต อยากป้อนมันไหม','Yes, please. Can I have a carrot?','อยาก ขอแครอตหนึ่งหัวได้ไหม','I had eggs and toast.','please|carrot|love to|sure|like to'],
  t1z:['Look, it likes you already!','ดูสิ มันชอบคุณแล้ว'],
  D1:['What did you eat for breakfast?','เช้านี้คุณกินอะไร','I had eggs and toast.','ฉันกินไข่กับขนมปังปิ้ง','The shop closes at five.','had|ate|eggs|rice|bread|toast|nothing|soup|coffee'],
  D2:['Which animal do you like best?','คุณชอบสัตว์อะไรที่สุด','I like rabbits best.','ฉันชอบกระต่ายที่สุด','It costs ten coins.','i like|rabbit|cat|dog|sheep|horse|bird|duck|i love'],
  D3:['What time do you wake up?','คุณตื่นกี่โมง','I wake up at six.','ฉันตื่นหกโมง','She is my sister.','at \\w+|o clock|early|late']},
 {name:locals[2][0],job:locals[2][1],age:30,man:true,art:'g2',item:locals[2][2],itemName:locals[2][3],flower:locals[2][4],
  t1a:['Welcome to Pine Hill! Is this your first time here?','ยินดีต้อนรับสู่เขาต้นสน มาครั้งแรกหรือเปล่า','Yes, it is. Which path is easy?','ใช่ ทางไหนเดินง่าย','The shop closes at five.','first|path|easy|no|before|it is'],
  t1b:['The left path is easy, but the right one has a waterfall.','ทางซ้ายเดินง่าย แต่ทางขวามีน้ำตก',"Let's take the right path.",'ไปทางขวากันเถอะ','My favorite color is green.','right|left|waterfall|easy one'],
  t1z:['Good choice. Watch your step, and stay close to me.','เลือกดี ระวังเท้านะ แล้วอยู่ใกล้ ๆ ผมไว้'],
  D1:['How do you feel today?','วันนี้รู้สึกอย่างไร','I feel good, thank you.','รู้สึกดี ขอบคุณ','It costs ten coins.','good|fine|great|tired|happy|okay|sad|well|sleepy'],
  D2:['What should we bring on a hike?','ไปเดินป่าควรเอาอะไรไปบ้าง','We should bring water and snacks.','ควรเอาน้ำกับของว่างไป','She is my sister.','water|snack|snacks|food|map|jacket|hat|tent'],
  D3:['Do you prefer mornings or evenings?','ชอบตอนเช้าหรือตอนเย็นมากกว่า','I prefer mornings.','ฉันชอบตอนเช้ามากกว่า','The shop closes at five.','morning|mornings|evening|evenings|both']},
 {name:locals[3][0],job:locals[3][1],age:32,man:true,art:'g3',item:locals[3][2],itemName:locals[3][3],flower:locals[3][4],
  t1a:['Careful, the floor is wet. Did you bring a lamp?','ระวังนะ พื้นเปียก เอาตะเกียงมาด้วยไหม','No, I forgot it at home.','ไม่ได้เอามา ลืมไว้ที่บ้าน','It costs ten coins.','forgot|yes|no i forgot|here|have|sorry'],
  t1b:['You can use mine. What do you see on the wall?','ใช้ของผมได้ เห็นอะไรบนผนังไหม','I see small blue crystals.','เห็นผลึกสีฟ้าเล็ก ๆ','She is my sister.','crystal|crystals|blue|light|lights|stone|stones|purple'],
  t1z:['You have sharp eyes. I missed those for years!','ตาไวมาก ผมมองข้ามมันมาหลายปี'],
  D1:['What is your favorite color?','คุณชอบสีอะไร','My favorite color is green.','ฉันชอบสีเขียว','She is my sister.','green|blue|red|pink|purple|yellow|white|black|orange'],
  D2:['What are you reading these days?','ช่วงนี้อ่านอะไรอยู่',"I'm reading a story about a dragon.",'กำลังอ่านเรื่องมังกร','The shop closes at five.','story|book|news|comic|novel|nothing|about'],
  D3:['Can you draw?','คุณวาดรูปได้ไหม','Yes, I can draw flowers.','ได้ ฉันวาดดอกไม้ได้','It costs ten coins.','can draw|a little|not very|no|can t|cannot']},
 {name:'Mina',job:'นักวิจัยทางทะเล',age:26,man:false,art:'mina',item:51,itemName:'หอยมุก',flower:27,
  t1a:["Hello! I'm counting shells today. Do you want to join me?",'สวัสดี วันนี้ฉันนับเปลือกหอยอยู่ มาช่วยกันไหม',"Yes, I'd love to. Where do we start?",'อยากช่วย เริ่มตรงไหนดี','I wake up at six.','love to|start|sure|join|of course'],
  t1b:['We start here. How many white shells can you see?','เริ่มตรงนี้ เห็นเปลือกหอยสีขาวกี่อัน','I can see five white shells.','เห็นห้าอัน','I had eggs and toast.','five|5|see \\w+ white shells|see \\w+ shells'],
  t1z:['Correct! You have the eyes of a scientist.','ถูกต้อง คุณมีสายตาแบบนักวิทยาศาสตร์'],
  D1:['What can you hear right now?','ตอนนี้ได้ยินเสียงอะไร','I can hear the waves.','ได้ยินเสียงคลื่น','The shop closes at five.','wave|waves|music|bird|birds|wind|people|nothing|cars'],
  D2:['Have you ever seen a dolphin?','เคยเห็นโลมาไหม','Yes, I saw one last year.','เคย เห็นเมื่อปีที่แล้ว','It costs ten coins.','saw|no|never|not yet|have'],
  D3:['What do you do to relax?','คุณทำอะไรเพื่อผ่อนคลาย','I listen to music.','ฉันฟังเพลง','She is my sister.','listen|music|read|walk|sleep|watch|swim|cook|garden']},
 {name:'Hana',job:'คนเลี้ยงผึ้ง',age:27,man:false,art:'hana',item:20,itemName:'ถ้วยชา',flower:26,
  t1a:['Good timing! I just made fresh honey. Would you like to try some?','มาพอดีเลย ฉันเพิ่งทำน้ำผึ้งสด ลองชิมไหม','Yes, please. It smells sweet.','ชิม กลิ่นหอมหวานจัง','The shop closes at five.','please|sweet|love to|sure|try'],
  t1b:['Be gentle near the bees. Are you afraid of them?','อยู่ใกล้ผึ้งต้องเบามือนะ กลัวพวกมันไหม','A little, but I trust you.','นิดหน่อย แต่ฉันไว้ใจคุณ','My favorite color is green.','a little|trust|no|not|yes'],
  t1z:['They can feel that you are kind.','พวกมันรู้ว่าคุณใจดี'],
  D1:['Do you like tea or coffee?','ชอบชาหรือกาแฟ','I like tea with honey.','ฉันชอบชาใส่น้ำผึ้ง','It costs ten coins.','tea with (?!shoes)\\w+|like tea$|coffee|both|neither|tea please'],
  D2:['What can you cook?','ทำอาหารอะไรได้บ้าง','I can cook fried rice.','ฉันทำข้าวผัดได้','She is my sister.','rice|egg|eggs|soup|noodles|curry|nothing|chicken|salad'],
  D3:['What makes you happy?','อะไรทำให้คุณมีความสุข','My family makes me happy.','ครอบครัวทำให้ฉันมีความสุข','The shop closes at five.','family|friend|friends|music|food|child|children|cat|dog|makes me happy']},
 {name:'Ruby',job:'นักทำแผนที่',age:29,man:false,art:'ruby',item:8,itemName:'แผนที่',flower:28,
  t1a:['Excuse me! Do you know the way to the bridge?','ขอโทษนะ รู้ทางไปสะพานไหม','Go straight and turn left.','เดินตรงไปแล้วเลี้ยวซ้าย','It costs ten coins.','straight|turn|left|right|sorry|next to'],
  t1b:['Thanks! I make maps, but I still get lost. Funny, right?','ขอบคุณ ฉันทำแผนที่แต่ยังหลงทางอยู่เลย ตลกใช่ไหม','It happens to everyone.','ใครก็เป็นกันทั้งนั้น','She is my sister.','everyone|funny|me too|happens to|don t worry|yes'],
  t1z:['I like you already. Come and explore with me!','ฉันถูกใจคุณแล้ว มาสำรวจด้วยกันสิ'],
  D1:['How did you come here today?','วันนี้มาที่นี่อย่างไร','I came here on foot.','ฉันเดินมา','She is my sister.','on foot|walk|walked|by \\w+|bus|car|bike'],
  D2:['Is your home far from here?','บ้านคุณอยู่ไกลจากที่นี่ไหม','No, it is very close.','ไม่ไกล ใกล้มาก','The shop closes at five.','close|near|far|minutes|not'],
  D3:['What are you good at?','คุณเก่งเรื่องอะไร','I am good at cooking.','ฉันเก่งทำอาหาร','It costs ten coins.','good at \\w+ing|good at english|good at math|not sure|nothing']},
 {name:'Iris',job:'นักดาราศาสตร์',age:31,man:false,art:'iris',item:31,itemName:'สมุด',flower:27,
  t1a:['Shh. The stars are very clear tonight. Can you see the moon?','ชู่ คืนนี้ดาวชัดมาก เห็นดวงจันทร์ไหม','Yes, it is big and bright.','เห็น ทั้งใหญ่ทั้งสว่าง','I wake up at six.','bright|big|see it|full|beautiful|round'],
  t1b:['Try my telescope. Turn it slowly to the right.','ลองกล้องดูดาวของฉันสิ ค่อย ๆ หมุนไปทางขวา','Like this? Now I can see it.','แบบนี้ไหม เห็นแล้ว','I had eggs and toast.','see|like this$|now|okay|ok'],
  t1z:["Beautiful, isn't it? That light is very old.",'สวยใช่ไหม แสงนั้นเก่าแก่มาก'],
  D1:['Did you sleep well last night?','เมื่อคืนหลับสบายไหม','Yes, I slept very well.','หลับสบายมาก','The shop closes at five.','slept (very |so )?(well|badly|late)|well|not really|no'],
  D2:['What do you want to learn?','คุณอยากเรียนรู้อะไร','I want to learn English.','ฉันอยากเรียนภาษาอังกฤษ','It costs ten coins.','learn (?!at)\\w+|english|music|cooking|how to'],
  D3:['What will you do tomorrow?','พรุ่งนี้จะทำอะไร','I will visit my friend.','ฉันจะไปหาเพื่อน','She is my sister.','i will (?!yesterday)\\w+|going to|i ll|nothing|work']}
]
// Lines every friend shares.
const loveBye=[['It was nice talking to you.','คุยกับคุณแล้วดีจัง'],['See you again tomorrow!','พรุ่งนี้เจอกันอีกนะ'],['Your English is getting better every day.','ภาษาอังกฤษของคุณดีขึ้นทุกวันเลย'],['Thank you. That made my day.','ขอบคุณ ทำให้วันนี้เป็นวันที่ดีเลย']]
const loveSorry=[['Sorry, could you say that another way?','ขอโทษนะ พูดอีกแบบได้ไหม'],["I didn't catch that. Please try again.",'ฉันฟังไม่ทัน ลองอีกครั้งนะ']]
// The six wrong choices used all through the story, with their Thai.
const loveOdd={'It costs ten coins.':'ราคาสิบเหรียญ','She is my sister.':'เธอเป็นพี่สาวของฉัน','The shop closes at five.':'ร้านปิดห้าโมง','My favorite color is green.':'ฉันชอบสีเขียว','I wake up at six.':'ฉันตื่นหกโมง','I had eggs and toast.':'ฉันกินไข่กับขนมปังปิ้ง'}
