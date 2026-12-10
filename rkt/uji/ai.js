// Uji "Kembangkan isian dengan AI" dengan Gemini palsu (tidak ada yang dikirim ke Google): node rkt/uji/ai.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });
  const galat = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => { galat.push('dialog: ' + d.message()); d.accept(); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('https://generativelanguage.googleapis.com/**', (r) => { galat.push('permintaan sungguhan ke Google'); r.abort(); });
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.evaluate(() => {
    KunciAI.ada = () => true;
    KunciAI.kirim = async (model, body) => {
      window.__dikirim = body.contents[0].parts[0].text;
      const jawab = { akar: 'Murid belum terbiasa memecahkan soal cerita karena latihan di kelas masih jarang. Hal ini terjadi karena guru belum punya bank soal bersama.',
        bukti: '1. Hasil asesmen kelas\n2. Catatan supervisi', kegiatan: 'Guru kelas menyusun dan memakai bank soal cerita bersama setiap minggu agar murid terbiasa bernalar.',
        hasil: 'Label numerasi naik dari Kurang menjadi Sedang.', proses: '1. Bank soal terpakai setiap minggu\n2. Hasil latihan dibahas setiap bulan', risiko: 'Risiko: guru sibuk. Antisipasi: jadwal tetap.',
        impl: [{ uraian: 'Menyusun bank soal cerita bersama', aspek: 'Pembelajaran', waktu: 'Juli', pj: 'Guru kelas', biaya: 'Ya' }, { uraian: 'Latihan mingguan', aspek: 'Pembelajaran', waktu: 'Setiap minggu', pj: 'Guru kelas', biaya: 'Tidak' }] };
      return { r: { ok: true, status: 200 }, j: { candidates: [{ content: { parts: [{ text: JSON.stringify(jawab) }] } }] } };
    };
    RKT.S().aktif = 'p3'; RKT.navigasi();
  });
  await p.locator('#prioritas .kand').nth(0).locator('input[data-pilih]').check();
  for (const c of await p.locator('#prioritas input[data-acc]').all()) await c.check();
  await p.click('#p3 .bawah button[data-ke="p4"]');
  await p.waitForSelector('.rencana-kartu', { state: 'attached' });
  await p.evaluate(() => document.querySelectorAll('.rencana-kartu').forEach((d) => { d.open = true; }));
  const id = await p.locator('.rencana-kartu').first().getAttribute('data-id');
  await p.fill(`#${id}-akar`, 'guru jarang latihan soal cerita');
  await p.fill(`#${id}-kegiatan`, 'bank soal cerita');
  const tombol = p.locator(`[data-ai="${id}"]`);
  cek(/Kembangkan isian dengan AI/.test(await tombol.textContent()), 'tombol AI tidak berlabel baru');
  await tombol.click();
  await p.waitForSelector(`[data-ai-batal="${id}"]`, { timeout: 10000 });
  const R = await p.evaluate((i) => RKT.rencana(i), id);
  cek(/bank soal bersama/.test(R.akar) && R.ai.akar && R.ai.kegiatan && R.ai.risiko, 'isian tidak dikembangkan AI: ' + JSON.stringify(R.ai));
  cek(R.impl.length === 2 && R.arkas.length >= 1, 'rincian dari AI tidak masuk: ' + R.impl.length);
  cek(await p.locator('.rencana-kartu').first().locator('.draf-ai').count() >= 5, 'label draf AI kurang');
  const kirim = await p.evaluate(() => window.__dikirim);
  cek(/KEMBANGKAN/.test(kirim) && /guru jarang latihan soal cerita/.test(kirim) && /LENGKAPI/.test(kirim), 'perintah AI tidak memuat isian sekolah');
  const nama = await p.evaluate(() => RKT.S().identitas.sekolah || '');
  cek(!nama || !kirim.includes(nama), 'nama sekolah ikut terkirim ke AI');
  cek(await p.locator('.rencana-kartu').first().evaluate((e) => e.open), 'kartu tertutup setelah AI');
  // kembalikan
  await p.click(`[data-ai-batal="${id}"]`);
  const R2 = await p.evaluate((i) => RKT.rencana(i), id);
  cek(R2.akar === 'guru jarang latihan soal cerita' && R2.kegiatan === 'bank soal cerita' && R2.impl.length === 0 && !R2.cadanganAI && !R2.ai.akar, 'isian tidak kembali seperti sebelum AI: ' + JSON.stringify({ akar: R2.akar, impl: R2.impl.length }));
  cek(await p.locator(`[data-ai-batal="${id}"]`).count() === 0, 'tombol kembalikan masih tampil');
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
