/* RKT Berbasis Data · Bolo Nulis (versi 3)
   - Berkas Excel unduhan Rapor Pendidikan dibaca di browser (SheetJS) dan TIDAK dikirim ke server.
   - Memakai semua lembar berkas PBD: 1 Panduan (tautan resmi), 2 Laporan (capaian, definisi, perubahan, peringkat kab/kota
     dan nasional, sumber, proporsi), 2.1 Rekomendasi Keseluruhan, 2.2 Rekomendasi Prioritas (inspirasi, tautan, padanan ARKAS),
     3 Lembar RKJP (3 aspek, rincian implementasi Ya/Tidak), 4 Lembar ARKAS (kolom sama).
   - Angka, kode indikator, rambu anggaran, dan dasar hukum dihitung/diambil program. Gemini (opsional, kunci milik pengguna)
     hanya menyusun saran kalimat; nama sekolah, NPSN, nama orang, dan kop tidak pernah dikirim.
   - Setiap prioritas dan rencana harus di-ACC kepala sekolah sebelum masuk dokumen. */
(function () {
'use strict';
const SIMPAN = window.RKT_KUNCI || 'rkt-pbd-v3';
const bolehAcc = () => window.RKT_PERAN !== 'pembaca';
const TIPE_ACC = 'Hanya bisa dilihat (pembaca)';
const nonaktifAcc = () => (bolehAcc() ? '' : ` disabled title="${TIPE_ACC}"`);
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const DOCX_URL = 'https://cdn.jsdelivr.net/npm/docx@9.5.1/dist/index.iife.js';
const DEMO_URL = 'demo.js?v=4';
const CADANGAN = SIMPAN + '-cadangan';
const MODEL = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MAKS_PRIORITAS = 3;
const C = window.RKT_CONTOH;
const RESMI = 'https://guru.kemendikdasmen.go.id/artikel/';
/* Tautan resmi dari lembar "1. PANDUAN PBD" pada berkas unduhan Rapor Pendidikan */
const PANDUAN = {
  p1: [['757', 'Semua alat bantu PBD']],
  p2: [['758', 'Materi tahap Identifikasi'], ['762?rp', 'Kerangka Rapor Pendidikan'], ['763', 'Penjelasan peringkat']],
  p3: [['759', 'Materi tahap Refleksi dan daftar indikator prioritas']],
  p4: [['761', 'Materi tahap Benahi: perencanaan'], ['765', 'Alat bantu kurikulum satu tahun (aspek pembelajaran)'], ['766', 'Inspirasi pengembangan PTK'], ['767', 'Inspirasi pengelolaan sumber daya'], ['768', 'Padanan kegiatan ARKAS'], ['769', 'Materi penganggaran ARKAS']],
  p5: [['760', 'Materi implementasi dan evaluasi berkala']],
};
const M = window.RKT_MUTU;
const DASAR = [
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 26 Tahun 2025 tentang Standar Pengelolaan pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah, khususnya Pasal 4, Pasal 5, dan Pasal 6.',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 1 Tahun 2026 tentang Standar Proses pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah.',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 21 Tahun 2026 tentang Sistem Penjaminan Mutu Pendidikan, khususnya Pasal 8 dan Pasal 11.',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 9 Tahun 2026 tentang Perubahan atas Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Nomor 17 Tahun 2021 tentang Asesmen Nasional.',
  'Keputusan Menteri Pendidikan Dasar dan Menengah Nomor 63 Tahun 2026 tentang Indikator Rapor Pendidikan Satuan Pendidikan dan Rapor Pendidikan Daerah.',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 8 Tahun 2026 tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan.',
];

/* ---------------- keadaan ---------------- */
function kosong() {
  return {
    data: null, kandidat: [], rencana: {},
    profil: { status: 'Negeri', lokasi: 'Perdesaan', murid: '', rombel: '', guruAsn: '', guruNon: '', tendik: '', abk: '', alokasi: '', catatan: '' },
    identifikasi: { baik: '', penguatan: '', penyebab: '', sumber: {}, evaluasi: [] },
    rambu: { buku: '', pemeliharaan: '', honor: '' },
    identitas: { pemerintah: 'PEMERINTAH KABUPATEN ', sekolah: '', alamat: '', laman: '', posel: '', npsn: '', ta: '2026/2027', tempat: '', tanggal: '', ks: '', nipks: '', komite: '', pengawas: '', nippengawas: '', logoKab: '', logoSek: '' },
    penyerta: null, narasi: '', narasiAI: false, aktif: 'p1', selesai: {}, urutPrioritas: [],
    rkjm: { keadaan: '', periode: '', tujuanLama: [], visi: '', misi: '', tujuanSekolah: '', peluang: '', tantangan: '', lulusan: [], program: [] },
  };
}
function muat() { try { const t = ls.get(SIMPAN); if (!t) return null; const s = JSON.parse(t), k = kosong(); for (const x of ['profil', 'identifikasi', 'rambu', 'identitas', 'rkjm']) s[x] = Object.assign(k[x], s[x] || {}); return Object.assign(k, s); } catch (e) { return null; } }
let S = muat() || kosong();
let tunda = null;
function simpan() { clearTimeout(tunda); tunda = setTimeout(() => { try { localStorage.setItem(SIMPAN, JSON.stringify(S)); document.dispatchEvent(new CustomEvent('rkt-berubah')); } catch (e) { pesanSimpan(); document.dispatchEvent(new CustomEvent('rkt-berubah')); } }, 250); }   // tetap beri tahu sinkron: edit dalam memori tetap harus terkirim ke akun
function simpanSekarang() { clearTimeout(tunda); try { localStorage.setItem(SIMPAN, JSON.stringify(S)); return true; } catch (e) { pesanSimpan(); return false; } }
function pesanSimpan() { const p = document.getElementById('unggah-pesan'); if (p) { p.className = 'pesan buruk'; p.textContent = 'Penyimpanan browser penuh. Perkecil logo atau hapus data lama.'; } }

const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 2) => (n === null || n === undefined || isNaN(n) ? '–' : Number(n).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: d }));
const rp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
/** Tombol lipat: <details> dengan tulisan "Lihat …" / "Sembunyikan …" */
/* Panduan isian (seperti Program Kokurikuler): "Cara mengisi" di atas kotak, contoh yang terlihat dan bisa disalin di bawahnya.
   cara berupa HTML tetap dari kode ini (bukan isian pengguna); contoh = [{ teks, attr }], attr = atribut tombol salin yang sudah ada. */
const caraIsi = (cara) => `<small class="pandu-cara"><b>Cara mengisi:</b> ${cara}</small>`;
const satuContoh = (c, j, n) => `<div class="pandu-contoh"><div class="pandu-teks"><b>Contoh${n > 1 ? ' ' + (j + 1) : ''}:</b> <span>${esc(c.teks)}</span></div><button type="button" class="chip" ${c.attr}>📋 Pakai contoh${n > 1 ? ' ' + (j + 1) : ''}, lalu ubah</button></div>`;
const contohIsi = (L) => !L.length ? '' : satuContoh(L[0], 0, L.length) + (L.length > 1 ? `<details class="pandu-lain"><summary>Lihat ${L.length - 1} contoh lain</summary>${L.slice(1).map((c, j) => satuContoh(c, j + 1, L.length)).join('')}</details>` : '');
const lipat = (judul, isi, buka = false, kelas = '') => `<details class="lipat ${kelas}" ${buka ? 'open' : ''}><summary><span class="bk">▸ Lihat</span><span class="tt">▾ Sembunyikan</span> ${judul}</summary><div class="lipat-isi">${isi}</div></details>`;
const tautan = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || u)}</a>`;

/* ---------------- membaca Excel ---------------- */
const muatSkrip = {};
function skrip(url, nama, cek) {
  if (cek()) return Promise.resolve();
  if (!muatSkrip[url]) muatSkrip[url] = new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = url;
    s.onload = () => ok(); s.onerror = () => { delete muatSkrip[url]; gagal(new Error(nama + ' gagal dimuat. Periksa koneksi internet, lalu coba lagi.')); };
    document.head.appendChild(s);
  });
  return muatSkrip[url];
}
const pustakaXlsx = () => skrip(XLSX_URL, 'Pembaca Excel', () => !!window.XLSX).then(() => window.XLSX);
const pustakaDocx = () => skrip(DOCX_URL, 'Pembuat Word', () => !!window.docx).then(() => window.docx);

function angka(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  const t = String(v).trim().replace('%', '').replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null;
}
function labelDari(c) { const m = /^(Baik|Sedang|Kurang)\b/.exec(String(c || '').trim()); return m ? m[1] : null; }
function perubahan(t) {
  t = String(t || '').trim();
  let m = /^Naik\s+([\d.,]+)/i.exec(t); if (m) return { n: angka(m[1]), teks: t };
  m = /^Turun\s+([\d.,]+)/i.exec(t); if (m) return { n: -angka(m[1]), teks: t };
  if (/^Tidak berubah/i.test(t)) return { n: 0, teks: t };
  return { n: null, teks: t };
}
const TINGKAT = [['bawah (81', 5], ['menengah bawah', 4], ['menengah atas', 2], ['menengah (41', 3], ['atas (1', 1]];
function peringkat(t) { t = String(t || '').toLowerCase(); if (!/peringkat/.test(t)) return null; for (const [k, v] of TINGKAT) if (t.includes(k)) return v; return null; }
const NAMA_TINGKAT = { 1: 'atas (1–20%)', 2: 'menengah atas (21–40%)', 3: 'menengah (41–60%)', 4: 'menengah bawah (61–80%)', 5: 'bawah (81–100%)' };
function cariSheet(wb, awal) { const n = wb.SheetNames.find((x) => x.trim().toUpperCase().startsWith(awal)); return n ? wb.Sheets[n] : null; }
function baris(XLSX, ws) { return XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }); }
const URL_RE = /https?:\/\/[^\s"'<>\\]+/g;

/** Pecah "Inspirasi Kegiatan Benahi" menjadi pilihan bernomor. */
function pecahInspirasi(t) {
  return String(t || '').split(/\n\s*(?=\d+\.\s)/).map((x) => x.trim()).filter(Boolean).map((x) => {
    x = x.replace(/^\d+\.\s*/, '');
    const m = /\s*(Inspirasi benahi ini mendukung[\s\S]*)$/i.exec(x);
    const standar = m ? m[1].trim() : '';
    const isi = (m ? x.slice(0, m.index) : x).trim();
    const pendek = (/^[\s\S]*?\.(\s|$)/.exec(isi) || [isi])[0].trim();
    return { isi, pendek, standar };
  });
}
function pecahPadanan(t) { return String(t || '').split('\n').map((s) => s.replace(/^[-•\s]+/, '').trim()).filter((s) => s && !/^Kegiatan BOS/i.test(s)); }
function bacaRekom(XLSX, ws) {
  const out = [];
  if (!ws) return out;
  for (const r of baris(XLSX, ws)) {
    const no = String(r[0] || '').trim(); if (!/^\d+$/.test(no)) continue;
    const kodeI = (/^([A-E]\.\d+)/.exec(String(r[1]).trim()) || [])[1] || '';
    const akar = String(r[5] || '').trim(); const kodeA = (/^([A-E]\.\d+(\.\d+)?)/.exec(akar) || [])[1] || '';
    out.push({ no: +no, kodeI, namaI: String(r[1]).replace(kodeI, '').trim(), kodeA, namaA: akar.replace(kodeA, '').trim(), akarL1: String(r[4] || '').trim(),
      penting: String(r[6] || '').trim(), inspirasi: pecahInspirasi(r[7]), tautan: (String(r[8] || '').match(URL_RE) || []).map((u) => u.replace(/[\\.,;]+$/, '')), padanan: pecahPadanan(r[9]) });
  }
  return out;
}
function olah(XLSX, wb) {
  const lap = cariSheet(wb, '2. LAPORAN');
  if (!lap) throw new Error('Sheet "2. LAPORAN RAPOR" tidak ditemukan. Pastikan berkas yang dipilih adalah unduhan Excel PBD dari platform Rapor Pendidikan (menu Unduh).');
  const R = baris(XLSX, lap);
  const judul = String((R[0] || [])[0] || '');
  const mJudul = /LAPORAN RAPOR PENDIDIKAN\s+(.+?)\s+TAHUN\s+(\d{4})/i.exec(judul);
  let diperbarui = ''; R.slice(0, 8).forEach((r) => r.forEach((c) => { if (/diperbarui/i.test(c)) diperbarui = String(c).trim(); }));
  const ind = []; let induk = null; const proporsi = {};
  for (const r of R) {
    const kode = String(r[0] || '').trim();
    if (/^[A-E]\.\d+(\.\d+)?(\.skor)?$/.test(kode)) {
      const bag = String(r[1] || '').split('\n');
      const p = perubahan(r[5]);
      ind.push({ kode, nama: bag[0].trim(), ket: bag.slice(1).join(' ').trim(), capaian: String(r[2] || '').trim(), label: labelDari(r[2]), skor: angka(r[3]), persen: /%/.test(String(r[3])), skorTeks: String(r[3] || '').trim(),
        definisi: String(r[4] || '').trim(), ubah: p.n, ubahTeks: p.teks, lalu: String(r[6] || '').trim(), kab: peringkat(r[7]), nas: peringkat(r[8]), sumber: String(r[9] || '').trim(),
        tidakAda: /tidak tersedia|belum tersedia|tidak menjawab/i.test(String(r[3]) + ' ' + String(r[2])) && angka(r[3]) === null ? (String(r[3]).trim() || String(r[2]).trim()) : '',
        instrumenBeda: /instrumen penilaian tahun ini dan tahun lalu berbeda/i.test(String(r[5])) });
      induk = kode;
    } else if (!kode && induk && (induk === 'A.1' || induk === 'A.2') && /proporsi/i.test(String(r[1]))) {
      (proporsi[induk] = proporsi[induk] || []).push({ tingkat: String(r[2] || '').trim(), nilai: angka(r[3]), teks: String(r[3] || '').trim(), ubah: String(r[5] || '').trim() });
    }
  }
  if (ind.length < 10) throw new Error('Isi sheet "2. LAPORAN RAPOR" tidak terbaca. Gunakan berkas asli hasil unduhan, jangan yang sudah diubah susunannya.');
  return { tahun: mJudul ? mJudul[2] : '', sekolah: mJudul ? mJudul[1] : '', diperbarui, ind, proporsi, rek22: bacaRekom(XLSX, cariSheet(wb, '2.2')), rek21: bacaRekom(XLSX, cariSheet(wb, '2.1')), dibaca: new Date().toISOString() };
}
function perkiraanPeserta(list) {
  const v = (list || []).map((x) => x.nilai).filter((x) => x !== null);
  if (!v.length || v.every((x) => x === 0)) return null;
  for (let n = 1; n <= 60; n++) if (v.every((x) => Math.abs((x * n) / 100 - Math.round((x * n) / 100)) < 0.02)) return n;
  return null;
}

/* ---------------- navigasi ---------------- */
const PANEL = ['p1', 'p2', 'p3', 'p4', 'p5'];
const JUDUL = { p1: 'Unggah & profil', p2: 'Identifikasi', p3: 'Refleksi & prioritas', p4: 'Benahi: rencana', p5: 'Unduh dokumen' };
function syarat(id) {
  if (id === 'p1') return '';
  if (!S.data) return 'Unggah berkas Rapor dulu di langkah 1.';
  if ((id === 'p4' || id === 'p5') && !terpilihAcc().length) return 'Pilih prioritas dan centang ACC kepala sekolah dulu di langkah 3.';
  return '';
}
function statusLangkah(id) {
  if (id === 'p1') return S.data && num(S.profil.murid) > 0 ? 'ok' : '';
  if (id === 'p2') return S.data && S.selesai.p2 ? 'ok' : '';
  if (id === 'p3') return terpilihAcc().length ? 'ok' : '';
  if (id === 'p4') return terpilihAcc().length && terpilihAcc().every((k) => (S.rencana[k.id] || {}).acc) ? 'ok' : '';
  return '';
}
function isiJikaBeda(el, h) { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } }
function navigasi() {
  isiJikaBeda($('#langkah'), PANEL.map((id, i) => { const st = statusLangkah(id), bisa = !syarat(id); return `<button type="button" data-ke="${id}" class="${S.aktif === id ? 'aktif' : ''} ${st}" ${bisa ? '' : 'disabled'} title="${esc(syarat(id))}"><span class="no">${st === 'ok' ? '✓' : i + 1}</span> ${JUDUL[id]}</button>`; }).join(''));
  PANEL.forEach((id) => { document.getElementById(id).hidden = id !== S.aktif; });
  PANEL.forEach((id, i) => {
    const el = $('#' + id + ' .bawah'); if (!el) return;
    const sblm = PANEL[i - 1], ssdh = PANEL[i + 1], alasan = ssdh ? syarat(ssdh) : '';
    isiJikaBeda(el, `${sblm ? `<button type="button" class="btn ghost" data-ke="${sblm}">← Kembali</button>` : '<span></span>'}
      ${ssdh ? `<span class="lanjut-wadah">${alasan ? `<span class="kecil alasan">${esc(alasan)}</span>` : ''}<button type="button" class="btn" data-ke="${ssdh}" data-tandai="${id}" ${alasan ? 'disabled' : ''}>Lanjut: ${esc(JUDUL[ssdh])} →</button></span>` : ''}`);
  });
  PANEL.forEach((id) => { const r = $('#' + id + ' .resmi'); if (r && !r.dataset.isi) { r.dataset.isi = 1; r.innerHTML = lipat('bahan resmi Kemendikdasmen untuk langkah ini', `<ul>${PANDUAN[id].map(([a, t]) => `<li>${tautan(RESMI + a, t)}</li>`).join('')}</ul><p class="kecil">Tautan ini tercantum di lembar "1. PANDUAN PBD" berkas unduhan Rapor Pendidikan.</p>`); } });
  document.dispatchEvent(new CustomEvent('rkt-langkah', { detail: { aktif: S.aktif } }));
}
function ke(id) { if (syarat(id)) return; S.aktif = id; simpan(); gambar(); window.scrollTo({ top: Math.max(0, $('#langkah').offsetTop - 70) }); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (!b || b.disabled) return; if (b.dataset.tandai) S.selesai[b.dataset.tandai] = true; ke(b.dataset.ke); });

/* ---------------- 1. unggah & profil ---------------- */
async function terimaBerkas(f) {
  const pesan = $('#unggah-pesan'); pesan.className = 'pesan'; pesan.textContent = 'Membaca berkas… (tunggu beberapa detik)';
  try {
    if (!/\.xlsx$/i.test(f.name)) throw new Error('Pilih berkas berakhiran .xlsx hasil unduhan Rapor Pendidikan.');
    const XLSX = await pustakaXlsx();
    const data = olah(XLSX, XLSX.read(await f.arrayBuffer(), { type: 'array' }));
    const lama = S.demo ? (() => { try { return Object.assign(kosong(), JSON.parse(ls.get(CADANGAN))); } catch (e) { return kosong(); } })() : S; ls.del(CADANGAN); S = kosong();
    S.data = data; S.profil = Object.assign(S.profil, lama.profil); S.identitas = Object.assign(S.identitas, lama.identitas); S.rambu = Object.assign(S.rambu, lama.rambu); S.rkjm = Object.assign(S.rkjm, lama.rkjm || {}); S.penyerta = lama.penyerta; S.identifikasi.evaluasi = (lama.identifikasi || {}).evaluasi || [];
    if (data.sekolah && !S.identitas.sekolah) S.identitas.sekolah = data.sekolah;
    S.kandidat = data.rek22.map((r) => kandidatDari(r, '2.2'));
    S.aktif = 'p1'; simpan(); pesan.textContent = ''; gambar();
    setTimeout(() => { const p = $('#profil'); if (p) p.scrollIntoView(); }, 100);
  } catch (e) { pesan.className = 'pesan buruk'; pesan.textContent = e.message || String(e); }
}
/* B2: data contoh fiktif. Pekerjaan sekolah sendiri disimpan dulu sebagai cadangan, lalu dikembalikan saat keluar. */
async function cobaContoh() {
  const pesan = $('#unggah-pesan'); pesan.className = 'pesan'; pesan.textContent = 'Memuat data contoh…';
  try {
    await skrip(DEMO_URL, 'Data contoh', () => !!window.RKT_DEMO);
    if (S.data && !S.demo) ls.set(CADANGAN, JSON.stringify(S));
    S = kosong(); S.demo = true; S.data = JSON.parse(JSON.stringify(window.RKT_DEMO));
    Object.assign(S.profil, { status: 'Negeri', lokasi: 'Perdesaan', murid: '150', rombel: '6', guruAsn: '6', guruNon: '3', tendik: '2', abk: '1', alokasi: '150000000', catatan: 'Sekolah contoh (fiktif) di perdesaan; sebagian besar orang tua petani dan buruh; perpustakaan menyatu dengan ruang guru.' });
    Object.assign(S.identitas, { pemerintah: 'PEMERINTAH KABUPATEN CONTOH', sekolah: 'SD NEGERI CONTOH', alamat: 'Jalan Pendidikan No. 1, Desa Contoh, Kecamatan Contoh', npsn: '00000000', tempat: 'Contoh', tanggal: '14 Juli 2026', ks: 'Nama Kepala Sekolah, S.Pd.', nipks: '19700101 199501 1 001', komite: 'Nama Ketua Komite' });
    S.kandidat = S.data.rek22.map((r) => kandidatDari(r, '2.2'));
    S.aktif = 'p1'; simpan(); pesan.textContent = ''; gambar();
  } catch (e) { pesan.className = 'pesan buruk'; pesan.textContent = e.message || String(e); }
}
function keluarContoh() {
  const c = ls.get(CADANGAN); let lama = null; try { lama = c ? JSON.parse(c) : null; } catch (e) { lama = null; }
  S = lama ? Object.assign(kosong(), lama) : kosong(); ls.del(CADANGAN); simpan(); gambar(); document.dispatchEvent(new CustomEvent('rkt-unduh-digambar'));
}
function pitaDemo() {
  const el = $('#pita-demo'); if (!el) return;
  el.innerHTML = S.demo ? `<div class="demo-pita"><span>🧪 <b>Anda sedang mencoba data contoh (fiktif).</b> Bebas dicoba; dokumen yang diunduh bertanda CONTOH.</span><button type="button" class="btn ghost kecil" id="keluar-contoh">Keluar dari data contoh${ls.get(CADANGAN) ? ' dan kembali ke pekerjaan sekolah' : ''}</button></div>` : '';
}
function kandidatDari(r, sumber) { return { id: (sumber === '2.2' ? 'r' : 's') + r.no, sumber, no: r.no, kodeI: r.kodeI, namaI: r.namaI, kodeA: r.kodeA, namaA: r.namaA, d: '', u: '', s: '', v: '', pilih: false, acc: false }; }
const CONTOH_CATATAN = 'Sebagian besar orang tua bekerja sebagai buruh pabrik dan petani; banyak murid berangkat sendiri; perpustakaan menyatu dengan ruang guru.';
const PROFIL = [
  ['murid', 'Jumlah murid', 'mis. 54', 'Dipakai untuk menghitung volume belanja per murid (buku, lembar kerja).'],
  ['rombel', 'Jumlah rombongan belajar (rombel)', 'mis. 6', 'Untuk belanja per kelas (alat peraga, pojok baca).'],
  ['guruAsn', 'Guru ASN (PNS/PPPK), termasuk kepala sekolah', 'mis. 5', 'Lihat Dapodik. Dipakai menghitung kebutuhan pelatihan guru.'],
  ['guruNon', 'Guru non-ASN', 'mis. 3', 'Guru honorer/GTT. Dipakai menghitung batas honor.'],
  ['tendik', 'Tenaga kependidikan (operator, penjaga, pustakawan)', 'mis. 2', 'Semua tenaga nonguru. Isi 0 bila tidak ada.'],
  ['abk', 'Murid berkebutuhan khusus (bila ada)', 'mis. 0', 'Membantu merencanakan layanan inklusif.'],
  ['alokasi', 'Alokasi BOS Reguler setahun (Rp)', 'mis. 150000000', 'Terisi otomatis dari jumlah murid; ganti dengan angka resmi dari surat penetapan/ARKAS bila sudah ada. Dipakai menghitung persen rambu anggaran.'],
];
/* Perkiraan pagu BOS Reguler = jumlah murid × satuan biaya per murid (bawaan Rp910.000, bisa diubah; tiap daerah bisa berbeda).
   Hanya mengisi bila alokasi kosong atau masih hasil hitungan (P.alokasiOto); angka yang ditulis sekolah tidak ditimpa. */
const SATUAN_BOS = 910000;
const satuanBos = () => num(S.profil.satuanBos) || SATUAN_BOS;
function hitungPagu() {
  const P = S.profil, m = num(P.murid);
  if (String(P.alokasi || '').trim() && !P.alokasiOto) return false;
  const baru = m ? String(m * satuanBos()) : '';
  if (baru === String(P.alokasi || '') && (!!baru === !!P.alokasiOto)) return false;
  P.alokasi = baru; P.alokasiOto = !!baru; return true;
}
function teksPagu() {
  const P = S.profil;
  return P.alokasiOto && P.alokasi ? `<b>Perkiraan:</b> ${fmt(num(P.murid), 0)} murid × ${rp(satuanBos())} = <b>${rp(P.alokasi)}</b>. Ganti dengan angka resmi dari surat penetapan/ARKAS bila sudah ada.`
    : (String(P.alokasi || '').trim() ? 'Angka ditulis sekolah. Kosongkan kotak bila ingin dihitung otomatis dari jumlah murid.' : 'Isi jumlah murid; alokasi akan diperkirakan otomatis.');
}
function catatanPagu() {
  const P = S.profil;
  return `<div class="perkiraan-pagu"><span data-pagu-teks>${teksPagu()}</span><br><label class="satuan-bos">Satuan biaya BOS per murid (Rp): <input ${ANGKA_RP} data-p="satuanBos" value="${esc(P.satuanBos || String(SATUAN_BOS))}"></label> <span class="kecil">(tiap daerah bisa berbeda)</span></div>`;
}
const guru = () => num(S.profil.guruAsn) + num(S.profil.guruNon);
const ptk = () => guru() + num(S.profil.tendik);
function basisNilai(b) { return { guru: guru(), ptk: ptk(), murid: num(S.profil.murid), rombel: num(S.profil.rombel), paket: 1 }[b] || 1; }
function ringkasProfil() { const P = S.profil; return `Pendidik dan tenaga kependidikan: <b>${ptk()}</b> orang · guru: <b>${guru()}</b> · murid per rombel: <b>${num(P.rombel) ? fmt(num(P.murid) / num(P.rombel), 1) : '–'}</b>`; }
function gambarUnggah() {
  const d = S.data;
  $('#unggah-info').innerHTML = d ? `<div class="oke">✓ Terbaca: <b>${d.ind.length}</b> indikator, <b>${d.rek22.length}</b> rekomendasi prioritas, dan <b>${d.rek21.length}</b> rekomendasi keseluruhan dari Rapor tahun <b>${esc(d.tahun || '?')}</b>${d.diperbarui ? ' (' + esc(d.diperbarui) + ')' : ''}.</div>
    ${window.RKT_KUNCI ? '' : `<p class="kecil">Data tersimpan hanya di browser perangkat ini agar pekerjaan tidak hilang saat halaman ditutup. <button type="button" class="btn ghost kecil" id="hapus-data">${S.demo ? 'Keluar dari data contoh' : 'Hapus data dari perangkat ini'}</button></p>${!S.demo && typeof RKT_API !== 'undefined' && RKT_API ? `<p class="pindah-akun">☁️ <b>Sudah terlanjur mengerjakan tanpa akun?</b> Tidak perlu mengulang: setelah masuk, pekerjaan di perangkat ini bisa dipindahkan ke akun. <button type="button" class="btn ghost kecil" id="pindah-ke-akun">Masuk / buat akun</button></p>` : ''}`}` : '';
  const P = S.profil;
  $('#profil').hidden = !d;
  if (!d) return;
  if (hitungPagu()) simpan();
  $('#profil-isi').innerHTML = `${daerahHtml()}<div class="kisi">
    <div><label>Status sekolah</label><select data-p="status">${['Negeri', 'Swasta'].map((x) => `<option ${P.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select><small>Menentukan batas honor (negeri 20%, swasta 40%).</small></div>
    <div><label>Letak sekolah</label><select data-p="lokasi">${['Perkotaan', 'Perdesaan', 'Daerah khusus/terpencil'].map((x) => `<option ${P.lokasi === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    ${PROFIL.map(([f, t, ph, h]) => f === 'alokasi'
      ? `<div><label for="p-${f}">${t}</label><input id="p-${f}" ${ANGKA_RP} data-p="${f}" value="${esc(P[f])}" placeholder="${ph}">${bacaRp(P[f])}${catatanPagu()}<small>${PETUNJUK_RP} ${h}</small></div>`
      : `<div><label for="p-${f}">${t}</label><input id="p-${f}" type="number" min="0" inputmode="numeric" data-p="${f}" value="${esc(P[f])}" placeholder="${ph}">${h ? `<small>${h}</small>` : ''}</div>`).join('')}
    <div class="penuh"><label for="p-catatan">Karakteristik sekolah (singkat)</label>
      ${caraIsi('tulis 2–3 hal yang khas di sekolah: pekerjaan sebagian besar orang tua, keadaan murid (jarak rumah, kebiasaan), dan sarana yang menonjol atau kurang. Jangan menulis nama orang. <b>Dipakai untuk:</b> bagian "Gambaran sekolah" di dokumen.')}
      <textarea id="p-catatan" data-p="catatan" placeholder="mis. ${esc(CONTOH_CATATAN)}">${esc(P.catatan)}</textarea>
      ${contohIsi([{ teks: CONTOH_CATATAN, attr: 'data-isi-profil' }])}</div>
  </div>
  <p class="kecil">Hanya angka, tanpa nama guru atau murid. Data ini masuk ke bagian "Gambaran sekolah" pada dokumen dan dipakai menghitung anggaran.</p>
  <div class="ringkas-angka">${ringkasProfil()}</div>`;
}
/* Daerah sekolah (keputusan pemilik 24 Des 2026): provinsi dan kabupaten/kota dari daftar resmi (app/wilayah.js).
   Mengisi baris 1 kop bila masih kosong/otomatis, dan tercatat untuk halaman Sebaran sekolah (tanpa nama sekolah). */
const WIL = () => (typeof WILAYAH !== 'undefined' ? WILAYAH : {});
function daerahHtml() {
  const I = S.identitas, kab = WIL()[I.prov] || [];
  const opsi = (L, pilih, kosong) => `<option value="">${kosong}</option>` + L.map((x) => `<option ${x === pilih ? 'selected' : ''}>${esc(x)}</option>`).join('');
  return `<div class="daerah${I.kabkota ? '' : ' belum'}" id="daerah"><div class="kisi">
    <div><label for="d-prov">Provinsi</label><select id="d-prov" data-daerah="prov">${opsi(Object.keys(WIL()).sort((a, b) => a.localeCompare(b, 'id')), I.prov, 'Pilih provinsi…')}</select></div>
    <div><label for="d-kab">Kabupaten/kota</label><select id="d-kab" data-daerah="kab" ${kab.length ? '' : 'disabled'}>${opsi(kab, I.kabkota, kab.length ? 'Pilih kabupaten/kota…' : 'Pilih provinsi dulu…')}</select></div></div>
    <small>${I.kabkota ? '✓ Baris 1 kop surat ikut menyesuaikan. ' : '<b>Mohon dipilih.</b> Mengisi baris 1 kop surat secara otomatis. '}Hanya nama daerah (tanpa nama sekolah) yang tampil di halaman <a href="sebaran.html" target="_blank" rel="noopener">Sebaran sekolah</a>.</small></div>`;
}
const kopDaerah = (prov, kab) => prov === 'DKI Jakarta' ? 'PEMERINTAH PROVINSI DKI JAKARTA' : 'PEMERINTAH ' + kab.toUpperCase();
function ubahDaerah(e) {
  const f = e.target.dataset.daerah; if (!f || e.type !== 'change') return;
  const I = S.identitas, lamaOto = !String(I.pemerintah || '').trim() || /^PEMERINTAH KABUPATEN\s*$/.test(I.pemerintah) || (I.prov && I.kabkota && I.pemerintah === kopDaerah(I.prov, I.kabkota));
  if (f === 'prov') { I.prov = e.target.value; I.kabkota = ''; } else I.kabkota = e.target.value;
  if (I.kabkota && lamaOto) I.pemerintah = kopDaerah(I.prov, I.kabkota);
  simpan();
  $('#daerah').outerHTML = daerahHtml();
  if (f === 'kab') { const k = $('#d-kab'); if (k) k.focus(); }
  if (I.kabkota) catatPakai();
  navigasi();
}
function ubahProfil(e) {
  if (e.target.dataset.daerah) return ubahDaerah(e);
  const f = e.target.dataset.p; if (!f) return;
  S.profil[f] = e.target.value;
  if (f === 'alokasi') S.profil.alokasiOto = false;
  if (f === 'alokasi' && e.type === 'change' && !String(e.target.value).trim() && hitungPagu()) { e.target.value = S.profil.alokasi; const b = e.target.parentElement.querySelector('.rp-baca'); if (b) b.outerHTML = bacaRp(S.profil.alokasi); }
  if ((f === 'murid' || f === 'satuanBos') && hitungPagu()) { const a = $('#p-alokasi'); if (a) { a.value = S.profil.alokasi; const b = a.parentElement.querySelector('.rp-baca'); if (b) b.outerHTML = bacaRp(S.profil.alokasi); } }
  if (f === 'murid' || f === 'satuanBos' || f === 'alokasi') { const c = $('#profil [data-pagu-teks]'); if (c) c.innerHTML = teksPagu(); }
  simpan();
  const r = $('#profil .ringkas-angka'); if (r) r.innerHTML = ringkasProfil();
  navigasi();
}

/* ---------------- 2. identifikasi ---------------- */
/* Isian rupiah: angka saja. Titik, koma, spasi, dan "Rp" dibuang otomatis (150.000.000 → 150000000);
   ",00" atau ".00" di akhir dianggap sen dan dibuang. Di bawah kotak tampil cara bacanya. */
const ANGKA_RP = 'type="text" inputmode="numeric" autocomplete="off" class="angka-rp"';
const PETUNJUK_RP = 'Tulis <b>angka saja</b>, tanpa titik, koma, atau "Rp". Contoh: <b>150000000</b> untuk seratus lima puluh juta rupiah.';
function rapikanRp(t) { return String(t || '').replace(/[.,]\d{1,2}\s*$/, '').replace(/\D/g, '').replace(/^0+(?=\d)/, ''); }
function bacaRp(v) { const n = rapikanRp(v); return `<small class="rp-baca" aria-live="polite">${n ? 'Terbaca: <b>' + rp(+n) + '</b>' : ''}</small>`; }
document.addEventListener('input', (e) => {
  const t = e.target; if (!t.classList || !t.classList.contains('angka-rp')) return;
  const bersih = rapikanRp(t.value);
  if (bersih !== t.value) { const akhir = t.selectionStart === t.value.length; t.value = bersih; if (akhir) t.setSelectionRange(bersih.length, bersih.length); }
  const baca = t.parentElement && t.parentElement.querySelector('.rp-baca'); if (baca) baca.outerHTML = bacaRp(bersih);
}, true);   // fase tangkap: dirapikan sebelum penyimpan isian membaca nilainya
const indDari = (kode) => (S.data ? S.data.ind.find((x) => x.kode === kode) : null);
const urutLabel = { Kurang: 0, Sedang: 1, Baik: 2 };
function perluPerhatian() {
  return S.data.ind.filter((x) => !/\.skor$/.test(x.kode) && (x.label === 'Kurang' || x.label === 'Sedang' || x.kab === 5))
    .sort((a, b) => (urutLabel[a.label] ?? 1.5) - (urutLabel[b.label] ?? 1.5) || (b.kab || 0) - (a.kab || 0));
}
function sudahBaik() { return S.data.ind.filter((x) => !/\.skor$/.test(x.kode) && x.kode.split('.').length === 2 && x.label === 'Baik' && (x.kab === 1 || x.kab === 2)); }
function palingTurun(n = 6) { return S.data.ind.filter((x) => x.ubah !== null && x.ubah < 0).sort((a, b) => a.ubah - b.ubah).slice(0, n); }
/* Jawaban pertanyaan pemantik 1 dan 2, disusun dari data Rapor (usulan Bolo Nulis, diperiksa sekolah). */
function jawabanRapor() {
  const sebut = (x) => `${x.kode} ${x.nama} (${x.label || 'tanpa label'}${x.kab ? ', peringkat kab/kota ' + NAMA_TINGKAT[x.kab].replace(/ \(.*\)/, '') : ''})`;
  const baik = sudahBaik().slice(0, 4), naik = palingNaik(3), pp = perluPerhatian().slice(0, 4);
  return {
    baik: baik.length || naik.length ? [baik.length ? 'Menurut Rapor Pendidikan, kinerja yang sudah baik: ' + baik.map(sebut).join('; ') + '.' : '', naik.length ? 'Yang paling naik dibanding tahun lalu: ' + naik.map((x) => `${x.kode} ${x.nama} (${x.ubahTeks})`).join('; ') + '.' : ''].filter(Boolean).join(' ') : '',
    penguatan: pp.length ? 'Menurut Rapor Pendidikan, kinerja yang masih perlu penguatan: ' + pp.map(sebut).join('; ') + '.' : '',
  };
}
function isiIdenRapor() {
  const j = jawabanRapor(), I = S.identifikasi; let n = 0;
  ['baik', 'penguatan'].forEach((f) => { if (!j[f]) return; if (String(I[f] || '').trim() && !confirm(`Jawaban ${f === 'baik' ? '1' : '2'} sudah berisi. Ganti dengan usulan dari data Rapor?`)) return; I[f] = j[f]; const t = $('#i-' + f); if (t) t.value = j[f]; n++; });
  if (n) simpan();
}
function palingNaik(n = 5) { return S.data.ind.filter((x) => x.ubah !== null && x.ubah > 0).sort((a, b) => b.ubah - a.ubah).slice(0, n); }
function dataKosong() { return S.data.ind.filter((x) => x.tidakAda && x.kode.split('.').length === 2); }
const snpTag = (kode) => (M.snp(kode) ? `<span class="snp" title="Aspek ${esc(M.aspek(kode))}">${esc(M.label(kode))}</span>` : '');
function lbl(x) { return x && x.label ? `<span class="label ${x.label}">${x.label}</span>` : '<span class="label kosong">tanpa label</span>'; }
function skorTampil(x) { return x.skor === null ? (x.skorTeks.length > 30 || !x.skorTeks ? 'tidak tersedia' : x.skorTeks) : fmt(x.skor) + (x.persen ? '%' : ''); }
const ubahTampil = (x) => (x.ubah === null ? 'tidak dapat dibandingkan' : x.ubahTeks);
function tabelInd(list, kolom) {
  const K = { kode: ['Kode', (x) => `<b>${esc(x.kode)}</b>`], nama: ['Indikator', (x) => `${esc(x.nama)}${x.definisi ? `<div class="kecil">${esc(x.definisi)}</div>` : ''}`], label: ['Label', lbl], skor: ['Skor', (x) => esc(skorTampil(x))], ubah: ['Perubahan', (x) => esc(ubahTampil(x))], lalu: ['Tahun lalu', (x) => esc(x.lalu || '–')], kab: ['Peringkat kab/kota', (x) => (x.kab ? esc(NAMA_TINGKAT[x.kab]) : '–')], nas: ['Peringkat nasional', (x) => (x.nas ? esc(NAMA_TINGKAT[x.nas]) : '–')], sumber: ['Sumber data', (x) => esc(x.sumber || '–')], snp: ['Standar (SNP)', (x) => esc(M.PENDEK[M.snp(x.kode)] || '–')] };
  return `<div class="gulir"><table><tr>${kolom.map((k) => `<th>${K[k][0]}</th>`).join('')}</tr>${list.map((x) => `<tr>${kolom.map((k) => `<td>${K[k][1](x)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${kolom.length}">Tidak ada.</td></tr>`}</table></div>`;
}
/** A1: pemetaan mutu per 8 SNP dari indikator Rapor (indikator dan subindikator, tanpa baris .skor). */
function petaSNP() {
  return M.SNP.map((nama) => {
    const L = S.data.ind.filter((x) => !/\.skor$/.test(x.kode) && M.snp(x.kode) === nama);
    const h = (l) => L.filter((x) => x.label === l);
    return { nama, aspek: M.ASPEK_SNP[nama], n: L.length, kurang: h('Kurang'), sedang: h('Sedang'), baik: h('Baik'), kosong: L.filter((x) => !x.label) };
  });
}
const sebutKode = (L, n = 6) => L.slice(0, n).map((x) => x.kode).join(', ') + (L.length > n ? ` (+${L.length - n})` : '');
function petaHtml() {
  return `<p class="kecil">Setiap indikator Rapor dikelompokkan ke standar nasional yang paling dekat. Aspek input/proses/output mengikuti Kepmendikdasmen 63/2026. Standar yang banyak Kurang/Sedang menjadi bahan refleksi; ingat, sebab masalah hasil belajar (output) biasanya ada di proses dan input.</p>
  <div class="gulir"><table><tr><th>Standar nasional</th><th>Aspek</th><th>Indikator</th><th>Kurang</th><th>Sedang</th><th>Baik</th><th>Perlu perhatian</th></tr>
  ${petaSNP().map((r) => `<tr><td><b>${esc(r.nama)}</b></td><td>${esc(r.aspek)}</td><td>${r.n}</td><td>${r.kurang.length}</td><td>${r.sedang.length}</td><td>${r.baik.length}</td><td>${r.n ? esc(sebutKode([...r.kurang, ...r.sedang]) || '–') : '<span class="kecil">tidak ada indikator Rapor; pakai data sekolah</span>'}</td></tr>`).join('')}</table></div>
  <p class="kecil">Pengelompokan ini alat bantu aplikasi, bukan tabel resmi. Standar tanpa indikator Rapor (mis. Standar Isi bila datanya kosong) tetap dievaluasi dengan data sekolah sendiri.</p>`;
}
/* A3: evaluasi program tahun lalu (akreditasi butir 2.6.4: perencanaan mempertimbangkan evaluasi tahun sebelumnya) */
const CAPAIAN_EV = ['Tercapai', 'Sebagian', 'Belum'], LANJUT_EV = ['Lanjutkan', 'Ubah', 'Hentikan'];
const CONTOH_EV = [
  { program: 'Gerakan membaca 15 menit setiap pagi', target: 'Semua kelas setiap hari', capaian: 'Sebagian', sebab: 'Berjalan di kelas rendah; di kelas tinggi sering terpotong persiapan asesmen.', lanjut: 'Ubah' },
  { program: 'Komunitas belajar guru', target: '2 kali sebulan', capaian: 'Belum', sebab: 'Jadwal bentrok dengan rapat dan kegiatan gugus.', lanjut: 'Ubah' },
  { program: 'Pemeliharaan ringan ruang kelas', target: '3 ruang', capaian: 'Tercapai', sebab: 'Dana dan tenaga tersedia sesuai jadwal.', lanjut: 'Lanjutkan' },
];
function evaluasiHtml() {
  const E = S.identifikasi.evaluasi;
  return `${caraIsi('satu baris untuk satu program RKT tahun lalu. Tulis nama program dan targetnya, pilih capaiannya, tulis sebab utama tercapai atau tidaknya, lalu pilih tindak lanjut (lanjutkan, ubah, atau hentikan).')}
  <p class="kecil">Opsional, tetapi dianjurkan. Tuliskan program RKT tahun lalu dan hasilnya. Ini menjadi bukti bahwa perencanaan mempertimbangkan evaluasi tahun sebelumnya (instrumen akreditasi butir 2.6.4) dan menutup siklus SPMI (Permendikdasmen 21/2026 Ps. 8).</p>
  <div class="gulir"><table class="evaluasi"><tr><th>Program/kegiatan tahun lalu</th><th>Target</th><th>Capaian</th><th>Sebab utama</th><th>Tindak lanjut</th><th></th></tr>
  ${E.map((v, j) => `<tr data-ev="${j}"><td><input type="text" data-evf="program" value="${esc(v.program)}"></td><td><input type="text" data-evf="target" value="${esc(v.target)}"></td>
    <td><select data-evf="capaian">${CAPAIAN_EV.map((c) => `<option ${v.capaian === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td><td><input type="text" data-evf="sebab" value="${esc(v.sebab)}"></td>
    <td><select data-evf="lanjut">${LANJUT_EV.map((c) => `<option ${v.lanjut === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td><td><button type="button" class="btn ghost kecil" data-hapus-ev="${j}" aria-label="Hapus baris">×</button></td></tr>`).join('') || '<tr><td colspan="6">Belum ada baris.</td></tr>'}</table></div>
  <button type="button" class="btn ghost kecil" data-tambah-ev>+ Tambah baris</button>
  <div class="pandu-contoh"><div class="pandu-teks"><b>Contoh (${CONTOH_EV.length} baris):</b>${CONTOH_EV.map((v) => `<br>• <span>${esc(v.program)}; target ${esc(v.target)}; capaian ${esc(v.capaian)}; sebab: ${esc(v.sebab)} → ${esc(v.lanjut)}</span>`).join('')}</div><button type="button" class="chip" data-contoh-ev>📋 Pakai ${CONTOH_EV.length} baris contoh, lalu ubah</button></div>`;
}
const SUMBER_MANDIRI = [['refleksi', 'Refleksi pendidik terhadap pembelajaran'], ['supervisi', 'Hasil supervisi kepala sekolah'], ['murid', 'Umpan balik murid'], ['ortu', 'Umpan balik orang tua'], ['asesmen', 'Hasil asesmen sekolah (diagnostik/sumatif)'], ['lain', 'Data lain sekolah']];
const CARA_IDENT = {
  baik: 'buka tabel <b>Kekuatan sekolah</b> di atas. Tulis 2–3 hal yang sudah baik beserta buktinya (kode indikator, label, atau peringkat dari Rapor).',
  penguatan: 'buka tabel <b>Indikator yang perlu perhatian</b> di atas. Tulis 2–3 indikator berlabel Kurang/Sedang atau yang turun, sebutkan kodenya.',
  penyebab: 'tulis kebiasaan, program, atau keadaan tahun lalu yang menyebabkan kondisi di atas, baik yang mendukung maupun yang menghambat. Jujur dan spesifik; ini bahan menemukan akar masalah di langkah 4.',
};
const CONTOH_IDENT = {
  baik: 'Kemampuan numerasi dan literasi sebagian besar murid sudah mencapai kompetensi minimum; pelaporan dana sudah tepat waktu.',
  penguatan: 'Dimensi kolaborasi masih Kurang; kesejahteraan psikologis murid turun cukup besar; domain geometri berada di peringkat kab/kota bawah.',
  penyebab: 'Tahun lalu pembelajaran banyak berupa tugas individu, kegiatan kelompok belum terjadwal, dan belum ada kanal bagi murid untuk menyampaikan masalahnya.',
};
function gambarRingkasan() {
  const d = S.data; if (!d) return;
  const hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const n = perkiraanPeserta(d.proporsi['A.1']) || perkiraanPeserta(d.proporsi['A.2']);
  const beda = d.ind.filter((x) => x.instrumenBeda).length;
  const pp = perluPerhatian(), kos = dataKosong(), I = S.identifikasi;
  const prop = ['A.1', 'A.2'].filter((k) => d.proporsi[k] && indDari(k)).map((k) => `<h4>${esc(indDari(k).nama)}: ${lbl(indDari(k))} ${esc(skorTampil(indDari(k)))}</h4><div class="gulir"><table><tr><th>Tingkat kemampuan murid</th><th>Persentase</th><th>Perubahan</th></tr>${d.proporsi[k].map((p) => `<tr><td>${esc(p.tingkat)}</td><td>${esc(p.teks)}</td><td>${esc(p.ubah)}</td></tr>`).join('')}</table></div>`).join('');
  $('#ringkasan').innerHTML = `
  <div class="kartu-baris">
    <div class="angka kurang"><b>${hit.Kurang}</b>indikator Kurang</div>
    <div class="angka sedang"><b>${hit.Sedang}</b>indikator Sedang</div>
    <div class="angka baik"><b>${hit.Baik}</b>indikator Baik</div>
    <div class="angka"><b>${d.ind.filter((x) => x.kab === 5).length}</b>di peringkat kab/kota bawah</div>
  </div>
  ${n && n <= 20 ? `<div class="awas"><b>Hati-hati, peserta Asesmen Nasional sedikit (sekitar ${n} murid).</b> Satu murid menggeser ±${fmt(100 / n, 0)} poin. Cek dengan hasil asesmen kelas sebelum menyimpulkan.</div>` : ''}
  <div class="catat"><b>Cara membaca:</b> lihat <b>label</b> (Baik/Sedang/Kurang) lebih dulu, bukan angkanya, karena batas tiap indikator berbeda.${beda ? ` ${beda} indikator memakai instrumen baru (termasuk 8 dimensi karakter), sehingga tidak bisa dibandingkan dengan tahun lalu.` : ''}</div>
  ${lipat(`<b>Indikator yang perlu perhatian</b> (${pp.length})`, `<p class="kecil">Urutan: Kurang, lalu Sedang, lalu yang peringkat kab/kotanya bawah. Kalimat kecil di bawah nama adalah "Definisi Capaian" dari Rapor.</p>${tabelInd(pp, ['kode', 'nama', 'snp', 'label', 'skor', 'ubah', 'kab', 'nas'])}`, true)}
  ${lipat('<b>Indikator yang paling turun</b> dibanding tahun lalu', tabelInd(palingTurun(), ['kode', 'nama', 'lalu', 'skor', 'ubah']))}
  ${lipat('<b>Kekuatan sekolah</b> (Baik dengan peringkat atas/menengah atas, dan yang paling naik)', tabelInd(sudahBaik(), ['kode', 'nama', 'label', 'skor', 'kab']) + '<h4>Paling naik</h4>' + tabelInd(palingNaik(), ['kode', 'nama', 'lalu', 'skor', 'ubah']))}
  ${prop ? lipat('<b>Sebaran kemampuan literasi dan numerasi murid</b>', prop) : ''}
  ${kos.length ? lipat(`<b>Data yang belum tersedia</b> (${kos.length}): pekerjaan rumah data`, tabelInd(kos, ['kode', 'nama', 'sumber']) + '<p class="kecil">Lengkapi di sumbernya (mis. Dapodik, Ruang GTK) agar terbaca pada Rapor berikutnya.</p>') : ''}
  ${lipat('<b>Pemetaan mutu per 8 Standar Nasional Pendidikan</b> (input, proses, output)', petaHtml())}
  ${lipat(`<b>Semua ${d.ind.length} indikator</b>`, tabelInd(d.ind, ['kode', 'nama', 'snp', 'label', 'skor', 'ubah', 'kab', 'nas', 'sumber']))}
  <h3>Diskusikan bersama warga sekolah</h3>
  <p>Tiga pertanyaan pemantik dari Panduan PBD. Tulis jawaban singkat hasil diskusi; jawaban ini masuk ke dokumen.</p>
  <div class="usul-atas"><p><b>⚡ Tidak sempat menulis?</b> Jawaban 1 dan 2 bisa diisi otomatis dari data Rapor sekolah ini (indikator Baik, yang paling naik, dan yang perlu perhatian). Ini <b>usulan Bolo Nulis</b>: periksa dan ubah bersama tim. Jawaban 3 tetap ditulis sekolah, karena hanya sekolah yang tahu apa yang terjadi tahun lalu.</p>
  <button type="button" class="btn kecil" data-iden-rapor>⚡ Isi jawaban 1 dan 2 dari data Rapor</button></div>
  ${[['baik', '1. Apa saja kinerja yang sudah berjalan baik?'], ['penguatan', '2. Apa saja kinerja yang masih perlu penguatan?'], ['penyebab', '3. Apa yang dilakukan tahun lalu sehingga terjadi capaian/kondisi tersebut?']].map(([f, t]) => `<div class="bidang"><label for="i-${f}">${t}</label>${caraIsi(CARA_IDENT[f])}<textarea id="i-${f}" data-iden="${f}" placeholder="${esc(CONTOH_IDENT[f])}">${esc(I[f])}</textarea>${contohIsi([{ teks: CONTOH_IDENT[f], attr: `data-contoh-iden="${f}"` }])}</div>`).join('')}
  ${lipat('<b>Lengkapi (tidak wajib)</b>: evaluasi program tahun lalu dan data lain yang dipakai sekolah', `<h4>Evaluasi program tahun lalu</h4>
  <div id="evaluasi">${evaluasiHtml()}</div>
  <h4>Data lain yang dipakai sekolah (selain Rapor)</h4>
  <div class="centang">${SUMBER_MANDIRI.map(([k, t]) => `<label><input type="checkbox" data-sumber="${k}" ${I.sumber[k] ? 'checked' : ''}> ${t}</label>`).join('')}</div>`, I.evaluasi.length > 0 || Object.values(I.sumber).some(Boolean))}`;
}
function ubahEv(e) { const f = e.target.dataset.evf; if (!f) return false; S.identifikasi.evaluasi[+e.target.closest('tr').dataset.ev][f] = e.target.value; simpan(); return true; }
function gambarEv() { $('#evaluasi').innerHTML = evaluasiHtml(); simpan(); }
$('#ringkasan').addEventListener('input', (e) => { if (ubahEv(e)) return; const f = e.target.dataset.iden; if (f) { S.identifikasi[f] = e.target.value; simpan(); } });
$('#ringkasan').addEventListener('change', (e) => { if (ubahEv(e)) return; const k = e.target.dataset.sumber; if (k) { S.identifikasi.sumber[k] = e.target.checked; simpan(); } });
$('#ringkasan').addEventListener('click', (e) => {
  const E = S.identifikasi.evaluasi;
  if (e.target.matches('[data-tambah-ev]')) { E.push({ program: '', target: '', capaian: 'Sebagian', sebab: '', lanjut: 'Lanjutkan' }); gambarEv(); return; }
  if (e.target.closest('[data-contoh-ev]')) { CONTOH_EV.forEach((v) => E.push(Object.assign({}, v))); gambarEv(); return; }
  if (e.target.dataset.hapusEv) { E.splice(+e.target.dataset.hapusEv, 1); gambarEv(); return; }
  if (e.target.closest('[data-iden-rapor]')) { isiIdenRapor(); return; }
  const b = e.target.closest('[data-contoh-iden]'), f = b && b.dataset.contohIden; if (!f) return; const t = $('#i-' + f); if (t.value.trim() && t.value.trim() !== CONTOH_IDENT[f] && !confirm('Kotak ini sudah berisi. Ganti dengan contoh?')) return; t.value = CONTOH_IDENT[f]; S.identifikasi[f] = t.value; simpan(); t.focus(); });

/* ---------------- 3. refleksi & prioritas ---------------- */
const KRIT = [['d', 'Dampak', 'Seberapa besar dampaknya pada capaian belajar murid?'], ['u', 'Urgensi', 'Seberapa mendesak? Apa risikonya bila tidak dibenahi tahun depan?'], ['s', 'Sumber daya', 'Seberapa mampu sekolah (guru, waktu, anggaran) mengerjakannya?'], ['v', 'Visi-misi', 'Seberapa sesuai dengan visi-misi sekolah?']];
const total = (k) => (['d', 'u', 's', 'v'].every((c) => k[c] >= 1 && k[c] <= 4) ? k.d + k.u + k.s + k.v : null);
// Urutan prioritas mengikuti jumlah skor (tertinggi = prioritas 1); bila sama, urutan daftar tetap.
const menurutSkor = (a, b) => (total(b) ?? -1) - (total(a) ?? -1);
// Kepala sekolah boleh mengatur ulang urutan dengan tombol ↑ ↓; urutan itu disimpan di S.urutPrioritas (daftar id).
const urutManual = () => Array.isArray(S.urutPrioritas) && S.urutPrioritas.length > 0;
const menurutPilihan = (a, b) => {
  if (urutManual()) { const ia = S.urutPrioritas.indexOf(a.id), ib = S.urutPrioritas.indexOf(b.id); if (ia !== ib) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }
  return menurutSkor(a, b);
};
const terpilih = () => S.kandidat.filter((k) => k.pilih).sort(menurutPilihan);
const terpilihAcc = () => S.kandidat.filter((k) => k.pilih && k.acc).sort(menurutPilihan);
/* RKJM 4 tahun (Permendikdasmen 26/2025 Ps. 5 ayat (2)–(4)); isian ada di rkjm.js. */
function periodeRkjm() {
  const J = S.rkjm || {}; if (String(J.periode || '').trim()) return J.periode.trim();
  const m = /^(\d{4})\s*\/\s*(\d{4})$/.exec(String(S.identitas.ta || '').trim());
  return m ? `${m[1]}/${m[2]}–${+m[1] + 3}/${+m[2] + 3}` : '';
}
const akhirPeriode = () => { const p = periodeRkjm().split('–'); return p[1] || p[0] || ''; };
function tujuanRkjm() {
  const J = S.rkjm || {};
  if (J.keadaan === 'ada') return (J.tujuanLama || []).map((t) => String(t || '').trim()).filter(Boolean);
  if (J.keadaan === 'baru') return (J.lulusan || []).map((l) => {
    const x = indDari(l.kode); if (!x) return '';
    const t4 = [...(l.target || [])].reverse().find((v) => String(v || '').trim());
    const awal = x.skor === null ? (x.label || 'kondisi sekarang') : fmt(x.skor, x.persen ? 0 : 2) + (x.persen ? '%' : '');
    return `Meningkatkan ${x.kode} ${x.nama} dari ${awal} menjadi ${t4 ? String(t4).trim() + (x.persen && !/%/.test(t4) ? '%' : '') : '…'} pada akhir ${akhirPeriode() || 'periode RKJM'}`;
  }).filter(Boolean);
  return [];
}
const tujuanDari = (k) => { const L = tujuanRkjm(), n = parseInt(k.rkjmNo, 10); return n >= 1 && n <= L.length ? `${n}. ${L[n - 1]}` : ''; };
function rekDari(k) { if (!S.data) return null; const L = k.sumber === '2.2' ? S.data.rek22 : k.sumber === '2.1' ? S.data.rek21 : null; return L ? L.find((r) => r.no === k.no) : null; }
/** Data lengkap untuk pasangan indikator–akar: utamakan baris sendiri, lengkapi dari 2.1 bila perlu. */
function rekLengkap(k) {
  const r = rekDari(k); if (r && r.inspirasi.length) return r;
  if (!S.data) return r;
  const kode = k.kodeA || k.kodeI;
  return S.data.rek21.find((x) => x.kodeI === k.kodeI && x.kodeA === k.kodeA) || S.data.rek21.find((x) => x.kodeA === kode) || r;
}
/* Usulan skor Bolo Nulis (keputusan pemilik 10 Des 2026): titik awal dari data Rapor, bukan keputusan.
   Kepala sekolah wajib memeriksa; selama k.usul === true kandidat belum boleh di-ACC. */
function usulanSkor(k) {
  const i = indDari(k.kodeI), kode = k.kodeI || '', akar = k.kodeA || kode, A = {};
  let d;
  if (/^A\./.test(kode)) { d = 4; A.d = 'indikator hasil belajar murid'; }
  else if (/^D\.(1|4)\b/.test(kode)) { d = 4; A.d = 'pembelajaran dan iklim kelas langsung dirasakan murid'; }
  else if (/^D\./.test(kode)) { d = 3; A.d = 'proses sekolah, berdampak tidak langsung pada murid'; }
  else { d = 2; A.d = 'sarana atau pengelolaan, dampaknya tidak langsung'; }
  let u = !i || !i.label ? 2 : i.label === 'Kurang' ? 4 : i.label === 'Sedang' ? 3 : 1;
  const au = [i && i.label ? 'label ' + i.label : 'label belum ada'];
  if (i && typeof i.ubah === 'number' && i.ubah < 0 && u < 4) { u++; au.push('turun dari tahun lalu'); }
  if (i && i.kab >= 4 && u < 4) { u++; au.push('peringkat kab/kota ' + (i.kab === 5 ? 'bawah' : 'menengah bawah')); }
  A.u = au.join(', ');
  let sd;
  if (/^E\./.test(akar)) { sd = 2; A.s = 'akar masalah menyangkut sarana atau anggaran'; }
  else { sd = 3; A.s = 'bisa dikerjakan guru dan kepala sekolah dengan biaya kecil (komunitas belajar, pelatihan, kebiasaan kelas)'; }
  const L = ((S.rkjm || {}).keadaan === 'baru' ? (S.rkjm.lulusan || []) : []).map((l) => l.kode);
  const v = L.includes(k.kodeI) || L.includes(k.kodeA) ? 4 : 3;
  A.v = v === 4 ? 'tercantum dalam tujuan RKJM sekolah' : 'umumnya sejalan; cocokkan dengan visi-misi sekolah';
  return { d, u, s: sd, v, alasan: A };
}
const terisiSemua = (k) => ['d', 'u', 's', 'v'].every((c) => k[c] >= 1 && k[c] <= 4);
function usulHtml(k) {
  const us = usulanSkor(k), sama = ['d', 'u', 's', 'v'].every((c) => k[c] === us[c]);
  const alasan = `<ul class="usul-alasan">${KRIT.map(([c, n]) => `<li><b>${n} ${us[c]}</b>: ${esc(us.alasan[c])}</li>`).join('')}</ul>`;
  if (k.usul) return `<div class="usul wajib"><p>⚠️ <b>Skor di atas adalah usulan Bolo Nulis, belum keputusan sekolah.</b> Kepala sekolah <b>wajib memeriksa</b> bersama tim: ubah angka yang kurang tepat, lalu klik tombol di bawah.</p>${alasan}<button type="button" class="btn kecil" data-cek-usul${nonaktifAcc()}>✓ Sudah diperiksa kepala sekolah</button></div>`;
  return `<details class="usul"><summary>💡 Usulan Bolo Nulis: Dampak ${us.d} · Urgensi ${us.u} · Sumber daya ${us.s} · Visi-misi ${us.v}${sama ? ' <span class="kecil">(sama dengan skor sekolah)</span>' : ''}</summary>${alasan}${sama ? '' : '<button type="button" class="btn ghost kecil" data-pakai-usul>Pakai usulan ini, lalu periksa</button>'}</details>`;
}
function pakaiUsul(k, semua) {
  const us = usulanSkor(k); let ubah = false;
  ['d', 'u', 's', 'v'].forEach((c) => { if (semua || !(k[c] >= 1 && k[c] <= 4)) { if (k[c] !== us[c]) ubah = true; k[c] = us[c]; } });
  if (ubah) { k.usul = true; k.acc = false; }
  return ubah;
}
function urutan() { const u = S.kandidat.map(total).filter((t) => t !== null).sort((a, b) => b - a); return (t) => (t === null ? '' : u.indexOf(t) + 1); }
function kartuKandidat(k, rk) {
  const i = indDari(k.kodeI), a = indDari(k.kodeA), t = total(k);
  return `<div class="kand ${k.pilih ? 'dipilih' : ''}" data-id="${k.id}">
    <div class="kand-kepala"><div><span class="sumber">${k.sumber === '2.2' ? 'Rekomendasi prioritas Rapor' : k.sumber === '2.1' ? 'Tambahan dari daftar Rapor' : 'Tambahan sekolah'}</span>
      <h4>${esc(k.kodeI)} ${esc(k.namaI)} ${lbl(i)} <span class="kecil">${i ? esc(skorTampil(i)) : ''}</span> ${snpTag(k.kodeI)}</h4>
      <p class="akar">Akar masalah: ${k.kodeA ? `<b>${esc(k.kodeA)}</b> ${esc(k.namaA)} ${lbl(a)} <span class="kecil">${a ? esc(skorTampil(a)) : ''}</span> ${snpTag(k.kodeA)}` : '<i>ditulis sendiri di langkah 4</i>'}</p></div>
      <div class="kand-total"><b>${t ?? '–'}</b><span>${rk(t) ? 'urutan #' + rk(t) : 'belum dinilai'}</span></div></div>
    <div class="skor-baris">${KRIT.map(([c, n, tanya]) => `<label title="${esc(tanya)}">${n}<select data-skor="${c}" aria-label="${n}: ${esc(tanya)}"><option value="">–</option>${[1, 2, 3, 4].map((v) => `<option value="${v}" ${k[c] === v ? 'selected' : ''}>${v}${v === 1 ? ' rendah' : v === 4 ? ' tinggi' : ''}</option>`).join('')}</select></label>`).join('')}
      <label class="pilih"><input type="checkbox" data-pilih ${k.pilih ? 'checked' : ''}> Jadikan prioritas</label>
      ${k.sumber === '2.2' ? '' : '<button type="button" class="btn ghost kecil" data-hapus>Hapus</button>'}</div>
    ${usulHtml(k)}
  </div>`;
}
function pilihRkjm(k) {
  const L = tujuanRkjm(), n = parseInt(k.rkjmNo, 10);
  if (!L.length) return `<p class="kecil rj-kait">Tujuan RKJM yang dijabarkan: belum ada. <a href="#" data-ke-rkjm>Isi bagian RKJM di langkah 2</a>.</p>`;
  return `<div class="rj-kait"><label for="rj-no-${k.id}">Prioritas ini menjabarkan tujuan RKJM:</label> <select id="rj-no-${k.id}" data-rkjm-no="${k.id}"><option value="">– pilih tujuan RKJM –</option>${L.map((t, i) => `<option value="${i + 1}" ${n === i + 1 ? 'selected' : ''}>${i + 1}. ${esc(t)}</option>`).join('')}</select></div>`;
}
function gambarPrioritas() {
  if (!S.data) return;
  const rk = urutan(), pil = terpilih();
  $('#prioritas').innerHTML = `
  ${lipat('<b>Arti skor 1–4</b> (pertanyaan pemantik Panduan PBD)', `<ul>${KRIT.map(([, n, t]) => `<li><b>${n}</b>: ${esc(t)}</li>`).join('')}</ul><p class="kecil">1 = rendah, 4 = tinggi. Beri skor bersama guru, tendik, dan komite. Jumlah tertinggi menjadi bahan pertimbangan, bukan keputusan otomatis.</p>`)}
  <div class="usul-atas"><p><b>💡 Belum tahu harus memberi skor berapa?</b> Bolo Nulis bisa mengisi <b>usulan skor</b> dari data Rapor (label, perubahan dari tahun lalu, peringkat, dan jenis indikator). Usulan hanya titik awal: <b>kepala sekolah wajib memeriksa setiap angka</b> bersama tim dan boleh mengubahnya. Masalah dengan skor usulan baru bisa di-ACC setelah ditandai <b>✓ Sudah diperiksa</b>.</p>
    <button type="button" class="btn ghost kecil" data-usul-semua${nonaktifAcc()}>💡 Isi skor yang masih kosong dengan usulan Bolo Nulis</button></div>
  ${S.data.rek22.length ? '' : '<div class="awas">Berkas ini tidak memuat rekomendasi prioritas (biasanya karena partisipasi AN/Survei Lingkungan Belajar belum memadai). Tambahkan indikator sendiri di bawah.</div>'}
  <div id="daftar-kandidat">${S.kandidat.map((k) => kartuKandidat(k, rk)).join('') || '<p>Belum ada masalah di daftar.</p>'}</div>
  ${lipat(`<b>Ingin menilai masalah lain?</b> Tambahkan calon prioritas dari daftar Rapor (${S.data.rek21.length} pasangan masalah dan penyebab) atau dari indikator lain`, `
    <p class="kecil">Daftar di atas baru memuat rekomendasi utama Rapor. Bila tim melihat masalah lain yang lebih penting bagi sekolah, tambahkan di sini agar ikut dinilai. <b>Pilihan pertama</b>: pasangan masalah dan penyebabnya dari lembar 2.1 Rapor, diurutkan dari skor terendah. <b>Pilihan kedua</b>: indikator mana saja; penyebabnya ditulis sendiri di langkah 4.</p>
    <div class="tambah-baris"><select id="tambah-21"><option value="">Pilih masalah dan penyebabnya dari daftar Rapor…</option>${S.data.rek21.map((r) => `<option value="${r.no}">${r.no}. ${esc(r.kodeI)} ${esc(r.namaI)} ← akar ${esc(r.kodeA)} ${esc(r.namaA)}${indDari(r.kodeA) && indDari(r.kodeA).label ? ' (' + indDari(r.kodeA).label + ')' : ''}</option>`).join('')}</select><button type="button" class="btn ghost" id="tambah-21-btn">+ Masukkan ke daftar</button></div>
    <div class="tambah-baris"><select id="tambah-indikator"><option value="">Atau pilih indikator lain…</option>${S.data.ind.filter((x) => !/\.skor$/.test(x.kode)).map((x) => `<option value="${esc(x.kode)}">${esc(x.kode)} ${esc(x.nama)}${x.label ? ' · ' + x.label : ''}</option>`).join('')}</select><button type="button" class="btn ghost" id="tambah-btn">+ Masukkan ke daftar</button></div>`)}
  <div id="acc-prioritas">${pil.length ? `<h3>Persetujuan kepala sekolah (${pil.length} dari maks. ${MAKS_PRIORITAS})</h3><p class="urut-ket">${urutManual() ? '✋ <b>Urutan diatur kepala sekolah.</b> ' : '📊 <b>Urutan mengikuti jumlah skor tertinggi.</b> '}Kepala sekolah boleh mengubahnya: tekan <b>↑</b> untuk menaikkan atau <b>↓</b> untuk menurunkan prioritas. Nomor 1 dikerjakan lebih dulu, dan urutan ini dipakai di semua dokumen.${urutManual() ? ' <button type="button" class="btn ghost kecil" id="urut-skor"${nonaktifAcc()}>Kembalikan urutan menurut skor</button>' : ''}</p>${pil.map((k, i) => `<div class="acc-baris"><div class="urut-tombol"><b>${i + 1}</b><button type="button" class="btn ghost kecil" data-naik="${k.id}" ${i === 0 || !bolehAcc() ? 'disabled' : ''}${bolehAcc() ? '' : ' title="' + TIPE_ACC + '"'} aria-label="Naikkan urutan prioritas ${esc(k.kodeI)}">↑</button><button type="button" class="btn ghost kecil" data-turun="${k.id}" ${i === pil.length - 1 || !bolehAcc() ? 'disabled' : ''}${bolehAcc() ? '' : ' title="' + TIPE_ACC + '"'} aria-label="Turunkan urutan prioritas ${esc(k.kodeI)}">↓</button></div><label class="acc ${k.acc ? 'sudah' : ''}"><input type="checkbox" data-acc="${k.id}" ${k.acc ? 'checked' : ''}${nonaktifAcc()}> <span>ACC kepala sekolah: prioritas ${i + 1} <b>${esc(k.kodeI)} ${esc(k.namaI)}</b>${k.kodeA ? ' dengan akar ' + esc(k.kodeA) + ' ' + esc(k.namaA) : ''}</span></label></div>${pilihRkjm(k)}`).join('')}
    <p class="kecil">Centang setelah disepakati bersama guru, tendik, dan komite. Hanya prioritas yang di-ACC yang masuk dokumen.</p>` : '<div class="catat">Beri skor, lalu centang <b>Jadikan prioritas</b> pada paling banyak 3 masalah. Sedikit prioritas yang dikerjakan sungguh-sungguh lebih berdampak.</div>'}</div>`;
}
$('#prioritas').addEventListener('change', (e) => {
  const kartu = e.target.closest('.kand');
  if (e.target.dataset.skor && kartu) {
    const k = S.kandidat.find((x) => x.id === kartu.dataset.id); const v = parseInt(e.target.value, 10);
    k[e.target.dataset.skor] = v >= 1 && v <= 4 ? v : ''; simpan();
    const rk = urutan(); $$('#daftar-kandidat .kand').forEach((el) => { const kk = S.kandidat.find((x) => x.id === el.dataset.id); const t = total(kk); el.querySelector('.kand-total').innerHTML = `<b>${t ?? '–'}</b><span>${rk(t) ? 'urutan #' + rk(t) : 'belum dinilai'}</span>`; });
    return;
  }
  if (e.target.matches('[data-pilih]') && kartu) {
    const k = S.kandidat.find((x) => x.id === kartu.dataset.id);
    if (e.target.checked && terpilih().length >= MAKS_PRIORITAS) { e.target.checked = false; alert('Paling banyak ' + MAKS_PRIORITAS + ' prioritas. Hapus centang salah satu dulu.'); return; }
    k.pilih = e.target.checked; if (!k.pilih) { k.acc = false; if (Array.isArray(S.urutPrioritas)) S.urutPrioritas = S.urutPrioritas.filter((x) => x !== k.id); }
  }
  if (e.target.matches('[data-acc]')) { const k = S.kandidat.find((x) => x.id === e.target.dataset.acc); if (!bolehAcc()) { e.target.checked = !!k.acc; return; }
    if (e.target.checked && k.usul) { e.target.checked = false; alert('Skor masalah ini masih usulan Bolo Nulis. Periksa skornya bersama tim, lalu klik "✓ Sudah diperiksa kepala sekolah" pada kartunya sebelum ACC.'); return; }
    k.acc = e.target.checked; }
  if (e.target.matches('[data-rkjm-no]')) { const k = S.kandidat.find((x) => x.id === e.target.dataset.rkjmNo); k.rkjmNo = e.target.value; simpan(); gambarUnduh(); return; }
  simpan(); const y = window.scrollY; gambarPrioritas(); gambarRencana(); gambarRambu(); gambarUnduh(); navigasi(); window.scrollTo(0, y);
});
$('#prioritas').addEventListener('click', (e) => {
  if (e.target.matches('[data-ke-rkjm]')) { e.preventDefault(); ke('p2'); setTimeout(() => { const r = $('#rkjm'); if (r) r.scrollIntoView(); }, 80); return; }
  const naik = e.target.closest('[data-naik],[data-turun]');
  if (naik || e.target.id === 'urut-skor') {
    if (!bolehAcc()) return;
    if (naik) {
      const ids = terpilih().map((k) => k.id), id = naik.dataset.naik || naik.dataset.turun, i = ids.indexOf(id), j = naik.dataset.naik ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]]; S.urutPrioritas = ids;
    } else S.urutPrioritas = [];
    simpan(); const y = window.scrollY; gambarPrioritas(); gambarRencana(); gambarRambu(); gambarUnduh(); navigasi(); window.scrollTo(0, y);
    return;
  }
  const kartuU = e.target.closest('.kand'), kU = kartuU && S.kandidat.find((x) => x.id === kartuU.dataset.id);
  if (e.target.closest('[data-usul-semua]') || (kU && (e.target.closest('[data-pakai-usul]') || e.target.closest('[data-cek-usul]')))) {
    if (!bolehAcc()) return;
    if (e.target.closest('[data-usul-semua]')) { let n = 0; S.kandidat.forEach((k) => { if (pakaiUsul(k, false)) n++; }); if (!n) alert('Semua skor sudah terisi. Usulan untuk tiap masalah bisa dilihat di "💡 Usulan Bolo Nulis" pada setiap kartu.'); }
    else if (e.target.closest('[data-pakai-usul]')) pakaiUsul(kU, true);
    else kU.usul = false;
    simpan(); const y = window.scrollY; gambarPrioritas(); gambarRencana(); gambarRambu(); gambarUnduh(); navigasi(); window.scrollTo(0, y);
    return;
  }
  if (e.target.matches('[data-hapus]')) { const id = e.target.closest('.kand').dataset.id; S.kandidat = S.kandidat.filter((x) => x.id !== id); delete S.rencana[id]; if (Array.isArray(S.urutPrioritas)) S.urutPrioritas = S.urutPrioritas.filter((x) => x !== id); simpan(); gambarPrioritas(); navigasi(); }
  if (e.target.id === 'tambah-21-btn') {
    const no = +$('#tambah-21').value; if (!no) return; const r = S.data.rek21.find((x) => x.no === no);
    if (S.kandidat.some((k) => k.kodeI === r.kodeI && k.kodeA === r.kodeA)) { alert('Masalah ini sudah ada di daftar.'); return; }
    S.kandidat.push(kandidatDari(r, '2.1')); simpan(); gambarPrioritas();
  }
  if (e.target.id === 'tambah-btn') {
    const kode = $('#tambah-indikator').value; if (!kode) return; const x = indDari(kode);
    S.kandidat.push({ id: 'u' + Date.now(), sumber: 'manual', no: 0, kodeI: x.kode, namaI: x.nama, kodeA: '', namaA: '', d: '', u: '', s: '', v: '', pilih: false, acc: false }); simpan(); gambarPrioritas();
  }
});

/* ---------------- 4. benahi: rencana ---------------- */
const ASPEK = C.ASPEK;
function areaK(k) { return C.area(k.kodeA || k.kodeI); }
function rencanaDari(k) {
  if (!S.rencana[k.id]) {
    const i = indDari(k.kodeI), a = indDari(k.kodeA);
    const kondisi = (x) => `${x.label ? 'label ' + x.label + ', ' : ''}skor ${skorTampil(x)}${x.kab ? ', peringkat kab/kota ' + NAMA_TINGKAT[x.kab] : ''}${x.nas ? ', nasional ' + NAMA_TINGKAT[x.nas] : ''}`;
    S.rencana[k.id] = {
      akar: k.kodeA ? `${k.kodeA} ${k.namaA}${a && a.label ? ' (label ' + a.label + ', skor ' + skorTampil(a) + ')' : ''}. ` : '', bukti: '', kegiatan: '',
      impl: [], baseline: [i ? `${k.kodeI}: ${kondisi(i)}` : '', a ? `akar ${k.kodeA}: ${kondisi(a)}` : ''].filter(Boolean).join('; ') + (i || a ? ` (Rapor ${S.data.tahun}).` : ''),
      hasil: '', proses: '', targetAngka: '', risiko: '', arkas: [], acc: false, ai: {},
    };
  }
  const R = S.rencana[k.id]; R.impl = R.impl || []; R.arkas = R.arkas || []; R.ai = R.ai || {}; if (R.targetAngka === undefined) R.targetAngka = ''; if (R.risiko === undefined) R.risiko = '';
  return R;
}
const BIDANG = [
  ['akar', 'Akar masalah', 'Sebab yang bisa diubah sekolah. Tanyakan "mengapa?" sampai 3 kali.'],
  ['bukti', 'Bukti yang akan diperiksa', 'Data sekolah untuk memastikan akar masalah benar (observasi, wawancara, dokumen).'],
];
const TARGET = [
  ['baseline', 'Kondisi awal (dari Rapor)', 'Terisi otomatis dari Rapor. Boleh ditambah data sekolah.'],
  ['hasil', 'Target hasil (Rapor berikutnya)', 'Rumuskan naik label/peringkat; hindari angka karangan.'],
  ['proses', 'Target proses (dicek setiap bulan)', 'Hal yang bisa dicek kepala sekolah tiap bulan.'],
];
const contohList = (f, area) => (f === 'risiko' ? M.CONTOH_RISIKO : (C.AREA[area] || {})[f] || []);
const pesertaAN = () => (S.data ? perkiraanPeserta(S.data.proporsi['A.1']) || perkiraanPeserta(S.data.proporsi['A.2']) : null);
function cekTargetHtml(k, R) {
  const c = M.cekTarget(indDari(k.kodeI), R.targetAngka, pesertaAN()); if (!c) return '';
  return `<p class="cek-t ${c.tingkat}">${c.tingkat === 'ok' ? '✓' : c.tingkat === 'tinggi' ? '⚠️' : '!'} ${esc(c.pesan)}</p>`;
}
function targetAngkaHtml(k, R) {
  const i = indDari(k.kodeI), sr = i ? M.saranTarget(i.kode, i.skor) : null;
  return `<div class="bidang"><label for="${k.id}-targetAngka">Target angka ${esc(k.kodeI)} pada Rapor berikutnya (opsional)</label>
    <small class="pandu-cara"><b>Cara mengisi:</b> tulis satu angka. ${sr ? `Skor sekarang ${esc(skorTampil(i))} (skala 0–${sr.skala}). Saran: <b>${fmt(sr.bawah)}–${fmt(sr.atas)}</b>, yaitu naik ${fmt(sr.naikMin)}–${fmt(sr.naikMaks)} poin. Angka ini menantang tetapi masih bisa dicapai dalam setahun.` : 'Rapor belum memuat skor indikator ini. Pakai target proses sebagai pegangan.'}</small>
    <input type="text" inputmode="decimal" id="${k.id}-targetAngka" data-f="targetAngka" value="${esc(R.targetAngka)}" placeholder="${sr ? 'mis. ' + fmt(sr.bawah + (sr.atas - sr.bawah) / 2, 1) : ''}">
    <div data-cek-target>${cekTargetHtml(k, R)}</div></div>`;
}
function contohChip(f, area) { return contohIsi(contohList(f, area).map((t, j) => ({ teks: t, attr: `data-contoh="${f}" data-j="${j}"` }))); }
const temuanSurvei = (k) => (window.RKT_SURVEI ? RKT_SURVEI.temuan([k.kodeI, k.kodeA]) : []);
function bidangHtml(k, R, f, t, h, area) { return `<div class="bidang"><label for="${k.id}-${f}">${t}${R.ai[f] ? '<span class="draf-ai">draf AI, tinjau</span>' : ''}</label>${caraIsi(esc(h))}<textarea id="${k.id}-${f}" data-f="${f}">${esc(R[f])}</textarea>${f === 'bukti' && temuanSurvei(k).length ? `<button type="button" class="btn ghost kecil" data-pakai-survei>📣 Pakai temuan survei (${temuanSurvei(k).length})</button>` : ''}${contohChip(f, area)}</div>`; }
function implHtml(R) {
  if (!R.impl.length) return '<p class="kecil">Belum ada rincian. Pakai contoh di bawah atau klik "+ Tambah rincian".</p>';
  return R.impl.map((m, j) => `<div class="impl" data-m="${j}"><div class="impl-no">${j + 1}</div><div class="impl-isi">
    <textarea data-m-f="uraian" placeholder="Rincian kegiatan: apa yang dilakukan, oleh siapa, seberapa sering.">${esc(m.uraian)}</textarea>
    <div class="impl-meta"><label>Aspek<select data-m-f="aspek">${ASPEK.map((a) => `<option ${m.aspek === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
      <label>Waktu<input type="text" data-m-f="waktu" value="${esc(m.waktu)}" placeholder="mis. Juli–Mei"></label>
      <label>Penanggung jawab<input type="text" data-m-f="pj" value="${esc(m.pj)}" placeholder="mis. Guru kelas"></label>
      <label>Butuh biaya?<select data-m-f="biaya"><option ${m.biaya !== 'Ya' ? 'selected' : ''}>Tidak</option><option ${m.biaya === 'Ya' ? 'selected' : ''}>Ya</option></select></label>
      <button type="button" class="btn ghost kecil" data-hapus-m="${j}" aria-label="Hapus rincian ${j + 1}">Hapus</button></div></div></div>`).join('');
}
function arkasHtml(k, R, pad) {
  const ya = R.impl.map((m, j) => [m, j]).filter(([m]) => m.biaya === 'Ya');
  if (!ya.length) return '<p class="kecil">Tidak ada rincian yang butuh biaya. Anggaran tidak diperlukan untuk prioritas ini.</p>';
  const tot = R.arkas.reduce((s, a) => s + num(a.jumlah) * num(a.harga), 0);
  return `${caraIsi('satu baris untuk satu barang/jasa. Klik kolom <b>Kegiatan ARKAS</b> lalu pilih padanan resmi dari daftar; tulis uraian barang, bulan, jumlah, satuan, dan harga. Kotak harga berwarna = harga contoh; ganti sesuai Standar Satuan Harga (SSH) kabupaten/kota.')}
  <datalist id="pad-${k.id}">${pad.map((p) => `<option value="${esc(p)}">`).join('')}</datalist>
  <div class="gulir"><table class="arkas"><tr><th>Untuk rincian</th><th>Kegiatan ARKAS (padanan)</th><th>Uraian barang/jasa</th><th>Bulan</th><th>Jumlah</th><th>Satuan</th><th>Harga satuan (Rp)</th><th>Total</th><th></th></tr>
  ${R.arkas.map((a, j) => `<tr data-j="${j}"><td><select data-a="impl">${ya.map(([m, mj]) => `<option value="${mj}" ${+a.impl === mj ? 'selected' : ''}>${mj + 1}. ${esc(m.uraian.slice(0, 40))}…</option>`).join('')}</select></td>
    <td><input type="text" list="pad-${k.id}" data-a="padanan" value="${esc(a.padanan)}" placeholder="klik untuk memilih"><small class="kode-arkas" data-kode-arkas>${kodeArkasHtml(a.padanan)}</small></td><td><input type="text" data-a="uraian" value="${esc(a.uraian)}">${rekeningHtml(a)}</td>
    <td><select data-a="bulan">${BULAN.map((b) => `<option ${a.bulan === b ? 'selected' : ''}>${b}</option>`).join('')}</select></td>
    <td><input type="number" min="0" data-a="jumlah" value="${esc(a.jumlah)}">${a.rumus ? `<small>${esc(a.rumus)}</small>` : ''}</td><td><input type="text" data-a="satuan" value="${esc(a.satuan)}"></td>
    <td><input ${ANGKA_RP} data-a="harga" value="${esc(a.harga)}" class="angka-rp ${a.contoh ? 'harga-contoh' : ''}" placeholder="mis. 25000" title="${PETUNJUK_RP}">${a.contoh ? '<small class="tanda-contoh">harga contoh</small>' : ''}</td>
    <td class="rp">${rp(num(a.jumlah) * num(a.harga))}</td><td><button type="button" class="btn ghost kecil" data-hapus-a="${j}" aria-label="Hapus baris">×</button></td></tr>`).join('')}
  <tr class="jumlah"><td colspan="7">Jumlah anggaran prioritas ini</td><td class="rp">${rp(tot)}</td><td></td></tr></table></div>
  <button type="button" class="btn ghost kecil" data-tambah-a>+ Baris anggaran</button>
  <p class="kecil">Kolom "Kegiatan ARKAS": klik lalu pilih dari daftar padanan resmi (lembar rekomendasi Rapor). Kode kegiatan ditulis otomatis menurut referensi ARKAS BOS Reguler 2026 bila namanya cocok. Di bawah uraian ada <b>kode rekening belanja</b>: disarankan otomatis dari uraian (mis. konsumsi, honor narasumber, penggandaan); bila kosong atau kurang tepat, bendahara memilih sendiri dari daftar. Tetap cocokkan di aplikasi ARKAS. Kotak harga berwarna = harga contoh; ganti sesuai Standar Satuan Harga (SSH) kabupaten/kota.</p>`;
}
function isiSemuaHtml(ks) {
  const ai = window.KunciAI && KunciAI.ada();
  return `<div class="usul-atas" id="isi-semua"><p><b>⚡ Isian langkah ini banyak?</b> Bolo Nulis bisa mengisi semua kartu prioritas sekaligus: akar masalah, kegiatan benahi, rincian kegiatan dengan anggaran contoh, target, dan risiko. ${ai ? 'Kalimatnya disusun <b>AI Gemini dari data Rapor sekolah ini</b> (tanpa nama sekolah).' : 'Kunci AI belum dipasang, jadi isian diambil dari <b>contoh</b>. Pasang kunci AI (tombol 🔑) agar isian disusun dari data Rapor sekolah ini.'} Hanya kotak yang masih <b>kosong</b> yang diisi; tulisan sekolah tidak ditimpa.</p>
    <p>Hasilnya <b>usulan Bolo Nulis, bukan keputusan sekolah</b>. Kepala sekolah <b>wajib memeriksa semua isian</b>; ACC baru bisa diberikan setelah kartu ditandai <b>✓ Sudah diperiksa</b>.</p>
    <button type="button" class="btn" data-isi-semua>⚡ Isi semua dengan usulan Bolo Nulis (${ks.length} prioritas)</button></div>`;
}
function gambarRencana() {
  const ks = terpilihAcc(), wadah = $('#isi-semua-wadah'); if (wadah) wadah.innerHTML = ks.length ? isiSemuaHtml(ks) : ''; if (!ks.length) { $('#rencana').innerHTML = ''; return; }
  $('#rencana').innerHTML = ks.map((k, n) => {
    const R = rencanaDari(k), r = rekLengkap(k), area = areaK(k), A = C.AREA[area];
    const pad = r ? r.padanan : [];
    const tautanGTK = r ? r.tautan : [];
    const implContoh = [...(A.impl || []), ...C.UMUM];
    return `<details class="rencana-kartu" data-id="${k.id}" ${!R.acc ? 'open' : ''}>
      <summary><span class="judul-r">Prioritas ${n + 1}: ${esc(k.kodeI)} ${esc(k.namaI)}</span> ${R.acc ? '<span class="label Baik">sudah ACC</span>' : '<span class="label Sedang">belum ACC</span>'}</summary>
      <div class="r-isi">
      ${R.usul ? `<div class="usul wajib"><p><b>⚠️ Isian kartu ini adalah usulan Bolo Nulis${R.usulAI ? ' (disusun AI Gemini dari data Rapor sekolah)' : ' (dari contoh)'}, belum keputusan sekolah.</b> Kepala sekolah <b>wajib memeriksa semua isian</b> bersama tim: ganti bagian bertanda [..], sesuaikan kegiatan, waktu, dan penanggung jawab dengan kondisi sekolah, dan minta bendahara mengganti harga contoh sesuai SSH. Setelah itu klik tombol di bawah.</p>
        <button type="button" class="btn kecil" data-rcek>✓ Sudah diperiksa kepala sekolah</button></div>` : ''}
      ${r && r.penting ? `<div class="catat"><b>Mengapa akar ini penting (Rapor):</b> ${esc(r.penting)}</div>` : ''}
      <p class="kecil">Kaitan mutu: indikator ${snpTag(k.kodeI) || '–'}${k.kodeA ? ` · akar masalah ${snpTag(k.kodeA)}` : ''}. Kegiatan benahi diarahkan ke standar tempat akar masalah berada.</p>
      <h4>a. Akar masalah dan bukti</h4>
      ${bidangHtml(k, R, 'akar', BIDANG[0][1], BIDANG[0][2], area)}
      ${lipat('<b>Lengkapi (tidak wajib)</b>: bukti yang akan diperiksa', bidangHtml(k, R, 'bukti', BIDANG[1][1], BIDANG[1][2], area), !!String(R.bukti || '').trim() || temuanSurvei(k).length > 0)}
      <h4>b. Kegiatan benahi</h4>
      ${r && r.inspirasi.length ? lipat(`<b>Pilihan kegiatan benahi dari Rapor</b> (${r.inspirasi.length} inspirasi resmi)`, r.inspirasi.map((x, j) => `<div class="pilihan"><p><b>Pilihan ${j + 1}.</b> ${esc(x.isi)}</p>${x.standar ? `<p class="kecil">${esc(x.standar)}</p>` : ''}<button type="button" class="btn ghost kecil" data-pakai-insp="${j}">Pakai pilihan ${j + 1} sebagai kegiatan benahi</button></div>`).join(''), !R.kegiatan) : ''}
      <div class="bidang"><label for="${k.id}-kegiatan">Kegiatan benahi (satu kalimat)${R.ai.kegiatan ? '<span class="draf-ai">draf AI, tinjau</span>' : ''}</label>${caraIsi('satu kalimat kegiatan utama untuk menyelesaikan akar masalah. Paling mudah: buka <b>Pilihan kegiatan benahi dari Rapor</b> di atas, klik "Pakai pilihan …", lalu ringkas sesuai sekolah.')}<textarea id="${k.id}-kegiatan" data-f="kegiatan">${esc(R.kegiatan)}</textarea></div>
      <h4>c. Rincian implementasi</h4>
      <p class="kecil">Satu kegiatan benahi boleh punya beberapa rincian. Usahakan ada ketiga aspek: <b>pembelajaran</b>, <b>pengembangan kompetensi PTK</b>, dan <b>sumber daya</b>. Tidak semua rincian butuh biaya.</p>
      ${caraIsi('tiap rincian: tulis <b>apa yang dilakukan, oleh siapa, dan seberapa sering</b>. Isi Waktu dengan bulan (mis. Juli–Mei), Penanggung jawab dengan jabatan (bukan nama orang), lalu pilih apakah butuh biaya. Contoh siap pakai ada di kotak <b>Contoh rincian</b> di bawah.')}
      <div class="impl-daftar">${implHtml(R)}</div>
      <button type="button" class="btn ghost kecil" data-tambah-m>+ Tambah rincian</button>
      ${lipat(`<b>Contoh rincian</b> (${esc(A.nama)} dan umum): klik untuk menambahkan, lalu ubah`, implContoh.map((m, j) => `<div class="pilihan"><p>${esc(m.uraian)}</p><p class="kecil">Aspek: ${esc(m.aspek)} · Waktu: ${esc(m.waktu)} · PJ: ${esc(m.pj)} · Biaya: <b>${m.biaya}</b>${m.anggaran ? ' · contoh anggaran: ' + m.anggaran.map((g) => esc(g.uraian)).join(', ') : ''}</p><button type="button" class="btn ghost kecil" data-pakai-impl="${j}">+ Tambahkan contoh ini</button></div>`).join(''), !R.impl.length)}
      ${lipat('<b>Belajar di Ruang GTK</b>: materi untuk guru sesuai prioritas ini', `${tautanGTK.length ? `<p>Tautan resmi dari Rapor (kolom "Tautan Referensi Benahi") untuk akar <b>${esc(r.kodeA)} ${esc(r.namaA)}</b>:</p><ul>${tautanGTK.map((u) => `<li>${tautan(u)}</li>`).join('')}</ul>` : '<p>Rapor tidak mencantumkan tautan khusus untuk pasangan ini.</p>'}
        <p>Semua topik pelatihan mandiri: ${tautan('https://guru.kemendikdasmen.go.id/pelatihan-mandiri/topik', 'Ruang GTK · Pelatihan Mandiri')}</p>
        <p class="kecil">Ruang GTK menggantikan Platform Merdeka Mengajar. Aplikasi ini hanya memberi tautan; kemajuan belajar guru dilihat di akun Ruang GTK masing-masing. Pelatihan yang dituntaskan guru juga menjadi sumber indikator C.3 Pengalaman Pelatihan PTK.</p>
        <button type="button" class="btn ghost kecil" data-pakai-gtk>+ Jadikan rincian implementasi (belajar mandiri di Ruang GTK)</button>`)}
      <h4>d. Target (sasaran) dan risiko</h4>
      ${TARGET.map(([f, t, h]) => bidangHtml(k, R, f, t, h, area)).join('')}
      ${lipat('<b>Lengkapi (tidak wajib)</b>: target angka pada Rapor berikutnya', targetAngkaHtml(k, R), !!String(R.targetAngka || '').trim())}
      ${bidangHtml(k, R, 'risiko', 'Risiko dan antisipasinya (tindakan preventif)', 'Hal yang bisa menggagalkan rencana, dan cara mencegahnya sejak awal.', area)}
      <h4>e. Anggaran (Lembar ARKAS)</h4>
      <div class="arkas-wadah">${arkasHtml(k, R, pad)}</div>
      <div class="ai-kotak"><p><b>✨ Bantuan AI Gemini</b>: tulis dulu poin-poin singkat dengan kata-kata sendiri (boleh juga memakai contoh), lalu klik tombol di bawah. AI melengkapi yang masih kosong dan mengembangkan yang sudah ditulis menjadi kalimat yang jelas dan mudah dipahami guru dan komite. Maksud dan angka dari sekolah tetap dipertahankan. Hasilnya ditandai <span class="draf-ai">draf AI, tinjau</span>; baca lagi dan sesuaikan.</p>
      <p><button type="button" class="btn kecil" data-ai="${k.id}">✨ Kembangkan isian dengan AI</button>${R.cadanganAI ? ` <button type="button" class="btn ghost kecil" data-ai-batal="${k.id}">↩ Kembalikan isian sebelum AI</button>` : ''}</p>
      <p class="kecil">${window.KunciAI && KunciAI.ada() ? 'Yang dikirim: kode dan nilai indikator, profil singkat (jumlah murid, rombel, guru), dan isian prioritas ini; tanpa nama sekolah. Jangan menulis nama orang di isian.' : 'Opsional. Pasang kunci AI (tombol 🔑 di atas) bila ingin dibantu AI.'}</p></div>
      <label class="acc ${R.acc ? 'sudah' : ''}"><input type="checkbox" data-racc ${R.acc ? 'checked' : ''}${nonaktifAcc()}> ACC kepala sekolah: rencana prioritas ini sudah ditinjau dan disetujui</label>
      </div></details>`;
  }).join('');
}
function kartuR(e) { const c = e.target.closest('.rencana-kartu'); return c ? { id: c.dataset.id, R: S.rencana[c.dataset.id], c, k: S.kandidat.find((x) => x.id === c.dataset.id) } : null; }
function batalAcc(x) { if (x.R.acc) { x.R.acc = false; const l = x.c.querySelector('.acc'); l.classList.remove('sudah'); l.querySelector('input').checked = false; const s = x.c.querySelector('summary .label'); if (s) { s.className = 'label Sedang'; s.textContent = 'belum ACC'; } navigasi(); } }
function gambarUlangKartu(x, fokusSel) {
  const terbuka = {}; $$('#rencana details').forEach((d, i) => { terbuka[i] = d.open; });
  const y = window.scrollY; gambarRencana(); $$('#rencana details').forEach((d, i) => { if (terbuka[i] !== undefined) d.open = terbuka[i]; });
  gambarRambu(); navigasi(); gambarUnduh(); window.scrollTo(0, y);
  if (fokusSel) { const el = $(`.rencana-kartu[data-id="${x.id}"] ${fokusSel}`); if (el) el.focus(); }
}
$('#rencana').addEventListener('input', (e) => {
  const x = kartuR(e); if (!x) return;
  const f = e.target.dataset.f, mf = e.target.dataset.mF, a = e.target.dataset.a;
  if (f) { x.R[f] = e.target.value; if (x.R.ai[f]) delete x.R.ai[f]; if (f === 'targetAngka') { const c = x.c.querySelector('[data-cek-target]'); if (c) c.innerHTML = cekTargetHtml(x.k, x.R); } }
  if (mf && e.target.tagName !== 'SELECT') { const j = +e.target.closest('.impl').dataset.m; x.R.impl[j][mf] = e.target.value; }
  if (a && e.target.tagName !== 'SELECT') {
    const tr = e.target.closest('tr'), j = +tr.dataset.j, A = x.R.arkas[j]; A[a] = e.target.value;
    if (a === 'harga') { A.contoh = false; e.target.classList.remove('harga-contoh'); const t = tr.querySelector('.tanda-contoh'); if (t) t.remove(); }
    if (a === 'padanan') { const s = tr.querySelector('[data-kode-arkas]'); if (s) s.innerHTML = kodeArkasHtml(A.padanan); }
    if (a === 'uraian') { const s = tr.querySelector('.rek-pilih'); if (s) s.outerHTML = rekeningHtml(A); }
    if (a === 'jumlah') { A.rumus = ''; const s = e.target.parentElement.querySelector('small'); if (s) s.remove(); }
    tr.querySelector('td.rp').textContent = rp(num(A.jumlah) * num(A.harga));
    const tj = x.c.querySelector('tr.jumlah td.rp'); if (tj) tj.textContent = rp(x.R.arkas.reduce((s, b) => s + num(b.jumlah) * num(b.harga), 0));
  }
  batalAcc(x); simpan(); perbaruiRambuHasil();
});
$('#rencana').addEventListener('change', (e) => {
  const x = kartuR(e); if (!x) return;
  const mf = e.target.dataset.mF, a = e.target.dataset.a;
  if (mf && e.target.tagName === 'SELECT') {
    const j = +e.target.closest('.impl').dataset.m; x.R.impl[j][mf] = e.target.value; batalAcc(x);
    if (mf === 'biaya') { if (e.target.value === 'Ya' && !x.R.arkas.some((b) => +b.impl === j)) x.R.arkas.push(barisArkas(j)); if (e.target.value === 'Tidak') x.R.arkas = x.R.arkas.filter((b) => +b.impl !== j); simpan(); gambarUlangKartu(x); return; }
    simpan(); perbaruiRambuHasil(); return;
  }
  if (a && e.target.tagName === 'SELECT') { x.R.arkas[+e.target.closest('tr').dataset.j][a] = a === 'impl' ? +e.target.value : e.target.value; batalAcc(x); simpan(); return; }
  if (e.target.matches('[data-racc]')) {
    if (!bolehAcc()) { e.target.checked = !!x.R.acc; return; }
    if (e.target.checked && x.R.usul) { e.target.checked = false; alert('Isian prioritas ini masih usulan Bolo Nulis. Periksa semua isian bersama tim, lalu klik "✓ Sudah diperiksa kepala sekolah" di bagian atas kartu sebelum ACC.'); return; }
    if (e.target.checked) {
      const kurang = [];
      if (!String(x.R.kegiatan).trim()) kurang.push('Kegiatan benahi');
      if (!x.R.impl.some((m) => String(m.uraian).trim())) kurang.push('minimal 1 Rincian implementasi');
      if (!String(x.R.hasil).trim()) kurang.push('Target hasil');
      if (kurang.length) { e.target.checked = false; alert('Sebelum ACC, lengkapi dulu: ' + kurang.join(', ') + '.'); return; }
    }
    x.R.acc = e.target.checked; simpan(); gambarUlangKartu(x);
  }
});
const barisArkas = (impl) => ({ impl, padanan: '', uraian: '', rekening: '', bulan: 'Juli', jumlah: '', satuan: '', harga: '', contoh: false, rumus: '' });
const rekening = (a) => a.rekening || (window.KODE_REKENING ? KODE_REKENING.tebak(a.uraian) : '');
const namaRek = (kode) => (window.KODE_REKENING ? KODE_REKENING.nama(kode) : '').replace(/^Belanja /, '');
function rekeningHtml(a) {
  const K = window.KODE_REKENING; if (!K) return '';
  const t = K.tebak(a.uraian), pilih = a.rekening || '';
  const oto = t ? `Otomatis: ${t} ${namaRek(t)}` : 'Kode rekening: pilih…';
  const grup = K.KELOMPOK.map(([p, n]) => `<optgroup label="${esc(n)}">${K.DAFTAR.filter(([k]) => K.kelompok(k) === n).map(([k, u]) => `<option value="${k}" ${pilih === k ? 'selected' : ''}>${k} ${esc(u.replace(/^Belanja /, ''))}</option>`).join('')}</optgroup>`).join('');
  return `<select data-a="rekening" class="rek-pilih" aria-label="Kode rekening belanja"><option value="" ${pilih ? '' : 'selected'}>${esc(oto)}</option>${grup}</select>`;
}
const kodeArkas = (nama) => { const r = window.KODE_ARKAS && window.KODE_ARKAS.cari(nama); return r ? r.kode : ''; };
const kodeArkasHtml = (nama) => { if (!String(nama || '').trim()) return ''; const k = kodeArkas(nama); return k ? `Kode ARKAS: <b>${esc(k)}</b>` : 'Kode: cari di aplikasi ARKAS'; };
function cocokPadanan(pad, kunci) { if (!pad.length) return ''; const re = new RegExp(kunci || '.', 'i'); return pad.find((p) => re.test(p)) || pad[0]; }
function bulanDari(waktu) { const b = BULAN.find((x) => new RegExp(x, 'i').test(waktu || '')); return b || 'Juli'; }
function tambahImpl(x, m) {
  const j = x.R.impl.push({ uraian: m.uraian, aspek: m.aspek, waktu: m.waktu, pj: m.pj, biaya: m.biaya }) - 1;
  if (m.biaya === 'Ya') {
    const r = rekLengkap(x.k), pad = r ? r.padanan : [];
    const NAMA_B = { guru: 'guru', ptk: 'PTK', murid: 'murid', rombel: 'rombel', paket: '' };
    (m.anggaran || [{ uraian: '', basis: 'paket', kali: 1, satuan: '', harga: '' }]).forEach((g) => {
      const b = basisNilai(g.basis), jml = b * (g.kali || 1);
      x.R.arkas.push({ impl: j, padanan: cocokPadanan(pad, g.kunci), uraian: g.uraian, bulan: bulanDari(m.waktu), jumlah: jml || '', satuan: g.satuan, harga: g.harga, contoh: !!g.harga,
        rumus: g.basis === 'paket' ? '' : `${b} ${NAMA_B[g.basis]}${g.kali > 1 ? ' × ' + g.kali : ''}${b ? '' : ' (isi profil di langkah 1)'}` });
    });
  }
}
$('#rencana').addEventListener('click', async (e) => {
  const x = kartuR(e); if (!x) return; const t = e.target;
  if (t.matches('[data-contoh]')) { const f = t.dataset.contoh, L = contohList(f, areaK(x.k)); const ta = x.c.querySelector(`textarea[data-f="${f}"]`); const lama = String(x.R[f] || '').trim(); x.R[f] = (f === 'akar' || f === 'baseline' || f === 'risiko') && lama && !lama.includes(L[+t.dataset.j]) ? lama + ' ' + L[+t.dataset.j] : L[+t.dataset.j]; ta.value = x.R[f]; batalAcc(x); simpan(); ta.focus(); return; }
  if (t.matches('[data-pakai-insp]')) { const r = rekLengkap(x.k), ins = r.inspirasi[+t.dataset.pakaiInsp]; x.R.kegiatan = ins.pendek; batalAcc(x); simpan(); gambarUlangKartu(x, 'textarea[data-f="kegiatan"]'); return; }
  if (t.matches('[data-pakai-impl]')) { const A = C.AREA[areaK(x.k)]; tambahImpl(x, [...(A.impl || []), ...C.UMUM][+t.dataset.pakaiImpl]); batalAcc(x); simpan(); gambarUlangKartu(x); return; }
  if (t.matches('[data-pakai-survei]')) { const L = temuanSurvei(x.k).filter((z) => !(x.R.bukti || '').includes(z)); if (L.length) { const awal = (x.R.bukti || '').trim(), no = (awal.match(/^\d+\./gm) || []).length; x.R.bukti = (awal ? awal + '\n' : '') + L.map((z, i) => (no + i + 1) + '. ' + z).join('\n'); batalAcc(x); simpan(); gambarUlangKartu(x); } return; }
  if (t.matches('[data-pakai-gtk]')) { const r = rekLengkap(x.k); tambahImpl(x, { uraian: 'Guru menuntaskan pelatihan mandiri di Ruang GTK' + (r && r.tautan[0] ? ' (' + r.tautan[0] + ')' : '') + ' tentang ' + (x.k.namaA || x.k.namaI) + ', lalu membagikan hasil dan rencana aksinya di komunitas belajar.', aspek: ASPEK[1], waktu: 'Juli–September', pj: 'Kepala sekolah; semua guru', biaya: 'Tidak' }); batalAcc(x); simpan(); gambarUlangKartu(x); return; }
  if (t.matches('[data-tambah-m]')) { x.R.impl.push({ uraian: '', aspek: ASPEK[0], waktu: '', pj: '', biaya: 'Tidak' }); batalAcc(x); simpan(); gambarUlangKartu(x, '.impl:last-child textarea'); return; }
  if (t.matches('[data-hapus-m]')) {
    const j = +t.dataset.hapusM; if (!confirm('Hapus rincian ' + (j + 1) + '? Baris anggaran rincian ini ikut terhapus.')) return;
    x.R.impl.splice(j, 1); x.R.arkas = x.R.arkas.filter((a) => +a.impl !== j).map((a) => (+a.impl > j ? Object.assign(a, { impl: +a.impl - 1 }) : a)); batalAcc(x); simpan(); gambarUlangKartu(x); return;
  }
  if (t.matches('[data-tambah-a]')) { const ya = x.R.impl.findIndex((m) => m.biaya === 'Ya'); x.R.arkas.push(barisArkas(ya)); batalAcc(x); simpan(); gambarUlangKartu(x); return; }
  if (t.matches('[data-hapus-a]')) { x.R.arkas.splice(+t.dataset.hapusA, 1); batalAcc(x); simpan(); gambarUlangKartu(x); return; }
  if (t.matches('[data-rcek]')) { x.R.usul = false; delete x.R.usulAI; simpan(); gambarUlangKartu(x); return; }
  if (t.matches('[data-ai]')) await saranAI(x.id, t);
  if (t.matches('[data-ai-batal]')) { const c = x.R.cadanganAI; if (c) { Object.keys(x.R).forEach((f) => { delete x.R[f]; }); Object.assign(x.R, c); simpan(); gambarUlangKartu(x); } return; }
});

$('#isi-semua-wadah').addEventListener('click', async (e) => { const t = e.target.closest('[data-isi-semua]'); if (!t || document.body.classList.contains('hanya-baca')) return; await isiSemua(t); });
/* ---------------- rambu anggaran ---------------- */
const KATA_LARANG = [[/rusak\s+(sedang|berat)/i, 'Ada rincian berbiaya yang menyebut "rusak sedang/berat". BOSP dilarang untuk memelihara prasarana dengan kerusakan sedang/berat (Ps. 66 ayat (1) huruf i). Usulkan ke dinas.'], [/(membangun|pembangunan|bangun)\s+(gedung|ruang)|ruang(an)?\s+baru/i, 'Ada rincian pembangunan gedung/ruang baru. Ini dilarang dibiayai BOSP (Ps. 66 ayat (1) huruf j).'], [/\biuran\b/i, 'Ada rincian dengan kata "iuran". Kegiatan dengan mekanisme iuran dilarang dibiayai BOSP (Ps. 66 ayat (1) huruf g).']];
function teksBiaya() { return terpilihAcc().map((k) => { const R = S.rencana[k.id] || { impl: [], arkas: [] }; return [...R.impl.filter((m) => m.biaya === 'Ya').map((m) => m.uraian), ...R.arkas.map((a) => a.uraian + ' ' + a.padanan)].join(' '); }).join(' '); }
function semuaArkas() { const out = []; terpilihAcc().forEach((k) => { const R = S.rencana[k.id]; if (R) R.arkas.forEach((a) => out.push({ k, R, a })); }); return out; }
function cekRambu() {
  const r = S.rambu, al = num(S.profil.alokasi), sw = S.profil.status === 'Swasta', hasil = [];
  const batas = [['buku', 'Belanja buku', '>=', 0.1, 'minimal 10%', 'Ps. 42 ayat (2)'], ['pemeliharaan', 'Pemeliharaan sarpras (hanya rusak ringan)', '<=', 0.2, 'maksimal 20%', 'Ps. 42 ayat (3)'], ['honor', 'Honor', '<=', sw ? 0.4 : 0.2, sw ? 'maksimal 40% (swasta)' : 'maksimal 20% (negeri)', 'Ps. 42 ayat (4)']];
  for (const [f, nama, op, b, teks, dasar] of batas) {
    const v = r[f] === '' ? null : num(r[f]); const p = al && v !== null ? v / al : null;
    hasil.push({ f, nama, nilai: v, persen: p, teks, dasar, ok: p === null ? null : op === '>=' ? p >= b : p <= b });
  }
  const A = semuaArkas(), totPrioritas = A.reduce((s, x) => s + num(x.a.jumlah) * num(x.a.harga), 0);
  return { hasil, kata: KATA_LARANG.filter(([re]) => re.test(teksBiaya())).map(([, m]) => m), totPrioritas, persenPrioritas: al ? totPrioritas / al : null,
    hargaContoh: A.filter((x) => x.a.contoh).length, bukuRencana: A.filter((x) => /buku/i.test(x.a.uraian + ' ' + x.a.padanan)).reduce((s, x) => s + num(x.a.jumlah) * num(x.a.harga), 0), al };
}
function gambarRambu() {
  const r = S.rambu, buka = $('#rambu details') ? $('#rambu details').open : (!S.profil.alokasi || r.buku === '');
  $('#rambu').innerHTML = `<div class="rambu-kotak"><h3>Rambu BOS Reguler <span class="kecil">(Permendikdasmen 8/2026)</span></h3>
  <div id="rambu-hasil"></div>
  ${lipat('<b>Isi rencana belanja RKAS setahun</b> untuk mengecek persen', `<p class="kecil">Isi total rencana belanja RKAS setahun (bukan hanya prioritas). Alokasi diambil dari langkah 1: <b>${S.profil.alokasi ? rp(S.profil.alokasi) : 'belum diisi'}</b>.</p>
    <p class="petunjuk-rp">✏️ ${PETUNJUK_RP}</p>
    <div class="kisi"><div><label>Rencana belanja buku setahun (Rp)</label><input ${ANGKA_RP} data-r="buku" value="${esc(r.buku)}" placeholder="mis. 15000000">${bacaRp(r.buku)}</div>
    <div><label>Rencana pemeliharaan sarpras setahun (Rp)</label><input ${ANGKA_RP} data-r="pemeliharaan" value="${esc(r.pemeliharaan)}" placeholder="mis. 20000000">${bacaRp(r.pemeliharaan)}</div>
    <div><label>Rencana honor setahun (Rp)</label><input ${ANGKA_RP} data-r="honor" value="${esc(r.honor)}" placeholder="mis. 25000000">${bacaRp(r.honor)}</div></div>
    <p class="kecil">Larangan lain (Ps. 66 ayat (1)): kegiatan yang bukan prioritas sekolah, perangkat lunak pelaporan keuangan BOSP/sejenisnya, sewa aplikasi pendataan/PPDB daring, iuran, pemeliharaan rusak sedang/berat, pembangunan gedung/ruang baru, pelatihan BOSP oleh pihak selain dinas/kementerian.</p>`, buka)}
  </div>
  <div class="rambu-kotak" id="cakupan"></div>`;
  perbaruiRambuHasil();
}
/** A4: cakupan 4 bidang perencanaan (Permendikdasmen 26/2025 Ps. 6) dari rincian yang sudah ditulis. */
function cakupanBidang() { const c = cekRambu(); return M.cakupan(terpilihAcc().map((k) => ({ k, R: S.rencana[k.id] || {} })), c.hasil.some((h) => h.nilai !== null)); }
function cakupanHtml() {
  const c = cakupanBidang();
  return `<h3>Cakupan 4 bidang perencanaan <span class="kecil">(Permendikdasmen 26/2025 Ps. 6)</span></h3>
  <ul class="rambu-daftar">${M.BIDANG.map(([kk, nama, dasar]) => `<li class="${c[kk].length ? 'ya' : 'saran'}"><span class="ikon">${c[kk].length ? '✓' : '!'}</span> <b>${esc(nama)}</b> <span class="kecil">(${esc(dasar)})</span>${c[kk].length ? `<br><span class="kecil">${esc(c[kk].slice(0, 2).join(' · '))}${c[kk].length > 2 ? ' · …' : ''}</span>` : '<br><span class="kecil">Belum ada rincian untuk bidang ini. Tambahkan bila relevan, atau tuliskan alasannya di catatan rapat.</span>'}</li>`).join('')}</ul>
  <p class="kecil">Dihitung dari rincian implementasi (kolom Aspek dan kata kunci sarana) dan rancangan anggaran. Akreditasi menilai rencana tahunan "Sangat Baik" bila mencakup pembelajaran, PTK, dan sarana prasarana.</p>`;
}
function perbaruiRambuHasil() {
  const el = $('#rambu-hasil'); if (!el) return; const c = cekRambu();
  el.innerHTML = `<ul class="rambu-daftar">${c.hasil.map((h) => `<li class="${h.ok === null ? '' : h.ok ? 'ya' : 'tidak'}"><span class="ikon">${h.ok === null ? '○' : h.ok ? '✓' : '✗'}</span> <b>${esc(h.nama)}</b>: ${h.persen === null ? '<span class="kecil">isi angka di bawah</span>' : fmt(h.persen * 100, 1) + '%'} <span class="kecil">(${esc(h.teks)}, ${esc(h.dasar)})</span></li>`).join('')}
    <li><span class="ikon">Σ</span> <b>Anggaran prioritas dari aplikasi ini</b>: ${rp(c.totPrioritas)}${c.persenPrioritas !== null ? ` (${fmt(c.persenPrioritas * 100, 1)}% dari alokasi)` : ''}${c.bukuRencana ? ` · termasuk buku ${rp(c.bukuRencana)}` : ''}</li></ul>
    ${c.hargaContoh ? `<div class="awas">${c.hargaContoh} baris anggaran masih memakai <b>harga contoh</b>. Ganti sesuai SSH kabupaten/kota.</div>` : ''}
    ${c.kata.map((m) => `<div class="salah">⚠️ ${esc(m)}</div>`).join('')}`;
  const cb = $('#cakupan'); if (cb) cb.innerHTML = cakupanHtml();
}
$('#rambu').addEventListener('input', (e) => { const f = e.target.dataset.r; if (!f) return; S.rambu[f] = e.target.value; simpan(); perbaruiRambuHasil(); });

/* ---------------- AI (opsional) ---------------- */
function bacaJson(t) { try { return JSON.parse(t); } catch (e) { const m = /\{[\s\S]*\}/.exec(t); if (m) return JSON.parse(m[0]); throw new Error('Jawaban AI tidak terbaca.'); } }
async function gemini(sistem, perintah, suhu = 0.4, maks = 4096) {
  if (!window.KunciAI || !KunciAI.ada()) { if (window.KunciAI) KunciAI.buka(); throw new Error('Pasang kunci AI dulu (tombol 🔑), atau isi sendiri dengan contoh yang tersedia.'); }
  let akhir = 'gagal';
  for (const model of MODEL) {
    const henti = new AbortController(), batas = setTimeout(() => henti.abort(), 60000); let r, j;
    try { ({ r, j } = await KunciAI.kirim(model, { systemInstruction: { parts: [{ text: sistem }] }, contents: [{ role: 'user', parts: [{ text: perintah }] }], generationConfig: { responseMimeType: 'application/json', temperature: suhu, maxOutputTokens: maks } }, { signal: henti.signal })); }
    catch (e) { throw new Error('Tidak bisa menghubungi Google. Periksa internet.'); } finally { clearTimeout(batas); }
    if (r.ok) { const c = (j.candidates || [])[0] || {}; return bacaJson(((c.content || {}).parts || []).map((p) => p.text || '').join('')); }
    akhir = j.kunciAI && j.kunciAI.harian ? KunciAI.pesanHabis(true) : 'Gemini menolak permintaan (kode ' + r.status + ').';
    if (r.status === 404 || r.status >= 500) continue; break;
  }
  throw new Error(akhir);
}
const SISTEM = 'Anda pendamping perencanaan sekolah dasar di Indonesia yang memahami Perencanaan Berbasis Data (identifikasi, refleksi akar masalah, benahi). ' +
  'Tulis dalam bahasa Indonesia baku, ringkas, konkret, dan dapat dilaksanakan sekolah dasar kecil. Jangan mengarang angka, nama orang, nama sekolah, nomor peraturan, atau tautan. ' +
  'Jangan menyarankan pembangunan ruang baru, perbaikan kerusakan sedang/berat dari BOSP, atau kegiatan dengan iuran. Jawab hanya JSON sesuai format.';
const BIDANG_AI = ['akar', 'bukti', 'kegiatan', 'hasil', 'proses', 'risiko'];
async function mintaAI(id) {
  const k = S.kandidat.find((x) => x.id === id), R = S.rencana[id], i = indDari(k.kodeI), a = indDari(k.kodeA), r = rekLengkap(k);
  const isi = (f) => String(R[f] || '').trim();
  const kosongF = BIDANG_AI.filter((f) => !isi(f)), adaF = BIDANG_AI.filter((f) => isi(f));
  const butuhImpl = !R.impl.length, adaImpl = R.impl.filter((m) => String(m.uraian || '').trim()).length;
  const data = { indikator: k.kodeI + ' ' + k.namaI, label: i && i.label, skor: i && skorTampil(i), perubahan: i && i.ubahTeks, peringkat_kab: i && i.kab ? NAMA_TINGKAT[i.kab] : null,
    akar_masalah_rapor: k.kodeA ? k.kodeA + ' ' + k.namaA : null, label_akar: a && a.label, mengapa_penting: r ? r.penting : null, inspirasi_rapor: r ? r.inspirasi.map((x) => x.isi).join(' | ').slice(0, 1500) : null,
    profil: { murid: S.profil.murid, rombel: S.profil.rombel, guru: guru(), tendik: S.profil.tendik, letak: S.profil.lokasi, karakteristik: S.profil.catatan },
    isian_sekolah: Object.fromEntries(adaF.map((f) => [f, isi(f)])), rincian_sekolah: R.impl.map((m) => m.uraian || '') };
  const perintah = 'Bantu kepala sekolah menyusun rencana kerja tahunan untuk satu prioritas, supaya mudah dibaca dan dipahami guru, tenaga kependidikan, dan komite.\n' +
    (kosongF.length ? 'LENGKAPI bidang yang masih kosong: ' + kosongF.join(', ') + '.\n' : '') +
    (adaF.length ? 'KEMBANGKAN bidang yang sudah ditulis sekolah (isian_sekolah): ' + adaF.join(', ') + '. Ubah poin singkat menjadi kalimat yang jelas, lengkap, dan runtut. Pertahankan maksud, fakta, dan angka dari sekolah; jangan menambah angka, nama orang, atau klaim baru; jangan mengganti kegiatan yang sudah dipilih sekolah.\n' : '') +
    'Bentuk tiap bidang (bahasa Indonesia baku yang sederhana, kalimat pendek, tanpa istilah asing yang tidak perlu):\n' +
    'akar = 2-3 kalimat rantai sebab yang bisa diubah sekolah ("… karena … Hal ini terjadi karena …"), maksimal 70 kata; ' +
    'bukti = daftar bernomor 2-4 butir data yang perlu diperiksa sekolah (bukan klaim), tiap butir satu baris; ' +
    'kegiatan = satu kalimat utuh: apa yang dilakukan, oleh siapa, untuk siapa, dan tujuannya, maksimal 35 kata; ' +
    'hasil = 1-2 kalimat target Rapor berikutnya, dirumuskan relatif (naik label/peringkat), tanpa angka karangan; ' +
    'proses = daftar bernomor 2-3 target proses yang bisa dicek setiap bulan, tiap butir satu baris; ' +
    'risiko = 1-2 risiko, masing-masing ditulis "Risiko: … Antisipasi: …", tiap risiko satu baris.\n' +
    (butuhImpl ? 'impl = 3 rincian implementasi baru, masing-masing {"uraian","aspek" (salah satu: "' + ASPEK.join('", "') + '"),"waktu","pj","biaya" ("Ya"/"Tidak")}, mencakup ketiga aspek.\n' : '') +
    (adaImpl ? 'impl_rapi = array berisi ' + R.impl.length + ' teks, yaitu rincian_sekolah yang dirapikan menjadi satu kalimat jelas (apa, bagaimana, untuk siapa), urutan dan jumlah sama; teks kosong biarkan kosong.\n' : '') +
    'Format: {"akar":"…","bukti":"…","kegiatan":"…","hasil":"…","proses":"…","risiko":"…"' + (butuhImpl ? ',"impl":[…]' : '') + (adaImpl ? ',"impl_rapi":[…]' : '') + '}. Gunakan \\n untuk baris baru.\nData: ' + JSON.stringify(data);
  const j = await gemini(SISTEM, perintah, 0.4, 8192);
  return j;
}
async function saranAI(id, tombol) {
  const R = S.rencana[id];
  const asli = tombol.textContent; tombol.disabled = true; tombol.textContent = '⏳ AI sedang menyusun… (±30 detik)';
  try {
    const cadangan = JSON.parse(JSON.stringify(R)); delete cadangan.cadanganAI;
    const ubah = await terapkanAI(id);
    if (!ubah) { alert('AI tidak mengubah apa pun. Coba lagi sebentar lagi.'); return; }
    R.cadanganAI = cadangan; R.acc = false; simpan(); gambarUlangKartu({ id });
  } catch (e) { alert(e.message || String(e)); } finally { tombol.disabled = false; tombol.textContent = asli; }
}
/* Minta AI lalu terapkan ke kartu; mengembalikan jumlah isian yang berubah. Melempar galat bila AI gagal. */
async function terapkanAI(id, kosongSaja, rapikanImpl) {
  const R = S.rencana[id], isi = (f) => String(R[f] || '').trim(), k = S.kandidat.find((x) => x.id === id);
  // kosongSaja: tulisan sekolah tidak ditimpa; akar yang hanya berisi kode dari Rapor tetap boleh diisi.
  const boleh = (f) => !kosongSaja || !isi(f) || (f === 'akar' && isi(f).length < 160 && !!k.kodeA && isi(f).startsWith(k.kodeA));
  const butuhImpl = !R.impl.length, adaImpl = R.impl.filter((m) => String(m.uraian || '').trim()).length;
  {
    const j = await mintaAI(id);
    let ubah = 0;
    BIDANG_AI.forEach((f) => { if (boleh(f) && typeof j[f] === 'string' && j[f].trim() && j[f].trim() !== isi(f)) { R[f] = j[f].trim(); R.ai[f] = true; ubah++; } });
    if (butuhImpl && Array.isArray(j.impl)) j.impl.slice(0, 5).forEach((m) => { if (m && m.uraian) { R.impl.push({ uraian: String(m.uraian), aspek: ASPEK.includes(m.aspek) ? m.aspek : ASPEK[0], waktu: String(m.waktu || ''), pj: String(m.pj || ''), biaya: m.biaya === 'Ya' ? 'Ya' : 'Tidak' }); ubah++; } });
    if (adaImpl && (!kosongSaja || rapikanImpl) && Array.isArray(j.impl_rapi) && j.impl_rapi.length === R.impl.length) R.impl.forEach((m, n) => { const t = String(j.impl_rapi[n] || '').trim(); if (t && String(m.uraian || '').trim() && t !== m.uraian) { m.uraian = t; ubah++; } });
    R.impl.forEach((m, mj) => { if (m.biaya === 'Ya' && !R.arkas.some((b) => +b.impl === mj)) R.arkas.push(barisArkas(mj)); });
    return ubah;
  }
}
/* Isi kartu dari contoh (tanpa AI). teks=false: hanya rincian + anggaran. Mengembalikan jumlah isian yang diisi. */
function isiContoh(k, teks) {
  const R = rencanaDari(k), area = areaK(k), A = C.AREA[area] || {}, r = rekLengkap(k); let n = 0;
  if (!R.impl.length) { [...(A.impl || []), C.UMUM[0]].filter(Boolean).forEach((m) => { tambahImpl({ k, R }, m); n++; }); }
  if (!teks) return n;
  if (!String(R.kegiatan || '').trim() && r && r.inspirasi.length) { R.kegiatan = r.inspirasi[0].pendek; n++; }
  ['bukti', 'hasil', 'proses', 'risiko'].forEach((f) => { const L = contohList(f, area); if (!String(R[f] || '').trim() && L.length) { R[f] = L[0]; n++; } });
  const ak = contohList('akar', area); if (ak.length && !String(R.akar || '').includes(ak[0]) && String(R.akar || '').trim().length < 160) { R.akar = (String(R.akar || '').trim() + ' ' + ak[0]).trim(); n++; }
  return n;
}
async function isiSemua(tombol) {
  const ks = terpilihAcc(); if (!ks.length) return;
  const ai = window.KunciAI && KunciAI.ada(), asli = tombol.textContent, gagal = []; tombol.disabled = true;
  try {
    for (let n = 0; n < ks.length; n++) {
      const k = ks[n], R = rencanaDari(k);
      tombol.textContent = `⏳ Mengisi prioritas ${n + 1} dari ${ks.length}…${ai ? ' (AI, ±30 detik per prioritas)' : ''}`;
      const cadangan = JSON.parse(JSON.stringify(R)); delete cadangan.cadanganAI;
      let ubah = isiContoh(k, false), pakaiAI = false;
      if (ai) { try { ubah += await terapkanAI(k.id, true, ubah > 0); pakaiAI = true; } catch (e) { gagal.push(`Prioritas ${n + 1}: ${e.message || e}`); } }
      if (!pakaiAI) ubah += isiContoh(k, true);
      if (ubah) { R.cadanganAI = cadangan; R.usul = true; if (pakaiAI) R.usulAI = true; else delete R.usulAI; R.acc = false; }
      simpan();
    }
  } finally { tombol.disabled = false; tombol.textContent = asli; }
  gambarUlangKartu({ id: ks[0].id });
  if (gagal.length) alert('AI tidak berhasil untuk sebagian prioritas, jadi isiannya diambil dari contoh:\n' + gagal.join('\n'));
}

/* ---------------- 5. unduh ---------------- */
function narasiTemplat() {
  const d = S.data, hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const pk = terpilihAcc().map((k) => namaPrio(k)).join('; ');
  return `Rencana kerja tahunan ini disusun berdasarkan evaluasi diri menggunakan Rapor Pendidikan tahun ${d.tahun || '…'} dan data pendukung sekolah, melalui tahapan identifikasi, refleksi akar masalah, dan penyusunan program sebagaimana diatur dalam Permendikdasmen Nomor 26 Tahun 2025 Pasal 5.\n` +
    `Dari ${d.ind.length} indikator yang terbaca, ${hit.Kurang} indikator berlabel Kurang, ${hit.Sedang} berlabel Sedang, dan ${hit.Baik} berlabel Baik. Setelah refleksi bersama guru, tenaga kependidikan, dan komite sekolah, ditetapkan prioritas perbaikan: ${pk || '…'}. Rencana ini menjadi dasar penyusunan RKAS dan dipantau secara berkala.`;
}
const CARA_ID = {
  pemerintah: 'tulis persis seperti kop surat dinas, huruf kapital, mis. PEMERINTAH KABUPATEN KENDAL.', sekolah: 'nama resmi sekolah, huruf kapital, sama dengan di Dapodik.',
  alamat: 'jalan, desa/kelurahan, kecamatan, dan kode pos.', laman: 'kosongkan bila sekolah belum punya situs web.', posel: 'email resmi sekolah.',
  npsn: '8 angka, lihat Dapodik atau Rapor Pendidikan.', ta: 'tahun ajaran RKT ini, mis. 2026/2027.', tempat: 'kota/kecamatan tempat RKT ditetapkan.',
  tanggal: 'tanggal rapat penetapan RKT.', ks: 'nama lengkap dengan gelar, sama seperti di SK.', nipks: 'tulis "-" bila tidak ber-NIP.',
  komite: 'nama ketua komite sekolah.', pengawas: 'boleh dikosongkan.', nippengawas: 'boleh dikosongkan.',
};
const ID_FIELD = [['pemerintah', 'Baris 1 kop: pemerintah daerah', 'PEMERINTAH KABUPATEN …'], ['sekolah', 'Baris 2 kop: nama sekolah', 'SD NEGERI …'], ['alamat', 'Baris 3 kop: alamat', 'Jl. …, Desa …, Kecamatan …, Kode Pos …'], ['laman', 'Laman (situs web)', 'mis. sdn….sch.id'], ['posel', 'Pos-el (email sekolah)', 'mis. sdn…@gmail.com'], ['npsn', 'NPSN', ''], ['ta', 'Tahun ajaran', '2026/2027'], ['tempat', 'Tempat penetapan', 'mis. Kendal'], ['tanggal', 'Tanggal penetapan', 'mis. 14 Juli 2026'], ['ks', 'Nama kepala sekolah (dengan gelar)', ''], ['nipks', 'NIP kepala sekolah', ''], ['komite', 'Nama ketua komite', ''], ['pengawas', 'Nama pengawas sekolah (opsional, untuk tanda "Mengetahui")', ''], ['nippengawas', 'NIP pengawas (opsional)', '']];
function daftarPeriksa() {
  const ks = terpilihAcc(), c = cekRambu(), L = [];
  const semuaTeks = ks.map((k) => { const R = S.rencana[k.id] || {}; return [R.akar, R.bukti, R.kegiatan, R.hasil, R.proses, ...(R.impl || []).map((m) => m.uraian + ' ' + m.waktu)].join(' '); }).join(' ');
  L.push([ks.length > 0, `Prioritas di-ACC kepala sekolah: ${ks.length}`, true]);
  ks.forEach((k) => L.push([!!(S.rencana[k.id] && S.rencana[k.id].acc), `Rencana ${namaPrio(k)} di-ACC (langkah 4)`, true]));
  L.push([num(S.profil.murid) > 0 && guru() > 0, 'Profil sekolah (jumlah murid dan guru) terisi di langkah 1']);
  L.push([!!S.identitas.sekolah && !!S.identitas.ks, 'Nama sekolah dan kepala sekolah terisi (bagian "Kop surat dan identitas")']);
  L.push([!!S.identitas.kabkota, 'Provinsi dan kabupaten/kota dipilih (langkah 1)']);
  L.push([!!(S.identitas.logoKab && S.identitas.logoSek), 'Logo kabupaten dan logo sekolah diunggah']);
  L.push([!/\[[^\]]*\]/.test(semuaTeks), 'Tidak ada lagi tanda [ … ] dari contoh yang belum diganti']);
  L.push([!c.hargaContoh, c.hargaContoh ? `${c.hargaContoh} baris anggaran masih harga contoh` : 'Harga anggaran sudah disesuaikan']);
  L.push([!c.kata.length && !c.hasil.some((h) => h.ok === false), 'Rambu BOS Reguler terpenuhi']);
  const tgt = ks.map((k) => [k, M.cekTarget(indDari(k.kodeI), (S.rencana[k.id] || {}).targetAngka, pesertaAN())]).filter(([, t]) => t && t.tingkat !== 'ok');
  L.push([!tgt.length, tgt.length ? `Target angka perlu ditinjau: ${tgt.map(([k, t]) => k.kodeI + ' (' + (t.tingkat === 'tinggi' ? 'terlalu tinggi' : t.tingkat === 'rendah' ? 'terlalu rendah' : 'periksa angka') + ')').join(', ')}` : 'Target angka wajar (atau tidak diisi)']);
  const cb = cakupanBidang(), kurang = M.BIDANG.filter(([kk]) => !cb[kk].length).map(([, n]) => n.split(' (')[0].toLowerCase());
  L.push([!kurang.length, kurang.length ? `Bidang perencanaan yang belum tersentuh: ${kurang.join(', ')}` : 'Keempat bidang perencanaan tercakup (26/2025 Ps. 6)']);
  L.push([S.identifikasi.evaluasi.some((v) => String(v.program).trim()), 'Evaluasi program tahun lalu diisi (langkah 2; dinilai pada akreditasi butir 2.6.4)']);
  const tanpaRkjm = ks.filter((k) => !tujuanDari(k));
  L.push([ks.length > 0 && !tanpaRkjm.length, !tujuanRkjm().length ? 'Tujuan RKJM belum diisi (langkah 2, bagian RKJM); RKT perlu menjabarkan RKJM (26/2025 Ps. 5 ayat (4))' : tanpaRkjm.length ? `Prioritas belum dikaitkan dengan tujuan RKJM: ${tanpaRkjm.map((k) => k.kodeI).join(', ')} (langkah 3)` : 'Setiap prioritas dikaitkan dengan tujuan RKJM (26/2025 Ps. 5 ayat (4))']);
  return L;
}
const bisaUnduh = () => !daftarPeriksa().some(([ok, , wajib]) => wajib && !ok);
const periksaHtml = (L) => L.map(([ok, t, wajib]) => `<li class="${ok ? 'ya' : wajib ? 'tidak' : 'saran'}"><span class="ikon">${ok ? '✓' : wajib ? '✗' : '!'}</span> ${esc(t)}${!ok && wajib ? ' <b>(wajib)</b>' : ''}</li>`).join('');
function perbaruiPeriksa() { const u = $('#unduh ul.periksa'); if (!u) return gambarUnduh(); u.innerHTML = periksaHtml(daftarPeriksa()); const blok = !bisaUnduh(); ['#unduh-word', '#unduh-excel'].forEach((q) => { const b = $(q); if (b) b.disabled = blok; }); const z = $('#unduh-blok'); if (z) z.hidden = !blok; }
function gambarUnduh() {
  if (!S.data) return;
  const I = S.identitas, L = daftarPeriksa(), blok = !bisaUnduh();
  const terbuka = $$('#unduh > details').map((d) => d.open);
  $('#unduh').innerHTML = `
  <h3>Daftar periksa</h3>
  <ul class="periksa">${periksaHtml(L)}</ul>
  ${lipat('<b>Kop surat dan identitas</b>', `
    <div class="logo-baris">
      <div class="logo-kotak"><span>Logo kabupaten (kiri)</span>${I.logoKab ? `<img src="${I.logoKab}" alt="Logo kabupaten">` : '<div class="logo-kosong">belum ada</div>'}<label class="btn ghost kecil">Pilih gambar<input type="file" accept="image/*" data-logo="logoKab" hidden></label>${I.logoKab ? '<button type="button" class="btn ghost kecil" data-hapus-logo="logoKab">Hapus</button>' : ''}</div>
      <div class="logo-kotak"><span>Logo sekolah (kanan)</span>${I.logoSek ? `<img src="${I.logoSek}" alt="Logo sekolah">` : '<div class="logo-kosong">belum ada</div>'}<label class="btn ghost kecil">Pilih gambar<input type="file" accept="image/*" data-logo="logoSek" hidden></label>${I.logoSek ? '<button type="button" class="btn ghost kecil" data-hapus-logo="logoSek">Hapus</button>' : ''}</div>
    </div>
    <div class="kisi">${ID_FIELD.map(([f, t, ph]) => `<div><label for="id-${f}">${t}</label><input id="id-${f}" type="text" data-i="${f}" value="${esc(I[f])}" placeholder="${esc(ph)}">${CARA_ID[f] ? `<small class="pandu-cara">${CARA_ID[f]}</small>` : ''}</div>`).join('')}</div>
    <h4>Pratinjau kop</h4><div class="pratinjau-kop" id="pratinjau-kop">${kopHtml()}</div>
    <p class="kecil">Huruf Arial: baris 1 ukuran 12, nama sekolah 16 tebal, alamat dan kontak 10, dengan garis ganda di bawah. Kop, nama sekolah, dan logo hanya tersimpan di perangkat ini dan tidak dikirim ke AI. Kop yang sama dipakai di semua berkas penyerta.</p>`, terbuka[0] ?? (!I.sekolah || !I.logoKab))}
  ${lipat(`<b>Pengantar dan gambaran kondisi</b>${S.narasiAI ? ' <span class="draf-ai">draf AI, tinjau</span>' : ''}`, `
    ${caraIsi('kalimat di bawah sudah disusun otomatis dari data sekolah. Baca bersama tim, lalu ubah bagian yang kurang tepat. Tanda <b>[ … ]</b> wajib diganti. Tombol "Kembalikan ke kalimat bawaan" mengembalikan teks awal.')}
    <textarea id="narasi" style="min-height:160px">${esc(S.narasi || narasiTemplat())}</textarea>
    <p><button type="button" class="btn ghost kecil" id="narasi-ai">✨ Susun ulang dengan AI</button> <button type="button" class="btn ghost kecil" id="narasi-templat">Kembalikan ke kalimat bawaan</button></p>`, terbuka[1] ?? false)}
  <div class="catat">Format dokumen: kertas A4, margin 2 cm di semua sisi, huruf Arial 11, spasi 1,5, huruf hitam; tabel bergaris tipis dengan kepala tabel abu-abu muda. Dokumen memuat sampul, kata pengantar, daftar isi, uraian setiap bagian, dan lampiran.</div>
  <p class="kecil">Daftar isi: saat dibuka di Microsoft Word, bila muncul pertanyaan untuk memperbarui isian (<i>update fields</i>), pilih <b>Ya</b> agar nomor halaman terisi. Bila tidak muncul, klik kanan daftar isi lalu pilih <i>Update Field</i>.</p>
  <div class="salah" id="unduh-blok" ${blok ? '' : 'hidden'}>Dokumen belum bisa diunduh: lengkapi butir bertanda ✗ di atas.</div>
  <div class="unduh-tombol"><button type="button" class="btn besar" id="unduh-word" ${blok ? 'disabled' : ''}>⬇️ Unduh draf RKT (Word .docx)</button>
     <button type="button" class="btn besar sage" id="unduh-excel" ${blok ? 'disabled' : ''}>⬇️ Unduh Lembar RKJP dan ARKAS (Excel)</button></div>
  <p id="unduh-pesan" class="pesan" role="status"></p>
  <p class="kecil">Lembar Excel memakai susunan kolom yang sama dengan lembar "3. LEMBAR KERJA RKJP" dan "4. LEMBAR KERJA ARKAS" pada berkas unduhan Rapor, sehingga bisa disalin-tempel.</p>`;
  document.dispatchEvent(new CustomEvent('rkt-unduh-digambar'));
}
function kopHtml() {
  const I = S.identitas;
  return `<table class="kop"><tr><td class="kop-logo">${I.logoKab ? `<img src="${I.logoKab}" alt="">` : ''}</td><td class="kop-teks"><div class="k1">${esc(I.pemerintah || 'PEMERINTAH KABUPATEN …')}</div><div class="k2">${esc(I.sekolah || 'NAMA SEKOLAH')}</div><div class="k3">${esc(I.alamat || 'Alamat sekolah')}</div><div class="k3">${esc(kontak() || 'Laman: …, Pos-el: …')}</div></td><td class="kop-logo">${I.logoSek ? `<img src="${I.logoSek}" alt="">` : ''}</td></tr></table>`;
}
function kontak() { const I = S.identitas; return [I.laman ? 'Laman: ' + I.laman : '', I.posel ? 'Pos-el: ' + I.posel : ''].filter(Boolean).join(', '); }
$('#unduh').addEventListener('input', (e) => {
  if (e.target.dataset.i) { S.identitas[e.target.dataset.i] = e.target.value; simpan(); const p = $('#pratinjau-kop'); if (p) p.innerHTML = kopHtml(); }
  if (e.target.id === 'narasi') { S.narasi = e.target.value; S.narasiAI = false; simpan(); }
});
$('#unduh').addEventListener('change', async (e) => {
  if (e.target.dataset.i) perbaruiPeriksa();
  const f = e.target.dataset.logo; if (!f || !e.target.files[0]) return;
  try { S.identitas[f] = await kecilkanGambar(e.target.files[0]); simpan(); gambarUnduh(); } catch (err) { alert('Gambar tidak bisa dibaca. Pakai berkas PNG atau JPG.'); }
});
function kecilkanGambar(file) {
  return new Promise((ok, gagal) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const m = 240, s = Math.min(1, m / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/png')); };
    img.onerror = () => { URL.revokeObjectURL(url); gagal(new Error('gambar')); }; img.src = url;
  });
}
$('#unduh').addEventListener('click', async (e) => {
  const t = e.target;
  if (t.dataset.hapusLogo) { S.identitas[t.dataset.hapusLogo] = ''; simpan(); gambarUnduh(); }
  if (t.id === 'narasi-templat') { S.narasi = ''; S.narasiAI = false; simpan(); gambarUnduh(); }
  if (t.id === 'unduh-word' || t.id === 'unduh-excel') await jalankanUnduh(t, t.id === 'unduh-word' ? unduhWord : unduhExcel, '#unduh-pesan');
  if (t.id === 'narasi-ai') {
    t.disabled = true; t.textContent = '⏳ Menyusun…';
    try {
      const d = S.data;
      const data = { tahun_rapor: d.tahun, karakteristik: S.profil.catatan, letak: S.profil.lokasi, murid: S.profil.murid, rombel: S.profil.rombel, guru: guru(),
        perlu_perhatian: perluPerhatian().slice(0, 10).map((x) => `${x.kode} ${x.nama} (${x.label || 'tanpa label'}, ${skorTampil(x)})`), paling_turun: palingTurun(5).map((x) => `${x.kode} ${x.nama} (${fmt(x.ubah)})`),
        kekuatan: sudahBaik().slice(0, 5).map((x) => `${x.kode} ${x.nama}`), hasil_diskusi: { baik: S.identifikasi.baik, penguatan: S.identifikasi.penguatan, penyebab: S.identifikasi.penyebab }, data_belum_tersedia: dataKosong().map((x) => `${x.kode} ${x.nama}`),
        prioritas: terpilihAcc().map((k) => ({ indikator: k.kodeI + ' ' + k.namaI, akar: (S.rencana[k.id] || {}).akar, kegiatan: (S.rencana[k.id] || {}).kegiatan })) };
      const j = await gemini(SISTEM, 'Tulis bagian "Pengantar dan gambaran kondisi" RKT dalam 2-3 paragraf (total maksimal 230 kata). Sebut bahwa RKT disusun berdasarkan evaluasi diri melalui identifikasi, refleksi akar masalah, dan penyusunan program, bersama guru, tenaga kependidikan, dan komite. Gunakan HANYA data berikut; jangan menambah angka lain. Sebut sekolah sebagai "sekolah kami". Pisahkan paragraf dengan baris kosong.\nFormat: {"narasi":"…"}\nData: ' + JSON.stringify(data));
      if (j.narasi) { S.narasi = String(j.narasi).trim(); S.narasiAI = true; simpan(); gambarUnduh(); }
    } catch (err) { alert(err.message || String(err)); t.disabled = false; t.textContent = '✨ Susun ulang dengan AI'; }
  }
});
async function jalankanUnduh(t, fn, pesanSel) {
  const p = $(pesanSel); p.className = 'pesan'; p.textContent = 'Menyiapkan berkas…'; t.disabled = true;
  try { await fn(); p.textContent = '✓ Berkas sudah diunduh. Lihat folder Unduhan (Downloads).'; }
  catch (err) { p.className = 'pesan buruk'; p.textContent = err.message || String(err); } finally { t.disabled = false; }
}

/* ---------- alat Word (.docx): A4, margin 2 cm, Arial 11, spasi 1,5, huruf hitam; dipakai juga oleh berkas penyerta ---------- */
function dataUrlKeBytes(u) { const b = atob(u.split(',')[1]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
function ukuranGambar(u) { return new Promise((ok) => { const i = new Image(); i.onload = () => ok({ w: i.width, h: i.height }); i.onerror = () => ok({ w: 1, h: 1 }); i.src = u; }); }
/** Nama prioritas; kode akar ditambahkan agar dua prioritas pada indikator yang sama tetap terbedakan. */
const namaPrio = (k) => k.kodeI + ' ' + k.namaI + (k.kodeA ? ' (akar: ' + k.kodeA + ' ' + k.namaA + ')' : '');
function alatWord(D) {
  const F = 'Arial', HITAM = '000000', GARIS = { style: D.BorderStyle.SINGLE, size: 4, color: '808080' }, TANPA = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const LEBAR = 9638; // 21 cm - 2 x 2 cm, dalam twip
  const tanpaGaris = { top: TANPA, bottom: TANPA, left: TANPA, right: TANPA, insideHorizontal: TANPA, insideVertical: TANPA };
  const run = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: F, size: o.size || 22, bold: !!o.bold, italics: !!o.italics, underline: o.underline ? {} : undefined, color: HITAM });
  const par = (t, o = {}) => { const kids = Array.isArray(t) ? t : String(t ?? '').split('\n').flatMap((s, i) => (i ? [new D.TextRun({ break: 1 }), run(s, o)] : [run(s, o)]));
    return new D.Paragraph({ alignment: o.align || (String(t ?? '').includes('\n') ? D.AlignmentType.LEFT : D.AlignmentType.JUSTIFIED), spacing: { line: o.line || 360, lineRule: D.LineRuleType.AUTO, after: o.after ?? 0, before: o.before ?? 0 }, indent: o.indent, keepNext: o.keepNext, pageBreakBefore: o.halamanBaru,
      children: o.tanda ? [new D.Bookmark({ id: o.tanda, children: kids })] : kids }); };
  /* Daftar isi: judul yang dicatat diberi penanda; nomor halaman diisi lewat kolom PAGEREF (Word memperbaruinya saat dibuka). */
  const catatanIsi = [];
  const tandai = (t, lv, o) => { const id = 'isi' + (catatanIsi.length + 1); catatanIsi.push({ t: String(t).replace(/\n/g, ' '), id, lv }); return Object.assign({}, o, { tanda: id }); };
  const babIsi = (t, o = {}) => par(t, tandai(t, 1, Object.assign({ bold: true, align: D.AlignmentType.CENTER, halamanBaru: true, after: 160, size: 24 }, o)));
  const subIsi = (t, o = {}) => par(t, tandai(t, 2, Object.assign({ bold: true, before: 120, after: 40, align: D.AlignmentType.LEFT, keepNext: true }, o)));
  const judulIsi = (t, o = {}) => par(t, tandai(t, 1, Object.assign({ bold: true, before: 240, after: 60, align: D.AlignmentType.LEFT, keepNext: true }, o)));
  const daftarIsi = () => catatanIsi.map((e) => new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: LEBAR, leader: 'dot' }], indent: e.lv === 2 ? { left: 440 } : undefined, spacing: { line: 300, lineRule: D.LineRuleType.AUTO, before: e.lv === 1 ? 80 : 0 },
    children: [run(e.t + '\t', { bold: e.lv === 1 }), new D.PageReference(e.id)] }));
  const tengah = (t, o = {}) => par(t, Object.assign({ align: D.AlignmentType.CENTER }, o));
  const judul = (t) => par(t, { bold: true, before: 240, after: 60, align: D.AlignmentType.LEFT, keepNext: true });
  const sub = (t) => par(t, { bold: true, before: 120, after: 40, align: D.AlignmentType.LEFT, keepNext: true });
  const sel = (t, o = {}) => new D.TableCell({ children: String(t ?? '').replace(/\/(?=[A-Za-z])/g, '/\u200B').split('\n').map((s) => par(s, { line: 240, align: o.align || D.AlignmentType.LEFT, bold: o.bold })), shading: o.kepala ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'EDEDED' } : undefined, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 }, verticalAlign: o.kepala ? D.VerticalAlign.CENTER : undefined });
  /* Lebar kolom: kata terpanjang di kop (Arial 11 tebal) dan di isi tabel tidak boleh terpotong di tengah kata.
     Kolom yang terlalu sempit dilebarkan; kelebihannya diambil dari kolom yang paling longgar. Kata sangat panjang (> 16 huruf) diabaikan. */
  const kataTerpanjang = (t) => Math.max(0, ...String(t ?? '').split(/[\s/]+/).map((k) => k.length).filter((n) => n <= 16));
  const lebarKop = (kepala, w0, isi = []) => { const w = w0.slice(), jumlah = (L) => L.reduce((a, b) => a + b, 0);
    const minKop = kepala.map((h) => kataTerpanjang(h) * 135 + 220), minIsi = kepala.map((h, i) => Math.max(minKop[i], ...isi.map((r) => kataTerpanjang(r[i]) * 125 + 220)));
    if (jumlah(minKop) > LEBAR) return w;
    const min = minKop.slice(); kepala.map((h, i) => i).sort((a, b) => (minIsi[a] - minKop[a]) - (minIsi[b] - minKop[b])).forEach((i) => { if (jumlah(min) - min[i] + minIsi[i] <= LEBAR) min[i] = minIsi[i]; });
    for (let i = 0; i < w.length; i++) { let kurang = min[i] - w[i]; while (kurang > 0) { let j = -1; for (let k = 0; k < w.length; k++) if (k !== i && w[k] - min[k] > 0 && (j < 0 || w[k] - min[k] > w[j] - min[j])) j = k; if (j < 0) break; const ambil = Math.min(kurang, w[j] - min[j], 200); w[j] -= ambil; w[i] += ambil; kurang -= ambil; } }
    return w; };
  const tabel = (kepala, isi, lebar, o = {}) => { const w = lebarKop(kepala, lebar || kepala.map(() => Math.floor(LEBAR / kepala.length)), isi.filter((r) => Array.isArray(r))); return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, borders: { top: GARIS, bottom: GARIS, left: GARIS, right: GARIS, insideHorizontal: GARIS, insideVertical: GARIS },
    rows: [new D.TableRow({ tableHeader: true, children: kepala.map((h, i) => sel(h, { kepala: true, bold: true, w: w[i] })) }), ...(isi.length ? isi : [kepala.map(() => '–')]).map((r) => new D.TableRow({ height: o.tinggi ? { value: o.tinggi, rule: D.HeightRule.ATLEAST } : undefined, children: r.map((x, i) => sel(x, { w: w[i] })) }))] }); };
  /** Tabel tanpa garis, mis. "Nomor : …" */
  const daftarTitik = (baris, kiri = 2000) => new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: [kiri, 300, LEBAR - kiri - 300], borders: tanpaGaris,
    rows: baris.map(([a, b]) => new D.TableRow({ children: [new D.TableCell({ width: { size: kiri, type: D.WidthType.DXA }, children: [par(a, { align: D.AlignmentType.LEFT })] }), new D.TableCell({ width: { size: 300, type: D.WidthType.DXA }, children: [par(':')] }), new D.TableCell({ width: { size: LEBAR - kiri - 300, type: D.WidthType.DXA }, children: String(b ?? '').split('\n').map((s) => par(s, { align: D.AlignmentType.LEFT })) })] })) });
  const kosongP = () => par('', { line: 240 });
  const ttdSel = (baris, w) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, children: baris.map((b) => par(b.t, { align: D.AlignmentType.CENTER, line: 276, bold: b.b, underline: b.u })) });
  /** Tanda tangan: daftar kolom, tiap kolom daftar {t, b} */
  const ttd = (kolom) => { const w = Math.floor(LEBAR / kolom.length); return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: kolom.map(() => w), borders: tanpaGaris, rows: [new D.TableRow({ cantSplit: true, children: kolom.map((k) => ttdSel(k, w)) })] }); };
  const blokTtd = (atas, jabatan, nama, nip) => [...atas.map((t) => ({ t })), { t: jabatan }, { t: '' }, { t: '' }, { t: '' }, { t: nama || '……………………', b: true, u: !!nama }, ...(nip !== undefined ? [{ t: 'NIP ' + (nip || '……………………') }] : [])];
  async function kop() {
    const I = S.identitas;
    async function logo(u, maksW, maksH) { if (!u) return [run('')]; const z = await ukuranGambar(u), s = Math.min(maksW / z.w, maksH / z.h); return [new D.ImageRun({ type: 'png', data: dataUrlKeBytes(u), transformation: { width: Math.round(z.w * s), height: Math.round(z.h * s) } })]; }
    const kp = (t, sz, b) => new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { line: 240, lineRule: D.LineRuleType.AUTO, after: 0 }, children: [run(t, { size: sz, bold: b })] });
    const wl = 1247, wt = LEBAR - 2 * wl;
    return [new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: [wl, wt, wl],
      borders: { top: TANPA, left: TANPA, right: TANPA, insideHorizontal: TANPA, insideVertical: TANPA, bottom: { style: D.BorderStyle.DOUBLE, size: 12, color: HITAM } },
      rows: [new D.TableRow({ height: { value: 1247, rule: D.HeightRule.ATLEAST }, children: [
        new D.TableCell({ width: { size: wl, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: await logo(I.logoKab, 60, 79) })] }),
        new D.TableCell({ width: { size: wt, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [kp(I.pemerintah, 24), kp(I.sekolah, 32, true), kp(I.alamat, 20), kp(kontak(), 20)] }),
        new D.TableCell({ width: { size: wl, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: await logo(I.logoSek, 76, 79) })] }),
      ] })] }), ...(S.demo ? [par('CONTOH DENGAN DATA FIKTIF, BUKAN DOKUMEN SEKOLAH MANA PUN', { bold: true, align: D.AlignmentType.CENTER, before: 60, size: 20 })] : []), kosongP()];
  }
  function dokumen(bagian, judulDok) {
    return new D.Document({ creator: 'RKT Berbasis Data', title: judulDok, features: catatanIsi.length ? { updateFields: true } : undefined,
      styles: { default: { document: { run: { font: F, size: 22, color: HITAM }, paragraph: { spacing: { line: 360, lineRule: D.LineRuleType.AUTO } } } } },
      sections: bagian.map((children) => ({ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134, header: 567, footer: 567 } } },
        footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.RIGHT, children: [run('Halaman ', { size: 18 }), new D.TextRun({ children: [D.PageNumber.CURRENT], font: F, size: 18, color: HITAM })] })] }) }, children })) });
  }
  return { D, LEBAR, run, par, tengah, judul, sub, sel, tabel, daftarTitik, kosongP, ttd, blokTtd, kop, dokumen, babIsi, subIsi, judulIsi, daftarIsi };
}
/** RKT bagian I.E: keterkaitan dengan RKJM (Permendikdasmen 26/2025 Ps. 5 ayat (4)). */
function bagianRkjm(W) {
  const { par, sub, tabel, LEBAR } = W, L = tujuanRkjm(), ks = terpilihAcc();
  const out = [sub('E. Keterkaitan dengan RKJM')];
  if (!S.rkjm.keadaan || !L.length) return [...out, par('Keterkaitan dengan RKJM sekolah perlu dilengkapi: sebutkan tujuan RKJM yang dijabarkan oleh setiap prioritas (Permendikdasmen 26/2025 Ps. 5 ayat (4)).', { after: 80 })];
  out.push(par(`RKT ini menjabarkan RKJM sekolah periode ${periodeRkjm() || '…'}${S.rkjm.keadaan === 'baru' ? ' (disusun bersamaan dengan RKT ini)' : ''} (Permendikdasmen 26/2025 Ps. 5 ayat (4)). Tujuan RKJM:`, { after: 40 }),
    ...L.map((t, i) => par(`${i + 1}. ${t}`, { indent: { left: 360, hanging: 360 } })));
  if (ks.length) out.push(par('', { line: 240 }), tabel(['Prioritas RKT', 'Tujuan RKJM yang dijabarkan'], ks.map((k, n) => [`Prioritas ${n + 1}: ${namaPrio(k)}`, tujuanDari(k) || '–']), [4200, LEBAR - 4200]));
  return out;
}
/* Pemakai RKT (keputusan pemilik 6–7 Des 2026): saat RKT Word diunduh, kirim NPSN, nama sekolah, kabupaten/kota, dan apakah
   memakai akun ke server RKT, untuk hitungan di beranda dan daftar sekolah di Kendali Admin. Isi RKT, nama guru/kepala
   sekolah, dan data Rapor tidak dikirim. Data contoh tidak dikirim. */
const kabPakai = () => S.identitas.kabkota ? S.identitas.kabkota.toUpperCase() : String(S.identitas.pemerintah || '');
function catatPakai() {
  try {
    const npsn = String(S.identitas.npsn || '').trim();
    if (S.demo || !/^\d{8}$/.test(npsn) || typeof RKT_API === 'undefined' || !RKT_API) return;
    const kab = kabPakai(), kunci = 'rkt-pakai-' + npsn + '-' + kab;
    if (sessionStorage.getItem(kunci)) return;
    sessionStorage.setItem(kunci, '1');
    fetch(RKT_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'catatPakai', npsn, nama: String(S.identitas.sekolah || '').slice(0, 100), kab, akun: !!(window.RKT_AKUN && window.RKT_AKUN.aktif) }), keepalive: true }).catch(() => {});
  } catch (e) { /* hiasan: jangan pernah mengganggu unduhan */ }
}
async function unduhWord() {
  catatPakai();
  const D = await pustakaDocx(), W = alatWord(D), { par, tengah, tabel, kosongP, LEBAR } = W;
  const I = S.identitas, d = S.data, ks = terpilihAcc(), c = cekRambu(), P = S.profil, Id = S.identifikasi;
  const sekolah = I.sekolah || 'sekolah', ta = I.ta || '…';
  const butir = (L) => L.map((x, i) => par(`${i + 1}. ${x}`, { indent: { left: 360, hanging: 360 } }));
  const p = (t, o = {}) => par(t, Object.assign({ after: 80 }, o));
  const std = (kode) => M.PENDEK[M.snp(kode)] || '–';
  const f1 = (n) => fmt(n, 1);
  const judul = (t) => W.judulIsi(t, { halamanBaru: true });
  let hrfN = 0; const hrf = () => 'ABCDEFGHIJKLMN'[hrfN++];
  const sub = (t) => W.subIsi(`${hrf()}. ${t}`);
  const mulai = (t) => { hrfN = 0; return judul(t); };
  const lebel = (x) => `${x.label ? 'berlabel ' + x.label : 'belum berlabel'}${x.skor !== null ? ' (' + skorTampil(x) + ')' : ''}`;
  const sebut = (L, n = 5) => L.slice(0, n).map((x) => `${x.kode} ${x.nama} (${x.label || '–'})`).join('; ') + (L.length > n ? `; dan ${L.length - n} indikator lain` : '');
  const kalimatInd = (x) => { const b = [`${x.kode} ${x.nama} ${lebel(x)}`];
    if (x.ubah !== null && x.lalu) b.push(`${x.ubah < 0 ? 'turun' : x.ubah > 0 ? 'naik' : 'tetap'}${x.ubah ? ' ' + fmt(Math.abs(x.ubah)) + ' poin' : ''} dibanding tahun lalu (${x.lalu})`);
    if (x.kab) b.push(`peringkat kabupaten/kota ${NAMA_TINGKAT[x.kab]}`);
    return b.join('; ') + '.'; };
  const angkaT = (k) => { const R = S.rencana[k.id], t = M.cekTarget(indDari(k.kodeI), R.targetAngka, pesertaAN()); return String(R.targetAngka || '').trim() ? `${R.targetAngka}${t && t.tingkat === 'tinggi' ? ' (di atas saran; lihat alasan)' : ''}` : '–'; };
  const biayaR = (R) => (R.arkas || []).reduce((s, a) => s + num(a.jumlah) * num(a.harga), 0);
  const ev = Id.evaluasi.filter((v) => String(v.program).trim());
  const hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const pp = perluPerhatian(), turun = palingTurun(), kuat = sudahBaik(), peta = petaSNP();
  const tanggal = `${I.tempat || '……'}, ${I.tanggal || '……………… 20…'}`;

  /* ---- sampul ---- */
  const sampul = [
    ...(S.demo ? [tengah('CONTOH DENGAN DATA FIKTIF, BUKAN DOKUMEN SEKOLAH MANA PUN', { bold: true, size: 20 })] : []),
    ...Array.from({ length: 6 }, () => kosongP()),
    tengah('RENCANA KERJA TAHUNAN', { bold: true, size: 36 }), tengah('(RKT)', { bold: true, size: 32 }), tengah('RENCANA KERJA JANGKA PENDEK', { bold: true, size: 24, after: 240 }),
    tengah('TAHUN AJARAN ' + ta, { bold: true, size: 28 }), ...Array.from({ length: 6 }, () => kosongP()),
    tengah(sekolah.toUpperCase(), { bold: true, size: 32 }), tengah('NPSN: ' + (I.npsn || '…'), { size: 24 }), tengah(I.alamat || '', { size: 22 }),
    ...Array.from({ length: 6 }, () => kosongP()),
    tengah((I.pemerintah || '').toUpperCase(), { bold: true, size: 24 }), tengah('TAHUN ' + (/^(\d{4})/.exec(ta) || ['', '…'])[1], { bold: true, size: 24 }),
  ];

  /* ---- kop, kata pengantar, daftar isi ---- */
  const isi = [...await W.kop(),
    tengah('RENCANA KERJA TAHUNAN', { bold: true }), tengah('(RENCANA KERJA JANGKA PENDEK)', { bold: true }),
    tengah('TAHUN AJARAN ' + ta, { bold: true }), tengah('NPSN: ' + (I.npsn || '…'), { after: 200 }),
    W.babIsi('KATA PENGANTAR', { halamanBaru: false }),
    p(`Puji syukur kami panjatkan ke hadirat Tuhan Yang Maha Esa, karena atas rahmat-Nya Rencana Kerja Tahunan (RKT) ${sekolah} tahun ajaran ${ta} dapat diselesaikan.`),
    p(`RKT ini disusun dari evaluasi diri sekolah, terutama data Rapor Pendidikan tahun ${d.tahun || '…'}, refleksi bersama warga sekolah, dan evaluasi program tahun lalu. Isinya bukan sekadar daftar kegiatan dan angka, tetapi alur berpikir yang utuh: kondisi saat ini, tantangan nyata, akar masalah, sasaran, langkah pemecahan, rincian kegiatan dan anggaran, sampai cara memantau dan mengendalikannya.`),
    p('Terima kasih kami sampaikan kepada pendidik, tenaga kependidikan, komite sekolah, dan semua pihak yang telah memberikan data, gagasan, dan waktu. Semoga RKT ini menjadi pegangan bersama untuk meningkatkan mutu pembelajaran dan hasil belajar murid.'),
    kosongP(), W.ttd([[{ t: '' }], W.blokTtd([tanggal], 'Kepala Sekolah', I.ks, I.nipks)]),
    W.babIsi('DAFTAR ISI'),
  ];
  const badan = [];
  const tambah = (...x) => badan.push(...x);

  /* I */
  tambah(mulai('I. PENDAHULUAN'), sub('Latar belakang'),
    p('Permendikdasmen 26/2025 tentang Standar Pengelolaan menetapkan bahwa perencanaan kegiatan pendidikan dituangkan dalam rencana kerja satuan pendidikan, yang terdiri atas rencana kerja jangka menengah 4 tahun dan rencana kerja jangka pendek 1 tahun (Pasal 5 ayat (1) dan (2)). Rencana kerja tahunan (RKT) merupakan penjabaran rinci dari rencana kerja jangka menengah (Pasal 5 ayat (4)).'),
    p('Perencanaan bertujuan meningkatkan kualitas proses pembelajaran dan hasil belajar murid secara berkelanjutan, dan disusun berdasarkan evaluasi diri yang meliputi data kualitas pengelolaan, proses pembelajaran, dan hasil belajar murid (Pasal 4 ayat (1) dan (3)). Karena itu RKT ini berangkat dari data, bukan dari kebiasaan tahun-tahun sebelumnya.'),
    ...(S.narasi || narasiTemplat()).split(/\n+/).filter((x) => x.trim()).map((x) => p(x)),
    sub('Dasar'), ...butir([...DASAR, `Rencana Kerja Jangka Menengah (RKJM) sekolah${S.rkjm.keadaan && periodeRkjm() ? ' periode ' + periodeRkjm() : ''}.`, `Rapor Pendidikan tahun ${d.tahun}${d.diperbarui ? ' (' + d.diperbarui + ')' : ''}.`]),
    sub('Tujuan'), p('Rencana kerja ini menetapkan sasaran mutu dan program prioritas satu tahun ajaran, menjadi dasar penyusunan Rencana Kegiatan dan Anggaran Sekolah (RKAS), serta menjadi acuan pemantauan, evaluasi, dan pengendalian oleh tim penjaminan mutu sekolah. Secara rinci, RKT ini bertujuan:'),
    ...butir(['menetapkan prioritas perbaikan berdasarkan data Rapor Pendidikan dan refleksi warga sekolah;', 'menetapkan sasaran hasil dan target proses yang dapat dipantau setiap bulan;', 'menetapkan langkah pemecahan, rincian kegiatan, penanggung jawab, waktu, dan anggaran;', 'menjadi dasar penyusunan RKAS dan pengisian ARKAS;', 'menjadi pegangan tim penjaminan mutu dalam evaluasi dan pengendalian.']),
    sub('Kaitan dengan sistem penjaminan mutu internal'),
    p('Penyusunan RKT ini adalah bagian dari siklus penjaminan mutu internal sekolah (Permendikdasmen 21/2026 Pasal 8) yang dilaksanakan oleh tim penjaminan mutu (Pasal 11). Tahapan siklus dan letaknya dalam dokumen ini:', { after: 60 }),
    tabel(['Tahap siklus', 'Isi dalam dokumen ini'], [['1. Menetapkan standar', 'Standar Nasional Pendidikan sebagai acuan (bagian I.B)'], ['2. Memetakan mutu', 'Pemetaan mutu per 8 standar dari Rapor Pendidikan dan evaluasi tahun lalu (bagian III)'], ['3. Merencanakan', 'Tantangan, sasaran, langkah pemecahan, program dan anggaran (bagian IV–VIII)'], ['4. Melaksanakan', 'Jadwal dan penanggung jawab tiap rincian kegiatan (bagian VIII)'], ['5. Mengevaluasi', 'Target proses yang dicek setiap bulan (bagian IX)'], ['6. Mengendalikan', 'Tindakan korektif, preventif, atau pemeliharaan (bagian IX)']], [3000, LEBAR - 3000]));
  hrfN++; tambah(...bagianRkjm(Object.assign({}, W, { sub: W.subIsi })));
  tambah(sub('Manfaat'), ...butir(['Bagi murid: mendapat layanan belajar yang lebih sesuai dengan kebutuhannya.', 'Bagi pendidik: memiliki arah perbaikan pembelajaran yang jelas dan terukur.', 'Bagi kepala sekolah: memiliki pedoman pengambilan keputusan dan penggunaan anggaran.', 'Bagi komite dan orang tua: dapat mengetahui, mendukung, dan memantau program sekolah.', 'Bagi pengawas dan dinas: memiliki bahan pembinaan yang berbasis data sekolah.']),
    sub('Sistematika'), p('Dokumen ini disusun dalam sepuluh bagian:'),
    ...butir(['Pendahuluan', 'Analisis lingkungan operasional sekolah', 'Analisis pendidikan saat ini', 'Analisis pendidikan satu tahun ke depan', 'Tantangan nyata', 'Sasaran (tujuan situasional)', 'Alternatif langkah pemecahan', 'Rencana program dan kegiatan', 'Evaluasi dan pengendalian', 'Pengesahan']));

  /* II */
  const guruN = guru(), murid = num(P.murid), al = num(P.alokasi);
  tambah(mulai('II. ANALISIS LINGKUNGAN OPERASIONAL SEKOLAH'),
    p('Bagian ini menggambarkan keadaan sekolah yang menjadi batas dan modal pelaksanaan program: jumlah murid, pendidik, tenaga kependidikan, anggaran, dan karakteristik lingkungan.'),
    sub('Profil sekolah'),
    tabel(['Uraian', 'Keterangan'], [['Status / letak', `${P.status} / ${P.lokasi}`], ['Jumlah murid / rombel', `${P.murid || '…'} murid / ${P.rombel || '…'} rombel`], ['Guru ASN / non-ASN', `${P.guruAsn || 0} / ${P.guruNon || 0} orang`], ['Tenaga kependidikan', `${P.tendik || 0} orang`], ['Murid berkebutuhan khusus', `${P.abk || 0} orang`], ['Alokasi BOS Reguler', P.alokasi ? rp(P.alokasi) + (P.alokasiOto ? ` (perkiraan: ${P.murid} murid × ${rp(satuanBos())}; menunggu penetapan resmi)` : '') : '…'], ...(P.catatan ? [['Karakteristik', P.catatan]] : [])], [3200, LEBAR - 3200]),
    sub('Uraian kondisi'),
    p(`${sekolah} berstatus ${String(P.status || '').toLowerCase()} dan berada di wilayah ${String(P.lokasi || '').toLowerCase()}, dengan ${P.murid || '…'} murid dalam ${P.rombel || '…'} rombongan belajar${murid && num(P.rombel) ? ` (rata-rata ${f1(murid / num(P.rombel))} murid per rombel)` : ''}. Sekolah didukung ${guruN} pendidik (${P.guruAsn || 0} ASN dan ${P.guruNon || 0} non-ASN) dan ${P.tendik || 0} tenaga kependidikan${murid && guruN ? `, sehingga satu pendidik rata-rata melayani sekitar ${f1(murid / guruN)} murid` : ''}.`),
    p(num(P.abk) ? `Terdapat ${P.abk} murid berkebutuhan khusus. Program pembelajaran perlu memberi akomodasi yang sesuai, misalnya penyesuaian tugas, waktu, dan pendampingan.` : 'Sekolah tidak mencatat murid berkebutuhan khusus. Bila kelak ada, program pembelajaran perlu memberi akomodasi yang sesuai.'),
    p(al ? `Alokasi BOS Reguler tahun ini ${P.alokasiOto ? "diperkirakan " : ""}sebesar ${rp(al)}${murid ? `, atau sekitar ${rp(Math.round(al / murid))} per murid` : ''}. Anggaran ini menjadi batas utama program; kegiatan prioritas diusahakan murah dan langsung menyasar akar masalah.` : 'Alokasi BOS Reguler belum diisi; besarnya perlu dicantumkan agar kelayakan anggaran program dapat diperiksa.'),
    ...(P.catatan ? [p(`Karakteristik lingkungan yang perlu diperhatikan: ${P.catatan}`)] : []),
    sub('Data yang dipakai'), p('Penyusunan RKT ini memakai data berikut:'), ...butir(['Rapor Pendidikan ' + d.tahun, ...SUMBER_MANDIRI.filter(([k]) => Id.sumber[k]).map(([, t]) => t)]));
  const svBaris = window.RKT_SURVEI ? RKT_SURVEI.barisWord() : [];
  if (svBaris.length) tambah(sub('Hasil umpan balik warga sekolah'),
    p('Sekolah mengumpulkan umpan balik murid, orang tua, dan guru melalui survei singkat tanpa nama. Persentase menunjukkan pengisi yang memberi jawaban baik; butir di bawah 60% ditandai perlu perhatian dan dipakai sebagai bukti akar masalah.', { after: 60 }),
    tabel(['Kelompok (pengisi)', 'Butir', 'Indikator', 'Jawaban baik', 'Keterangan'], svBaris, [1500, 4238, 1100, 1300, 1500]));

  /* III */
  const A1 = indDari('A.1'), A2 = indDari('A.2');
  tambah(mulai('III. ANALISIS PENDIDIKAN SAAT INI'),
    p(`Dari ${d.ind.length} indikator Rapor Pendidikan tahun ${d.tahun} yang terbaca, ${hit.Kurang} berlabel Kurang, ${hit.Sedang} berlabel Sedang, dan ${hit.Baik} berlabel Baik. Label dibaca lebih dulu daripada angka, karena batas setiap indikator berbeda.`),
    sub('Pemetaan mutu per 8 Standar Nasional Pendidikan'),
    p('Indikator Rapor Pendidikan dikelompokkan ke standar yang paling dekat; aspek input, proses, dan output mengikuti Kepmendikdasmen 63/2026.', { after: 60 }),
    tabel(['Standar', 'Aspek', 'Jumlah', 'Kurang', 'Sedang', 'Baik', 'Perlu perhatian'], peta.map((r) => ['Standar ' + r.nama, r.aspek || '–', String(r.n), String(r.kurang.length), String(r.sedang.length), String(r.baik.length), r.n ? sebutKode([...r.kurang, ...r.sedang], 8) || '–' : 'tidak ada indikator Rapor; dievaluasi dengan data sekolah']), [2400, 850, 850, 900, 900, 700, 3038]),
    p('Uraian setiap standar:', { before: 80 }),
    ...peta.flatMap((r, i) => [par(`${i + 1}. Standar ${r.nama}`, { bold: true, before: 60, keepNext: true }),
      p(!r.n ? 'Tidak ada indikator Rapor yang langsung mewakili standar ini. Mutunya dievaluasi dengan data sekolah sendiri, misalnya dokumen, hasil observasi, dan catatan pelaksanaan.'
        : `Standar ini diwakili ${r.n} indikator: ${r.kurang.length} Kurang, ${r.sedang.length} Sedang, dan ${r.baik.length} Baik.${r.kurang.length + r.sedang.length ? ' Yang perlu perhatian: ' + sebut([...r.kurang, ...r.sedang]) + '.' : ' Seluruh indikatornya sudah berlabel Baik dan perlu dipertahankan.'}${r.baik.length && r.kurang.length + r.sedang.length ? ' Yang sudah baik antara lain ' + sebut(r.baik, 3) + '.' : ''}`, { indent: { left: 360 } })]));
  const prop = ['A.1', 'A.2'].filter((k) => d.proporsi && d.proporsi[k] && indDari(k));
  if (A1 || A2) {
    tambah(sub('Kemampuan literasi dan numerasi murid'), ...[A1, A2].filter(Boolean).map((x) => p(kalimatInd(x))));
    prop.forEach((k) => { const L = d.proporsi[k], x = indDari(k), bawah = L.filter((q) => /dasar|intervensi/i.test(q.tingkat)).reduce((a, q) => a + (q.nilai || 0), 0);
      tambah(par('Sebaran ' + x.nama.toLowerCase(), { bold: true, keepNext: true }), tabel(['Tingkat kemampuan', 'Persentase murid'], L.map((q) => [q.tingkat, q.teks || '–']), [5000, LEBAR - 5000]),
        p(`Sebanyak ${fmt(bawah)}% murid masih berada pada tingkat Dasar atau Perlu Intervensi Khusus untuk ${x.nama.toLowerCase()}. Murid pada kelompok ini memerlukan pendampingan yang lebih intensif.`, { before: 60 })); });
  }
  tambah(sub('Indikator yang perlu perhatian'),
    p(pp.length ? `Terdapat ${pp.length} indikator yang perlu perhatian, diurutkan dari label Kurang, lalu Sedang, lalu peringkat kabupaten/kota yang bawah. Yang paling mendesak: ${sebut(pp, 4)}.` : 'Tidak ada indikator yang berlabel Kurang atau Sedang.'),
    tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Skor', 'Perubahan', 'Peringkat kab/kota'], pp.map((x) => [x.kode, x.nama, std(x.kode), x.label || '–', skorTampil(x), ubahTampil(x), x.kab ? NAMA_TINGKAT[x.kab] : '–']), [1000, 2138, 1250, 1000, 800, 1700, 1750]),
    sub('Indikator yang paling turun'),
    tabel(['Kode', 'Indikator', 'Standar', 'Tahun lalu', 'Sekarang', 'Perubahan'], turun.map((x) => [x.kode, x.nama, std(x.kode), x.lalu, skorTampil(x), fmt(x.ubah)]), [1000, 3538, 1100, 1300, 1300, 1400]),
    p(turun.length ? `Penurunan terbesar terjadi pada ${sebut(turun, 3)}. Penurunan ini perlu ditelusuri penyebabnya, misalnya perubahan guru, cara mengajar, atau kebiasaan murid, sebelum menetapkan program.` : 'Tidak ada indikator yang turun dibanding tahun lalu.', { before: 60 }),
    sub('Kekuatan sekolah'),
    p(kuat.length ? `Sekolah memiliki ${kuat.length} indikator yang sudah baik dan berperingkat atas di kabupaten/kota. Kekuatan ini menjadi modal pelaksanaan program dan perlu dipertahankan.` : 'Belum ada indikator yang menonjol di kabupaten/kota; kekuatan sekolah digali dari hasil diskusi warga sekolah.'),
    tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Peringkat kab/kota'], kuat.map((x) => [x.kode, x.nama, std(x.kode), x.label, NAMA_TINGKAT[x.kab]]), [1000, 3838, 1100, 1200, 2500]));
  if (dataKosong().length) tambah(sub('Data yang belum tersedia dan perlu dilengkapi'), p('Indikator berikut belum memiliki data di Rapor sehingga perlu dilengkapi dari sumber lain:'), tabel(['Kode', 'Indikator', 'Sumber data'], dataKosong().map((x) => [x.kode, x.nama, x.sumber]), [1000, 4638, 4000]));
  tambah(sub('Hasil diskusi warga sekolah'),
    p('Data Rapor dibahas bersama pendidik, tenaga kependidikan, dan komite dengan tiga pertanyaan pemantik. Hasilnya:'),
    tabel(['Pertanyaan pemantik', 'Hasil diskusi'], [['Kinerja yang sudah berjalan baik', Id.baik || '–'], ['Kinerja yang perlu penguatan', Id.penguatan || '–'], ['Penyebab dari kegiatan tahun lalu', Id.penyebab || '–']], [3200, LEBAR - 3200]),
    sub('Evaluasi program tahun lalu'),
    ...(ev.length ? [p(`Sebanyak ${ev.length} program tahun lalu dievaluasi untuk melihat apa yang berhasil, apa yang belum, dan sebabnya. Hasil evaluasi ini menjadi bahan penentuan prioritas tahun ini.`), tabel(['Program/kegiatan', 'Target', 'Capaian', 'Sebab utama', 'Tindak lanjut'], ev.map((v) => [v.program, v.target || '–', v.capaian, v.sebab || '–', v.lanjut]), [2400, 1700, 1100, 3138, 1300])]
      : [p('Belum ada catatan evaluasi program tahun lalu; mulai tahun ini hasil evaluasi bagian IX menjadi bahan evaluasi tahun berikutnya.')]),
    sub('Kesimpulan'),
    p(`Berdasarkan analisis di atas, perbaikan ${sekolah} tahun ini diarahkan pada ${ks.length ? ks.map((k) => k.namaI.toLowerCase()).join(', ') : '…'}, dengan membenahi akar masalah pada proses pembelajaran dan pengelolaan sekolah.${kuat.length ? ' Kekuatan seperti ' + kuat.slice(0, 2).map((x) => x.nama.toLowerCase()).join(' dan ') + ' dimanfaatkan sebagai modal.' : ''}`));

  /* IV */
  tambah(mulai('IV. ANALISIS PENDIDIKAN SATU TAHUN KE DEPAN'),
    p('Bagian ini menggambarkan kondisi yang diharapkan pada akhir tahun ajaran untuk setiap prioritas, sebagai arah perbaikan satu tahun ke depan.', { after: 60 }),
    tabel(['Prioritas', 'Standar', 'Kondisi saat ini', 'Kondisi yang diharapkan'], ks.map((k) => { const R = S.rencana[k.id]; return [namaPrio(k), std(k.kodeI) + (k.kodeA ? ' / akar: ' + std(k.kodeA) : ''), R.baseline, R.hasil]; }), [2600, 1500, 2700, 2838]),
    ...ks.flatMap((k, n) => { const R = S.rencana[k.id], i = indDari(k.kodeI);
      return [par(`Prioritas ${n + 1}: ${k.kodeI} ${k.namaI}`, { bold: true, before: 120, keepNext: true }),
        p(`${i ? 'Saat ini ' + kalimatInd(i) : 'Kondisi saat ini: ' + (R.baseline || '–')} Indikator ini termasuk Standar ${std(k.kodeI)}${k.kodeA ? `, dengan akar masalah pada ${k.kodeA} ${k.namaA} (Standar ${std(k.kodeA)})` : ''}.`),
        p(`Pada akhir tahun ajaran ${ta} diharapkan: ${R.hasil || '…'}`)]; }));

  /* V */
  const dinilai = S.kandidat.filter((k) => total(k) !== null || k.pilih).sort(menurutSkor);
  tambah(mulai('V. TANTANGAN NYATA'),
    p('Tantangan nyata adalah selisih antara kondisi saat ini dan kondisi yang diharapkan. Calon prioritas dinilai bersama dengan skor 1–4: D = dampak pada capaian belajar murid, U = urgensi, S = ketersediaan sumber daya, V = kesesuaian visi-misi.', { after: 60 }),
    sub('Penilaian calon prioritas'),
    tabel(['Indikator', 'Akar masalah', 'D', 'U', 'S', 'V', 'Total', 'Keputusan'], dinilai.map((k) => [k.kodeI + ' ' + k.namaI, k.kodeA ? k.kodeA + ' ' + k.namaA : '–', String(k.d), String(k.u), String(k.s), String(k.v), String(total(k) ?? '–'), k.pilih && k.acc ? 'Prioritas ' + (ks.indexOf(k) + 1) + ' (disetujui kepala sekolah)' : 'Tidak dipilih tahun ini']), [2300, 2300, 450, 450, 450, 450, 700, 2538]),
    p(`Dari ${dinilai.length} calon prioritas yang dinilai, kepala sekolah menyetujui ${ks.length} prioritas. Calon prioritas yang tidak dipilih tahun ini tetap dicatat dan dapat menjadi prioritas tahun berikutnya. Membatasi jumlah prioritas membuat sekolah dapat fokus dan anggaran tidak terpecah.`, { before: 60 }),
    sub('Tantangan dan akar masalah'),
    tabel(['Tantangan (prioritas)', 'Akar masalah', 'Standar akar', 'Bukti yang diperiksa'], ks.map((k) => { const R = S.rencana[k.id]; return [k.kodeI + ' ' + k.namaI, R.akar, k.kodeA ? std(k.kodeA) : '–', R.bukti || '–']; }), [2200, 3638, 1300, 2500]),
    ...ks.flatMap((k, n) => { const R = S.rencana[k.id], a = indDari(k.kodeA);
      return [par(`Tantangan ${n + 1}: ${k.kodeI} ${k.namaI}`, { bold: true, before: 120, keepNext: true }),
        p(`Skor penilaian: dampak ${k.d}, urgensi ${k.u}, sumber daya ${k.s}, dan kesesuaian visi-misi ${k.v} (total ${total(k) ?? '–'}).${a ? ' Akar masalahnya ' + kalimatInd(a) : ''}`),
        p(`Uraian akar masalah: ${R.akar || '…'}`), p(`Untuk memastikan akar masalah ini benar, sekolah memeriksa bukti berikut: ${R.bukti || '… (observasi kelas, wawancara murid/guru, atau dokumen)'}`)]; }));

  /* VI */
  tambah(mulai('VI. SASARAN (TUJUAN SITUASIONAL)'),
    p('Sasaran dirumuskan dalam dua jenis target: target hasil yang dilihat pada Rapor berikutnya, dan target proses yang dicek setiap bulan oleh tim penjaminan mutu.', { after: 60 }),
    tabel(['Prioritas', 'Kondisi awal', 'Target hasil (Rapor berikutnya)', 'Target angka', 'Target proses (bulanan)'], ks.map((k) => { const R = S.rencana[k.id]; return [namaPrio(k), R.baseline, R.hasil, angkaT(k), R.proses]; }), [2000, 2100, 2100, 1138, 2300]),
    p('Target angka disarankan naik 3–10 poin per tahun (skala 0–100): cukup menantang, tetapi masih dapat dicapai dalam satu tahun ajaran.', { before: 60 }),
    ...ks.flatMap((k, n) => { const R = S.rencana[k.id], i = indDari(k.kodeI), sr = i ? M.saranTarget(i.kode, i.skor) : null, t = num(String(R.targetAngka).replace(',', '.'));
      return [par(`Sasaran ${n + 1}: ${k.kodeI} ${k.namaI}`, { bold: true, before: 120, keepNext: true }),
        p(`Target hasil: ${R.hasil || '…'}`),
        p(String(R.targetAngka || '').trim() && i && i.skor !== null ? `Target angka ${R.targetAngka} dari skor awal ${skorTampil(i)}, berarti naik ${fmt(t - i.skor)} poin.${sr ? ` Rentang saran aplikasi ${fmt(sr.bawah)}–${fmt(sr.atas)}.` : ''}` : 'Target angka tidak diisi; ketercapaian dilihat dari target hasil dan target proses.'),
        p(`Target proses yang dicek setiap bulan: ${R.proses || '…'}`)]; }));

  /* VII */
  tambah(mulai('VII. ALTERNATIF LANGKAH PEMECAHAN'),
    p('Untuk setiap prioritas, sekolah menimbang beberapa pilihan langkah, terutama dari inspirasi benahi pada Rapor Pendidikan, lalu memilih langkah yang paling langsung menyasar akar masalah dan sesuai kemampuan sekolah.'));
  ks.forEach((k, n) => {
    const R = S.rencana[k.id], r = rekLengkap(k), L = r ? r.inspirasi : [], pil = L.map((x, j) => `${j + 1}. ${x.pendek}`).join('\n');
    tambah(W.subIsi(`Prioritas ${n + 1}: ${k.kodeI} ${k.namaI}`), tabel(['Unsur', 'Uraian'], [['Akar masalah', R.akar], ['Pilihan yang dipertimbangkan (inspirasi Rapor)', pil || '–'], ['Langkah pemecahan yang dipilih', R.kegiatan]], [2600, LEBAR - 2600]),
      p(`${L.length ? `Dari ${L.length} pilihan yang dipertimbangkan, sekolah` : 'Sekolah'} memilih langkah: ${R.kegiatan || '…'} Langkah ini dipilih karena langsung menyasar akar masalah${k.kodeA ? ' ' + k.kodeA + ' ' + k.namaA : ''}, dapat dilaksanakan dengan sumber daya sekolah, dan hasilnya dapat dipantau setiap bulan melalui target proses.`, { before: 60 }));
  });

  /* VIII */
  const ark = semuaArkas(), cb = cakupanBidang();
  tambah(mulai('VIII. RENCANA PROGRAM DAN KEGIATAN'),
    p('Langkah pemecahan dijabarkan menjadi rincian kegiatan yang memuat aspek, standar, waktu, penanggung jawab, dan biaya. Rincian ini menjadi dasar penyusunan RKAS dan pengisian ARKAS.'),
    sub('Rincian kegiatan'));
  ks.forEach((k, n) => {
    const R = S.rencana[k.id], pj = [...new Set(R.impl.map((m) => String(m.pj || '').trim()).filter(Boolean))], b = biayaR(R);
    tambah(par(`Prioritas ${n + 1}: ${namaPrio(k)}. Kegiatan benahi: ${R.kegiatan}`, { bold: true, before: 80, after: 40, align: D.AlignmentType.LEFT, keepNext: true }),
      p(`Kegiatan ini terdiri atas ${R.impl.length} rincian${pj.length ? ' dengan penanggung jawab ' + pj.join(', ') : ''}. ${b ? 'Perkiraan biaya dari BOSP sebesar ' + rp(b) + '.' : 'Kegiatan ini dilaksanakan tanpa biaya BOSP.'}`),
      tabel(['No', 'Rincian implementasi', 'Aspek', 'Standar', 'Waktu', 'Penanggung jawab', 'Biaya'], R.impl.map((m, j) => [String(j + 1), m.uraian, m.aspek, M.PENDEK[M.snpRincian(m, k.kodeA)], m.waktu, m.pj, m.biaya]), [520, 3018, 1400, 1100, 1200, 1600, 800]));
  });
  tambah(sub('Rancangan anggaran (Lembar ARKAS)'));
  if (ark.length) tambah(p(`Seluruh kegiatan prioritas memerlukan anggaran ${rp(c.totPrioritas)}${c.persenPrioritas !== null ? `, atau ${fmt(c.persenPrioritas * 100, 1)}% dari alokasi BOS Reguler` : ''}, yang terbagi dalam ${ark.length} baris belanja. ${ks.map((k, n) => `Prioritas ${n + 1}: ${rp(biayaR(S.rencana[k.id]))}`).join('; ')}. Kode di depan nama kegiatan ARKAS dan kode rekening di bawah uraian mengikuti referensi ARKAS BOS Reguler 2026; cocokkan kembali saat diinput di aplikasi ARKAS.`),
    tabel(['No', 'Kegiatan ARKAS', 'Uraian', 'Bulan', 'Volume', 'Harga satuan (Rp)', 'Total (Rp)'], [...ark.map((x, j) => [String(j + 1), (kodeArkas(x.a.padanan) ? kodeArkas(x.a.padanan) + ' ' : '') + x.a.padanan, x.a.uraian + (rekening(x.a) ? `\nRek. ${rekening(x.a)}` : ''), x.a.bulan, `${fmt(num(x.a.jumlah), 0)} ${x.a.satuan}`, fmt(num(x.a.harga), 0), fmt(num(x.a.jumlah) * num(x.a.harga), 0)]), ['', 'JUMLAH', '', '', '', '', fmt(c.totPrioritas, 0)]], [520, 2100, 2080, 1000, 1200, 1300, 1438]));
  else tambah(p('Seluruh kegiatan prioritas dilaksanakan tanpa biaya BOSP.'));
  const belum = c.hasil.filter((h) => h.ok === false), kosongR = c.hasil.filter((h) => h.ok === null);
  tambah(sub('Cek rambu BOS Reguler (Permendikdasmen 8/2026)'),
    p(`Rencana belanja sekolah diperiksa terhadap rambu penggunaan BOS Reguler. ${belum.length ? 'Yang perlu disesuaikan: ' + belum.map((h) => h.nama.toLowerCase()).join(', ') + '.' : kosongR.length === c.hasil.length ? 'Angka rambu belum diisi, sehingga perlu diperiksa saat penyusunan RKAS.' : 'Rambu yang sudah diisi telah sesuai.'}`),
    tabel(['Rambu', '% dari alokasi', 'Batas', 'Status'], c.hasil.map((h) => [h.nama, h.persen === null ? 'belum diisi' : fmt(h.persen * 100, 1) + '%', h.teks + ', ' + h.dasar, h.ok === null ? 'belum diisi' : h.ok ? 'sesuai' : 'perlu disesuaikan']), [3000, 1600, 3238, 1800]));
  if (c.kata.length || c.hargaContoh) tambah(par('Catatan untuk dibahas:', { bold: true, before: 80 }), ...c.kata.map((m) => par('• ' + m)), ...(c.hargaContoh ? [par(`• ${c.hargaContoh} baris anggaran masih memakai harga contoh dan perlu disesuaikan dengan SSH kabupaten/kota.`)] : []));
  const bidKosong = M.BIDANG.filter(([kk]) => !cb[kk].length).map(([, nama]) => nama.split(' (')[0].toLowerCase());
  tambah(sub('Cakupan bidang perencanaan (Permendikdasmen 26/2025 Pasal 6)'),
    p(`Perencanaan sekolah mencakup empat bidang: kurikulum dan pembelajaran, tenaga kependidikan, sarana dan prasarana, serta penganggaran. ${bidKosong.length ? 'Bidang yang belum memiliki kegiatan khusus tahun ini: ' + bidKosong.join(', ') + '.' : 'Keempat bidang sudah tercakup oleh kegiatan prioritas.'}`),
    tabel(['Bidang', 'Kegiatan yang mencakup'], M.BIDANG.map(([kk, nama]) => [nama, cb[kk].length ? cb[kk].join('\n') : 'Belum ada kegiatan khusus tahun ini']), [3000, LEBAR - 3000]));

  /* IX */
  tambah(mulai('IX. EVALUASI DAN PENGENDALIAN'),
    p('Tim penjaminan mutu sekolah bersama komite mengevaluasi pelaksanaan setiap akhir bulan dengan memakai target proses, lalu melakukan pengendalian berupa tindakan korektif, preventif, atau pemeliharaan (Permendikdasmen 21/2026 Pasal 8 ayat (8)). Rencana juga disesuaikan bila terjadi perubahan jumlah atau karakteristik murid, dinamika pembelajaran, anggaran, atau umpan balik murid, orang tua, dan pihak luar. Hasil evaluasi akhir tahun menjadi bahan evaluasi program tahun lalu pada RKT berikutnya.'),
    sub('Mekanisme'), ...butir(['Setiap akhir bulan, penanggung jawab kegiatan melaporkan pelaksanaan dan bukti kepada tim penjaminan mutu.', 'Tim penjaminan mutu membandingkan pelaksanaan dengan target proses bulan itu.', 'Bila belum tercapai, sebabnya dibahas dalam rapat refleksi lalu ditetapkan tindakan korektif.', 'Bila tercapai, praktiknya dipertahankan dan dibakukan (pemeliharaan).', 'Risiko yang mungkin muncul diantisipasi lebih awal (preventif).', 'Pada akhir semester dan akhir tahun, hasil dibandingkan dengan target hasil dan dilaporkan kepada komite.']),
    sub('Pembagian peran'),
    tabel(['Pihak', 'Peran'], [['Kepala sekolah', 'Memimpin pelaksanaan, menyetujui penyesuaian, dan melaporkan kepada komite dan dinas.'], ['Tim penjaminan mutu', 'Mengumpulkan data bulanan, mengevaluasi, dan mengusulkan tindakan pengendalian.'], ['Pendidik', 'Melaksanakan kegiatan di kelas, mencatat perkembangan murid, dan mengikuti rapat refleksi.'], ['Komite sekolah', 'Ikut memantau, memberi masukan, dan mendukung pelaksanaan.'], ['Pengawas sekolah', 'Membina dan memberi umpan balik atas pelaksanaan RKT.']], [3000, LEBAR - 3000]),
    sub('Target yang dievaluasi'),
    tabel(['Prioritas', 'Yang dievaluasi (target proses)', 'Korektif / pemeliharaan', 'Preventif (risiko dan antisipasi)'], ks.map((k) => { const R = S.rencana[k.id]; return [namaPrio(k), R.proses, M.KOREKTIF + '\n' + M.PEMELIHARAAN, R.risiko || '–']; }), [2100, 2600, 2638, 2300]),
    sub('Lembar catatan evaluasi bulanan'),
    tabel(['Bulan', 'Prioritas', 'Tercapai?', 'Sebab bila belum', 'Tindakan (korektif, preventif, pemeliharaan)'], [...BULAN.slice(6), ...BULAN.slice(0, 6)].map((b) => [b, '', '', '', '']), [1200, 2200, 1100, 2400, 2738], { tinggi: 420 }));

  /* X */
  tambah(mulai('X. PENGESAHAN'),
    p(`Rencana Kerja Tahunan ini menjadi pegangan bersama warga ${sekolah} selama tahun ajaran ${ta}. Keberhasilannya bergantung pada kesungguhan semua pihak dalam melaksanakan, memantau, dan memperbaiki program setiap bulan.`),
    p('Rencana kerja ini disusun bersama komite sekolah dan ditetapkan oleh kepala sekolah.', { after: 120 }),
    W.ttd([W.blokTtd(['Menyetujui,'], 'Ketua Komite Sekolah', I.komite), W.blokTtd([tanggal], 'Kepala Sekolah', I.ks, I.nipks)]));
  if (I.pengawas) tambah(kosongP(), W.ttd([W.blokTtd(['Mengetahui,'], 'Pengawas Sekolah', I.pengawas, I.nippengawas)]));

  /* Lampiran */
  tambah(W.babIsi('LAMPIRAN\nDAFTAR INDIKATOR RAPOR PENDIDIKAN ' + d.tahun),
    tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Skor', 'Perubahan'], d.ind.filter((x) => !/\.skor$/.test(x.kode)).map((x) => [x.kode, x.nama, std(x.kode), x.label || '–', skorTampil(x), x.ubah === null ? '–' : x.ubahTeks]), [1000, 3538, 1400, 1100, 1300, 1300]));

  unduh(await D.Packer.toBlob(W.dokumen([sampul, [...isi, ...W.daftarIsi(), ...badan]], 'Rencana Kerja Tahunan')), `RKT ${I.sekolah || 'Sekolah'} ${String(I.ta || '').replace('/', '-')}.docx`);
}
async function unduhExcel() {
  const XLSX = await pustakaXlsx(), I = S.identitas, ks = terpilihAcc();
  const rkjp = [['LEMBAR RENCANA KERJA JANGKA PENDEK (RKJP)'], [], [], [], [], [], ['Nama Satuan', I.sekolah], ['NPSN', I.npsn], [], ['No', 'Identifikasi', 'Akar Masalah', 'Kegiatan Benahi', 'Penjelasan Implementasi Kegiatan', 'Apakah Kegiatan Membutuhkan Biaya?', 'Aspek', 'Waktu', 'Penanggung Jawab']];
  ks.forEach((k, n) => { const R = S.rencana[k.id]; (R.impl.length ? R.impl : [{}]).forEach((m, j) => rkjp.push([j ? '' : n + 1, j ? '' : k.kodeI + ' ' + k.namaI, j ? '' : R.akar, j ? '' : R.kegiatan, m.uraian || '', m.biaya || '', m.aspek || '', m.waktu || '', m.pj || ''])); });
  const ark = [['LEMBAR KERJA RANCANGAN ARKAS'], [], [], [], [], [], ['No', 'Kegiatan Benahi', 'Penjelasan Implementasi Kegiatan', 'Kegiatan ARKAS', 'Uraian Kegiatan ARKAS', 'Bulan Dianggarkan', 'Jumlah', 'Satuan', 'Harga Satuan', 'Total', 'Kode Kegiatan ARKAS', 'Kode Rekening Belanja', 'Nama Rekening']];
  ark[2] = ['Kolom K: kode kegiatan menurut referensi ARKAS BOS Reguler 2026, diisi bila nama padanan cocok. Kolom L–M: kode rekening belanja (pilihan bendahara atau saran otomatis dari uraian). Bila kosong, cari di aplikasi ARKAS. Tetap cocokkan sebelum diinput.'];
  let no = 0; semuaArkas().forEach(({ R, a }) => { no++; const r = ark.length + 1; ark.push([no, R.kegiatan, (R.impl[+a.impl] || {}).uraian || '', a.padanan, a.uraian, a.bulan, num(a.jumlah), a.satuan, num(a.harga), { f: `G${r}*I${r}` }, kodeArkas(a.padanan), rekening(a), namaRek(rekening(a))]); });
  if (no) ark.push(['', '', '', '', '', '', '', '', 'Jumlah', { f: `SUM(J8:J${ark.length})` }]);
  const tgt = [['TARGET, EVALUASI, DAN PENGENDALIAN'], [], ['No', 'Prioritas', 'Kondisi awal', 'Target hasil', 'Target angka', 'Target proses (bulanan)', 'Risiko dan antisipasi', ...BULAN.slice(6), ...BULAN.slice(0, 6)]];
  ks.forEach((k, n) => { const R = S.rencana[k.id]; tgt.push([n + 1, namaPrio(k), R.baseline, R.hasil, R.targetAngka || '', R.proses, R.risiko || '']); });
  const wb = XLSX.utils.book_new();
  const w1 = XLSX.utils.aoa_to_sheet(rkjp); w1['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 40 }, { wch: 40 }, { wch: 55 }, { wch: 12 }, { wch: 22 }, { wch: 18 }, { wch: 22 }];
  const w2 = XLSX.utils.aoa_to_sheet(ark); w2['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 45 }, { wch: 40 }, { wch: 35 }, { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 19 }, { wch: 40 }];
  const w3 = XLSX.utils.aoa_to_sheet(tgt); w3['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 35 }, { wch: 35 }, { wch: 10 }, { wch: 45 }, { wch: 40 }, ...BULAN.map(() => ({ wch: 10 }))];
  XLSX.utils.book_append_sheet(wb, w1, '3. LEMBAR KERJA RKJP'); XLSX.utils.book_append_sheet(wb, w2, '4. LEMBAR KERJA ARKAS'); XLSX.utils.book_append_sheet(wb, w3, '5. TARGET DAN PEMANTAUAN');
  const namaXlsx = `RKJP-ARKAS ${I.sekolah || 'Sekolah'}.xlsx`.replace(/[\\/:*?"<>|]/g, '-');
  if (window.RKT_TANGKAP) { window.RKT_TANGKAP(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), namaXlsx); return; }
  XLSX.writeFile(wb, namaXlsx);
}
// RKT_TANGKAP: kait penangkap unduhan, dipakai uji (rkt/uji/kait.js); tidak ada di pemakaian biasa.
function unduh(blob, nama) { if (window.RKT_TANGKAP) { window.RKT_TANGKAP(blob, nama); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama.replace(/[\\/:*?"<>|\u2013\u2014]/g, '-'); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

/* Dipakai berkas penyerta (penyerta.js) */
window.RKT = { caraIsi, gambarUnggah, contohIsi, DASAR, palingNaik, dataKosong, rekLengkap, cekRambu, MAKS_PRIORITAS, terpilihAccRkjm: () => terpilihAcc().map((k) => ({ k, tujuan: tujuanDari(k) })), indDari, petaSNP, perluPerhatian, palingTurun, sudahBaik, skorTampil, lbl, NAMA_TINGKAT, tujuanRkjm, periodeRkjm, terpilih, gambarPrioritas, gambarUnduh, navigasi, kosongRkjm: () => kosong().rkjm, demo: () => !!S.demo, S: () => S, simpan, esc, lipat, rp, num, fmt, kontak, terpilihAcc, rencana: (id) => S.rencana[id], pustakaDocx, alatWord, unduh, jalankanUnduh, muatUlang, bolehAcc, kunci: SIMPAN, bisaUnduh, guru, ptk, semuaArkas, cekRambu };

/* ---------------- awal ---------------- */
function muatUlang() { S = muat() || kosong(); if (S.data && syarat(S.aktif)) S.aktif = 'p1'; gambar(); document.dispatchEvent(new CustomEvent('rkt-unduh-digambar')); }
function gambar() {
  pitaDemo(); navigasi(); gambarUnggah();
  if (S.data) { gambarRingkasan(); gambarPrioritas(); gambarRambu(); gambarRencana(); gambarUnduh(); }
  document.dispatchEvent(new CustomEvent('rkt-digambar'));
}
$('#berkas').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) terimaBerkas(f); e.target.value = ''; });
const area = $('#unggah-area');
['dragover', 'dragenter'].forEach((t) => area.addEventListener(t, (e) => { e.preventDefault(); area.classList.add('seret'); }));
['dragleave', 'drop'].forEach((t) => area.addEventListener(t, (e) => { e.preventDefault(); area.classList.remove('seret'); }));
area.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) terimaBerkas(f); });
$('#profil').addEventListener('input', ubahProfil);
$('#profil').addEventListener('change', ubahProfil);
document.addEventListener('click', (e) => { if (e.target.id === 'pindah-ke-akun') { const b = document.querySelector('[data-akun-pilih]'); if (b) b.click(); } });
$('#profil').addEventListener('click', (e) => { if (e.target.closest('[data-isi-profil]')) { const t = $('#p-catatan'); if (t.value.trim() && t.value.trim() !== CONTOH_CATATAN && !confirm('Kotak ini sudah berisi. Ganti dengan contoh?')) return; t.value = CONTOH_CATATAN; S.profil.catatan = t.value; simpan(); t.focus(); } });
document.addEventListener('click', (e) => { if (e.target.id === 'coba-contoh' || e.target.id === 'coba-contoh-2') { if (!S.data || S.demo || confirm('Pekerjaan sekolah Anda akan disimpan dulu, lalu data contoh dimuat. Pekerjaan bisa dikembalikan dengan tombol "Keluar dari data contoh". Lanjutkan?')) cobaContoh(); } if (e.target.id === 'keluar-contoh') keluarContoh(); });
/* ---------------- 🚪 Selesai (hanya mode tanpa akun) ---------------- */
(function () {
  const dlg = $('#selesai-dialog'); if (!dlg) return;
  const akun = window.RKT_AKUN && RKT_AKUN.aktif;
  $$('[data-selesai]').forEach((b) => { b.hidden = !!akun; });
  if (akun) return;
  const adaGerbang = !!$('#pilih-cara') && typeof RKT_API !== 'undefined' && !!RKT_API;
  const KUNCI_AI = ['gemini-kunci', 'gemini-kunci-2', 'gemini-habis-1', 'gemini-habis-2', 'rkt-ai-lewati'];
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-selesai]')) { $('#sl-sudah').checked = false; $('[data-sl="hapus"]').disabled = true; $('#sl-opsi-awal').hidden = !adaGerbang; dlg.showModal(); return; }
    const t = e.target.closest('[data-sl]'); if (!t) return; const a = t.dataset.sl;
    if (a === 'batal') { dlg.close(); return; }
    if (a === 'simpan') { if (!simpanSekarang()) return; dlg.close(); location.href = '../'; return; }
    if (a === 'awal') { if (!simpanSekarang()) return; ls.del('rkt-cara'); location.href = location.pathname; return; }
    if (a === 'hapus') {
      clearTimeout(tunda); [SIMPAN, CADANGAN, 'rkt-cara'].forEach((k) => ls.del(k));
      if ($('#sl-kunci').checked) KUNCI_AI.forEach((k) => ls.del(k));
      try { Object.keys(localStorage).filter((k) => /^rkt-isi-/.test(k)).forEach((k) => ls.del(k)); } catch (x) { /* abaikan */ }
      S = kosong(); dlg.close(); alert('Pekerjaan RKT sudah dihapus dari perangkat ini. Terima kasih.'); location.href = location.pathname;
    }
  });
  $('#sl-sudah').addEventListener('change', (e) => { $('[data-sl="hapus"]').disabled = !e.target.checked; });
})();
document.addEventListener('click', (e) => { if (e.target.id === 'hapus-data' && S.demo) { keluarContoh(); return; } if (e.target.id === 'hapus-data' && confirm('Hapus semua data RKT dari perangkat ini?')) { ls.del(SIMPAN); S = kosong(); gambar(); document.dispatchEvent(new CustomEvent('rkt-unduh-digambar')); } });
document.addEventListener('kunci-ai-berubah', () => { gambarAiAwal(); if (S.data) gambarRencana(); });
/* Kartu "Pasang kunci AI" di awal langkah 1: muncul sampai kunci terpasang atau pengguna memilih lewati. */
function gambarAiAwal() {
  const el = $('#ai-awal'); if (!el || !window.KunciAI) return;
  const lewat = ls.get('rkt-ai-lewati') === '1';
  if (KunciAI.ada()) {
    if (!el.dataset.tadi) { el.hidden = true; return; }
    el.hidden = false; el.className = 'ai-awal siap';
    el.innerHTML = '<b>✅ Kunci AI Gemini sudah terpasang.</b> Tombol <b>✨ Kembangkan isian dengan AI</b> di langkah 4 siap dipakai.';
    return;
  }
  el.dataset.tadi = '1'; el.hidden = false;
  if (lewat) {
    el.className = 'ai-awal ringkas';
    el.innerHTML = '🔑 Bantuan AI belum dipasang. <button type="button" class="btn ghost kecil" data-ai-awal="pasang">Pasang kunci AI</button>';
    return;
  }
  el.className = 'ai-awal';
  el.innerHTML = `<p class="ai-awal-ke">Sebelum mulai · sekali saja · gratis · ±2 menit</p>
    <h3>🔑 Pasang dulu kunci AI Gemini</h3>
    <p>Dengan kunci ini, isian kepala sekolah di langkah 4 (akar masalah, kegiatan, hasil, risiko) bisa <b>dikembangkan AI menjadi kalimat yang jelas dan rapi</b>. Pasang sekarang agar tidak terlewat.</p>
    <ol><li>Buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>aistudio.google.com/apikey</b></a>, masuk dengan Gmail atau belajar.id.</li>
    <li>Klik <b>Create API key</b>, lalu salin kuncinya.</li>
    <li>Klik tombol di bawah, tempel, lalu <b>Simpan &amp; uji</b>.</li></ol>
    <div class="ai-awal-tombol"><button type="button" class="btn" data-ai-awal="pasang">🔑 Pasang kunci sekarang</button>
    <button type="button" class="btn ghost" data-ai-awal="lewati">Lewati, isi sendiri tanpa AI</button></div>
    <p class="kecil">Kunci disimpan di perangkat ini saja dan dikirim langsung ke Google. Nama sekolah tidak pernah dikirim ke AI. Tanpa kunci, semua langkah tetap bisa dikerjakan dengan contoh yang tersedia.</p>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ai-awal]'); if (!b) return;
  if (b.dataset.aiAwal === 'pasang' && window.KunciAI) KunciAI.buka();
  if (b.dataset.aiAwal === 'lewati') { ls.set('rkt-ai-lewati', '1'); gambarAiAwal(); }
});
gambarAiAwal();
ls.del('rkt-pbd-v1'); // data versi lama tidak cocok dengan susunan baru
if (S.data && syarat(S.aktif)) S.aktif = 'p1';
gambar();
})();
