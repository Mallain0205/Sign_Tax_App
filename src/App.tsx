const w = window as any;

export default function App() {
  return (
    <>

  {/* Accessibility Bar */}
  <div className="a11y-bar" role="region" aria-label="เครื่องมือช่วยการเข้าถึง">
    <span>♿ ช่วยการเข้าถึงสำหรับประชาชน:</span>
    <div className="a11y-controls">
      <button className="a11y-btn active" data-font="1" onClick={(e: any) => { w.setFontSize('normal', e.currentTarget) }}>ก ปกติ</button>
      <button className="a11y-btn" data-font="1" onClick={(e: any) => { w.setFontSize('large', e.currentTarget) }}>ก ใหญ่</button>
      <button className="a11y-btn" data-font="1" onClick={(e: any) => { w.setFontSize('xlarge', e.currentTarget) }}>ก ใหญ่มาก</button>
      <button className="a11y-btn" onClick={(e: any) => { w.toggleContrast(e.currentTarget) }}>🌓 สีตัดกันสูง</button>
      <button className="a11y-btn" onClick={(e: any) => { w.stopSpeech() }}>🔇 หยุดเสียง</button>
    </div>
  </div>

  <header>
    <button type="button" id="installBtn" className="install-btn" hidden>📲 ติดตั้งแอปลงเครื่อง</button>
    <h1>📏 แอปวัดป้าย & คำนวณภาษีป้าย</h1>
    <p>ถ่ายภาพ → วัดขนาดเป็นเมตร/ซม. → คำนวณภาษี (ไม่ต้องมีวัตถุอ้างอิงก็วัดได้)</p>
  </header>

  {/* Navigation */}
  <nav className="tabs" role="tablist">
    <button className="tab-btn active" onClick={(e: any) => { w.switchTab('measure', e.currentTarget) }}>📷 1. ถ่าย & วัดป้าย</button>
    <button className="tab-btn" onClick={(e: any) => { w.switchTab('calc', e.currentTarget) }}>🧮 2. คำนวณภาษี</button>
    <button className="tab-btn" onClick={(e: any) => { w.switchTab('guide', e.currentTarget) }}>📘 3. ประเภทป้าย & สิทธิ์</button>
  </nav>

  <main className="container">

    {/* TAB 1: MEASURE SIGNBOARD */}
    <section id="tab-measure" className="tab-content active">
      <div className="card">
        <h2>
          <span>📷 ถ่ายและวัดขนาดป้าย (เมตร / ซม.)</span>
          <button className="tts-btn" onClick={(e: any) => { w.speak('ขั้นตอนการวัดป้าย หนึ่ง วางวัตถุอ้างอิงที่รู้ขนาด เช่น กระดาษเอสี่ ไว้ติดกับป้าย สอง กดปุ่มถ่ายภาพ แล้วถ่ายให้เห็นทั้งป้ายและวัตถุอ้างอิง สาม แตะมุมของวัตถุอ้างอิงและมุมของป้ายตามลำดับ ระบบจะแปลงเป็นเมตรและเซนติเมตรให้ทันที') }}>🔊 ฟังคำแนะนำ</button>
        </h2>

        <div className="form-group">
          <label htmlFor="measureMode">โหมดการวัด</label>
          <select id="measureMode" onChange={(e: any) => { w.onModeChange() }} defaultValue="noref">
            <option value="noref">สะดวกที่สุด: ไม่ต้องมีวัตถุอ้างอิง (ระบุระยะที่ยืน + แตะ 4 มุมป้าย)</option>
            <option value="quad">แม่นยำที่สุด: ใช้วัตถุอ้างอิง แก้มุมเอียง (แตะ 4 มุมอ้างอิง + 4 มุมป้าย)</option>
            <option value="line">ใช้วัตถุอ้างอิง ถ่ายตรงหน้า (แตะ 2 จุดอ้างอิง + กว้าง + ยาว)</option>
          </select>
        </div>

        {/* โหมดไม่ใช้วัตถุอ้างอิง */}
        <div id="distBlock">
          <div className="row">
            <div className="form-group">
              <label htmlFor="distVal">ยืนห่างจากป้ายประมาณ (ระยะตรงถึงกลางป้าย)</label>
              <div style={{ display: "flex", gap: "6px" } as any}>
                <input type="number" id="distVal" defaultValue="5" min="0.5" step="0.1" onInput={(e: any) => { w.onDistChange() }} />
                <select id="distUnit" onChange={(e: any) => { w.onDistChange() }} style={{ width: "auto" } as any}>
                  <option value="m">เมตร</option>
                  <option value="step">ก้าว</option>
                </select>
              </div>
              <small id="distInfo" style={{ color: "var(--muted)" } as any}>= 5.00 เมตร</small>
              <div id="stepLenWrap" style={{ display: "none", marginTop: "6px" } as any}>
                <small>1 ก้าวของคุณยาวกี่เมตร (ปกติ ≈ 0.7)</small>
                <input type="number" id="stepLen" defaultValue="0.7" min="0.3" max="1.2" step="0.05" onInput={(e: any) => { w.onDistChange() }} />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="lensSel">เลนส์กล้องที่ใช้ถ่าย</label>
              <select id="lensSel" onChange={(e: any) => { w.updateFocalInfo(true) }}>
                <option value="auto">อัตโนมัติ (อ่านจากรูป / กล้องหลัก 1x)</option>
                <option value="13">มุมกว้างพิเศษ 0.5x</option>
                <option value="26">กล้องหลัก 1x</option>
                <option value="52">เทเลโฟโต้ 2x</option>
                <option value="77">เทเลโฟโต้ 3x</option>
                <option value="custom">กำหนดเอง...</option>
              </select>
              <div id="customFocalWrap" style={{ display: "none", marginTop: "6px" } as any}>
                <small>ทางยาวโฟกัสเทียบ 35 มม. (มม.)</small>
                <input type="number" id="customFocal" defaultValue="26" min="8" max="300" step="1" onInput={(e: any) => { w.updateFocalInfo(true) }} />
              </div>
              <small id="focalInfo" style={{ color: "var(--muted)" } as any}></small>
            </div>
          </div>
          <div className="hint-line" style={{ margin: "-6px 0 12px" } as any}>💡 ยิ่งรู้ระยะแม่นยิ่งวัดได้แม่น (ใช้ตลับเมตร/เลเซอร์วัดระยะ หรือนับก้าว) ความคลาดเคลื่อนโดยประมาณ ±5–10% • ถ้าต้องการแม่นกว่า ให้เลือกโหมดที่ใช้วัตถุอ้างอิง</div>
        </div>

        <div id="refBlock" style={{ display: "none" } as any}>
        <div className="row">
          <div className="form-group">
            <label htmlFor="refPreset">วัตถุอ้างอิง (ติดอยู่ระนาบเดียวกับป้าย)</label>
            <select id="refPreset" onChange={(e: any) => { w.onRefPresetChange() }}>
              <option value="29.7,21">กระดาษ A4 วางแนวนอน (ยาว 29.7 × สูง 21 ซม.)</option>
              <option value="21,29.7">กระดาษ A4 วางแนวตั้ง (กว้าง 21 × สูง 29.7 ซม.)</option>
              <option value="42,29.7">กระดาษ A3 วางแนวนอน (42 × 29.7 ซม.)</option>
              <option value="29.7,42">กระดาษ A3 วางแนวตั้ง (29.7 × 42 ซม.)</option>
              <option value="8.56,5.4">บัตรประชาชน/ATM แนวนอน (8.56 × 5.4 ซม.)</option>
              <option value="5.4,8.56">บัตรประชาชน/ATM แนวตั้ง (5.4 × 8.56 ซม.)</option>
              <option value="custom">กำหนดขนาดเอง...</option>
            </select>
          </div>
          <div className="form-group" id="customRefWrap" style={{ display: "none" } as any}>
            <label>ขนาดจริงวัตถุอ้างอิง (ซม.)</label>
            <div className="row" style={{ gap: "8px" } as any}>
              <div><small>ด้านแนวนอน</small><input type="number" id="customRefW" defaultValue="100" min="1" step="0.1" onInput={(e: any) => { w.onRefPresetChange() }} /></div>
              <div><small>ด้านแนวตั้ง</small><input type="number" id="customRefH" defaultValue="50" min="1" step="0.1" onInput={(e: any) => { w.onRefPresetChange() }} /></div>
            </div>
          </div>
        </div>

        </div>

        <label>ถ่ายภาพหรือเลือกรูป</label>
        <div className="capture-row">
          <button className="btn btn-primary btn-lg" onClick={(e: any) => { w.openCamera() }}>📷 เปิดกล้องถ่ายป้าย</button>
          <button className="btn btn-outline btn-lg" onClick={(e: any) => { document.getElementById('photoGallery').click() }}>🖼️ เลือกรูปจากเครื่อง</button>
        </div>
        <input type="file" id="photoGallery" accept="image/*" style={{ display: "none" } as any} onChange={(e: any) => { w.loadPhoto(e.nativeEvent) }} />
        <input type="file" id="photoCapture" accept="image/*" capture="environment" style={{ display: "none" } as any} onChange={(e: any) => { w.loadPhoto(e.nativeEvent) }} />

        <div id="measureStepBox" className="step-badge">
          <span id="measureStepText">ขั้นตอนปัจจุบัน: กรุณาถ่ายภาพหรือเลือกรูปป้ายก่อนเริ่มวัด (หรือกด "ลองใช้ภาพตัวอย่าง")</span>
          <button className="tts-btn" onClick={(e: any) => { w.speak(document.getElementById('measureStepText').textContent) }}>🔊</button>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" } as any}>
          <button className="btn btn-outline btn-sm" onClick={(e: any) => { w.loadSampleSign() }}>🖼️ ลองใช้ภาพตัวอย่าง</button>
          <button className="btn btn-outline btn-sm" onClick={(e: any) => { w.undoLastPoint() }}>↩️ ย้อนกลับ 1 จุด</button>
          <button className="btn btn-outline btn-sm" onClick={(e: any) => { w.resetMeasurement() }}>🔄 เริ่มวัดใหม่</button>
        </div>

        <div className="canvas-wrap">
          <canvas id="measureCanvas"></canvas>
          <div id="canvasPlaceholder" style={{ color: "#d1d5db", padding: "24px" } as any}>
            📸 พื้นที่แสดงรูปภาพสำหรับแตะวัดขนาด<br /><small>แตะเพื่อวางจุด • กดค้างแล้วลากเพื่อปรับให้ตรงมุม (มีแว่นขยายช่วย)</small>
          </div>
        </div>

        {/* Live Measured Result */}
        <div id="measuredSummary" className="result-box" style={{ display: "none" } as any}>
          <h3 style={{ margin: "0 0 8px 0" } as any}>✅ ผลการวัดขนาดป้าย</h3>
          <div className="row">
            <div>
              <strong>ความกว้าง (สูง):</strong><br />
              <span id="resWidthM" style={{ fontSize: "1.3rem", fontWeight: "bold" } as any}>0.00</span> เมตร
              (<span id="resWidthCm">0</span> ซม.)
            </div>
            <div>
              <strong>ความยาว (ฐาน):</strong><br />
              <span id="resLengthM" style={{ fontSize: "1.3rem", fontWeight: "bold" } as any}>0.00</span> เมตร
              (<span id="resLengthCm">0</span> ซม.)
            </div>
          </div>
          <p style={{ margin: "10px 0 12px" } as any}>
            📐 พื้นที่รวม: <strong id="resAreaSqM">0.00</strong> ตร.ม. (<strong id="resAreaSqCm">0</strong> ตร.ซม.)
          </p>
          <div id="measureWarn" className="warn-box" style={{ display: "none" } as any}></div>
          <div style={{ display: "grid", gap: "8px", marginTop: "12px" } as any}>
            <button className="btn btn-success" onClick={(e: any) => { w.sendMeasuredToCalc() }}>➡️ นำขนาดนี้ไปคำนวณภาษีป้ายทันที</button>
            <button className="btn btn-outline" onClick={(e: any) => { w.saveAnnotated() }}>💾 บันทึกภาพพร้อมขนาด (PNG)</button>
          </div>
          <p style={{ margin: "10px 0 0", fontSize: "0.8rem", color: "var(--muted)" } as any}>* เป็นค่าประมาณจากภาพถ่าย ใช้ประกอบการประเมินเบื้องต้น ควรตรวจสอบขนาดจริงกับเจ้าหน้าที่ท้องถิ่น</p>
        </div>
      </div>

      <div className="card">
        <h2>🎯 เทคนิคถ่ายให้วัดแม่นยำ</h2>
        <ul style={{ paddingLeft: "20px", margin: "0" } as any}>
          <li><strong>โหมดไม่ใช้วัตถุอ้างอิง:</strong> ยืนให้เห็นครบ 4 มุมป้าย ไม่ซูมดิจิทัล บอกระยะที่ยืนให้ใกล้เคียง และเลือกเลนส์ให้ตรง (ถ้าใช้กล้องหลักปกติ เลือก "อัตโนมัติ")</li>
          <li><strong>ติดวัตถุอ้างอิงให้อยู่ระนาบเดียวกับป้าย</strong> (แนบกับหน้าป้าย) ไม่ใช่วางบนพื้นหรือถือห่างจากป้าย</li>
          <li><strong>ถ่ายให้เห็นครบ 4 มุมของป้าย</strong> และเห็นวัตถุอ้างอิงครบทั้งชิ้น ไม่ใช้ซูมหรือโหมดมุมกว้างพิเศษ</li>
          <li>ยืนตรงหน้าป้ายมากที่สุด หากเอียงเล็กน้อยโหมด "แก้มุมเอียง" จะช่วยปรับให้</li>
          <li>ป้ายใหญ่ควรใช้วัตถุอ้างอิงใหญ่ขึ้น เช่น กระดาษ A3 หรือกำหนดขนาดเอง (เช่น แผ่นป้ายที่รู้ขนาด)</li>
          <li>แตะมุมให้ตรงกับขอบจริง ลากปรับได้โดยดูที่แว่นขยาย</li>
        </ul>
      </div>

      <div className="card">
        <h2>📏 หลักการวัดป้ายตามกฎหมาย (เข้าใจง่าย)</h2>
        <ul style={{ paddingLeft: "20px", margin: "0" } as any}>
          <li><strong>ป้ายมีขอบเขตชัดเจน (เช่น ป้ายไวนิล กล่องไฟ):</strong> วัดส่วนที่กว้างที่สุด × ยาวที่สุดของกรอบป้าย</li>
          <li><strong>ป้ายไม่มีขอบเขต (เช่น ตัวอักษรติดผนังปูน):</strong> วัดจากขอบตัวอักษร/รูปภาพที่อยู่ริมสุดด้านซ้าย-ขวา และบน-ล่าง เสมือนตีกรอบสี่เหลี่ยมครอบ</li>
        </ul>
      </div>
    </section>

    {/* TAB 2: TAX CALCULATOR */}
    <section id="tab-calc" className="tab-content">
      <div className="card">
        <h2>
          <span>🧮 คำนวณภาษีป้าย (แสดงหน่วยเมตร & ซม.)</span>
          <button className="tts-btn" onClick={(e: any) => { w.speak('หน้าคำนวณภาษีป้าย กรุณากรอกความกว้างและความยาวของป้าย เลือกหน่วยเป็นเมตรหรือเซนติเมตร จากนั้นเลือกประเภทข้อความบนป้าย ระบบจะคำนวณภาษีให้ตามกฎหมาย') }}>🔊 ฟังคำอธิบาย</button>
        </h2>

        <div className="alert-info">
          💡 <strong>อัปเดตข้อมูลปี 2569:</strong> ยังคงใช้อัตราภาษีตามกฎกระทรวง พ.ศ. 2563 (ไทยล้วน 5 บ. / ปนภาพ-อังกฤษ 26 บ. / ไม่มีไทยหรือไทยอยู่ล่าง 50 บ. ต่อ 500 ตร.ซม.) ขั้นต่ำป้ายละ 200 บาท
        </div>

        <div className="form-group">
          <label htmlFor="unitMode">เลือกหน่วยที่ต้องการกรอก</label>
          <select id="unitMode" onChange={(e: any) => { w.toggleInputUnit() }}>
            <option value="m">เมตร (m) — เช่น 1.5 เมตร x 3 เมตร</option>
            <option value="cm">เซนติเมตร (cm) — เช่น 150 ซม. x 300 ซม.</option>
          </select>
        </div>

        <div className="row">
          <div className="form-group">
            <label htmlFor="inpWidth">ความกว้าง / สูง (<span className="unit-label">เมตร</span>)</label>
            <input type="number" id="inpWidth" defaultValue="1" min="0.01" step="0.01" onInput={(e: any) => { w.calculateTax() }} />
            <small id="subWidthInfo" style={{ color: "var(--muted)" } as any}>= 100.0 ซม.</small>
          </div>
          <div className="form-group">
            <label htmlFor="inpLength">ความยาว (<span className="unit-label">เมตร</span>)</label>
            <input type="number" id="inpLength" defaultValue="2" min="0.01" step="0.01" onInput={(e: any) => { w.calculateTax() }} />
            <small id="subLengthInfo" style={{ color: "var(--muted)" } as any}>= 200.0 ซม.</small>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="signType">ประเภทข้อความบนป้าย <a href="#" onClick={(e: any) => { w.switchTab('guide', document.querySelectorAll('.tab-btn')[2]); e.preventDefault() }} style={{ fontSize: "0.85rem" } as any}>(ไม่แน่ใจ? กดดูตัวช่วย)</a></label>
          <select id="signType" onChange={(e: any) => { w.calculateTax() }} defaultValue="2">
            <option value="1">ประเภท 1: อักษรไทยล้วน (ไม่มีรูปภาพ/โลโก้/ภาษาอื่น)</option>
            <option value="2">ประเภท 2: อักษรไทยปนต่างประเทศ และ/หรือ มีภาพ/โลโก้ (ไทยอยู่บนสุด)</option>
            <option value="3">ประเภท 3: ไม่มีอักษรไทย หรือ มีอักษรไทยอยู่ใต้/ต่ำกว่าภาษาต่างประเทศ</option>
          </select>
        </div>

        <div className="row">
          <div className="form-group">
            <label htmlFor="motionType">ลักษณะการแสดงผล</label>
            <select id="motionType" onChange={(e: any) => { w.calculateTax() }}>
              <option value="static">ป้ายทั่วไป / ภาพนิ่ง (ไม่เคลื่อนที่/ไม่เปลี่ยนภาพ)</option>
              <option value="moving">ป้ายวิ่ง / จอ LED เปลี่ยนภาพหรือข้อความได้</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="installQuarter">ช่วงเวลาที่ติดตั้ง (สำหรับป้ายใหม่ระหว่างปี)</label>
            <select id="installQuarter" onChange={(e: any) => { w.calculateTax() }}>
              <option value="1">ป้ายเดิม หรือ ติดตั้ง ม.ค. - มี.ค. (คิดเต็มปี 100%)</option>
              <option value="0.75">ติดตั้งใหม่ เม.ย. - มิ.ย. (คิด 75%)</option>
              <option value="0.5">ติดตั้งใหม่ ก.ค. - ก.ย. (คิด 50%)</option>
              <option value="0.25">ติดตั้งใหม่ ต.ค. - ธ.ค. (คิด 25%)</option>
            </select>
          </div>
        </div>

        {/* Calculation Output */}
        <div className="result-box" id="taxOutput">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" } as any}>
            <span>💰 ภาษีป้ายที่ต้องชำระโดยประมาณ:</span>
            <button className="tts-btn" onClick={(e: any) => { w.speakTaxResult() }}>🔊 อ่านผลลัพธ์</button>
          </div>
          <div className="tax-big"><span id="outTax">1,040</span> บาท</div>
          <div id="outMinBadge" style={{ display: "none", color: "var(--danger)", fontWeight: "bold", fontSize: "0.9rem" } as any}>
            * ปรับเป็นอัตราขั้นต่ำ 200 บาทต่อป้ายตามกฎหมาย
          </div>
          <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "10px 0" } as any} />
          <div style={{ fontSize: "0.92rem" } as any} id="outBreakdown"></div>

          <div style={{ marginTop: "12px" } as any}>
            <label htmlFor="signName" style={{ fontSize: "0.85rem" } as any}>ชื่อ/ตำแหน่งป้าย (ไม่บังคับ)</label>
            <input type="text" id="signName" placeholder="เช่น ป้ายหน้าร้าน" style={{ marginBottom: "8px" } as any} />
            <button className="btn btn-accent" onClick={(e: any) => { w.addToList() }}>➕ เพิ่มป้ายนี้ลงในรายการรวมของร้าน</button>
          </div>
        </div>
      </div>

      {/* Multi-sign Summary List */}
      <div className="card" id="listCard">
        <h2>📋 รายการป้ายทั้งหมดของกิจการ (<span id="listCount">0</span> ป้าย)</h2>
        <div id="signListWrap">
          <p style={{ color: "var(--muted)", margin: "0" } as any}>ยังไม่มีป้ายในรายการ กดปุ่ม "เพิ่มป้ายนี้ลงในรายการรวม" ด้านบนเพื่อรวมยอดหลายป้าย</p>
        </div>
        <div className="list-actions no-print">
          <button className="btn btn-outline btn-sm" style={{ width: "100%" } as any} onClick={(e: any) => { w.copySummary() }}>📋 คัดลอกสรุป</button>
          <button className="btn btn-outline btn-sm" style={{ width: "100%" } as any} onClick={(e: any) => { w.printList() }}>🖨️ พิมพ์/บันทึก PDF</button>
          <button className="btn btn-outline btn-sm" style={{ width: "100%" } as any} onClick={(e: any) => { w.clearList() }}>🗑️ ล้างทั้งหมด</button>
        </div>
        <p className="hint-line no-print">รายการถูกบันทึกในเครื่องนี้อัตโนมัติ ปิดแอปแล้วกลับมาก็ยังอยู่</p>
      </div>
    </section>

    {/* TAB 3: PUBLIC GUIDE & ACCESSIBILITY WIZARD */}
    <section id="tab-guide" className="tab-content">
      {/* Interactive Wizard */}
      <div className="card">
        <h2>
          <span>🧭 ตัวช่วยเช็กประเภทป้าย (ตอบ 3 ข้อ รู้ทันที)</span>
          <button className="tts-btn" onClick={(e: any) => { w.speak('ตัวช่วยเช็กประเภทป้ายสำหรับประชาชน เพียงเลือกคำตอบที่ตรงกับป้ายของคุณ 3 ข้อ ระบบจะระบุประเภทป้ายและอัตราภาษีที่ถูกต้องให้') }}>🔊 ฟัง</button>
        </h2>
        <div className="form-group">
          <label>1. บนป้ายมี "อักษรภาษาต่างประเทศ" หรือ "รูปภาพ/โลโก้" ด้วยหรือไม่?</label>
          <select id="wizQ1" onChange={(e: any) => { w.runWizard() }}>
            <option value="thai_only">ไม่มี — มีแต่ภาษาไทยล้วนๆ (รวมตัวเลขไทย)</option>
            <option value="mixed">มี — มีภาษาไทย และมีภาษาอังกฤษ/ภาษาอื่น หรือรูปภาพ/โลโก้ปนอยู่</option>
            <option value="no_thai">ไม่มีภาษาไทยเลย — มีแต่ภาษาต่างประเทศ หรือมีแต่รูปภาพ</option>
          </select>
        </div>
        <div className="form-group" id="wizQ2Wrap">
          <label>2. ตำแหน่งอักษรภาษาไทยอยู่ตรงไหน?</label>
          <select id="wizQ2" onChange={(e: any) => { w.runWizard() }}>
            <option value="top">ภาษาไทยอยู่บนสุด / สูงกว่าภาษาต่างประเทศทั้งหมด</option>
            <option value="below">มีภาษาไทยบางส่วนหรือทั้งหมด อยู่ต่ำกว่า/ใต้ ภาษาต่างประเทศ</option>
          </select>
        </div>
        <div className="form-group">
          <label>3. ป้ายสามารถเคลื่อนไหว หรือเปลี่ยนข้อความ/ภาพได้ไหม?</label>
          <select id="wizQ3" onChange={(e: any) => { w.runWizard() }}>
            <option value="static">ไม่ได้ — ป้ายนิ่งทั่วไป (ไวนิล อะคริลิก ป้ายไฟค้าง)</option>
            <option value="moving">ได้ — จอ LED เปลี่ยนภาพ/อักษรวิ่ง/ป้ายพลิกสลับ</option>
          </select>
        </div>

        <div id="wizResult" className="result-box"></div>
      </div>

      {/* Visual Guide */}
      <div className="card">
        <h2>📘 ตัวอย่างป้ายทั้ง 3 ประเภท (ดูภาพเปรียบเทียบ)</h2>

        <div className="sign-preview">
          <span className="sign-type-tag">ประเภทที่ 1: อักษรไทยล้วน</span>
          <div style={{ fontSize: "1.3rem", fontWeight: "bold" } as any}>ร้านก๋วยเตี๋ยวเรือป้าศรี</div>
          <div style={{ fontSize: "0.9rem", color: "#4b5563" } as any}>(ห้ามมีโลโก้ รูปชามก๋วยเตี๋ยว เบอร์โทรเลขอารบิก หรือภาษาอังกฤษ)</div>
          <div style={{ marginTop: "6px", fontWeight: "bold", color: "#0f4c81" } as any}>อัตราภาษี: นิ่ง 5 บ. / เคลื่อนที่ 10 บ. (ต่อ 500 ตร.ซม.)</div>
        </div>

        <div className="sign-preview">
          <span className="sign-type-tag" style={{ background: "#d97706" } as any}>ประเภทที่ 2: ไทยปนต่างประเทศ/ภาพ (ไทยอยู่บน)</span>
          <div style={{ fontSize: "1.25rem", fontWeight: "bold" } as any}>บริษัท สยามรุ่งเรือง จำกัด</div>
          <div style={{ fontSize: "0.95rem", color: "#374151" } as any}>☕ SIAM RUNG RUEANG CO., LTD.</div>
          <div style={{ fontSize: "0.85rem", color: "#4b5563" } as any}>(อักษรไทยทุกตัวต้องอยู่สูงกว่าอักษรอังกฤษ หรือมีภาพ/เลขอารบิกปน)</div>
          <div style={{ marginTop: "6px", fontWeight: "bold", color: "#b45309" } as any}>อัตราภาษี: นิ่ง 26 บ. / เคลื่อนที่ 52 บ. (ต่อ 500 ตร.ซม.)</div>
        </div>

        <div className="sign-preview">
          <span className="sign-type-tag" style={{ background: "#b91c1c" } as any}>ประเภทที่ 3: ไม่มีไทย หรือ ไทยอยู่ใต้ภาษาอื่น</span>
          <div style={{ fontSize: "1.2rem", fontWeight: "bold" } as any}>CAFE & BAKERY</div>
          <div style={{ fontSize: "0.95rem" } as any}>ร้านกาแฟและเบเกอรี่</div>
          <div style={{ fontSize: "0.85rem", color: "#4b5563" } as any}>(ระวัง! แม้มีภาษาไทย แต่อยู่ต่ำกว่าภาษาอังกฤษ จะถูกคิดอัตราสูงสุดทันที)</div>
          <div style={{ marginTop: "6px", fontWeight: "bold", color: "#b91c1c" } as any}>อัตราภาษี: นิ่ง 50 บ. / เคลื่อนที่ 52 บ. (ต่อ 500 ตร.ซม.)</div>
        </div>
      </div>

      {/* Exempt Signs & Deadlines */}
      <div className="card">
        <h2>🛡️ ป้ายที่ได้รับยกเว้นไม่ต้องเสียภาษี & กำหนดเวลายื่น</h2>
        <table>
          <thead>
            <tr><th>หัวข้อ</th><th>รายละเอียดสำคัญสำหรับประชาชน</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>ป้ายที่ได้รับยกเว้น</strong></td>
              <td>
                • ป้ายภายในอาคารที่ประกอบการค้า (พื้นที่ไม่เกิน 3 ตร.ม.)<br />
                • ป้ายบนล้อเลื่อน/รถเข็นขายของ<br />
                • ป้ายติดบนสินค้าหรือหีบห่อสินค้า<br />
                • ป้ายงานกิจกรรมชั่วคราว (เช่น งานวัด งานมหรสพ)<br />
                • ป้ายของราชการ วัด โรงเรียน มูลนิธิ
              </td>
            </tr>
            <tr>
              <td><strong>กำหนดยื่นแบบ (ภ.ป.1)</strong></td>
              <td>
                • <strong>ป้ายเดิม:</strong> ยื่นภายในเดือน <strong>มกราคม - มีนาคม</strong> ของทุกปี<br />
                • <strong>ป้ายติดใหม่/แก้ไข:</strong> ยื่นภายใน <strong>15 วัน</strong> นับจากวันติดตั้ง<br />
                • ยื่นที่: สำนักงานเขต (กทม.), เทศบาล หรือ อบต. ในพื้นที่
              </td>
            </tr>
            <tr>
              <td><strong>หากไม่ยื่นตามกำหนด</strong></td>
              <td>มีเงินเพิ่ม 10% ของค่าภาษี (กรณีไม่ยื่นแบบ) และเงินเพิ่ม 2% ต่อเดือนหากชำระล่าช้า</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

  </main>

  {/* Live camera */}
  <div id="cameraModal" className="cam-modal" role="dialog" aria-label="กล้องถ่ายป้าย">
    <div className="cam-stage">
      <video id="camVideo" playsInline muted autoPlay></video>
      <div className="cam-grid"></div>
      <div className="cam-hint">ถ่ายให้เห็น <b>ครบ 4 มุมของป้าย</b> และ <b>วัตถุอ้างอิงที่ติดอยู่บนป้าย</b> • ยืนตรงหน้าป้าย ไม่ซูม</div>
    </div>
    <div className="cam-bar">
      <button className="cam-side" onClick={(e: any) => { w.closeCamera() }}>✖ ยกเลิก</button>
      <button className="cam-shutter" onClick={(e: any) => { w.captureFrame() }} aria-label="ถ่ายภาพ"></button>
      <button className="cam-side" onClick={(e: any) => { w.switchCamera() }}>🔄 สลับกล้อง</button>
    </div>
  </div>

  
  
  
  
  
  <dialog id="installHelp" className="install-help">
    <h2>วิธีติดตั้งแอป</h2>
    <p id="installSteps"></p>
    <form method="dialog"><button>ปิด</button></form>
  </dialog>
    </>
  );
}
