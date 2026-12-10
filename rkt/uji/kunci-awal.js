// Uji kartu "Pasang dulu kunci AI Gemini" di awal langkah 1: node rkt/uji/kunci-awal.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });
  const galat = [];
  p.on('pageerror', (e) => galat.push(e.message));
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('https://generativelanguage.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'siap' }] } }] }) }));
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  // 1. Belum ada kunci: kartu besar tampil di atas kotak unggah
  cek(await p.isVisible('#ai-awal h3'), 'kartu kunci AI tidak tampil di awal');
  const urut = await p.evaluate(() => { const a = document.getElementById('ai-awal'), u = document.getElementById('unggah-area'); return !!(a.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_FOLLOWING); });
  cek(urut, 'kartu kunci AI tidak berada sebelum kotak unggah');
  // 2. Lewati: menjadi satu baris pengingat, tetap setelah muat ulang
  await p.click('[data-ai-awal="lewati"]');
  cek(await p.isHidden('#ai-awal h3') && await p.isVisible('#ai-awal [data-ai-awal="pasang"]'), 'lewati tidak meringkas kartu');
  await p.reload(); await p.waitForSelector('#langkah button');
  cek(await p.isVisible('#ai-awal.ringkas'), 'pilihan lewati tidak diingat');
  // 3. Pasang: dialog kunci terbuka, simpan kunci → kartu berubah menjadi tanda siap
  await p.click('#ai-awal [data-ai-awal="pasang"]');
  cek(await p.isVisible('#ai-dialog'), 'dialog kunci tidak terbuka');
  await p.fill('#ai-kunci-0', 'AIzaUJIcobaKunciPalsu1234567890');
  await p.click('[data-ai="simpan"][data-i="0"]');
  await p.waitForSelector('#ai-awal.siap', { timeout: 5000 }).catch(() => cek(false, 'kartu tidak menjadi siap setelah kunci tersimpan'));
  // 4. Muat ulang dengan kunci: kartu tidak tampil lagi
  await p.reload(); await p.waitForSelector('#langkah button');
  cek(await p.isHidden('#ai-awal'), 'kartu masih tampil padahal kunci sudah ada');
  cek(!galat.length, 'galat halaman: ' + galat.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK kunci-awal');
})();
