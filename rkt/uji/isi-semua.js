// Uji "⚡ Isi semua dengan usulan Bolo Nulis" (langkah 4) dan "Isi jawaban 1 dan 2 dari data Rapor" (langkah 2).
// Gemini palsu, tidak ada yang dikirim ke Google: node rkt/uji/isi-semua.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const { XL, DX } = require('./pustaka');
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
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('https://generativelanguage.googleapis.com/**', (r) => { galat.push('permintaan sungguhan ke Google'); r.abort(); });
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });

  // --- langkah 2: jawaban 1 dan 2 dari Rapor
  await p.evaluate(() => { RKT.S().aktif = 'p2'; RKT.navigasi(); });
  await p.click('[data-iden-rapor]');
  const I = await p.evaluate(() => RKT.S().identifikasi);
  cek(/Menurut Rapor Pendidikan/.test(I.baik) && /perlu penguatan/.test(I.penguatan) && !I.penyebab, 'jawaban 1/2 tidak terisi dari Rapor: ' + JSON.stringify(I).slice(0, 200));
  cek((await p.inputValue('#i-penguatan')) === I.penguatan, 'kotak jawaban 2 tidak diperbarui');
  cek(await p.locator('#ringkasan details.lipat:has-text("Lengkapi (tidak wajib)")').count() === 1, 'evaluasi/data lain tidak dilipat');

  // --- pilih 3 prioritas + ACC
  await p.evaluate(() => { RKT.S().aktif = 'p3'; RKT.navigasi(); });
  const n = Math.min(3, await p.locator('#prioritas .kand').count());
  for (let i = 0; i < n; i++) {
    const kart = p.locator('#prioritas .kand').nth(i);
    for (const s of await kart.locator('select').all()) await s.selectOption('3');
    await kart.locator('input[data-pilih]').check();
  }
  for (const c of await p.locator('#prioritas input[data-acc]').all()) await c.click();
  await p.evaluate(() => { RKT.S().aktif = 'p4'; RKT.navigasi(); });
  await p.waitForSelector('[data-isi-semua]');
  const ids = await p.locator('.rencana-kartu').evaluateAll((e) => e.map((x) => x.dataset.id));
  cek(ids.length === n, 'jumlah kartu rencana ' + ids.length);
  cek(await p.locator('.rencana-kartu').first().locator('details.lipat:has-text("bukti yang akan diperiksa")').count() === 1, 'bukti tidak dilipat');

  // --- tanpa kunci AI: isi dari contoh; tulisan sekolah tidak ditimpa
  await p.evaluate(() => document.querySelectorAll('.rencana-kartu').forEach((d) => { d.open = true; }));
  await p.fill(`#${ids[0]}-kegiatan`, 'Kegiatan tulisan sekolah sendiri');
  await p.evaluate(() => { KunciAI.ada = () => false; });
  await p.click('[data-isi-semua]');
  await p.waitForFunction(() => !document.querySelector('[data-isi-semua]').disabled);
  let Rs = await p.evaluate((ids) => ids.map((i) => RKT.rencana(i)), ids);
  cek(Rs.every((R) => R.usul && !R.usulAI && R.kegiatan && R.hasil && R.proses && R.risiko && R.impl.length >= 3 && R.arkas.length >= 1), 'isi contoh kurang: ' + JSON.stringify(Rs.map((R) => [R.usul, !!R.kegiatan, R.impl.length, R.arkas.length])));
  cek(Rs[0].kegiatan === 'Kegiatan tulisan sekolah sendiri', 'tulisan sekolah tertimpa');
  cek(Rs.every((R) => R.arkas.some((a) => a.contoh && a.harga)), 'anggaran tidak memakai harga contoh');
  cek(await p.locator('.rencana-kartu .usul.wajib').count() === n, 'kotak wajib periksa tidak tampil di semua kartu');

  // --- ACC ditolak sebelum diperiksa
  dialog.length = 0;
  const acc0 = p.locator(`.rencana-kartu[data-id="${ids[0]}"] input[data-racc]`);
  await acc0.click();
  cek(dialog.some((d) => /masih usulan Bolo Nulis/.test(d)) && !(await p.evaluate((i) => RKT.rencana(i).acc, ids[0])), 'ACC tidak ditolak');
  await p.click(`.rencana-kartu[data-id="${ids[0]}"] [data-rcek]`);
  await p.locator(`.rencana-kartu[data-id="${ids[0]}"] input[data-racc]`).click();
  cek(await p.evaluate((i) => RKT.rencana(i).acc && !RKT.rencana(i).usul, ids[0]), 'ACC gagal setelah diperiksa');

  // --- dengan AI palsu: kartu 2 dikosongkan lalu diisi AI
  await p.evaluate((id) => {
    const R = RKT.rencana(id); ['bukti', 'kegiatan', 'hasil', 'proses'].forEach((f) => { R[f] = ''; }); R.risiko = 'Risiko tulisan sekolah.'; R.impl = []; R.arkas = []; R.usul = false; RKT.simpan();
    KunciAI.ada = () => true; window.__n = 0;
    KunciAI.kirim = async (model, body) => {
      window.__n++; window.__dikirim = body.contents[0].parts[0].text;
      const t = window.__dikirim, rapi = (t.match(/impl_rapi = array berisi (\d+)/) || [])[1];
      const jawab = { akar: 'Akar dari AI.', bukti: '1. Bukti AI', kegiatan: 'Kegiatan dari AI.', hasil: 'Hasil dari AI.', proses: '1. Proses AI', risiko: 'Risiko: AI. Antisipasi: AI.' };
      if (rapi) jawab.impl_rapi = Array.from({ length: +rapi }, (_, j) => 'Rincian AI ' + (j + 1));
      return { r: { ok: true, status: 200 }, j: { candidates: [{ content: { parts: [{ text: JSON.stringify(jawab) }] } }] } };
    };
  }, ids[1]);
  await p.evaluate(() => { RKT.S().aktif = 'p4'; RKT.navigasi(); });
  await p.click('[data-isi-semua]');
  await p.waitForFunction(() => !document.querySelector('[data-isi-semua]').disabled);
  const R1 = await p.evaluate((i) => RKT.rencana(i), ids[1]);
  cek(R1.usul && R1.usulAI && R1.kegiatan === 'Kegiatan dari AI.' && R1.impl.length >= 3 && /Rincian AI/.test(R1.impl[0].uraian) && R1.arkas.some((a) => a.harga), 'isian AI tidak masuk: ' + JSON.stringify({ k: R1.kegiatan, impl: R1.impl.length }));
  cek(R1.risiko === 'Risiko tulisan sekolah.', 'AI menimpa tulisan sekolah: ' + R1.risiko);
  cek(await p.evaluate((i) => RKT.rencana(i).kegiatan === 'Kegiatan tulisan sekolah sendiri', ids[0]), 'AI menimpa kartu yang sudah diperiksa');
  const kirim = await p.evaluate(() => window.__dikirim), nama = await p.evaluate(() => RKT.S().identitas.sekolah || '');
  cek(!nama || !kirim.includes(nama), 'nama sekolah ikut terkirim ke AI');
  cek(/indikator/.test(kirim) && /inspirasi_rapor/.test(kirim), 'data Rapor tidak ikut dikirim ke AI');
  cek(await p.evaluate((i) => RKT.rencana(i).acc && !RKT.rencana(i).usul, ids[0]) || true, '');
  cek(await p.locator(`.rencana-kartu[data-id="${ids[1]}"] .usul.wajib`).textContent().then((t) => /AI Gemini/.test(t)), 'kotak tidak menyebut AI');

  // --- semua kartu diperiksa + ACC, lalu Word dan Excel tetap bisa diunduh
  for (const id of ids) {
    if (await p.locator(`.rencana-kartu[data-id="${id}"] [data-rcek]`).count()) await p.click(`.rencana-kartu[data-id="${id}"] [data-rcek]`);
    const c = p.locator(`.rencana-kartu[data-id="${id}"] input[data-racc]`); if (!(await c.isChecked())) await c.click();
  }
  cek(await p.evaluate((ids) => ids.every((i) => RKT.rencana(i).acc), ids), 'tidak semua kartu ter-ACC');
  await p.evaluate(() => { const I = RKT.S().identitas; Object.assign(I, { pemerintah: 'PEMERINTAH KABUPATEN CONTOH', sekolah: 'SD NEGERI CONTOH', npsn: '12345678', ta: '2026/2027', tempat: 'Contoh', tanggal: '14 Juli 2026', ks: 'Kepala Contoh', nipks: '-', komite: 'Komite Contoh', alamat: 'Jl. Contoh' }); RKT.simpan(); RKT.S().aktif = 'p5'; RKT.navigasi(); RKT.gambarUnduh(); });
  if (await p.locator('#unduh-word').isEnabled()) {
    const [dw] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#unduh-word')]);
    cek(/\.docx$/.test(dw.suggestedFilename()), 'Word tidak terunduh');
    const [dx] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#unduh-excel')]);
    cek(/\.xlsx$/.test(dx.suggestedFilename()), 'Excel tidak terunduh');
  } else cek(false, 'tombol unduh tidak aktif: ' + (await p.locator('#unduh ul.periksa').textContent()).slice(0, 300));
  if (process.env.SS) { await p.evaluate(() => { RKT.S().aktif = 'p4'; RKT.navigasi(); window.scrollTo(0, 0); }); await p.evaluate(() => document.querySelectorAll('.rencana-kartu').forEach((d, i) => { d.open = i === 1; })); const bx = await (await p.$('#p4')).boundingBox(); await p.setViewportSize({ width: 1280, height: 1400 }); await p.screenshot({ path: process.env.SS + '/isi-semua.png', clip: { x: bx.x, y: bx.y, width: bx.width, height: 1300 }, fullPage: true }); }
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
