# คู่มือพัฒนา

## รัน
ต้องมี Node.js (ไม่ต้อง `npm install`)
```bash
npm start
```
แล้วเปิด http://localhost:8000 หรือใช้ Live Server ใน VS Code

## โครงสร้าง
```
index.html             หน้าจอ
manifest.webmanifest   ข้อมูลสำหรับติดตั้งแอป
sw.js                  ใช้ออฟไลน์ (ต้องอยู่ชั้นบนสุด)
assets/css/            รูปแบบ
assets/icons/          ไอคอน
assets/js/             accessibility, tabs, camera, measure (วัดขนาด),
                       tax (ภาษีและรายการ), install (ติดตั้ง), main (เริ่มแอป)
scripts/serve.js       เซิร์ฟเวอร์สำหรับพัฒนา
docs/                  เอกสาร
```

## เมื่อแก้โค้ด
- เพิ่มไฟล์ใหม่: ใส่ใน `index.html` และรายการ `FILES` ใน `sw.js`
- ออกรุ่นใหม่: เปลี่ยนเลขใน `sw.js` และ `package.json`
- ไฟล์ JS ใช้ตัวแปรร่วมกัน ลำดับใน `index.html` สำคัญ

การเผยแพร่และติดตั้ง: [app-guide.md](app-guide.md)
