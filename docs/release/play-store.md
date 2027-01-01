# ขึ้น Google Play ทีละขั้น

ข้อกำหนดของ Google ตรวจเมื่อ 1 ม.ค. 2570 เปลี่ยนได้ ให้ยึดหน้า Play Console เป็นหลัก

## 1. สถานะตอนนี้

| เรื่อง | สถานะ |
|---|---|
| ไฟล์ AAB รุ่น 0.25.0 (versionCode 44) | พร้อม ตรวจด้วย bundletool แล้ว **ยังไม่ลงนาม** |
| เปิดบน Android 16 จำลอง | ผ่าน: เข้าเกม พิมพ์ชื่อ กดย้อนกลับ ปิดแล้วเปิดใหม่เซฟยังอยู่ |
| target API 36 | ตรงตามที่ Google กำหนดสำหรับแอปใหม่ตั้งแต่ 31 ส.ค. 2026 |
| แผงทดสอบ (เหรียญและเลเวลฟรี) | ไม่อยู่ใน AAB ระบบสร้างไฟล์จะหยุดเองถ้าพบ |
| สิทธิ์ที่ขอ | ไมโครโฟนอย่างเดียว ไม่มีสิทธิ์อินเทอร์เน็ต |
| สิทธิ์เสียงและฟอนต์ | มีบันทึกใน `licenses/` |
| กุญแจอัปโหลด | **ต้องสร้าง** (ข้อ 2) |
| บัญชี Play Console | **เจ้าของต้องมี** |
| หน้าเว็บนโยบายความเป็นส่วนตัว | **มีแต่ร่าง** ดู `privacy-policy.md` |
| ไอคอน 512 และภาพปก 1024 × 500 | **ยังไม่มี** ดู `store-listing.md` |
| หลักฐานสิทธิ์ภาพทั้งหมด | **เจ้าของต้องยืนยัน** ว่าเครื่องมือสร้างภาพที่ใช้อนุญาตเชิงพาณิชย์ |
| ชื่อแอป | **ต้องเลือกหนึ่งชื่อ** ตอนนี้ใช้ 3 แบบ |
| เล่นจริงบนมือถือหลายรุ่น | **ยังไม่ครบ** ดู `review-guide.md` |

## 2. สร้างกุญแจและลงนาม

ต้องมี JDK 17 ขึ้นไป ทำบนคอมพิวเตอร์ของเจ้าของหรือคนที่ไว้ใจ คำสั่งชุดนี้ลองกับไฟล์ AAB นี้ด้วยกุญแจทดสอบแล้วใช้ได้

    keytool -genkeypair -storetype PKCS12 -keystore lingo-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
    jarsigner -keystore lingo-upload.jks -sigalg SHA256withRSA -digestalg SHA-256 -signedjar LingoTown-signed.aab LingoTown-unsigned.aab upload
    jarsigner -verify LingoTown-signed.aab

- เก็บ `lingo-upload.jks` และรหัสผ่านไว้สองที่ ห้ามใส่ใน Git แชท หรือไฟล์ zip
- เปิดใช้ Play App Signing ตอนสร้างแอป Google จะถือกุญแจของแอปจริง ถ้ากุญแจอัปโหลดหาย เจ้าของบัญชีขอเปลี่ยนได้
- อย่าใช้ Secret `LINGO_KEYSTORE_B64` แทน กุญแจนั้นเป็นของแอปทดสอบ และห้ามลบหรือเปลี่ยน เพราะแอปทดสอบรุ่นใหม่จะติดตั้งทับไม่ได้

## 3. ลำดับงานใน Play Console

1. สร้างแอป: ภาษาเริ่มต้นไทย ประเภทเกม ฟรี **รหัสแพ็กเกจ `th.lingotown.adventure` เปลี่ยนไม่ได้อีกหลังอัปโหลด**
2. อัปโหลด AAB ที่ลงนามแล้วเข้า Internal testing ติดตั้งจากลิงก์ของ Play แล้วเล่นให้ผ่านรายการใน `review-guide.md`
3. กรอก App content ตามข้อ 4
4. กรอกหน้าร้านจาก `store-listing.md`
5. ทำ Closed testing ถ้าเป็นบัญชีส่วนตัวที่เปิดหลัง 13 พ.ย. 2023 ต้องมีผู้ทดสอบอย่างน้อย 12 คน เข้าร่วมต่อเนื่อง 14 วันก่อนขอขึ้น Production ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)) **นับเวลานี้ไว้ในแผน**
6. ขอ Production access แล้วปล่อยแบบทยอย เช่น 10% ก่อน

ทุกครั้งที่อัปโหลด versionCode ต้องเพิ่มขึ้น แผนของเจ้าของคือเปลี่ยนเป็นรุ่น 1.0.0 ก่อนขึ้น Production ส่วน 0.25.0 ใช้ทดสอบได้

## 4. คำตอบที่แนะนำในแบบฟอร์ม

ผู้ส่งแบบฟอร์มรับผิดชอบความถูกต้อง อ่านคำถามจริงก่อนตอบ

| แบบฟอร์ม | คำตอบตามโค้ดรุ่นนี้ |
|---|---|
| Privacy policy | ต้องมีลิงก์ใน Play Console และมีลิงก์หรือข้อความในแอปด้วย ([Google](https://support.google.com/googleplay/android-developer/answer/10144311)) ในเกมมีข้อความที่ ตั้งค่า > ข้อมูลส่วนตัวและการใช้ไมค์ ควรเพิ่มชื่อผู้พัฒนา ช่องทางติดต่อ และที่อยู่หน้าเว็บ |
| Ads | ไม่มี |
| App access | เข้าได้ทุกส่วนโดยไม่ล็อกอิน บางพื้นที่เปิดตามเลเวล ควรเขียนบอกผู้ตรวจ |
| Data safety | ตัวแอปไม่ส่งข้อมูลให้ผู้พัฒนา จุดที่ต้องพิจารณาคือเสียง: เมื่อผู้เล่นยินยอม แอปเรียกบริการรู้จำเสียงของเครื่องซึ่งอาจส่งเสียงออนไลน์ อ่านนิยาม "collect" และ "ephemeral" ของแบบฟอร์ม ถ้าไม่แน่ใจให้แจ้ง Voice or sound recordings เป็นข้อมูลที่ผู้เล่นเลือกให้และใช้เพื่อการทำงานของแอป |
| Content rating | ไม่มีความรุนแรง เนื้อหาทางเพศ การพนัน หรือการคุยกับผู้ใช้อื่น มีเรื่องความรัก แต่งงาน และลูกแบบการ์ตูน ให้ตอบตามจริง |
| Target audience | **เจ้าของต้องตัดสิน** ดูด้านล่าง |

**กลุ่มอายุ:** เส้นทางคนรักให้ผู้เล่นกดยืนยันว่าอายุ 18 ปีขึ้นไป ถ้าเลือกกลุ่มอายุที่มีเด็ก ต้องทำตามนโยบาย Families ทั้งหมด ([Google](https://support.google.com/googleplay/android-developer/answer/9893335)) ทางที่ตรงกับเกมตอนนี้คือเลือก 18 ปีขึ้นไปอย่างเดียว แต่ภาพตัวการ์ตูนน่ารักอาจทำให้ Google เห็นว่าเกมดึงดูดเด็ก เพราะ Google ประเมินจากภาพและคำในแอปเองด้วย ให้เผื่อเวลาแก้ไขหน้าร้าน แผนรุ่น Kids ที่ไม่มีระบบจีบอยู่ใน `docs/ROADMAP.md`

## 5. สร้าง AAB รุ่นถัดไป

1. แก้เลขรุ่นให้ตรงกันทุกที่: `android/app/build.gradle` (versionCode, versionName), `apk.sh`, `appVersion` ใน `web/js/05-core.js`, ชื่อ APK และหัวข้อสรุปใน `.github/workflows/android.yml`, `tests/levels.py`, `tests/music.py`, `tests/start.py`, หัว `HANDOFF.md`
2. หลัง merge workflow `play-bundle.yml` แล้ว เปิดหน้า Actions เลือก **Play Store bundle** กด Run workflow หรือ push กิ่งชื่อ `release/<รุ่น>` แล้วดาวน์โหลด `LingoTown-play-unsigned`
3. หรือสร้างในเครื่องที่มี Android SDK 36, Gradle 8.13, JDK 17+ และ Python 3.10+

       gradle -p android :app:bundleRelease

   ไฟล์อยู่ที่ `android/app/build/outputs/bundle/release/app-release.aab`

## 6. ติดตั้งแอปทดสอบนอก Play

ตั้งแต่ 30 ก.ย. 2026 Google เริ่มตรวจการยืนยันตัวผู้พัฒนาในประเทศไทย โดยเริ่มจากร้านแอปที่ร่วมโครงการ และจะขยายต่อในปี 2027 แอปที่ยังไม่ลงทะเบียนติดตั้งเองได้ด้วย adb หรือขั้นตอน advanced flow ของ Android ([Google](https://android-developers.googleblog.com/2026/06/android-developer-verification.html)) ถ้าติดตั้ง APK ทดสอบไม่ผ่าน ให้ใช้

    adb install -r LingoTown-trial-0.25.0-run127.apk

เมื่อมีบัญชี Play Console แล้ว ให้ลงทะเบียนแพ็กเกจทดสอบ `th.lingotown.adventure.trial` ไว้ด้วย
