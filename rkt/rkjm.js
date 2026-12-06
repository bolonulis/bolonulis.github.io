/* RKT Berbasis Data · RKJM 4 tahun (rencana kerja jangka menengah)
   Dasar: Permendikdasmen 26/2025 Ps. 4 ayat (1)–(5), Ps. 5 ayat (2) huruf a, (3), (4), dan Ps. 6.
   Belum ada format RKJM resmi; susunan di sini usulan aplikasi. RKJM tidak dirinci sampai rupiah:
   rupiah ada di RKT dan Lembar ARKAS. Data hanya tersimpan di perangkat ini. */
(function () {
'use strict';
const R = window.RKT, M = window.RKT_MUTU; if (!R || !M) return;
const $ = (s, el) => (el || document).querySelector(s);
const esc = R.esc;
const MAKS_LULUSAN = 4, MAKS_LAMA = 5, DANA = ['BOSP', 'APBD', 'Lainnya'];
const USULAN = 'Susunan ini usulan aplikasi; ikuti arahan dinas bila ada format daerah.';
const CONTOH = {
  visi: 'Terwujudnya murid yang beriman, bernalar kritis, gemar membaca, mandiri, dan peduli lingkungan.',
  misi: '1. Menyelenggarakan pembelajaran yang sesuai tingkat kemampuan murid.\n2. Membiasakan membaca dan bernalar dalam setiap mata pelajaran.\n3. Menumbuhkan karakter melalui kebiasaan baik di sekolah dan di rumah.\n4. Menciptakan lingkungan belajar yang aman, nyaman, dan inklusif.',
  tujuanSekolah: '1. Kemampuan literasi dan numerasi murid meningkat setiap tahun.\n2. Murid terbiasa bekerja sama dan menyelesaikan masalah.\n3. Seluruh guru menerapkan asesmen untuk memperbaiki pembelajaran.',
  peluang: 'Dukungan komite dan orang tua terhadap program sekolah.\nTersedia pelatihan guru secara daring melalui Ruang GTK.\nKerja sama dengan perpustakaan atau taman bacaan di sekitar sekolah.',
  tantangan: 'Sebagian orang tua bekerja di luar rumah sehingga pendampingan belajar di rumah terbatas.\nSebagian murid tinggal cukup jauh dari sekolah.\nAlokasi dana dapat berubah setiap tahun.',
};
const CARA = {
  visi: 'satu kalimat cita-cita sekolah untuk jangka panjang, tentang murid yang ingin dihasilkan. Bila sekolah sudah punya visi, salin saja.',
  misi: 'langkah-langkah untuk mewujudkan visi, satu baris satu misi, diawali kata kerja (menyelenggarakan, membiasakan, menumbuhkan …).',
  tujuanSekolah: 'hasil yang ingin dicapai dalam 4 tahun, satu baris satu tujuan, sebisa mungkin bisa diukur atau diamati.',
  peluang: 'hal dari luar sekolah yang bisa membantu: dukungan desa, mitra, program dinas, tokoh masyarakat, fasilitas umum di sekitar.',
  tantangan: 'hal dari luar sekolah yang bisa menghambat: keadaan ekonomi orang tua, jarak rumah, akses internet, kebiasaan di lingkungan.',
};
const CONTOH_PROGRAM = {
  kurikulum: ['Penguatan literasi dan numerasi di semua kelas melalui asesmen awal dan pembelajaran sesuai tingkat kemampuan murid.', 'Peninjauan kurikulum satuan pendidikan (KSP) setiap tahun berdasarkan hasil Rapor Pendidikan.', 'Penerapan asesmen formatif yang hasilnya dipakai guru untuk memperbaiki pembelajaran.'],
  ptk: ['Komunitas belajar guru setiap bulan untuk berbagi praktik baik pembelajaran.', 'Pengembangan kompetensi guru tentang pembelajaran berdiferensiasi melalui Ruang GTK.', 'Supervisi akademik berkala dengan umpan balik tertulis kepada guru.'],
  sarpras: ['Penambahan buku bacaan bermutu dan penataan pojok baca di setiap kelas.', 'Pemeliharaan ringan ruang kelas dan sanitasi (kerusakan ringan nonstruktural).', 'Pengadaan alat peraga matematika dan sains secara bertahap.'],
  anggaran: ['Penyusunan RKAS setiap tahun yang mengacu pada prioritas RKT.', 'Pemantauan serapan anggaran per semester bersama komite sekolah.', 'Pelaporan realisasi dana BOSP tepat waktu dan terbuka kepada warga sekolah.'],
};

/* ---------------- keadaan ---------------- */
function J() {
  const S = R.S(); const a = R.kosongRkjm(); S.rkjm = Object.assign(a, S.rkjm || {});
  ['tujuanLama', 'lulusan', 'program'].forEach((k) => { if (!Array.isArray(S.rkjm[k])) S.rkjm[k] = []; });
  return S.rkjm;
}
function simpan() { R.simpan(); }
/** Label tahun ajaran ke-i (0–3) dari periode, mis. "2026/2027". */
function tahunKe(i) {
  const m = /^(\d{4})\s*\/\s*(\d{4})/.exec(R.periodeRkjm());
  return m ? `${+m[1] + i}/${+m[2] + i}` : `Tahun ke-${i + 1}`;
}
const angkaId = (v) => { const t = parseFloat(String(v ?? '').replace(/\s|%/g, '').replace(',', '.')); return isNaN(t) ? null : t; };
const f = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const indLulusan = () => R.S().data.ind.filter((x) => /^[AB]\./.test(x.kode) && !/\.skor$/.test(x.kode));
const indKomponen = () => R.S().data.ind.filter((x) => /^[CDE]\./.test(x.kode) && !/\.skor$/.test(x.kode));
const perluTanda = (x) => x.label === 'Kurang' || x.label === 'Sedang';
const awalTeks = (x) => (x.skor === null ? (x.label || 'belum ada skor') : `${x.label ? x.label + ', ' : ''}${f(x.skor)}${x.persen ? '%' : ''}`);

/** Saran rentang target tahun ke-i (1–4): naik 3–10 poin per tahun (skala 0–100), dibatasi skala. */
function saranTahun(x, i) {
  const sr = M.saranTarget(x.kode, x.skor); if (!sr) return null;
  return { bawah: Math.min(sr.skala, +(x.skor + i * sr.naikMin).toFixed(2)), atas: Math.min(sr.skala, +(x.skor + i * sr.naikMaks).toFixed(2)), skala: sr.skala };
}
/** Pesan untuk target tahun ke-i (1–4); '' bila wajar. */
function cekTahun(x, target, i) {
  const t = angkaId(target[i - 1]); if (t === null) return String(target[i - 1] || '').trim() ? '' : '';
  const sr = saranTahun(x, i);
  if (sr && (t > sr.skala || t < 0)) return `Skala indikator ini 0–${sr.skala}.`;
  const sebelum = i === 1 ? x.skor : angkaId(target[i - 2]);
  if (sebelum !== null && sebelum !== undefined && t < sebelum) return 'Target turun dari tahun sebelumnya.';
  if (sr && t > sr.atas) return `Di atas saran (${f(sr.bawah)}–${f(sr.atas)}); tuliskan alasannya saat rapat.`;
  return '';
}
function cekKelengkapan() {
  const j = J(), L = [];
  L.push([!!j.visi.trim() && !!j.misi.trim(), 'Visi dan misi sekolah terisi']);
  L.push([j.lulusan.length > 0, `Tujuan mutu lulusan dipilih: ${j.lulusan.length}`]);
  const kosongB = M.BIDANG.filter(([k]) => !j.program.some((p) => p.bidang === k && p.uraian.trim())).map(([, n]) => n.split(' (')[0].toLowerCase());
  L.push([!kosongB.length, kosongB.length ? `Bidang tanpa program: ${kosongB.join(', ')}` : 'Keempat bidang perencanaan punya program (26/2025 Ps. 6)']);
  L.push([j.program.some((p) => p.uraian.trim() && p.tahun[0]), 'Ada program yang dimulai pada tahun pertama (bahan RKT tahun ini)']);
  const turun = j.lulusan.filter((l) => { const x = R.indDari(l.kode); return x && [1, 2, 3, 4].some((i) => /turun|Skala/.test(cekTahun(x, l.target, i))); });
  L.push([!turun.length, turun.length ? `Target perlu diperiksa: ${turun.map((l) => l.kode).join(', ')}` : 'Target tidak turun dan sesuai skala']);
  return L;
}
const siapUnduh = () => { const j = J(); return j.keadaan === 'baru' && !!j.visi.trim() && j.lulusan.length > 0 && j.program.some((p) => p.uraian.trim()); };

/* ---------------- tampilan ---------------- */
function lulusanHtml(j) {
  const sudah = new Set(j.lulusan.map((l) => l.kode));
  const pilihan = indLulusan().filter((x) => !sudah.has(x.kode));
  const baris = j.lulusan.map((l, n) => {
    const x = R.indDari(l.kode); if (!x) return '';
    return `<tr data-lul="${n}"><td><b>${esc(x.kode)}</b> ${esc(x.nama)}<br><span class="kecil">Kondisi awal: ${esc(awalTeks(x))}</span></td>
      ${[1, 2, 3, 4].map((i) => { const s = saranTahun(x, i), pesan = cekTahun(x, l.target, i); return `<td><input type="text" inputmode="decimal" data-rj-target="${i - 1}" value="${esc(l.target[i - 1])}" aria-label="Target ${esc(x.kode)} ${tahunKe(i - 1)}" placeholder="${s ? f(Math.round(((s.bawah + s.atas) / 2) * 10) / 10) : 'target'}">
        <small>${s ? `Saran ${f(s.bawah)}–${f(s.atas)}` : 'Tanpa skor: tulis target dalam kata'}</small><small class="rj-cek" data-rj-cek="${i - 1}">${esc(pesan)}</small></td>`; }).join('')}
      <td><button type="button" class="btn ghost kecil" data-rj-hapus-lul="${n}" aria-label="Hapus tujuan ${esc(x.kode)}">×</button></td></tr>`;
  }).join('');
  return `<p class="kecil">Pilih indikator hasil belajar dari Rapor (paling banyak ${MAKS_LULUSAN}). Tanda ★ = label Kurang atau Sedang, disarankan menjadi tujuan. Saran target: naik 3–10 poin per tahun (skala 0–100), sama seperti saran target RKT.</p>
    ${j.lulusan.length ? `<div class="gulir"><table class="rj-target"><tr><th>Indikator</th>${[0, 1, 2, 3].map((i) => `<th>Th${i + 1}<br><span class="kecil">${esc(tahunKe(i))}</span></th>`).join('')}<th></th></tr>${baris}</table></div>` : ''}
    ${j.lulusan.length < MAKS_LULUSAN ? `<div class="tambah-baris"><select id="rj-pilih-lul" aria-label="Pilih indikator mutu lulusan"><option value="">Pilih indikator mutu lulusan…</option>${pilihan.map((x) => `<option value="${esc(x.kode)}">${perluTanda(x) ? '★ ' : ''}${esc(x.kode)} ${esc(x.nama)}${x.label ? ' · ' + x.label : ''}</option>`).join('')}</select><button type="button" class="btn ghost" data-rj-tambah-lul>+ Tambah</button></div>` : `<p class="kecil">Sudah ${MAKS_LULUSAN} tujuan. Sedikit tujuan yang dikerjakan sungguh-sungguh lebih berdampak.</p>`}`;
}
function programHtml(j) {
  const ind = indKomponen();
  return M.BIDANG.map(([kunci, nama, dasar]) => {
    const L = j.program.map((p, n) => [p, n]).filter(([p]) => p.bidang === kunci);
    return `<div class="rj-bidang"><h4>${esc(nama.split(' (')[0])} <span class="kecil">(${esc(dasar.split(';')[0])})</span></h4>
      ${L.map(([p, n]) => `<div class="rj-program" data-prog="${n}">
        <div class="bidang"><label for="rj-u-${n}">Program</label><textarea id="rj-u-${n}" data-rj-pf="uraian" rows="2" placeholder="Program yang dijalankan selama beberapa tahun">${esc(p.uraian)}</textarea></div>
        <div class="kisi">
          <div><label for="rj-i-${n}">Indikator Rapor yang dibenahi</label><select id="rj-i-${n}" data-rj-pf="kodeI"><option value="">– tidak terkait indikator tertentu –</option>${ind.map((x) => `<option value="${esc(x.kode)}" ${p.kodeI === x.kode ? 'selected' : ''}>${perluTanda(x) ? '★ ' : ''}${esc(x.kode)} ${esc(x.nama)}</option>`).join('')}</select></div>
          <div><span class="lbl">Tahun pelaksanaan</span><div class="rj-tahun">${[0, 1, 2, 3].map((i) => `<label><input type="checkbox" data-rj-th="${i}" ${p.tahun[i] ? 'checked' : ''}> Th${i + 1}</label>`).join('')}</div></div>
          <div><label for="rj-d-${n}">Perkiraan sumber dana</label><select id="rj-d-${n}" data-rj-pf="dana">${DANA.map((d) => `<option ${p.dana === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
          <div><label for="rj-p-${n}">Penanggung jawab</label><input type="text" id="rj-p-${n}" data-rj-pf="pj" value="${esc(p.pj)}" placeholder="mis. Wakil kepala sekolah / koordinator"></div>
        </div>
        <button type="button" class="btn ghost kecil" data-rj-hapus-prog="${n}">Hapus program ini</button></div>`).join('')}
      <div class="rj-aksi"><button type="button" class="btn ghost kecil" data-rj-tambah-prog="${kunci}">+ Program</button> </div>${R.caraIsi('satu program untuk beberapa tahun: tulis apa yang dilakukan dan untuk apa, lalu centang tahun pelaksanaannya. Contoh di bawah langsung ditambahkan sebagai program baru, lalu ubah sesuai sekolah.')}${R.contohIsi(CONTOH_PROGRAM[kunci].map((t, i) => ({ teks: t, attr: `data-rj-contoh-prog="${kunci}" data-i="${i}"` })))}</div>`;
  }).join('');
}
const periksaHtml = (L) => `<ul class="periksa">${L.map(([ok, t]) => `<li class="${ok ? 'ya' : 'saran'}"><span class="ikon">${ok ? '✓' : '!'}</span> ${esc(t)}</li>`).join('')}</ul>`;

function gambar() {
  const wadah = $('#rkjm'); if (!wadah) return;
  const S = R.S(); if (!S.data) { wadah.innerHTML = ''; gambarUnduh(); return; }
  const j = J(), terbuka = Array.from(wadah.querySelectorAll('details')).map((d) => d.open), buka = (i, bawaan) => terbuka[i] ?? bawaan;
  const periodeIsian = `<div class="bidang"><label for="rj-periode">Periode RKJM (4 tahun ajaran)</label><input type="text" id="rj-periode" data-rj-f="periode" value="${esc(j.periode)}" placeholder="${esc(R.periodeRkjm() || 'mis. 2026/2027–2029/2030')}"><small>Kosongkan untuk memakai 4 tahun mulai tahun ajaran RKT: ${esc(R.periodeRkjm() || '–')}.</small></div>`;
  let isi = '';
  if (j.keadaan === 'ada') {
    isi = `${periodeIsian}
      <p class="kecil">Tulis tujuan atau sasaran utama RKJM sekolah, satu per baris (paling banyak ${MAKS_LAMA}). Di langkah 3, setiap prioritas RKT dikaitkan dengan salah satu tujuan ini.</p>
      ${Array.from({ length: MAKS_LAMA }, (_, i) => `<div class="bidang"><label for="rj-lama-${i}">Tujuan RKJM ${i + 1}</label><input type="text" id="rj-lama-${i}" data-rj-lama="${i}" value="${esc(j.tujuanLama[i] || '')}" placeholder="${i === 0 ? 'mis. Kemampuan literasi murid mencapai label Baik pada akhir periode' : ''}"></div>`).join('')}`;
  } else if (j.keadaan === 'baru') {
    isi = `${R.lipat('<b>1. Periode</b>', periodeIsian, buka(0, true))}
      ${R.lipat('<b>2. Visi, misi, tujuan, peluang, dan tantangan</b> (Ps. 4 ayat (2))', [['visi', 'Visi', 2], ['misi', 'Misi', 4], ['tujuanSekolah', 'Tujuan sekolah', 4], ['peluang', 'Peluang dari luar sekolah (untuk analisis di BAB II)', 3], ['tantangan', 'Tantangan dari luar sekolah (untuk analisis di BAB II)', 3]].map(([k, t, r]) => `<div class="bidang"><label for="rj-${k}">${t}</label>${R.caraIsi(CARA[k])}<textarea id="rj-${k}" data-rj-f="${k}" rows="${r}">${esc(j[k])}</textarea>${R.contohIsi([{ teks: CONTOH[k], attr: `data-rj-contoh="${k}"` }])}</div>`).join('') + '<p class="kecil">Bila sekolah sudah punya visi dan misi, salin saja. Visi dan misi menjadi pedoman perencanaan.</p>', buka(1, true))}
      ${R.lipat(`<b>3. Tujuan pencapaian mutu lulusan</b> (Ps. 5 ayat (3))${j.lulusan.length ? ` · ${j.lulusan.length} tujuan` : ''}`, lulusanHtml(j), buka(2, false))}
      ${R.lipat(`<b>4. Perbaikan komponen pendukung</b> per bidang (Ps. 6)${j.program.length ? ` · ${j.program.length} program` : ''}`, '<p class="kecil">Program yang mendukung tujuan mutu lulusan, dikelompokkan menurut empat bidang perencanaan. Centang tahun pelaksanaannya. Program tahun pertama menjadi bahan RKT tahun ini. Rupiah tidak perlu diisi di sini; anggaran dirinci di RKT dan Lembar ARKAS.</p>' + programHtml(j), buka(3, false))}
      <h4>Cek kelengkapan RKJM</h4><div id="rj-periksa">${periksaHtml(cekKelengkapan())}</div>
      <p class="kecil">Dokumen RKJM diunduh di langkah 5.</p>`;
  }
  wadah.innerHTML = `<h3>RKJM 4 tahun (rencana kerja jangka menengah)</h3>
    <div class="petunjuk">RKT adalah <b>penjabaran tahunan dari RKJM</b> (Permendikdasmen 26/2025 Ps. 5 ayat (4)). RKJM berjangka 4 tahun dan memuat tujuan mutu lulusan serta perbaikan komponen yang mendukungnya (Ps. 5 ayat (3)). <i>${esc(USULAN)}</i></div>
    <div class="centang rj-keadaan" role="radiogroup" aria-label="Keadaan RKJM sekolah">
      <label><input type="radio" name="rj-keadaan" data-rj-keadaan="ada" ${j.keadaan === 'ada' ? 'checked' : ''}> Sekolah <b>sudah punya RKJM</b> yang masih berlaku</label>
      <label><input type="radio" name="rj-keadaan" data-rj-keadaan="baru" ${j.keadaan === 'baru' ? 'checked' : ''}> Sekolah <b>perlu menyusun RKJM baru</b></label>
    </div>${isi}`;
  gambarUnduh();
}
function gambarUnduh() {
  const w = $('#rkjm-unduh'); if (!w) return;
  const S = R.S(); if (!S.data) { w.innerHTML = ''; return; }
  const j = J();
  let isi;
  if (j.keadaan === 'baru') {
    const kurang = [!j.visi.trim() && 'visi sekolah', !j.lulusan.length && 'minimal 1 tujuan mutu lulusan', !j.program.some((p) => p.uraian.trim()) && 'minimal 1 program perbaikan'].filter(Boolean);
    isi = `<p>Dokumen RKJM periode <b>${esc(R.periodeRkjm() || '…')}</b>, memakai kop yang sama dengan RKT. ${esc(USULAN)}</p>
      ${kurang.length ? `<div class="awas">Lengkapi dulu di langkah 2 (bagian RKJM): ${esc(kurang.join(', '))}.</div>` : ''}
      <div class="unduh-tombol"><button type="button" class="btn besar" id="unduh-rkjm" ${siapUnduh() ? '' : 'disabled'}>⬇️ Unduh RKJM 4 tahun (Word .docx)</button></div>
      <p id="rkjm-pesan" class="pesan" role="status"></p>
      <p class="kecil">Daftar isi: di Microsoft Word pilih <b>Ya</b> bila ditanya untuk memperbarui isian (<i>update fields</i>) agar nomor halaman terisi.</p>`;
  } else if (j.keadaan === 'ada') {
    isi = '<p>Sekolah memakai RKJM yang sudah ada, jadi tidak perlu mengunduh RKJM baru. Kaitan RKT dengan RKJM tercatat di RKT bagian I.E.</p>';
  } else {
    isi = '<p>Belum diisi. Di langkah 2, pilih apakah sekolah sudah punya RKJM atau perlu menyusun yang baru. Kaitan RKT dengan RKJM masuk ke RKT bagian I.E.</p>';
  }
  w.innerHTML = `<h2>RKJM 4 tahun</h2>${isi}`;
}
function perbaruiTurunan() { const y = window.scrollY; R.gambarPrioritas(); R.gambarUnduh(); R.navigasi(); window.scrollTo(0, y); }

/* ---------------- kejadian ---------------- */
document.addEventListener('rkt-digambar', gambar);
document.addEventListener('input', (e) => {
  const t = e.target; if (!t.closest('#rkjm')) return; const j = J();
  if (t.dataset.rjF) j[t.dataset.rjF] = t.value;
  if (t.dataset.rjLama !== undefined) j.tujuanLama[+t.dataset.rjLama] = t.value;
  const pr = t.closest('[data-prog]'); if (pr && t.dataset.rjPf && t.tagName !== 'SELECT') j.program[+pr.dataset.prog][t.dataset.rjPf] = t.value;
  const lu = t.closest('[data-lul]');
  if (lu && t.dataset.rjTarget !== undefined) {
    const l = j.lulusan[+lu.dataset.lul]; l.target[+t.dataset.rjTarget] = t.value; const x = R.indDari(l.kode);
    lu.querySelectorAll('[data-rj-cek]').forEach((el) => { el.textContent = cekTahun(x, l.target, +el.dataset.rjCek + 1); });
  }
  simpan(); const p = $('#rj-periksa'); if (p) p.innerHTML = periksaHtml(cekKelengkapan());
});
document.addEventListener('change', (e) => {
  const t = e.target; if (!t.closest('#rkjm')) return; const j = J();
  if (t.dataset.rjKeadaan) { j.keadaan = t.dataset.rjKeadaan; simpan(); gambar(); perbaruiTurunan(); return; }
  const pr = t.closest('[data-prog]');
  if (pr && t.dataset.rjTh !== undefined) j.program[+pr.dataset.prog].tahun[+t.dataset.rjTh] = t.checked;
  if (pr && t.dataset.rjPf && t.tagName === 'SELECT') j.program[+pr.dataset.prog][t.dataset.rjPf] = t.value;
  simpan(); const p = $('#rj-periksa'); if (p) p.innerHTML = periksaHtml(cekKelengkapan());
  // Tujuan RKJM dipakai di langkah 3 dan unduhan: perbarui setelah isian selesai diketik.
  if (t.dataset.rjLama !== undefined || t.dataset.rjTarget !== undefined || t.dataset.rjF === 'periode' || t.dataset.rjF === 'visi') { gambarUnduh(); perbaruiTurunan(); }
});
document.addEventListener('click', async (e) => {
  const t = e.target;
  if (t.id === 'unduh-rkjm') { await R.jalankanUnduh(t, unduhWord, '#rkjm-pesan'); return; }
  if (!t.closest('#rkjm')) return; const j = J();
  const ulang = () => { simpan(); gambar(); perbaruiTurunan(); };
  if (t.dataset.rjContoh) { const k = t.dataset.rjContoh; if (j[k].trim() && !confirm('Ganti isian yang sudah ada dengan contoh?')) return; j[k] = CONTOH[k]; ulang(); const a = $('#rj-' + k); if (a) a.focus(); return; }
  if (t.matches('[data-rj-tambah-lul]')) { const kode = $('#rj-pilih-lul').value; if (!kode) return; if (j.lulusan.length >= MAKS_LULUSAN) return; j.lulusan.push({ kode, target: ['', '', '', ''] }); ulang(); return; }
  if (t.dataset.rjHapusLul !== undefined) { j.lulusan.splice(+t.dataset.rjHapusLul, 1); ulang(); return; }
  if (t.dataset.rjTambahProg) { j.program.push({ id: 'p' + Date.now(), bidang: t.dataset.rjTambahProg, kodeI: '', uraian: '', tahun: [true, true, true, true], dana: 'BOSP', pj: '' }); ulang(); return; }
  if (t.dataset.rjContohProg) { j.program.push({ id: 'p' + Date.now(), bidang: t.dataset.rjContohProg, kodeI: '', uraian: CONTOH_PROGRAM[t.dataset.rjContohProg][+t.dataset.i], tahun: [true, true, true, true], dana: 'BOSP', pj: '' }); ulang(); return; }
  if (t.dataset.rjHapusProg !== undefined) { j.program.splice(+t.dataset.rjHapusProg, 1); ulang(); }
});

/* ---------------- dokumen Word ----------------
   Uraian disusun dari data sekolah sendiri: angka Rapor, sub-indikator, sebaran kemampuan murid,
   akar masalah dan inspirasi dari lembar rekomendasi Rapor, serta isian sekolah. Tidak ada angka karangan. */
const ISTILAH = [
  ['Rencana Kerja Jangka Menengah (RKJM)', 'Rencana kerja sekolah untuk 4 tahun yang menggambarkan tujuan pencapaian mutu lulusan dan perbaikan komponen pendukungnya (Permendikdasmen 26/2025 Ps. 5 ayat (2) dan (3)).'],
  ['Rencana Kerja Tahunan (RKT)', 'Rencana kerja jangka pendek 1 tahun sebagai penjabaran rinci RKJM; di unduhan Rapor 2026 disebut Lembar Kerja RKJP (Ps. 5 ayat (4)).'],
  ['Rencana Kegiatan dan Anggaran Sekolah (RKAS)', 'Rencana kegiatan dan anggaran tahunan yang disusun berdasarkan RKT (Ps. 5 ayat (6)).'],
  ['Rapor Pendidikan', 'Laporan hasil evaluasi sistem pendidikan yang memuat indikator mutu dan relevansi layanan satuan pendidikan.'],
  ['Perencanaan Berbasis Data (PBD)', 'Cara menyusun rencana melalui tahap identifikasi, refleksi akar masalah, dan benahi dengan memakai data Rapor Pendidikan dan data lain.'],
  ['Indikator', 'Ukuran mutu dalam Rapor Pendidikan, misalnya A.1 Kemampuan Literasi, dengan label Baik, Sedang, atau Kurang.'],
  ['Akar masalah', 'Penyebab utama suatu capaian yang dapat diintervensi sekolah, biasanya berupa indikator proses pada dimensi D.'],
  ['Evaluasi diri', 'Penilaian sekolah atas data kualitas pengelolaan, proses pembelajaran, dan hasil belajar murid sebagai dasar perencanaan (Ps. 4 ayat (1) dan (3)).'],
];
const PERAN = [
  ['Kepala sekolah', 'Memimpin penyusunan, menetapkan RKJM dan RKT, serta memastikan program berjalan.'],
  ['Tim penjaminan mutu sekolah', 'Memetakan mutu, menyusun rancangan, memantau pelaksanaan, dan menyiapkan bahan peninjauan tahunan.'],
  ['Pendidik', 'Melaksanakan program pembelajaran dan asesmen, serta memberi masukan dari kelas.'],
  ['Tenaga kependidikan', 'Mendukung administrasi, data, sarana, dan pelaporan.'],
  ['Komite sekolah', 'Ikut menyusun dan menyetujui rencana, serta memantau pelaksanaan bersama sekolah (Ps. 4 ayat (4)).'],
  ['Pengawas sekolah', 'Mendampingi penyusunan dan memberi umpan balik atas pelaksanaan.'],
];
const JADWAL = [
  ['Awal tahun ajaran (Juli)', 'Menyusun RKT dari program RKJM tahun berjalan; menetapkan RKT dan RKAS.'],
  ['Setiap bulan', 'Tim penjaminan mutu mengecek target proses RKT dan mencatat tindakan korektif, preventif, atau pemeliharaan.'],
  ['Akhir semester ganjil (Desember)', 'Evaluasi tengah tahun pelaksanaan program dan serapan anggaran bersama komite.'],
  ['Setelah Rapor Pendidikan terbit', 'Membandingkan capaian dengan target BAB IV; menyesuaikan target dan program bila perlu.'],
  ['Akhir tahun ajaran (Juni)', 'Evaluasi program tahunan sebagai bahan evaluasi diri dan RKT tahun berikutnya.'],
];
async function unduhWord() {
  if (!siapUnduh()) throw new Error('Lengkapi dulu bagian RKJM di langkah 2.');
  const D = await R.pustakaDocx(), W = R.alatWord(D), { par, tengah, tabel, kosongP, LEBAR } = W;
  const sub = (t) => (/^[A-Z]\. /.test(t) ? W.subIsi(t) : W.sub(t));
  const S = R.S(), j = J(), I = S.identitas, d = S.data, P = S.profil, Id = S.identifikasi, periode = R.periodeRkjm() || '…';
  const sekolah = I.sekolah || 'sekolah', tahunR = d.tahun || '…';
  const butir = (L, huruf) => L.map((x, i) => par(`${huruf ? 'abcdefghij'[i] + '.' : i + 1 + '.'} ${x}`, { indent: { left: 360, hanging: 360 } }));
  const baris = (t) => String(t || '').split(/\n+/).map((x) => x.replace(/^\s*(\d+[.)]|[-•])\s*/, '').trim()).filter(Boolean);
  const std = (kode) => M.PENDEK[M.snp(kode)] || '–';
  const p = (t, o = {}) => par(t, Object.assign({ after: 80 }, o));
  const bab = (t) => W.babIsi(t);
  const skorT = (x) => (x.skor === null ? (x.skorTeks || '–') : `${f(x.skor)}${x.persen ? '%' : ''}`);
  const NT = R.NAMA_TINGKAT;
  /** Kalimat keadaan satu indikator. */
  function infoInd(x) {
    const bag = [`${x.kode} ${x.nama} ${x.label ? 'berlabel ' + x.label : 'belum berlabel'}${x.skor !== null ? ' dengan skor ' + skorT(x) : ''}`];
    if (x.ubah !== null && x.lalu) bag.push(`${x.ubah < 0 ? 'turun' : x.ubah > 0 ? 'naik' : 'tetap'}${x.ubah ? ' ' + f(Math.abs(x.ubah)) + ' poin' : ''} dibanding tahun lalu (${x.lalu})`);
    else if (x.instrumenBeda) bag.push('tidak dapat dibandingkan dengan tahun lalu karena instrumennya berubah');
    if (x.kab) bag.push(`peringkat kabupaten/kota ${NT[x.kab]}`);
    if (x.nas) bag.push(`peringkat nasional ${NT[x.nas]}`);
    return bag.join('; ') + '.';
  }
  const sebutNama = (L, n = 6) => L.slice(0, n).map((x) => `${x.kode} ${x.nama} (${x.label || '–'}${x.skor !== null ? ', ' + skorT(x) : ''})`).join('; ') + (L.length > n ? `; dan ${L.length - n} indikator lain` : '');
  const anak = (x) => d.ind.filter((y) => y.kode.startsWith(x.kode + '.') && !/\.skor$/.test(y.kode));
  const induk = (kode) => kode.split('.').slice(0, 2).join('.');
  const namaBidang = (k) => ((M.BIDANG.find(([b]) => b === k) || ['', ''])[1]).split(' (')[0];
  const progAktif = j.program.filter((x) => x.uraian.trim());
  const hit = { Kurang: 0, Sedang: 0, Baik: 0 }; d.ind.forEach((x) => { if (x.label) hit[x.label]++; });
  const pp = R.perluPerhatian(), turun = R.palingTurun(), naik = R.palingNaik(), kuat = R.sudahBaik(), A1 = R.indDari('A.1'), A2 = R.indDari('A.2');
  const tujuan = R.tujuanRkjm();

  /* ---- sampul ---- */
  const sampul = [
    ...(S.demo ? [tengah('CONTOH DENGAN DATA FIKTIF, BUKAN DOKUMEN SEKOLAH MANA PUN', { bold: true, size: 20 })] : []),
    ...Array.from({ length: 6 }, () => kosongP()),
    tengah('RENCANA KERJA JANGKA MENENGAH', { bold: true, size: 36 }), tengah('(RKJM)', { bold: true, size: 32, after: 240 }),
    tengah('TAHUN AJARAN ' + periode, { bold: true, size: 28 }), ...Array.from({ length: 6 }, () => kosongP()),
    tengah(sekolah.toUpperCase(), { bold: true, size: 32 }), tengah('NPSN: ' + (I.npsn || '…'), { size: 24 }), tengah(I.alamat || '', { size: 22 }),
    ...Array.from({ length: 6 }, () => kosongP()),
    tengah((I.pemerintah || '').toUpperCase(), { bold: true, size: 24 }), tengah('TAHUN ' + (/^(\d{4})/.exec(I.ta || '') || ['', '…'])[1], { bold: true, size: 24 }),
  ];
  /* ---- pengesahan, kata pengantar, daftar isi ---- */
  const awal = [...await W.kop(),
    W.babIsi('LEMBAR PENGESAHAN', { halamanBaru: false, size: 22, after: 120 }),
    p(`Rencana Kerja Jangka Menengah (RKJM) ${sekolah} tahun ajaran ${periode} telah disusun bersama komite sekolah dan ditetapkan oleh kepala sekolah sesuai Permendikdasmen 26/2025 Pasal 4 ayat (4) dan (5).`),
    W.daftarTitik([['Nama sekolah', sekolah], ['NPSN', I.npsn || '…'], ['Alamat', I.alamat || '…'], ['Periode', periode], ['Ditetapkan di', I.tempat || '…'], ['Tanggal', I.tanggal || '…']]), kosongP(),
    W.ttd([W.blokTtd(['Menyetujui,'], 'Ketua Komite Sekolah', I.komite), W.blokTtd([`${I.tempat || '……'}, ${I.tanggal || '……………… 20…'}`], 'Kepala Sekolah', I.ks, I.nipks)]),
    ...(I.pengawas ? [kosongP(), W.ttd([W.blokTtd(['Mengetahui,'], 'Pengawas Sekolah', I.pengawas, I.nippengawas)])] : []),
    bab('KATA PENGANTAR'),
    p(`Puji syukur kami panjatkan ke hadirat Tuhan Yang Maha Esa, karena atas rahmat-Nya Rencana Kerja Jangka Menengah (RKJM) ${sekolah} tahun ajaran ${periode} dapat diselesaikan.`),
    p(`RKJM ini disusun berdasarkan evaluasi diri sekolah, terutama data Rapor Pendidikan tahun ${tahunR}, dan berpedoman pada visi, misi, dan tujuan sekolah. Dokumen ini menjadi arah perbaikan mutu selama empat tahun ke depan dan menjadi acuan penyusunan Rencana Kerja Tahunan (RKT) serta Rencana Kegiatan dan Anggaran Sekolah (RKAS) setiap tahun.`),
    p('Penyusunan RKJM melibatkan kepala sekolah, pendidik, tenaga kependidikan, dan komite sekolah. Terima kasih kami sampaikan kepada semua pihak yang telah memberikan data, gagasan, dan waktu. Kami menyadari dokumen ini masih dapat disempurnakan; karena itu RKJM akan ditinjau setiap tahun setelah Rapor Pendidikan terbaru terbit.'),
    kosongP(), W.ttd([[{ t: '' }], W.blokTtd([`${I.tempat || '……'}, ${I.tanggal || '……………… 20…'}`], 'Kepala Sekolah', I.ks, I.nipks)]),
    bab('DAFTAR ISI'),
  ];

  /* ---- BAB I ---- */
  const bab1 = [bab('BAB I\nPENDAHULUAN'), sub('A. Latar Belakang'),
    p('Permendikdasmen 26/2025 tentang Standar Pengelolaan menetapkan bahwa perencanaan kegiatan pendidikan dituangkan dalam rencana kerja satuan pendidikan, yang terdiri atas rencana kerja jangka menengah untuk 4 (empat) tahun dan rencana kerja jangka pendek untuk 1 (satu) tahun (Pasal 5 ayat (1) dan (2)). Rencana kerja jangka menengah menggambarkan tujuan pencapaian mutu lulusan dan perbaikan komponen yang mendukung peningkatan mutu lulusan (Pasal 5 ayat (3)), sedangkan rencana kerja tahunan merupakan penjabaran rincinya (Pasal 5 ayat (4)).'),
    p('Perencanaan bertujuan meningkatkan kualitas proses pembelajaran dan hasil belajar murid secara berkelanjutan berdasarkan evaluasi diri, yang meliputi data kualitas pengelolaan, proses pembelajaran, dan hasil belajar murid (Pasal 4 ayat (1) dan (3)). Karena itu RKJM ini disusun dari data, bukan dari kebiasaan tahun-tahun sebelumnya.'),
    p(`Rapor Pendidikan tahun ${tahunR} ${sekolah} memuat ${d.ind.length} indikator: ${hit.Kurang} berlabel Kurang, ${hit.Sedang} berlabel Sedang, dan ${hit.Baik} berlabel Baik.${A1 ? ' Kemampuan literasi ' + (A1.label ? 'berlabel ' + A1.label : '') + (A1.skor !== null ? ' (' + skorT(A1) + ')' : '') : ''}${A2 ? ', sedangkan kemampuan numerasi ' + (A2.label ? 'berlabel ' + A2.label : '') + (A2.skor !== null ? ' (' + skorT(A2) + ')' : '') : ''}.${pp.length ? ` Terdapat ${pp.length} indikator yang perlu perhatian, antara lain ${sebutNama(pp, 4)}.` : ''}`),
    p(`Data tersebut dibahas bersama pendidik, tenaga kependidikan, dan komite untuk menetapkan ${j.lulusan.length} tujuan mutu lulusan dan ${progAktif.length} program perbaikan pada empat bidang perencanaan selama tahun ajaran ${periode}.`),
    sub('B. Dasar Hukum'), ...butir([...R.DASAR, `Rapor Pendidikan ${sekolah} tahun ${tahunR}${d.diperbarui ? ' (' + d.diperbarui + ')' : ''}.`]),
    sub('C. Tujuan Penyusunan'), ...butir(['Menetapkan arah perbaikan mutu sekolah selama empat tahun berdasarkan evaluasi diri.', 'Menetapkan tujuan pencapaian mutu lulusan beserta target bertahap setiap tahun.', 'Menetapkan program perbaikan komponen pendukung pada bidang kurikulum dan pembelajaran, tenaga kependidikan, sarana dan prasarana, serta penganggaran.', 'Menjadi acuan penyusunan RKT dan RKAS setiap tahun.', 'Menjadi dasar pemantauan, evaluasi, dan peninjauan oleh tim penjaminan mutu sekolah bersama komite.']),
    sub('D. Manfaat'), ...butir(['Bagi murid: mendapat layanan belajar yang terus membaik sesuai kebutuhannya.', 'Bagi pendidik: memiliki arah pengembangan pembelajaran dan kompetensi yang jelas dan berkesinambungan.', 'Bagi kepala sekolah: memiliki pedoman pengambilan keputusan dan penggunaan anggaran yang terarah.', 'Bagi komite dan orang tua: dapat mengetahui, mendukung, dan memantau arah pengembangan sekolah.', 'Bagi dinas pendidikan dan pengawas: memiliki bahan pembinaan yang berbasis data sekolah.']),
    sub('E. Ruang Lingkup'), p(`RKJM ini berlaku untuk tahun ajaran ${periode} (${[0, 1, 2, 3].map(tahunKe).join(', ')}) dan mencakup empat bidang perencanaan sesuai Permendikdasmen 26/2025 Pasal 6: kurikulum dan pembelajaran; tenaga kependidikan; sarana dan prasarana; serta penganggaran.`),
    sub('F. Pengertian Istilah'), tabel(['Istilah', 'Pengertian'], ISTILAH, [3000, LEBAR - 3000]),
    sub('G. Sistematika'), p(`${USULAN} Susunan bab mengikuti isi yang diatur Permendikdasmen 26/2025 Pasal 4–6:`), ...butir(['BAB I Pendahuluan', 'BAB II Kondisi Awal Sekolah (Evaluasi Diri)', 'BAB III Visi, Misi, dan Tujuan Sekolah', 'BAB IV Tujuan Pencapaian Mutu Lulusan', 'BAB V Perbaikan Komponen Pendukung', 'BAB VI Rencana Pelaksanaan per Tahun', 'BAB VII Pembiayaan', 'BAB VIII Pemantauan, Evaluasi, dan Peninjauan', 'BAB IX Penutup']),
  ];

  /* ---- BAB II ---- */
  const peta = R.petaSNP();
  const bab2 = [bab('BAB II\nKONDISI AWAL SEKOLAH (EVALUASI DIRI)'),
    p(`Bab ini memuat hasil evaluasi diri ${sekolah} sebagai dasar penyusunan RKJM (Permendikdasmen 26/2025 Pasal 4 ayat (1) dan (3)). Sumber utamanya adalah Rapor Pendidikan tahun ${tahunR}, dilengkapi profil sekolah dan hasil diskusi warga sekolah.`),
    sub('A. Profil Sekolah'),
    tabel(['Uraian', 'Keterangan'], [['Nama sekolah', sekolah], ['NPSN', I.npsn || '…'], ['Alamat', I.alamat || '…'], ['Status / letak', `${P.status} / ${P.lokasi}`], ['Jumlah murid / rombel', `${P.murid || '…'} murid / ${P.rombel || '…'} rombel`], ['Guru ASN / non-ASN', `${P.guruAsn || 0} / ${P.guruNon || 0} orang`], ['Tenaga kependidikan', `${P.tendik || 0} orang`], ['Murid berkebutuhan khusus', `${P.abk || 0} orang`], ...(P.catatan ? [['Catatan lingkungan', P.catatan]] : [])], [3000, LEBAR - 3000]),
    p(`${sekolah} berstatus ${String(P.status || '').toLowerCase()} dan berada di wilayah ${String(P.lokasi || '').toLowerCase()}, dengan ${P.murid || '…'} murid dalam ${P.rombel || '…'} rombongan belajar. Sekolah didukung ${R.guru()} pendidik dan ${P.tendik || 0} tenaga kependidikan${R.num(P.murid) && R.guru() ? `, sehingga rata-rata satu pendidik melayani sekitar ${f(Math.round((R.num(P.murid) / R.guru()) * 10) / 10)} murid` : ''}.`, { before: 80 }),
    sub('B. Ringkasan Capaian Rapor Pendidikan'),
    p(`Dari ${d.ind.length} indikator yang terbaca, ${hit.Kurang} berlabel Kurang, ${hit.Sedang} berlabel Sedang, dan ${hit.Baik} berlabel Baik. Label dibaca lebih dulu daripada angka, karena batas setiap indikator berbeda.`),
    ...[A1, A2].filter(Boolean).map((x) => p(infoInd(x))),
    sub('C. Uraian Mutu per Standar Nasional Pendidikan'),
    p('Indikator Rapor Pendidikan dikelompokkan ke standar yang paling dekat; aspek input, proses, dan output mengikuti Kepmendikdasmen 63/2026.'),
    tabel(['Standar', 'Aspek', 'Jumlah', 'Kurang', 'Sedang', 'Baik'], peta.map((r) => ['Standar ' + r.nama, r.aspek || '–', String(r.n), String(r.kurang.length), String(r.sedang.length), String(r.baik.length)]), [3600, 1238, 1200, 1200, 1200, 1200]),
    ...peta.flatMap((r, i) => [par(`${i + 1}. Standar ${r.nama}`, { bold: true, before: 100, keepNext: true }),
      p(!r.n ? 'Tidak ada indikator Rapor yang langsung mewakili standar ini. Mutunya dievaluasi dengan data sekolah sendiri, misalnya dokumen, hasil observasi, dan catatan pelaksanaan.'
        : `Standar ini diwakili ${r.n} indikator Rapor: ${r.kurang.length} Kurang, ${r.sedang.length} Sedang, dan ${r.baik.length} Baik.${r.kurang.length + r.sedang.length ? ' Yang perlu perhatian: ' + sebutNama([...r.kurang, ...r.sedang], 5) + '.' : ' Seluruh indikatornya sudah berlabel Baik dan perlu dipertahankan.'}${r.baik.length && r.kurang.length + r.sedang.length ? ' Yang sudah baik antara lain ' + sebutNama(r.baik, 3) + '.' : ''}`)]),
  ];
  const prop = ['A.1', 'A.2'].filter((k) => d.proporsi[k] && R.indDari(k));
  if (prop.length) {
    bab2.push(sub('D. Sebaran Kemampuan Literasi dan Numerasi Murid'), p('Sebaran ini menunjukkan proporsi murid pada setiap tingkat kemampuan. Murid pada tingkat Dasar dan Perlu Intervensi Khusus memerlukan pendampingan yang lebih intensif.'));
    prop.forEach((k) => { const L = d.proporsi[k], x = R.indDari(k); const bawah = L.filter((q) => /dasar|intervensi/i.test(q.tingkat)).reduce((a, q) => a + (q.nilai || 0), 0);
      bab2.push(par(x.nama, { bold: true, keepNext: true }), tabel(['Tingkat kemampuan', 'Persentase murid'], L.map((q) => [q.tingkat, q.teks || '–']), [5000, LEBAR - 5000]), p(`Sebanyak ${f(bawah)}% murid masih berada pada tingkat Dasar atau Perlu Intervensi Khusus untuk ${x.nama.toLowerCase()}.`, { before: 60 })); });
  }
  const hurufII = (n) => 'ABCDEFGHIJKL'[n + (prop.length ? 1 : 0)];
  bab2.push(sub(`${hurufII(3)}. Indikator yang Perlu Perhatian`), p('Urutan: label Kurang, lalu Sedang, lalu yang peringkat kabupaten/kotanya bawah.'),
    tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Skor', 'Perubahan'], pp.map((x) => [x.kode, x.nama, std(x.kode), x.label || '–', R.skorTampil(x), x.ubah === null ? '–' : x.ubahTeks]), [1000, 3238, 1400, 1100, 1300, 1600]),
    sub(`${hurufII(4)}. Indikator yang Paling Turun dan Paling Naik`),
    tabel(['Kode', 'Indikator', 'Tahun lalu', 'Sekarang', 'Perubahan'], turun.map((x) => [x.kode, x.nama, x.lalu, R.skorTampil(x), x.ubahTeks]), [1000, 4038, 1500, 1500, 1600]),
    ...(turun.length ? [p(`Penurunan terbesar terjadi pada ${sebutNama(turun, 3)}. Penurunan ini perlu ditelusuri penyebabnya sebelum menetapkan program.`, { before: 60 })] : []),
    ...(naik.length ? [kosongP(), tabel(['Kode', 'Indikator yang paling naik', 'Tahun lalu', 'Sekarang', 'Perubahan'], naik.map((x) => [x.kode, x.nama, x.lalu, R.skorTampil(x), x.ubahTeks]), [1000, 4038, 1500, 1500, 1600]), p('Kenaikan ini menunjukkan praktik yang berhasil dan perlu dijaga keberlanjutannya.', { before: 60 })] : []),
    sub(`${hurufII(5)}. Kekuatan Sekolah`), tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Peringkat kab/kota'], kuat.map((x) => [x.kode, x.nama, std(x.kode), x.label, x.kab ? NT[x.kab] : '–']), [1000, 3638, 1400, 1100, 2500]),
    sub(`${hurufII(6)}. Hasil Diskusi Warga Sekolah`),
    tabel(['Pertanyaan pemantik', 'Hasil diskusi'], [['Kinerja yang sudah berjalan baik', Id.baik || '–'], ['Kinerja yang perlu penguatan', Id.penguatan || '–'], ['Penyebab dari kegiatan tahun lalu', Id.penyebab || '–']], [3200, LEBAR - 3200]));
  const ev = (Id.evaluasi || []).filter((v) => String(v.program).trim());
  bab2.push(sub(`${hurufII(7)}. Evaluasi Program Tahun Lalu`), ev.length ? tabel(['Program/kegiatan', 'Target', 'Capaian', 'Sebab utama', 'Tindak lanjut'], ev.map((v) => [v.program, v.target || '–', v.capaian, v.sebab || '–', v.lanjut]), [2400, 1700, 1100, 3138, 1300]) : p('Belum ada catatan evaluasi program tahun lalu. Mulai periode ini, hasil peninjauan tahunan (BAB VIII) menjadi bahan evaluasi.'));
  bab2.push(sub(`${hurufII(8)}. Analisis Kekuatan, Kelemahan, Peluang, dan Tantangan`),
    tabel(['Unsur', 'Uraian'], [['Kekuatan (dari dalam sekolah)', kuat.length ? kuat.slice(0, 6).map((x) => `${x.kode} ${x.nama}`).join('\n') : '–'], ['Kelemahan (dari dalam sekolah)', pp.length ? pp.slice(0, 6).map((x) => `${x.kode} ${x.nama} (${x.label || '–'})`).join('\n') : '–'], ['Peluang (dari luar sekolah)', j.peluang.trim() || '… (diisi sekolah)'], ['Tantangan (dari luar sekolah)', j.tantangan.trim() || '… (diisi sekolah)']], [3000, LEBAR - 3000]),
    sub(`${hurufII(9)}. Kesimpulan Evaluasi Diri`),
    p(`Berdasarkan uraian di atas, prioritas perbaikan ${sekolah} untuk empat tahun ke depan diarahkan pada ${j.lulusan.map((l) => { const x = R.indDari(l.kode); return x ? x.nama.toLowerCase() : l.kode; }).join(', ') || 'mutu lulusan'}, dengan memperbaiki proses pembelajaran dan komponen pendukung yang menjadi akar masalahnya. Kekuatan sekolah${kuat.length ? ', seperti ' + kuat.slice(0, 2).map((x) => x.nama.toLowerCase()).join(' dan ') + ',' : ''} dimanfaatkan sebagai modal pelaksanaan program.`));

  /* ---- BAB III ---- */
  const bab3 = [bab('BAB III\nVISI, MISI, DAN TUJUAN SEKOLAH'),
    p('Perencanaan kegiatan pendidikan berpedoman pada visi, misi, dan tujuan satuan pendidikan (Permendikdasmen 26/2025 Pasal 4 ayat (2)). Visi menjadi cita-cita bersama, misi menjadi cara mencapainya, dan tujuan menjadi hasil yang ingin dicapai.'),
    sub('A. Visi'), par(`"${j.visi.trim()}"`, { italics: true, align: D.AlignmentType.CENTER, before: 60, after: 120 }),
    sub('B. Misi'), ...butir(baris(j.misi)),
    sub('C. Tujuan Sekolah'), ...(baris(j.tujuanSekolah).length ? butir(baris(j.tujuanSekolah)) : [p('…')]),
    sub('D. Keterkaitan dengan Tujuan Mutu Lulusan RKJM'),
    p('Visi, misi, dan tujuan sekolah diwujudkan melalui tujuan mutu lulusan berikut, yang dirinci pada BAB IV:'), ...butir(tujuan),
  ];

  /* ---- BAB IV ---- */
  const th = [0, 1, 2, 3].map((i) => `Th${i + 1}\n${tahunKe(i)}`);
  const tTeks = (x, v) => { const t = String(v || '').trim(); return t ? t + (x.persen && angkaId(t) !== null && !/%/.test(t) ? '%' : '') : '–'; };
  const bab4 = [bab('BAB IV\nTUJUAN PENCAPAIAN MUTU LULUSAN'),
    p('Tujuan mutu lulusan diambil dari indikator hasil belajar Rapor Pendidikan (Permendikdasmen 26/2025 Pasal 5 ayat (3)). Target ditetapkan bertahap setiap tahun: cukup menantang, tetapi masih dapat dicapai. Sebagai pegangan, kenaikan yang wajar adalah 3–10 poin per tahun pada skala 0–100.'),
    sub('A. Ringkasan Tujuan dan Target'),
    tabel(['No', 'Indikator', 'Kondisi awal', ...th], j.lulusan.map((l, n) => { const x = R.indDari(l.kode) || { kode: l.kode, nama: '', skor: null }; return [String(n + 1), `${x.kode} ${x.nama}`, awalTeks(x), ...l.target.map((v) => tTeks(x, v))]; }), [520, 2230, 1488, 1350, 1350, 1350, 1350]),
  ];
  j.lulusan.forEach((l, n) => {
    const x = R.indDari(l.kode); if (!x) return;
    const kt = induk(x.kode), rek = [...d.rek22, ...d.rek21].filter((r) => r.kodeI === kt);
    const akarUnik = []; rek.forEach((r) => { if (r.kodeA && !akarUnik.some((a) => a.kodeA === r.kodeA)) akarUnik.push(r); });
    const akarKode = akarUnik.map((r) => r.kodeA);
    const pendukung = progAktif.filter((q) => q.kodeI && (akarKode.some((a) => q.kodeI === a || q.kodeI.startsWith(a + '.') || a.startsWith(q.kodeI + '.')) || induk(q.kodeI) === kt));
    const sub2 = anak(x).filter((y) => y.skor !== null || y.label);
    const alasan = [x.label === 'Kurang' && 'berlabel Kurang', x.label === 'Sedang' && 'berlabel Sedang', x.ubah !== null && x.ubah < 0 && `turun ${f(Math.abs(x.ubah))} poin dari tahun lalu`, x.kab >= 4 && `peringkat kabupaten/kota ${NT[x.kab]}`].filter(Boolean);
    bab4.push(sub(`${'BCDEFG'[n]}. Tujuan ${n + 1}: ${x.kode} ${x.nama}`),
      par('1) Kondisi awal', { bold: true, keepNext: true }), p(infoInd(x)), ...(x.capaian ? [p(`Keterangan capaian pada Rapor: ${x.capaian}.`)] : []),
      ...(sub2.length ? [p('Rincian sub-indikator:', { keepNext: true }), tabel(['Kode', 'Sub-indikator', 'Label', 'Skor'], sub2.map((y) => [y.kode, y.nama, y.label || '–', R.skorTampil(y)]), [1000, 5438, 1500, 1700])] : []),
      par('2) Alasan dipilih', { bold: true, keepNext: true, before: 80 }),
      p(alasan.length ? `Indikator ini dipilih karena ${alasan.join(', ')}. Indikator ini merupakan hasil belajar yang menjadi inti mutu lulusan, sehingga perbaikannya berdampak langsung pada murid.` : 'Indikator ini dipilih bersama warga sekolah sebagai prioritas mutu lulusan agar capaian yang sudah ada dapat dipertahankan dan ditingkatkan.'),
      par('3) Target bertahap', { bold: true, keepNext: true }),
      tabel(['Tahun ajaran', 'Target', 'Kenaikan dari tahun sebelumnya'], [0, 1, 2, 3].map((i) => { const t = angkaId(l.target[i]), s = i ? angkaId(l.target[i - 1]) : x.skor; return [tahunKe(i), tTeks(x, l.target[i]), t !== null && s !== null && s !== undefined ? (t - s >= 0 ? '+' : '') + f(+(t - s).toFixed(2)) + ' poin' : '–']; }), [3000, 3000, LEBAR - 6000]),
      p(`Rumusan tujuan: ${tujuan[n] || '…'}.`, { before: 60 }),
      par('4) Akar masalah dan strategi pencapaian', { bold: true, keepNext: true }),
      ...(akarUnik.length ? [p('Lembar rekomendasi Rapor Pendidikan menunjukkan akar masalah berikut beserta inspirasi kegiatan benahi:'), tabel(['Akar masalah', 'Mengapa penting', 'Inspirasi kegiatan dari Rapor'], akarUnik.slice(0, 3).map((r) => [`${r.kodeA} ${r.namaA}`, r.penting || '–', r.inspirasi.slice(0, 3).map((q, i) => `${i + 1}. ${q.pendek}`).join('\n') || '–']), [2400, 3200, LEBAR - 5600])] : [p('Lembar rekomendasi Rapor tidak memuat akar masalah untuk indikator ini. Akar masalah ditelusuri melalui diskusi warga sekolah dan data pendukung.')]),
      p(pendukung.length ? `Program RKJM yang mendukung tujuan ini: ${pendukung.map((q) => q.uraian.replace(/\.$/, '')).join('; ')}.` : 'Tujuan ini didukung oleh program perbaikan pada BAB V, terutama bidang kurikulum dan pembelajaran serta tenaga kependidikan.', { before: 60 }),
      par('5) Indikator keberhasilan', { bold: true, keepNext: true }),
      ...butir([`Skor ${x.kode} pada Rapor Pendidikan mencapai target setiap tahun, dan pada akhir periode mencapai ${tTeks(x, [...l.target].reverse().find((v) => String(v || '').trim()))}.`, ...(d.proporsi[x.kode] ? ['Proporsi murid pada tingkat Dasar dan Perlu Intervensi Khusus berkurang setiap tahun.'] : []), 'Program pendukung terlaksana sesuai tahun pelaksanaan dan tercatat dalam evaluasi bulanan RKT.']));
  });

  /* ---- BAB V ---- */
  const bab5 = [bab('BAB V\nPERBAIKAN KOMPONEN PENDUKUNG'),
    p('Perbaikan komponen pendukung adalah program yang memperbaiki proses dan sumber daya sekolah agar tujuan mutu lulusan tercapai (Permendikdasmen 26/2025 Pasal 5 ayat (3)). Program dikelompokkan menurut empat bidang perencanaan (Pasal 6). Tanda ✓ pada kolom 1–4 menunjukkan tahun pelaksanaan (tahun ke-1 sampai ke-4: ' + [0, 1, 2, 3].map(tahunKe).join(', ') + '). Rincian kegiatan dan anggaran dituangkan dalam RKT dan RKAS setiap tahun.')];
  const PENGANTAR = {
    kurikulum: 'Bidang ini mencakup kurikulum satuan pendidikan, program pembelajaran, dan program penilaian (Pasal 7). Perbaikan di bidang ini paling langsung memengaruhi hasil belajar murid.',
    ptk: 'Bidang ini mencakup pengembangan kompetensi pendidik dan tenaga kependidikan agar mampu melaksanakan pembelajaran dan layanan yang bermutu.',
    sarpras: 'Bidang ini mencakup penyediaan, pemeliharaan, dan pemanfaatan sarana dan prasarana yang mendukung pembelajaran.',
    anggaran: 'Bidang ini mencakup penyelarasan rencana kerja dengan rencana kegiatan dan anggaran, termasuk prioritas kegiatan dan sumber dana (Pasal 20).',
  };
  M.BIDANG.forEach(([kunci, nama], b) => {
    const L = progAktif.filter((q) => q.bidang === kunci);
    bab5.push(sub(`${'ABCD'[b]}. ${nama.split(' (')[0]}`), p(PENGANTAR[kunci]));
    if (!L.length) { bab5.push(p('Belum ada program pada bidang ini. Bidang ini perlu ditinjau kembali pada peninjauan tahunan.')); return; }
    bab5.push(tabel(['No', 'Program', 'Indikator Rapor', '1', '2', '3', '4', 'Sumber dana', 'Penanggung jawab'], L.map((q, n) => { const x = q.kodeI ? R.indDari(q.kodeI) : null; return [String(n + 1), q.uraian, x ? `${x.kode} ${x.nama}` : '–', ...q.tahun.map((v) => (v ? '✓' : '')), q.dana, q.pj || '–']; }), [520, 3100, 1500, 420, 420, 420, 420, 1038, 1800]));
    L.forEach((q, n) => {
      const x = q.kodeI ? R.indDari(q.kodeI) : null, thn = q.tahun.map((v, i) => (v ? tahunKe(i) : '')).filter(Boolean);
      bab5.push(par(`Program ${'ABCD'[b]}.${n + 1}`, { bold: true, before: 100, keepNext: true }), p(q.uraian),
        p(`${x ? 'Program ini membenahi ' + infoInd(x).replace(/\.$/, '') + '. ' : ''}Dilaksanakan pada ${thn.length ? 'tahun ajaran ' + thn.join(', ') : 'tahun yang belum ditentukan'}, dengan perkiraan sumber dana ${q.dana}${q.pj ? ' dan penanggung jawab ' + q.pj : ''}. Keluaran yang diharapkan: program terlaksana setiap tahun pelaksanaan${x ? ' dan indikator ' + x.kode + ' membaik pada Rapor berikutnya' : ''}.`));
    });
  });

  /* ---- BAB VI ---- */
  const rk = R.terpilihAccRkjm();
  const bab6 = [bab('BAB VI\nRENCANA PELAKSANAAN PER TAHUN'),
    p('Setiap tahun RKJM dijabarkan menjadi RKT (Permendikdasmen 26/2025 Pasal 5 ayat (4)), lalu RKT menjadi dasar penyusunan RKAS (Pasal 5 ayat (6)). Bab ini merinci target dan program pada setiap tahun ajaran.')];
  [0, 1, 2, 3].forEach((i) => {
    const L = progAktif.filter((q) => q.tahun[i]);
    bab6.push(sub(`${'ABCD'[i]}. Tahun ke-${i + 1} (${tahunKe(i)})`),
      tabel(['Tujuan mutu lulusan', 'Target tahun ini'], j.lulusan.map((l) => { const x = R.indDari(l.kode) || { kode: l.kode, nama: '' }; return [`${x.kode} ${x.nama}`, tTeks(x, l.target[i])]; }), [6000, LEBAR - 6000]), kosongP(),
      L.length ? tabel(['No', 'Bidang', 'Program yang dilaksanakan'], L.map((q, n) => [String(n + 1), namaBidang(q.bidang), q.uraian]), [520, 2600, LEBAR - 3120]) : p('Belum ada program yang dijadwalkan pada tahun ini.'));
    if (i === 0) bab6.push(p(`Prioritas RKT ${I.ta || tahunKe(0)} yang menjabarkan RKJM:`, { before: 80, keepNext: true }), rk.length ? tabel(['Prioritas RKT', 'Tujuan RKJM yang dijabarkan'], rk.map(({ k, tujuan: t }, n) => [`Prioritas ${n + 1}: ${k.kodeI} ${k.namaI}`, t || '–']), [3800, LEBAR - 3800]) : p('Prioritas RKT tahun ini belum disetujui kepala sekolah di aplikasi.'));
    else bab6.push(p(`RKT ${tahunKe(i)} disusun dari program di atas dan hasil Rapor Pendidikan terbaru.`, { before: 60 }));
  });

  /* ---- BAB VII ---- */
  const perDana = DANA.map((dn) => [dn, progAktif.filter((q) => q.dana === dn)]);
  const bab7 = [bab('BAB VII\nPEMBIAYAAN'),
    p('Pembiayaan RKJM dinyatakan dalam perkiraan sumber dana untuk setiap program. Besaran rupiah dirinci setiap tahun dalam RKT (Lembar ARKAS) dan RKAS, menyesuaikan alokasi dana yang diterima.'),
    tabel(['Sumber dana', 'Jumlah program', 'Program'], perDana.map(([dn, L]) => [dn, String(L.length), L.map((q) => '• ' + q.uraian).join('\n') || '–']), [1800, 1600, LEBAR - 3400]),
    p('Penggunaan dana BOS Reguler mengikuti Permendikdasmen 8/2026, antara lain belanja buku paling sedikit 10%, pemeliharaan paling banyak 20%, dan honor paling banyak 20% (sekolah negeri) atau 40% (sekolah swasta) dari alokasi. Pemeliharaan dengan dana BOSP terbatas pada kerusakan ringan nonstruktural; kerusakan sedang atau berat diusulkan kepada dinas.', { before: 80 }),
    ...(R.num(P.alokasi) ? [p(`Sebagai gambaran, alokasi BOS Reguler tahun berjalan sebesar ${R.rp(P.alokasi)}. Angka ini dapat berubah setiap tahun.`)] : []),
  ];

  /* ---- BAB VIII ---- */
  const bab8 = [bab('BAB VIII\nPEMANTAUAN, EVALUASI, DAN PENINJAUAN'),
    sub('A. Mekanisme'),
    p('Pelaksanaan RKJM dipantau melalui RKT setiap tahun. Tim penjaminan mutu sekolah menjalankan siklus penjaminan mutu internal: menetapkan standar, memetakan mutu, merencanakan, melaksanakan, mengevaluasi, dan mengendalikan (Permendikdasmen 21/2026 Pasal 8 dan 11). Hasil pemantauan dibahas bersama komite sekolah.'),
    sub('B. Jadwal Pemantauan Setiap Tahun'), tabel(['Waktu', 'Kegiatan'], JADWAL, [3000, LEBAR - 3000]),
    sub('C. Indikator Keberhasilan RKJM'),
    tabel(['Tujuan', 'Target akhir periode', 'Sumber data'], j.lulusan.map((l) => { const x = R.indDari(l.kode) || { kode: l.kode, nama: '' }; return [`${x.kode} ${x.nama}`, tTeks(x, [...l.target].reverse().find((v) => String(v || '').trim())), 'Rapor Pendidikan'] }).concat([['Program perbaikan komponen pendukung terlaksana', 'Seluruh program terlaksana sesuai tahun pelaksanaan', 'Laporan evaluasi RKT']]), [4200, 2800, LEBAR - 7000]),
    sub('D. Pihak yang Terlibat'), tabel(['Pihak', 'Peran'], PERAN, [3000, LEBAR - 3000]),
    sub('E. Peninjauan Tahunan'),
    p('RKJM ditinjau setiap tahun setelah Rapor Pendidikan terbit. Bila kondisi sekolah berubah, misalnya jumlah atau karakteristik murid, anggaran, atau hasil Rapor, tujuan, target, dan program dapat disesuaikan. Penyesuaian disepakati bersama komite dan ditetapkan kepala sekolah.'),
    tabel(['Tahun ajaran', 'Yang ditinjau', 'Hasil peninjauan dan penyesuaian'], [0, 1, 2, 3].map((i) => [tahunKe(i), 'Capaian target mutu lulusan dan pelaksanaan program', '']), [1800, 3200, LEBAR - 5000], { tinggi: 700 }),
  ];

  /* ---- BAB IX dan lampiran ---- */
  const bab9 = [bab('BAB IX\nPENUTUP'),
    p(`RKJM ${sekolah} tahun ajaran ${periode} disusun sebagai arah perbaikan mutu selama empat tahun. Keberhasilannya bergantung pada kesungguhan seluruh warga sekolah dalam melaksanakan program, memantau capaian, dan menyesuaikan langkah berdasarkan data.`),
    p('Dengan RKJM ini, setiap RKT dan RKAS diharapkan saling terkait dan terarah pada peningkatan hasil belajar murid. Masukan dari semua pihak akan menjadi bahan penyempurnaan pada peninjauan tahunan.'),
  ];
  const lamp = [bab('LAMPIRAN 1\nDAFTAR INDIKATOR RAPOR PENDIDIKAN ' + tahunR),
    tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Skor', 'Perubahan'], d.ind.filter((x) => !/\.skor$/.test(x.kode)).map((x) => [x.kode, x.nama, std(x.kode), x.label || '–', R.skorTampil(x), x.ubah === null ? '–' : x.ubahTeks]), [1000, 3538, 1400, 1100, 1300, 1300]),
    bab('LAMPIRAN 2\nMATRIKS PROGRAM RKJM'),
    p('Kolom 1–4 adalah tahun ke-1 sampai ke-4: ' + [0, 1, 2, 3].map(tahunKe).join(', ') + '.'),
    tabel(['Bidang', 'Program', '1', '2', '3', '4', 'Dana'], progAktif.map((q) => [namaBidang(q.bidang), q.uraian, ...q.tahun.map((v) => (v ? '✓' : '')), q.dana]), [1700, 4138, 600, 600, 600, 600, 1400]),
  ];
  const isi = [...awal, ...W.daftarIsi(), ...bab1, ...bab2, ...bab3, ...bab4, ...bab5, ...bab6, ...bab7, ...bab8, ...bab9, ...lamp];
  R.unduh(await D.Packer.toBlob(W.dokumen([sampul, isi], 'Rencana Kerja Jangka Menengah')), `RKJM ${I.sekolah || 'Sekolah'} ${periode.replace(/\//g, '-')}.docx`);
}
window.RKT_RKJM = { unduhWord, cekKelengkapan, tahunKe };
gambar();
})();
