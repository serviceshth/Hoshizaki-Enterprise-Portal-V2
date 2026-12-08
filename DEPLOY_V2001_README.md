# HOSHIZAKI (THAILAND) — Enterprise Operations Portal V.2001 Upgrade Pack

## วิธีอัปเดตขึ้น GitHub (`Hoshizaki-Enterprise-Portal-V2`) ใน 1 นาที
1. แตกไฟล์ ZIP นี้ลงบนเครื่องของคุณ (จะได้ไฟล์ `admin.html`, `hzk_v2001_portal_shell.js`, `hzk_v2000_portal_shell.js`, `sw.js`, `manifest.json`)
2. เปิด Repository `Hoshizaki-Enterprise-Portal-V2` บน GitHub กด **Add file -> Upload files**
3. ลากไฟล์ทั้งหมดในโฟลเดอร์นี้วางทับไฟล์เดิม แล้วกด **Commit changes** (ไม่ต้องลบไฟล์ฐานข้อมูล `.json` และโมดูล `.js` เดิมบน GitHub เพราะ V.2001 เชื่อมต่อกับไฟล์เดิมทั้งหมด 100%)
4. รอประมาณ 1 นาที แล้วเปิดใช้งาน:
   - **หน้าแอปพนักงาน (ทุกแผนก):** `https://serviceshth.github.io/Hoshizaki-Enterprise-Portal-V2/index.html`
   - **หน้า Super Admin Console แยกเดี่ยว:** `https://serviceshth.github.io/Hoshizaki-Enterprise-Portal-V2/admin.html`

## สิ่งที่อัปเดตครบทั้งหมดใน V.2001
- จัดเรียง 24 บัญชีตามไฟล์ `HTH contact person.xlsx` (อัปเดต 20/11/2026) โดยวาง `Mr. Daisuke Suzuki` อันดับ 1 บนสุด + สิทธิ์ Super Admin เต็มรูปแบบ ตามด้วย Unit Managers ทั้ง 5 ท่าน (รวมช่องว่าง `[To Be Updated] Sales Manager`), `Mr. Noparin Homhoul`, และพนักงานทั้งหมด
- แยกหน้าจอส่วนตัวของ `Mr. Noparin Homhoul (SVC-02)` ใน `index.html` ให้เห็นเฉพาะพอร์ทัลฝ่าย Service สะอาดตา ไม่ปะปนกับเมนู Super Admin
- ระบบ **1-Click Admin Impersonate** ใน `admin.html` กดปุ่ม **"เปิดแท็บดูหน้าจอคนนี้"** เพื่อจำลองหน้าจอพนักงานแต่ละคนได้ทันทีโดยไม่ต้องกรอกรหัสผ่านซ้ำ
- ระบบ **2 ชั้น**: หน้าหลักประจำแผนก + พื้นที่ปักหมุดส่วนตัว (**Personal Pinned Workspace**) รายบุคคล
- บอร์ดประชุม & ผลงาน 3 ระดับ (**Monthly Morning Assembly**, **Weekly Manager Meeting**, **Department Weekly Huddle**) พร้อมปุ่มเข้า **Zoom / Microsoft Teams** และ **ปากกาไวท์บอร์ด** สำหรับประชุมระหว่างกรุงเทพฯ และภูเก็ต
- **Universal Multi-AI Co-Pilot** (Gemini, Copilot, OpenAI, ThoughtSpot) + บอทแยกตามแผนกที่รองรับคำสั่งเสียงและส่งสรุปคำขอเข้า `admin.html`
- **Pre-Change Auto-Backup**, **Audit Log** และ **Self-Healing Watchdog** ป้องกันและซ่อมแซมข้อผิดพลาดอัตโนมัติ
