// Uji usulan skor Bolo Nulis (langkah 3) dan isian rupiah tanpa titik/koma: node rkt/uji/usulan.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });
  const galat = [], dialog = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => { dialog.push(d.message()); d.accept(); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });

  // 1. Alokasi BOS: titik dan Rp dibuang, tampil cara bacanya
  await p.fill('#p-alokasi', '');
  await p.type('#p-alokasi', 'Rp 150.000.000');
  cek(await p.inputValue('#p-alokasi') === '150000000', 'titik/Rp tidak dibuang: ' + await p.inputValue('#p-alokasi'));
  cek(/Terbaca: Rp150\.000\.000/.test(await p.textContent('#profil')), 'cara baca rupiah tidak tampil');
  cek(/angka saja/.test(await p.textContent('#profil')), 'petunjuk angka saja tidak ada');
  await p.waitForTimeout(400);
  cek(await p.evaluate(() => RKT.S().profil.alokasi) === '150000000', 'alokasi tersimpan salah');
  await p.fill('#p-alokasi', '54.000.000,00');
  await p.dispatchEvent('#p-alokasi', 'input');
  cek(await p.inputValue('#p-alokasi') === '54000000', 'sen ,00 tidak dibuang: ' + await p.inputValue('#p-alokasi'));

  // 2. Langkah 3: usulan skor
  await p.evaluate(() => { RKT.S().kandidat.forEach((k) => { k.d = k.u = k.s = k.v = ''; k.pilih = false; k.acc = false; k.usul = false; }); RKT.S().aktif = 'p3'; RKT.navigasi(); RKT.gambarPrioritas(); });
  cek(/Ingin menilai masalah lain\?/.test(await p.textContent('#prioritas')) && !/Tambah kandidat/.test(await p.textContent('#prioritas')), 'frasa Tambah kandidat belum diganti');
  await p.click('[data-usul-semua]');
  const k0 = await p.evaluate(() => { const k = RKT.S().kandidat[0]; return { d: k.d, u: k.u, s: k.s, v: k.v, usul: k.usul, kode: k.kodeI }; });
  cek([k0.d, k0.u, k0.s, k0.v].every((x) => x >= 1 && x <= 4) && k0.usul === true, 'usulan tidak mengisi skor: ' + JSON.stringify(k0));
  cek(await p.locator('.kand .usul.wajib').count() === await p.locator('.kand').count(), 'tanda wajib diperiksa tidak tampil di semua kartu');
  cek(/usulan Bolo Nulis, belum keputusan sekolah/.test(await p.textContent('.kand .usul.wajib')), 'keterangan usulan Bolo Nulis tidak jelas');
  // ACC ditolak selama belum diperiksa
  await p.locator('#prioritas .kand').nth(0).locator('input[data-pilih]').check();
  await p.locator('#prioritas input[data-acc]').first().click();
  cek(await p.evaluate(() => RKT.S().kandidat[0].acc) === false && dialog.some((d) => /usulan Bolo Nulis/.test(d)), 'ACC tidak ditolak untuk skor usulan');
  // KS mengubah satu skor lalu menandai sudah diperiksa
  await p.locator('#prioritas .kand').nth(0).locator('select[data-skor="v"]').selectOption('2');
  await p.locator('#prioritas .kand').nth(0).locator('[data-cek-usul]').click();
  cek(await p.evaluate(() => RKT.S().kandidat[0].usul) === false && await p.evaluate(() => RKT.S().kandidat[0].v) === 2, 'tanda sudah diperiksa atau ubahan KS hilang');
  await p.locator('#prioritas input[data-acc]').first().check();
  cek(await p.evaluate(() => RKT.S().kandidat[0].acc) === true, 'ACC gagal setelah diperiksa');
  cek(/Usulan Bolo Nulis: Dampak/.test(await p.textContent('#prioritas .kand')), 'ringkasan usulan tidak tampil setelah diperiksa');

  // 3. Rambu anggaran langkah 4
  await p.click('#p3 .bawah button[data-ke="p4"]');
  await p.evaluate(() => { const d = document.querySelector('#rambu details'); if (d) d.open = true; });
  await p.fill('[data-r="buku"]', '15.000.000'); await p.dispatchEvent('[data-r="buku"]', 'input');
  cek(await p.inputValue('[data-r="buku"]') === '15000000', 'rambu buku tidak dirapikan');
  await p.waitForTimeout(400);
  cek(String(await p.evaluate(() => RKT.S().rambu.buku)) === '15000000', 'rambu buku tersimpan salah');
  cek(!galat.length, 'galat halaman: ' + galat.join(' | '));
  if (process.env.SS) { await p.evaluate(() => { RKT.S().aktif = 'p3'; RKT.navigasi(); }); await (await p.$('#prioritas')).screenshot({ path: process.env.SS + '/usul.png' }); }
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK usulan');
})().catch((e) => { console.log('GAGAL: ' + e.message); process.exit(1); });
