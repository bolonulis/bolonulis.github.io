/* 📊 Kelengkapan Rapor: pantauan isian wali kelas (pemilik 11 Des 2026, DND 70.10, halaman saja).
   Di bawah deretan mapel setiap kelas: Ketidakhadiran, Catatan wali, Ekstrakurikuler, Kokurikuler, (Kenaikan/Kelulusan smt 2).
   Sumber = aksi rekapRombel (perhitungan yang sama dengan Cek & Cetak Rapor; daftar `masalah` per siswa).
   Meja Guru Kelas: dimuat otomatis (kelasnya sendiri). Beranda Sekolah: dimuat saat tombol ditekan, satu kelas demi satu
   kelas, agar server tidak berat. Hanya untuk kelas yang boleh dilihat isian walinya (r.siap !== null). */
(() => {
'use strict';
const BAGIAN = [
  { k: 'hadir', n: 'Ketidakhadiran', pola: /^Ketidakhadiran belum lengkap/ },
  { k: 'catatan', n: 'Catatan wali', pola: /^Catatan wali kelas belum diisi/ },
  { k: 'ekskul', n: 'Ekstrakurikuler', pola: /^Ekstrakurikuler belum diisi/ },
  { k: 'kok', n: 'Kokurikuler', pola: /^Kokurikuler/ },
  { k: 'naik', n: 'Kenaikan', pola: /^Keputusan (kenaikan kelas|kelulusan) belum diisi/, smt2: true }
];
const HASIL = {};          // kunci 'semester|idRombel' → { total, kurang:{k:n} } | { gagal }
let ANTRE = 0;             // penanda putaran muat (berganti bila semester/layar berganti)

function gaya(){
  if (document.getElementById('lk-wali-gaya')) return;
  const g = document.createElement('style'); g.id = 'lk-wali-gaya';
  g.textContent = '.lk-wali{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line,#dde)}' +
    '.lk-wali .lk-wali-judul{font-size:13px;font-weight:700;margin-bottom:4px}' +
    '.lk-wali-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}' +
    '@media print{.lk-wali-bar button{display:none}}';
  document.head.appendChild(g);
}
const kunci = (sem, id) => sem + '|' + id;
const namaBagian = (b, kelas) => b.k === 'naik' && Number(kelas) === 6 ? 'Kelulusan' : b.n;
function bagianAktif(sem){ return BAGIAN.filter(b => !b.smt2 || Number(sem) === 2); }

function isiKotak(el, r, sem){
  const h = HASIL[kunci(sem, r.id)];
  const judul = '<div class="lk-wali-judul">Isian wali kelas' + (r.wali ? ' (' + esc(r.wali) + ')' : '') + '</div>';
  if (!h) { el.innerHTML = judul + '<span class="hint">Belum dicek.</span>'; return; }
  if (h.memuat) { el.innerHTML = judul + '<span class="hint">Memeriksa…</span>'; return; }
  if (h.gagal) { el.innerHTML = judul + '<span class="hint">Belum bisa dicek (' + esc(h.gagal) + '). Coba lagi nanti.</span>'; return; }
  el.innerHTML = judul + '<div class="lk-chips">' + bagianAktif(sem).map(b => {
    const isi = h.total - (h.kurang[b.k] || 0);
    const warna = !h.total ? 'kuning' : isi >= h.total ? 'hijau' : isi ? 'kuning' : 'merah';
    return '<span class="lk-chip ' + warna + '" data-lkw="' + b.k + '">' + namaBagian(b, r.kelas) + ' ' + isi + '/' + h.total + '</span>';
  }).join('') + '</div>' +
    // 70.60: tanggal-jam data yang dipakai (bisa dari ⚡ Siapkan Rapor di perangkat ini)
    (h.waktu && typeof waktuSiap === 'function' ? '<div class="sub" style="margin-top:4px">Hasil pemeriksaan per <b>' + waktuSiap(h.waktu) + '</b>. Klik ' +
      '<button type="button" class="link" data-lkw-ulang="' + esc(r.id) + '">🔄 Cek ulang</button> bila ada isian yang baru diubah.</div>' : '');
}

function ubahTerakhirLkw(){ try { return Number(localStorage.getItem('rapor-ubah-terakhir')) || 0; } catch (e) { return 0; } }

async function muatSatu(r, sem, putaran, paksa){
  const k = kunci(sem, r.id);
  HASIL[k] = { memuat: true };
  gambarUlang(sem);
  // 70.60: pakai data rapor yang sudah disiapkan di perangkat ini (⚡ Siapkan Rapor, ≤ 12 jam) bila ada
  const simpanan = !paksa && typeof SIAP !== 'undefined' ? SIAP.ambil(r.id, Number(sem)) : null;
  const pakaiSimpanan = simpanan && Date.now() - simpanan.waktu <= SIAP_JAM &&
    // 70.62: ada isian yang disimpan/dihapus sesudah data disiapkan → ambil data terbaru dari server
    !(ubahTerakhirLkw() > simpanan.waktu);
  // 74.16: data rapor kelas yang baru saja diambil Meja Guru (jalur 1-2-3-4) dipakai juga, agar tidak meminta ulang
  const dariJalur = !pakaiSimpanan && !paksa && window.JALUR && JALUR.ambil ? JALUR.ambil(r.id, Number(sem)) : null;
  const waktu = pakaiSimpanan ? simpanan.waktu : dariJalur ? dariJalur.waktu : Date.now();
  const res = pakaiSimpanan ? simpanan.data : dariJalur ? dariJalur.data : await api({ aksi: 'rekapRombel', rombel: r.id, semester: Number(sem) });
  if (putaran !== ANTRE) return;
  if (res.sesiHabis) { delete HASIL[k]; return; }
  if (!res.ok || !Array.isArray(res.siswa)) { HASIL[k] = { gagal: res.pesan || 'server sibuk' }; gambarUlang(sem); return; }
  const kurang = {};
  res.siswa.forEach(s => (s.masalah || []).forEach(m => { const b = BAGIAN.find(x => x.pola.test(m)); if (b) kurang[b.k] = (kurang[b.k] || 0) + 1; }));
  HASIL[k] = { total: res.siswa.length, kurang, waktu };
  gambarUlang(sem);
}

function kelasWali(){ return (typeof LK !== 'undefined' && LK ? LK.rombel : []).filter(r => r.siap !== null && r.siap !== undefined); }

function gambarUlang(sem){
  document.querySelectorAll('#lk-isi .lk-wali[data-rombel]').forEach(el => {
    const r = kelasWali().find(x => x.id === el.dataset.rombel);
    if (r) isiKotak(el, r, sem);
  });
  const bar = document.getElementById('lk-wali-bar');
  if (bar) {
    const daftar = kelasWali(), sudah = daftar.filter(r => { const h = HASIL[kunci(sem, r.id)]; return h && !h.memuat; }).length;
    const sedang = daftar.some(r => (HASIL[kunci(sem, r.id)] || {}).memuat);
    bar.querySelector('span').textContent = sedang ? 'Memeriksa ' + (sudah + 1) + ' dari ' + daftar.length + ' kelas…'
      : sudah ? 'Isian wali kelas sudah dicek: ' + sudah + ' dari ' + daftar.length + ' kelas.' : 'Kehadiran, catatan wali, ekstrakurikuler, dan kokurikuler belum dicek.';
    bar.querySelector('button').disabled = sedang;
    bar.querySelector('button').textContent = sudah && !sedang ? '🔄 Cek ulang isian wali kelas' : '📋 Cek isian wali kelas';
  }
}

async function muatSemua(sem, paksa){
  const putaran = ++ANTRE;
  // 70.58/70.59: dulu satu kelas per satu kelas (antre); kini paling banyak 3 kelas diperiksa bersamaan
  const antre = kelasWali().slice();
  const kerja = async () => { for (let r; (r = antre.shift());) { if (putaran !== ANTRE) return; await muatSatu(r, sem, putaran, paksa); } };
  await Promise.all(Array.from({ length: Math.min(3, antre.length) }, kerja));
}

/* 70.60: "🔄 Cek ulang" satu kelas = ambil data terbaru dari server (tidak memakai data yang disiapkan) */
let ULANG_TERPASANG = false;
function pasangUlang(sem){
  const isi = document.getElementById('lk-isi');
  if (!isi || ULANG_TERPASANG) return;
  ULANG_TERPASANG = true;
  isi.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lkw-ulang]'); if (!b) return;
    const r = kelasWali().find((x) => x.id === b.dataset.lkwUlang); if (!r) return;
    const s = typeof LK !== 'undefined' && LK ? LK.semester : sem;
    muatSatu(r, s, ANTRE, true);
  });
}
/* Dipanggil di akhir bukaLengkap(res). */
function pasang(res, paksa){
  gaya();
  pasangUlang(res.semester);
  ANTRE++;   // hentikan putaran lama (semester/layar berganti)
  Object.keys(HASIL).forEach(k => { if (HASIL[k].memuat) delete HASIL[k]; });   // putaran lama yang terhenti
  const sem = res.semester, daftar = kelasWali();
  if (!daftar.length) return;
  document.querySelectorAll('#lk-isi .lk-rombel').forEach((el, i) => {
    const r = res.rombel[i];
    if (!r || r.siap === null || r.siap === undefined) return;
    const d = document.createElement('div'); d.className = 'lk-wali'; d.dataset.rombel = r.id;
    el.appendChild(d);
  });
  const beranda = typeof PERAN === 'undefined' || !PERAN;
  if (beranda) {
    const bar = document.createElement('div'); bar.id = 'lk-wali-bar'; bar.className = 'lk-wali-bar';
    bar.innerHTML = '<button class="btn small" type="button" style="width:auto">📋 Cek isian wali kelas</button><span class="sub"></span>';
    bar.querySelector('button').addEventListener('click', () => { const ulang = daftar.some(r => HASIL[kunci(sem, r.id)]); daftar.forEach(r => { delete HASIL[kunci(sem, r.id)]; }); muatSemua(sem, ulang); });
    document.getElementById('lk-isi').prepend(bar);
    gambarUlang(sem);
  } else {
    // Meja Guru Kelas: kelasnya sendiri, langsung dicek (data selalu baru setiap layar dibuka).
    daftar.forEach(r => { delete HASIL[kunci(sem, r.id)]; });
    gambarUlang(sem);
    muatSemua(sem, !!paksa);   // 74.19: 🔄 Perbarui Data Terbaru di Kelengkapan = ambil data terbaru dari server
  }
}

/* Pengingat WA (Beranda): tambahkan baris isian wali kelas per wali. Wali kelas di Meja Guru mengingatkan guru mapel, bukan dirinya. */
function tambahWa(per, waliSendiri){
  if (waliSendiri || typeof LK === 'undefined' || !LK) return;
  kelasWali().forEach(r => {
    const h = HASIL[kunci(LK.semester, r.id)];
    if (!h || h.memuat || h.gagal || !h.total) return;
    const kurang = bagianAktif(LK.semester).filter(b => h.kurang[b.k]).map(b => namaBagian(b, r.kelas).toLowerCase() + ' ' + h.kurang[b.k] + ' siswa');
    if (!kurang.length) return;
    const nama = r.wali || ('Wali kelas ' + r.label);
    (per[nama] = per[nama] || []).push('• Isian wali kelas ' + singkatRombel(r.label) + ': ' + kurang.join(', ') + ' belum lengkap');
  });
}

window.LK_WALI = { pasang, tambahWa, _hasil: HASIL };
})();
