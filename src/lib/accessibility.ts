import { byId } from './dom';

// ---------- Accessibility (Font, Contrast, TTS) ----------
export function setFontSize(size, btn) {
  document.body.classList.remove('font-large', 'font-xlarge');
  if (size === 'large') document.body.classList.add('font-large');
  if (size === 'xlarge') document.body.classList.add('font-xlarge');
  document.querySelectorAll('.a11y-btn[data-font]').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

export function toggleContrast(btn) {
  document.body.classList.toggle('high-contrast');
  btn.classList.toggle('active');
}

export function speak(text) {
  if (!('speechSynthesis' in window)) {
    alert('เบราว์เซอร์นี้ไม่รองรับระบบอ่านออกเสียง');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'th-TH';
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

export function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
