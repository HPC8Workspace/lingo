// V0.23: the sentences about the stork and the children, the same as in docs/v0.23-lines.md. Data only, no logic.
// A row is like those of 41-love-lines.js: [sentence, Thai, right reply, Thai, wrong reply, key].
// The husband or wife says the first sentence, the player answers. first = the first child, second = one more child.
const storkRows=[
 {talk:[['Do you want to have a child someday?','วันหนึ่งคุณอยากมีลูกไหม','Yes, I would love that.','อยากมี ฉันยินดีเลย','It costs ten coins.','yes|love|would like|want|of course|i do'],
  ['Are you ready to be a parent?','คุณพร้อมเป็นพ่อแม่หรือยัง','I am ready. We can do it together.','พร้อมแล้ว เราทำด้วยกันได้','She is my sister.','ready|together|yes|i am']],
  letter:['','','Please bring us a little one to love.','ช่วยพาเด็กน้อยมาให้เรารักด้วยนะ','The shop closes at five.','bring us|little one|a child|a baby']},
 {talk:[['Would you like to have another child?','คุณอยากมีลูกอีกคนไหม','Yes, one more would be lovely.','อยากมี อีกคนคงดีมากเลย','I wake up at six.','yes|one more|another|lovely|love|of course'],
  ['Will our little one like having company?','ลูกเราจะชอบมีเพื่อนเล่นไหม','Yes, they can play together.','ชอบสิ จะได้เล่นด้วยกัน','I had eggs and toast.','yes|play|together|friend|fun']],
  letter:['','','Please bring us another little one.','ช่วยพาเด็กน้อยมาให้เราอีกคนนะ','My favorite color is green.','bring us|little one|one more|another']}
]
const storkSay={write:["Let's write a letter to the stork.",'มาเขียนจดหมายถึงนกกระสากัน'],sent:['I can hardly wait!','แทบรอไม่ไหวแล้ว'],
 wait:["That's okay. We are happy as we are.",'ไม่เป็นไรเลย ตอนนี้เราก็มีความสุขดีอยู่แล้ว'],here:['Look! The stork is here!','ดูสิ นกกระสามาแล้ว']}
const storkHello=['Come and say hello.','มาทักทายกันสิ','Welcome home, little one.','ยินดีต้อนรับกลับบ้านนะเด็กน้อย','It costs ten coins.','welcome|hello|hi|little one']
const kidNames={f:['Emma','Bella','Rosie','Poppy'],m:['Max','Toby','Oliver','Sam']}         // not the names of the people of the town
// Care of the baby: two versions of each, two rows and a closing line.
const babyCare={
 milk:[{rows:[['The baby is hungry. What should we do?','ลูกหิวแล้ว ทำยังไงดี',"Let's warm up some milk.",'มาอุ่นนมกันเถอะ','The shop closes at five.','milk|warm|bottle|feed'],
   ['Is the milk too hot?','นมร้อนไปไหม','No, it is just right.','ไม่ร้อน กำลังดีเลย','She is my sister.','just right|warm|no|not|ok|okay|good|fine']],end:['Look, the bottle is empty!','ดูสิ กินหมดขวดเลย']},
  {rows:[['I think the baby is hungry again.','ฉันว่าลูกหิวอีกแล้ว','I will hold the baby. You get the bottle.','ฉันอุ้มลูกเอง คุณไปหยิบขวดนมนะ','My favorite color is green.','hold|bottle|milk|feed|get'],
   ['Here you are. Be careful.','นี่จ้ะ ระวังนะ','Slowly, little one. There is plenty.','ค่อย ๆ นะเด็กน้อย มีอีกเยอะเลย','It costs ten coins.','slowly|slow|plenty|careful|thank']],end:['Good job! Time for a little burp.','เก่งมาก ถึงเวลาเรอแล้ว']}],
 sleep:[{rows:[["It's getting late. Is the baby sleepy?",'เริ่มดึกแล้ว ลูกง่วงหรือยัง',"Yes, let's sing a song.",'ง่วงแล้ว มาร้องเพลงกัน','It costs ten coins.','yes|sing|song|sleepy|tired|bed'],
   ["The baby's eyes are closing.",'ลูกเริ่มหลับตาแล้ว','Good night. Sleep tight.','ราตรีสวัสดิ์ หลับให้สบายนะ','I had eggs and toast.','good night|sleep|sweet dreams|night']],end:['Quiet now. The baby is asleep.','เบา ๆ นะ ลูกหลับแล้ว']},
  {rows:[['The moon is up. What does the baby need?','พระจันทร์ขึ้นแล้ว ลูกต้องการอะไรนะ','A soft blanket and a quiet room.','ผ้าห่มนุ่ม ๆ กับห้องเงียบ ๆ','I wake up at six.','blanket|quiet|sleep|bed|song'],
   ['Should I turn off the light?','ปิดไฟเลยไหม','Yes, but leave the small lamp on.','ปิดเลย แต่เปิดโคมไฟดวงเล็กไว้นะ','The shop closes at five.','yes|lamp|leave|light|please']],end:['Sweet dreams, little one.','ฝันดีนะเด็กน้อย']}],
 peek:[{rows:[['The baby wants to play. Where are you?','ลูกอยากเล่น คุณอยู่ไหน',"Peekaboo! I'm right here.",'จ๊ะเอ๋ อยู่นี่ไง','I wake up at six.','peekaboo|here|peek|boo'],
   ['What a big smile! Do it again!','ยิ้มกว้างเลย เล่นอีกสิ','Where is my nose? Here it is!','จมูกอยู่ไหนนะ อยู่นี่เอง','The shop closes at five.','nose|here|where|again|peekaboo|eyes|ears']],end:['The baby is laughing so much!','ลูกหัวเราะใหญ่เลย']},
  {rows:[['Look, the baby is reaching for the toy duck.','ดูสิ ลูกเอื้อมหาเป็ดของเล่น','Here comes the duck! Quack, quack!','เป็ดมาแล้ว ก้าบ ก้าบ','She is my sister.','duck|quack|here'],
   ['The baby wants you to hide again.','ลูกอยากให้คุณซ่อนอีก','One, two, three, peekaboo!','หนึ่ง สอง สาม จ๊ะเอ๋','I had eggs and toast.','peekaboo|three|one two|peek|boo']],end:['What a happy baby! I love that laugh.','ลูกอารมณ์ดีจัง ฉันชอบเสียงหัวเราะนี้']}]
}
// The toddler. The child says the first sentence of a row, the player answers. Greetings by dailyState().period.
const childHello=[
 [['Good morning! What are we doing today?','อรุณสวัสดิ์ วันนี้เราจะทำอะไรกัน'],['Look, I can put on my shoes!','ดูสิ หนูใส่รองเท้าเองได้แล้ว']],
 [['Can we play together?','มาเล่นด้วยกันได้ไหม'],['I drew a picture for you.','หนูวาดรูปมาให้ด้วยนะ']],
 [["I'm not sleepy yet.",'หนูยังไม่ง่วงเลย'],['Can you read me a story?','อ่านนิทานให้หนูฟังได้ไหม']]
]
const childGrow={mate:['Look who can walk now!','ดูสิ ใครเดินได้แล้ว'],kid:["Look at me! I'm big now!",'ดูหนูสิ หนูโตแล้วนะ']}
// Teaching a word of the player's own word book. The answer to the first is made by teachLine() in 48-kids.js.
const teachAsk=["What's this?",'นี่คืออะไรเหรอ']
const teachAgain=['','','Good job! Say it one more time.','เก่งมาก พูดอีกครั้งนะ','I wake up at six.','good|great|job|well done|again|yes|perfect|right|one more']
// open = the first sentence of the story, read by the player. end = what the child says last.
const toddlerCare={
 story:[{open:['Once upon a time, a little duck got lost.','กาลครั้งหนึ่ง มีเป็ดน้อยหลงทาง'],
   rows:[['Oh no! What did the duck do?','แย่แล้ว เป็ดทำยังไงต่อ','She asked a kind rabbit for help.','เธอขอให้กระต่ายใจดีช่วย','It costs ten coins.','asked|ask|rabbit|help'],
    ['Did she find her home?','เป็ดหาบ้านเจอไหม','Yes, and her family was waiting.','เจอสิ ครอบครัวรออยู่แล้ว','The shop closes at five.','yes|family|waiting|home|found']],end:['One more story, please!','ขออีกเรื่องนะ']},
  {open:['There was a small star who was afraid of the dark.','มีดาวดวงเล็กที่กลัวความมืด'],
   rows:[['Why was the star afraid?','ทำไมดาวถึงกลัว','Because it was all alone in the sky.','เพราะมันอยู่ตัวคนเดียวบนฟ้า','I had eggs and toast.','because|alone|lonely|dark'],
    ['What happened next?','แล้วเกิดอะไรขึ้นต่อ','The moon smiled and held its hand.','พระจันทร์ยิ้มแล้วจับมือมันไว้','She is my sister.','moon|smiled|hand|friend']],end:['That was a good story. Good night!','นิทานสนุกจัง ราตรีสวัสดิ์']},
  {open:['A hungry bear found a big pot of honey.','หมีหิวตัวหนึ่งเจอน้ำผึ้งหม้อใหญ่'],
   rows:[['Did the bear eat it all?','หมีกินหมดเลยไหม','No, he shared it with his friends.','ไม่ เขาแบ่งให้เพื่อน ๆ','My favorite color is green.','shared|share|friends|no'],
    ['Were his friends happy?','เพื่อน ๆ ดีใจไหม','Very happy. They had a party together.','ดีใจมาก พวกเขาจัดปาร์ตี้ด้วยกัน','The shop closes at five.','happy|party|together|yes']],end:['One more story, please!','ขออีกเรื่องนะ']},
  {open:['A slow turtle wanted to see the ocean.','เต่าตัวช้าอยากเห็นทะเล'],
   rows:[['Was the ocean far away?','ทะเลอยู่ไกลไหม','Yes, but he walked a little every day.','ไกล แต่เขาเดินวันละนิดทุกวัน','It costs ten coins.','yes|walked|every day|little|far'],
    ['Did he get there?','เขาไปถึงไหม','He did! The water was warm and blue.','ถึงสิ น้ำอุ่นและเป็นสีฟ้า','I had eggs and toast.','he did|yes|water|blue|warm']],end:['That was a good story. Good night!','นิทานสนุกจัง ราตรีสวัสดิ์']}],
 tidy:[{rows:[['Where does the toy duck go?','เป็ดของเล่นเก็บตรงไหน','Put it in the toy box, please.','เก็บในกล่องของเล่นนะ','I wake up at six.','toy box|box'],
   ['And this book?','แล้วหนังสือเล่มนี้ล่ะ','That goes on the shelf.','เล่มนั้นวางบนชั้นนะ','She is my sister.','shelf']],end:['All clean! Look at my room!','สะอาดหมดแล้ว ดูห้องหนูสิ']},
  {rows:[['Can I help you clean up?','หนูช่วยเก็บของได้ไหม','Yes, please pick up your blocks.','ได้สิ ช่วยเก็บบล็อกของลูกหน่อยนะ','The shop closes at five.','yes|pick up|blocks|please|of course'],
   ['Where should I put my shoes?','รองเท้าหนูวางตรงไหนดี','Leave them next to the door.','วางไว้ข้างประตูนะ','It costs ten coins.','next to|door']],end:["I'm a good helper, right?",'หนูช่วยเก่งใช่ไหม']},
  {rows:[['My blanket is on the floor!','ผ้าห่มหนูอยู่บนพื้น','Fold it and put it on the bed.','พับแล้ววางบนเตียงนะ','My favorite color is green.','fold|bed|pick it up'],
   ['My toys are everywhere!','ของเล่นหนูเต็มไปหมดเลย',"Let's put them back in the basket.",'มาเก็บใส่ตะกร้ากัน','I had eggs and toast.','basket|put them|pick them|together']],end:['That was fast! We are a good team.','เร็วจัง เราเป็นทีมที่ดีเลย']}]
}
