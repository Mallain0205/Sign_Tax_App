function getMode() { return document.getElementById('measureMode').value; }

function flatSteps() {
  const out = [];
  MODES[getMode()].groups.forEach((g, gi) => {
    g.labels.forEach((l, li) => out.push({ g: gi, li, color: g.color, label: g.short + ' ' + l, hint: l }));
  });
  return out;
}
function totalPoints() { return flatSteps().length; }

function getRef() {
  const val = document.getElementById('refPreset').value;
  if (val === 'custom') {
    return {
      w: parseFloat(document.getElementById('customRefW').value) || 100,
      h: parseFloat(document.getElementById('customRefH').value) || 50
    };
  }
  const [w, h] = val.split(',').map(parseFloat);
  return { w, h };
}

function onModeChange() {
  const m = getMode();
  document.getElementById('refBlock').style.display = (m === 'noref') ? 'none' : 'block';
  document.getElementById('distBlock').style.display = (m === 'noref') ? 'block' : 'none';
  onDistChange();
  updateFocalInfo(false);
  resetMeasurement();
}

// ----- ระยะที่ยืน / เลนส์ (โหมดไม่ใช้วัตถุอ้างอิง) -----
let exifFocal = null;

function getDistanceM() {
  const v = parseFloat(document.getElementById('distVal').value) || 0;
  if (document.getElementById('distUnit').value === 'step') {
    return v * (parseFloat(document.getElementById('stepLen').value) || 0.7);
  }
  return v;
}

function onDistChange() {
  document.getElementById('stepLenWrap').style.display = document.getElementById('distUnit').value === 'step' ? 'block' : 'none';
  document.getElementById('distInfo').textContent = `= ${getDistanceM().toFixed(2)} เมตร`;
  if (imgObj && getMode() === 'noref' && points.length === totalPoints()) computeMeasurement();
}

function getFocal35() {
  const v = document.getElementById('lensSel').value;
  if (v === 'auto') return exifFocal || 26;
  if (v === 'custom') return parseFloat(document.getElementById('customFocal').value) || 26;
  return parseFloat(v);
}

function updateFocalInfo(recompute) {
  const v = document.getElementById('lensSel').value;
  document.getElementById('customFocalWrap').style.display = v === 'custom' ? 'block' : 'none';
  let t = `ใช้เลนส์ ≈ ${getFocal35()} มม. (เทียบฟิล์ม 35 มม.)`;
  if (v === 'auto') t = exifFocal ? `ตรวจพบจากรูป: ≈ ${exifFocal} มม.` : 'ไม่พบข้อมูลเลนส์ในรูป ใช้ค่ากล้องหลักทั่วไป ≈ 26 มม.';
  document.getElementById('focalInfo').textContent = t;
  if (recompute && imgObj && getMode() === 'noref' && points.length === totalPoints()) computeMeasurement();
}

// อ่านทางยาวโฟกัสเทียบ 35 มม. จาก EXIF ของไฟล์ JPEG (ถ้ามี)
function readExifFocal35(buf) {
  try {
    const dv = new DataView(buf);
    if (dv.getUint16(0) !== 0xFFD8) return null;
    let off = 2;
    while (off < dv.byteLength - 10) {
      const marker = dv.getUint16(off);
      const len = dv.getUint16(off + 2);
      if (marker === 0xFFE1 && dv.getUint32(off + 4) === 0x45786966) {
        const t = off + 10;
        const le = dv.getUint16(t) === 0x4949;
        const g16 = o => dv.getUint16(o, le), g32 = o => dv.getUint32(o, le);
        const find = (ifd, tag) => {
          const n = g16(ifd);
          for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (g16(e) === tag) return e; }
          return null;
        };
        const ifd0 = t + g32(t + 4);
        const ep = find(ifd0, 0x8769);
        if (ep === null) return null;
        const ex = t + g32(ep + 8);
        const e = find(ex, 0xA405);
        if (e === null) return null;
        const v = g16(e + 8);
        return v > 0 && v < 400 ? v : null;
      }
      if ((marker & 0xFF00) !== 0xFF00) break;
      off += 2 + len;
    }
  } catch (_) {}
  return null;
}

function onRefPresetChange() {
  const val = document.getElementById('refPreset').value;
  document.getElementById('customRefWrap').style.display = (val === 'custom') ? 'block' : 'none';
  updateStepText();
  if (imgObj && points.length === totalPoints()) computeMeasurement();
}

function loadPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  const reader = new FileReader();
  reader.onload = function (e) {
    exifFocal = readExifFocal35(e.target.result);
    const img = new Image();
    img.onload = function () { setupImageOnCanvas(img); };
    img.onerror = function () { alert('เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์ภาพ JPG/PNG'); };
    img.src = URL.createObjectURL(file);
  };
  reader.readAsArrayBuffer(file);
}

// ภาพตัวอย่าง: ป้ายจริง 1.50 × 0.75 ม. + A4 (29.7×21 ซม.) ในมาตราส่วน 0.25 ซม./พิกเซล
function loadSampleSign() {
  const off = document.createElement('canvas');
  off.width = 800;
  off.height = 500;
  const o = off.getContext('2d');

  o.fillStyle = '#cbd5e1';
  o.fillRect(0, 0, 800, 500);

  // Signboard 600x300 px = 150 x 75 cm
  o.fillStyle = '#0f4c81';
  o.fillRect(100, 70, 600, 300);
  o.strokeStyle = '#ffffff';
  o.lineWidth = 6;
  o.strokeRect(108, 78, 584, 284);

  o.fillStyle = '#ffffff';
  o.font = 'bold 42px sans-serif';
  o.textAlign = 'center';
  o.fillText('ร้านกาแฟบ้านสวน', 400, 195);
  o.fillStyle = '#fde047';
  o.font = 'bold 28px sans-serif';
  o.fillText('BAAN SUAN COFFEE', 400, 260);

  // A4 landscape reference 119 x 84 px = 29.7 x 21 cm
  o.fillStyle = '#ffffff';
  o.fillRect(340, 392, 119, 84);
  o.strokeStyle = '#334155';
  o.lineWidth = 2;
  o.strokeRect(340, 392, 119, 84);
  o.fillStyle = '#111827';
  o.font = 'bold 16px sans-serif';
  o.fillText('A4', 400, 430);
  o.font = '11px sans-serif';
  o.fillText('29.7 × 21 ซม.', 400, 450);

  document.getElementById('refPreset').value = '29.7,21';
  exifFocal = null;
  document.getElementById('lensSel').value = 'auto';
  document.getElementById('distUnit').value = 'm';
  document.getElementById('distVal').value = '1.49';  // ระยะที่ทำให้ภาพตัวอย่าง (ป้าย 1.50 ม.) ตรงกับเลนส์ 26 มม.
  onDistChange();
  onRefPresetChange();

  const img = new Image();
  img.onload = () => setupImageOnCanvas(img);
  img.src = off.toDataURL();
}

function setupImageOnCanvas(img) {
  imgObj = img;
  updateFocalInfo(false);
  document.getElementById('canvasPlaceholder').style.display = 'none';
  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  resetMeasurement();
}

function hideResult() {
  lastResult = null;
  measuredW_cm = 0;
  measuredL_cm = 0;
  document.getElementById('measuredSummary').style.display = 'none';
}

function resetMeasurement() {
  points = [];
  dragIdx = -1;
  hideResult();
  updateStepText();
  redrawCanvas();
}

function undoLastPoint() {
  if (points.length > 0) {
    points.pop();
    hideResult();
    updateStepText();
    redrawCanvas();
  }
}

function updateStepText() {
  const box = document.getElementById('measureStepText');
  if (!imgObj) {
    box.textContent = 'ขั้นตอนปัจจุบัน: กรุณาถ่ายภาพหรือเลือกรูปป้ายก่อนเริ่มวัด (หรือกด "ลองใช้ภาพตัวอย่าง")';
    return;
  }
  const groups = MODES[getMode()].groups;
  const steps = flatSteps();
  const n = points.length;
  if (n >= steps.length) {
    box.textContent = '✅ วัดครบแล้ว! ตรวจสอบขนาดด้านล่าง หากจุดไม่ตรงมุม แตะที่จุดแล้วลากปรับได้';
    return;
  }
  const s = steps[n];
  const g = groups[s.g];
  const countInGroup = g.labels.length;
  let extra = '';
  if (getMode() === 'line' && s.g === 0) extra = ` (ด้านนี้ยาว ${getRef().w} ซม.)`;
  box.textContent = `ขั้นตอน ${s.g + 1}/${groups.length} (${g.cname}): แตะ "${s.hint}" ของ${g.name}${extra} — จุดที่ ${s.li + 1}/${countInGroup}`;
}

// ----- pointer handling (tap = add, drag = adjust, with magnifier) -----
function cssScale() {
  const rect = canvas.getBoundingClientRect();
  return rect.width ? canvas.width / rect.width : 1;
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function getCanvasPoint(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: clamp((evt.clientX - rect.left) * (canvas.width / rect.width), 0, canvas.width),
    y: clamp((evt.clientY - rect.top) * (canvas.height / rect.height), 0, canvas.height)
  };
}

canvas.addEventListener('pointerdown', function (e) {
  if (!imgObj) return;
  e.preventDefault();
  const p = getCanvasPoint(e);
  const k = cssScale();
  let idx = -1, best = 30 * k;
  points.forEach((q, i) => { const d = dist(p, q); if (d < best) { best = d; idx = i; } });
  if (idx < 0) {
    if (points.length >= totalPoints()) return;
    points.push(p);
    idx = points.length - 1;
  }
  dragIdx = idx;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  hideResult();
  updateStepText();
  redrawCanvas();
});

canvas.addEventListener('pointermove', function (e) {
  if (dragIdx < 0) return;
  e.preventDefault();
  points[dragIdx] = getCanvasPoint(e);
  redrawCanvas();
});

function endDrag() {
  if (dragIdx < 0) return;
  dragIdx = -1;
  updateStepText();
  redrawCanvas();
  if (points.length === totalPoints()) computeMeasurement();
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

// ----- drawing -----
function drawTag(text, x, y, color, k) {
  ctx.font = `bold ${13 * k}px sans-serif`;
  const w = ctx.measureText(text).width + 12 * k;
  const h = 22 * k;
  const rx = clamp(x - w / 2, 2, canvas.width - w - 2);
  const ry = clamp(y - h / 2, 2, canvas.height - h - 2);
  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.fillRect(rx, ry, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5 * k;
  ctx.strokeRect(rx, ry, w, h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rx + w / 2, ry + h / 2 + 1 * k);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'start';
}

function drawLoupe(p, k) {
  const R = 62 * k;
  const zoom = 3;
  let cx = clamp(p.x, R + 4, canvas.width - R - 4);
  let cy = p.y - R * 1.7;
  if (cy - R < 4) cy = p.y + R * 1.7;
  cy = clamp(cy, R + 4, canvas.height - R - 4);
  const sc = imgObj.width / canvas.width;
  const half = (R / zoom) * sc;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#000';
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.drawImage(imgObj, p.x * sc - half, p.y * sc - half, 2 * half, 2 * half, cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3 * k;
  ctx.stroke();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.5 * k;
  ctx.beginPath();
  ctx.moveTo(cx - R * 0.5, cy); ctx.lineTo(cx + R * 0.5, cy);
  ctx.moveTo(cx, cy - R * 0.5); ctx.lineTo(cx, cy + R * 0.5);
  ctx.stroke();
}

function redrawCanvas(forSave = false) {
  if (!imgObj) return;
  const k = forSave ? Math.max(1, canvas.width / 900) : cssScale();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imgObj, 0, 0, canvas.width, canvas.height);

  const groups = MODES[getMode()].groups;
  const steps = flatSteps();

  // group outlines
  let offset = 0;
  groups.forEach(g => {
    const n = g.labels.length;
    const pts = points.slice(offset, offset + n);
    offset += n;
    if (pts.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      const closed = g.poly && pts.length === n;
      if (closed) {
        ctx.closePath();
        ctx.fillStyle = g.color + '33';
        ctx.fill();
      }
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 3 * k;
      ctx.stroke();
    }
  });

  // dimension tags
  if (lastResult) {
    if (lastResult.mode !== 'line') {
      const base = lastResult.mode === 'quad' ? 4 : 0;
      const s = points.slice(base, base + 4);
      drawTag(`${(measuredL_cm / 100).toFixed(2)} ม.`, (s[0].x + s[1].x) / 2, (s[0].y + s[1].y) / 2, '#22c55e', k);
      drawTag(`${(measuredW_cm / 100).toFixed(2)} ม.`, (s[0].x + s[3].x) / 2, (s[0].y + s[3].y) / 2, '#22c55e', k);
    } else {
      drawTag(`${(measuredW_cm / 100).toFixed(2)} ม.`, (points[2].x + points[3].x) / 2, (points[2].y + points[3].y) / 2, '#22c55e', k);
      drawTag(`${(measuredL_cm / 100).toFixed(2)} ม.`, (points[4].x + points[5].x) / 2, (points[4].y + points[5].y) / 2, '#38bdf8', k);
    }
  }

  // points + labels
  points.forEach((pt, idx) => {
    const st = steps[idx];
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 7 * k, 0, Math.PI * 2);
    ctx.fillStyle = st.color;
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2 * k;
    ctx.stroke();

    if (!forSave) {
      ctx.font = `bold ${11 * k}px sans-serif`;
      const tw = ctx.measureText(st.label).width + 8 * k;
      const lx = clamp(pt.x + 9 * k, 0, canvas.width - tw);
      const ly = clamp(pt.y - 20 * k, 0, canvas.height - 18 * k);
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(lx, ly, tw, 18 * k);
      ctx.fillStyle = '#fff';
      ctx.fillText(st.label, lx + 4 * k, ly + 13 * k);
    }
  });

  if (dragIdx >= 0 && !forSave) drawLoupe(points[dragIdx], k);

  if (forSave && lastResult) {
    const bh = 46 * k;
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(0, canvas.height - bh, canvas.width, bh);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${16 * k}px sans-serif`;
    ctx.textAlign = 'center';
    const area = (measuredW_cm / 100) * (measuredL_cm / 100);
    ctx.fillText(`ป้าย ${(measuredW_cm / 100).toFixed(2)} × ${(measuredL_cm / 100).toFixed(2)} ม. | พื้นที่ ${area.toFixed(2)} ตร.ม. (ค่าประมาณ)`, canvas.width / 2, canvas.height - bh / 2 + 6 * k);
    ctx.textAlign = 'start';
  }
}

// =====================================================
//  GEOMETRY
// =====================================================
function dist(p1, p2) { return Math.hypot(p2.x - p1.x, p2.y - p1.y); }

// Gaussian elimination (partial pivoting). Returns null if singular.
function gaussSolve(A, b) {
  const n = b.length;
  const M = A.map((row, i) => row.concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-12) return null;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j];
    x[r] = s / M[r][r];
  }
  return x;
}

// Homography mapping src[i] -> dst[i] (4 point pairs)
function solveHomography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = gaussSolve(A, b);
  return h ? h.concat([1]) : null;
}

function applyH(h, p) {
  const d = h[6] * p.x + h[7] * p.y + h[8];
  return { x: (h[0] * p.x + h[1] * p.y + h[2]) / d, y: (h[3] * p.x + h[4] * p.y + h[5]) / d };
}

// true if 4 points (in order) form a convex quadrilateral
function isConvexQuad(p) {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = p[i], b = p[(i + 1) % 4], c = p[(i + 2) % 4];
    const cr = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cr) < 1e-6) return false;
    const s = cr > 0 ? 1 : -1;
    if (sign === 0) sign = s; else if (s !== sign) return false;
  }
  return true;
}

function computeMeasurement() {
  const warns = [];
  const mode = getMode();
  const ref = getRef();

  if (mode === 'noref') {
    // ใช้ pinhole camera model: ทราบเลนส์ (f) + ระยะถึงกลางป้าย (D) → ขนาดจริงของสี่เหลี่ยม
    const D = getDistanceM();
    if (D < 0.3) { alert('กรุณาระบุระยะที่ยืนห่างจากป้ายให้ถูกต้อง'); return; }
    const sp = points.slice(0, 4);
    if (!isConvexQuad(sp)) warns.push('จุดของป้ายเรียงไม่ถูกต้อง ให้แตะตามลำดับ ซ้ายบน → ขวาบน → ขวาล่าง → ซ้ายล่าง');
    const f = getFocal35() / 35 * Math.max(canvas.width, canvas.height);
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const q = sp.map(p => ({ x: (p.x - cx) / f, y: (p.y - cy) / f }));
    const unit = [{ x: -0.5, y: -0.5 }, { x: 0.5, y: -0.5 }, { x: 0.5, y: 0.5 }, { x: -0.5, y: 0.5 }];
    const H = solveHomography(unit, q);
    if (!H) { alert('คำนวณไม่ได้ กรุณาแตะ 4 มุมของป้ายใหม่'); return; }
    const col = c => [H[c], H[3 + c], H[6 + c]];
    const nrm = v => Math.hypot(v[0], v[1], v[2]);
    const a1 = col(0), a2 = col(1), a3 = col(2);
    measuredL_cm = D * 100 * nrm(a1) / nrm(a3);
    measuredW_cm = D * 100 * nrm(a2) / nrm(a3);
    const orth = Math.abs(a1[0] * a2[0] + a1[1] * a2[1] + a1[2] * a2[2]) / (nrm(a1) * nrm(a2));
    if (orth > 0.15) warns.push('รูปทรงที่แตะไม่ตรงกับเลนส์/ระยะที่ระบุ ลองตรวจว่าเลือกเลนส์ถูกต้อง แตะมุมให้ตรง และไม่ใช้ซูมดิจิทัล');
    warns.push(`คำนวณจากระยะ ${D.toFixed(2)} ม. เลนส์ ≈ ${getFocal35()} มม. — ค่าประมาณ ±5–10% หากต้องการแม่นยำกว่าให้ใช้โหมดวัตถุอ้างอิง`);
    if (!isFinite(measuredW_cm) || !isFinite(measuredL_cm)) { alert('คำนวณไม่ได้ กรุณาวัดใหม่'); return; }
  } else if (mode === 'line') {
    const refPx = dist(points[0], points[1]);
    if (refPx < 2) { alert('จุดอ้างอิงใกล้กันเกินไป กรุณาวัดใหม่'); return; }
    const cmPerPx = ref.w / refPx;
    measuredW_cm = dist(points[2], points[3]) * cmPerPx;
    measuredL_cm = dist(points[4], points[5]) * cmPerPx;
    warns.push('โหมดง่ายใช้ได้ดีเมื่อถ่ายตรงหน้าป้าย หากภาพเอียง ค่าอาจคลาดเคลื่อน — ลองโหมด "แก้มุมเอียง"');
    const signLen = Math.max(dist(points[2], points[3]), dist(points[4], points[5]));
    if (refPx / signLen < 0.1) warns.push('วัตถุอ้างอิงเล็กมากเมื่อเทียบกับป้าย ความคลาดเคลื่อนอาจสูง ควรใช้ของอ้างอิงที่ใหญ่ขึ้น');
  } else {
    const ns = Math.max(canvas.width, canvas.height);
    const refPts = points.slice(0, 4);
    const signPts = points.slice(4, 8);
    if (!isConvexQuad(refPts)) { warns.push('จุดของวัตถุอ้างอิงเรียงไม่ถูกต้อง ให้แตะตามลำดับ ซ้ายบน → ขวาบน → ขวาล่าง → ซ้ายล่าง'); }
    if (!isConvexQuad(signPts)) { warns.push('จุดของป้ายเรียงไม่ถูกต้อง ให้แตะตามลำดับ ซ้ายบน → ขวาบน → ขวาล่าง → ซ้ายล่าง'); }

    const src = refPts.map(p => ({ x: p.x / ns, y: p.y / ns }));
    const dst = [{ x: 0, y: 0 }, { x: ref.w, y: 0 }, { x: ref.w, y: ref.h }, { x: 0, y: ref.h }];
    const H = solveHomography(src, dst);
    if (!H) { alert('คำนวณไม่ได้ กรุณาแตะ 4 มุมของวัตถุอ้างอิงใหม่ให้ครบและไม่อยู่ในแนวเดียวกัน'); return; }

    const s = signPts.map(p => applyH(H, { x: p.x / ns, y: p.y / ns }));
    const top = dist(s[0], s[1]), bottom = dist(s[3], s[2]);
    const left = dist(s[0], s[3]), right = dist(s[1], s[2]);
    measuredL_cm = (top + bottom) / 2;
    measuredW_cm = (left + right) / 2;

    if (Math.abs(top - bottom) / Math.max(top, bottom) > 0.12 || Math.abs(left - right) / Math.max(left, right) > 0.12) {
      warns.push('ด้านตรงข้ามของป้ายยาวไม่เท่ากันมาก อาจแตะมุมไม่ตรง หรือป้ายไม่อยู่ระนาบเดียวกับวัตถุอ้างอิง');
    }
    const diag = pts => Math.hypot(Math.max(...pts.map(p => p.x)) - Math.min(...pts.map(p => p.x)), Math.max(...pts.map(p => p.y)) - Math.min(...pts.map(p => p.y)));
    if (diag(refPts) / diag(signPts) < 0.1) warns.push('วัตถุอ้างอิงเล็กมากเมื่อเทียบกับป้าย ความคลาดเคลื่อนอาจสูง ควรใช้ของอ้างอิงที่ใหญ่ขึ้น (เช่น A3)');
    if (!isFinite(measuredW_cm) || !isFinite(measuredL_cm)) { alert('คำนวณไม่ได้ กรุณาวัดใหม่'); return; }
  }

  lastResult = { mode };
  showResult(warns);
  redrawCanvas();
}

function showResult(warns) {
  const wM = measuredW_cm / 100;
  const lM = measuredL_cm / 100;
  document.getElementById('resWidthM').textContent = wM.toFixed(2);
  document.getElementById('resWidthCm').textContent = measuredW_cm.toFixed(1);
  document.getElementById('resLengthM').textContent = lM.toFixed(2);
  document.getElementById('resLengthCm').textContent = measuredL_cm.toFixed(1);
  document.getElementById('resAreaSqM').textContent = (wM * lM).toFixed(2);
  document.getElementById('resAreaSqCm').textContent = Math.round(measuredW_cm * measuredL_cm).toLocaleString();
  const wb = document.getElementById('measureWarn');
  if (warns.length) {
    wb.innerHTML = '⚠️ <ul>' + warns.map(w => `<li>${w}</li>`).join('') + '</ul>';
    wb.style.display = 'block';
  } else {
    wb.style.display = 'none';
  }
  const box = document.getElementById('measuredSummary');
  const wasHidden = box.style.display === 'none';
  box.style.display = 'block';
  if (wasHidden) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function saveAnnotated() {
  if (!imgObj || !lastResult) return;
  redrawCanvas(true);
  const a = document.createElement('a');
  a.download = 'sign-measure-' + Date.now() + '.png';
  a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a);
  a.click();
  a.remove();
  redrawCanvas();
}

let pendingThumb = null;

function makeThumb() {
  try {
    redrawCanvas(true);
    const t = document.createElement('canvas');
    t.width = 180;
    t.height = Math.max(1, Math.round(180 * canvas.height / canvas.width));
    t.getContext('2d').drawImage(canvas, 0, 0, t.width, t.height);
    redrawCanvas();
    return t.toDataURL('image/jpeg', 0.6);
  } catch (_) { redrawCanvas(); return null; }
}

function sendMeasuredToCalc() {
  pendingThumb = { url: makeThumb(), w: measuredW_cm, l: measuredL_cm };
  document.getElementById('unitMode').value = 'm';
  toggleInputUnit(false);
  document.getElementById('inpWidth').value = (measuredW_cm / 100).toFixed(2);
  document.getElementById('inpLength').value = (measuredL_cm / 100).toFixed(2);
  calculateTax();
  switchTab('calc', document.querySelectorAll('.tab-btn')[1]);
}
