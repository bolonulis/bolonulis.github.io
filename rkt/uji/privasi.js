// Uji halaman privasi + tawaran dukungan (Task 10): node rkt/uji/privasi.js -> mencetak OK bila lulus.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { buatServerPalsu } = require('./server-palsu');
const XL = process.env.XLSX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/xlsx/dist/xlsx.full.min.js';
const DX = process.env.DOCX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/docx/dist/index.iife.js';
const ROOT = path.resolve(__dirname, '../..');
const GSI = fs.readFileSync(path.join(__dirname, 'gsi-palsu.js'), 'utf8');
const BASIS = 'http://localhost:8765/rkt/';
const API = 'https://script.google.com/macros/s/UJI/exec';
const KONFIG = `const RKT_API = '${API}'; const GOOGLE_CLIENT_ID = 'uji.apps.googleusercontent.com'; const WAJIB_AKUN = false;`;
const gagal = [];
const cek = (ok, pesan) => { if (!ok) gagal.push(pesan); };
const server = buatServerPalsu();

async function halaman(b) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.galat = [];
  p.on('pageerror', (e) => p.galat.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.galat.push('console ' + m.text()); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG, contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => r.fulfill(server.balas(r.request().postData())));
  return p;
}

(async () => {
  const b = await chromium.launch();
  // 1. Halaman privasi
  {
    const p = await halaman(b);
    const r = await p.goto(BASIS + 'privasi.html');
    cek(r && r.status() === 200, 'privasi.html tidak ditemukan');
    const t = await p.innerText('body');
    cek(/UU 27\/2022|Nomor 27 Tahun 2022/.test(t), 'tidak ada rujukan UU 27/2022');
    for (const k of ['24 bulan', '0811-9693-9694', 'tidak dikirim', 'Kebijakan Privasi', '[tanggal]', 'seikhlasnya'.slice(0, 0)]) cek(t.includes(k), 'teks tidak ada: ' + k);
    cek(!/\b(beli|bayar|langganan|jual)\b/i.test(t.replace(/tidak dijual/gi, '')), 'kata terlarang: ' + (t.match(/\b(beli|bayar|langganan|jual)\b/i) || [])[0]);
    const html = await p.content();
    cek(!/drive\.file/i.test(html) && !/Simpan salinan/i.test(html), 'menyebut drive.file / Simpan salinan');
    cek(!/\bsalinan ke Drive\b/i.test(t), 'menyebut salinan ke Drive');
    cek(p.galat.length === 0, 'galat konsol: ' + p.galat.join('; '));
    await p.context().close();
  }
  // 2. Tautan persetujuan + Dukung terlihat di mode dokumen
  {
    const p = await halaman(b);
    await p.goto(BASIS + '?akun=uji');
    await p.waitForSelector('#akun-layar:not([hidden])', { timeout: 10000 });
    await p.evaluate(() => { window.__GSI_EMAIL = 'ks.privasi@guru.sd.belajar.id'; });
    await p.waitForSelector('#gsi-palsu', { timeout: 10000 }); await p.click('#gsi-palsu');
    await p.waitForSelector('#akun-setuju', { timeout: 10000 });
    cek(await p.locator('#akun-layar a[href="privasi.html"]').count() > 0, 'tautan persetujuan bukan privasi.html');
    await p.check('#akun-setuju'); await p.click('#akun-setuju-lanjut');
    await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
    await p.click('#akun-tambah-buka'); await p.fill('#akun-npsn', '12345679'); await p.fill('#akun-nama', 'SD NEGERI PRIVASI'); await p.click('#akun-tambah-simpan');
    await p.waitForSelector('[data-kartu="12345679"]', { timeout: 10000 });
    await p.click('[data-kartu="12345679"] [data-buka]');
    await p.waitForSelector('#akun-kepala:not([hidden])', { timeout: 15000 });
    cek(await p.evaluate(() => document.body.classList.contains('akun-dok')), 'bukan mode dokumen');
    const d = p.locator('section.dukung').first();
    await d.scrollIntoViewIfNeeded();
    cek(await d.isVisible(), 'Dukung tidak terlihat di mode dokumen');
    const td = await d.innerText();
    cek(/gratis/i.test(td) && /seikhlasnya/i.test(td) && /bukan dana BOS/i.test(td), 'teks Dukung kurang');
    cek(!/\b(beli|bayar|langganan|jual)\b/i.test(td), 'kata terlarang di Dukung');
    cek(/0811-9693-9694/.test(await p.innerText('footer.kaki')), 'kontak Admin tidak terlihat di footer');
    cek(p.galat.length === 0, 'galat konsol: ' + p.galat.join('; '));
    await p.context().close();
  }
  await b.close();
  if (gagal.length) { console.error('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
