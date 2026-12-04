/* RKT Berbasis Data · Bolo Nulis
   - Berkas Excel unduhan Rapor Pendidikan dibaca di browser (SheetJS) dan TIDAK dikirim ke server.
   - Angka, kode indikator, rambu anggaran, dan daftar dasar hukum dihitung/diambil program dari daftar tetap.
   - Gemini (opsional, kunci milik pengguna lewat KunciAI) hanya menyusun saran kalimat. Yang dikirim: kode, nama, label, skor
     indikator, dan teks rencana. Nama sekolah dan NPSN tidak pernah dikirim.
   - Setiap prioritas dan rencana harus disetujui (ACC) kepala sekolah sebelum masuk dokumen. */
(function () {
'use strict';
const SIMPAN = 'rkt-pbd-v1';
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const MODEL = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MAKS_PRIORITAS = 3;

/* Dasar hukum: daftar tetap yang sudah diperiksa dari naskahnya. Tidak ditulis oleh AI. */
const DASAR = [
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 26 Tahun 2025 tentang Standar Pengelolaan pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah, khususnya Pasal 4 dan Pasal 5 (perencanaan berdasarkan evaluasi diri; rencana kerja jangka pendek disusun melalui identifikasi, refleksi akar masalah, dan penyusunan program, serta menjadi dasar RKAS).',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 9 Tahun 2026 tentang Perubahan atas Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Nomor 17 Tahun 2021 tentang Asesmen Nasional (delapan dimensi profil lulusan).',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 21 Tahun 2026 tentang Sistem Penjaminan Mutu (siklus SPMI dan tim penjaminan mutu satuan pendidikan).',
  'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 8 Tahun 2026 tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan (penyusunan RKAS dan rambu penggunaan Dana BOS Reguler).',
];

/* ---------------- keadaan ---------------- */
let S = muat() || kosong();
function kosong() { return { data: null, kandidat: [], rencana: {}, rambu: { status: 'Negeri', alokasi: '', buku: '', pemeliharaan: '', honor: '', larangan: {} }, identitas: { sekolah: '', npsn: '', ta: '2026/2027', ks: '', nipks: '', komite: '', tempat: '' }, narasi: '', narasiAI: false, aktif: 'p1' }; }
function muat() { try { const t = ls.get(SIMPAN); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
let tunda = null;
function simpan() { clearTimeout(tunda); tunda = setTimeout(() => ls.set(SIMPAN, JSON.stringify(S)), 250); }

const $ = (s, el) => (el || document).querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 2) => (n === null || n === undefined || isNaN(n) ? '–' : Number(n).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: d }));
const rp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');

/* ---------------- membaca Excel ---------------- */
let muatX = null;
function pustaka() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!muatX) muatX = new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = XLSX_URL;
    s.onload = () => ok(window.XLSX); s.onerror = () => { muatX = null; gagal(new Error('Pembaca Excel gagal dimuat. Periksa koneksi internet, lalu coba lagi.')); };
    document.head.appendChild(s);
  });
  return muatX;
}
function angka(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  const t = String(v).trim().replace('%', '').replace(/\./g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return parseFloat(t);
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

function olah(XLSX, wb) {
  const lap = cariSheet(wb, '2. LAPORAN');
  if (!lap) throw new Error('Sheet "2. LAPORAN RAPOR" tidak ditemukan. Pastikan berkas yang dipilih adalah unduhan Excel PBD dari platform Rapor Pendidikan.');
  const R = baris(XLSX, lap);
  const judul = String((R[0] || [])[0] || '');
  const mJudul = /LAPORAN RAPOR PENDIDIKAN\s+(.+?)\s+TAHUN\s+(\d{4})/i.exec(judul);
  const tahun = mJudul ? mJudul[2] : '';
  const sekolah = mJudul ? mJudul[1] : '';
  let diperbarui = ''; R.slice(0, 8).forEach((r) => r.forEach((c) => { if (/diperbarui/i.test(c)) diperbarui = String(c).trim(); }));
  const ind = []; let induk = null; const proporsi = {};
  for (const r of R) {
    const kode = String(r[0] || '').trim();
    if (/^[A-E]\.\d+(\.\d+)?(\.skor)?$/.test(kode)) {
      const nama = String(r[1] || '').split('\n')[0].trim();
      const lab = labelDari(r[2]);
      const tidakAda = /tidak tersedia|belum tersedia/i.test(String(r[3])) ? String(r[3]).trim() : '';
      const p = perubahan(r[5]);
      const o = { kode, nama, capaian: String(r[2] || '').trim(), label: lab, skor: angka(r[3]), persen: /%/.test(String(r[3])), skorTeks: String(r[3] || '').trim(), ubah: p.n, ubahTeks: p.teks, lalu: String(r[6] || '').trim(), kab: peringkat(r[7]), kabTeks: String(r[7] || '').trim(), nas: peringkat(r[8]), sumber: String(r[9] || '').trim(), tidakAda, instrumenBeda: /instrumen penilaian tahun ini dan tahun lalu berbeda/i.test(String(r[5])) };
      ind.push(o); induk = kode;
    } else if (!kode && induk && (induk === 'A.1' || induk === 'A.2') && /proporsi/i.test(String(r[1]))) {
      (proporsi[induk] = proporsi[induk] || []).push({ tingkat: String(r[2] || '').trim(), nilai: angka(r[3]) });
    }
  }
  if (ind.length < 10) throw new Error('Isi sheet "2. LAPORAN RAPOR" tidak terbaca. Gunakan berkas asli hasil unduhan, jangan yang sudah diubah susunannya.');
  // Rekomendasi prioritas
  const rek = []; const ws22 = cariSheet(wb, '2.2');
  if (ws22) {
    let terakhir = null;
    for (const r of baris(XLSX, ws22)) {
      const no = String(r[0] || '').trim();
      if (!/^\d+$/.test(no)) continue;
      const kodeI = (/^([A-E]\.\d+)/.exec(String(r[1]).trim()) || [])[1] || '';
      const akar = String(r[5] || '').trim();
      const kodeA = (/^([A-E]\.\d+(\.\d+)?)/.exec(akar) || [])[1] || '';
      rek.push({ no: +no, kodeI, namaI: String(r[1]).replace(kodeI, '').trim(), kodeA, namaA: akar.replace(kodeA, '').trim(), akarL1: String(r[4] || '').trim(), benahi: String(r[6] || '').trim(), inspirasi: String(r[7] || '').trim(), tautan: String(r[8] || '').trim(), arkas: String(r[9] || '').trim() });
      terakhir = no;
    }
  }
  return { tahun, sekolah, diperbarui, ind, proporsi, rek, dibaca: new Date().toISOString() };
}

/** Perkiraan jumlah peserta AN dari proporsi (mis. semua kelipatan 11,11% -> 9 murid). */
function perkiraanPeserta(list) {
  const v = (list || []).map((x) => x.nilai).filter((x) => x !== null);
  if (!v.length || v.every((x) => x === 0)) return null;
  for (let n = 1; n <= 60; n++) if (v.every((x) => Math.abs((x * n) / 100 - Math.round((x * n) / 100)) < 0.02)) return n;
  return null;
}

/* ---------------- navigasi ---------------- */
const PANEL = ['p1', 'p2', 'p3', 'p4', 'p5'];
function bolehKe(id) {
  if (id === 'p1') return true;
  if (!S.data) return false;
  if (id === 'p4' || id === 'p5') return terpilihAcc().length > 0;
  return true;
}
function navigasi() {
  const nav = $('#langkah');
  nav.innerHTML = PANEL.map((id) => `<button type="button" data-ke="${id}" class="${S.aktif === id ? 'aktif' : ''}" ${bolehKe(id) ? '' : 'disabled'}>${esc(document.getElementById(id).dataset.judul)}</button>`).join('');
  PANEL.forEach((id) => { document.getElementById(id).hidden = id !== S.aktif; });
}
function ke(id) { if (!bolehKe(id)) return; S.aktif = id; simpan(); gambar(); window.scrollTo({ top: $('#langkah').offsetTop - 70, behavior: 'smooth' }); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ke]'); if (b) ke(b.dataset.ke); });

/* ---------------- 1. unggah ---------------- */
async function terimaBerkas(f) {
  const pesan = $('#unggah-pesan'); pesan.className = 'pesan'; pesan.textContent = 'Membaca berkas…';
  try {
    if (!/\.xlsx$/i.test(f.name)) throw new Error('Pilih berkas berakhiran .xlsx hasil unduhan Rapor Pendidikan.');
    const XLSX = await pustaka();
    const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
    const data = olah(XLSX, wb);
    const lama = S;
    S = kosong(); S.data = data; S.identitas = Object.assign(S.identitas, lama.identitas || {});
    if (data.sekolah) S.identitas.sekolah = data.sekolah;
    S.kandidat = data.rek.map((r) => ({ id: 'r' + r.no, kodeI: r.kodeI, namaI: r.namaI, kodeA: r.kodeA, namaA: r.namaA, rek: r.no, d: '', u: '', s: '', v: '', pilih: false, acc: false }));
    S.aktif = 'p2'; simpan();
    pesan.textContent = '';
    gambar();
  } catch (e) { pesan.className = 'pesan buruk'; pesan.textContent = e.message || String(e); }
}
function gambarUnggah() {
  const d = S.data;
  $('#unggah-info').innerHTML = d ? `<div class="oke">Terbaca: <b>${esc(d.ind.length)}</b> indikator dan <b>${esc(d.rek.length)}</b> baris rekomendasi prioritas dari Rapor tahun <b>${esc(d.tahun || '?')}</b>${d.diperbarui ? ' (' + esc(d.diperbarui) + ')' : ''}. <button type="button" class="btn kecil" data-ke="p2">Lanjut ke Ringkasan →</button></div>
    <p class="kecil">Data tersimpan hanya di browser perangkat ini agar pekerjaan tidak hilang. <button type="button" class="btn ghost kecil" id="hapus-data">Hapus data dari perangkat ini</button></p>` : '';
}

/* ---------------- 2. ringkasan ---------------- */
const indDari = (kode) => (S.data ? S.data.ind.find((x) => x.kode === kode) : null);
const urutLabel = { Kurang: 0, Sedang: 1, Baik: 2 };
function perluPerhatian() {
  return S.data.ind.filter((x) => !/\.skor$/.test(x.kode) && (x.label === 'Kurang' || x.label === 'Sedang' || x.kab === 5))
    .sort((a, b) => (urutLabel[a.label] ?? 1.5) - (urutLabel[b.label] ?? 1.5) || (b.kab || 0) - (a.kab || 0));
}
function palingTurun(n = 6) { return S.data.ind.filter((x) => x.ubah !== null && x.ubah < 0).sort((a, b) => a.ubah - b.ubah).slice(0, n); }
function dataKosong() { return S.data.ind.filter((x) => x.tidakAda && x.kode.split('.').length === 2); }
function lbl(x) { return x.label ? `<span class="label ${x.label}">${x.label}</span>` : '<span class="kecil">–</span>'; }
function skorTampil(x) { return x.skor === null ? esc(x.skorTeks.length > 30 ? 'Tidak tersedia' : x.skorTeks) : fmt(x.skor) + (x.persen ? '%' : ''); }
function gambarRingkasan() {
  const d = S.data; if (!d) return;
  const hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const n = perkiraanPeserta(d.proporsi['A.1']) || perkiraanPeserta(d.proporsi['A.2']);
  const beda = d.ind.filter((x) => x.instrumenBeda).length;
  const pp = perluPerhatian(), turun = palingTurun(), kos = dataKosong();
  $('#ringkasan').innerHTML = `
  <div class="kartu-baris">
    <div class="angka kurang"><b>${hit.Kurang}</b>indikator Kurang</div>
    <div class="angka sedang"><b>${hit.Sedang}</b>indikator Sedang</div>
    <div class="angka baik"><b>${hit.Baik}</b>indikator Baik</div>
    <div class="angka"><b>${d.ind.filter((x) => x.kab === 5).length}</b>di peringkat kab/kota bawah</div>
  </div>
  ${n && n <= 20 ? `<div class="awas"><b>Hati-hati, peserta AN sedikit.</b> Proporsi literasi/numerasi berupa kelipatan ${fmt(100 / n)}%, artinya sekitar <b>${n} murid</b>. Satu murid menggeser ±${fmt(100 / n, 0)} poin. Cek silang penurunan dengan asesmen kelas sebelum menyimpulkan.</div>` : ''}
  ${beda ? `<div class="catat"><b>${beda} indikator</b> memakai instrumen yang berbeda dari tahun lalu (termasuk karakter, kini 8 dimensi profil lulusan sesuai Permendikdasmen 9/2026), sehingga tidak bisa dibandingkan. Target karakter lama perlu diganti.</div>` : ''}
  <div class="catat"><b>Baca label, bukan hanya angka.</b> Ambang tiap indikator berbeda: skor lebih rendah belum tentu labelnya lebih buruk.</div>
  <h3>Perlu perhatian (Kurang, peringkat kab/kota bawah, lalu Sedang)</h3>
  <div class="gulir"><table><tr><th>Kode</th><th>Indikator</th><th>Label</th><th>Skor</th><th>Perubahan</th><th>Peringkat kab/kota</th></tr>
  ${pp.map((x) => `<tr><td>${esc(x.kode)}</td><td>${esc(x.nama)}</td><td>${lbl(x)}</td><td>${skorTampil(x)}</td><td>${x.ubah === null ? '<span class="kecil">tidak dapat dibandingkan</span>' : esc(x.ubahTeks)}</td><td>${x.kab ? esc(NAMA_TINGKAT[x.kab]) : '–'}</td></tr>`).join('')}</table></div>
  <h3>Paling turun dibanding tahun lalu</h3>
  <div class="gulir"><table><tr><th>Kode</th><th>Indikator</th><th>Tahun lalu</th><th>Sekarang</th><th>Perubahan</th></tr>
  ${turun.map((x) => `<tr><td>${esc(x.kode)}</td><td>${esc(x.nama)}</td><td>${esc(x.lalu)}</td><td>${skorTampil(x)}</td><td><b>${fmt(x.ubah)}</b></td></tr>`).join('') || '<tr><td colspan="5">Tidak ada indikator yang turun.</td></tr>'}</table></div>
  ${kos.length ? `<h3>Data belum tersedia: pekerjaan rumah data</h3><div class="gulir"><table><tr><th>Kode</th><th>Indikator</th><th>Keterangan</th><th>Sumber data</th></tr>${kos.map((x) => `<tr><td>${esc(x.kode)}</td><td>${esc(x.nama)}</td><td>${esc(x.tidakAda)}</td><td>${esc(x.sumber)}</td></tr>`).join('')}</table></div><p class="kecil">Lengkapi di sumbernya (mis. Dapodik, Ruang GTK) agar terbaca pada Rapor berikutnya.</p>` : ''}
  <details class="semua"><summary>Lihat semua ${d.ind.length} indikator</summary><div class="gulir"><table><tr><th>Kode</th><th>Indikator</th><th>Label</th><th>Skor</th><th>Perubahan</th><th>Kab/kota</th><th>Sumber</th></tr>
  ${d.ind.map((x) => `<tr><td>${esc(x.kode)}</td><td>${esc(x.nama)}</td><td>${lbl(x)}</td><td>${skorTampil(x)}</td><td>${esc(x.ubahTeks.length > 40 ? 'Tidak dapat dibandingkan' : x.ubahTeks)}</td><td>${x.kab ? esc(NAMA_TINGKAT[x.kab]) : '–'}</td><td>${esc(x.sumber)}</td></tr>`).join('')}</table></div></details>
  <p><button type="button" class="btn" data-ke="p3">Lanjut ke Prioritas →</button></p>`;
}

/* ---------------- 3. prioritas ---------------- */
const total = (k) => ['d', 'u', 's', 'v'].every((c) => k[c] >= 1 && k[c] <= 4) ? k.d + k.u + k.s + k.v : null;
const terpilih = () => S.kandidat.filter((k) => k.pilih);
const terpilihAcc = () => S.kandidat.filter((k) => k.pilih && k.acc);
function gambarPrioritas() {
  if (!S.data) return;
  const urut = S.kandidat.map((k) => total(k)).filter((t) => t !== null).sort((a, b) => b - a);
  const rows = S.kandidat.map((k) => {
    const i = indDari(k.kodeI), a = indDari(k.kodeA), t = total(k);
    const rk = t === null ? '' : urut.indexOf(t) + 1;
    return `<tr data-id="${k.id}"><td><b>${esc(k.kodeI)}</b> ${esc(k.namaI)}<br>${i ? lbl(i) + ' ' + skorTampil(i) : ''}</td>
      <td>${k.kodeA ? `<b>${esc(k.kodeA)}</b> ${esc(k.namaA)}<br>${a ? lbl(a) + ' ' + skorTampil(a) : ''}` : '<span class="kecil">(isi di langkah 4)</span>'}</td>
      ${['d', 'u', 's', 'v'].map((c) => `<td><input class="skor" type="number" min="1" max="4" data-skor="${c}" value="${esc(k[c])}" aria-label="${c.toUpperCase()}"></td>`).join('')}
      <td class="total">${t ?? '–'}${rk ? `<br><span class="kecil">#${rk}</span>` : ''}</td>
      <td><label><input type="checkbox" data-pilih ${k.pilih ? 'checked' : ''}> Pilih</label>${k.rek ? '' : '<br><button type="button" class="btn ghost kecil" data-hapus>hapus</button>'}</td></tr>`;
  }).join('');
  const pil = terpilih();
  $('#prioritas').innerHTML = `<div class="gulir"><table><tr><th>Indikator prioritas</th><th>Akar masalah (Rapor)</th><th>D</th><th>U</th><th>S</th><th>V</th><th>Total</th><th>Pilih (maks. ${MAKS_PRIORITAS})</th></tr>${rows}</table></div>
  ${pil.length ? `<h3>Persetujuan kepala sekolah</h3>${pil.map((k) => `<label class="acc ${k.acc ? 'sudah' : ''}"><input type="checkbox" data-acc="${k.id}" ${k.acc ? 'checked' : ''}> ACC kepala sekolah: prioritas ${esc(k.kodeI)} ${esc(k.namaI)}${k.kodeA ? ' · akar ' + esc(k.kodeA) + ' ' + esc(k.namaA) : ''}</label>`).join('')}
    <p class="kecil">Centang setelah prioritas disepakati bersama guru, tendik, dan komite. Hanya prioritas yang di-ACC yang masuk dokumen.</p>
    <p><button type="button" class="btn" data-ke="p4" ${terpilihAcc().length ? '' : 'disabled'}>Lanjut ke Rencana →</button></p>` : '<p class="kecil">Pilih paling banyak 3 prioritas setelah memberi skor.</p>'}`;
  const sel = $('#tambah-indikator');
  sel.innerHTML = '<option value="">Tambah indikator lain…</option>' + S.data.ind.filter((x) => !/\.skor$/.test(x.kode)).map((x) => `<option value="${esc(x.kode)}">${esc(x.kode)} ${esc(x.nama)}${x.label ? ' · ' + x.label : ''}</option>`).join('');
}
$('#prioritas').addEventListener('input', (e) => {
  const tr = e.target.closest('tr[data-id]'); if (!tr || !e.target.dataset.skor) return;
  const k = S.kandidat.find((x) => x.id === tr.dataset.id); let v = parseInt(e.target.value, 10);
  k[e.target.dataset.skor] = v >= 1 && v <= 4 ? v : ''; simpan();
  perbaruiTotal();
});
/* Perbarui total dan urutan tanpa menggambar ulang tabel, agar fokus (Tab) tidak hilang. */
function perbaruiTotal() {
  const urut = S.kandidat.map((k) => total(k)).filter((t) => t !== null).sort((a, b) => b - a);
  document.querySelectorAll('#prioritas tr[data-id]').forEach((tr) => {
    const k = S.kandidat.find((x) => x.id === tr.dataset.id); if (!k) return; const t = total(k);
    tr.querySelector('.total').innerHTML = t === null ? '–' : `${t}<br><span class="kecil">#${urut.indexOf(t) + 1}</span>`;
  });
}
$('#prioritas').addEventListener('change', (e) => {
  if (e.target.dataset.skor) return;
  const tr = e.target.closest('tr[data-id]');
  if (e.target.matches('[data-pilih]')) {
    const k = S.kandidat.find((x) => x.id === tr.dataset.id);
    if (e.target.checked && terpilih().length >= MAKS_PRIORITAS) { e.target.checked = false; alert('Paling banyak ' + MAKS_PRIORITAS + ' prioritas. Sedikit prioritas yang dikerjakan sungguh-sungguh lebih berdampak.'); return; }
    k.pilih = e.target.checked; if (!k.pilih) k.acc = false;
  }
  if (e.target.matches('[data-acc]')) { const k = S.kandidat.find((x) => x.id === e.target.dataset.acc); k.acc = e.target.checked; }
  simpan(); gambar();
});
$('#prioritas').addEventListener('click', (e) => {
  if (!e.target.matches('[data-hapus]')) return;
  const id = e.target.closest('tr').dataset.id; S.kandidat = S.kandidat.filter((x) => x.id !== id); delete S.rencana[id]; simpan(); gambar();
});
$('#tambah-btn').addEventListener('click', () => {
  const kode = $('#tambah-indikator').value; if (!kode) return; const x = indDari(kode);
  S.kandidat.push({ id: 'u' + Date.now(), kodeI: x.kode, namaI: x.nama, kodeA: '', namaA: '', rek: 0, d: '', u: '', s: '', v: '', pilih: false, acc: false }); simpan(); gambarPrioritas();
});

/* ---------------- 4. rencana ---------------- */
function rekDari(k) { return k.rek ? S.data.rek.find((r) => r.no === k.rek) : null; }
function padanan(k) {
  const r = rekDari(k); if (!r || !r.arkas) return [];
  return r.arkas.split('\n').map((s) => s.replace(/^[-•\s]+/, '').trim()).filter((s) => s && !/^Kegiatan BOS/i.test(s));
}
function rencanaDari(k) {
  if (!S.rencana[k.id]) {
    const r = rekDari(k), i = indDari(k.kodeI);
    S.rencana[k.id] = {
      akar: k.kodeA ? `${k.kodeA} ${k.namaA}` : '', bukti: '',
      kegiatan: '', implementasi: '', biaya: 'Tidak',
      baseline: i ? `${i.label ? i.label + ', ' : ''}skor ${skorTampil(i)}${i.kab ? ', peringkat kab/kota ' + NAMA_TINGKAT[i.kab] : ''}` : '',
      hasil: '', proses: '', arkas: [], acc: false, ai: {},
    };
  }
  return S.rencana[k.id];
}
const BIDANG = [['akar', 'Akar masalah (sebab yang bisa diubah sekolah)', 1], ['bukti', 'Bukti dari sekolah (observasi, wawancara, dokumen)', 1], ['kegiatan', 'Kegiatan benahi', 0], ['implementasi', 'Penjelasan implementasi (siapa, kapan, bagaimana)', 0], ['baseline', 'Kondisi awal (baseline)', 0], ['hasil', 'Target hasil (Rapor berikutnya)', 0], ['proses', 'Target proses (dipantau tiap bulan)', 1]];
const CONTOH = { akar: 'Mengapa? → mengapa? → mengapa? Tulis sebab yang bisa diubah sekolah.', bukti: 'Yang akan diperiksa: hasil observasi kelas, wawancara murid/guru, dokumen asesmen.', kegiatan: 'Satu kegiatan utama, mis. lokakarya guru + praktik di kelas. Lihat "Petunjuk dari Rapor" di atas.', implementasi: 'Siapa, kapan, berapa kali, bagaimana dicek.', hasil: 'Mis. label naik satu tingkat pada Rapor berikutnya.', proses: 'Mis. 100% guru menerapkan 1x/minggu; dicek kepala sekolah tiap bulan.' };
function gambarRencana() {
  const ks = terpilihAcc(); if (!ks.length) { $('#rencana').innerHTML = ''; return; }
  $('#rencana').innerHTML = ks.map((k, n) => {
    const R = rencanaDari(k), r = rekDari(k), pad = padanan(k);
    return `<div class="rencana-kartu" data-id="${k.id}">
      <h3>Prioritas ${n + 1}: ${esc(k.kodeI)} ${esc(k.namaI)}</h3>
      ${r && (r.benahi || r.inspirasi) ? `<details><summary class="kecil"><b>Petunjuk dari Rapor</b> (sheet 2.2): mengapa akar ini penting dan inspirasi kegiatan</summary>${r.benahi ? `<p class="kecil" style="white-space:pre-line"><b>Mengapa penting:</b> ${esc(r.benahi)}</p>` : ''}${r.inspirasi ? `<p class="kecil" style="white-space:pre-line"><b>Inspirasi kegiatan:</b>\n${esc(r.inspirasi)}</p>` : ''}${r.tautan ? `<p class="kecil">Referensi: ${esc(r.tautan)}</p>` : ''}</details>` : ''}
      <div class="kisi">${BIDANG.map(([f, t, penuh]) => `<div class="${penuh ? 'penuh' : ''}"><label for="${k.id}-${f}">${t}${R.ai[f] ? '<span class="draf-ai">draf AI, tinjau</span>' : ''}</label><textarea id="${k.id}-${f}" data-f="${f}" placeholder="${esc(CONTOH[f] || '')}">${esc(R[f])}</textarea></div>`).join('')}
        <div><label>Butuh biaya BOSP?</label><select data-f="biaya"><option ${R.biaya === 'Tidak' ? 'selected' : ''}>Tidak</option><option ${R.biaya === 'Ya' ? 'selected' : ''}>Ya</option></select></div>
      </div>
      <p><button type="button" class="btn ghost kecil" data-ai="${k.id}">✨ Saran AI untuk isian kosong</button> <span class="kecil">${window.KunciAI && KunciAI.ada() ? 'Hanya kode, nama, dan nilai indikator yang dikirim; tanpa nama sekolah.' : 'Pasang kunci AI (tombol 🔑) untuk saran AI; tanpa kunci, isi sendiri.'}</span></p>
      ${R.biaya === 'Ya' ? `<h3>Lembar ARKAS</h3><datalist id="pad-${k.id}">${pad.map((p) => `<option value="${esc(p)}">`).join('')}</datalist>
        <div class="gulir"><table><tr><th>Kegiatan ARKAS (padanan)</th><th>Uraian barang/jasa</th><th>Bulan</th><th>Jumlah</th><th>Satuan</th><th>Harga satuan</th><th>Total</th><th></th></tr>
        ${R.arkas.map((a, j) => `<tr data-j="${j}"><td><input type="text" list="pad-${k.id}" data-a="padanan" value="${esc(a.padanan)}"></td><td><input type="text" data-a="uraian" value="${esc(a.uraian)}"></td>
          <td><select data-a="bulan">${BULAN.map((b) => `<option ${a.bulan === b ? 'selected' : ''}>${b}</option>`).join('')}</select></td>
          <td><input type="number" min="0" data-a="jumlah" value="${esc(a.jumlah)}"></td><td><input type="text" data-a="satuan" value="${esc(a.satuan)}"></td><td><input type="number" min="0" data-a="harga" value="${esc(a.harga)}"></td>
          <td>${rp((+a.jumlah || 0) * (+a.harga || 0))}</td><td><button type="button" class="btn ghost kecil" data-hapus-a="${j}">×</button></td></tr>`).join('')}
        </table></div><button type="button" class="btn ghost kecil" data-tambah-a>+ Baris ARKAS</button>
        <p class="kecil">Pilih padanan dari daftar (sumber: kolom "Kegiatan ARKAS" sheet 2.2). Padanan yang tepat memengaruhi skor E.2 tahun berikutnya.</p>` : ''}
      <label class="acc ${R.acc ? 'sudah' : ''}"><input type="checkbox" data-racc ${R.acc ? 'checked' : ''}> ACC kepala sekolah: rencana prioritas ini sudah ditinjau dan disetujui</label>
    </div>`;
  }).join('') + `<p><button type="button" class="btn" data-ke="p5">Lanjut ke Unduh →</button></p>`;
}
function kartuR(e) { const c = e.target.closest('.rencana-kartu'); return c ? { id: c.dataset.id, R: S.rencana[c.dataset.id], c } : null; }
$('#rencana').addEventListener('input', (e) => {
  const x = kartuR(e); if (!x) return;
  const f = e.target.dataset.f, a = e.target.dataset.a;
  if (f) { x.R[f] = e.target.value; if (x.R.ai[f]) delete x.R.ai[f]; }
  if (a) { const j = +e.target.closest('tr').dataset.j; x.R.arkas[j][a] = e.target.value; const tr = e.target.closest('tr'); tr.children[6].textContent = rp((+x.R.arkas[j].jumlah || 0) * (+x.R.arkas[j].harga || 0)); }
  if (x.R.acc) { x.R.acc = false; const l = x.c.querySelector('.acc'); l.classList.remove('sudah'); l.querySelector('input').checked = false; }
  simpan(); gambarRambu();
});
$('#rencana').addEventListener('change', (e) => {
  const x = kartuR(e); if (!x) return;
  if (e.target.dataset.f === 'biaya') { x.R.biaya = e.target.value; if (x.R.biaya === 'Ya' && !x.R.arkas.length) x.R.arkas.push(barisArkas()); x.R.acc = false; simpan(); gambarRencana(); gambarRambu(); return; }
  if (e.target.matches('[data-racc]') && e.target.checked && !['kegiatan', 'hasil'].every((f) => String(x.R[f] || '').trim())) { e.target.checked = false; alert('Isi dulu "Kegiatan benahi" dan "Target hasil" sebelum ACC.'); return; }
  if (e.target.matches('[data-racc]')) { x.R.acc = e.target.checked; x.c.querySelector('.acc').classList.toggle('sudah', x.R.acc); simpan(); gambarUnduh(); }
});
const barisArkas = () => ({ padanan: '', uraian: '', bulan: 'Januari', jumlah: '', satuan: '', harga: '' });
$('#rencana').addEventListener('click', async (e) => {
  const x = kartuR(e); if (!x) return;
  if (e.target.matches('[data-tambah-a]')) { x.R.arkas.push(barisArkas()); x.R.acc = false; simpan(); gambarRencana(); }
  if (e.target.matches('[data-hapus-a]')) { x.R.arkas.splice(+e.target.dataset.hapusA, 1); x.R.acc = false; simpan(); gambarRencana(); gambarRambu(); }
  if (e.target.matches('[data-ai]')) await saranAI(x.id, e.target);
});

/* ---------------- rambu anggaran ---------------- */
const KATA_LARANG = [[/rusak\s+(sedang|berat)/i, 'Ada kegiatan yang menyebut "rusak sedang/berat". BOSP dilarang untuk memelihara prasarana dengan kerusakan sedang/berat (Ps. 66 ayat (1) huruf i). Usulkan ke dinas.'], [/(membangun|pembangunan|bangun)\s+(gedung|ruang)|ruang(an)?\s+baru/i, 'Ada kegiatan pembangunan gedung/ruang baru. Ini dilarang dibiayai BOSP (Ps. 66 ayat (1) huruf j).'], [/\biuran\b/i, 'Ada kegiatan dengan kata "iuran". Kegiatan dengan mekanisme iuran dilarang dibiayai BOSP (Ps. 66 ayat (1) huruf g).']];
function teksRencana() { return terpilihAcc().map((k) => { const R = S.rencana[k.id] || {}; return [R.kegiatan, R.implementasi, ...(R.arkas || []).map((a) => a.uraian + ' ' + a.padanan)].join(' '); }).join(' '); }
function cekRambu() {
  const r = S.rambu, al = +r.alokasi || 0, hasil = [];
  const batas = [['buku', 'Buku', '>=', 0.1, 'minimal 10%', 'Ps. 42 ayat (2)'], ['pemeliharaan', 'Pemeliharaan sarpras (hanya rusak ringan nonstruktural)', '<=', 0.2, 'maksimal 20%', 'Ps. 42 ayat (3)'], ['honor', 'Honor', '<=', r.status === 'Swasta' ? 0.4 : 0.2, r.status === 'Swasta' ? 'maksimal 40% (swasta)' : 'maksimal 20% (negeri)', 'Ps. 42 ayat (4)']];
  for (const [f, nama, op, b, teks, dasar] of batas) {
    const v = r[f] === '' ? null : +r[f]; const p = al && v !== null ? v / al : null;
    const ok = p === null ? null : op === '>=' ? p >= b : p <= b;
    hasil.push({ nama, persen: p, teks, dasar, ok });
  }
  const kata = KATA_LARANG.filter(([re]) => re.test(teksRencana())).map(([, m]) => m);
  return { hasil, kata };
}
function gambarRambu() {
  const r = S.rambu, c = cekRambu();
  $('#rambu').innerHTML = `<details ${r.alokasi ? '' : 'open'}><summary><b>Rambu BOS Reguler (Permendikdasmen 8/2026)</b>: isi agar prioritas dan anggaran tetap sah</summary>
  <div class="kisi" style="margin-top:10px">
    <div><label>Status sekolah</label><select data-r="status"><option ${r.status === 'Negeri' ? 'selected' : ''}>Negeri</option><option ${r.status === 'Swasta' ? 'selected' : ''}>Swasta</option></select></div>
    <div><label>Alokasi BOS Reguler yang diterima (Rp)</label><input type="number" min="0" data-r="alokasi" value="${esc(r.alokasi)}"></div>
    <div><label>Rencana belanja buku (Rp)</label><input type="number" min="0" data-r="buku" value="${esc(r.buku)}"></div>
    <div><label>Rencana pemeliharaan sarpras (Rp)</label><input type="number" min="0" data-r="pemeliharaan" value="${esc(r.pemeliharaan)}"></div>
    <div><label>Rencana honor (Rp)</label><input type="number" min="0" data-r="honor" value="${esc(r.honor)}"></div>
  </div></details>
  <div id="rambu-hasil">${rambuHasilHtml(c)}</div>`;
}
function rambuHasilHtml(c) {
  return `<table><tr><th>Rambu</th><th>% dari alokasi</th><th>Batas</th><th>Status</th></tr>${c.hasil.map((h) => `<tr><td>${esc(h.nama)}</td><td>${h.persen === null ? '–' : fmt(h.persen * 100, 1) + '%'}</td><td>${esc(h.teks)} · ${esc(h.dasar)}</td><td>${h.ok === null ? '<span class="kecil">isi angka</span>' : h.ok ? '✓ sesuai' : '<b style="color:var(--terra)">✗ perlu disesuaikan</b>'}</td></tr>`).join('')}</table>
  ${c.kata.map((m) => `<div class="salah">⚠️ ${esc(m)}</div>`).join('')}
  <p class="kecil">Larangan lain (Ps. 66 ayat (1)): kegiatan yang bukan prioritas sekolah, perangkat lunak pelaporan keuangan BOSP/sejenisnya, sewa aplikasi pendataan/PPDB daring, pelatihan BOSP oleh pihak selain dinas/kementerian. Persentase dihitung dari keseluruhan alokasi BOS Reguler yang diterima.</p>`;
}
$('#rambu').addEventListener('input', (e) => { const f = e.target.dataset.r; if (!f) return; S.rambu[f] = e.target.value; simpan(); $('#rambu-hasil').innerHTML = rambuHasilHtml(cekRambu()); });
$('#rambu').addEventListener('change', (e) => { const f = e.target.dataset.r; if (!f) return; S.rambu[f] = e.target.value; simpan(); $('#rambu-hasil').innerHTML = rambuHasilHtml(cekRambu()); });

/* ---------------- AI (opsional) ---------------- */
function bacaJson(t) { try { return JSON.parse(t); } catch (e) { const m = /\{[\s\S]*\}/.exec(t); if (m) return JSON.parse(m[0]); throw new Error('Jawaban AI tidak terbaca.'); } }
async function gemini(sistem, perintah, suhu = 0.4) {
  if (!window.KunciAI || !KunciAI.ada()) { KunciAI && KunciAI.buka(); throw new Error('Pasang kunci AI dulu, atau isi sendiri.'); }
  let akhir = 'gagal';
  for (const model of MODEL) {
    const henti = new AbortController(), batas = setTimeout(() => henti.abort(), 60000); let r, j;
    try { ({ r, j } = await KunciAI.kirim(model, { systemInstruction: { parts: [{ text: sistem }] }, contents: [{ role: 'user', parts: [{ text: perintah }] }], generationConfig: { responseMimeType: 'application/json', temperature: suhu, maxOutputTokens: 4096 } }, { signal: henti.signal })); }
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
async function saranAI(id, tombol) {
  const k = S.kandidat.find((x) => x.id === id), R = S.rencana[id], i = indDari(k.kodeI), a = indDari(k.kodeA), r = rekDari(k);
  const kosongF = BIDANG.map(([f]) => f).filter((f) => f !== 'baseline' && !String(R[f] || '').trim());
  if (!kosongF.length) { alert('Semua isian sudah terisi. Kosongkan isian yang ingin dibantu AI.'); return; }
  const data = { indikator: k.kodeI + ' ' + k.namaI, label: i && i.label, skor: i && skorTampil(i), perubahan: i && i.ubahTeks, peringkat_kab: i && i.kab ? NAMA_TINGKAT[i.kab] : null,
    akar_masalah_rapor: k.kodeA ? k.kodeA + ' ' + k.namaA : null, label_akar: a && a.label, skor_akar: a && skorTampil(a), penjelasan_rapor: r ? r.benahi.slice(0, 600) : null, inspirasi_rapor: r ? r.inspirasi.slice(0, 900) : null,
    isian_sekarang: Object.fromEntries(BIDANG.map(([f]) => [f, R[f] || ''])) };
  const perintah = 'Bantu mengisi rencana kerja tahunan untuk satu prioritas. Isi HANYA bidang berikut: ' + kosongF.join(', ') + '.\n' +
    'Arti bidang: akar = sebab yang bisa diubah sekolah (bukan gejala), boleh berupa rantai 3 "mengapa" singkat; bukti = bukti apa yang perlu dikumpulkan sekolah untuk menguji akar masalah (observasi, wawancara, dokumen), ditulis sebagai daftar yang harus DIPERIKSA, bukan klaim bahwa bukti sudah ada; ' +
    'kegiatan = satu kegiatan benahi utama; implementasi = siapa, kapan, frekuensi, bagaimana (2-4 kalimat); hasil = target pada Rapor berikutnya dirumuskan relatif (mis. label naik satu tingkat atau peringkat kab/kota naik), tanpa angka karangan; ' +
    'proses = 2-3 target proses yang bisa dicek setiap bulan.\n' +
    'Format: {"akar":"…","bukti":"…","kegiatan":"…","implementasi":"…","hasil":"…","proses":"…"} (bidang yang tidak diminta boleh dihilangkan).\nData: ' + JSON.stringify(data);
  const asli = tombol.textContent; tombol.disabled = true; tombol.textContent = '⏳ Menyusun…';
  try {
    const j = await gemini(SISTEM, perintah);
    kosongF.forEach((f) => { if (typeof j[f] === 'string' && j[f].trim()) { R[f] = j[f].trim(); R.ai[f] = true; } });
    R.acc = false; simpan(); gambarRencana(); gambarRambu();
  } catch (e) { alert(e.message || String(e)); } finally { tombol.disabled = false; tombol.textContent = asli; }
}

/* ---------------- 5. unduh ---------------- */
function narasiTemplat() {
  const d = S.data, hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const pk = terpilihAcc().map((k) => `${k.kodeI} ${k.namaI}`).join('; ');
  return `Rencana kerja tahunan ini disusun berdasarkan evaluasi diri menggunakan Rapor Pendidikan tahun ${d.tahun || '…'} dan data pendukung sekolah, melalui tahapan identifikasi, refleksi akar masalah, dan penyusunan program sebagaimana diatur dalam Permendikdasmen Nomor 26 Tahun 2025 Pasal 5. ` +
    `Dari ${d.ind.length} indikator yang terbaca, ${hit.Kurang} indikator berlabel Kurang, ${hit.Sedang} berlabel Sedang, dan ${hit.Baik} berlabel Baik. ` +
    `Setelah refleksi bersama guru, tenaga kependidikan, dan komite sekolah, ditetapkan prioritas perbaikan: ${pk || '…'}. Rencana ini menjadi dasar penyusunan RKAS dan dipantau secara berkala.`;
}
function siapUnduh() {
  const ks = terpilihAcc(); const belum = ks.filter((k) => !(S.rencana[k.id] && S.rencana[k.id].acc));
  return { ks, belum };
}
function gambarUnduh() {
  if (!S.data) return;
  const I = S.identitas, { ks, belum } = siapUnduh(), c = cekRambu();
  const masalah = c.hasil.filter((h) => h.ok === false).length + c.kata.length;
  $('#unduh').innerHTML = `
  <div class="kisi">
    <div><label>Nama sekolah (hanya di dokumen Anda; tidak dikirim ke AI)</label><input type="text" data-i="sekolah" value="${esc(I.sekolah)}"></div>
    <div><label>NPSN</label><input type="text" data-i="npsn" value="${esc(I.npsn)}"></div>
    <div><label>Tahun ajaran</label><input type="text" data-i="ta" value="${esc(I.ta)}"></div>
    <div><label>Tempat penetapan</label><input type="text" data-i="tempat" value="${esc(I.tempat)}"></div>
    <div><label>Nama kepala sekolah</label><input type="text" data-i="ks" value="${esc(I.ks)}"></div>
    <div><label>NIP kepala sekolah</label><input type="text" data-i="nipks" value="${esc(I.nipks)}"></div>
    <div><label>Nama ketua komite</label><input type="text" data-i="komite" value="${esc(I.komite)}"></div>
  </div>
  <h3>Pengantar dan gambaran kondisi ${S.narasiAI ? '<span class="draf-ai">draf AI, tinjau</span>' : ''}</h3>
  <textarea id="narasi" style="min-height:130px">${esc(S.narasi || narasiTemplat())}</textarea>
  <p><button type="button" class="btn ghost kecil" id="narasi-ai">✨ Susun ulang dengan AI</button> <button type="button" class="btn ghost kecil" id="narasi-templat">Kembalikan ke kalimat bawaan</button></p>
  ${belum.length ? `<div class="salah">Rencana berikut belum di-ACC kepala sekolah di langkah 4: ${belum.map((k) => esc(k.kodeI + ' ' + k.namaI)).join('; ')}. Dokumen belum bisa diunduh.</div>` : ''}
  ${masalah ? `<div class="awas">Ada ${masalah} catatan rambu anggaran di langkah 4. Dokumen tetap bisa diunduh, tetapi catatan itu ikut tercantum agar dibahas.</div>` : ''}
  <p><button type="button" class="btn" id="unduh-word" ${belum.length || !ks.length ? 'disabled' : ''}>⬇️ Unduh draf RKT (Word)</button>
     <button type="button" class="btn sage" id="unduh-excel" ${belum.length || !ks.length ? 'disabled' : ''}>⬇️ Unduh Lembar RKJP dan ARKAS (Excel)</button></p>
  <div class="oke">Bermanfaat? Dukung pengembang seikhlasnya lewat <a href="../dukung/">halaman Dukung</a> (QRIS). Bukan dari dana BOS. Tidak berpengaruh pada penilaian apa pun.</div>`;
}
$('#unduh').addEventListener('input', (e) => {
  if (e.target.dataset.i) { S.identitas[e.target.dataset.i] = e.target.value; simpan(); }
  if (e.target.id === 'narasi') { S.narasi = e.target.value; S.narasiAI = false; simpan(); }
});
$('#unduh').addEventListener('click', async (e) => {
  if (e.target.id === 'narasi-templat') { S.narasi = ''; S.narasiAI = false; simpan(); gambarUnduh(); }
  if (e.target.id === 'unduh-word') unduhWord();
  if (e.target.id === 'unduh-excel') unduhExcel();
  if (e.target.id === 'narasi-ai') {
    const t = e.target; t.disabled = true; t.textContent = '⏳ Menyusun…';
    try {
      const d = S.data;
      const data = { tahun_rapor: d.tahun, perlu_perhatian: perluPerhatian().slice(0, 10).map((x) => `${x.kode} ${x.nama} (${x.label || 'tanpa label'}, ${skorTampil(x)})`), paling_turun: palingTurun(5).map((x) => `${x.kode} ${x.nama} (${fmt(x.ubah)})`),
        data_belum_tersedia: dataKosong().map((x) => `${x.kode} ${x.nama}`), prioritas: terpilihAcc().map((k) => ({ indikator: k.kodeI + ' ' + k.namaI, akar: (S.rencana[k.id] || {}).akar, kegiatan: (S.rencana[k.id] || {}).kegiatan })) };
      const j = await gemini(SISTEM, 'Tulis bagian "Pengantar dan gambaran kondisi" RKT dalam 2-3 paragraf (total maksimal 220 kata). Sebut bahwa RKT disusun berdasarkan evaluasi diri melalui identifikasi, refleksi akar masalah, dan penyusunan program, bersama guru, tenaga kependidikan, dan komite. Gunakan HANYA data berikut; jangan menambah angka lain. Sebut sekolah sebagai "sekolah kami".\nFormat: {"narasi":"…"}\nData: ' + JSON.stringify(data));
      if (j.narasi) { S.narasi = String(j.narasi).trim(); S.narasiAI = true; simpan(); gambarUnduh(); }
    } catch (err) { alert(err.message || String(err)); t.disabled = false; t.textContent = '✨ Susun ulang dengan AI'; }
  }
});

function tabelHtml(kepala, isi) { return `<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;width:100%;font-size:10pt"><tr>${kepala.map((h) => `<th style="background:#DCE6EE">${esc(h)}</th>`).join('')}</tr>${isi.map((r) => `<tr>${r.map((c) => `<td valign="top">${esc(c).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`).join('')}</table>`; }
function unduhWord() {
  const I = S.identitas, d = S.data, ks = terpilihAcc(), c = cekRambu();
  const nar = (S.narasi || narasiTemplat()).split(/\n{2,}|\n/).map((p) => `<p>${esc(p)}</p>`).join('');
  const arkas = []; let tot = 0;
  ks.forEach((k) => { const R = S.rencana[k.id]; if (R.biaya !== 'Ya') return; R.arkas.forEach((a) => { const t = (+a.jumlah || 0) * (+a.harga || 0); tot += t; arkas.push([R.kegiatan, a.padanan, a.uraian, a.bulan, String(a.jumlah), a.satuan, rp(a.harga), rp(t)]); }); });
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>RKT</title>
  <style>body{font-family:Calibri,Arial;font-size:11pt}h1{font-size:14pt;text-align:center}h2{font-size:12pt;margin-top:16pt}p{text-align:justify}</style></head><body>
  <h1>RENCANA KERJA TAHUNAN (RENCANA KERJA JANGKA PENDEK)<br>${esc(I.sekolah || '……')}<br>TAHUN AJARAN ${esc(I.ta || '……')}</h1>
  <p style="text-align:center">NPSN: ${esc(I.npsn || '……')}</p>
  <h2>I. PENGANTAR DAN GAMBARAN KONDISI</h2>${nar}
  <h2>II. DASAR</h2><ol>${DASAR.map((x) => `<li>${esc(x)}</li>`).join('')}<li>Rencana Kerja Jangka Menengah (RKJM) sekolah.</li><li>Rapor Pendidikan tahun ${esc(d.tahun)}${d.diperbarui ? ' (' + esc(d.diperbarui) + ')' : ''}.</li></ol>
  <h2>III. HASIL IDENTIFIKASI</h2>
  <p><b>A. Indikator yang perlu perhatian</b></p>${tabelHtml(['Kode', 'Indikator', 'Label', 'Skor', 'Perubahan', 'Peringkat kab/kota'], perluPerhatian().map((x) => [x.kode, x.nama, x.label || '–', skorTampil(x).replace(/<[^>]+>/g, ''), x.ubah === null ? 'tidak dapat dibandingkan' : x.ubahTeks, x.kab ? NAMA_TINGKAT[x.kab] : '–']))}
  <p><b>B. Indikator yang paling turun</b></p>${tabelHtml(['Kode', 'Indikator', 'Tahun lalu', 'Sekarang', 'Perubahan'], palingTurun().map((x) => [x.kode, x.nama, x.lalu, skorTampil(x), fmt(x.ubah)]))}
  ${dataKosong().length ? `<p><b>C. Data yang belum tersedia dan perlu dilengkapi</b></p>${tabelHtml(['Kode', 'Indikator', 'Sumber data'], dataKosong().map((x) => [x.kode, x.nama, x.sumber]))}` : ''}
  <h2>IV. REFLEKSI DAN PRIORITAS</h2><p>Skor 1–4: D = dampak pada capaian belajar murid, U = urgensi, S = ketersediaan sumber daya, V = kesesuaian visi-misi.</p>
  ${tabelHtml(['Indikator', 'Akar masalah (Rapor)', 'D', 'U', 'S', 'V', 'Total', 'Keputusan'], S.kandidat.filter((k) => total(k) !== null || k.pilih).map((k) => [k.kodeI + ' ' + k.namaI, k.kodeA ? k.kodeA + ' ' + k.namaA : '–', String(k.d), String(k.u), String(k.s), String(k.v), String(total(k) ?? '–'), k.pilih && k.acc ? 'Prioritas (disetujui kepala sekolah)' : 'Tidak dipilih tahun ini']))}
  <h2>V. PROGRAM BENAHI (LEMBAR RKJP)</h2>
  ${tabelHtml(['No', 'Identifikasi', 'Akar masalah', 'Kegiatan benahi', 'Penjelasan implementasi', 'Biaya'], ks.map((k, n) => { const R = S.rencana[k.id]; return [String(n + 1), k.kodeI + ' ' + k.namaI, R.akar + (R.bukti ? '\nBukti: ' + R.bukti : ''), R.kegiatan, R.implementasi, R.biaya]; }))}
  <h2>VI. TARGET</h2>${tabelHtml(['Prioritas', 'Kondisi awal', 'Target hasil', 'Target proses (bulanan)'], ks.map((k) => { const R = S.rencana[k.id]; return [k.kodeI + ' ' + k.namaI, R.baseline, R.hasil, R.proses]; }))}
  <h2>VII. RANCANGAN ANGGARAN (LEMBAR ARKAS)</h2>${arkas.length ? tabelHtml(['Kegiatan benahi', 'Kegiatan ARKAS', 'Uraian', 'Bulan', 'Jumlah', 'Satuan', 'Harga satuan', 'Total'], arkas) + `<p><b>Jumlah: ${rp(tot)}</b></p>` : '<p>Seluruh kegiatan prioritas dilaksanakan tanpa biaya BOSP.</p>'}
  <p><b>Cek rambu BOS Reguler (Permendikdasmen 8/2026):</b></p>${tabelHtml(['Rambu', '% dari alokasi', 'Batas', 'Status'], c.hasil.map((h) => [h.nama, h.persen === null ? 'belum diisi' : fmt(h.persen * 100, 1) + '%', h.teks + ' · ' + h.dasar, h.ok === null ? 'belum diisi' : h.ok ? 'sesuai' : 'perlu disesuaikan']))}
  ${c.kata.length ? `<p><b>Catatan untuk dibahas:</b></p><ul>${c.kata.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
  <h2>VIII. PEMANTAUAN DAN REVISI</h2><p>Pelaksanaan dipantau secara berkala oleh kepala sekolah bersama tim penjaminan mutu dengan menggunakan target proses di atas; komite sekolah memantau kualitas layanan. Rencana dan anggaran direvisi bila kebutuhan berubah, dan hasil refleksi akhir tahun ajaran menjadi data perencanaan berikutnya.</p>
  <h2>IX. PENGESAHAN</h2><p>Rencana kerja ini disusun bersama komite sekolah dan ditetapkan oleh kepala sekolah.</p>
  <table width="100%" style="font-size:11pt"><tr><td width="50%" valign="top">Menyetujui,<br>Ketua Komite Sekolah<br><br><br><br><b>${esc(I.komite || '……………………')}</b></td>
  <td width="50%" valign="top">${esc(I.tempat || '……')}, ……………… 20…<br>Kepala Sekolah<br><br><br><br><b>${esc(I.ks || '……………………')}</b><br>NIP ${esc(I.nipks || '……')}</td></tr></table>
  <p style="font-size:8pt;color:#777">Draf disusun dengan bantuan aplikasi RKT Berbasis Data (bolonulis.github.io/rkt). Seluruh isi telah ditinjau dan disetujui kepala sekolah.</p></body></html>`;
  unduh(new Blob(['﻿', html], { type: 'application/msword' }), `RKT ${I.sekolah || 'Sekolah'} ${String(I.ta || '').replace('/', '-')}.doc`);
}
async function unduhExcel() {
  const XLSX = await pustaka(), I = S.identitas, ks = terpilihAcc();
  const rkjp = [['LEMBAR RENCANA KERJA JANGKA PENDEK (RKJP)'], ['Nama Satuan', I.sekolah], ['NPSN', I.npsn], [], ['No', 'Identifikasi', 'Akar Masalah', 'Kegiatan Benahi', 'Penjelasan Implementasi Kegiatan', 'Apakah Kegiatan Membutuhkan Biaya?', 'Kondisi awal', 'Target hasil', 'Target proses']];
  ks.forEach((k, n) => { const R = S.rencana[k.id]; rkjp.push([n + 1, k.kodeI + ' ' + k.namaI, R.akar, R.kegiatan, R.implementasi, R.biaya, R.baseline, R.hasil, R.proses]); });
  const ark = [['LEMBAR KERJA RANCANGAN ARKAS'], [], ['No', 'Kegiatan Benahi', 'Penjelasan Implementasi Kegiatan', 'Kegiatan ARKAS', 'Uraian Kegiatan ARKAS', 'Bulan Dianggarkan', 'Jumlah', 'Satuan', 'Harga Satuan', 'Total']];
  let no = 0; ks.forEach((k) => { const R = S.rencana[k.id]; if (R.biaya !== 'Ya') return; R.arkas.forEach((a) => { no++; const r = ark.length + 1; ark.push([no, R.kegiatan, R.implementasi, a.padanan, a.uraian, a.bulan, +a.jumlah || 0, a.satuan, +a.harga || 0, { f: `G${r}*I${r}` }]); }); });
  if (no) ark.push(['', '', '', '', '', '', '', '', 'Jumlah', { f: `SUM(J4:J${ark.length})` }]);
  const wb = XLSX.utils.book_new();
  const w1 = XLSX.utils.aoa_to_sheet(rkjp); w1['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 40 }, { wch: 35 }, { wch: 50 }, { wch: 12 }, { wch: 25 }, { wch: 30 }, { wch: 40 }];
  const w2 = XLSX.utils.aoa_to_sheet(ark); w2['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 40 }, { wch: 35 }, { wch: 35 }, { wch: 12 }, { wch: 8 }, { wch: 10 }, { wch: 14 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, w1, '3. LEMBAR KERJA RKJP'); XLSX.utils.book_append_sheet(wb, w2, '4. LEMBAR KERJA ARKAS');
  XLSX.writeFile(wb, `RKJP-ARKAS ${I.sekolah || 'Sekolah'}.xlsx`);
}
function unduh(blob, nama) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama.replace(/[\\/:*?"<>|]/g, '-'); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

/* ---------------- awal ---------------- */
function gambar() {
  navigasi(); gambarUnggah();
  if (S.data) { gambarRingkasan(); gambarPrioritas(); gambarRambu(); gambarRencana(); gambarUnduh(); }
}
$('#berkas').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) terimaBerkas(f); e.target.value = ''; });
const area = $('#unggah-area');
['dragover', 'dragenter'].forEach((t) => area.addEventListener(t, (e) => { e.preventDefault(); area.classList.add('seret'); }));
['dragleave', 'drop'].forEach((t) => area.addEventListener(t, (e) => { e.preventDefault(); area.classList.remove('seret'); }));
area.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) terimaBerkas(f); });
document.addEventListener('click', (e) => { if (e.target.id === 'hapus-data' && confirm('Hapus semua data RKT dari perangkat ini?')) { ls.del(SIMPAN); S = kosong(); gambar(); } });
document.addEventListener('kunci-ai-berubah', () => { if (S.data) gambarRencana(); });
if (S.data && !bolehKe(S.aktif)) S.aktif = 'p2';
gambar();
})();
