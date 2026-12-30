# คู่มือพัฒนา

## รัน
ต้องมี Node.js 22 ขึ้นไป
```bash
npm install
npm start        # โหมดพัฒนา เปิดลิงก์ที่ขึ้นในเทอร์มินัล
npm run build    # ตรวจชนิดข้อมูลและสร้าง dist/
npm run preview  # ลองผลที่ build รวมถึงออฟไลน์
```

## โครงสร้าง
```
index.html        หน้าเริ่มต้น
src/main.tsx      เริ่มแอป
src/App.tsx       หน้าจอ
src/lib/*.ts      accessibility, tabs, camera, measure, tax, install
src/lib/state.ts  ค่าที่หลายไฟล์ใช้ร่วมกัน
public/           manifest และไอคอน
vite.config.ts    ตั้งค่า build และสร้าง sw.js
```

## เมื่อแก้โค้ด
- ออกรุ่นใหม่: เปลี่ยน `version` ด้วย `npm version <เลข> --no-git-tag-version` (ชื่อแคชเปลี่ยนตาม)
- โค้ดใน `src/lib` ยังแก้หน้าจอผ่าน DOM และใช้ `any` อยู่ (`strict: false`) ค่อยปรับเป็น component และ state ของ React ทีละส่วน
- ปุ่มเรียกฟังก์ชันผ่าน `window`

การเผยแพร่และติดตั้ง: [app-guide.md](app-guide.md)
