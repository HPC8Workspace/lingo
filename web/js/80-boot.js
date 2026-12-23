function nativeBack(){if(!s.ready)return true;if(sceneNow){if(sceneNow.skippable)sceneNow.finish();return true}if(panel.open){closePanel();return true}if(region){map();return true}if(indoors){leaveHome();return true}return false}
clockCheck()
map()
if(!s.ready)startScreen()
// Optional direct preview, leaving the saved town location intact.
const roomLink=['cafe','market','florist','school'].indexOf(new URLSearchParams(location.search).get('room'))
if(roomLink>=0)journey(roomLink+4)
else if(new URLSearchParams(location.search).get('play')==='festival')festival()
else if(new URLSearchParams(location.search).get('play')==='daily')townPhone()
else if(new URLSearchParams(location.search).get('play')==='salon')closet()
else if(new URLSearchParams(location.search).get('play')==='pals')companions()
else if(new URLSearchParams(location.search).get('play')==='jobs')jobsBoard()
else if(new URLSearchParams(location.search).get('play')==='decor'){enterHouse(s.house,0);decorCatalog()}
else if(new URLSearchParams(location.search).get('play')==='seasons')seasonCalendar()

let micSeen=false
function safetyInfo(){
 show(15,'ข้อมูลส่วนตัวในเกม','<h3>Lingo Town Adventure · '+versionText()+'</h3><p>ใช้ชื่อเล่นสมมติได้ เกมบันทึกชื่อเล่น คะแนน การตั้งค่า และของสะสมไว้ในอุปกรณ์นี้ ข้อความตอบจะตรวจจากบทที่กำหนดในเครื่อง ไม่มีแชทกับบุคคลอื่น</p><p>'+voicePrivacy()+' เกมไม่เก็บไฟล์เสียง หากไม่ต้องการใช้ไมค์ ให้พิมพ์หรือเลือกแบบฝึกทดแทนได้</p><p>ไม่มีบัญชีผู้เล่น ระบบโฆษณา หรือการซื้อด้วยเงินจริง เลือก ตั้งค่า → เริ่มเกมใหม่ เพื่อล้างข้อมูลในเกมรุ่นนี้ เซฟของรุ่นอื่นจะแยกกัน</p><button class="soft" onclick="settings()">กลับไปตั้งค่า</button>')
}


