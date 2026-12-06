// Server akun RKT tiruan untuk uji Playwright: menjalankan Inti.gs + Code.gs di palsu-gas.
// Pakai: const { buatServerPalsu } = require('./server-palsu'); const s = buatServerPalsu();
//        page.route(RKT_API, (r) => r.fulfill(s.balas(r.request().postData())))
// ID token tiruan berbentuk `palsu:<email>`; email berawalan `tolak` ditolak seperti token rusak.
const { muatGas } = require('./muat-gas');
const { buatPalsu } = require('./palsu-gas');

const KLIEN = 'uji.apps.googleusercontent.com';
const HARI = 24 * 3600 * 1000;

function buatServerPalsu() {
  const palsu = buatPalsu();
  palsu.props.setProperty('GOOGLE_CLIENT_ID', KLIEN);
  const g = muatGas(['rkt/server/Inti.gs', 'rkt/server/Code.gs'], palsu.globals);
  g.sekarang_ = palsu.waktu.sekarang;
  g.siapkan_();
  palsu.UrlFetchApp.penangan = (url) => {
    const m = /[?&]id_token=([^&]*)/.exec(url);
    const tok = m ? decodeURIComponent(m[1]) : '';
    if (!/^palsu:/.test(tok) || /^palsu:tolak/.test(tok)) return { code: 400, body: { error: 'invalid_token' } };
    const email = tok.slice(6), detik = Math.floor(palsu.waktu.sekarang() / 1000);
    return { code: 200, body: { aud: KLIEN, email, sub: 'sub-' + email.toLowerCase(), email_verified: 'true', name: 'Nama Uji', iss: 'accounts.google.com', iat: String(detik), exp: String(detik + 3600) } };
  };
  const s = {
    palsu, g, KLIEN,
    // Jawaban server untuk satu badan permintaan (teks JSON). simpanDokumen dibatasi 1 per 3 detik per email,
    // jadi jam tiruan dimajukan 3,1 detik sebelum tiap simpan (kecuali s.laju = true).
    laju: false,
    layani(badan) {
      let b = null; try { b = JSON.parse(badan); } catch (e) { /* biarkan server menolak */ }
      if (!s.laju && b && b.aksi === 'simpanDokumen') palsu.waktu.maju(3100);
      return JSON.parse(g.doPost({ postData: { contents: badan } }).getContent());
    },
    // Untuk page.route: r.fulfill(s.balas(r.request().postData()))
    balas(badan) { return { status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(s.layani(badan)) }; },
    maju(ms) { palsu.waktu.maju(ms); },
    hari: HARI,
    baris(nama) { return palsu.lembar[nama].baris; },
  };
  return s;
}

module.exports = { buatServerPalsu, KLIEN };
