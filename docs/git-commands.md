# คำสั่ง Git (branch หลักคือ master)

## ครั้งแรกบนเครื่องใหม่
```bash
git clone https://github.com/Mallain0205/Sign_Tax_App.git
cd Sign_Tax_App
npm start
```
ถ้ามีโฟลเดอร์โปรเจกต์ที่ยังไม่ได้ผูก remote:
```bash
git remote add origin https://github.com/Mallain0205/Sign_Tax_App.git
git remote -v
```

## ขึ้นรุ่น 1.0.5
```bash
git switch master
git pull
git switch -c release/v1.0.5
git rm -r css js icons docs
# คัดลอกไฟล์ทั้งหมดจาก zip มาวางในโฟลเดอร์นี้ แล้วทดสอบด้วย npm start
git add -A
git commit -m "v1.0.5: จัดโครงสร้างใหม่ เพิ่มปุ่มติดตั้งแอป"
git push -u origin release/v1.0.5
```
ทดสอบผ่านแล้วรวมเข้า master:
```bash
git switch master
git merge --no-ff release/v1.0.5
git tag v1.0.5
git push origin master
git push origin v1.0.5
```

## งานถัดไป
```bash
git switch master
git pull
git switch -c feature/ชื่องาน
git status
git diff
git add -A
git commit -m "อธิบายสิ่งที่แก้"
git push -u origin feature/ชื่องาน
```
