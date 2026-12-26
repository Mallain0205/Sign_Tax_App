// =====================================================
//  LIVE CAMERA
// =====================================================
let camStream = null;
let camFacing = 'environment';

async function startStream() {
  stopStream();
  camStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: camFacing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    audio: false
  });
  const v = document.getElementById('camVideo');
  v.srcObject = camStream;
  try { await v.play(); } catch (_) {}
}

function stopStream() {
  if (camStream) {
    camStream.getTracks().forEach(t => t.stop());
    camStream = null;
  }
}

async function openCamera() {
  // กล้องสดต้องใช้ HTTPS (หรือ localhost) — ถ้าใช้ไม่ได้ให้ใช้กล้องของระบบแทน
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    document.getElementById('photoCapture').click();
    return;
  }
  try {
    await startStream();
    document.getElementById('cameraModal').classList.add('open');
  } catch (err) {
    stopStream();
    alert('เปิดกล้องในแอปไม่ได้ (' + (err && err.name ? err.name : 'error') + ')\nระบบจะเปิดกล้องของเครื่องแทน');
    document.getElementById('photoCapture').click();
  }
}

function closeCamera() {
  document.getElementById('cameraModal').classList.remove('open');
  stopStream();
}

async function switchCamera() {
  camFacing = camFacing === 'environment' ? 'user' : 'environment';
  try { await startStream(); } catch (_) { camFacing = 'environment'; try { await startStream(); } catch (__) {} }
}

function captureFrame() {
  const v = document.getElementById('camVideo');
  if (!v.videoWidth) return;
  const c = document.createElement('canvas');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  const img = new Image();
  img.onload = () => {
    exifFocal = null;
    setupImageOnCanvas(img);
    closeCamera();
    document.getElementById('measureStepBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  img.src = c.toDataURL('image/jpeg', 0.92);
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCamera(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) closeCamera(); });

// =====================================================
//  MEASUREMENT (photo + reference object)
// =====================================================
const canvas = document.getElementById('measureCanvas');
const ctx = canvas.getContext('2d');
let imgObj = null;
let points = [];
let dragIdx = -1;
let lastResult = null;
let measuredW_cm = 0;   // ความกว้าง(สูง) แนวตั้ง
let measuredL_cm = 0;   // ความยาว แนวนอน

const MODES = {
  noref: {
    groups: [
      { name: 'ป้าย', cname: 'สีเขียว', short: 'ป้าย', color: '#22c55e', poly: true,
        labels: ['ซ้ายบน', 'ขวาบน', 'ขวาล่าง', 'ซ้ายล่าง'] }
    ]
  },
  quad: {
    groups: [
      { name: 'วัตถุอ้างอิง', cname: 'สีเหลือง', short: 'อ้างอิง', color: '#facc15', poly: true,
        labels: ['ซ้ายบน', 'ขวาบน', 'ขวาล่าง', 'ซ้ายล่าง'] },
      { name: 'ป้าย', cname: 'สีเขียว', short: 'ป้าย', color: '#22c55e', poly: true,
        labels: ['ซ้ายบน', 'ขวาบน', 'ขวาล่าง', 'ซ้ายล่าง'] }
    ]
  },
  line: {
    groups: [
      { name: 'ด้านแนวนอนของวัตถุอ้างอิง', cname: 'สีเหลือง', short: 'อ้างอิง', color: '#facc15', labels: ['จุดต้น', 'จุดปลาย'] },
      { name: 'ความกว้าง/สูงของป้าย (แนวตั้ง)', cname: 'สีเขียว', short: 'สูง', color: '#22c55e', labels: ['ขอบบน', 'ขอบล่าง'] },
      { name: 'ความยาวของป้าย (แนวนอน)', cname: 'สีฟ้า', short: 'ยาว', color: '#38bdf8', labels: ['ขอบซ้าย', 'ขอบขวา'] }
    ]
  }
};
