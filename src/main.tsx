import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// วาดหน้าจอให้เสร็จก่อน แล้วค่อยโหลดโค้ดที่อ้างถึง element
flushSync(() => createRoot(document.getElementById('root')!).render(<App />));

async function start() {
  const modules = await Promise.all([
    import('./lib/accessibility'),
    import('./lib/tabs'),
    import('./lib/camera'),
    import('./lib/measure'),
    import('./lib/tax')
  ]);
  // ปุ่มในหน้าจอเรียกฟังก์ชันผ่าน window
  Object.assign(window, ...modules);
  await import('./lib/install');
  const w = window as any;
  w.runWizard();
  w.loadList();
  w.onModeChange();
  if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
}
start();
