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
      <div class="rj-aksi"><button type="button" class="btn ghost kecil" data-rj-tambah-prog="${kunci}">+ Program</button> ${CONTOH_PROGRAM[kunci].map((t, i) => `<button type="button" class="chip" data-rj-contoh-prog="${kunci}" data-i="${i}" title="${esc(t)}">Pakai: ${esc(t.length > 48 ? t.slice(0, 46) + '…' : t)}</button>`).join('')}</div></div>`;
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
      ${R.lipat('<b>2. Visi, misi, dan tujuan sekolah</b> (Ps. 4 ayat (2))', [['visi', 'Visi', 2], ['misi', 'Misi', 4], ['tujuanSekolah', 'Tujuan sekolah', 4]].map(([k, t, r]) => `<div class="bidang"><label for="rj-${k}">${t}</label><textarea id="rj-${k}" data-rj-f="${k}" rows="${r}">${esc(j[k])}</textarea><button type="button" class="chip" data-rj-contoh="${k}">Pakai contoh, lalu ubah sesuai sekolah</button></div>`).join('') + '<p class="kecil">Bila sekolah sudah punya visi dan misi, salin saja. Visi dan misi menjadi pedoman perencanaan.</p>', buka(1, true))}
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
      <p id="rkjm-pesan" class="pesan" role="status"></p>`;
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

/* ---------------- dokumen Word ---------------- */
async function unduhWord() {
  if (!siapUnduh()) throw new Error('Lengkapi dulu bagian RKJM di langkah 2.');
  const D = await R.pustakaDocx(), W = R.alatWord(D), { par, tengah, judul, sub, tabel, kosongP, LEBAR } = W;
  const S = R.S(), j = J(), I = S.identitas, d = S.data, P = S.profil, periode = R.periodeRkjm() || '…';
  const butir = (L) => L.map((x, i) => par(`${i + 1}. ${x}`, { indent: { left: 360, hanging: 360 } }));
  const baris = (t) => String(t || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const std = (kode) => M.PENDEK[M.snp(kode)] || '–';
  const sebut = (L, n = 8) => L.slice(0, n).map((x) => x.kode).join(', ') + (L.length > n ? ', dan lainnya' : '');
  const th = [0, 1, 2, 3].map((i) => `Th${i + 1} (${tahunKe(i)})`);
  const isi = [...await W.kop(),
    tengah('RENCANA KERJA JANGKA MENENGAH (RKJM)', { bold: true }), tengah('TAHUN AJARAN ' + periode, { bold: true }), tengah('NPSN: ' + (I.npsn || '…'), { after: 120 }),
    judul('BAB I PENDAHULUAN'), sub('A. Latar belakang'),
    par(`Permendikdasmen 26/2025 Pasal 5 menetapkan bahwa rencana kerja satuan pendidikan terdiri atas rencana kerja jangka menengah untuk 4 tahun dan rencana kerja jangka pendek untuk 1 tahun. Rencana kerja jangka menengah menggambarkan tujuan pencapaian mutu lulusan dan perbaikan komponen yang mendukung peningkatan mutu lulusan, sedangkan rencana kerja tahunan (RKT) merupakan penjabaran rincinya.`, { after: 80 }),
    par(`RKJM ${I.sekolah || 'sekolah'} periode ${periode} disusun berdasarkan evaluasi diri sekolah, terutama Rapor Pendidikan tahun ${d.tahun || '…'}, dan berpedoman pada visi, misi, dan tujuan sekolah (Pasal 4). Rencana ini disusun bersama komite sekolah dan ditetapkan oleh kepala sekolah.`, { after: 80 }),
    sub('B. Dasar'), ...butir([...R.DASAR, `Rapor Pendidikan tahun ${d.tahun || '…'}${d.diperbarui ? ' (' + d.diperbarui + ')' : ''}.`]),
    sub('C. Tujuan'), par('RKJM ini menetapkan arah perbaikan mutu sekolah selama 4 tahun, menjadi acuan penyusunan RKT setiap tahun, dan menjadi dasar pemantauan oleh tim penjaminan mutu sekolah bersama komite.', { after: 80 }),
    sub('D. Catatan susunan'), par(USULAN + ' Susunan bab mengikuti isi yang diatur Permendikdasmen 26/2025 Pasal 4–6.', { after: 80 }),
    judul('BAB II KONDISI AWAL (EVALUASI DIRI)'),
    sub('A. Profil sekolah'),
    tabel(['Uraian', 'Keterangan'], [['Status / letak', `${P.status} / ${P.lokasi}`], ['Jumlah murid / rombel', `${P.murid || '…'} murid / ${P.rombel || '…'} rombel`], ['Guru ASN / non-ASN', `${P.guruAsn || 0} / ${P.guruNon || 0} orang`], ['Tenaga kependidikan', `${P.tendik || 0} orang`], ['Murid berkebutuhan khusus', `${P.abk || 0} orang`], ...(P.catatan ? [['Catatan', P.catatan]] : [])], [3000, LEBAR - 3000]),
    sub('B. Pemetaan mutu per 8 Standar Nasional Pendidikan'),
    tabel(['Standar', 'Aspek', 'Jumlah', 'Kurang', 'Sedang', 'Baik', 'Perlu perhatian'], R.petaSNP().map((r) => ['Standar ' + r.nama, r.aspek || '–', String(r.n), String(r.kurang.length), String(r.sedang.length), String(r.baik.length), r.n ? sebut([...r.kurang, ...r.sedang]) || '–' : 'tidak ada indikator Rapor']), [2400, 850, 850, 900, 900, 700, 3038]),
    sub('C. Indikator yang perlu perhatian'), tabel(['Kode', 'Indikator', 'Standar', 'Label', 'Skor'], R.perluPerhatian().map((x) => [x.kode, x.nama, std(x.kode), x.label || '–', R.skorTampil(x)]), [900, 4338, 1400, 1300, 1700]),
    sub('D. Indikator yang paling turun'), tabel(['Kode', 'Indikator', 'Tahun lalu', 'Sekarang'], R.palingTurun().map((x) => [x.kode, x.nama, x.lalu, R.skorTampil(x)]), [900, 5138, 1800, 1800]),
    sub('E. Kekuatan sekolah'), tabel(['Kode', 'Indikator', 'Label'], R.sudahBaik().map((x) => [x.kode, x.nama, x.label]), [900, 6738, 2000]),
    judul('BAB III VISI, MISI, DAN TUJUAN SEKOLAH'),
    sub('A. Visi'), par(j.visi.trim() || '…', { after: 60 }),
    sub('B. Misi'), ...baris(j.misi).map((x) => par(x)),
    sub('C. Tujuan sekolah'), ...(baris(j.tujuanSekolah).length ? baris(j.tujuanSekolah).map((x) => par(x)) : [par('…')]),
    judul('BAB IV TUJUAN PENCAPAIAN MUTU LULUSAN'),
    par('Tujuan mutu lulusan diambil dari indikator hasil belajar Rapor Pendidikan. Target ditetapkan bertahap setiap tahun dan ditinjau kembali setelah Rapor Pendidikan tahun berikutnya terbit.', { after: 60 }),
    tabel(['No', 'Indikator', 'Kondisi awal', ...th], j.lulusan.map((l, n) => { const x = R.indDari(l.kode) || { kode: l.kode, nama: '', skor: null }; return [String(n + 1), `${x.kode} ${x.nama}`, awalTeks(x), ...l.target.map((v) => { const t = String(v || '').trim(); return t ? t + (x.persen && angkaId(t) !== null && !/%/.test(t) ? '%' : '') : '–'; })]; }), [520, 2230, 1488, 1350, 1350, 1350, 1350]),
    kosongP(), par('Rumusan tujuan:', { bold: true, keepNext: true }), ...butir(R.tujuanRkjm()),
    judul('BAB V PERBAIKAN KOMPONEN PENDUKUNG'),
    par(`Program perbaikan dikelompokkan menurut empat bidang perencanaan (Permendikdasmen 26/2025 Pasal 6). Tanda ✓ pada kolom 1–4 menunjukkan tahun pelaksanaan (tahun ke-1 sampai ke-4: ${[0, 1, 2, 3].map(tahunKe).join(', ')}). Rincian kegiatan dan anggaran dituangkan dalam RKT dan RKAS setiap tahun.`, { after: 60 }),
  ];
  M.BIDANG.forEach(([kunci, nama], b) => {
    const L = j.program.filter((p) => p.bidang === kunci && p.uraian.trim());
    isi.push(sub(`${'ABCD'[b]}. ${nama.split(' (')[0]}`));
    isi.push(L.length ? tabel(['No', 'Program', 'Indikator Rapor', '1', '2', '3', '4', 'Sumber dana', 'Penanggung jawab'], L.map((p, n) => { const x = p.kodeI ? R.indDari(p.kodeI) : null; return [String(n + 1), p.uraian, x ? `${x.kode} ${x.nama}` : '–', ...p.tahun.map((v) => (v ? '✓' : '')), p.dana, p.pj || '–']; }), [520, 3100, 1500, 420, 420, 420, 420, 1038, 1800]) : par('Belum ada program pada bidang ini.'));
  });
  const th1 = j.program.filter((p) => p.uraian.trim() && p.tahun[0]), rk = R.terpilihAccRkjm();
  isi.push(judul('BAB VI PENJABARAN KE RENCANA KERJA TAHUNAN'),
    par(`Setiap tahun RKJM dijabarkan menjadi RKT (Pasal 5 ayat (4)). Program tahun pertama (${tahunKe(0)}) menjadi bahan RKT tahun ajaran ${tahunKe(0)}. RKT tahun berikutnya disusun dari program tahun tersebut dan hasil Rapor Pendidikan terbaru.`, { after: 60 }),
    sub(`A. Program tahun pertama (${tahunKe(0)})`), th1.length ? tabel(['No', 'Bidang', 'Program'], th1.map((p, n) => [String(n + 1), (M.BIDANG.find(([k]) => k === p.bidang) || ['', ''])[1].split(' (')[0], p.uraian]), [520, 2600, LEBAR - 3120]) : par('Belum ada program yang dimulai pada tahun pertama.'),
    sub(`B. Prioritas RKT ${I.ta || tahunKe(0)} yang menjabarkan RKJM`), rk.length ? tabel(['Prioritas RKT', 'Tujuan RKJM yang dijabarkan'], rk.map(({ k, tujuan }, n) => [`Prioritas ${n + 1}: ${k.kodeI} ${k.namaI}`, tujuan || '–']), [3800, LEBAR - 3800]) : par('Prioritas RKT tahun ini belum disetujui kepala sekolah di aplikasi.'),
    judul('BAB VII PEMANTAUAN DAN PENINJAUAN'),
    par('Tim penjaminan mutu sekolah bersama komite memantau pelaksanaan RKJM melalui RKT setiap tahun. Setelah Rapor Pendidikan terbit, capaian dibandingkan dengan target BAB IV; tujuan, target, dan program dapat disesuaikan bila kondisi sekolah berubah.', { after: 60 }),
    tabel(['Tahun ajaran', 'Yang ditinjau', 'Hasil peninjauan dan penyesuaian'], [0, 1, 2, 3].map((i) => [tahunKe(i), 'Capaian target mutu lulusan dan pelaksanaan program', '']), [1800, 3200, LEBAR - 5000], { tinggi: 600 }),
    judul('PENGESAHAN'), par('Rencana kerja jangka menengah ini disusun bersama komite sekolah dan ditetapkan oleh kepala sekolah (Permendikdasmen 26/2025 Pasal 4 ayat (4) dan (5)).', { after: 120 }),
    W.ttd([W.blokTtd(['Menyetujui,'], 'Ketua Komite Sekolah', I.komite), W.blokTtd([`${I.tempat || '……'}, ${I.tanggal || '……………… 20…'}`], 'Kepala Sekolah', I.ks, I.nipks)]));
  if (I.pengawas) isi.push(kosongP(), W.ttd([W.blokTtd(['Mengetahui,'], 'Pengawas Sekolah', I.pengawas, I.nippengawas)]));
  R.unduh(await D.Packer.toBlob(W.dokumen([isi], 'Rencana Kerja Jangka Menengah')), `RKJM ${I.sekolah || 'Sekolah'} ${periode.replace(/\//g, '-')}.docx`);
}
window.RKT_RKJM = { unduhWord, cekKelengkapan, tahunKe };
gambar();
})();
