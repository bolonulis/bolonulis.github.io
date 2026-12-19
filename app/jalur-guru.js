/* 74.16 (pemilik 19 Des 2026): Meja Guru "jalur 1-2-3-4" untuk wali kelas, ramah guru sepuh.
   Guru kelas melihat 4 langkah besar berurutan: 1 Isi Nilai → 2 Catatan Wali Kelas → 3 Kokurikuler → 4 Cetak Rapor,
   dengan tanda ✅/⏳ dan "👉 Lanjutkan di sini". Kartu menu lama, Segera hadir, dan tombol akun pindah ke "📂 Menu lainnya".
   Guru mapel (bukan wali kelas) hanya melihat langkah Isi Nilai. Beranda Sekolah (operator) tidak berubah.
   Tanda kemajuan dihitung dari data rapor kelas (rekapRombel, perhitungan sama dengan Cek & Cetak dan Kelengkapan),
   diambil diam-diam (tanpa layar tunggu), memakai data rapor yang sudah disiapkan di perangkat bila masih segar,
   dan disimpan sebentar di halaman agar bolak-balik ke Meja Guru tidak membebani server. Tombol langkah membuka
   menu yang sama dengan kartu lama (klik kartu aslinya), jadi semua penjaga "belum disimpan" tetap berlaku. */
(() => {
'use strict';
const SIMPAN_MENIT = 5;                       // hasil hitungan dipakai ulang selama 5 menit bila tidak ada isian baru
const CACHE = {};                              // 'rombel|semester' → { waktu, hasil } | { memuat } | { gagal }
const POLA_WALI = /^(Ketidakhadiran belum lengkap|Catatan wali kelas belum diisi|Ekstrakurikuler belum diisi|Keputusan (kenaikan kelas|kelulusan) belum diisi)/;
const POLA_KOK = /^Kokurikuler/;
let LAIN = false;                              // "Menu lainnya" terbuka

const $1 = s => document.querySelector(s);
const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
const ubahTerakhir = () => { try { return Number(localStorage.getItem('rapor-ubah-terakhir')) || 0; } catch (x) { return 0; } };
const semester = () => Number((typeof DATA !== 'undefined' && DATA && DATA.semester) || 1);
const peran = () => (typeof PERAN !== 'undefined' ? PERAN : null);
const rombelWali = () => { const p = peran(); return p && Array.isArray(p.k) ? p.k : []; };
const labelRombel = id => {
  const info = typeof PERAN_INFO !== 'undefined' && PERAN_INFO && PERAN_INFO.rombel ? PERAN_INFO.rombel.find(r => r.id === id) : null;
  return (info && (info.label || ('Kelas ' + info.kelas))) || '';
};

function gaya(){
  if ($1('#jg-gaya')) return;
  const g = document.createElement('style'); g.id = 'jg-gaya';
  g.textContent =
    'body.jalur-aktif:not(.jalur-lain) #v-beranda .menu .tile:not(.jg-langkah),body.jalur-aktif:not(.jalur-lain):not(.jalur-dasbor) #v-beranda .segera,' +
    'body.jalur-aktif:not(.jalur-lain) #v-beranda .card.akun,body.jalur-aktif #v-beranda .saran-panduan,body.jalur-aktif #v-beranda .panduan-awal{display:none!important}' +
    'body.jalur-aktif #v-beranda .menu{display:flex;flex-direction:column;gap:12px}' +
    'body.jalur-aktif #v-beranda .menu .tile{order:20}body.jalur-aktif #v-beranda .menu .tile.jg-langkah{order:var(--jg-urut)}' +
    'body.jalur-aktif.jalur-lain #v-beranda .menu .tile:not(.jg-langkah){max-width:none}' +
    '.jalur-guru{margin:4px 0 12px}.jg-sapa{margin:6px 2px 4px;font-size:21px;font-weight:800;color:var(--blue,#12314f)}' +
    '.jg-ket{margin:0 2px 2px;font-size:16px;color:#334155;line-height:1.45}' +
    '#v-beranda .menu .tile.jg-langkah{display:flex;gap:14px;align-items:center;background:#fff;border:2px solid var(--line,#eadfc7);border-radius:18px;padding:16px 18px;margin:0;position:relative;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;transform:none}' +
    '#v-beranda .menu .tile.jg-langkah:hover{border-color:var(--blue,#12314f)}' +
    'body.peran-guru #v-beranda .menu .tile.jg-langkah::after{display:none}' +
    '#v-beranda .tile.jg-langkah .jg-no{flex:none;width:54px;height:54px;border-radius:50%;background:var(--blue,#12314f);color:#fff;font-size:26px;font-weight:900;display:flex;align-items:center;justify-content:center;margin:0}' +
    '#v-beranda .tile.jg-langkah .jg-isi{flex:1;min-width:0;display:block}#v-beranda .tile.jg-langkah .jg-isi .jg-h3{display:block;margin:0;font-size:21px;font-weight:800;color:var(--ink,#16202a)}' +
    '#v-beranda .tile.jg-langkah .jg-isi .jg-p{display:block;font-weight:400;margin:4px 0 0;font-size:15px;color:#475569;line-height:1.45}' +
    '#v-beranda .tile.jg-langkah .jg-st{display:inline-block;margin:8px 6px 0 0;font-size:15px;font-weight:800;border-radius:999px;padding:4px 12px;line-height:1.4}' +
    '.jg-st.ok{background:#e6f6ec;color:#1d7a37}.jg-st.jalan{background:#fff6d6;color:#7a5600}.jg-st.abu{background:#f1f5f9;color:#475569}' +
    '#v-beranda .tile.jg-langkah .jg-buka{display:inline-block;flex:none;font-size:18px;font-weight:800;border-radius:14px;padding:14px 20px;border:2px solid var(--blue,#12314f);background:#fff;color:var(--blue,#12314f);margin:0}' +
    '#v-beranda .tile.jg-langkah.ok{border-color:#b2dcc0}#v-beranda .tile.jg-langkah.ok .jg-no{background:#1d7a37}' +
    '#v-beranda .tile.jg-langkah.sekarang{border:3px solid var(--red,#d71920);box-shadow:0 6px 18px rgba(215,25,32,.15)}' +
    '#v-beranda .tile.jg-langkah.sekarang .jg-no{background:var(--red,#d71920)}#v-beranda .tile.jg-langkah.sekarang .jg-buka{background:var(--red,#d71920);border-color:var(--red,#d71920);color:#fff}' +
    '#v-beranda .tile.jg-langkah .jg-lanjut{display:inline-block;position:absolute;top:-12px;left:86px;background:var(--red,#d71920);color:#fff;font-size:13px;font-weight:800;border-radius:999px;padding:3px 12px;margin:0}' +
    '#v-beranda .tile.jg-langkah .jg-tp{display:inline-block;margin-top:8px;font-size:14px;color:#1d4f91;text-decoration:underline;font-weight:700}' +
    '.jg-bawah{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}' +
    '.jg-tombol{flex:1 1 200px;text-align:center;background:#fff;border:2px solid var(--line,#eadfc7);border-radius:14px;padding:12px;font-size:16px;font-weight:800;color:var(--blue,#12314f);cursor:pointer;font-family:inherit}' +
    '.jg-tombol[aria-pressed="true"]{border-color:var(--blue,#12314f);background:#eef4fb}.jg-lain{border-style:dashed}' +
    '.jg-bingung{margin:0 0 12px;background:#fff7e6;border:2px solid #f5b041;border-radius:12px;padding:10px 14px;font-size:15px;line-height:1.5}.jg-bingung a{font-weight:800}' +
    '@media screen{html.huruf-besar body{zoom:1.15}}' +
    '@media (max-width:560px){#v-beranda .menu .tile.jg-langkah{flex-wrap:wrap}#v-beranda .tile.jg-langkah .jg-buka{width:100%;text-align:center}#v-beranda .tile.jg-langkah .jg-lanjut{left:20px}' +
    '#v-beranda .tile.jg-langkah .jg-no{width:46px;height:46px;font-size:22px}#v-beranda .tile.jg-langkah .jg-isi .jg-h3{font-size:19px}}' +
    '@media print{.jalur-guru,.jg-bawah,.jg-bingung{display:none!important}}';
  document.head.appendChild(g);
}

function wadah(){
  let w = $1('#jalur-guru');
  if (w) return w;
  const menu = $1('#v-beranda .menu'); if (!menu) return null;
  menu.insertAdjacentHTML('beforebegin', '<div class="jalur-guru hidden" id="jalur-guru" role="region" aria-label="Langkah mengisi rapor"></div>');
  menu.insertAdjacentHTML('afterend', '<div class="jg-bawah hidden" id="jg-bawah"></div><div class="jg-bingung hidden" id="jg-bingung"></div>');
  $1('#jg-bawah').addEventListener('click', ev => {
    const t = ev.target.closest('[data-jg]'); if (!t) return;
    const aksi = t.dataset.jg;
    if (aksi === 'lain') { LAIN = !LAIN; document.body.classList.toggle('jalur-lain', LAIN); gambar(); return; }
    if (aksi === 'huruf') { const on = !document.documentElement.classList.contains('huruf-besar'); document.documentElement.classList.toggle('huruf-besar', on); try { localStorage.setItem('huruf-besar', on ? '1' : ''); } catch (x) {} gambar(); return; }
    if (aksi === 'bingung') { $1('#jg-bingung').classList.toggle('hidden'); }
  });
  return $1('#jalur-guru');
}
function klikKartu(id){ const k = document.getElementById(id); if (k) k.click(); }
// tautan "Atur Tujuan Pembelajaran" berada di dalam kartu Isi Nilai: tangkap lebih dulu agar kartu tidak ikut terbuka
document.addEventListener('click', ev => {
  const t = ev.target && ev.target.closest && ev.target.closest('.jg-tp');
  if (!t) return;
  ev.stopPropagation(); ev.preventDefault(); klikKartu('t-tp');
}, true);

/* Hitung kemajuan satu kelas dari data rapor (rekapRombel). */
function hitung(res){
  const siswa = Array.isArray(res.siswa) ? res.siswa : [];
  const mapel = Array.isArray(res.mapel) ? res.mapel : [];
  const total = siswa.length;
  let mapelLengkap = 0;
  mapel.forEach((m, i) => { if (total && siswa.every(s => s.mapel && s.mapel[i] && s.mapel[i].lengkap)) mapelLengkap++; });
  const waliLengkap = siswa.filter(s => !(s.masalah || []).some(x => POLA_WALI.test(x))).length;
  const kokLengkap = siswa.filter(s => !(s.masalah || []).some(x => POLA_KOK.test(x))).length;
  return { total, mapel: mapel.length, mapelLengkap, waliLengkap, kokLengkap, label: (res.rombel && res.rombel.label) || '' };
}
const segar = c => c && c.hasil && Date.now() - c.waktu < SIMPAN_MENIT * 60000 && ubahTerakhir() <= c.waktu;

async function muat(id, sem){
  const k = id + '|' + sem, c = CACHE[k];
  if (c && (c.memuat || segar(c))) return;
  // data rapor yang sudah disiapkan di perangkat ini (Cek & Cetak) dipakai bila masih segar dan tidak ada isian sesudahnya
  if (typeof SIAP !== 'undefined') {
    const s = SIAP.ambil(id, sem);
    if (s && Date.now() - s.waktu <= (typeof SIAP_JAM !== 'undefined' ? SIAP_JAM : 0) && !(ubahTerakhir() > s.waktu) && s.data && Array.isArray(s.data.siswa)) {
      CACHE[k] = { waktu: s.waktu, hasil: hitung(s.data), data: s.data }; return;
    }
  }
  CACHE[k] = { memuat: true }; gambar();
  const mulai = Date.now();
  let res;
  try { res = await apiInti({ aksi: 'rekapRombel', rombel: id, semester: sem }); } catch (x) { res = { ok: false }; }
  if (!res || res.sesiHabis) { delete CACHE[k]; return; }
  CACHE[k] = res.ok && Array.isArray(res.siswa) ? { waktu: mulai, hasil: hitung(res), data: res } : { gagal: true };
}
/* Untuk Kelengkapan (lk-wali.js): data rapor kelas yang baru saja diambil di sini, agar tidak meminta ulang. */
function ambil(id, sem){ const c = CACHE[id + '|' + sem]; return segar(c) && c.data ? { waktu: c.waktu, data: c.data } : null; }

function tanda(isi, total, satuan, awal){
  if (!total) return '<span class="jg-st abu">' + awal + (satuan === 'mapel' ? 'Belum ada mapel' : 'Belum ada siswa') + '</span>';
  return isi >= total ? '<span class="jg-st ok">' + awal + '✅ ' + isi + ' dari ' + total + ' ' + satuan + ' lengkap</span>'
    : '<span class="jg-st jalan">' + awal + '⏳ ' + isi + ' dari ' + total + ' ' + satuan + '</span>';
}

const KARTU = ['t-nilai', 't-wk', 't-kok', 't-cetak'];
function pulihkanKartu(){
  KARTU.forEach(id => { const t = document.getElementById(id); if (!t || !t.classList.contains('jg-langkah')) return;
    t.classList.remove('jg-langkah', 'ok', 'sekarang'); t.style.removeProperty('--jg-urut');
    if (t.dataset.jgAsli !== undefined) { t.innerHTML = t.dataset.jgAsli; delete t.dataset.jgAsli; } });
}

function gambar(){
  const w = wadah(); if (!w) return;
  const p = peran(), sem = semester(), kelas = rombelWali();
  const banyak = kelas.length > 1;
  const per = kelas.map(id => ({ id, c: CACHE[id + '|' + sem] || {} }));
  const status = (fn, satuan) => per.map(({ id, c }) => {
    const awal = banyak ? '<b>' + e((c.hasil && c.hasil.label) || labelRombel(id)) + ':</b> ' : '';
    if (c.memuat || (!c.hasil && !c.gagal)) return '<span class="jg-st abu">' + awal + '⏳ Memeriksa…</span>';
    if (c.gagal) return '<span class="jg-st abu">' + awal + 'Belum bisa diperiksa</span>';
    const x = fn(c.hasil); return tanda(x[0], x[1], satuan, awal);
  }).join('');
  const selesai = fn => per.length > 0 && per.every(({ c }) => c.hasil && (x => x[1] > 0 && x[0] >= x[1])(fn(c.hasil)));
  const fNilai = h => [h.mapelLengkap, h.mapel], fWali = h => [h.waliLengkap, h.total], fKok = h => [h.kokLengkap, h.total];
  const siap = per.every(({ c }) => c.hasil || c.gagal);
  const L = kelas.length ? [
    { no: 1, id: 't-nilai', judul: 'Isi Nilai', ket: 'Nilai TP dan sumatif semua mata pelajaran.', st: status(fNilai, 'mapel'), ok: selesai(fNilai), tp: true },
    { no: 2, id: 't-wk', judul: 'Catatan Wali Kelas', ket: 'Ekstrakurikuler, ketidakhadiran, dan catatan untuk tiap siswa.', st: status(fWali, 'siswa'), ok: selesai(fWali) },
    { no: 3, id: 't-kok', judul: 'Kokurikuler', ket: 'Pilih kegiatan, lalu isi capaian tiap siswa.', st: status(fKok, 'siswa'), ok: selesai(fKok) },
    { no: 4, id: 't-cetak', judul: 'Cetak Rapor', ket: 'Cetak sampul dan rapor seluruh kelas. Bisa dicetak kapan saja; siswa yang belum lengkap akan diberi tahu.', st: '', ok: false }
  ] : [{ no: 1, id: 't-nilai', judul: 'Isi Nilai', ket: 'Pilih kelas dan mata pelajaran Anda, lalu isi nilai TP dan sumatif.', st: '', ok: false, tp: true }];
  // "Lanjutkan di sini" = langkah pertama yang belum lengkap (semua lengkap → Cetak Rapor), sesudah semua kelas diperiksa.
  let sekarang = -1;
  if (kelas.length && siap && per.some(({ c }) => c.hasil)) { sekarang = L.findIndex(x => x.no < 4 && !x.ok); if (sekarang < 0) sekarang = 3; }
  pulihkanKartu();
  L.forEach((x, i) => {
    const t = document.getElementById(x.id); if (!t) return;
    if (t.dataset.jgAsli === undefined) t.dataset.jgAsli = t.innerHTML;
    t.classList.add('jg-langkah'); t.classList.toggle('ok', !!x.ok); t.classList.toggle('sekarang', i === sekarang);
    t.style.setProperty('--jg-urut', String(x.no));
    t.innerHTML = (i === sekarang ? '<span class="jg-lanjut">👉 Lanjutkan di sini</span>' : '') +
      '<span class="jg-no" aria-hidden="true">' + (x.ok ? '✓' : x.no) + '</span>' +
      '<span class="jg-isi"><span class="jg-h3">' + x.no + '. ' + x.judul + '</span><span class="jg-p">' + x.ket + '</span>' + (x.st ? '<span>' + x.st + '</span>' : '') +
      (x.tp ? '<br><span class="jg-tp" role="link" tabindex="0">Atur Tujuan Pembelajaran (bila perlu)</span>' : '') + '</span>' +
      '<span class="jg-buka" aria-hidden="true">Buka ▶</span>';
  });
  const nama = (p && p.n) || '';
  w.innerHTML = '<div class="jg-sapa">' + (nama ? 'Selamat datang, ' + e(nama) + ' 👋' : 'Selamat datang 👋') + '</div>' +
    '<p class="jg-ket">' + (kelas.length ? 'Kerjakan rapor kelas Anda <b>berurutan dari nomor 1</b>. Tanda ✅ muncul bila langkah itu sudah lengkap.'
      : 'Klik <b>Isi Nilai</b> untuk mengisi nilai mata pelajaran Anda.') + '</p>';
  $1('#jg-bawah').innerHTML =
    '<button type="button" class="jg-tombol jg-lain" data-jg="lain" id="jg-lain" aria-expanded="' + LAIN + '">📂 ' + (LAIN ? 'Tutup menu lainnya ▲' : 'Menu lainnya ▼') + '</button>' +
    '<button type="button" class="jg-tombol" data-jg="huruf" id="jg-huruf" aria-pressed="' + document.documentElement.classList.contains('huruf-besar') + '">🔠 Huruf besar</button>' +
    '<button type="button" class="jg-tombol" data-jg="bingung" id="jg-bingung-btn">🙋 Saya bingung</button>';
  $1('#jg-bingung').innerHTML = 'Tidak apa-apa, Bapak/Ibu. Kerjakan dari <b>langkah 1</b>, lalu lanjut ke nomor berikutnya. ' +
    'Langkah lengkap bergambar ada di <a href="Panduan-Daftar-Nilai-Digital-8-Des-2026.pdf" target="_blank" rel="noopener">📘 Buku Panduan (PDF)</a>. ' +
    'Masih bingung? <a href="https://wa.me/6281196939694?text=' + encodeURIComponent('Assalamualaikum Admin, saya bingung di Meja Guru Daftar Nilai Digital.') + '" target="_blank" rel="noopener">💬 Tanya Admin lewat WA</a>.';
}

/* Dipanggil saat peran berubah dan setiap kali Meja Guru (layar beranda) tampil. */
function atur(){
  gaya();
  const w = wadah(); if (!w) return;
  const aktif = !!peran();
  document.body.classList.toggle('jalur-aktif', aktif);
  document.body.classList.toggle('jalur-dasbor', aktif && typeof NPSN_AKTIF !== 'undefined' && typeof NPSN_DASBOR_GURU !== 'undefined' && NPSN_AKTIF === NPSN_DASBOR_GURU);
  if (!aktif) { LAIN = false; document.body.classList.remove('jalur-lain'); }
  [w, $1('#jg-bawah')].forEach(x => x.classList.toggle('hidden', !aktif));
  if (!aktif) { $1('#jg-bingung').classList.add('hidden'); pulihkanKartu(); return; }
  gambar();
  const sem = semester();
  Promise.all(rombelWali().map(id => muat(id, sem))).then(gambar, gambar);
}

try { if (localStorage.getItem('huruf-besar')) document.documentElement.classList.add('huruf-besar'); } catch (x) {}
window.JALUR = { atur, segarkan: atur, ambil, _hitung: hitung, _cache: CACHE };
// halaman sudah di Meja Guru sebelum berkas ini termuat
if (peran() && $1('#v-beranda') && !$1('#v-beranda').classList.contains('hidden')) atur();
})();
