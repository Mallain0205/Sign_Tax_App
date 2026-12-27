// ---------- ติดตั้งเป็นแอป (PWA) ----------
(function () {
  const btn = document.getElementById('installBtn');
  const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (installed) return;
  btn.hidden = false;

  let promptEvent = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    promptEvent = e;
  });
  window.addEventListener('appinstalled', () => { btn.hidden = true; });

  function steps() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (/ Line\/|FBAN|FBAV|Instagram/.test(ua)) return 'เปิดลิงก์นี้ใน Chrome หรือ Safari ก่อน\n(ใช้เมนู "เปิดในเบราว์เซอร์")';
    if (ios) return '1. แตะปุ่มแชร์ของเบราว์เซอร์\n2. เลือก "เพิ่มไปยังหน้าจอโฮม"\n3. แตะ "เพิ่ม"\n\nถ้าไม่พบ ให้เปิดใน Safari';
    if (/Android/.test(ua)) return 'เปิดเมนู ⋮ แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"';
    return 'Chrome / Edge: กดไอคอนติดตั้งในแถบที่อยู่\nSafari บน Mac: File > Add to Dock\nFirefox: อาจติดตั้งไม่ได้ ให้บุ๊กมาร์กไว้หรือใช้ Chrome';
  }

  btn.addEventListener('click', async () => {
    if (promptEvent) {
      promptEvent.prompt();
      await promptEvent.userChoice;
      promptEvent = null;
      return;
    }
    document.getElementById('installSteps').textContent = steps();
    document.getElementById('installHelp').showModal();
  });
})();
