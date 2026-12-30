import { S } from './state';
import { byId } from './dom';
import { setupImageOnCanvas } from './measure';

// =====================================================
//  LIVE CAMERA
// =====================================================
export let camStream = null;
export let camFacing = 'environment';

export async function startStream() {
  stopStream();
  camStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: camFacing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    audio: false
  });
  const v = byId('camVideo');
  v.srcObject = camStream;
  try { await v.play(); } catch (_) {}
}

export function stopStream() {
  if (camStream) {
    camStream.getTracks().forEach(t => t.stop());
    camStream = null;
  }
}

export async function openCamera() {
  // กล้องสดต้องใช้ HTTPS (หรือ localhost) — ถ้าใช้ไม่ได้ให้ใช้กล้องของระบบแทน
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    byId('photoCapture').click();
    return;
  }
  try {
    await startStream();
    byId('cameraModal').classList.add('open');
  } catch (err) {
    stopStream();
    alert('เปิดกล้องในแอปไม่ได้ (' + (err && err.name ? err.name : 'error') + ')\nระบบจะเปิดกล้องของเครื่องแทน');
    byId('photoCapture').click();
  }
}

export function closeCamera() {
  byId('cameraModal').classList.remove('open');
  stopStream();
}

export async function switchCamera() {
  camFacing = camFacing === 'environment' ? 'user' : 'environment';
  try { await startStream(); } catch (_) { camFacing = 'environment'; try { await startStream(); } catch (__) {} }
}

export function captureFrame() {
  const v = byId('camVideo');
  if (!v.videoWidth) return;
  const c = document.createElement('canvas');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  const img = new Image();
  img.onload = () => {
    S.exifFocal = null;
    setupImageOnCanvas(img);
    closeCamera();
    byId('measureStepBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  img.src = c.toDataURL('image/jpeg', 0.92);
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCamera(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) closeCamera(); });
