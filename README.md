# แอปวัดขนาดและคำนวณภาษีป้าย

ถ่ายภาพป้าย วัดขนาด และประมาณภาษีป้าย ใช้ได้บนเบราว์เซอร์ ไม่ต้องติดตั้งอะไรเพิ่ม

> ผลเป็นค่าประมาณ ควรตรวจสอบกับเจ้าหน้าที่ท้องถิ่นก่อนยื่นแบบ

## เปิดใน VS Code
1. File > Open Folder เลือกโฟลเดอร์นี้
2. ติดตั้งส่วนขยาย Live Server ที่ VS Code แนะนำ
3. กด Go Live (หรือรัน `python -m http.server 8000` แล้วเปิด http://localhost:8000)

กล้องสด การติดตั้ง และการใช้ออฟไลน์ ต้องเปิดผ่าน localhost หรือ HTTPS

## โครงสร้าง
| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | หน้าจอ |
| `css/styles.css` | รูปแบบ |
| `js/accessibility.js` | ขนาดอักษร ความคมชัด อ่านออกเสียง |
| `js/tabs.js` | สลับแท็บ |
| `js/camera.js` | กล้อง |
| `js/measure.js` | วัดขนาดจากภาพ |
| `js/tax.js` | อัตราภาษี รายการป้าย ตัวช่วย |
| `js/main.js` | เริ่มต้นแอป |
| `sw.js`, `manifest.webmanifest` | ติดตั้งเป็นแอป ใช้ออฟไลน์ |

## อัปขึ้น Git ครั้งแรก
สร้าง repository เปล่าบน GitHub ก่อน แล้วรันในโฟลเดอร์นี้
```bash
git init -b main
git add .
git commit -m "v1.0.0: เวอร์ชันแรก"
git tag v1.0.0
git remote add origin https://github.com/USERNAME/sign-tax-app.git
git push -u origin main --tags
```

การเผยแพร่เป็นแอป: ดู [docs/app-guide.md](docs/app-guide.md)
