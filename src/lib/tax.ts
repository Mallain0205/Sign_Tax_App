import { S } from './state';
import { byId } from './dom';
import { speak } from './accessibility';
import { switchTab } from './tabs';

// =====================================================
//  TAX CALCULATOR
// =====================================================
export let signList = [];

export function toggleInputUnit(convertExisting = true) {
  const mode = byId('unitMode').value;
  document.querySelectorAll('.unit-label').forEach(el => {
    el.textContent = mode === 'm' ? 'เมตร' : 'เซนติเมตร';
  });
  const wEl = byId('inpWidth');
  const lEl = byId('inpLength');
  if (convertExisting) {
    const w = parseFloat(wEl.value) || 0;
    const l = parseFloat(lEl.value) || 0;
    if (mode === 'cm') {
      wEl.value = Math.round(w * 100);
      lEl.value = Math.round(l * 100);
    } else {
      wEl.value = (w / 100).toFixed(2);
      lEl.value = (l / 100).toFixed(2);
    }
  }
  const step = mode === 'cm' ? '1' : '0.01';
  const min = mode === 'cm' ? '1' : '0.01';
  wEl.step = step; lEl.step = step;
  wEl.min = min; lEl.min = min;
  calculateTax();
}

export function getRate(type, motion) {
  const rates = {
    '1': { static: 5, moving: 10 },
    '2': { static: 26, moving: 52 },
    '3': { static: 50, moving: 52 }
  };
  return rates[type][motion];
}

export function calculateTax() {
  const mode = byId('unitMode').value;
  const rawW = parseFloat(byId('inpWidth').value) || 0;
  const rawL = parseFloat(byId('inpLength').value) || 0;

  const wCm = mode === 'm' ? rawW * 100 : rawW;
  const lCm = mode === 'm' ? rawL * 100 : rawL;
  const wM = wCm / 100;
  const lM = lCm / 100;

  byId('subWidthInfo').textContent = mode === 'm' ? `= ${wCm.toFixed(1)} ซม.` : `= ${wM.toFixed(2)} เมตร`;
  byId('subLengthInfo').textContent = mode === 'm' ? `= ${lCm.toFixed(1)} ซม.` : `= ${lM.toFixed(2)} เมตร`;

  // ป้องกันค่าทศนิยมคลาดเคลื่อน (เช่น 0.29*100)
  const areaSqCm = Math.round(wCm * lCm * 100) / 100;
  const areaSqM = areaSqCm / 10000;

  // เศษเกิน 250 ตร.ซม. นับเป็น 1 หน่วย (500 ตร.ซม.)
  const fullUnits = Math.floor(areaSqCm / 500);
  const remainder = Math.round((areaSqCm - fullUnits * 500) * 100) / 100;
  const roundedUp = remainder > 250;
  const units = roundedUp ? fullUnits + 1 : fullUnits;

  const type = byId('signType').value;
  const motion = byId('motionType').value;
  const quarter = parseFloat(byId('installQuarter').value);
  const rate = getRate(type, motion);

  const rawTax = units * rate * quarter;
  const isMinApplied = rawTax < 200;
  const finalTax = Math.max(200, rawTax);

  byId('outTax').textContent = finalTax.toLocaleString('th-TH', { maximumFractionDigits: 2 });
  byId('outMinBadge').style.display = isMinApplied ? 'block' : 'none';

  byId('outBreakdown').innerHTML = `
    • <strong>ขนาดป้าย:</strong> ${wM.toFixed(2)} × ${lM.toFixed(2)} เมตร (${wCm.toFixed(1)} × ${lCm.toFixed(1)} ซม.)<br>
    • <strong>พื้นที่รวม:</strong> ${areaSqM.toFixed(2)} ตร.ม. (${Math.round(areaSqCm).toLocaleString()} ตร.ซม.)<br>
    • <strong>จำนวนหน่วย (500 ตร.ซม.):</strong> ${fullUnits} หน่วย เศษ ${Math.round(remainder)} ตร.ซม.
      (${roundedUp ? 'เกิน 250 ปัดขึ้น +1 หน่วย' : 'ไม่เกิน 250 ปัดทิ้ง'}) = <strong>${units} หน่วย</strong><br>
    • <strong>อัตราภาษี:</strong> ${rate} บาท / 500 ตร.ซม. × งวดติดตั้ง ${quarter * 100}%
  `;

  return { wM, lM, wCm, lCm, type, motion, quarter, finalTax };
}

export function speakTaxResult() {
  const tax = byId('outTax').textContent;
  const w = byId('inpWidth').value;
  const l = byId('inpLength').value;
  const unit = byId('unitMode').value === 'm' ? 'เมตร' : 'เซนติเมตร';
  speak(`ขนาดป้าย ${w} คูณ ${l} ${unit} ภาษีป้ายที่ต้องชำระโดยประมาณ คือ ${tax} บาท`);
}

export function saveList() {
  try { localStorage.setItem('signList_v1', JSON.stringify(signList)); } catch (_) {}
}
export function loadList() {
  try {
    const raw = localStorage.getItem('signList_v1');
    if (raw) signList = JSON.parse(raw) || [];
  } catch (_) { signList = []; }
  renderSignList();
}

export function addToList() {
  const res: any = calculateTax();
  const nameEl = byId('signName');
  res.name = nameEl.value.trim() || ('ป้ายที่ ' + (signList.length + 1));
  if (S.pendingThumb && S.pendingThumb.url && Math.abs(res.wCm - S.pendingThumb.w) < 1.5 && Math.abs(res.lCm - S.pendingThumb.l) < 1.5) {
    res.thumb = S.pendingThumb.url;
  }
  S.pendingThumb = null;
  nameEl.value = '';
  signList.push(res);
  saveList();
  renderSignList();
  byId('listCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function removeFromList(idx) {
  signList.splice(idx, 1);
  saveList();
  renderSignList();
}

export function clearList() {
  if (!signList.length || !confirm('ล้างรายการป้ายทั้งหมด?')) return;
  signList = [];
  saveList();
  renderSignList();
}

export function esc(t) {
  return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function listTotal() { return signList.reduce((a, b) => a + b.finalTax, 0); }

export function renderSignList() {
  byId('listCount').textContent = signList.length;
  const wrap = byId('signListWrap');
  if (signList.length === 0) {
    wrap.innerHTML = '<p style="color:var(--muted); margin:0;">ยังไม่มีป้ายในรายการ กดปุ่ม "เพิ่มป้ายนี้ลงในรายการรวม" ด้านบนเพื่อรวมยอดหลายป้าย</p>';
    return;
  }
  let html = '<table><thead><tr><th>#</th><th>ป้าย</th><th>ประเภท</th><th>ภาษี (บาท)</th><th class="no-print">ลบ</th></tr></thead><tbody>';
  signList.forEach((item, i) => {
    html += `<tr>
      <td>${i + 1}</td>
      <td><div style="display:flex; gap:8px; align-items:center;">
        ${item.thumb ? `<img class="thumb" src="${item.thumb}" alt="">` : ''}
        <div><strong>${esc(item.name || 'ป้าย')}</strong><br><small>${item.wM.toFixed(2)} × ${item.lM.toFixed(2)} ม.</small></div>
      </div></td>
      <td>ป.${item.type} (${item.motion === 'static' ? 'นิ่ง' : 'วิ่ง'})</td>
      <td><strong>${item.finalTax.toLocaleString('th-TH')}</strong></td>
      <td class="no-print"><button class="btn btn-outline btn-sm" onclick="removeFromList(${i})" aria-label="ลบ">🗑️</button></td>
    </tr>`;
  });
  html += `</tbody></table>
    <div style="margin-top:12px; font-size:1.15rem; font-weight:bold; text-align:right; color:var(--primary);">
      ยอดรวมภาษีทั้งหมด: ${listTotal().toLocaleString('th-TH', { maximumFractionDigits: 2 })} บาท
    </div>`;
  wrap.innerHTML = html;
}

export function summaryText() {
  const lines = ['สรุปภาษีป้าย (ประมาณการ)'];
  signList.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name || 'ป้าย'} — ${it.wM.toFixed(2)}×${it.lM.toFixed(2)} ม. ประเภท ${it.type} (${it.motion === 'static' ? 'นิ่ง' : 'เคลื่อนไหว'}) = ${it.finalTax.toLocaleString('th-TH')} บาท`);
  });
  lines.push(`รวม ${signList.length} ป้าย = ${listTotal().toLocaleString('th-TH', { maximumFractionDigits: 2 })} บาท`);
  return lines.join('\n');
}

export function copySummary() {
  if (!signList.length) { alert('ยังไม่มีป้ายในรายการ'); return; }
  const t = summaryText();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(() => alert('คัดลอกสรุปแล้ว'), () => prompt('คัดลอกข้อความนี้:', t));
  } else {
    prompt('คัดลอกข้อความนี้:', t);
  }
}

export function printList() {
  if (!signList.length) { alert('ยังไม่มีป้ายในรายการ'); return; }
  document.body.classList.add('print-list');
  window.print();
}
window.addEventListener('afterprint', () => document.body.classList.remove('print-list'));

// =====================================================
//  PUBLIC GUIDE WIZARD
// =====================================================
export function runWizard() {
  const q1 = byId('wizQ1').value;
  const q2Wrap = byId('wizQ2Wrap');
  const q2 = byId('wizQ2').value;
  const q3 = byId('wizQ3').value;

  q2Wrap.style.display = (q1 === 'mixed') ? 'block' : 'none';

  let type = '1';
  let title = '';
  if (q1 === 'thai_only') {
    type = '1';
    title = 'ป้ายประเภทที่ 1 (อักษรไทยล้วน)';
  } else if (q1 === 'no_thai') {
    type = '3';
    title = 'ป้ายประเภทที่ 3 (ไม่มีอักษรไทย)';
  } else {
    if (q2 === 'top') {
      type = '2';
      title = 'ป้ายประเภทที่ 2 (อักษรไทยปนต่างประเทศ/ภาพ โดยไทยอยู่บน)';
    } else {
      type = '3';
      title = 'ป้ายประเภทที่ 3 (มีอักษรไทยอยู่ใต้/ต่ำกว่าภาษาต่างประเทศ)';
    }
  }

  const rate = getRate(type, q3);
  byId('wizResult').innerHTML = `
    <strong>✅ ผลการวิเคราะห์ป้ายของคุณ:</strong><br>
    <span style="font-size:1.15rem; font-weight:bold; color:var(--primary);">${title}</span><br>
    อัตราภาษี: <strong>${rate} บาท ต่อ 500 ตร.ซม.</strong> (ขั้นต่ำ 200 บาท/ป้าย)<br><br>
    <button class="btn btn-primary btn-sm" onclick="applyWizard('${type}', '${q3}')">➡️ ใช้ประเภทนี้นำไปคำนวณภาษีเลย</button>
  `;
}

export function applyWizard(type, motion) {
  byId('signType').value = type;
  byId('motionType').value = motion;
  calculateTax();
  switchTab('calc', document.querySelectorAll('.tab-btn')[1]);
}

// Init
toggleInputUnit(false);
