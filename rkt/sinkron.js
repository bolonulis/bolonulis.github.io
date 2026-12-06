/* RKT Berbasis Data: simpan otomatis ke akun (autosave, status, bentrok).
   Dimuat setelah rkjm.js. Tidak aktif bila mode akun mati atau tidak ada dokumen terbuka (RKT_AKUN.aktif && RKT_AKUN.dok).
   Antarmuka: window.RKT_SINKRON = { aktif, simpanSekarang() -> Promise, status() -> 'tersimpan'|'menyimpan'|'belum'|'bentrok' }.
   Cache lokal (localStorage) tetap sumber kerja; server dihubungi 10 detik setelah perubahan terakhir, saat pindah langkah,
   saat dokumen dibuka kembali, sebelum Ganti sekolah/Keluar, dan lewat sendBeacon saat halaman ditutup. */
(function () {
'use strict';
const A = window.RKT_AKUN;
if (!A || !A.aktif || !A.dok || !window.RKT) {
  window.RKT_SINKRON = { aktif: false, simpanSekarang: () => Promise.resolve({ ok: false, kode: 'MATI' }), status: () => 'tersimpan' };
  return;
}

const DOK = A.dok, NPSN = DOK.npsn, TA = DOK.ta;        // TA berbentuk 'YYYY/YYYY'
const KUNCI = window.RKT_KUNCI, KUNCI_META = KUNCI + ':meta';
const API_URL = typeof RKT_API !== 'undefined' ? RKT_API : '';
const MAKS = 2097152, JEDA = 10000, ULANG_LAJU = 4000, ULANG_JARINGAN = 30000, JEDA_LAJU_SERVER = 3200;
const PEMBACA = DOK.peran === 'pembaca';
const PEMILIK = DOK.peran === 'pemilik';
const PESAN_BESAR = 'Perkecil logo: data melebihi 2 MB';
const PESAN_PENUH = 'Penyimpanan browser penuh. Kosongkan ruang (hapus data situs lain di browser ini), lalu muat ulang halaman.';
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/* ---------- alat kecil ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } };
const lsJson = (k) => { try { const t = lsGet(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const p2 = (n) => String(n).padStart(2, '0');
const jam = (d) => p2(d.getHours()) + '.' + p2(d.getMinutes());
function waktu(iso) { const d = new Date(iso); if (!iso || isNaN(d)) return ''; return d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() + ' ' + jam(d); }
const S = () => window.RKT.S();
const demo = () => !!(S() && S().demo);
const terlaluSering = (r) => r && r.kode === 'GAGAL' && /terlalu sering/i.test(r.pesan || '');

/* ---------- keadaan ---------- */
const m0 = lsJson(KUNCI_META) || {};
let versi = Number(m0.versi) || 0;       // versi server yang menjadi dasar tab ini (bukan salinan bersama di localStorage)
let kotor = !!m0.kotor || (!lsJson(KUNCI_META) && lsGet(KUNCI) !== null);   // cache tanpa meta: anggap belum tersimpan, jangan ditimpa diam-diam
let keadaan = 'tersimpan';
let terakhirTeks = null;                  // isi terakhir yang sama dengan server (untuk mengenali perubahan palsu)
let bentrok = null;                       // {versi, diubahOleh, diubah} selama menunggu pilihan pengguna
let diam = false;                         // true selama RKT.muatUlang(): abaikan rkt-langkah
let terakhirKirim = 0;
let aktifTerakhir = S() && S().aktif;
let tDebounce = null, tUlang = null, rantai = Promise.resolve(), sesudahMasuk = null;

function tulisMeta(tambah) {
  const m = Object.assign({}, lsJson(KUNCI_META) || { npsn: NPSN, ta: TA, peran: DOK.peran, nama: DOK.nama }, tambah);
  lsSet(KUNCI_META, JSON.stringify(m));
}
function setKotor(v) { kotor = v; tulisMeta({ kotor: v }); }
let penuh = false;                        // true bila versi server tidak bisa ditulis ke cache (kuota penuh): jangan kirim isi basi
const bolehKirim = () => !PEMBACA && !demo() && !penuh;

/* ---------- status di kepala halaman ---------- */
function setStatus(kode, teks, aksi) {
  keadaan = kode;
  A.status(teks);
  const el = $('#akun-kepala .status');
  if (el && aksi) {
    const t = document.createElement('button');
    t.type = 'button'; t.className = 'btn ghost kecil'; t.id = 'sinkron-status-aksi'; t.textContent = aksi.label;
    t.addEventListener('click', aksi.fn);
    el.appendChild(document.createTextNode(' ')); el.appendChild(t);
  }
}
const statusBelum = () => setStatus('belum', penuh ? PESAN_PENUH : 'Belum tersimpan, akan disimpan otomatis');   // saat penuh, alasan tetap terlihat
function statusTersimpan(d) { setStatus('tersimpan', 'Tersimpan di akun · ' + jam(d || new Date())); }
function statusSesiHabis() { setStatus('belum', 'Sesi habis: masuk lagi untuk menyimpan', { label: 'Masuk lagi', fn: () => tampilMasukUlang() }); }
function statusBentrok() { setStatus('bentrok', 'Belum tersimpan: dokumen diubah orang lain', { label: 'Selesaikan', fn: () => tampilDialog('awal') }); }

/* ---------- lapisan dialog ---------- */
function lapis(id, judul, isi) {
  let el = document.getElementById(id);
  if (!el) { el = document.createElement('div'); el.id = id; el.className = 'sinkron-lapis'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.setAttribute('aria-labelledby', id + '-judul');
  el.innerHTML = `<div class="sinkron-kotak"><h2 id="${id}-judul">${esc(judul)}</h2>${isi}</div>`;
  el.hidden = false;
  const f = el.querySelector('button, a, input'); if (f) f.focus();
  return el;
}
function tutup(id) { const el = document.getElementById(id); if (el) el.remove(); }

/* ---------- sesi habis: masuk lagi tanpa meninggalkan dokumen ---------- */
let pulihGsi = null;
function tutupMasuk() { tutup('sinkron-masuk'); if (pulihGsi) { pulihGsi(); pulihGsi = null; } }   // kredensial kembali ke layar masuk akun.js
function tampilMasukUlang(pesan) {
  lapis('sinkron-masuk', 'Sesi Anda sudah habis', `
    <p>Pekerjaan Anda di browser ini <b>tetap aman</b> dan belum hilang. Masuk lagi dengan akun Google, maka simpanan ke akun dilanjutkan otomatis.</p>
    <div id="sinkron-gsi" class="akun-gsi" aria-live="polite"><span class="kecil">Memuat tombol masuk…</span></div>
    ${pesan ? `<p class="pesan buruk" role="alert">${esc(pesan)}</p>` : ''}
    <p><button type="button" class="btn ghost kecil" id="sinkron-masuk-nanti">Nanti saja</button></p>`);
  $('#sinkron-masuk-nanti').addEventListener('click', tutupMasuk);
  if (pulihGsi) { pulihGsi(); pulihGsi = null; }   // tampil ulang (mis. masuk gagal): kembalikan dulu, lalu daftarkan lagi
  A.pakaiGsi(diKredensial).then((pulih) => {
    if (!document.getElementById('sinkron-masuk')) { pulih(); return; }   // overlay sudah ditutup selagi GSI dimuat
    if (pulihGsi) pulihGsi();
    pulihGsi = pulih;
    const g = window.google.accounts.id;
    const w = $('#sinkron-gsi'); if (!w) return;
    w.innerHTML = '';
    g.renderButton(w, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: 300 });
  }).catch(() => { const w = $('#sinkron-gsi'); if (w) w.textContent = 'Tombol masuk Google tidak bisa dimuat. Periksa sambungan internet Anda, lalu muat ulang halaman ini (pekerjaan tidak hilang).'; });
}
function perluMasuk(lanjut) {
  if (lanjut) sesudahMasuk = lanjut;
  statusSesiHabis();
  if (!document.getElementById('sinkron-masuk')) tampilMasukUlang();
}
async function diKredensial(resp) {
  const w = $('#sinkron-gsi'); if (w) w.innerHTML = '<span class="kecil">Memeriksa akun…</span>';
  const r = await A.api('masuk', { idToken: resp && resp.credential });
  if (!r.ok) { tampilMasukUlang(r.pesan || 'Masuk belum berhasil.'); return; }
  lsSet('rkt-akun-sesi', r.sesi);
  lsSet('rkt-akun-pengguna', JSON.stringify(r.pengguna || {}));
  tutupMasuk();
  setStatus('menyimpan', 'Masuk berhasil. Menyimpan…');
  await tidur(JEDA_LAJU_SERVER);          // server membatasi satu simpanan per 3 detik per dokumen
  const f = sesudahMasuk; sesudahMasuk = null;
  if (f) f(); else if (bentrok) tampilDialog('awal'); else if (kotor) simpanSekarang();
}

/* ---------- menyimpan ---------- */
function jadwal() { clearTimeout(tDebounce); tDebounce = setTimeout(() => { simpanSekarang(); }, JEDA); }
function jadwalUlang(ms) { clearTimeout(tUlang); tUlang = setTimeout(() => { simpanSekarang(); }, ms); }
function batalJadwal() { clearTimeout(tDebounce); clearTimeout(tUlang); }

// Satu simpanan pada satu waktu; yang datang belakangan menunggu giliran.
function simpanSekarang(o) {
  const p = rantai.then(() => kerja(o || {}));
  rantai = p.catch(() => {});
  return p;
}

async function kerja(o) {
  if (!bolehKirim()) return { ok: false, kode: 'DIAM' };
  if (bentrok && !o.timpa) return { ok: false, kode: 'BENTROK' };
  if (!kotor && !o.paksa) return { ok: true, lewat: true };
  clearTimeout(tDebounce); clearTimeout(tUlang);
  const teks = JSON.stringify(S());
  if (teks.length > MAKS) { setStatus('belum', PESAN_BESAR); return { ok: false, kode: 'TERLALU_BESAR' }; }
  if (!A.sesi()) { perluMasuk(); return { ok: false, kode: 'SESI_HABIS' }; }
  setStatus('menyimpan', 'Menyimpan…');
  terakhirKirim = Date.now();
  const badan = { npsn: NPSN, ta: TA, versiDasar: o.timpa ? o.versiDasar : versi, isi: JSON.parse(teks) };
  if (o.timpa) badan.timpa = true;
  const r = await A.api('simpanDokumen', badan);
  if (r.ok) {
    versi = r.versi; terakhirTeks = teks; bentrok = null;
    const berubah = JSON.stringify(S()) !== teks;
    kotor = berubah;
    tulisMeta({ versi: r.versi, kotor: berubah, diubah: new Date().toISOString() });
    statusTersimpan();
    if (berubah) jadwal();
    return { ok: true };
  }
  if (r.kode === 'SESI_HABIS') { perluMasuk(); return r; }
  if (r.kode === 'BENTROK') {
    bentrok = { versi: r.versi, diubahOleh: r.diubahOleh || '', diubah: r.diubah || '' };
    statusBentrok(); tampilDialog('awal');
    return r;
  }
  if (r.kode === 'TERLALU_BESAR') { setStatus('belum', PESAN_BESAR); return r; }
  if (r.kode === 'JARINGAN') { setStatus('belum', 'Belum tersimpan (tidak ada internet), dicoba lagi'); jadwalUlang(ULANG_JARINGAN); return r; }
  if (terlaluSering(r)) { setStatus('belum', 'Belum tersimpan, sedang menunggu giliran. Dicoba lagi sebentar.'); jadwalUlang(ULANG_LAJU); return r; }
  setStatus('belum', 'Belum tersimpan: ' + (r.pesan || 'terjadi kesalahan.'));
  if (r.kode === 'GAGAL') jadwalUlang(ULANG_JARINGAN);
  return r;
}

/* ---------- dialog bentrok ---------- */
let langkahDlg = 'awal';
function tampilDialog(langkah, pesan) {
  if (!bentrok) return;
  langkahDlg = langkah;
  const info = `Terakhir disimpan oleh <b>${esc(bentrok.diubahOleh || 'pengguna lain')}</b>${bentrok.diubah ? ' pada <b>' + esc(waktu(bentrok.diubah)) + '</b>' : ''}.`;
  const err = pesan ? `<p class="pesan buruk" role="alert">${esc(pesan)}</p>` : '';
  if (langkah === 'awal') {
    lapis('sinkron-dialog', 'Dokumen ini sudah diubah di tempat lain', `
      <p>${info} Isian Anda di browser ini <b>belum tersimpan</b> ke akun. Tidak ada yang ditimpa tanpa persetujuan Anda.</p>${err}
      ${PEMILIK ? '' : '<p class="kecil">Hanya Pemilik yang bisa menyimpan versinya di atas versi terbaru. Anda dapat mengunduh isian Anda lebih dulu, lalu menyalinnya kembali bila perlu.</p>'}
      <div class="sinkron-aksi">
        <button type="button" class="btn" id="sinkron-muat">Muat versi terbaru</button>
        ${PEMILIK ? '<button type="button" class="btn ghost" id="sinkron-timpa">Simpan versi saya di atasnya</button>' : ''}
        <button type="button" class="btn ghost" id="sinkron-nanti">Nanti saja</button>
      </div>`);
  } else if (langkah === 'unduh') {
    lapis('sinkron-dialog', 'Unduh isian Anda dulu?', `
      <p>Memuat versi terbaru akan <b>mengganti isian Anda</b> di browser ini. Unduh dulu sebagai berkas kerja agar isiannya tidak hilang dan bisa disalin ulang.</p>${err}
      <div class="sinkron-aksi">
        <button type="button" class="btn" id="sinkron-unduh">Unduh isian saya</button>
        <button type="button" class="btn ghost" id="sinkron-muat-ya">Muat versi terbaru</button>
        <button type="button" class="btn ghost" id="sinkron-kembali">Kembali</button>
      </div>
      <p id="sinkron-unduh-ket" class="kecil" role="status"></p>`);
  } else if (langkah === 'timpa') {
    lapis('sinkron-dialog', 'Simpan versi Anda di atasnya?', `
      <p>${info} Versi itu akan <b>ditimpa</b> oleh isian Anda. Versi yang ditimpa tetap ada di riwayat dokumen.</p>${err}
      <div class="sinkron-aksi">
        <button type="button" class="btn" id="sinkron-timpa-ya">Ya, simpan versi saya</button>
        <button type="button" class="btn ghost" id="sinkron-kembali">Kembali</button>
      </div>`);
  } else {
    lapis('sinkron-dialog', 'Mohon tunggu', '<p role="status">Menyimpan…</p>');
  }
}
function unduhIsian() {
  const teks = JSON.stringify(S());
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([teks], { type: 'application/json' }));
  a.href = u; a.download = 'RKT-berkas-kerja-' + NPSN + '-' + TA.replace('/', '-') + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
  const k = $('#sinkron-unduh-ket'); if (k) k.textContent = 'Berkas kerja sudah diunduh.';
}
function muatUlangAman() {
  clearTimeout(tDebounce);
  diam = true;
  try { window.RKT.muatUlang(); } finally { diam = false; }
  aktifTerakhir = S().aktif; terakhirTeks = JSON.stringify(S());
}
async function muatTerbaru() {
  tampilDialog('bekerja');
  const r = await A.api('bukaDokumen', { npsn: NPSN, ta: TA });
  if (!r.ok) {
    if (r.kode === 'SESI_HABIS') { tutup('sinkron-dialog'); perluMasuk(() => tampilDialog('awal')); return; }
    tampilDialog('unduh', r.kode === 'JARINGAN' ? 'Tidak bisa terhubung ke server. Coba lagi.' : (r.pesan || 'Versi terbaru belum bisa dimuat.')); return;
  }
  if (r.isi ? !lsSet(KUNCI, JSON.stringify(r.isi)) : (lsDel(KUNCI), false)) {
    // Cache tidak bisa ditulis: versi/meta tidak maju dan isi basi tidak dimuat; bentrok tetap berlaku agar tidak ada simpanan ke server.
    batalJadwal();
    setStatus('bentrok', PESAN_PENUH, { label: 'Selesaikan', fn: () => tampilDialog('awal') });
    tampilDialog('unduh', PESAN_PENUH); return;
  }
  versi = r.versi; kotor = false; bentrok = null;
  tulisMeta({ versi: r.versi, kotor: false, diubah: r.diubah || '' });
  batalJadwal();
  muatUlangAman();
  tutup('sinkron-dialog');
  if (r.diubah && !isNaN(new Date(r.diubah))) statusTersimpan(new Date(r.diubah)); else setStatus('tersimpan', 'Tersimpan di akun');
}
async function timpaDenganVersiSaya() {
  const info = bentrok; if (!info || !PEMILIK) return;
  tampilDialog('bekerja');
  let r = { ok: false };
  for (let i = 0; i < 3; i++) {
    await tidur(Math.max(0, JEDA_LAJU_SERVER - (Date.now() - terakhirKirim)));   // simpanan sebelumnya (BENTROK) ikut dihitung server
    r = await simpanSekarang({ timpa: true, versiDasar: info.versi, paksa: true });
    if (terlaluSering(r)) { await tidur(ULANG_LAJU); continue; }
    break;
  }
  if (r.ok) { tutup('sinkron-dialog'); return; }
  if (r.kode === 'SESI_HABIS') { tutup('sinkron-dialog'); return; }
  if (r.kode === 'BENTROK') { tampilDialog('awal', 'Dokumen berubah lagi saat Anda memilih. Pilih sekali lagi.'); return; }
  tampilDialog('timpa', r.kode === 'JARINGAN' ? 'Tidak bisa terhubung ke server. Coba lagi.' : (r.pesan || 'Belum berhasil menyimpan.'));
}
document.addEventListener('click', (e) => {
  const id = e.target && e.target.id;
  if (!id || !/^sinkron-/.test(id)) return;
  if (id === 'sinkron-muat') tampilDialog('unduh');
  else if (id === 'sinkron-muat-ya') muatTerbaru();
  else if (id === 'sinkron-unduh') unduhIsian();
  else if (id === 'sinkron-timpa') tampilDialog('timpa');
  else if (id === 'sinkron-timpa-ya') timpaDenganVersiSaya();
  else if (id === 'sinkron-kembali') tampilDialog('awal');
  else if (id === 'sinkron-nanti') tutup('sinkron-dialog');
});

/* ---------- membuka kembali: cocokkan dengan server ---------- */
async function periksaBuka() {
  const r = await A.api('bukaDokumen', { npsn: NPSN, ta: TA });
  if (!r.ok) {
    if (r.kode === 'SESI_HABIS') { perluMasuk(periksaBuka); return; }
    if (r.kode === 'JARINGAN') { if (kotor) setStatus('belum', 'Belum tersimpan (tidak ada internet), dicoba lagi'); tPeriksa = setTimeout(periksaBuka, ULANG_JARINGAN); return; }
    setStatus('belum', r.pesan || 'Dokumen belum bisa diperiksa.'); return;
  }
  if (r.versi === versi) {
    if (kotor) { if (bolehKirim()) simpanSekarang(); }
    else if (versi > 0) { const d = new Date(r.diubah); if (r.diubah && !isNaN(d)) statusTersimpan(d); else setStatus('tersimpan', 'Tersimpan di akun'); }
    return;
  }
  if (r.versi > versi) {
    if (!kotor) {                                   // hanya server yang maju: ambil
      if (r.isi ? !lsSet(KUNCI, JSON.stringify(r.isi)) : (lsDel(KUNCI), false)) { penuh = true; batalJadwal(); setStatus('belum', PESAN_PENUH); return; }
      penuh = false;                              // cache berhasil ditulis lagi
      versi = r.versi; tulisMeta({ versi: r.versi, kotor: false, diubah: r.diubah || '' });
      muatUlangAman();
      const d = new Date(r.diubah); if (r.diubah && !isNaN(d)) statusTersimpan(d); else setStatus('tersimpan', 'Tersimpan di akun');
      return;
    }
    // Simpanan lewat sendBeacon saat tutup bisa sudah sampai: isinya sama dengan cache, jadi bukan bentrok.
    if (r.isi && JSON.stringify(r.isi) === lsGet(KUNCI)) {
      versi = r.versi; kotor = false; terakhirTeks = lsGet(KUNCI);
      tulisMeta({ versi: r.versi, kotor: false, diubah: r.diubah || '' });
      const d = new Date(r.diubah); if (r.diubah && !isNaN(d)) statusTersimpan(d); else setStatus('tersimpan', 'Tersimpan di akun');
      return;
    }
    if (PEMBACA) return;
    bentrok = { versi: r.versi, diubahOleh: r.diubahOleh || '', diubah: r.diubah || '' };
    statusBentrok(); tampilDialog('awal');
  }
}
let tPeriksa = null;

/* ---------- peristiwa dari rkt.js ---------- */
document.addEventListener('rkt-berubah', () => {
  if (!bolehKirim()) return;
  const teksS = JSON.stringify(S());
  if (teksS === terakhirTeks) {            // bukan perubahan (hasil muat ulang), atau sudah kembali sama dengan server
    if (kotor && !bentrok) { setKotor(false); batalJadwal(); const m = lsJson(KUNCI_META) || {}, d = new Date(m.diubah); if (m.diubah && !isNaN(d)) statusTersimpan(d); else setStatus('tersimpan', 'Tersimpan di akun'); }
    return;
  }
  if (!kotor) setKotor(true); else tulisMeta({ kotor: true });
  if (bentrok || document.getElementById('sinkron-masuk')) return;
  if (teksS.length > MAKS) { setStatus('belum', PESAN_BESAR); return; }
  statusBelum(); jadwal();
});
document.addEventListener('rkt-sesi-habis', () => { perluMasuk(); });   // sesi habis di dialog Bagikan/Akun: tampilkan masuk ulang
document.addEventListener('rkt-langkah', (e) => {
  if (diam) return;
  const akt = (e.detail && e.detail.aktif) || (S() && S().aktif);
  if (akt === aktifTerakhir) return;                     // navigasi() dipanggil ulang tanpa pindah langkah
  aktifTerakhir = akt;
  if (!bolehKirim()) return;
  setKotor(true);
  if (bentrok) return;
  clearTimeout(tDebounce);
  simpanSekarang();
});
window.addEventListener('pageshow', (e) => { if (e.persisted) { clearTimeout(tPeriksa); periksaBuka(); } });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.getElementById('sinkron-masuk')) { tutupMasuk(); return; }
  if (document.getElementById('sinkron-dialog') && bentrok && (langkahDlg === 'unduh' || langkahDlg === 'timpa')) tampilDialog('awal');   // dialog bentrok tanpa pilihan tidak ditutup
});
window.addEventListener('online', () => { if (kotor && !bentrok && bolehKirim()) simpanSekarang(); });
window.addEventListener('pagehide', () => {
  if (!kotor || bentrok || !bolehKirim() || !API_URL || !A.sesi() || !navigator.sendBeacon) return;
  try {
    const teks = JSON.stringify(S());
    if (teks.length > MAKS) return;
    navigator.sendBeacon(API_URL, new Blob([JSON.stringify({ aksi: 'simpanDokumen', sesi: A.sesi(), npsn: NPSN, ta: TA, versiDasar: versi, isi: JSON.parse(teks) })], { type: 'text/plain;charset=utf-8' }));
  } catch (e) { /* tetap kotor: dicek lagi saat dibuka */ }
});
A.sebelumPergi.push(async () => {
  clearTimeout(tDebounce); clearTimeout(tUlang); clearTimeout(tPeriksa);
  for (let i = 0; i < 2; i++) {
    if (!kotor || bentrok || !bolehKirim()) return;
    const r = await simpanSekarang();
    if (terlaluSering(r)) { await tidur(JEDA_LAJU_SERVER + 200); continue; }
    return;
  }
});

/* ---------- pembaca: hanya baca ---------- */
// Hanya pilihan berkas yang diunduh (kotak centang di #penyerta) yang tetap boleh; kop, narasi, isian lain, dan tombol pengubah ikut dikunci.
const bebasBaca = (el) => el.matches('#penyerta [data-pd]') || !!el.closest('.unduh-tombol');
function kunciPembaca() {
  document.body.classList.add('hanya-baca');
  const main = $('main'); if (!main) return;
  main.querySelectorAll('input, textarea, select').forEach((el) => { if (!bebasBaca(el) && !el.disabled) el.disabled = true; });
  // Tombol yang mengubah isi lokal (contoh, tambah, hapus, AI) ikut dikunci; unduhan, navigasi (Kembali/Lanjut), dan kunci AI tetap.
  main.querySelectorAll('button').forEach((el) => { if (!bebasBaca(el) && !el.matches('[data-ke], .ai-tombol') && !el.disabled) el.disabled = true; });
}
if (PEMBACA) {
  kunciPembaca();
  const main = $('main');
  if (main) { let t = false; new MutationObserver(() => { if (t) return; t = true; Promise.resolve().then(() => { t = false; kunciPembaca(); }); }).observe(main, { childList: true, subtree: true }); }
  setStatus('tersimpan', 'Anda pembaca: dokumen hanya bisa dibaca');
}

/* ---------- mulai ---------- */
if (!PEMBACA && !kotor) terakhirTeks = JSON.stringify(S());
if (!PEMBACA && kotor && !demo()) statusBelum();
periksaBuka();

window.RKT_SINKRON = { aktif: true, simpanSekarang: () => simpanSekarang(), status: () => keadaan };
})();
