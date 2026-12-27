// เซิร์ฟเวอร์สำหรับพัฒนา: npm start
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const port = process.env.PORT || 8000;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

http.createServer((req, res) => {
  let file;
  try { file = path.join(root, decodeURIComponent(req.url.split('?')[0])); } catch (_) { file = ''; }
  if (file.endsWith(path.sep)) file += 'index.html';
  if (!file.startsWith(root + path.sep) || file.includes(path.sep + '.')) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': (types[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    res.end(data);
  });
}).listen(port, 'localhost', () => console.log(`เปิด http://localhost:${port}  (หยุดด้วย Ctrl+C)`));
