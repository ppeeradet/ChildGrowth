# BamBam

เว็บบันทึกการเติบโตและข้อมูลของลูก ใช้เองในครอบครัว เก็บข้อมูลใน Google Sheet ส่วนตัว
หน้าเว็บอยู่บน GitHub Pages ส่วนอ่าน/เขียนข้อมูลผ่าน Google Apps Script

**repo นี้เป็นสาธารณะ: ห้ามใส่ข้อมูลเด็ก รูป รหัส ลิงก์ Sheet หรือลิงก์ Web app**

## หน้าในแอป

- หน้าแรก: ส่วนสูง น้ำหนัก BMI ล่าสุด การเตือน และขนาดปัจจุบัน
- เติบโต: บันทึกและกราฟเทียบเกณฑ์ WHO
- วัคซีน: ประวัติ และรายการวัคซีนพื้นฐาน
- สุขภาพ: ข้อมูลฉุกเฉินและประวัติการแพทย์
- บันทึก: ขนาด (รองเท้า เสื้อ กางเกง ฯลฯ) และเรื่องอื่นๆ
- ใช้หลายเครื่องได้: ใส่ลิงก์ Web app และรหัสเดียวกัน ข้อมูลอยู่ใน Google Sheet เดียว
- ธีมชมพู/ฟ้า

## ติดตั้ง (ทำครั้งเดียว)

1. เปิด Google Sheet > **Extensions > Apps Script** ลบโค้ดเดิม วางเนื้อหาจาก `apps-script/Code.gs` แล้ว Save
2. **Project Settings > Script properties** เพิ่ม `APP_KEY` เป็นรหัสที่ตั้งเอง ยาวอย่างน้อย 12 ตัว
3. **Deploy > New deployment > Web app** ตั้ง Execute as: **Me**, Who has access: **Anyone** แล้วอนุญาตสิทธิ์
4. คัดลอกลิงก์ที่ลงท้าย `/exec`
5. repo บน GitHub > **Settings > Pages** เลือก Deploy from a branch, `main`, `/ (root)`
6. เปิดหน้าเว็บ ใส่ลิงก์และรหัส
7. iPhone: Safari > Share > **Add to Home Screen** (แล้วใส่ลิงก์และรหัสอีกครั้งในไอคอนนั้น)

ใครที่มีทั้งลิงก์ `/exec` และรหัส จะอ่านและเขียนข้อมูลได้ ถ้ารหัสหลุดให้เปลี่ยน `APP_KEY`

## แก้โค้ดภายหลัง

- Apps Script: วางโค้ดใหม่ แล้ว **Deploy > Manage deployments > Edit > New version**
- หน้าเว็บ: เปลี่ยน `?v=` ใน index.html และ `VERSION` ใน app.js ให้ตรงกัน

เกณฑ์การเติบโต: WHO Child Growth Standards (2006) และ WHO Reference 2007
