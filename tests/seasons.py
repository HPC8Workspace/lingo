from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json,sys
root=Path(__file__).parent
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8000/trails/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 page=b.new_page(viewport={'width':390,'height':805},has_touch=True,reduced_motion='reduce',accept_downloads=True)
 errors=[]
 page.on('pageerror',lambda err:errors.append(str(err)) or print(err))
 page.add_init_script("""if(!localStorage.getItem('lingo-town-homes-v1'))localStorage.setItem('lingo-town-homes-v1',JSON.stringify({name:'Mali',coins:101,stars:5,auto:false,house:1,wear:100,own:[0,100],pets:[0],pal:0,care:[7,0,0,0],decor:{owned:[0,2],rooms:[[{item:2,slot:1,flip:false}],[],[]]},jobs:{shifts:[1,0,0],lastDay:[1,0,0],savings:32,earned:35,history:[{day:1,shop:0,wage:28,tip:7}]}}))""")
 page.goto(url+'?play=seasons')
 p=page.evaluate
 d=page.locator('dialog')
 def btn(name):return d.get_by_role('button',name=name,exact=True)
 def tap(name):btn(name).tap()
 def head(name):expect(page.locator('#heading')).to_have_text(name)
 def shot(name):page.screenshot(path=root/(name+'.jpg'))
 head('ปฏิทินฤดูกาล');shot('calendar')
 assert p('seasonIndex()===0 && seasonContent.every(e=>!!voice[e.line]) && s.jobs.savings===32')
 tap('ชมฤดูหนาว');head('คืนโคมไฟหิมะ')
 tap('เริ่มกิจกรรม')
 tap('ขวา')
 expect(page.locator('#warning')).to_contain_text('ฟังลำดับ')
 for item in ['กลาง','ซ้าย','ขวา']:tap(item)
 head('จบกิจกรรมแล้ว')
 assert p('s.coins===101 && !homeDecor().owned.includes(9) && fairBook().stamps.length===0')
 tap('กลับปฏิทิน')
 def official(expected):
  tap('เดินไปงาน')
  head(expected)
  tap('เริ่มกิจกรรม')
 def basket(items):
  for item in items:tap(item)
  tap('ส่งตะกร้า')
  head('จบกิจกรรมแล้ว')
 official('งานดอกไม้บาน')
 expect(page.locator('#translation')).to_be_hidden()
 tap('ดูคำแปล');expect(page.locator('#translation')).to_be_visible()
 tap('ฟังอีกครั้ง');page.wait_for_function('audio.currentTime>0 && !audio.error')
 for item in ['กุหลาบ','เดซี่','เดซี่']:tap(item)
 tap('ส่งตะกร้า');expect(page.locator('#warning')).to_contain_text('ยังไม่ตรง')
 for _ in range(3):tap('เอาชิ้นล่าสุดออก')
 shot('spring')
 basket(['ทิวลิป','เดซี่','เดซี่'])
 assert p('[s.coins,s.stars,seasonIndex()]')==[131,6,0]
 assert p('fairBook().stamps.includes(0)&&homeDecor().owned.includes(6)')
 tap('กลับปฏิทิน');official('งานดอกไม้บาน')
 basket(['เดซี่','เดซี่','ทิวลิป'])
 assert p('s.coins===131 && s.stars===6')
 def advance(index):
  p('()=>{for(let i=0;i<9;i++)dailyAdvance();seasonCalendar()}')
  assert p('seasonIndex()')==index
  expect(page.locator('.seasonAtmosphere')).to_have_attribute('data-season',str(index))
 advance(1)
 official('ตลาดน้ำริมธาร')
 basket(['น้ำมะนาว','น้ำมะนาว','น้ำส้ม'])
 advance(2)
 official('งานเก็บเกี่ยว')
 deck=p('fairRun.deck')
 ix=[next(i for i,v in enumerate(deck) if v==n) for n in range(2)]
 for i in ix:tap(f'เปิดตะกร้า {i+1}')
 page.wait_for_function('!fairRun.waiting')
 for n in range(3):
  for i in range(6):
   if deck[i]==n:tap(f'เปิดตะกร้า {i+1}')
 head('จบกิจกรรมแล้ว')
 advance(3)
 official('คืนโคมไฟหิมะ')
 shot('winter')
 for item in ['กลาง','ซ้าย','ขวา']:tap(item)
 head('จบกิจกรรมแล้ว')
 # 101 start + 4 x 30 = 221, plus the level-up bonuses: four stamps are 160 XP, so Lv2 (+20) and Lv3 (+30)
 assert p('fairBook().stamps.join(",")==="0,1,2,3" && s.coins===271 && s.stars===9')
 assert p('s.growth.xp===160 && playerLevel()===3')
 tap('ดูสมุดตราเทศกาล')
 shot('passport')
 tap('ไปจัดของที่บ้าน')
 page.locator('dialog .decorProduct').filter(has_text='โคมหิมะ').get_by_role('button',name='จัดวาง').tap()
 tap('จุดวาง 4');tap('บันทึกตำแหน่ง')
 assert p('itemPlace(9).room===1')
 p('leaveHome();dailyBackup()')
 with page.expect_download() as dl:tap('ดาวน์โหลดไฟล์เซฟ')
 data=dl.value.path().read_bytes()
 assert json.loads(data)['progress']['seasons']['stamps']==[0,1,2,3]
 page.locator('dialog input[type=file]').set_input_files({'name':'save.json','mimeType':'application/json','buffer':data})
 tap('ยืนยันกู้คืน')
 page.reload()
 assert p('fairBook().stamps.length===4 && itemPlace(9).room===1 && s.jobs.savings===32')
 advance(0)
 assert p('dailyState().day===13 && homeDecor().owned.length===6')
 assert not errors,errors
 print('OK four seasons and activities, rehearsal, voice, optional translations, no duplicate reward, furniture, season rotation and save restore')
