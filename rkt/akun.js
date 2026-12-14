/* RKT Berbasis Data: layar akun (masuk, persetujuan privasi, Sekolah saya, membuka dokumen).
   Dimuat tepat setelah konfigurasi.js dan SEBELUM rkt.js, karena rkt.js membaca window.RKT_KUNCI / RKT_PERAN
   satu kali saat dimuat. Selama mode akun mati (WAJIB_AKUN=false dan tanpa ?akun=uji), berkas ini tidak melakukan apa pun:
   tidak mengubah halaman, tidak memanggil jaringan, tidak memuat skrip Google.
   Antarmuka untuk berkas lain: window.RKT_AKUN (lihat bagian akhir). */
(function () {
'use strict';
const URLP = new URLSearchParams(location.search);
const UJI = URLP.get('akun') === 'uji';
const WAJIB = typeof WAJIB_AKUN !== 'undefined' && WAJIB_AKUN === true;
/* Akun pilihan: selama akun tidak wajib, pengguna boleh memilih "Simpan di akun" (tanda K_PILIH di browser ini).
   Tanpa tanda itu RKT berjalan seperti biasa: pekerjaan di browser, tanpa jaringan akun. */
const K_PILIH = 'rkt-akun-pilih';
const pilihAda = () => { try { return localStorage.getItem(K_PILIH) === '1'; } catch (e) { return false; } };
const PILIH = !UJI && !WAJIB && pilihAda();
const SIAP = typeof RKT_API !== 'undefined' && !!RKT_API && typeof GOOGLE_CLIENT_ID !== 'undefined' && !!GOOGLE_CLIENT_ID;
if (!(UJI || WAJIB || PILIH)) {
  window.RKT_AKUN = { aktif: false, dok: null, sesi: () => '' };
  const K_CARA = 'rkt-cara';   // 'tanpa' = pengguna memilih pakai sekali tanpa akun; gerbang pilihan tidak tampil lagi
  const gerbang = document.getElementById('pilih-cara');
  let caraTanpa = false; try { caraTanpa = localStorage.getItem(K_CARA) === 'tanpa'; } catch (e) { /* abaikan */ }
  if (SIAP && gerbang && !caraTanpa) { gerbang.hidden = false; document.body.classList.add('gerbang-aktif'); }
  const tutupGerbang = () => {
    try { localStorage.setItem(K_CARA, 'tanpa'); } catch (e) { /* abaikan */ }
    if (gerbang) gerbang.hidden = true; document.body.classList.remove('gerbang-aktif'); window.scrollTo(0, 0);
  };
  const tTanpa = document.getElementById('pc-tanpa');
  if (tTanpa) tTanpa.addEventListener('click', tutupGerbang);
  const tContoh = document.getElementById('pc-contoh');
  if (tContoh) tContoh.addEventListener('click', () => { tutupGerbang(); const c = document.getElementById('coba-contoh'); if (c) c.click(); });
  if (SIAP) document.querySelectorAll('[data-akun-pilih],[data-akun-buat]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => {
      try { localStorage.setItem(K_PILIH, '1'); } catch (e) { alert('Browser ini tidak mengizinkan penyimpanan, jadi akun belum bisa dipakai.'); return; }
      location.href = location.pathname;
    });
  });
  return;
}
const API_URL = typeof RKT_API !== 'undefined' ? RKT_API : '';
const KLIEN = typeof GOOGLE_CLIENT_ID !== 'undefined' ? GOOGLE_CLIENT_ID : '';
if (!API_URL || !KLIEN) {
  window.RKT_AKUN = { aktif: false, dok: null, sesi: () => '' };
  if (UJI) {
    const m = document.querySelector('main'), d = document.createElement('div');
    d.id = 'akun-belum-dipasang'; d.className = 'akun-awas'; d.setAttribute('role', 'status');
    d.textContent = 'Server akun belum dipasang. RKT tetap bisa dipakai seperti biasa, dengan pekerjaan tersimpan di browser ini.';
    if (m) m.insertBefore(d, m.firstChild);
  }
  return;
}

const GSI_URL = 'https://accounts.google.com/gsi/client';
const WA = '6281196939694', KONTAK = 'Admin, WA 0811-9693-9694';
const K_SESI = 'rkt-akun-sesi', K_PENGGUNA = 'rkt-akun-pengguna', K_PINDAH = 'rkt-akun-pindah-lokal', K_LAMA = 'rkt-pbd-v3', K_KOSONG = 'rkt-akun:kosong';
const MAKS_SIMPAN = 2097152;
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/* ---------- alat kecil ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } };
const lsJson = (k) => { try { const t = lsGet(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const sesi = () => lsGet(K_SESI) || '';
const pengguna = () => lsJson(K_PENGGUNA);
const tautWa = (teks) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(teks);
const awalan = () => (UJI ? '?akun=uji' : '');
const taSlash = (ta) => String(ta).replace('-', '/');
const taStrip = (ta) => String(ta).replace('/', '-');
const taSah = (ta) => { const m = /^(\d{4})\/(\d{4})$/.exec(String(ta)); return !!m && +m[2] === +m[1] + 1; };
function taSekarang() { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return y + '/' + (y + 1); }
function waktu(iso) { const d = new Date(iso); if (!iso || isNaN(d)) return ''; const p2 = (n) => String(n).padStart(2, '0'); return d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() + ' ' + p2(d.getHours()) + '.' + p2(d.getMinutes()); }
const kunciDok = (npsn, ta) => 'rkt-akun:' + npsn + ':' + taStrip(ta);

/* ---------- bagian sinkron: tentukan kunci penyimpanan SEBELUM rkt.js jalan ---------- */
let dok = null;
{
  const n = URLP.get('sekolah'), t = URLP.get('ta');
  if (n && t && /^\d{8}$/.test(n) && /^\d{4}-\d{4}$/.test(t) && sesi()) {
    const meta = lsJson(kunciDok(n, t) + ':meta');
    if (meta && meta.npsn === n && meta.peran) {
      dok = { npsn: n, ta: taSlash(t), peran: meta.peran, nama: meta.nama || '' };
      window.RKT_KUNCI = kunciDok(n, t);
      window.RKT_PERAN = meta.peran;
    }
  }
  if (!dok) { window.RKT_KUNCI = K_KOSONG; lsDel(K_KOSONG); document.body.classList.add('akun-layar-aktif'); }
  else document.body.classList.add('akun-dok');
}

/* ---------- jaringan ---------- */
async function api(aksi, isi) {
  const badan = Object.assign({ aksi }, isi || {});
  if (aksi !== 'masuk' && !('sesi' in badan) && sesi()) badan.sesi = sesi();
  let r;
  try {
    const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(badan) });
    r = await res.json();
  } catch (e) { return { ok: false, kode: 'JARINGAN', pesan: 'Tidak bisa terhubung ke server. Periksa sambungan internet Anda, lalu coba lagi.' }; }
  if (!r || typeof r !== 'object') r = { ok: false, kode: 'GAGAL', pesan: 'Jawaban server tidak dikenali. Coba lagi sebentar.' };
  if (r.ok === false && r.kode === 'SESI_HABIS' && aksi !== 'masuk' && aksi !== 'buatKodePindah') {
    hapusSesi();
    document.dispatchEvent(new CustomEvent('rkt-sesi-habis', { detail: { aksi } }));
  }
  return r;
}
// Untuk layar akun: sesi habis -> kembali ke layar masuk, mengembalikan null.
async function apiLayar(aksi, isi) {
  const r = await api(aksi, isi);
  if (r.ok === false && r.kode === 'SESI_HABIS' && aksi !== 'buatKodePindah') { tampilMasuk('Sesi Anda sudah habis. Silakan masuk lagi.'); return null; }
  return r;
}
function hapusSesi() { lsDel(K_SESI); lsDel(K_PENGGUNA); }

/* ---------- layar ---------- */
const layarEl = () => $('#akun-layar');
function layar(html) { const el = layarEl(); el.innerHTML = html; el.hidden = false; return el; }
const waAdmin = (teks, label) => `<a class="btn ghost kecil" href="${esc(tautWa(teks))}" target="_blank" rel="noopener">${esc(label || 'Hubungi Admin lewat WA')}</a>`;

/* GSI dimuat dari jaringan hanya saat layar masuk dibutuhkan, dan hanya di mode akun. */
let gsiJanji = null, gsiSiap = false;
function muatGsi() {
  if (window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve();
  if (gsiJanji) return gsiJanji;
  gsiJanji = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = GSI_URL; s.async = true;
    s.onload = () => res(); s.onerror = () => { gsiJanji = null; rej(new Error('gsi')); };
    document.head.appendChild(s);
  });
  return gsiJanji;
}
// Satu initialize untuk seluruh halaman; tujuan kredensial bisa diganti (masuk biasa atau konfirmasi pindah akun).
let tujuanKredensial = null;
function siapkanGsi() {
  const g = window.google.accounts.id;
  if (!gsiSiap) { g.initialize({ client_id: KLIEN, callback: (r) => (tujuanKredensial || diKredensial)(r), auto_select: false }); gsiSiap = true; }
  return g;
}
// Antarmuka bersama: memuat GSI bila perlu, initialize sekali per halaman, mengarahkan kredensial ke fn.
// Mengembalikan Promise<fungsi pulih>; memanggil fungsi itu mengembalikan tujuan sebelumnya (masuk biasa bila belum ada).
async function pakaiGsi(fn) {
  await muatGsi(); siapkanGsi();
  const lama = tujuanKredensial; tujuanKredensial = fn;
  return () => { if (tujuanKredensial === fn) tujuanKredensial = lama; };
}
function pesanGagalMasuk(pesan) {
  return `<div id="akun-gagal" class="pesan buruk akun-gagal" role="alert">
    <p>${esc(pesan)}</p>
    <p class="akun-tenang">Bila akun belajar.id Anda tidak bisa dipakai (misalnya diblokir oleh admin domain), <b>akun Google lain, misalnya Gmail pribadi, boleh dipakai</b>. RKT gratis untuk semua akun Google. Masih terkendala? Hubungi ${KONTAK}.</p>
    <p>${waAdmin('Halo Admin, saya tidak bisa masuk ke RKT Berbasis Data dengan akun Google saya. Mohon bantuannya.')}</p>
  </div>`;
}
function tampilMasuk(pesan) {
  layar(`<div class="akun-kotak" id="akun-masuk">
    <h2>Masuk / buat akun dengan Google</h2>
    <p class="sub">Cukup masuk dengan akun Google, tanpa membuat kata sandi baru. RKT sekolah tersimpan di akun: tahun depan tinggal dibuka dan diperbarui, bisa dari perangkat mana pun, dan bisa dikerjakan bersama tim. <b>Gratis untuk semua sekolah.</b></p>
    <ul class="janji">
      <li>Disarankan memakai akun <b>belajar.id</b> (…@belajar.id). Akun Google lain, misalnya Gmail pribadi, juga boleh.</li>
      <li>Berkas Excel Rapor dibaca di perangkat Anda dan tidak dikirim ke server. Kunci AI juga tetap di perangkat.</li>
      <li>Sudah terlanjur mengerjakan tanpa akun? Tidak perlu mengulang: setelah masuk, pekerjaan di perangkat ini bisa dipindahkan ke akun.</li>
    </ul>
    <div id="akun-gsi" class="akun-gsi" aria-live="polite"><span class="kecil">Memuat tombol masuk…</span></div>
    <details class="lipat akun-cara-masuk"><summary><span class="bk">▸ Lihat</span><span class="tt">▾ Sembunyikan</span> <b>Cara masuk bila email belum tersimpan di laptop ini</b></summary><div class="lipat-isi"><ol>
      <li>Klik tombol biru <b>Masuk dengan Google</b> di atas. Jendela Google terbuka.</li>
      <li>Bila muncul daftar akun, pilih akun sekolah. Bila akun sekolah tidak ada di daftar, klik <b>Gunakan akun lain</b>.</li>
      <li>Ketik <b>alamat email</b> (misalnya …@belajar.id), klik <b>Berikutnya</b>, lalu ketik <b>kata sandi email</b> itu.</li>
    </ol><p class="kecil">Email dan kata sandi diketik di halaman Google, bukan di aplikasi ini, jadi kata sandi tidak pernah dilihat aplikasi. Jendela Google tidak muncul? Izinkan jendela pop-up untuk situs ini, atau buka aplikasi di browser Chrome (bukan dari dalam WhatsApp). Di laptop bersama, setelah selesai klik <b>Keluar</b>, lalu keluar juga dari akun Google di browser.</p></div></details>
    ${pesan ? pesanGagalMasuk(pesan) : ''}
    <p class="kecil">Dengan masuk, Anda menyetujui pengolahan data seperti dijelaskan di <a href="privasi.html" target="_blank" rel="noopener">Kebijakan Privasi</a>.</p>
    ${PILIH ? '<p><button type="button" class="btn ghost" id="akun-tanpa">← Pakai sekali tanpa akun</button></p><p class="kecil">Tanpa akun, pekerjaan tersimpan di browser perangkat ini saja.</p>' : ''}
  </div>`);
  muatGsi().then(() => {
    const g = siapkanGsi();
    const wadah = $('#akun-gsi'); if (!wadah) return;
    wadah.innerHTML = '';
    g.renderButton(wadah, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: 300 });
  }).catch(() => {
    const w = $('#akun-gsi'); if (w) w.innerHTML = pesanGagalMasuk('Tombol masuk Google tidak bisa dimuat. Periksa sambungan internet Anda, lalu muat ulang halaman ini.');
  });
}
async function diKredensial(resp) {
  const w = $('#akun-gsi'); if (w) w.innerHTML = '<span class="kecil">Memeriksa akun…</span>';
  const r = await api('masuk', { idToken: resp && resp.credential });
  if (!r.ok) { tampilMasuk(r.pesan || 'Masuk belum berhasil.'); return; }
  lsSet(K_SESI, r.sesi);
  lsSet(K_PENGGUNA, JSON.stringify(r.pengguna || {}));
  lanjut();
}

function tampilSetuju() {
  layar(`<div class="akun-kotak" id="akun-persetujuan">
    <h2>Satu langkah lagi: pemberitahuan privasi</h2>
    <p>Agar pekerjaan tersimpan di akun, RKT menyimpan <b>email dan nama akun Google Anda</b>, daftar sekolah yang Anda kelola, dan <b>isi dokumen RKT</b> yang Anda susun. Data dipakai hanya untuk menyusun dokumen sekolah dan dukungan teknis, tidak untuk rekap atau analisis lain. Admin dapat membaca data bila diperlukan untuk dukungan, pemulihan, atau serah terima. Berkas Excel Rapor mentah dan kunci AI tidak pernah dikirim.</p>
    <label class="akun-centang"><input type="checkbox" id="akun-setuju"> Saya sudah membaca <a href="privasi.html" target="_blank" rel="noopener">Kebijakan Privasi</a> dan setuju.</label>
    <p><button type="button" class="btn" id="akun-setuju-lanjut" disabled>Lanjut</button> <button type="button" class="btn ghost" data-akun-keluar>Keluar</button></p>
    <p id="akun-setuju-pesan" class="pesan buruk" role="alert"></p>
  </div>`);
}
async function simpanSetuju() {
  const tombol = $('#akun-setuju-lanjut'); tombol.disabled = true;
  const r = await apiLayar('setujuPrivasi'); if (!r) return;
  if (!r.ok) { $('#akun-setuju-pesan').textContent = r.pesan || 'Belum berhasil menyimpan persetujuan.'; tombol.disabled = false; return; }
  const p = pengguna() || {}; p.setujuPrivasi = true; lsSet(K_PENGGUNA, JSON.stringify(p));
  lanjut();
}

// Setelah masuk dan setuju: buka dokumen bila alamat memintanya, bila tidak tampilkan Sekolah saya.
function lanjut() {
  const p = pengguna();
  if (p && p.setujuPrivasi !== true) { tampilSetuju(); return; }
  const n = URLP.get('sekolah'), t = URLP.get('ta');
  if (!dok && n && t && /^\d{8}$/.test(n) && /^\d{4}-\d{4}$/.test(t)) { bukaSekolah(n, t); return; }
  tampilSekolah();
}

/* ---------- Sekolah saya ---------- */
let daftar = { sekolah: [], undangan: [], pengajuan: [] };
const namaPeran = { pemilik: 'pemilik', penyusun: 'penyusun', pembaca: 'pembaca' };
function pilihanTa(s) {
  const ada = (s.ta || []).slice().sort().reverse(), baru = taSekarang();
  const o = ada.map((t) => `<option value="${esc(t)}"${t === s.taTerakhir ? ' selected' : ''}>${esc(t)}</option>`);
  if (!ada.includes(baru) && s.peran !== 'pembaca') o.push(`<option value="${esc(baru)}"${ada.length ? '' : ' selected'}>Buat ${esc(baru)}</option>`);
  return o.join('');
}
function kartuSekolah(s) {
  const pilihan = pilihanTa(s);
  const info = s.taTerakhir ? `Tahun ajaran terakhir ${esc(s.taTerakhir)}${s.langkah ? ' · Langkah terakhir: ' + esc(String(s.langkah).replace('p', '') ) + ' dari 5' : ''}${s.diubah ? ' · Diubah ' + esc(waktu(s.diubah)) : ''}` : 'Belum ada pekerjaan tersimpan.';
  return `<div class="akun-kartu" data-kartu="${esc(s.npsn)}">
    <h3>${esc(s.nama)}</h3>
    <p class="kecil">NPSN ${esc(s.npsn)} · Peran saya: <b>${esc(namaPeran[s.peran] || s.peran)}</b></p>
    <p class="kecil">${info}</p>
    ${s.peran === 'pemilik' ? '<p><button type="button" class="btn ghost kecil" data-bagikan>Bagikan / Serahkan</button></p>' : ''}
    ${pilihan ? `<p class="akun-baris"><label>Tahun ajaran <select data-ta>${pilihan}</select></label> <button type="button" class="btn" data-buka>Buka</button></p>` : '<p class="kecil">Pemilik atau penyusun belum menyimpan pekerjaan di sekolah ini.</p>'}
  </div>`;
}
function kartuUndangan(u) {
  const teks = u.jenis === 'serah'
    ? `<b>${esc(u.dari)}</b> ingin menyerahkan sekolah <b>${esc(u.nama)}</b> (NPSN ${esc(u.npsn)}) kepada Anda sebagai pemilik.`
    : `<b>${esc(u.dari)}</b> mengundang Anda ke sekolah <b>${esc(u.nama)}</b> (NPSN ${esc(u.npsn)}) sebagai ${esc(namaPeran[u.peran] || u.peran)}.`;
  return `<div class="akun-kartu akun-undangan" data-undangan="${esc(u.id)}"><p>${teks}</p>
    <p class="akun-baris"><button type="button" class="btn sage" data-jawab="terima">Terima</button> <button type="button" class="btn ghost" data-jawab="tolak">Tolak</button></p></div>`;
}

function lamaLokal() {
  if (lsGet(K_PINDAH)) return null;
  const s = lsJson(K_LAMA);
  return s && s.data && !s.demo ? s : null;
}
function kotakPindah(lama) {
  const id = lama.identitas || {}, npsn = /^\d{8}$/.test(String(id.npsn || '')) ? String(id.npsn) : '';
  const bisa = daftar.sekolah.filter((s) => s.peran === 'pemilik' || s.peran === 'penyusun');
  const opsi = bisa.map((s) => `<option value="${esc(s.npsn)}"${s.npsn === npsn ? ' selected' : ''}>${esc(s.nama)} (NPSN ${esc(s.npsn)})</option>`);
  if (npsn && !daftar.sekolah.some((s) => s.npsn === npsn)) opsi.push(`<option value="__baru__" selected>Sekolah baru: ${esc(id.sekolah || 'tanpa nama')} (NPSN ${esc(npsn)})</option>`);
  const ta = taSah(id.ta) ? [id.ta] : []; if (!ta.includes(taSekarang())) ta.push(taSekarang());
  const ket = `${id.sekolah ? esc(id.sekolah) : 'sekolah tanpa nama'}${npsn ? ', NPSN ' + esc(npsn) : ''}`;
  return `<div class="akun-kotak" id="akun-pindah">
    <h3>Pindahkan pekerjaan di perangkat ini ke akun</h3>
    <p>Di browser ini ada pekerjaan RKT dari sebelum Anda memakai akun (${ket}). Pindahkan ke akun agar tersimpan aman dan bisa dibuka dari perangkat lain. Salinan di perangkat ini <b>tidak dihapus</b>.</p>
    ${opsi.length ? `<p class="akun-baris"><label>Pindahkan ke <select id="akun-pindah-tujuan">${opsi.join('')}</select></label> <label>Tahun ajaran <select id="akun-pindah-ta">${ta.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label></p>
    <p class="akun-baris"><button type="button" class="btn" id="akun-pindah-ya">Pindahkan sekarang</button> <button type="button" class="btn ghost" id="akun-pindah-nanti">Nanti saja</button> <button type="button" class="btn ghost" id="akun-pindah-tidak">Tidak usah, jangan tanya lagi</button></p>`
      : `<p class="kecil">Tambahkan sekolahnya dulu lewat <b>+ Tambah sekolah</b> di bawah, lalu pindahkan pekerjaan ini.</p><p><button type="button" class="btn ghost" id="akun-pindah-tidak">Tidak usah, jangan tanya lagi</button></p>`}
    <p id="akun-pindah-pesan" class="pesan buruk" role="alert"></p>
  </div>`;
}

async function tampilSekolah(pesan, ok) {
  layar('<div class="akun-kotak"><p class="kecil">Memuat daftar sekolah…</p></div>');
  const r = await apiLayar('daftarSekolah'); if (!r) return;
  if (!r.ok) { layar(`<div class="akun-kotak"><p class="pesan buruk" role="alert">${esc(r.pesan || 'Daftar sekolah belum bisa dimuat.')}</p><p><button type="button" class="btn" data-akun-ulang>Coba lagi</button> <button type="button" class="btn ghost" data-akun-keluar>Keluar</button></p></div>`); return; }
  daftar = { sekolah: r.sekolah || [], undangan: r.undangan || [], pengajuan: r.pengajuan || [] };
  const lama = lamaLokal(), p = pengguna() || {};
  layar(`<div id="akun-sekolah-saya">
    <div class="akun-bar"><h2>Sekolah saya</h2><span class="kecil">${p.email ? 'Masuk sebagai <b>' + esc(p.email) + '</b>' : ''} <button type="button" class="btn ghost kecil" id="akun-akun-daftar">Akun</button> <button type="button" class="btn ghost kecil" id="akun-keluar-daftar" data-akun-keluar>Keluar</button></span></div>
    ${pesan ? `<p class="pesan ${ok ? '' : 'buruk'}" role="status">${esc(pesan)}</p>` : ''}
    ${daftar.undangan.length ? `<h3>Undangan untuk Anda</h3>${daftar.undangan.map(kartuUndangan).join('')}` : ''}
    ${daftar.pengajuan.length ? `<h3>Pengajuan ke Admin</h3>${daftar.pengajuan.map(kartuPengajuan).join('')}` : ''}
    ${lama ? kotakPindah(lama) : ''}
    ${daftar.sekolah.length ? daftar.sekolah.map(kartuSekolah).join('') : '<p class="akun-kosong">Anda belum punya sekolah di sini. Tambahkan sekolah Anda di bawah, atau terima undangan dari pemilik sekolah.</p>'}
    <p><button type="button" class="btn sage" id="akun-tambah-buka">+ Tambah sekolah</button> <button type="button" class="btn ghost" id="akun-kode-buka">Saya punya kode pindah</button></p>
    <p class="kecil akun-pemilik-lama">Pemilik lama tidak bisa dihubungi? Isi NPSN sekolahnya: <input type="text" id="akun-pl-npsn" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="NPSN sekolah"> <button type="button" class="btn ghost kecil" id="akun-pl-ajukan">Ajukan serah terima ke Admin</button></p>
    <div id="akun-pl-hasil"></div>
    <form id="akun-tambah" class="akun-kotak" hidden>
      <h3>Tambah sekolah</h3>
      <p class="akun-baris"><label>NPSN (8 angka)<br><input type="text" id="akun-npsn" inputmode="numeric" maxlength="8" autocomplete="off"></label>
      <label>Nama sekolah<br><input type="text" id="akun-nama" maxlength="120" autocomplete="off" placeholder="mis. SD NEGERI CONTOH"></label></p>
      <p class="kecil">Siapa yang mendaftarkan sebuah NPSN lebih dulu menjadi pemilik sekolah itu. Salah daftar bisa dibetulkan lewat ${KONTAK}.</p>
      <p><button type="submit" class="btn" id="akun-tambah-simpan">Simpan sekolah</button> <button type="button" class="btn ghost" id="akun-tambah-batal">Batal</button></p>
      <p id="akun-tambah-pesan" class="pesan buruk" role="alert"></p>
    </form>
    <div id="akun-sudah-ada" class="akun-kotak akun-awas" hidden></div>
  </div>`);
}

async function tambahSekolah() {
  const npsn = $('#akun-npsn').value.trim(), nama = $('#akun-nama').value.trim().replace(/\s+/g, ' '), pe = $('#akun-tambah-pesan');
  pe.textContent = ''; $('#akun-sudah-ada').hidden = true;
  if (!/^\d{8}$/.test(npsn)) { pe.textContent = 'NPSN harus 8 angka.'; return; }
  if (!nama) { pe.textContent = 'Nama sekolah wajib diisi.'; return; }
  const tombol = $('#akun-tambah-simpan'); tombol.disabled = true;
  const r = await apiLayar('tambahSekolah', { npsn, nama }); if (!r) return;
  tombol.disabled = false;
  if (r.ok) { tampilSekolah('Sekolah ditambahkan. Anda menjadi pemilik ' + nama + '.', true); return; }
  if (r.kode === 'SUDAH_ADA') { tampilSudahAda(r, npsn, nama); return; }
  pe.textContent = r.pesan || 'Sekolah belum bisa ditambahkan.';
}
function tampilSudahAda(r, npsn, nama) {
  const el = $('#akun-sudah-ada');
  el.innerHTML = `<h3>NPSN ${esc(npsn)} sudah terdaftar</h3>
    <p>Pemilik yang tercatat: <b>${esc(r.pemilikSamar || '(disamarkan)')}</b>. Yang bisa dilakukan:</p>
    <ol><li>Minta pemilik itu membagikan sekolah ke email Anda, atau menyerahkannya, lewat tombol <b>Bagikan / Serahkan</b>. Undangannya akan muncul di halaman ini.</li>
    <li>Bila pemilik tidak bisa dihubungi, ajukan serah terima ke Admin. Admin memeriksa buktinya (misalnya SK pengangkatan atau Plt), lalu menyetujui. Tidak ada pengambilalihan otomatis.</li></ol>
    <p><button type="button" class="btn" id="akun-ajukan" data-npsn="${esc(npsn)}" data-nama="${esc(nama)}">Ajukan serah terima ke Admin</button></p>
    <div id="akun-ajukan-hasil"></div>`;
  el.hidden = false;
}

/* Pengajuan serah terima ke Admin: tersimpan di server dan muncul di Kendali; Admin tinggal menyetujui. */
const teksBuktiSk = (npsn, nama) => `Halo Admin, saya sudah mengajukan serah terima sekolah di RKT Berbasis Data. Berikut foto SK saya.\nNPSN: ${npsn}${nama ? '\nNama sekolah: ' + nama : ''}\nEmail saya: ${(pengguna() || {}).email || ''}`;
async function ajukanSerah(npsn, nama, w, tombol) {
  if (!/^\d{8}$/.test(npsn)) { w.innerHTML = '<p class="pesan buruk" role="alert">NPSN harus 8 angka.</p>'; return; }
  tombol.disabled = true;
  const r = await apiLayar('ajukanSerah', { npsn }); if (!r) return;
  if (!r.ok) { tombol.disabled = false; w.innerHTML = `<p class="pesan buruk" role="alert">${esc(r.pesan || 'Pengajuan belum bisa dikirim.')}</p>`; return; }
  w.innerHTML = `<div class="pesan" role="status" id="akun-ajukan-ok"><p>${r.sudah ? 'Pengajuan untuk sekolah ini sudah ada dan sedang menunggu Admin.' : 'Pengajuan terkirim ke Admin.'} Setelah disetujui, sekolah ini muncul di halaman Sekolah saya dengan peran pemilik.</p>
    <p>Agar cepat diperiksa, kirim foto SK pengangkatan atau Plt ke Admin: ${waAdmin(teksBuktiSk(npsn, nama), 'Kirim bukti SK lewat WA')}</p></div>`;
}
function kartuPengajuan(a) {
  const sk = `<b>${esc(a.nama || 'sekolah')}</b> (NPSN ${esc(a.npsn)})`;
  if (a.status === 'tolak') return `<div class="akun-kartu akun-awas" data-pengajuan="${esc(a.id)}"><p>Pengajuan serah terima ${sk} <b>tidak disetujui</b> Admin${a.catatan ? ': ' + esc(a.catatan) : '.'}</p><p class="kecil">Bila ada pertanyaan, hubungi Admin, ${KONTAK}.</p></div>`;
  return `<div class="akun-kartu" data-pengajuan="${esc(a.id)}"><p>Pengajuan serah terima ${sk} <b>menunggu pemeriksaan Admin</b>${a.dibuat ? ' (diajukan ' + esc(waktu(a.dibuat)) + ')' : ''}.</p>
    <p class="kecil">Setelah disetujui, sekolah ini muncul di bawah dengan peran pemilik. Belum mengirim SK? ${waAdmin(teksBuktiSk(a.npsn, a.nama), 'Kirim bukti SK lewat WA')}</p></div>`;
}

async function jawabUndangan(id, terima) {
  const r = await apiLayar('jawabUndangan', { id, terima }); if (!r) return;
  tampilSekolah(r.ok ? (terima ? 'Undangan diterima.' : 'Undangan ditolak.') : (r.pesan || 'Undangan belum bisa dijawab.'), r.ok);
}

/* ---------- pindahkan pekerjaan lama ---------- */
async function pindahkan() {
  const lama = lamaLokal(), pe = $('#akun-pindah-pesan'); if (!lama) return;
  pe.textContent = '';
  const tujuan = $('#akun-pindah-tujuan').value, ta = $('#akun-pindah-ta').value, id = lama.identitas || {};
  if (JSON.stringify(lama).length > MAKS_SIMPAN) { pe.textContent = 'Pekerjaan di perangkat ini lebih dari 2 MB, biasanya karena logo. Perkecil logo dulu, lalu coba lagi.'; return; }
  $('#akun-pindah-ya').disabled = true;
  const pulih = () => { const t = $('#akun-pindah-ya'); if (t) t.disabled = false; };
  let npsn = tujuan;
  if (tujuan === '__baru__') {
    npsn = String(id.npsn);
    const t = await apiLayar('tambahSekolah', { npsn, nama: String(id.sekolah || '').trim() || 'Sekolah ' + npsn }); if (!t) return;
    if (!t.ok) { pulih(); if (t.kode === 'SUDAH_ADA') { pe.textContent = `NPSN ${npsn} sudah punya pemilik (${t.pemilikSamar || 'disamarkan'}). Minta pemilik membagikan sekolah ke Anda, lalu pindahkan lagi.`; } else pe.textContent = t.pesan || 'Sekolah belum bisa ditambahkan.'; return; }
  }
  const b = await apiLayar('bukaDokumen', { npsn, ta }); if (!b) return;
  if (!b.ok) { pulih(); pe.textContent = b.pesan || 'Dokumen belum bisa dibuka.'; return; }
  if (b.versi > 0) { pulih(); pe.textContent = `Tahun ajaran ${ta} di sekolah itu sudah berisi pekerjaan. Pilih tahun ajaran atau sekolah lain agar tidak menimpa.`; return; }
  const s = await apiLayar('simpanDokumen', { npsn, ta, versiDasar: b.versi, isi: lama }); if (!s) return;
  if (!s.ok) { pulih(); pe.textContent = s.kode === 'TERLALU_BESAR' ? 'Pekerjaan terlalu besar untuk disimpan. Perkecil logo, lalu coba lagi.' : (s.pesan || 'Pekerjaan belum bisa dipindahkan.'); return; }
  lsSet(K_PINDAH, 'selesai');
  const nm = (daftar.sekolah.find((x) => x.npsn === npsn) || {}).nama || String(id.sekolah || '');
  bukaSekolah(npsn, ta, nm);
}

/* ---------- membuka dokumen ---------- */
async function bukaSekolah(npsn, ta, nama) {
  ta = taSlash(ta);
  const r = await apiLayar('bukaDokumen', { npsn, ta }); if (!r) return;
  if (!r.ok) { tampilSekolah(r.pesan || 'Dokumen belum bisa dibuka.'); return; }
  const kunci = kunciDok(npsn, ta), lama = lsJson(kunci + ':meta');
  if (!nama) nama = (daftar.sekolah.find((x) => x.npsn === npsn) || {}).nama || (lama && lama.nama) || '';
  let tulis = true;
  if (lama && lama.kotor) {
    // Ada pekerjaan lokal yang belum tersimpan di server: jangan ditimpa (Task 7 mencocokkan versinya).
    lama.peran = r.peran; lama.nama = nama; tulis = lsSet(kunci + ':meta', JSON.stringify(lama));
  } else {
    if (r.isi) tulis = lsSet(kunci, JSON.stringify(r.isi)); else lsDel(kunci);
    tulis = tulis && lsSet(kunci + ':meta', JSON.stringify({ versi: r.versi, peran: r.peran, kotor: false, diubah: r.diubah || '', npsn, ta, nama }));
  }
  if (!tulis) { tampilSekolah('Penyimpanan browser penuh, dokumen belum bisa dibuka. Hapus data lama di browser lalu coba lagi.'); return; }
  location.href = location.pathname + '?sekolah=' + npsn + '&ta=' + taStrip(ta) + (UJI ? '&akun=uji' : '');
}

/* ---------- keluar dan ganti sekolah ---------- */
const sebelumPergi = [];
async function jalankanKait() { for (const f of sebelumPergi.slice()) { try { await f(); } catch (e) { /* jangan menahan */ } } }
function bersihkanCache() {
  const kunci = [];
  try { for (let i = 0; i < localStorage.length; i++) kunci.push(localStorage.key(i)); } catch (e) { return; }
  kunci.forEach((k) => {
    const m = /^(rkt-akun:\d{8}:\d{4}-\d{4})(:meta|-cadangan)?$/.exec(k || '');
    if (!m) return;
    const meta = lsJson(m[1] + ':meta');
    if (!(meta && meta.kotor === true)) lsDel(k);   // yang belum tersimpan di server tetap dipertahankan
  });
  lsDel(K_KOSONG);
}
async function keluar() {
  tutupDialog();
  await jalankanKait();
  if (sesi()) await api('keluar');
  hapusSesi(); bersihkanCache();
  if (PILIH) { tanpaAkun(); return; }   // akun pilihan: keluar = kembali ke pemakaian tanpa akun
  if (dok) location.href = location.pathname + awalan(); else tampilMasuk();
}
function tanpaAkun() { lsDel(K_PILIH); try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } location.href = location.pathname; }
async function gantiSekolah() { await jalankanKait(); location.href = location.pathname + awalan(); }

/* ---------- kepala halaman, panduan, banner NPSN (mode dokumen) ---------- */
function gambarKepala() {
  const k = $('#akun-kepala'); if (!k || !dok) return;
  k.innerHTML = `<div class="wadah akun-kepala-isi">
    <div class="akun-id"><b class="akun-sekolah">${esc(dok.nama || 'NPSN ' + dok.npsn)}</b> <span class="akun-meta">NPSN ${esc(dok.npsn)} · Tahun ajaran ${esc(dok.ta)} · Peran: <b>${esc(namaPeran[dok.peran] || dok.peran)}</b></span></div>
    <span class="status" id="akun-status" role="status" aria-live="polite"></span>
    <div class="akun-aksi">
      ${dok.peran === 'pemilik' ? '<button type="button" class="btn ghost kecil" id="akun-bagikan">Bagikan / Serahkan</button>' : ''}
      <button type="button" class="btn ghost kecil" id="akun-akun">Akun</button>
      <button type="button" class="btn ghost kecil" id="akun-ganti">Ganti sekolah</button>
      <button type="button" class="btn ghost kecil" id="akun-keluar">Keluar</button>
    </div></div>`;
  k.hidden = false;
}
function pasangPanduan() {
  const kunci = 'rkt-akun-panduan:' + dok.npsn;
  if (lsGet(kunci)) return;
  lsSet(kunci, '1');
  const m = $('main'), d = document.createElement('details');
  d.id = 'akun-panduan'; d.className = 'lipat akun-panduan'; d.open = true;
  d.innerHTML = `<summary><b>Sebelum mulai</b>: yang perlu disiapkan</summary><div class="lipat-isi">
    <ul>
      <li><b>Berkas yang disiapkan:</b> unduhan Excel PBD dari platform Rapor Pendidikan, data murid dan guru, alokasi dana BOS, nama dan NIP kepala sekolah, serta logo bila ada.</li>
      <li><b>Siapa yang diajak:</b> beberapa guru, perwakilan komite, dan operator sekolah. Prioritas dan rencana dibahas bersama, lalu disetujui (ACC) kepala sekolah.</li>
      <li><b>Saran waktu:</b> bagi pekerjaan menjadi beberapa pertemuan pendek, misalnya satu langkah per pertemuan, tidak harus selesai dalam sekali duduk.</li>
      <li><b>Tersimpan otomatis di akun:</b> Anda bisa berhenti kapan saja dan melanjutkan dari perangkat mana pun. Lihat keterangan "Tersimpan" di bagian atas halaman.</li>
    </ul>
    <p><button type="button" class="btn ghost kecil" id="akun-panduan-tutup">Mengerti, tutup</button></p></div>`;
  m.insertBefore(d, $('.pembuka', m) || m.firstChild);
}
function normNama(t) {
  return String(t || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').replace(/\bSD NEGERI\b|\bSD N\b/g, 'SDN').replace(/\bSD SWASTA\b/g, 'SDS').replace(/\s+/g, ' ').trim();
}
function banner(id) {
  let el = $('#' + id);
  if (!el) { el = document.createElement('div'); el.id = id; el.className = 'akun-awas'; el.setAttribute('role', 'alert'); el.hidden = true; const m = $('main'); m.insertBefore(el, $('#pita-demo', m) || m.firstChild); }
  return el;
}
function periksaNpsn() {
  if (!dok || !window.RKT) return;
  const el = banner('akun-npsn-awas'), en = banner('akun-nama-awas');
  const S = window.RKT.S();
  let beda = '', namaBerkas = '';
  if (S && !S.demo) {
    const v = String((S.identitas && S.identitas.npsn) || '').trim();
    if (/^\d{8}$/.test(v) && v !== dok.npsn) beda = v;
    // Berkas Rapor tidak memuat NPSN, hanya nama sekolah dari judul lembar: bandingkan nama.
    const a = normNama(S.data && S.data.sekolah), c = normNama(dok.nama);
    if (a && c && !a.includes(c) && !c.includes(a)) namaBerkas = String(S.data.sekolah).trim();
  }
  el.hidden = !beda;
  el.textContent = beda ? `NPSN berkas (${beda}) berbeda dengan sekolah yang dibuka (${dok.npsn}). Periksa kembali.` : '';
  en.hidden = !namaBerkas;
  en.textContent = namaBerkas ? `Nama sekolah di berkas Rapor (${namaBerkas}) berbeda dengan sekolah yang dibuka (${dok.nama}). Periksa kembali.` : '';
}

/* ---------- jendela: bagikan / serahkan, akun, kode pindah ---------- */
const emailSah = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
function bukaDialog(judul) {
  tutupDialog();
  const d = document.createElement('div'); d.className = 'akun-lapis'; d.id = 'akun-dialog';
  d.innerHTML = `<div class="akun-dialog-kotak" role="dialog" aria-modal="true" aria-labelledby="akun-dialog-judul">
    <div class="akun-bar"><h2 id="akun-dialog-judul">${esc(judul)}</h2><button type="button" class="btn ghost kecil" id="akun-dialog-tutup">Tutup</button></div>
    <div id="akun-dialog-isi"></div></div>`;
  document.body.appendChild(d);
}
let pulihGsi = null;
function tutupDialog() { const d = $('#akun-dialog'); if (d) d.remove(); if (pulihGsi) { pulihGsi(); pulihGsi = null; } }
const isiDialog = (html) => { const e = $('#akun-dialog-isi'); if (e) e.innerHTML = html; };
// Sesi habis di dalam jendela: tutup; layar Sekolah saya kembali ke layar masuk, halaman dokumen ditangani peristiwa 'rkt-sesi-habis'.
async function apiD(aksi, isi) {
  const r = await api(aksi, isi);
  if (r.ok === false && r.kode === 'SESI_HABIS' && aksi !== 'buatKodePindah') { tutupDialog(); if (!dok) tampilMasuk('Sesi Anda sudah habis. Silakan masuk lagi.'); return null; }
  return r;
}
const pesanD = (t, ok) => `<p class="pesan ${ok ? '' : 'buruk'}" role="${ok ? 'status' : 'alert'}">${esc(t)}</p>`;
const namaPeranTampil = { pemilik: 'Pemilik', penyusun: 'Penyusun', pembaca: 'Pembaca' };
const opsiPeran = (pilih) => ['penyusun', 'pembaca'].map((p) => `<option value="${p}"${p === pilih ? ' selected' : ''}>${namaPeranTampil[p]}</option>`).join('');

/* Bagikan / Serahkan (pemilik) */
let bag = null, serahEmail = '';
async function dialogBagikan(npsn, nama) {
  bag = { npsn, nama: nama || ('NPSN ' + npsn) };
  bukaDialog('Bagikan / Serahkan');
  isiDialog('<p class="kecil">Memuat daftar tim…</p>');
  await segarBagikan('');
}
async function segarBagikan(info) {
  if (!bag) return;
  const r = await apiD('anggota', { npsn: bag.npsn }); if (!r) return;
  if (!r.ok) { isiDialog(pesanD(r.pesan || 'Daftar tim belum bisa dimuat.')); return; }
  const baris = (r.anggota || []).map((a) => a.peran === 'pemilik'
    ? `<div class="akun-anggota" data-anggota="${esc(a.email)}"><span class="akun-email">${esc(a.email)}</span> <b>Pemilik</b></div>`
    : `<div class="akun-anggota" data-anggota="${esc(a.email)}"><span class="akun-email">${esc(a.email)}</span>
        <select data-ubah-peran aria-label="Peran ${esc(a.email)}">${opsiPeran(a.peran)}</select>
        <button type="button" class="btn ghost kecil" data-cabut>Cabut</button></div>`).join('');
  const tunggu = (r.tertunda || []).map((t) => `<div class="akun-anggota" data-tertunda="${esc(t.id)}"><span class="akun-email">${esc(t.email)}</span>
      ${t.jenis === 'serah' ? 'Serah terima (calon pemilik)' : esc(namaPeranTampil[t.peran] || t.peran)} <span class="kecil">menunggu jawaban</span>
      <button type="button" class="btn ghost kecil" data-batal-undangan>Batal</button></div>`).join('');
  isiDialog(`<p class="kecil">Sekolah <b>${esc(bag.nama)}</b> (NPSN ${esc(bag.npsn)}).</p>
    <div id="akun-bagi-info" aria-live="polite">${info}</div>
    <h3>Tim sekolah</h3>${baris || '<p class="akun-kosong">Belum ada anggota.</p>'}
    <div id="akun-bagi-pesan"></div>
    <h3>Undangan yang menunggu</h3>${tunggu || '<p class="akun-kosong">Tidak ada undangan yang menunggu. Undangan berlaku 30 hari dan bisa dibatalkan.</p>'}
    <h3>Bagikan ke</h3>
    <form id="akun-bagikan-form">
      <p class="akun-baris"><label>Email Google<br><input type="text" id="akun-bagi-email" inputmode="email" autocomplete="off" placeholder="nama@belajar.id"></label>
      <label>Peran<br><select id="akun-bagi-peran">${opsiPeran('penyusun')}</select></label>
      <button type="submit" class="btn" id="akun-bagi-kirim">Kirim undangan</button></p>
      <p class="kecil">Penyusun boleh mengisi, memberi ACC, dan mengubah urutan. Pembaca hanya melihat. Akun belajar.id disarankan, tetapi akun Google lain juga boleh.</p>
    </form>
    <h3>Serahkan ke KS penerus</h3>
    <div id="akun-serah-kotak"><form id="akun-serah-form">
      <p class="akun-baris"><label>Email Google penerus<br><input type="text" id="akun-serah-email" inputmode="email" autocomplete="off" placeholder="nama@belajar.id"></label>
      <button type="submit" class="btn ghost" id="akun-serah-lanjut">Serahkan…</button></p>
      <p class="kecil">Setelah penerus menerima, ia menjadi pemilik dan Anda menjadi pembaca.</p></form></div>`);
}
const tautBagi = (email) => 'https://wa.me/?text=' + encodeURIComponent(`Bapak/Ibu diundang ke RKT ${bag.nama} di bolonulis.github.io/rkt. Masuk dengan akun ${email}.`);
const infoUndangan = (email, serah) => `<div class="pesan" role="status"><p>${serah ? 'Permintaan serah terima' : 'Undangan'} untuk <b>${esc(email)}</b> sudah dibuat. Orang itu akan melihatnya di halaman Sekolah saya setelah masuk.</p>
  <p><a class="btn sage kecil" id="akun-wa-bagi" href="${esc(tautBagi(email))}" target="_blank" rel="noopener">Kirim pemberitahuan lewat WA</a></p></div>`;
async function kirimBagi() {
  const email = $('#akun-bagi-email').value.trim().toLowerCase(), peran = $('#akun-bagi-peran').value, pe = $('#akun-bagi-pesan');
  if (!emailSah(email)) { pe.innerHTML = pesanD('Tulis email Google yang benar, misalnya nama@belajar.id.'); return; }
  $('#akun-bagi-kirim').disabled = true;
  const r = await apiD('bagikan', { npsn: bag.npsn, email, peran }); if (!r) return;
  if (!r.ok) { $('#akun-bagi-kirim').disabled = false; pe.innerHTML = pesanD(r.pesan || 'Undangan belum bisa dibuat.'); return; }
  await segarBagikan(infoUndangan(email, false));
}
function konfirmasiSerah() {
  const email = $('#akun-serah-email').value.trim().toLowerCase(), pe = $('#akun-bagi-pesan');
  if (!emailSah(email)) { pe.innerHTML = pesanD('Tulis email Google penerus yang benar.'); return; }
  serahEmail = email; pe.innerHTML = '';
  $('#akun-serah-kotak').innerHTML = `<div class="akun-awas" id="akun-serah-konfirmasi"><p>Serahkan <b>${esc(bag.nama)}</b> ke <b>${esc(email)}</b>?</p>
    <p>Bila ia menerima, ia menjadi <b>pemilik</b> dan Anda menjadi <b>pembaca</b>: Anda tidak lagi bisa mengubah isi atau membagikan sekolah ini. Sebelum diterima, Anda tetap pemilik dan boleh membatalkannya.</p>
    <p><button type="button" class="btn" id="akun-serah-ya">Ya, serahkan</button> <button type="button" class="btn ghost" id="akun-serah-tidak">Tidak jadi</button></p></div>`;
}
async function kirimSerah() {
  $('#akun-serah-ya').disabled = true;
  const r = await apiD('serahkan', { npsn: bag.npsn, email: serahEmail }); if (!r) return;
  if (!r.ok) { $('#akun-bagi-pesan').innerHTML = pesanD(r.pesan || 'Serah terima belum bisa dibuat.'); await segarBagikan(''); $('#akun-bagi-pesan').innerHTML = pesanD(r.pesan || 'Serah terima belum bisa dibuat.'); return; }
  await segarBagikan(infoUndangan(serahEmail, true));
}
async function aksiAnggota(aksi, isi, sukses) {
  const r = await apiD(aksi, isi); if (!r) return;
  await segarBagikan('');
  const pe = $('#akun-bagi-pesan'); if (pe) pe.innerHTML = pesanD(r.ok ? sukses : (r.pesan || 'Belum berhasil.'), r.ok);
}

/* Akun (semua orang) */
function dialogAkun() {
  const p = pengguna() || {};
  bukaDialog('Akun');
  isiDialog(`<p>Masuk sebagai <b id="akun-email-saya">${esc(p.email || '')}</b></p>
    <p>${p.belajarId ? '<span class="akun-lencana" id="akun-lencana">Akun belajar.id</span>' : '<span class="akun-lencana biasa" id="akun-lencana">Akun Google biasa</span>'}</p>
    <p><button type="button" class="btn ghost" data-akun-keluar>Keluar</button></p>
    <h3>Pindah ke akun lain</h3>
    <p class="kecil">Misalnya Anda diangkat menjadi kepala sekolah dan mendapat akun belajar.id baru. Semua sekolah dan peran Anda ikut pindah ke akun baru, dan akun lama tidak bisa dipakai lagi di RKT. Bila akun lama sudah tidak aktif, hubungi ${KONTAK}.</p>
    <form id="akun-ganti-form"><p class="akun-baris"><label>Email akun baru<br><input type="text" id="akun-email-baru" inputmode="email" autocomplete="off" placeholder="nama@belajar.id"></label>
    <button type="submit" class="btn" id="akun-ganti-lanjut">Lanjut</button></p></form>
    <div id="akun-ganti-langkah"></div>`);
}
let emailBaru = '';
function langkahKonfirmasi(pesan) {
  const w = $('#akun-ganti-langkah'); if (!w) return;
  w.innerHTML = `${pesan ? pesanD(pesan) : ''}<div class="akun-kotak" id="akun-konfirmasi-google"><p>Satu langkah lagi: <b>konfirmasi dengan Google</b> memakai akun Anda yang sekarang (${esc((pengguna() || {}).email || '')}), supaya kode pindah ke <b>${esc(emailBaru)}</b> hanya bisa dibuat oleh Anda sendiri. Setelah itu kode dibuat.</p>
    <div id="akun-gsi-konfirmasi" class="akun-gsi"><span class="kecil">Memuat tombol Google…</span></div></div>`;
  if (pulihGsi) pulihGsi();
  pakaiGsi(diKonfirmasi).then((pulih) => {
    if (!$('#akun-gsi-konfirmasi')) { pulih(); return; }   // dialog sudah ditutup selagi GSI dimuat
    pulihGsi = pulih;
    const g = window.google.accounts.id, wd = $('#akun-gsi-konfirmasi'); if (!wd) return;
    wd.innerHTML = ''; g.renderButton(wd, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'id', width: 300 });
  }).catch(() => { const wd = $('#akun-gsi-konfirmasi'); if (wd) wd.innerHTML = pesanD('Tombol Google tidak bisa dimuat. Periksa sambungan internet Anda, lalu coba lagi.'); });
}
async function diKonfirmasi(resp) {
  const w = $('#akun-ganti-langkah'); if (!w) return;
  w.innerHTML = '<p class="kecil">Membuat kode…</p>';
  const r = await api('buatKodePindah', { emailBaru, idToken: resp && resp.credential });
  if (!$('#akun-ganti-langkah')) return;
  if (!r.ok) {
    if (r.kode === 'SESI_HABIS') langkahKonfirmasi('Konfirmasi Google sudah kedaluwarsa. Silakan ulangi: tekan tombol Google lagi.');
    else langkahKonfirmasi(r.pesan || 'Kode belum bisa dibuat.');
    return;
  }
  if (pulihGsi) { pulihGsi(); pulihGsi = null; }
  const sampai = waktu(r.berlakuSampai) || String(r.berlakuSampai || '');
  const teks = `Kode pindah RKT Berbasis Data: ${r.kode}\nBerlaku sampai ${sampai}.\nMasuk dengan akun ${emailBaru}, lalu pilih "Saya punya kode pindah".`;
  w.innerHTML = `<div class="akun-kotak" id="akun-kode-hasil"><p>Kode pindah ke <b>${esc(emailBaru)}</b>:</p>
    <p class="akun-kode" id="akun-kode-pindah">${esc(r.kode)}</p>
    <p class="kecil">Berlaku sampai ${esc(sampai)}. Masuk dengan akun baru, lalu pilih <b>Saya punya kode pindah</b> di halaman Sekolah saya dan masukkan kode ini.</p>
    <p><a class="btn sage kecil" id="akun-wa-kode" href="${esc('https://wa.me/?text=' + encodeURIComponent(teks))}" target="_blank" rel="noopener">Kirim ke diri sendiri lewat WA</a></p></div>`;
}

/* Saya punya kode pindah */
function dialogKode() {
  bukaDialog('Saya punya kode pindah');
  isiDialog(`<p>Masukkan kode pindah 8 huruf dan angka yang Anda buat dari akun lama (menu Akun, Pindah ke akun lain). Semua sekolah dan peran dari akun lama akan pindah ke akun ini.</p>
    <form id="akun-kode-form"><p class="akun-baris"><label>Kode pindah<br><input type="text" id="akun-kode" maxlength="12" autocomplete="off" autocapitalize="characters"></label>
    <button type="submit" class="btn" id="akun-kode-pakai">Pindahkan</button></p></form><div id="akun-kode-pesan"></div>`);
}
async function pakaiKode() {
  const kode = $('#akun-kode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), pe = $('#akun-kode-pesan');
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(kode)) { pe.innerHTML = pesanD('Kode pindah terdiri dari 8 huruf dan angka. Periksa kembali kodenya.'); return; }
  $('#akun-kode-pakai').disabled = true;
  const r = await apiD('pakaiKodePindah', { kode }); if (!r) return;
  if (!r.ok) { $('#akun-kode-pakai').disabled = false; pe.innerHTML = pesanD(r.pesan || 'Kode belum bisa dipakai.'); return; }
  isiDialog(`<p class="pesan" id="akun-kode-ok" role="status">${esc(String(r.jumlahSekolah))} sekolah dipindahkan.</p>
    <p class="kecil">Akun lama tidak bisa dipakai lagi di RKT.</p><p><button type="button" class="btn" id="akun-kode-selesai">Lihat sekolah saya</button></p>`);
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t) return;
  const id = t.id, bagian = $('#akun-dialog');
  if (id === 'akun-bagikan' && dok) dialogBagikan(dok.npsn, dok.nama);
  else if (id === 'akun-akun' || id === 'akun-akun-daftar') dialogAkun();
  else if (id === 'akun-kode-buka') dialogKode();
  else if (t.hasAttribute('data-bagikan') && layarEl() && layarEl().contains(t)) {
    const k = t.closest('[data-kartu]'); dialogBagikan(k.dataset.kartu, ((daftar.sekolah.find((x) => x.npsn === k.dataset.kartu)) || {}).nama);
  } else if (!bagian || !bagian.contains(t)) return;
  else if (id === 'akun-dialog-tutup') tutupDialog();
  else if (id === 'akun-kode-selesai') { tutupDialog(); tampilSekolah(); }
  else if (id === 'akun-serah-ya') kirimSerah();
  else if (id === 'akun-serah-tidak') { segarBagikan(''); }
  else if (t.hasAttribute('data-cabut')) {
    const em = t.closest('[data-anggota]').dataset.anggota;
    if (window.confirm('Cabut akses ' + em + ' dari sekolah ini?')) aksiAnggota('cabut', { npsn: bag.npsn, email: em }, 'Akses ' + em + ' dicabut.');
  } else if (t.hasAttribute('data-batal-undangan')) aksiAnggota('batalUndangan', { id: t.closest('[data-tertunda]').dataset.tertunda }, 'Undangan dibatalkan.');
});
document.addEventListener('change', (e) => {
  if (e.target.matches('[data-ubah-peran]') && bag) { const em = e.target.closest('[data-anggota]').dataset.anggota; aksiAnggota('ubahPeran', { npsn: bag.npsn, email: em, peran: e.target.value }, 'Peran ' + em + ' diubah menjadi ' + e.target.value + '.'); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#akun-dialog')) tutupDialog(); });
document.addEventListener('submit', (e) => {
  const f = e.target.id;
  if (f === 'akun-bagikan-form') { e.preventDefault(); kirimBagi(); }
  else if (f === 'akun-serah-form') { e.preventDefault(); konfirmasiSerah(); }
  else if (f === 'akun-kode-form') { e.preventDefault(); pakaiKode(); }
  else if (f === 'akun-ganti-form') {
    e.preventDefault();
    const em = $('#akun-email-baru').value.trim().toLowerCase(), w = $('#akun-ganti-langkah');
    if (!emailSah(em)) { w.innerHTML = pesanD('Tulis email akun baru yang benar, misalnya nama@belajar.id.'); return; }
    if (em === String((pengguna() || {}).email || '').toLowerCase()) { w.innerHTML = pesanD('Itu email akun yang sedang dipakai. Tulis email akun yang baru.'); return; }
    emailBaru = em; langkahKonfirmasi('');
  }
});

/* ---------- peristiwa ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a'); if (!t) return;
  if (t.id === 'akun-ganti') gantiSekolah();
  else if (t.id === 'akun-keluar' || t.hasAttribute('data-akun-keluar')) keluar();
  else if (t.id === 'akun-tanpa') tanpaAkun();
  else if (t.id === 'akun-panduan-tutup') { const d = $('#akun-panduan'); if (d) d.remove(); }
  else if (t.hasAttribute('data-akun-ulang')) tampilSekolah();
  else if (!layarEl() || !layarEl().contains(t)) return;
  else if (t.hasAttribute('data-buka')) { const k = t.closest('[data-kartu]'); bukaSekolah(k.dataset.kartu, $('select[data-ta]', k).value); }
  else if (t.hasAttribute('data-jawab')) jawabUndangan(t.closest('[data-undangan]').dataset.undangan, t.dataset.jawab === 'terima');
  else if (t.id === 'akun-setuju-lanjut') simpanSetuju();
  else if (t.id === 'akun-tambah-buka') { $('#akun-tambah').hidden = false; $('#akun-npsn').focus(); }
  else if (t.id === 'akun-tambah-batal') { $('#akun-tambah').hidden = true; $('#akun-sudah-ada').hidden = true; }
  else if (t.id === 'akun-ajukan') ajukanSerah(t.dataset.npsn, t.dataset.nama, $('#akun-ajukan-hasil'), t);
  else if (t.id === 'akun-pl-ajukan') ajukanSerah($('#akun-pl-npsn').value.replace(/\D/g, ''), '', $('#akun-pl-hasil'), t);
  else if (t.id === 'akun-pindah-ya') pindahkan();
  else if (t.id === 'akun-pindah-nanti') $('#akun-pindah').remove();
  else if (t.id === 'akun-pindah-tidak') { lsSet(K_PINDAH, 'tolak'); $('#akun-pindah').remove(); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'akun-setuju') $('#akun-setuju-lanjut').disabled = !e.target.checked; });
document.addEventListener('submit', (e) => { if (e.target.id === 'akun-tambah') { e.preventDefault(); tambahSekolah(); } });
document.addEventListener('rkt-berubah', periksaNpsn);

/* ---------- mulai ---------- */
gambarKepala();
document.addEventListener('DOMContentLoaded', () => {
  if (dok) { pasangPanduan(); periksaNpsn(); return; }
  const p = pengguna();
  if (!sesi()) tampilMasuk();
  else if (p && p.setujuPrivasi !== true) tampilSetuju();
  else lanjut();
});

/* ---------- antarmuka untuk berkas lain ----------
   RKT_AKUN.api(aksi, isi)       -> Promise<reply>; menambahkan sesi; SESI_HABIS menghapus sesi lalu memicu event 'rkt-sesi-habis'
   RKT_AKUN.sesi()               -> token sesi ('' bila belum masuk)
   RKT_AKUN.dok                  -> {npsn, ta('YYYY/YYYY'), peran, nama} | null
   RKT_AKUN.bukaSekolah(npsn,ta) -> bukaDokumen, tulis cache, lalu muat ulang ke ?sekolah=..&ta=..
   RKT_AKUN.keluar()             -> menjalankan sebelumPergi, keluar di server, hapus sesi dan cache yang sudah bersih
   RKT_AKUN.sebelumPergi         -> larik fungsi (boleh async) yang dijalankan sebelum Ganti sekolah / Keluar (mis. sinkron terakhir)
   RKT_AKUN.tampilMasuk(pesan)   -> layar masuk di #akun-layar (untuk masuk ulang saat sesi habis); RKT_AKUN.muatGsi()
   RKT_AKUN.status(teks)         -> mengisi elemen .status pada kepala halaman
   RKT_AKUN.pakaiGsi(fn)         -> Promise<pulih>: muat GSI, initialize sekali, kredensial berikutnya dikirim ke fn(resp); pulih() mengembalikan tujuan lama
   RKT_AKUN.pengguna()           -> {email,nama,belajarId,setujuPrivasi} | null */
window.RKT_AKUN = {
  aktif: true, api, sesi, dok, bukaSekolah, keluar, sebelumPergi, tampilMasuk, muatGsi, pakaiGsi, pengguna,
  status: (teks) => { const el = $('#akun-kepala .status'); if (el) el.textContent = teks || ''; },
  kunciDok, taSekarang, namaSekolah: () => (dok && dok.nama) || '',
};
})();
