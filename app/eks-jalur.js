/* Ekstrakurikuler dua jalur (pemilik 11 Des 2026: "Setuju bangun dua jalur").
   Di awal guru memilih cara mengisi; pilihan diingat di perangkat ini (localStorage 'eks-jalur-<NPSN>').
   - 📂 erapor : guru mengunggah berkas impor ekskul e-Rapor → peserta dibaca dari berkas (sesuai susunan operator sekolah),
                 dimasukkan ke isian, guru memilih predikat, Simpan, lalu salinan untuk berkas yang sama disiapkan otomatis.
   - ✍️ langsung: sekolah belum memakai e-Rapor / peserta belum diatur → centang peserta per ekskul + tombol predikat.
   Data yang disimpan sama persis dengan tabel lama (WK_EKS → aksi simpanEkskul). Server tidak berubah.
   Berkas hanya dibaca di perangkat (bacaFormatEkskul di index.html). */
(() => {
'use strict';
const PRED = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
const kunci = () => 'eks-jalur-' + (typeof NPSN_AKTIF !== 'undefined' ? NPSN_AKTIF : '');
const ambilJalur = () => { try { return localStorage.getItem(kunci()) || ''; } catch (e) { return ''; } };
const aturJalur = j => { try { j ? localStorage.setItem(kunci(), j) : localStorage.removeItem(kunci()); } catch (e) {} };
const st = { keg: '', berkas: null, baca: null };   // keg = ekskul terpilih di jalur langsung; baca = hasil baca berkas

function gaya(){
  if (document.getElementById('eks-jalur-gaya')) return;
  const g = document.createElement('style'); g.id = 'eks-jalur-gaya';
  g.textContent = [
    '#eks-jalur .ej-tanya{border:2px solid #c7d7f5;background:#f5f8ff;border-radius:14px;padding:14px;margin-top:14px}',
    '#eks-jalur .ej-tanya h3{margin:0 0 10px;font-size:17px}',
    '#eks-jalur .ej-pilih{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '#eks-jalur .ej-pilih button{text-align:left;padding:12px;border-radius:12px;border:2px solid #9fb6e8;background:#fff;cursor:pointer;font-size:15px;line-height:1.35}',
    '#eks-jalur .ej-pilih button:hover{border-color:#3b6fd8}',
    '#eks-jalur .ej-pilih small{display:block;color:#556;font-weight:400;margin-top:4px}',
    '#eks-jalur .ej-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px;padding:8px 12px;border-radius:12px;background:#f3f6fb}',
    '#eks-jalur .ej-ganti{background:none;border:none;color:#2457c5;text-decoration:underline;cursor:pointer;font-size:14px;padding:2px}',
    '#eks-jalur .ej-kotak{border:1px solid var(--line,#dde);border-radius:14px;padding:12px;margin-top:10px;background:#fff}',
    '#eks-jalur .ej-langkah{margin:0 0 8px;padding-left:20px}',
    '#eks-jalur table.ej-tabel{width:100%;border-collapse:collapse;margin-top:8px}',
    '#eks-jalur table.ej-tabel td,#eks-jalur table.ej-tabel th{padding:6px;border-bottom:1px solid #eef;vertical-align:middle;text-align:left}',
    '#eks-jalur .ej-pred{display:flex;flex-wrap:wrap;gap:4px}',
    '#eks-jalur .ej-pred button{border:1px solid #b9c6de;background:#fff;border-radius:9px;padding:6px 9px;font-size:13px;cursor:pointer;min-width:44px}',
    '#eks-jalur .ej-pred button[aria-pressed="true"]{background:#2457c5;border-color:#2457c5;color:#fff;font-weight:700}',
    '#eks-jalur .ej-pred button:disabled{opacity:.35;cursor:not-allowed}',
    '#eks-jalur tr.ej-belum td{background:#fffaf0}',
    '#eks-jalur tr.ej-buruk td{background:#fff4f2}',
    '#eks-jalur input[type=checkbox]{width:22px;height:22px}',
    '#wk-eks[data-jalur="tanya"] #wk-eks-editor{display:none}',
    '#wk-eks[data-jalur="erapor"] #wk-massal-baris{display:none}',
    /* 70.35 (pemilik 14 Des 2026): tombol "📋 Salin untuk e-Rapor" per ekskul (#wk-eks-erapor) dan hasil salinannya (#wk-erapor)
       tetap tampil di cara ✍️ Isi langsung; guru tetap perlu menyalin ke e-Rapor. Yang disembunyikan hanya bagian berkas impor. */
    '#wk-eks[data-jalur="langsung"] #wk-eks-berkas-box,#wk-eks[data-jalur="langsung"] .alur-er[data-alur="ekskul"]{display:none!important}',
    '@media (max-width:640px){#eks-jalur .ej-pilih{grid-template-columns:1fr}#eks-jalur .ej-pred button{padding:8px 8px}#eks-jalur table.ej-tabel td{padding:5px 3px}}',
    '@media print{#eks-jalur{display:none}}'
  ].join('\n');
  document.head.appendChild(g);
}

const tombolPred = (aktif, data, mati) => '<div class="ej-pred" role="group" aria-label="Predikat">' + PRED.map(p =>
  '<button type="button" ' + data + ' data-pred="' + p + '" aria-pressed="' + (p === aktif) + '"' + (mati ? ' disabled' : '') + '>' + p + '</button>').join('') + '</div>';
const cariIsian = (id, keg) => (WK_EKS[id] || []).find(e => e.kegiatan === keg);
function ubah(){ WK_UBAH.eks = true; if (typeof statusEkskul === 'function') statusEkskul(); }
/* Tabel lama digambar ulang tanpa memicu gambar ulang panel (supaya posisi gulir tidak lompat). */
let diam = false;
function segarkanTabel(){ diam = true; try { renderEkskul(); } finally { diam = false; } }

/* ---------- gambar ---------- */
function render(){
  const wadah = document.getElementById('eks-jalur'), eks = document.getElementById('wk-eks');
  if (!wadah || !eks || typeof WK === 'undefined' || !WK) return;
  gaya();
  const j = ambilJalur();
  eks.dataset.jalur = j || 'tanya';
  if (!j) {
    wadah.innerHTML = '<div class="ej-tanya"><h3>Bagaimana sekolah Bapak/Ibu mengisi nilai ekstrakurikuler?</h3><div class="ej-pilih">' +
      '<button type="button" data-ej-pilih="erapor"><b>📂 Pakai berkas impor e-Rapor</b><small>Operator sudah mengatur peserta ekskul di e-Rapor. Aplikasi membaca siapa ikut ekskul apa dari berkasnya.</small></button>' +
      '<button type="button" data-ej-pilih="langsung"><b>✍️ Isi langsung di sini</b><small>Sekolah belum memakai e-Rapor, atau peserta ekskul belum diatur di e-Rapor. Centang siswa yang ikut.</small></button>' +
      '</div><p class="sub" style="margin:10px 0 0">Pilihan ini bisa diganti kapan saja. Isian yang sudah ada tidak terhapus.</p></div>';
  } else {
    wadah.innerHTML = '<div class="ej-bar"><span>Cara mengisi: <b>' + (j === 'erapor' ? '📂 Pakai berkas impor e-Rapor' : '✍️ Isi langsung di sini') + '</b></span>' +
      '<button type="button" class="ej-ganti" data-ej-ganti="1">🔄 Ganti cara mengisi</button></div>' +
      (j === 'erapor' ? panelErapor() : panelLangsung());
  }
  if (WK.terkunci) wadah.querySelectorAll('input, button, select').forEach(x => { if (!x.closest('.ej-bar') && !x.closest('.ej-tanya')) x.disabled = true; });
}

function panelLangsung(){
  const daftar = WK.ekskulSekolah || [];
  if (!daftar.length) return '<div class="ej-kotak"><p class="hint" style="margin:0">Isi dulu <b>Daftar ekstrakurikuler sekolah</b> di atas (klik judulnya), lalu Simpan daftar.</p></div>';
  if (!daftar.includes(st.keg)) st.keg = daftar[0];
  const ikut = WK.siswa.filter(s => cariIsian(s.id, st.keg)), belum = ikut.filter(s => !cariIsian(s.id, st.keg).predikat).length;
  return '<div class="ej-kotak" id="ej-langsung"><b>✍️ Isi peserta per ekstrakurikuler</b>' +
    '<ol class="ej-langkah sub"><li>Pilih ekstrakurikuler.</li><li>Centang siswa yang ikut, lalu klik predikatnya.</li><li>Ulangi untuk ekstrakurikuler lain, lalu klik <b>Simpan ekstrakurikuler</b> di bawah.</li></ol>' +
    '<div class="toolbar" style="flex-wrap:wrap;gap:6px"><label for="ej-keg" class="sub" style="margin:0">Ekstrakurikuler:</label>' +
    '<select id="ej-keg" style="width:auto">' + daftar.map(k => '<option' + (k === st.keg ? ' selected' : '') + '>' + esc(k) + '</option>').join('') + '</select>' +
    '<button type="button" class="btn ghost small" style="width:auto" data-ej-semua="1">☑️ Centang semua</button>' +
    '<button type="button" class="btn ghost small" style="width:auto" data-ej-kosong="1">⬜ Kosongkan centang</button>' +
    '<button type="button" class="btn ghost small" style="width:auto" data-ej-baik="1">Yang belum berpredikat = Baik</button></div>' +
    '<p class="sub" id="ej-ringkas" style="margin:6px 0 0"><b>' + ikut.length + ' siswa</b> ikut ' + esc(st.keg) + (belum ? ' · <b style="color:#b45309">' + belum + ' belum berpredikat</b>' : '') +
    (WK_UBAH.eks ? ' · <b>belum disimpan</b>' : '') + '</p>' +
    '<div class="tbl"><table class="ej-tabel"><thead><tr><th style="width:40px">Ikut</th><th>Nama</th><th>Predikat</th></tr></thead><tbody>' +
    WK.siswa.map((s, i) => { const e = cariIsian(s.id, st.keg);
      return '<tr' + (e && !e.predikat ? ' class="ej-belum"' : '') + '><td><input type="checkbox" data-ej-ikut="' + i + '"' + (e ? ' checked' : '') + ' aria-label="' + esc(s.nama) + ' ikut ' + esc(st.keg) + '"></td>' +
        '<td>' + s.no + '. ' + esc(s.nama) + '</td><td>' + tombolPred(e && e.predikat, 'data-ej-s="' + i + '"', !e) + '</td></tr>'; }).join('') +
    '</tbody></table></div></div>';
}

function panelErapor(){
  let h = '<div class="ej-kotak" id="ej-erapor"><b>📂 Mulai dari berkas impor e-Rapor</b>' +
    '<ol class="ej-langkah sub"><li>Di e-Rapor, unduh <b>format impor nilai ekstrakurikuler</b> kelas ini (per ekskul atau per kelas). Pastikan operator sudah mengatur peserta ekskulnya.</li>' +
    '<li>Pilih berkas itu di bawah. Berkas dibaca di perangkat ini saja, <b>tidak dikirim ke server</b>.</li>' +
    '<li>Klik predikat setiap siswa, lalu <b>💾 Simpan &amp; siapkan salinan</b>.</li><li>Klik <b>📋 Salin</b>, lalu tempel ke berkas yang sama di Excel dan unggah ke e-Rapor.</li></ol>' +
    '<input type="file" id="ej-berkas" accept=".xlsx" aria-label="Berkas impor ekstrakurikuler e-Rapor">' +
    '<div class="msg" id="ej-msg"></div>';
  const b = st.baca;
  if (b && b.rombel === WK.rombel.id) {
    if (b.takDikenal.length) h += '<div class="msg err" style="display:block">Nama ekskul di berkas belum ada di daftar sekolah: <b>' + b.takDikenal.map(esc).join(', ') + '</b>. ' +
      '<button type="button" class="btn small" style="width:auto;margin-top:6px" data-ej-tambah-daftar="1">➕ Tambahkan ke daftar ekstrakurikuler sekolah</button>' +
      '<br><span class="sub">Bila sebenarnya sama dengan nama di aplikasi (misalnya beda ejaan), samakan namanya di Daftar ekstrakurikuler sekolah, lalu pilih berkasnya lagi.</span></div>';
    const baik = b.baris.filter(x => x.s && x.k), belum = baik.filter(x => { const e = cariIsian(x.s.id, x.k); return !e || !e.predikat; }).length;
    h += '<p class="sub" id="ej-ringkas" style="margin:8px 0 0">' + esc(b.nama) + ' · <b>' + baik.length + ' baris peserta</b>' +
      (b.ditambah ? ' · ' + b.ditambah + ' peserta baru dimasukkan' : '') + (belum ? ' · <b style="color:#b45309">' + belum + ' belum berpredikat</b>' : ' · ✅ semua berpredikat') + '</p>' +
      '<div class="toolbar" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn ghost small" style="width:auto" data-ej-baik="1">Yang belum berpredikat = Baik</button>' +
      '<button type="button" class="btn small btn-3d" style="width:auto" id="ej-simpan">💾 Simpan &amp; siapkan salinan</button></div>' +
      '<div class="tbl"><table class="ej-tabel"><thead><tr><th>No</th><th>Nama (berkas e-Rapor)</th><th>Ekskul</th><th>Predikat</th></tr></thead><tbody>' +
      b.baris.map((x, i) => { const e = x.s && x.k ? cariIsian(x.s.id, x.k) : null;
        return '<tr class="' + (!e ? 'ej-buruk' : (!e.predikat ? 'ej-belum' : '')) + '"><td>' + (i + 1) + '</td><td>' + esc(x.fb.nama) + '</td><td>' + esc(x.k || x.fb.eks) + '</td><td>' +
          (e ? tombolPred(e.predikat, 'data-ej-b="' + i + '"', false) : '<span class="sub" style="color:#b42318">' + esc(x.ket) + '</span>') + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="sub">Keterangan boleh diisi di tabel bawah atau dengan <b>✨ Bantu tulis</b>. Bila dikosongkan, rapor memakai kalimat otomatis.</p>';
  }
  return h + '</div>';
}

/* ---------- baca berkas ---------- */
async function bacaBerkas(berkas){
  const msg = '#ej-msg';
  st.berkas = berkas; st.baca = null;
  let f;
  try { f = await bacaFormatEkskul(berkas); } catch (err) { render(); return pesan(msg, err.message, false); }
  const daftar = await api({ aksi: 'siswaRombel', rombel: WK.rombel.id });
  if (daftar.sesiHabis) return;
  if (!daftar.ok) { render(); return pesan(msg, daftar.pesan, false); }
  const perNisn = {}, perNama = {}, diLayar = {};
  daftar.siswa.forEach(s => { if (normNisn(s.nisn)) perNisn[normNisn(s.nisn)] = s.id; perNama[normTeks(s.nama)] = s.id; });
  WK.siswa.forEach(s => { diLayar[s.id] = s; });
  const ekskulApp = (WK.ekskulSekolah || []).slice();
  const takDikenal = [];
  const baris = f.baris.map(fb => {
    const id = (normNisn(fb.nisn) && perNisn[normNisn(fb.nisn)]) || perNama[normTeks(fb.nama)];
    const s = id && diLayar[id], k = samakanEkskul(fb.eks, ekskulApp);
    if (!k && fb.eks && !takDikenal.some(t => normTeks(t) === normTeks(fb.eks))) takDikenal.push(fb.eks);
    if (!s) return { fb, ket: 'siswa tidak ditemukan di rombel ini (cek NISN)' };
    if (!k) return { fb, s, ket: fb.eks ? 'nama ekskul belum ada di daftar sekolah' : 'nama ekskul kosong di berkas' };
    return { fb, s, k };
  });
  const cocok = baris.filter(x => x.s).length;
  if (!cocok || cocok < baris.length / 2) { render(); return pesan(msg, 'Sebagian besar siswa di berkas ini tidak ada di ' + labelRombel(WK.rombel) + '. Pastikan berkasnya untuk kelas ini.', false); }
  // Peserta belum diatur: berkas per kelas berisi SEMUA siswa untuk SETIAP ekskul (≥2 ekskul).
  const perEks = {}; baris.forEach(x => { if (x.s && x.k) (perEks[x.k] = perEks[x.k] || new Set()).add(x.s.id); });
  const ks = Object.keys(perEks);
  if (ks.length >= 2 && ks.every(k => perEks[k].size >= WK.siswa.length)) {
    render();
    return pesan(msg, 'Berkas ini memuat semua siswa di setiap ekstrakurikuler, artinya peserta ekskul belum diatur di e-Rapor. Minta operator mengatur peserta setiap ekskul dulu lalu unduh ulang berkasnya, atau klik 🔄 Ganti cara mengisi → ✍️ Isi langsung di sini.', false);
  }
  let ditambah = 0;
  baris.forEach(x => { if (x.s && x.k && !cariIsian(x.s.id, x.k)) { WK_EKS[x.s.id].push({ kegiatan: x.k, predikat: '', keterangan: '' }); ditambah++; } });
  st.baca = { rombel: WK.rombel.id, nama: berkas.name, baris, takDikenal, ditambah };
  if (ditambah) { WK_UBAH.eks = true; segarkanTabel(); }
  render();
  pesan(msg, '✅ Berkas terbaca: ' + baris.length + ' baris.' + (ditambah ? ' ' + ditambah + ' peserta baru dimasukkan ke isian.' : '') + ' Klik predikat setiap siswa.', true);
}

async function tambahDaftar(btn){
  const b = st.baca; if (!b || !b.takDikenal.length) return;
  const rapi = t => /[a-z]/.test(t) ? t.trim() : t.trim().toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const baru = (WK.ekskulSekolah || []).concat(b.takDikenal.map(rapi));
  await sibuk(btn, async () => {
    const res = await api({ aksi: 'simpanEkskulSekolah', daftar: baru });
    if (res.sesiHabis) return;
    if (!res.ok) return pesan('#ej-msg', res.pesan, false, res.salah);
    WK.ekskulSekolah = res.ekskulSekolah; WK_DAFTAR = res.ekskulSekolah.slice(); renderDaftarEkskul(); segarkanTabel();
    if (st.berkas) await bacaBerkas(st.berkas);
  });
}

async function simpanLaluSalin(btn){
  await sibuk(btn, async () => {
    const res = await api({ aksi: 'simpanEkskul', rombel: WK.rombel.id, semester: WK.semester, ekskul: WK_EKS });
    if (res.sesiHabis) return;
    if (!res.ok) return pesan('#ej-msg', res.pesan, false, res.salah);
    pakaiWali(res, ['eks']); renderWali();
    pesan('#ej-msg', '✅ ' + res.pesan + ' Salinan untuk berkas e-Rapor disiapkan di bawah.', true);
    const kotak = document.getElementById('wk-eks-berkas-box');
    if (st.berkas && typeof prosesBerkasEkskul === 'function') {
      kotak.open = true;
      await prosesBerkasEkskul(st.berkas);
      kotak.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

/* ---------- peristiwa ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#eks-jalur button');
  if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.ejPilih) { aturJalur(d.ejPilih); render(); return; }
  if (d.ejGanti) { aturJalur(''); render(); return; }
  if (d.ejTambahDaftar) { tambahDaftar(t); return; }
  if (t.id === 'ej-simpan') { simpanLaluSalin(t); return; }
  if (d.ejSemua || d.ejKosong) {
    if (d.ejSemua) WK.siswa.forEach(s => { if (!cariIsian(s.id, st.keg)) WK_EKS[s.id].push({ kegiatan: st.keg, predikat: '', keterangan: '' }); });
    else {
      const n = WK.siswa.filter(s => cariIsian(s.id, st.keg)).length;
      if (!n || !confirm('Keluarkan semua ' + n + ' siswa dari ' + st.keg + '? Predikat dan keterangannya ikut terhapus. (Belum tersimpan sampai Simpan diklik.)')) return;
      WK.siswa.forEach(s => { WK_EKS[s.id] = WK_EKS[s.id].filter(x => x.kegiatan !== st.keg); });
    }
    ubah(); segarkanTabel(); render(); return;
  }
  if (d.ejBaik) {
    if (ambilJalur() === 'erapor' && st.baca) st.baca.baris.forEach(x => { const en = x.s && x.k && cariIsian(x.s.id, x.k); if (en && !en.predikat) en.predikat = 'Baik'; });
    else WK.siswa.forEach(s => { const en = cariIsian(s.id, st.keg); if (en && !en.predikat) en.predikat = 'Baik'; });
    ubah(); segarkanTabel(); render(); return;
  }
  if (d.pred) {
    let en = null;
    if (d.ejS !== undefined) en = cariIsian(WK.siswa[Number(d.ejS)].id, st.keg);
    else if (d.ejB !== undefined) { const x = st.baca && st.baca.baris[Number(d.ejB)]; en = x && x.s && x.k ? cariIsian(x.s.id, x.k) : null; }
    if (!en) return;
    en.predikat = d.pred; ubah(); segarkanTabel();
    t.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === t)));
    const tr = t.closest('tr'); if (tr) tr.className = '';
    perbaruiRingkas();
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.closest || !t.closest('#eks-jalur')) return;
  if (t.id === 'ej-keg') { st.keg = t.value; render(); return; }
  if (t.id === 'ej-berkas') { if (t.files[0]) bacaBerkas(t.files[0]); return; }
  if (t.dataset.ejIkut !== undefined) {
    const s = WK.siswa[Number(t.dataset.ejIkut)], en = cariIsian(s.id, st.keg);
    if (t.checked && !en) WK_EKS[s.id].push({ kegiatan: st.keg, predikat: '', keterangan: '' });
    if (!t.checked && en) {
      if ((en.predikat || en.keterangan) && !confirm(s.nama + ' dikeluarkan dari ' + st.keg + '? Predikat dan keterangannya ikut terhapus.')) { t.checked = true; return; }
      WK_EKS[s.id] = WK_EKS[s.id].filter(x => x !== en);
    }
    ubah(); segarkanTabel(); render();
  }
});
function perbaruiRingkas(){
  // Gambar ulang ringan: cukup render ulang panel (tabel kecil), posisi gulir tetap karena tinggi tidak berubah.
  const y = window.scrollY; render(); window.scrollTo(0, y);
}

/* Panel ikut digambar ulang setiap kali tabel lama digambar (pindah rombel/semester, simpan, Bantu tulis). */
if (typeof renderEkskul === 'function') {
  const asli = renderEkskul;
  renderEkskul = function(){ asli.apply(this, arguments); if (!diam) render(); };
}
const body = document.getElementById('wk-eks-body');
if (body) body.addEventListener('change', () => { if (ambilJalur()) setTimeout(() => { const y = window.scrollY; render(); window.scrollTo(0, y); }, 0); });
window.EKS_JALUR = { render, ambil: ambilJalur, atur: j => { aturJalur(j); render(); } };
})();
