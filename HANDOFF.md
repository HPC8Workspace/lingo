# ส่งต่อ Magic Lingo Town • V0.17.1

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
| 35-salon.js | ชุด ทรงผม เครื่องประดับ ราคา แฟชั่นโชว์ | closet, buyLook, prices |
| 40-social-games.js | มิตรภาพ ของหาย วิ่งแข่ง เก็บของ จัดดอกไม้ ระบายสี | social, race, coloring |
| 45-travel-pets-mail.js | สมุดเดินทาง ดูแลสัตว์ จดหมาย ความเป็นส่วนตัวของเสียง | passport, mailbox, voiceReply |
| 50-daily.js | วันและช่วงเวลา โทรศัพท์ ภารกิจรายวัน ร้านของขวัญ | dailyAdvance, townPhone |
| 55-save.js | สำรอง ส่งออก ตรวจ และกู้เซฟ สะพาน TownSave | dailyBackup, dailyValidateBackup, dailyRestore |
| 60-pals.js | สัตว์วิเศษ ไข่ สวนหิ่งห้อย | palContent, journey(grove) |
| 65-jobs.js | งานร้าน ค่าจ้าง เงินออมบ้าน | jobsBoard, payForHome |
| 70-decor.js | ของแต่งบ้าน ร้าน ตัวแก้ไขตำแหน่ง | decorItems, decorEditor |
| 75-seasons.js | เทศกาลสี่ฤดู | seasonCalendar, fairBook |
| 80-boot.js | nativeBack, เริ่มเกม, ลิงก์ ?play=, safetyInfo | map(), safetyInfo |

มีชื่อฟังก์ชันซ้ำสองคู่ที่ตัวหลังทับตัวแรก คือ meet (15-town-map กับ 40-social-games) และ stride (20-home กับ 40-social-games) ลำดับไฟล์จึงมีผลต่อพฤติกรรม ควรเปลี่ยนชื่อในรุ่นถัดไปที่ทำได้ปลอดภัย ไฟล์ใหม่ให้ตั้งเลขแทรกกลาง เช่น 77-levels.js
- web/assets/webp มีภาพ 209 ไฟล์ ใช้ 210 จุด, mp3 มีเสียง 335 ไฟล์, ttf มีฟอนต์ 4 ไฟล์ ชื่อไฟล์มาจากแฮช ค้นชื่อในซอร์สเพื่อหาจุดใช้ เพิ่มสื่อด้วยรูปแบบ @@assets/webp/name.webp@@ และอ้างในตาราง art หรือ voice ตามประเภท เก็บสิทธิ์ฟอนต์และข้อมูลโมเดลเสียงใน licenses/ ตรวจสิทธิ์สื่อก่อนขาย
- pack.py ใช้ Python 3.10+ ไลบรารีมาตรฐาน ฝังไฟล์ลง build/trails/index.html ใช้ร่วมกันทั้งเว็บและ APK ห้ามแก้ผล build โดยตรง ชุดนี้มีสื่อที่เกมใช้จริง ไม่รวมไฟล์ร่าง งาน 3D หรือโมเดลสังเคราะห์เสียง
- android/settings.gradle และ android/build.gradle กำหนดโมดูลและ Android Gradle Plugin 8.11.1 ส่วน android/app/build.gradle เรียก pack.py ก่อน build กำหนด compile/target SDK 36, min SDK 26, versionCode 11 และ applicationId th.lingotown.adventure
- android/app/src/main/ มี AndroidManifest.xml กำหนดสิทธิ์ไมค์, res/mipmap-xxxhdpi/lingo.png เป็นไอคอน และ java/th/lingotown/adventure/TownActivity.java โหลด HTML ใน WebView จัดการปุ่มย้อนกลับ TownVoice (ไมค์) และ TownSave (บันทึกและเปิดไฟล์เซฟผ่านตัวเลือกไฟล์ของระบบ เพราะ WebView ไม่รองรับการดาวน์โหลดและ input file) ฝั่งเกมดู dailyExport(), dailyOpenSave(), nativeSaveDone(), nativeSaveText() และ voiceReply()
- apk.sh เป็นทางสำรองสำหรับ Linux ใช้ SDK โดยตรง ตั้ง APP_ID และ APP_LABEL เพื่อเปลี่ยนชื่อแพ็กเกจและชื่อแอปได้ เมื่อเปลี่ยนเลขรุ่น แพ็กเกจหรือ SDK ให้แก้ทั้งสคริปต์ Gradle และ .github/workflows/android.yml
- .github/workflows/android.yml สร้าง APK ทดสอบบน GitHub ทุกครั้งที่ push: รันเทสต์เว็บ ติดตั้ง SDK 36 รัน apk.sh เป็นแพ็กเกจ th.lingotown.adventure.trial ชื่อ "Lingo Town ทดสอบ" แล้วอัปโหลดไว้ใน Artifacts ถ้าตั้ง secret LINGO_KEYSTORE_B64 (base64 ของ keystore PKCS12) และ LINGO_KEYSTORE_PASSWORD จะลงนามด้วยกุญแจเดิมทุกครั้งเพื่อติดตั้งทับได้ ถ้าไม่ตั้งจะใช้กุญแจชั่วคราวต่อรอบ

## ทดสอบเว็บ

จากราก repo รันทีละบรรทัด แล้วเปิด http://127.0.0.1:8000/trails/?play=seasons

    python3 pack.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory build

เปิดอีก terminal บน Linux ที่มี /usr/bin/chromium แล้วรันใน virtual environment

    python3 -m pip install playwright==1.62.0
    python3 tests/split_check.py
    python3 tests/smoke.py
    python3 tests/seasons.py
    python3 tests/app_bridge.py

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

## สถานะและงานต่อ

- มีเดินสำรวจ 2D บ้านสามขนาด บทเรียนอ่าน ฟัง พูด พิมพ์ มินิเกม แต่งตัว ทำผม ภารกิจรายวัน มิตรภาพ สัตว์คู่ใจ งานร้านค้า เงินออม แต่งบ้าน และเทศกาลสี่ฤดู แก้เครื่องหมายตกใจค้างและขอบผมม่วงในรุ่นก่อนแล้ว
- เซฟ localStorage คีย์ lingo-town-homes-v1 แยกตาม origin และแอป รักษาคีย์เดิมและรองรับเซฟเก่าเมื่อเพิ่มฟิลด์ ไม่มีระบบซิงก์บัญชี
- ตรวจแล้วว่า HTML ที่ประกอบและไฟล์ใน APK ตรงกับเว็บ V0.17 ทุกไบต์ tests/seasons.py ผ่านทั้งสี่ฤดู เสียง คำแปล รางวัลครั้งเดียว เฟอร์นิเจอร์ และกู้เซฟ
- V0.17.1 แก้ตัวครอบ Android: ปุ่มบันทึกไฟล์เซฟและเลือกไฟล์กู้คืนใช้ตัวเลือกไฟล์ของระบบ (ACTION_CREATE_DOCUMENT / ACTION_OPEN_DOCUMENT) ไม่ต้องขอสิทธิ์ไฟล์ จำกัดไฟล์ไม่เกิน 250 KB เหมือนเว็บ ไมค์ใช้ตัวรู้จำแบบออฟไลน์ก่อน ถ้าเครื่องไม่มีหรือไม่รองรับภาษาอังกฤษ เกมจะขอความยินยอมแบบเดียวกับเว็บก่อนใช้ตัวรู้จำมาตรฐานของเครื่องซึ่งอาจประมวลผลออนไลน์ ความยินยอมมีผลจนปิดเกม
- V0.17.1 แก้จอขาวตอนเปิดแอป: เดิมส่ง HTML ขนาดราว 22 MB ผ่าน loadDataWithBaseURL ซึ่งใหญ่เกินไป (บน emulator แอปปิดตัวเอง บนมือถือจริงค้างเป็นจอขาว) ตอนนี้ TownActivity โหลด https://lingotown.invalid/index.html แล้วส่งไฟล์จาก assets ผ่าน shouldInterceptRequest คำขออื่นได้ 404 ทั้งหมด จึงยังไม่ออกเน็ตและ origin ของเซฟยังเหมือนเดิม ตรวจบน emulator Android 14 แล้วว่าเปิดถึงหน้าเมืองได้
- ยังไม่ได้ตรวจ Gradle หรือเครื่อง Android จริง Java ของรุ่นนี้ยังไม่ได้คอมไพล์กับ SDK จริงจนกว่า workflow บน GitHub จะผ่าน มีคำเตือน deprecated API (onBackPressed) ตรวจบนเครื่องจริง: บันทึกและกู้เซฟ ไมค์เมื่อปฏิเสธสิทธิ์และเมื่อไม่มีตัวรู้จำออฟไลน์ ปุ่มย้อนกลับ หน่วยความจำ และการอัปเดตทับเซฟเดิม
- แผนถัดไปคือปรับบทเรียนตามทักษะ เพิ่มเมือง และทดสอบมือถือก่อน V1 ยังไม่ได้ส่งขึ้นสโตร์
