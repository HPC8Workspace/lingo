# ส่งต่อ Magic Lingo Town • V0.19.0

เกม 2D ภาษาไทยฝึกอังกฤษ ใช้ HTML5, CSS และ JavaScript แบบสคริปต์ปกติใน DOM ไม่มีเอนจินภายนอกหรือ npm ใช้ WebView ของเครื่อง Android และ Java 17 เชื่อมเสียง ตรวจบน Chromium ด้วย Playwright Python 1.62.0 ควรใช้ WebView รุ่นปัจจุบัน

## ซอร์สที่ต้องแก้

- web/frame.html เป็นโครงหน้าจอ แผนที่และกล่องโต้ตอบ ส่วน web/theme.css ดูแลขนาดจอ การซ้อนภาพและแอนิเมชัน
- โค้ดเกมอยู่ใน web/js/ เป็นสคริปต์ธรรมดาหลายไฟล์ ชื่อขึ้นต้นด้วยเลขสองหลัก pack.py ต่อไฟล์ตามลำดับชื่อเป็นสคริปต์เดียวฝังลงหน้าเว็บ ทุกไฟล์ใช้ตัวแปรและฟังก์ชันร่วมกัน ไม่มี module ลำดับไฟล์มีผล: ตารางข้อมูล const ต้องมาก่อนโค้ดที่ใช้ และ 80-boot.js ต้องอยู่ท้ายสุดเพราะเรียก map() ทันที ตั้งเลขห่างกันทีละ 5 เพื่อแทรกไฟล์ใหม่ได้ ห้ามมีสองไฟล์เลขเดียวกัน (tests/split_check.py ตรวจ) ไม่มี web/game.js อีกต่อไป

### แผนที่ไฟล์ใน web/js/

| ไฟล์ | เนื้อหา | ฟังก์ชันที่ใช้ค้นหา |
|---|---|---|
| 00-data.js | ตาราง art, places, บทสนทนา, ข้อสอบ, คำสั่งซื้อ, ระดับยาก | const art, talk, exam |
| 05-core.js | ตัวช่วย $ pic ico, สถานะ s และ fresh, save(), toast, แผงเมนู, ตั้งค่า โปรไฟล์ | save, show, stage, bubble |
| 10-lessons.js | บทเรียน แบบทดสอบ ไมค์ ให้รางวัลบทเรียน ตะกร้า ช่อดอกไม้ เรียงคำ | chat, test, record, finish |
| 15-town-map.js | สัตว์เลี้ยง ถนน เดินในเมือง สมุดคำ ทบทวน | map, route, walkTo |
| 20-home.js | คำศัพท์ใหม่ trips ห้องในบ้าน ขยายบ้าน เดินในบ้าน | housePlans, expandHome, enterHouse |
| 25-field.js | พื้นที่นอกเมือง ร้านในเมือง คำศัพท์ลับ | districts, journey, fieldNotes |
| 30-town-fun.js | festival, รางวัลมินิเกม, เกมคำศัพท์ | prize, vocab |
| 36-sprites.js | ตารางภาพที่ tools/sprites.py สร้างให้ (figBox, figArt ของ m และ f) อย่าแก้มือ | figBox, figArt |
| 35-salon.js | ชุด ทรงผม เครื่องประดับ ราคา แฟชั่นโชว์ | closet, buyLook, prices |
| 40-social-games.js | มิตรภาพ ของหาย วิ่งแข่ง เก็บของ จัดดอกไม้ ระบายสี | social, race, coloring |
| 45-travel-pets-mail.js | สมุดเดินทาง ดูแลสัตว์ จดหมาย ความเป็นส่วนตัวของเสียง | passport, mailbox, voiceReply |
| 50-daily.js | วันและช่วงเวลา โทรศัพท์ ภารกิจรายวัน ร้านของขวัญ | dailyAdvance, townPhone |
| 55-save.js | สำรอง ส่งออก ตรวจ และกู้เซฟ สะพาน TownSave | dailyBackup, dailyValidateBackup, dailyRestore |
| 60-pals.js | สัตว์วิเศษ ไข่ สวนหิ่งห้อย | palContent, journey(grove) |
| 65-jobs.js | งานร้าน ค่าจ้าง เงินออมบ้าน | jobsBoard, payForHome |
| 70-decor.js | ของแต่งบ้าน ร้าน ตัวแก้ไขตำแหน่ง | decorItems, decorEditor |
| 75-seasons.js | เทศกาลสี่ฤดู | seasonCalendar, fairBook |
| 77-levels.js | เลเวลผู้เล่น: ตาราง XP ราคา ด่านปลดล็อก, grantXp, หน้าต่างเลเวลอัป, ด่านพื้นที่นอกเมือง | grantXp, priceTable, gates, levelInfo, areaGate |
| 78-start.js | หน้าเริ่มเกมของเซฟใหม่: ชื่อ เพศ ทรงผม สีผม หมวก | startScreen, startGo |
| 79-audio.js | เพลงพื้นหลังที่สร้างด้วย Web Audio, ลดเสียงตอนมีเสียงบทเรียน, หยุดเมื่อพับแอป, เสียงบทเรียนผ่าน Web Audio ในแอป | musicTick, appPause, clipPlay |
| 80-boot.js | nativeBack, เริ่มเกม, ลิงก์ ?play=, safetyInfo | map(), safetyInfo |

V0.19.0 เพิ่มหน้าเริ่มเกม ตัวละครชาย เพลง และเลขรุ่น (ดูหัวข้อ "V0.19.0" ท้ายไฟล์) V0.18.0 ลบฟังก์ชัน meet (15-town-map) และ stride (20-home) ตัวแรกที่เคยถูกตัวใน 40-social-games.js ทับออกแล้ว เหลือเฉพาะตัวที่เกมรันจริงมาตลอด tests/dedupe.py ตรวจว่าไม่มีชื่อระดับบนซ้ำ และฟังก์ชันสองตัวนี้ตรงกับรุ่น 0.17.1 ทุกตัวอักษร ไฟล์ใหม่ให้ตั้งเลขแทรกกลางเหมือน 77-levels.js

ปัญหาเดิมสองข้อของ 0.17.1 (ลูกศรเดินในบ้านไม่ทำงาน และประกายสีม่วงบนแผนที่เปิดหน้าหนุ่มต่างเมืองแทนภารกิจลับของสัตว์) แก้แล้วใน PR นี้: ปุ่มลูกศรเรียก homeStride(dir) ใน 20-home.js และภารกิจลับคือ meetPet(j) ใน 15-town-map.js (เรียกจาก seek และ arrival) ส่วน meet(d) กับ stride(r,t) ใน 40-social-games.js เป็นของหน้าหนุ่มต่างเมืองและมินิเกมวิ่งแข่งตามเดิม tests/regress.py ตรวจทั้งสองข้อและหาดฟรี
- web/assets/webp มีภาพ 341 ไฟล์, mp3 มีเสียง 335 ไฟล์, ttf มีฟอนต์ 4 ไฟล์ ชื่อไฟล์มาจากแฮช ค้นชื่อในซอร์สเพื่อหาจุดใช้ เพิ่มสื่อด้วยรูปแบบ @@assets/webp/name.webp@@ และอ้างในตาราง art หรือ voice ตามประเภท เก็บสิทธิ์ฟอนต์และข้อมูลโมเดลเสียงใน licenses/ ตรวจสิทธิ์สื่อก่อนขาย
- pack.py ใช้ Python 3.10+ ไลบรารีมาตรฐาน ฝังไฟล์ลง build/trails/index.html ใช้ร่วมกันทั้งเว็บและ APK ห้ามแก้ผล build โดยตรง ชุดนี้มีสื่อที่เกมใช้จริง ไม่รวมไฟล์ร่าง งาน 3D หรือโมเดลสังเคราะห์เสียง
- android/settings.gradle และ android/build.gradle กำหนดโมดูลและ Android Gradle Plugin 8.11.1 ส่วน android/app/build.gradle เรียก pack.py ก่อน build กำหนด compile/target SDK 36, min SDK 26, versionCode 12 และ applicationId th.lingotown.adventure
- android/app/src/main/ มี AndroidManifest.xml กำหนดสิทธิ์ไมค์, res/mipmap-xxxhdpi/lingo.png เป็นไอคอน และ java/th/lingotown/adventure/TownActivity.java โหลด HTML ใน WebView จัดการปุ่มย้อนกลับ TownVoice (ไมค์) และ TownSave (บันทึกและเปิดไฟล์เซฟผ่านตัวเลือกไฟล์ของระบบ เพราะ WebView ไม่รองรับการดาวน์โหลดและ input file) ฝั่งเกมดู dailyExport(), dailyOpenSave(), nativeSaveDone(), nativeSaveText() และ voiceReply()
- apk.sh เป็นทางสำรองสำหรับ Linux ใช้ SDK โดยตรง ตั้ง APP_ID และ APP_LABEL เพื่อเปลี่ยนชื่อแพ็กเกจและชื่อแอปได้ เมื่อเปลี่ยนเลขรุ่น แพ็กเกจหรือ SDK ให้แก้ทั้งสคริปต์ Gradle และ .github/workflows/android.yml
- .github/workflows/android.yml สร้าง APK ทดสอบบน GitHub ทุกครั้งที่ push: รันเทสต์เว็บ ติดตั้ง SDK 36 รัน apk.sh เป็นแพ็กเกจ th.lingotown.adventure.trial ชื่อ "Lingo Town ทดสอบ" แล้วอัปโหลดไว้ใน Artifacts ถ้าตั้ง secret LINGO_KEYSTORE_B64 (base64 ของ keystore PKCS12) และ LINGO_KEYSTORE_PASSWORD จะลงนามด้วยกุญแจเดิมทุกครั้งเพื่อติดตั้งทับได้ (keystore ต้องมีกุญแจ alias trial และรหัสผ่านเดียวกับ keystore) ถ้าไม่ตั้งจะใช้กุญแจชั่วคราวต่อรอบ ถ้าตั้งไว้แค่ตัวเดียวหรือเปิด keystore ไม่ได้ workflow จะหยุดพร้อมข้อความผิดพลาด ขั้น Sign พิมพ์ SIGNED=stable หรือ SIGNED=throwaway กับลายนิ้วมือใบรับรอง (SHA-256) ลงใน log และหน้า Summary ของ run เพื่อเทียบว่าแต่ละรอบใช้กุญแจเดียวกัน ไม่พิมพ์รหัสผ่านหรือเนื้อ keystore
  - ติดตั้งครั้งแรกหลังตั้ง Secrets: แอปทดสอบเดิมเซ็นด้วยกุญแจชั่วคราว ติดตั้งทับกุญแจถาวรไม่ได้ ให้สำรองเซฟในเกมก่อน ถอนแอปทดสอบเก่าหนึ่งครั้ง แล้วติดตั้งรุ่นใหม่ หลังจากนั้นติดตั้งทับได้ทุกรอบ ตราบใดที่ Secrets ไม่เปลี่ยน

## ทดสอบเว็บ

จากราก repo รันทีละบรรทัด แล้วเปิด http://127.0.0.1:8000/trails/?play=seasons

    python3 pack.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory build

เปิดอีก terminal บน Linux ที่มี /usr/bin/chromium แล้วรันใน virtual environment

    python3 -m pip install playwright==1.62.0
    python3 tests/split_check.py
    python3 tests/smoke.py
    python3 tests/dedupe.py
    python3 tests/levels.py
    python3 tests/regress.py
    python3 tests/seasons.py
    python3 tests/app_bridge.py
    python3 tests/hud.py
    python3 tests/scale.py
    python3 tests/start.py
    python3 tests/music.py

tests/levels.py ตรวจเลเวล XP เพดานรายวัน ด่านล็อก ราคา เซฟเก่า และสำรอง/กู้คืน growth ส่วน tests/dedupe.py ตรวจชื่อระดับบนซ้ำ

tests/hud.py ตรวจปุ่มมุมขวาบนของฉากนอกบ้าน (หาด ไร่ ตลาด) ว่าอยู่ใน .fieldCorner คอลัมน์เดียว ไม่ทับกันและไม่ทับปุ่มอื่นที่จอ 360 px ถึง 915x412

tests/scale.py ตรวจว่าผู้เล่น (ชาย/หญิง ทุกทรงผม มี/ไม่มีหมวก) สูงต่างจาก NPC ไม่เกิน 10% ในตลาด ร้านดอกไม้ และหน้าต่างคุย, หนุ่ม ๆ ใหญ่กว่า NPC chibi 1.15 เท่า, เก็บภาพฉากไว้ที่ tests/shots (ไม่เข้า git)

tests/start.py ตรวจหน้าเริ่มเกม ตู้เสื้อผ้าชาย การ์ด "เร็วๆ นี้" คำสรรพนาม เซฟเก่า การตรวจเซฟสำรอง และเลขรุ่นกับ run number

tests/music.py ตรวจเพลง การตั้งค่า การลดเสียงตอนมีเสียงบทเรียน ไมค์ การพับแอป และกรณีมีเพลงจากแอปอื่นเล่นอยู่ (จำลอง TownAudio)

tests/app_bridge.py จำลอง TownSave และ TownVoice ของแอป เพื่อตรวจการบันทึก กู้เซฟ และการขอความยินยอมไมค์ฝั่งเกม

## สร้าง APK สำหรับทดสอบ

1. ติดตั้ง JDK 17, Python 3.10+, Android SDK Platform 36, Build Tools 36.0.0, Platform Tools และ Gradle 8.13 ใน PATH ไม่มี Gradle wrapper ตั้ง ANDROID_HOME ให้ชี้ SDK และ JAVA_HOME ให้ชี้ JDK
2. จากราก repo รันคำสั่งต่อไปนี้ ถ้าใช้ Windows ตั้ง PYTHON เป็น python ก่อนรัน Gradle

       python3 pack.py
       gradle -p android :app:assembleDebug

3. เปิด USB debugging บนเครื่องทดสอบ อนุญาตการเชื่อมต่อ แล้วรัน

       adb devices
       adb install -r android/app/build/outputs/apk/debug/app-debug.apk

แอป debug ต่อท้าย .trial และใช้กุญแจ debug ในเครื่อง หากลายเซ็นเดิมต่างกันให้สำรองเซฟก่อนเปลี่ยนการติดตั้ง

### วิธีที่ตรวจแล้วบน Linux โดยไม่มี Gradle

ใช้ JDK 21 คอมไพล์ Java 17 พร้อม SDK ข้างต้น ตั้ง ANDROID_HOME แล้วรัน

    bash apk.sh
    "$ANDROID_HOME/build-tools/36.0.0/aapt2" dump badging build/unsigned.apk

ได้ build/unsigned.apk ที่จัด alignment แล้ว ต้องลงนามก่อนติดตั้ง สำหรับทดสอบให้สร้างกุญแจเฉพาะเครื่องนอก repo เพียงครั้งเดียวและป้อนรหัสเมื่อโปรแกรมถาม

    keytool -genkeypair -keystore "$HOME/lingo-local.jks" -alias local -keyalg RSA -validity 3650
    "$ANDROID_HOME/build-tools/36.0.0/apksigner" sign --ks "$HOME/lingo-local.jks" --out build/local.apk build/unsigned.apk
    "$ANDROID_HOME/build-tools/36.0.0/apksigner" verify build/local.apk
    adb install -r build/local.apk

ใช้เครื่องทดสอบแยก วิธีนี้ใช้ชื่อแพ็กเกจจริง เก็บกุญแจเผยแพร่และรหัสทั้งหมดนอก Git ตรวจ versionCode กับ Play Console ก่อนปล่อยจริง

## ระบบเลเวลผู้เล่น (V0.18.0)

โค้ดและตารางทั้งหมดอยู่ใน web/js/77-levels.js แผนและเหตุผลอยู่ใน docs/v0.18-plan.md (ส่วนข้อตัดสินใจของเจ้าของโปรเจกต์ท้ายไฟล์มีผลเหนือส่วนอื่น) ข้อความ "Lv" ในจอใช้กับเลเวลผู้เล่นเท่านั้น ระดับบทเรียนเดิม (s.lv 0–2 และแถบ s.xp 0–100) เก็บเหมือนเดิมแต่แสดงเป็น "บทเรียนขั้น 1–3" และ "ความคืบหน้าขั้นนี้"

- เซฟเพิ่มฟิลด์เดียว s.growth = {xp, shown, got, today, open} เลเวลไม่ถูกเก็บ คำนวณจาก xp ด้วย levelSteps (Lv1–20) เซฟเก่าที่ไม่มี growth เปิดได้ เริ่มที่ Lv1 ไม่คิด XP ย้อนหลัง และของที่มีอยู่ไม่ถูกล็อก
- XP ให้ผ่าน grantXp(key, จำนวน, เพดาน) ที่เดียว ไม่ใส่เพดาน = ครั้งเดียวตลอดไปต่อ key (เก็บใน got) ใส่เพดาน = จำนวนครั้งต่อวันในเกมต่อ key (เก็บใน today ล้างเมื่อขึ้นวันใหม่) ตัวเลขรางวัลอยู่ใน xpRules จุดเรียกอยู่ข้างโค้ดที่ให้เหรียญ: finish() บทเรียน, prize() มินิเกม, ส่งงานเพื่อน (50-daily), จบกะ (65-jobs), คำศัพท์นอกเมือง/ในบ้าน, ตราเดินทาง, ดูแลสัตว์, ตราเทศกาล
- เลเวลอัปได้เหรียญ 10 × เลเวลใหม่ทันทีที่ได้ XP และ show() แสดงการ์ด "เลเวลอัป" ที่ด้านบนของหน้าต่างถัดไปหนึ่งครั้ง (s.growth.shown)
- ด่านเลเวลอยู่ในตาราง gates และ levelUnlocks ราคาทั้งหมดอยู่ใน priceTable เป็น {coins, lv} (ชุด เครื่องประดับ ทำผม ต่อเติมบ้าน เปิดพื้นที่) ราคาของแต่งบ้านยังอยู่กับของแต่ละชิ้นใน 70-decor.js เพราะไม่มีเงื่อนไขเลเวล
- ห้องแต่งตัว Lv3 (ชุดและเครื่องประดับ) ทำผม Lv5 ครั้งละ 60 เหรียญ ลองดูได้ฟรี ผมที่ใส่อยู่และผมในลุคโปรดไม่คิดเงินซ้ำ ต่อเติมชั้นสอง Lv10 เรือนกระจก Lv15 พื้นที่นอกเมืองเปิดครั้งเดียวด้วยเลเวลและ 200 เหรียญ (ไร่ Lv4, เขา Lv7, ถ้ำ Lv12) หาดไข่มุกเป็นพื้นที่แรก เข้าได้ฟรีตั้งแต่ Lv1 (areaFree) พื้นที่ที่เซฟเก่าเคยเก็บคำศัพท์หรือได้ตราไว้แล้วถือว่าเปิดแล้ว (areaVisited)
- dailyValidateBackup() ตรวจ growth ไฟล์สำรองที่ไม่มี growth กู้คืนได้เป็น Lv1

## สถานะและงานต่อ

- มีเดินสำรวจ 2D บ้านสามขนาด บทเรียนอ่าน ฟัง พูด พิมพ์ มินิเกม แต่งตัว ทำผม ภารกิจรายวัน มิตรภาพ สัตว์คู่ใจ งานร้านค้า เงินออม แต่งบ้าน และเทศกาลสี่ฤดู แก้เครื่องหมายตกใจค้างและขอบผมม่วงในรุ่นก่อนแล้ว
- เซฟ localStorage คีย์ lingo-town-homes-v1 แยกตาม origin และแอป รักษาคีย์เดิมและรองรับเซฟเก่าเมื่อเพิ่มฟิลด์ ไม่มีระบบซิงก์บัญชี
- ตรวจแล้วว่า HTML ที่ประกอบและไฟล์ใน APK ตรงกับเว็บ V0.17 ทุกไบต์ tests/seasons.py ผ่านทั้งสี่ฤดู เสียง คำแปล รางวัลครั้งเดียว เฟอร์นิเจอร์ และกู้เซฟ
- V0.17.1 แก้ตัวครอบ Android: ปุ่มบันทึกไฟล์เซฟและเลือกไฟล์กู้คืนใช้ตัวเลือกไฟล์ของระบบ (ACTION_CREATE_DOCUMENT / ACTION_OPEN_DOCUMENT) ไม่ต้องขอสิทธิ์ไฟล์ จำกัดไฟล์ไม่เกิน 250 KB เหมือนเว็บ ไมค์ใช้ตัวรู้จำแบบออฟไลน์ก่อน ถ้าเครื่องไม่มีหรือไม่รองรับภาษาอังกฤษ เกมจะขอความยินยอมแบบเดียวกับเว็บก่อนใช้ตัวรู้จำมาตรฐานของเครื่องซึ่งอาจประมวลผลออนไลน์ ความยินยอมมีผลจนปิดเกม
- V0.17.1 แก้จอขาวตอนเปิดแอป: เดิมส่ง HTML ขนาดราว 22 MB ผ่าน loadDataWithBaseURL ซึ่งใหญ่เกินไป (บน emulator แอปปิดตัวเอง บนมือถือจริงค้างเป็นจอขาว) ตอนนี้ TownActivity โหลด https://lingotown.invalid/index.html แล้วส่งไฟล์จาก assets ผ่าน shouldInterceptRequest คำขออื่นได้ 404 ทั้งหมด จึงยังไม่ออกเน็ตและ origin ของเซฟยังเหมือนเดิม ตรวจบน emulator Android 14 แล้วว่าเปิดถึงหน้าเมืองได้
- ยังไม่ได้ตรวจ Gradle หรือเครื่อง Android จริง Java ของรุ่นนี้ยังไม่ได้คอมไพล์กับ SDK จริงจนกว่า workflow บน GitHub จะผ่าน มีคำเตือน deprecated API (onBackPressed) ตรวจบนเครื่องจริง: บันทึกและกู้เซฟ ไมค์เมื่อปฏิเสธสิทธิ์และเมื่อไม่มีตัวรู้จำออฟไลน์ ปุ่มย้อนกลับ หน่วยความจำ และการอัปเดตทับเซฟเดิม
- V0.18.0 แยก game.js เป็น web/js/ (PR #2) และเพิ่มระบบเลเวลผู้เล่น (PR นี้) ยังไม่ได้ตรวจบนมือถือจริง ดูวิธีทดสอบใน PR
- แผนถัดไปอยู่ใน docs/ROADMAP.md ยังไม่ได้ส่งขึ้นสโตร์

## V0.19.0

- เซฟใหม่เริ่มที่หน้าเริ่มเกม (`s.ready=false`) เซฟเก่าเปิดได้ทันทีเป็น Mali ผู้หญิงเหมือนเดิม ชื่อเปลี่ยนได้ในตั้งค่า บทเรียนไม่เปลี่ยนชื่อผู้เล่นอัตโนมัติแล้ว
- เซฟมีฟิลด์ใหม่ `sex` (`f`/`m`), `hat` (หมวกแม่มดของตัวละครชาย), `music` (`{on,vol}` ค่าเริ่มต้นเปิดที่ 35% รวมเซฟเก่า) `55-save.js` ตรวจทั้งหมดนี้ และจำกัดทรงผมกับรหัสชุดตามเพศ ตัวละครชายมีทรงผม 4 แบบ ชุด 200–208
- ชุดชายจับคู่กับชุดหญิงตามช่องราคา (ช่อง 0 ซ่อนสำหรับชาย) ช่องที่ยังไม่มีภาพใส่ `-1` ใน `outfitsM` จะแสดงการ์ด "เร็วๆ นี้" ไม่เอาภาพผู้หญิงมาแทน คำอังกฤษที่เรียกผู้เล่นใช้ `{he} {He} {him} {his}` ผ่าน `lines()`/`speak()`
- ภาพ: ตัวละครทั้งสองเพศประกอบตอนเล่นจากหัว (ทรงผม × หมวก × สีย้อม 6 สี) วางทับตัว (ชุด × หมวก) ตัดที่คาง (`figCompose` ใน `35-salon.js`) ผู้หญิงมีชั้น `l-` เพิ่ม คือผมที่ยาวเลยคางวาดทับตัว ภาพมาจากซิป `lingo-art-pack` (`girl/` และ `boy/`) รันด้วย `python3 tools/sprites.py pack <โฟลเดอร์ซิป>` ซึ่งตัดขอบใส ปรับความสูง ย้อมสีผม ทำภาพ 2 ขนาด (ฉาก และกระจก 512px) แล้วเขียน `web/js/36-sprites.js` พร้อมลบภาพที่ไม่ใช้แล้ว ชุดหญิงรหัส 1–3 เดิมกลายเป็น 106–108 (ย้ายเซฟให้อัตโนมัติ) แม่มดใบไม้ (id 0) ยังเป็นภาพเก่าชิ้นเดียว ดู `docs/v0.19-art-todo.md`
- เพลง: Web Audio ล้วน ไม่มีไฟล์เพลง ตั้งค่าในตั้งค่า (เปิดปิดและระดับเสียง ฟังทันทีก่อนบันทึก) หยุดเมื่อหน้าถูกพับ เสียงเบาลงตอนเล่นเสียงบทเรียน และปิดตอนไมค์ทำงาน
- แอป Android: สะพาน `TownAudio.otherMusicActive()` (ใช้ `AudioManager.isMusicActive`) ถ้ามีเพลงแอปอื่นเล่นอยู่ตอนเปิดเกมหรือกลับเข้าแอป เกมจะไม่เปิดเพลงของตัวเองในรอบนั้น (ค่าที่บันทึกไม่เปลี่ยน ในตั้งค่ามีปุ่มเปิดเพลง) เกมไม่ถือ audio focus ถาวร เสียงบทเรียนในแอปเล่นผ่าน Web Audio (ไม่ขอ focus) เสียงช้า/เร็วใช้การยืดเสียงแบบรักษาระดับเสียง ส่วนเว็บยังใช้ `<audio>` ไมค์ขอ focus ชั่วคราวแบบ MAY_DUCK และคืนทุกครั้งที่ฟังจบ ผิดพลาด พับแอป หรือปิดแอป Java ยังไม่ได้คอมไพล์กับ SDK และยังไม่ได้ทดสอบบนเครื่องจริง
- เลขรุ่น 0.19.0 / versionCode 13 ตั้งค่าใน `apk.sh`, `android/app/build.gradle`, workflow และ `appVersion` ใน `05-core.js` workflow ส่ง `LINGO_RUN` (`github.run_number`) ให้ `pack.py` ฉีดเข้า `buildRun` ตั้งค่าจึงแสดง "0.19.0 (run N)" บิลด์ในเครื่องแสดงแค่ "0.19.0"
- ปุ่มมุมขวาบนของฉากนอกบ้านอยู่ใน `.fieldCorner` (flex คอลัมน์ gap 0.5em) ไม่วางแบบ absolute แยกกันแล้ว
