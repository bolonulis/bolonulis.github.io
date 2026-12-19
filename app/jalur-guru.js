/* Beranda Meja Guru (74.16 → 74.19, pemilik 19 Des 2026).
   74.19: "Begitu masuk Meja Guru, tampilannya Beranda Meja Guru berisi semua tombol pintasan pekerjaan guru dalam 1 halaman,
   tanpa scroll" + menu kiri tetap ada + urutan: ATP, Isi Nilai, Kokurikuler, Ekstrakurikuler, Ketidakhadiran Murid, Catatan Wali Kelas,
   Cek Kelengkapan Data, Cek & Cetak Rapor (lalu Kenaikan Kelas smt 2, Transkrip & SKL kelas 6), Kunci Rapor.
   Kartu yang dipakai = kartu menu yang sudah ada (id & pendengar klik sama), hanya disusun ulang dan diberi tanda ✅/⏳.
   Tanda kemajuan dihitung dari data rapor kelas (rekapRombel, perhitungan sama dengan Cek & Cetak dan Kelengkapan), diambil tanpa
   layar tunggu, memakai data rapor yang sudah disiapkan di perangkat bila masih segar, disimpan 5 menit di halaman, diambil ulang bila
   ada isian baru. Beranda Sekolah (operator) tidak berubah. */
(() => {
'use strict';
const SIMPAN_MENIT = 5;
const CACHE = {};                              // 'rombel|semester' → { waktu, hasil, data } | { memuat } | { gagal }
const POLA = {
  eks: /^Ekstrakurikuler belum diisi/,
  hadir: /^Ketidakhadiran belum lengkap/,
  catatan: /^Catatan wali kelas belum diisi/,
  naik: /^Keputusan (kenaikan kelas|kelulusan) belum diisi/,
  kok: /^Kokurikuler/
};
// nama tombol di Meja Guru sesuai permintaan pemilik (Beranda Sekolah tetap memakai nama lama)
const NAMA = { 't-tp': 'ATP', 't-nilai': 'Isi Nilai', 't-lengkap': 'Cek Kelengkapan Data', 't-cetak': 'Cek dan Cetak Rapor' };
const URUT = ['t-tp', 't-nilai', 't-kok', 't-wk', 't-hadir', 't-catatan', 't-lengkap', 't-cetak', 't-naik', 't-lulus', 't-kunci'];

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
    // Beranda Meja Guru: kartu pintasan + baris Segera hadir (tanpa tombol akun & saran panduan)
    'body.jalur-aktif #v-beranda .card.akun,body.jalur-aktif #v-beranda .saran-panduan,body.jalur-aktif #v-beranda .panduan-awal{display:none!important}' +
    'body.jalur-aktif #v-beranda .menu{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}' +
    'body.jalur-aktif #v-beranda .menu .tile{order:50;padding:10px 12px;min-height:0}' +
    'body.jalur-aktif #v-beranda .menu .tile[data-jg-urut]{order:var(--jg-urut)}' +
    'body.jalur-aktif #v-beranda .menu .tile b{font-size:15.5px}body.jalur-aktif #v-beranda .menu .tile>span:not(.jg-baris):not(.jg-lanjut){display:none}' +
    // satu layar: tombol besar "Kembali ke Beranda Sekolah" sudah ada di menu kiri; kotak nama guru dibuat ringkas
    'body.jalur-aktif.meja-dalam #v-beranda #b-ke-beranda{display:none}' +
    'body.jalur-aktif #v-beranda .meja-kepala{padding:8px 14px;margin-bottom:10px}body.jalur-aktif #v-beranda .meja-kepala b{font-size:17px;display:inline;margin-right:8px}' +
    'body.jalur-aktif #v-beranda .meja-kepala small{display:inline;margin-right:8px}' +
    'body.jalur-aktif #v-beranda .menu .tile .ikon{font-size:20px;margin-bottom:4px}' +
    '#v-beranda .tile .jg-st{display:inline-block;margin-top:6px;font-size:12.5px;font-weight:800;border-radius:999px;padding:2px 9px;line-height:1.4}' +
    '.jg-st.ok{background:#e6f6ec;color:#1d7a37}.jg-st.jalan{background:#fff6d6;color:#7a5600}.jg-st.abu{background:#f1f5f9;color:#475569}.jg-st.kunci{background:#e8eef6;color:#1d3a5f}' +
    'body.jalur-aktif #v-beranda .menu .tile.jg-sekarang{border:3px solid var(--red,#d71920)!important;box-shadow:0 6px 16px rgba(215,25,32,.14)}' +
    '#v-beranda .tile .jg-lanjut{display:block;margin-top:4px;font-size:11.5px;font-weight:800;color:var(--red,#d71920)}' +
    '.jg-bawah{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.jg-tombol{flex:0 1 auto;text-align:center;background:#fff;border:2px solid var(--line,#eadfc7);border-radius:12px;padding:7px 14px;font-size:14px;font-weight:800;color:var(--blue,#12314f);cursor:pointer;font-family:inherit}' +
    '.jg-tombol[aria-pressed="true"]{border-color:var(--blue,#12314f);background:#eef4fb}' +
    '.jg-bingung{margin:0 0 12px;background:#fff7e6;border:2px solid #f5b041;border-radius:12px;padding:10px 14px;font-size:15px;line-height:1.5}.jg-bingung a{font-weight:800}' +
    '@media screen{html.huruf-besar body{zoom:1.15}}' +
    // laptop lebar: 5 kolom → 9 kartu cukup 2 baris, tombol bawah tetap terlihat tanpa gulir (1366×768)
    '@media (min-width:1200px){body.jalur-aktif #v-beranda .menu{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
    '@media (max-width:900px){body.jalur-aktif #v-beranda .menu{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media print{.jg-bawah,.jg-bingung{display:none!important}}';
  document.head.appendChild(g);
}

function wadah(){
  let w = $1('#jg-bawah');
  if (w) return w;
  const menu = $1('#v-beranda .menu'); if (!menu) return null;
  menu.insertAdjacentHTML('afterend', '<div class="jg-bawah hidden" id="jg-bawah"></div><div class="jg-bingung hidden" id="jg-bingung"></div>');
  w = $1('#jg-bawah');
  w.addEventListener('click', ev => {
    const t = ev.target.closest('[data-jg]'); if (!t) return;
    if (t.dataset.jg === 'huruf') { const on = !document.documentElement.classList.contains('huruf-besar'); document.documentElement.classList.toggle('huruf-besar', on); try { localStorage.setItem('huruf-besar', on ? '1' : ''); } catch (x) {} gambar(); }
    if (t.dataset.jg === 'bingung') $1('#jg-bingung').classList.toggle('hidden');
  });
  return w;
}

/* Hitung kemajuan satu kelas dari data rapor (rekapRombel). */
function hitung(res){
  const siswa = Array.isArray(res.siswa) ? res.siswa : [];
  const mapel = Array.isArray(res.mapel) ? res.mapel : [];
  const total = siswa.length;
  let mapelLengkap = 0;
  mapel.forEach((m, i) => { if (total && siswa.every(s => s.mapel && s.mapel[i] && s.mapel[i].lengkap)) mapelLengkap++; });
  const lengkap = pola => siswa.filter(s => !(s.masalah || []).some(x => pola.test(x))).length;
  return { total, mapel: mapel.length, mapelLengkap, eks: lengkap(POLA.eks), hadir: lengkap(POLA.hadir), catatan: lengkap(POLA.catatan),
    naik: lengkap(POLA.naik), kok: lengkap(POLA.kok), terkunci: !!res.terkunci, label: (res.rombel && res.rombel.label) || '' };
}
const segar = c => c && c.hasil && Date.now() - c.waktu < SIMPAN_MENIT * 60000 && ubahTerakhir() <= c.waktu;

async function muat(id, sem){
  const k = id + '|' + sem, c = CACHE[k];
  if (c && (c.memuat || segar(c))) return;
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
/* Untuk Kelengkapan (lk-wali.js) & Kunci Rapor: data rapor kelas yang baru saja diambil di sini, agar tidak meminta ulang. */
function ambil(id, sem){ const c = CACHE[id + '|' + sem]; return segar(c) && c.data ? { waktu: c.waktu, data: c.data } : null; }

function tanda(isi, total, satuan, awal){
  if (!total) return '<span class="jg-st abu">' + awal + (satuan === 'mapel' ? 'Belum ada mapel' : 'Belum ada siswa') + '</span>';
  return isi >= total ? '<span class="jg-st ok">' + awal + '✅ ' + isi + '/' + total + ' ' + satuan + '</span>'
    : '<span class="jg-st jalan">' + awal + '⏳ ' + isi + '/' + total + ' ' + satuan + '</span>';
}

function gambar(){
  const w = wadah(); if (!w) return;
  const sem = semester(), kelas = rombelWali(), banyak = kelas.length > 1;
  const per = kelas.map(id => ({ id, c: CACHE[id + '|' + sem] || {} }));
  const awal = (id, c) => banyak ? '<b>' + e((c.hasil && c.hasil.label) || labelRombel(id)) + ':</b> ' : '';
  const status = (fn, satuan) => per.map(({ id, c }) => {
    if (c.memuat || (!c.hasil && !c.gagal)) return '<span class="jg-st abu">' + awal(id, c) + '⏳ Memeriksa…</span>';
    if (c.gagal) return '<span class="jg-st abu">' + awal(id, c) + 'Belum bisa diperiksa</span>';
    const x = fn(c.hasil); return tanda(x[0], x[1], satuan, awal(id, c));
  }).join(' ');
  const selesai = fn => per.length > 0 && per.every(({ c }) => c.hasil && (x => x[1] > 0 && x[0] >= x[1])(fn(c.hasil)));
  const F = { 't-nilai': [h => [h.mapelLengkap, h.mapel], 'mapel'], 't-kok': [h => [h.kok, h.total], 'siswa'], 't-wk': [h => [h.eks, h.total], 'siswa'],
    't-hadir': [h => [h.hadir, h.total], 'siswa'], 't-catatan': [h => [h.catatan, h.total], 'siswa'], 't-naik': [h => [h.naik, h.total], 'siswa'] };
  const siap = per.every(({ c }) => c.hasil || c.gagal);
  // "Lanjutkan di sini" = pekerjaan pertama (urutan menu) yang belum lengkap; semua lengkap → Cek & Cetak Rapor
  let sekarang = '';
  if (kelas.length && siap && per.some(({ c }) => c.hasil)) {
    sekarang = URUT.filter(id => F[id] && !document.getElementById(id).classList.contains('hidden')).find(id => !selesai(F[id][0])) || 't-cetak';
  }
  URUT.forEach((id, i) => {
    const t = document.getElementById(id); if (!t) return;
    if (NAMA[id]) namaKartu(t, NAMA[id]);
    t.dataset.jgUrut = String(i + 1); t.style.setProperty('--jg-urut', String(i + 1));
    t.querySelectorAll('.jg-st,.jg-lanjut,.jg-baris').forEach(x => x.remove());
    t.classList.toggle('jg-sekarang', id === sekarang);
    let isi = '';
    if (kelas.length && F[id]) isi = status(F[id][0], F[id][1]);
    if (kelas.length && id === 't-kunci') isi = per.map(({ id: r, c }) => c.hasil ? '<span class="jg-st kunci">' + awal(r, c) + (c.hasil.terkunci ? '🔒 Terkunci' : '🔓 Belum dikunci') + '</span>' : '').join(' ');
    if (isi) t.insertAdjacentHTML('beforeend', '<span class="jg-baris" style="display:block">' + isi + '</span>');
    if (id === sekarang) t.insertAdjacentHTML('beforeend', '<span class="jg-lanjut">👉 Lanjutkan di sini</span>');
  });
  // nomor kecil di pojok kartu mengikuti urutan baru
  let no = 0;
  [...document.querySelectorAll('#v-beranda .menu .tile')].filter(t => !t.classList.contains('hidden') && t.dataset.jgUrut).sort((a, b) => a.dataset.jgUrut - b.dataset.jgUrut)
    .forEach(t => { t.dataset.langkahMeja = String(++no); });
  w.innerHTML = '<button type="button" class="jg-tombol" data-jg="huruf" id="jg-huruf" aria-pressed="' + document.documentElement.classList.contains('huruf-besar') + '">🔠 Huruf besar</button>' +
    '<button type="button" class="jg-tombol" data-jg="bingung" id="jg-bingung-btn">🙋 Saya bingung</button>';
  $1('#jg-bingung').innerHTML = 'Tidak apa-apa, Bapak/Ibu. Kerjakan dari tombol pertama (ATP), lalu lanjut ke tombol berikutnya. Tombol bertanda <b>👉 Lanjutkan di sini</b> adalah pekerjaan yang belum lengkap. ' +
    'Langkah lengkap bergambar ada di <a href="Panduan-Daftar-Nilai-Digital-8-Des-2026.pdf" target="_blank" rel="noopener">📘 Buku Panduan (PDF)</a>. ' +
    'Masih bingung? <a href="https://wa.me/6281196939694?text=' + encodeURIComponent('Assalamualaikum Admin, saya bingung di Meja Guru Daftar Nilai Digital.') + '" target="_blank" rel="noopener">💬 Tanya Admin lewat WA</a>.';
}

function namaKartu(t, baru){
  const b = t.querySelector('b'); if (!b) return;
  const n = [...b.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if (!n) return;
  if (baru) { if (t.dataset.jgNama === undefined) t.dataset.jgNama = n.textContent; n.textContent = baru; }
  else if (t.dataset.jgNama !== undefined) { n.textContent = t.dataset.jgNama; delete t.dataset.jgNama; }
}
function bersihkan(){
  URUT.forEach(id => { const t = document.getElementById(id); if (!t) return; namaKartu(t, '');
    t.querySelectorAll('.jg-st,.jg-lanjut,.jg-baris').forEach(x => x.remove()); t.classList.remove('jg-sekarang'); delete t.dataset.jgUrut; t.style.removeProperty('--jg-urut'); });
}

/* Dipanggil saat peran berubah dan setiap kali Meja Guru (layar beranda) tampil. */
function atur(){
  gaya();
  const w = wadah(); if (!w) return;
  const aktif = !!peran();
  document.body.classList.toggle('jalur-aktif', aktif);
  document.body.classList.toggle('jalur-dasbor', aktif && typeof NPSN_AKTIF !== 'undefined' && typeof NPSN_DASBOR_GURU !== 'undefined' && NPSN_AKTIF === NPSN_DASBOR_GURU);
  w.classList.toggle('hidden', !aktif);
  if (!aktif) { $1('#jg-bingung').classList.add('hidden'); bersihkan(); return; }
  gambar();
  const sem = semester();
  Promise.all(rombelWali().map(id => muat(id, sem))).then(gambar, gambar);
}

try { if (localStorage.getItem('huruf-besar')) document.documentElement.classList.add('huruf-besar'); } catch (x) {}
window.JALUR = { atur, segarkan: atur, ambil, _hitung: hitung, _cache: CACHE };
if (peran() && $1('#v-beranda') && !$1('#v-beranda').classList.contains('hidden')) atur();
})();
