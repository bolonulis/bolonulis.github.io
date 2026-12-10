// Uji perkiraan pagu BOS dari jumlah murid dan tombol 🚪 Selesai (mode tanpa akun): node rkt/uji/selesai-pagu.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const galat = [];
  p.on('pageerror', (e) => galat.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('https://**', (r) => r.abort());
  await p.goto('http://localhost:8765/rkt/');
  await p.waitForSelector('#pilih-cara:not([hidden])');
  await p.click('#pc-tanpa');
  await p.waitForSelector('#langkah button');
  // data contoh, lalu jadikan pekerjaan biasa dengan alokasi kosong
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])');
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '150000000', 'alokasi contoh tertimpa perkiraan');
  await p.fill('#p-alokasi', ''); await p.press('#p-alokasi', 'Tab');
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '136500000', 'kosongkan alokasi tidak dihitung dari 150 murid: ' + await p.evaluate(() => RKT.S().profil.alokasi));
  await p.fill('#p-murid', '151'); await p.press('#p-murid', 'Tab');
  let P = await p.evaluate(() => RKT.S().profil);
  cek(P.alokasi === '137410000' && P.alokasiOto, 'perkiraan pagu salah: ' + P.alokasi);
  cek((await p.inputValue('#p-alokasi')) === '137410000', 'kotak alokasi tidak terisi');
  cek(/151 murid × Rp910\.000/.test(await p.textContent('[data-pagu-teks]')), 'keterangan perkiraan tidak tampil');
  await p.fill('[data-p="satuanBos"]', '1000000'); await p.press('[data-p="satuanBos"]', 'Tab');
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '151000000', 'satuan biaya tidak dipakai');
  await p.fill('#p-alokasi', '140.000.000'); await p.press('#p-alokasi', 'Tab');
  P = await p.evaluate(() => RKT.S().profil);
  cek(P.alokasi === '140000000' && !P.alokasiOto, 'angka sekolah tidak tersimpan: ' + P.alokasi);
  await p.fill('#p-murid', '160'); await p.press('#p-murid', 'Tab');
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '140000000', 'angka sekolah tertimpa perkiraan');
  await p.fill('#p-alokasi', ''); await p.press('#p-alokasi', 'Tab');
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '160000000', 'kotak dikosongkan tidak dihitung ulang');

  // 🚪 Selesai
  const tombol = p.locator('[data-selesai]:visible').first();
  cek(await p.locator('#menu-lain [data-selesai]').isVisible(), 'tombol Selesai tidak tampil di menu kiri (laptop)');
  await p.setViewportSize({ width: 390, height: 800 });
  cek(await p.locator('header [data-selesai]').isVisible(), 'tombol Selesai tidak tampil di kepala (HP)');
  await p.setViewportSize({ width: 1280, height: 900 });
  await tombol.click();
  cek(await p.locator('#selesai-dialog').isVisible(), 'dialog Selesai tidak terbuka');
  cek(await p.locator('[data-sl="hapus"]').isDisabled(), 'tombol hapus aktif sebelum centang');
  await p.click('[data-sl="batal"]');
  // kembali ke halaman pembuka: data tetap ada
  await tombol.click(); await p.click('[data-sl="awal"]');
  await p.waitForSelector('#pilih-cara:not([hidden])');
  cek(await p.evaluate(() => !!localStorage.getItem('rkt-pbd-v3')), 'data hilang saat kembali ke halaman pembuka');
  await p.click('#pc-tanpa'); await p.waitForSelector('#langkah button');
  // hapus dari perangkat
  await p.evaluate(() => localStorage.setItem('gemini-kunci', 'palsu'));
  await p.locator('[data-selesai]:visible').first().click();
  await p.check('#sl-sudah');
  cek(await p.locator('[data-sl="hapus"]').isEnabled(), 'tombol hapus tidak aktif setelah centang');
  await p.click('[data-sl="hapus"]');
  await p.waitForSelector('#pilih-cara:not([hidden])');
  const sisa = await p.evaluate(() => Object.keys(localStorage));
  cek(!sisa.includes('rkt-pbd-v3') && !sisa.includes('gemini-kunci') && !sisa.includes('rkt-cara'), 'masih tersisa: ' + sisa.join(','));
  if (process.env.SS) { await p.click('#pc-tanpa'); await p.waitForSelector('#langkah button'); await p.locator('[data-selesai]:visible').first().click(); await (await p.$('#selesai-dialog')).screenshot({ path: process.env.SS + '/selesai.png' }); }
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
