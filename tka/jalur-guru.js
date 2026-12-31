/* Kelas Intensif TKA · Jalur Belajar Bertahap (dasbor guru): tab, rilis soal, analisis, perkembangan.
   Memakai variabel dasbor dari guru.html (KELAS, DATA, $, esc, angka, premiumAktif) saat fungsi dipanggil. */
/* Ambang tuntas kelas (KKTP): diatur guru di tab 📋 Rekap Kelas, tersimpan di perangkat ini per kode kelas. Bawaan 75.
   Hijau ≥ ambang (dikuasai), kuning ambang−15 s.d. di bawah ambang (hampir), merah di bawah itu (perlu bimbingan). */
function ambangTKA() {
  try { const k = typeof KELAS !== 'undefined' && KELAS ? KELAS.kode : '', v = Number(localStorage.getItem('tka-ambang-' + k)); if (v >= 50 && v <= 95) return Math.round(v); } catch (e) { /* abaikan */ }
  return 75;
}
function bawahTKA() { return ambangTKA() - 15; }
const JG = (() => {
  const J = TKA.jalur, V = J.VERSI;
  const ADA = new Set(JALUR_TKA.ada);
  const kn = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  let TAB = TKA.simpan.get('tka-guru-tab', 'ringkas'), MRILIS = 'mat', MANALISIS = 'mat', CENTANG = null, PILIH = null;

  /* ---------- daftar paket ---------- */
  const paketKelas = () => JALUR_TKA.paket.filter(p => p.ada).map(p => ({ id: p.id, mapel: p.mapel, paket: p.paket + ' (edisi kelas)', durasi: p.durasi, soal: p.soal, kelas: true }));
  const judulInd = (m, no) => { const d = JALUR_TKA.mapel[m].indikator.find(x => x.no === no); return d ? d.judul : 'Indikator ' + no; };
  function namaItem(id) {
    const it = J.info(id); if (!it) return id;
    return it.jenis === 'kls' ? 'Tes akhir ' + JALUR_TKA.mapel[it.m].nama + ' Paket ' + it.paket : V[it.versi].kode + ' · ' + judulInd(it.m, it.no);
  }

  /* ---------- kemajuan ---------- */
  function petaKemajuan() {
    const m = new Map();
    ((DATA && DATA.kemajuan) || []).forEach(x => m.set(kn(x.nama), x));
    return m;
  }
  function namaSiswa() {
    const daftar = (DATA && DATA.siswa) || [], ada = new Set(daftar.map(kn)), lain = [];
    ((DATA && DATA.kemajuan) || []).forEach(x => { if (!ada.has(kn(x.nama))) { ada.add(kn(x.nama)); lain.push(x.nama); } });
    return daftar.concat(lain);
  }
  function keadaan(id, d) {
    if (!d) return { k: 'belum' };
    const it = J.info(id), now = Date.now() + ((DATA && DATA.sekarang) ? DATA.sekarang - (DATA._diterima || Date.now()) : 0);
    if (d.s === 'mulai' && now > d.m + it.durasi * 60000 && it.sekali) return { k: 'habis', d };
    if (d.s === 'mulai' && !d.j) return { k: 'jalan', d };
    if (d.s === 'izin' && (it.sekali || !d.j)) return { k: 'izin', d };
    // n = NILAI ASLI (pengerjaan pertama) untuk semua versi dan tes akhir: capaian siswa yang sebenarnya,
    // sebelum membaca pembahasan atau mengulang. sb = nilai setelah belajar/ulang (terbaik V1–V4, atau nilai ulang tes akhir setelah izin).
    if (d.j) { const a = d.p !== undefined && d.p !== null ? d.p : d.t; return { k: 'nilai', d, n: a, sb: it.sekali ? d.t : d.b }; }
    return { k: 'jalan', d };
  }
  const warna = n => n >= ambangTKA() ? 'hm-b' : n >= bawahTKA() ? 'hm-c' : 'hm-k';
  /* ---------- acuan rata-rata nasional TKA ---------- */
  const NAS = typeof NASIONAL_TKA === 'undefined' ? null : NASIONAL_TKA;
  const nas = (m, no) => NAS && NAS[m] ? NAS[m][no] : undefined;
  const pctNas = v => String(Math.round(v * 10) / 10).replace('.', ',') + '%';
  /** 6 indikator dengan rata-rata nasional terendah pada mapel itu. */
  const SULIT = {}; if (NAS) ['mat', 'bi'].forEach(m => { SULIT[m] = new Set(Object.entries(NAS[m] || {}).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => +x[0])); });
  const sulit = (m, no) => !!(SULIT[m] && SULIT[m].has(no));
  const lencanaSulit = (m, no) => sulit(m, no) ? ' <span class="rl-sulit" title="Termasuk 6 indikator dengan rata-rata nasional TKA terendah">🔥 Sulit nasional · ' + pctNas(nas(m, no)) + '</span>' : '';

  /* ---------- tab ---------- */
  function pasangTab() {
    const nav = $('tab-dasbor'); if (!nav || nav.dataset.siap) return;
    nav.dataset.siap = '1';
    nav.onclick = e => { const b = e.target.closest('button[data-tab]'); if (b) bukaTab(b.dataset.tab, true); };
  }
  function bukaTab(t, gulir) {
    if (typeof AWAL !== 'undefined' && AWAL.tahan(t)) return;   // 🧭 kelas baru: menu terbuka setelah asesmen awal
    TAB = t; TKA.simpan.set('tka-guru-tab', t);
    document.querySelectorAll('#tab-dasbor button').forEach(b => b.classList.toggle('aktif', b.dataset.tab === t));
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== t; });
    if (t === 'tes' || t === 'riwayat') {
      const panel = document.querySelector('[data-panel="' + t + '"]');
      panel.appendChild($('d-paket')); panel.appendChild($('d-isi'));
      const daftar = paketTab(t);
      if (!daftar.some(p => p.id === PAKET) && daftar.length) PAKET = daftar[0].id;
      if (typeof gambar === 'function' && DATA) gambar();
    }
    if (gulir) {   // menu kiri (layar lebar): gulir ke isi menu; menu atas (HP): gulir ke menu
      const kiri = window.matchMedia && matchMedia('(min-width: 900px)').matches, panel = document.querySelector('[data-panel="' + t + '"]');
      (kiri && panel ? panel : $('tab-dasbor')).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (t === 'analisis') setTimeout(tawarCoba, 700);
    if (t === 'rekap' && typeof RK !== 'undefined' && DATA) RK.gambar();
  }
  /** Paket yang tampil pada tab Tes akhir / Riwayat. */
  function paketTab(t) {
    const ada = new Set(((DATA && DATA.baris) || []).map(b => b.paket));
    if (t === 'tes') return paketKelas().concat((typeof PAKET_EKSKLUSIF === 'undefined' ? [] : PAKET_EKSKLUSIF).filter(p => p.awal ? ada.has(p.id) : premiumAktif() || ada.has(p.id)));
    return PAKET_TKA.slice();
  }

  /* ---------- kartu pembaruan ---------- */
  /* 🚀 Tiga langkah memulai (pemilik 22 Des 2026). Data 22 Des: 85 dari 167 kelas belum merilis latihan, 70 di antaranya
     belum pernah dipakai sama sekali. Kartu ini hanya menampilkan SATU langkah pada satu waktu dan dikerjakan di tempat:
     isi nama siswa → buka latihan pertama yang sudah dipilihkan → bagikan tautan. */
  const MULAI_ID = ['jb-mat-01-v1', 'jb-mat-02-v1', 'jb-bi-01-v1', 'jb-bi-02-v1'].filter(id => ADA.has(id));
  let LEWATI_NAMA = '';
  const kunciMulai = () => 'tka-guru-mulai-' + KELAS.kode;
  function langkahMulai() {   // 0 = tidak perlu; 1 = nama siswa; 2 = buka latihan; 3 = bagikan tautan
    if (!(DATA.rilis || []).length) return (DATA.siswa || []).length || LEWATI_NAMA === KELAS.kode ? 2 : 1;
    return TKA.simpan.get(kunciMulai(), '') === 'bagikan' && !(DATA.kemajuan || []).length ? 3 : 0;
  }
  function gambarMulai(el, n) {
    const titik = ['Nama siswa', 'Buka latihan', 'Bagikan tautan'].map((t, i) =>
      '<li class="' + (i + 1 < n ? 'ok' : i + 1 === n ? 'kini' : '') + '"' + (i + 1 === n ? ' aria-current="step"' : '') + '><b>' + (i + 1 < n ? '✓' : i + 1) + '</b>' + t + '</li>').join('');
    const kepala = '<ol class="mulai-titik">' + titik + '</ol>';
    if (n === 1) {
      el.innerHTML = kepala + '<h2>Langkah 1 dari 3: isi nama siswa</h2>' +
        '<p>Tulis satu nama per baris. Boleh disalin dari Excel atau WhatsApp. Siswa nanti cukup memilih namanya.</p>' +
        '<textarea id="mulai-nama" rows="6" aria-label="Daftar nama siswa" placeholder="Contoh:&#10;Aisyah Putri&#10;Bima Saputra"></textarea>' +
        '<div class="mulai-aksi"><button class="btn hijau" type="button" id="mulai-simpan">Simpan dan lanjut ›</button><button class="btn ghost" type="button" id="mulai-lewati">Nanti saja</button><span class="salah" id="mulai-pesan" role="status"></span></div>';
      $('mulai-lewati').onclick = () => { LEWATI_NAMA = KELAS.kode; gambarBaru(); };
      $('mulai-simpan').onclick = async e => {
        const b = e.target, isi = $('mulai-nama').value.trim();
        if (!isi) { $('mulai-pesan').textContent = 'Tulis minimal satu nama, atau ketuk Nanti saja.'; $('mulai-nama').focus(); return; }
        b.disabled = true; $('mulai-pesan').textContent = 'Menyimpan…';
        const r = await TKA.api({ aksi: 'aturSiswa', kode: KELAS.kode, pin: KELAS.pin, siswa: isi });
        if (!r.ok) { b.disabled = false; $('mulai-pesan').textContent = r.pesan || 'Gagal menyimpan. Coba lagi.'; return; }
        DATA.siswa = r.siswa; gambarSemua(); gambar();
      };
      return;
    }
    if (n === 2) {
      const jml = (DATA.siswa || []).length;
      el.innerHTML = kepala + '<h2>Langkah 2 dari 3: buka latihan pertama</h2>' +
        '<p>' + (jml ? jml + ' siswa sudah terdaftar. ' : '') + 'Peta Belajar siswa <b>masih kosong</b> sampai Anda membuka latihannya. Kami pilihkan ' + MULAI_ID.length + ' latihan awal (V1, 5 soal, boleh diulang). Hapus centang yang tidak diperlukan.</p>' +
        '<div class="mulai-pilih">' + MULAI_ID.map(id => '<label><input type="checkbox" value="' + id + '" checked><span><b>' + esc(judulInd(J.info(id).m, J.info(id).no)) + '</b><small>' + esc(JALUR_TKA.mapel[J.info(id).m].nama) + '</small></span></label>').join('') + '</div>' +
        '<div class="mulai-aksi"><button class="btn hijau" type="button" id="mulai-buka">Buka latihan ini untuk siswa ›</button><button class="btn ghost" type="button" data-ke="rilis">Pilih sendiri di Atur Rilis</button><span class="salah" id="mulai-pesan" role="status"></span></div>';
      el.querySelector('[data-ke]').onclick = () => bukaTab('rilis', true);
      $('mulai-buka').onclick = async e => {
        const b = e.target, ids = [...el.querySelectorAll('.mulai-pilih input:checked')].map(x => x.value);
        if (!ids.length) { $('mulai-pesan').textContent = 'Centang minimal satu latihan.'; return; }
        b.disabled = true; $('mulai-pesan').textContent = 'Membuka latihan…';
        const r = await TKA.api({ aksi: 'simpanRilis', kode: KELAS.kode, pin: KELAS.pin, dibuka: ids });
        if (!r.ok) { b.disabled = false; $('mulai-pesan').textContent = r.pesan || 'Gagal membuka latihan. Coba lagi.'; return; }
        DATA.rilis = r.rilis; if (r.rilisWaktu) DATA.rilisWaktu = r.rilisWaktu;
        TKA.simpan.set(kunciMulai(), 'bagikan');
        try { localStorage.setItem('tka-guru-baru-' + KELAS.kode, '1'); } catch (x) { /* kartu pengenalan lama tidak perlu untuk kelas yang baru mulai */ }
        gambarSemua(); gambar();
      };
      return;
    }
    el.innerHTML = kepala + '<h2>Langkah 3 dari 3: bagikan tautan ke siswa</h2>' +
      '<p>✅ ' + (DATA.rilis || []).length + ' latihan sudah terbuka. Kirim tautan kelas ke grup WhatsApp. Siswa membuka tautan, memilih namanya, lalu mulai mengerjakan.</p>' +
      '<div class="mulai-aksi"><a class="btn wa" id="mulai-wa" target="_blank" rel="noopener">Bagikan ke WhatsApp</a><button class="btn ghost" type="button" id="mulai-selesai">Sudah dibagikan</button></div>';
    $('mulai-wa').href = $('d-wa').href;
    $('mulai-selesai').onclick = () => { TKA.simpan.set(kunciMulai(), 'selesai'); gambarBaru(); };
  }

  function gambarBaru() {
    const el = $('k-baru'); if (!el) return;
    let tutup = false; try { tutup = !!localStorage.getItem('tka-guru-baru-' + KELAS.kode); } catch (e) { tutup = false; }
    const utama = typeof AWAL !== 'undefined' && AWAL.utama();   // kartu Asesmen Awal sedang menjadi satu-satunya langkah
    if (utama) { el.hidden = true; $('k-langkah').hidden = true; return; }
    const n = langkahMulai();
    el.hidden = tutup && !n;
    el.classList.toggle('k-ingat-rilis', !!n);
    $('k-langkah').hidden = !!n;   // daftar panjang "Langkah berikutnya" muncul setelah tiga langkah ini selesai
    // selama memulai, kartu berada paling atas dasbor (terlihat tanpa menggulir, di tab mana pun)
    const atas = $('v-dasbor'), asal = document.querySelector('[data-panel="ringkas"]');
    if (n && atas && el.parentElement !== atas) atas.prepend(el);
    if (!n && asal && el.parentElement !== asal) asal.prepend(el);
    if (n) { gambarMulai(el, n); return; }
    el.innerHTML = '<button class="tutup-k" type="button" aria-label="Tutup" title="Tutup">✕</button>' +
      '<h2>🆕 Kelas Intensif TKA kini lebih terarah!</h2>' +
      '<p class="sub" style="margin:0 0 10px">' + 'Ringkasan cara kerja Jalur Belajar Bertahap.' + ' Yang baru:</p>' +
      '<ul class="baru-isi"><li><b>Soal baru berjenjang</b> per indikator: 🌱 V1 Pemahaman → 🧩 V2 Model TKA → 🎯 V3 Prediksi TKA (→ 🚀 V4 Prediksi Lanjutan untuk Kelas Premium).</li>' +
      '<li><b>V1–V4 boleh diulang</b>. Nilai pertama tetap tersimpan sebagai <b>nilai asli</b>, agar pemahaman siswa yang sebenarnya tetap terlihat. Tes akhir sekali kesempatan.</li>' +
      '<li>Siswa langsung membaca <b>pembahasan</b> setelah menyelesaikan latihan V1–V3.</li>' +
      '<li><b>Tabel analisis</b> per indikator menunjukkan materi yang perlu pendalaman.</li>' +
      '<li><b>Tes akhir</b> Paket 1 dan 2 edisi kelas (soal baru). Nilai lama tetap tersimpan di tab Riwayat, dan nilai paket lama menjadi <b>Nilai Awal</b> untuk melihat perkembangan.</li></ul>' +
      '<div class="panduan-kecil" style="margin-top:12px"><b>🧭 Langkah berikutnya:</b><ol><li>Buka tab <b>📋 Atur Rilis</b>.</li><li>Centang <b>V1</b> untuk 2–4 indikator yang sedang dipelajari.</li><li>Ketuk <b>💾 Simpan</b>.</li><li>Ketuk <b>Bagikan ke WhatsApp</b> agar siswa membuka <b>Peta Belajar</b>.</li></ol></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" type="button" data-ke="rilis">📋 Mulai atur rilis soal</button><button class="btn ghost" type="button" data-ke-panduan>📘 Baca panduan</button></div>';
    el.querySelector('.tutup-k').onclick = () => { try { localStorage.setItem('tka-guru-baru-' + KELAS.kode, '1'); } catch (e) { /* abaikan */ } el.hidden = true; };
    el.querySelector('[data-ke]').onclick = () => bukaTab('rilis', true);
    el.querySelector('[data-ke-panduan]').onclick = () => { const d = $('panduan-guru'); d.open = true; const s = $('pg-jalur'); if (s && s.tagName === 'DETAILS') s.open = true; (s || d).scrollIntoView({ behavior: 'smooth' }); };
  }

  /* ---------- Misi Kelas (sama dengan hitungan server: latihan selesai sejak Senin 00.00 WIB) ---------- */
  const targetMisi = () => Math.max(10, ((DATA && DATA.siswa) || []).length * 2);
  function misiKelas() {
    const x = Math.floor((Date.now() + 7 * 36e5) / 864e5), mulai = (x - (x + 3) % 7) * 864e5 - 7 * 36e5;
    let n = 0; ((DATA && DATA.kemajuan) || []).forEach(s => Object.keys(s.data).forEach(id => { const d = s.data[id]; if (d && d.j && d.w >= mulai && J.info(id)) n++; }));
    return { selesai: n, target: targetMisi() };
  }

  /* ---------- pengingat siswa (kartu Ringkasan) ---------- */
  function selesai(x, id) { return !!(x && x.data[id] && x.data[id].j > 0); }
  function gambarIngat() {
    const el = $('k-ingat'); if (!el) return;
    const rilis = (DATA.rilis || []).filter(id => J.info(id)), rw = DATA.rilisWaktu || {}, km = petaKemajuan(), siswa = namaSiswa();
    if (!rilis.length || !siswa.length) { el.hidden = true; return; }
    const now = Date.now(), MINGGU = 7 * 864e5;
    const baru = rilis.filter(id => rw[id] && rw[id] > now - MINGGU), fokus = baru.length ? baru : rilis;
    const belum = siswa.filter(s => { const x = km.get(kn(s)); return fokus.some(id => !selesai(x, id)); });
    const terakhir = s => { const x = km.get(kn(s)); return x ? Math.max(0, x.harian ? x.harian.d * 864e5 : 0, ...Object.values(x.data).map(d => d.w || d.m || 0)) : 0; };
    const hariIni = Math.floor((now + 7 * 36e5) / 864e5), harian = siswa.filter(s => { const x = km.get(kn(s)); return x && x.harian && x.harian.d === hariIni; }).length, pernah = siswa.some(s => (km.get(kn(s)) || {}).harian);
    const diam = siswa.filter(s => terakhir(s) < now - MINGGU);
    const daftar = fokus.slice().sort((a, b) => (rw[b] || 0) - (rw[a] || 0)), misi = misiKelas();
    el.innerHTML = '<div class="kepala-kelas"><div><h2 style="margin:0">📣 Pengingat siswa</h2><p class="sub" style="margin:2px 0 0">' +
      (baru.length ? '<b>' + baru.length + ' latihan dibuka minggu ini.</b> ' : 'Belum ada latihan baru minggu ini. ') + 'Siswa melihat tanda 🆕, target 3 latihan per minggu, runtunan harian 🔥, dan Misi Kelas di Peta Belajar.</p>' +
      '<p class="sub" style="margin:4px 0 0">🤝 <b>Misi Kelas minggu ini: ' + misi.selesai + ' dari ' + misi.target + ' latihan</b>' + (misi.selesai >= misi.target ? ' (tercapai 🎉)' : '') + '. Target otomatis 2 latihan per siswa, tanpa peringkat siswa.</p>' +
      (pernah ? '<p class="sub" style="margin:4px 0 0">📅 <b>Latihan Hari Ini: ' + harian + ' dari ' + siswa.length + ' siswa</b> sudah mengerjakan. Isinya 10 soal ulangan otomatis dari latihan yang pernah dikerjakan siswa. Nilai latihan tidak berubah.</p>' : '') + '</div></div>' +
      '<div class="ingat-angka"><div><b>' + (siswa.length - belum.length) + '/' + siswa.length + '</b><small>siswa menyelesaikan ' + (baru.length ? 'semua latihan baru' : 'semua latihan yang dibuka') + '</small></div>' +
      '<div><b>' + belum.length + '</b><small>siswa belum selesai</small></div><div><b>' + diam.length + '</b><small>siswa tidak berlatih 7 hari terakhir</small></div></div>' +
      '<details style="margin:8px 0"><summary style="cursor:pointer;font-weight:700;font-size:14px">Lihat rincian</summary><ul style="margin:6px 0;padding-left:20px;font-size:14px">' +
      daftar.slice(0, 10).map(id => '<li>' + esc(namaItem(id)) + ' — ' + siswa.filter(s => selesai(km.get(kn(s)), id)).length + '/' + siswa.length + ' selesai</li>').join('') + '</ul>' +
      (belum.length ? '<p style="margin:4px 0;font-size:14px"><b>Belum selesai:</b> ' + belum.map(esc).join(', ') + '</p>' : '') +
      (diam.length ? '<p style="margin:4px 0;font-size:14px"><b>Tidak berlatih 7 hari:</b> ' + diam.map(esc).join(', ') + '</p>' : '') + '</details>' +
      '<label style="display:flex;gap:6px;align-items:center;font-size:13.5px;margin:4px 0 10px"><input type="checkbox" id="ig-nama"> Sebutkan nama siswa yang belum selesai <span style="color:var(--muted)">(sebaiknya tidak untuk grup)</span></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn wa" type="button" id="ig-wa">💬 Kirim pengingat ke grup WA kelas</button></div>';
    el.hidden = false;
    $('ig-wa').onclick = () => {
      const pakaiNama = $('ig-nama').checked;
      const pesan = 'Assalamu’alaikum/Salam sejahtera, anak-anak ' + KELAS.kelas + ' 🙏\n\n📚 *' + (baru.length ? 'Latihan baru minggu ini' : 'Latihan yang sudah dibuka') + '* di Peta Belajar:\n' +
        daftar.slice(0, 8).map(id => '• ' + namaItem(id)).join('\n') + (daftar.length > 8 ? '\n• dan ' + (daftar.length - 8) + ' latihan lainnya' : '') +
        '\n\n✅ ' + (siswa.length - belum.length) + ' dari ' + siswa.length + ' siswa sudah menyelesaikan semuanya. ' + (belum.length ? 'Ayo yang belum, kerjakan sedikit demi sedikit!' : 'Hebat, semuanya sudah selesai! 🎉') +
        (pakaiNama && belum.length ? '\nBelum selesai: ' + belum.join(', ') : '') +
        '\n🎯 Target minggu ini: 3 latihan.\n🤝 Misi kelas minggu ini: ' + misi.selesai + ' dari ' + misi.target + ' latihan' + (misi.selesai >= misi.target ? ' (tercapai! 🎉)' : ', ayo kita capai bersama!') + '\n🔥 Jaga runtunan: 1 latihan setiap hari sekolah.\n\n👉 ' + tautanKelas(KELAS) + '\n\n— ' + KELAS.guru;
      window.open('https://wa.me/?text=' + encodeURIComponent(pesan), '_blank', 'noopener');
    };
  }

  /* ---------- atur rilis ---------- */
  function gambarRilis() {
    const el = $('k-rilis'); if (!el) return;
    if (!CENTANG) CENTANG = new Set(DATA.rilis || []);
    const awal = new Set(DATA.rilis || []), premium = premiumAktif(), km = petaKemajuan(), siswa = namaSiswa();
    const ubah = [...CENTANG].filter(x => !awal.has(x)).length + [...awal].filter(x => !CENTANG.has(x)).length;
    const d = JALUR_TKA.mapel[MRILIS];
    const grup = []; d.indikator.forEach(x => { let g = grup.find(g => g.el === x.elemen); if (!g) grup.push(g = { el: x.elemen, isi: [] }); g.isi.push(x); });
    const selesaiItem = id => siswa.filter(n => { const x = km.get(kn(n)); return x && x.data[id] && x.data[id].j; }).length;
    const kotak = id => {
      const it = J.info(id);
      if (!ADA.has(id)) return '<span class="rl-segera" title="Soal sedang disiapkan">segera</span>';
      if (it.premium && !premium) return '<span class="rl-segera" title="Khusus Kelas Premium">⭐</span>';
      return '<label class="rl-cek"><input type="checkbox" data-id="' + id + '"' + (CENTANG.has(id) ? ' checked' : '') + '><span></span></label>';
    };
    const grupCek = (isi, v) => {
      const ids = isi.map(x => J.id(MRILIS, x.no, v)).filter(id => ADA.has(id) && !(J.info(id).premium && !premium));
      if (!ids.length) return '';
      const semua = ids.every(id => CENTANG.has(id));
      return '<label class="rl-cek kecil" title="Centang semua ' + V[v].kode + ' pada kelompok ini"><input type="checkbox" data-grup="' + ids.join(',') + '"' + (semua ? ' checked' : '') + '><span></span></label>';
    };
    const jumlahDibuka = m => [...CENTANG].filter(id => J.info(id) && J.info(id).m === m).length;
    el.innerHTML = '<div class="kepala-kelas"><div><h2 style="margin:0">📋 Atur Rilis Soal</h2><p class="sub" style="margin:2px 0 0">Centang latihan yang boleh dikerjakan siswa, lalu ketuk <b>💾 Simpan</b>. Yang tidak dicentang tetap terkunci 🔒 di Peta Belajar siswa.</p></div></div>' +
      '<div class="panduan-kecil"><b>Aturannya:</b><ul><li><b>🌱 V1 Pemahaman</b> (ada petunjuk), <b>🧩 V2 Model TKA</b>, <b>🎯 V3 Prediksi TKA</b>, dan <b>🚀 V4 Prediksi Lanjutan</b> (10 soal, 30 menit, Kelas Premium): boleh diulang siswa. Laporan tetap memakai <b>nilai pertama</b>.</li><li>Begitu dicentang dan disimpan, latihan langsung terlihat oleh <b>semua siswa</b> di kelas ini.</li><li>Menghapus centang menutup latihan bagi siswa yang belum mengerjakan. Nilai yang sudah masuk tetap tersimpan.</li><li>Tidak perlu membuka semua sekaligus. Mulailah dengan <b>2–4 indikator</b> yang sedang dipelajari.</li></ul></div>' +
      '<details class="strategi" id="rl-strategi"><summary>💡 Saran cara mengajar dengan V1, V2, dan V3</summary>' +
      '<div class="str-isi"><div><b>1. Bertahap per minggu</b><ol><li>Senin: jelaskan materi, lalu rilis <b>V1</b>. Siswa mengerjakan di rumah dan boleh mengulang.</li><li>Rabu: cek tab <b>📊 Analisis</b>. Bahas soal V1 yang banyak salah.</li><li>Kamis: rilis <b>V2</b> sebagai tugas.</li><li>Akhir pekan: rilis <b>V3</b> bagi kelas yang V2-nya sudah baik.</li></ol></div>' +
      '<div><b>2. Belajar bersama di kelas</b><ol><li>Tampilkan V1 di layar atau proyektor, kerjakan bersama sambil membuka <b>💡 petunjuk</b>.</li><li>Minta siswa mengerjakan V2 sendiri di kelas (15 menit), seperti kuis.</li><li>Bahas pembahasannya bersama setelah semua selesai.</li></ol></div>' +
      '<div><b>3. Remedial dari analisis</b><ol><li>Lihat indikator bertanda 🔴 di tab Analisis.</li><li>Ajarkan ulang dengan contoh lain, lalu minta siswa mengulang <b>V1</b> sampai nilainya minimal ' + ambangTKA() + '.</li><li>Siswa boleh mengulang V1–V4 sendiri. Untuk tes akhir yang terkendala teknis, gunakan <b>🔁 Izinkan ulang</b> di tab 🏁 Hasil Tes.</li></ol></div>' +
      '<div><b>4. Menuju tes akhir</b><ol><li>Setelah satu elemen (mis. Bilangan) selesai sampai V2/V3, lanjutkan elemen berikutnya.</li><li>Setelah semua indikator dilatih, rilis <b>Tes akhir Paket 1</b>.</li><li>Bandingkan <b>Nilai Awal → Tes Akhir</b> di tab Analisis.</li></ol></div></div></details>' +
      '<div class="tab-mini">' + Object.keys(JALUR_TKA.mapel).map(m => '<button type="button" data-m="' + m + '" class="' + (m === MRILIS ? 'aktif' : '') + '">' + esc(JALUR_TKA.mapel[m].nama) + ' <small>(' + jumlahDibuka(m) + ' dibuka)</small></button>').join('') + '</div>' +
      '<div class="rl-alat"><button class="btn ghost kecil" type="button" data-semua="1">Centang semua V1</button><button class="btn ghost kecil" type="button" data-semua="2">Centang semua V2</button><button class="btn ghost kecil" type="button" data-semua="3">Centang semua V3</button>' + (premium ? '<button class="btn ghost kecil" type="button" data-semua="4">Centang semua V4</button>' : '') + '<button class="btn ghost kecil" type="button" data-kosong>Kosongkan ' + esc(d.nama) + '</button></div>' +
      '<div style="overflow-x:auto"><table class="rl-tabel"><thead><tr><th>Indikator</th>' + [1, 2, 3, 4].map(v => '<th class="rl-v v' + v + '">' + V[v].ikon + ' ' + V[v].kode + '<small>' + V[v].nama + (v === 4 ? ' ⭐' : '') + '</small></th>').join('') + '<th>Sudah mengerjakan</th></tr></thead><tbody>' +
      grup.map(g => '<tr class="rl-grup"><td>' + esc(g.el) + '</td>' + [1, 2, 3, 4].map(v => '<td class="rl-c">' + grupCek(g.isi, v) + '</td>').join('') + '<td></td></tr>' +
        g.isi.map(x => {
          const dibuka = [1, 2, 3, 4].map(v => J.id(MRILIS, x.no, v)).filter(id => awal.has(id));
          return '<tr><td><b>' + x.no + '. ' + esc(x.judul) + '</b>' + lencanaSulit(MRILIS, x.no) + '<small>' + esc(x.indikator) + '</small></td>' + [1, 2, 3, 4].map(v => '<td class="rl-c">' + kotak(J.id(MRILIS, x.no, v)) + '</td>').join('') +
            '<td class="rl-maju">' + (dibuka.length ? dibuka.map(id => '<span class="rl-pil v' + J.info(id).versi + '">' + V[J.info(id).versi].kode + ' ' + selesaiItem(id) + (siswa.length ? '/' + siswa.length : '') + '</span>').join('') : '<span class="catatan">belum dibuka</span>') + '</td></tr>';
        }).join('')).join('') + '</tbody></table></div>' +
      '<h3 style="margin:18px 0 6px">🏁 Tes akhir (paket 30 soal edisi kelas)</h3><p class="sub" style="margin:0 0 8px">Rilis setelah siswa berlatih semua indikator. Sekali kesempatan, siswa hanya melihat nilai.</p>' +
      '<div class="rl-paket">' + JALUR_TKA.paket.map(p => '<div class="' + (CENTANG.has(p.id) ? 'aktif' : '') + '"><b>' + esc(p.mapel + ' · ' + p.paket) + '</b><small>30 soal · 75 menit</small>' +
        (p.ada ? '<label class="rl-saklar"><input type="checkbox" data-id="' + p.id + '"' + (CENTANG.has(p.id) ? ' checked' : '') + '> ' + (CENTANG.has(p.id) ? 'Dibuka' : 'Tertutup') + '</label>' + (awal.has(p.id) ? '<small>' + selesaiItem(p.id) + (siswa.length ? '/' + siswa.length : '') + ' siswa sudah mengerjakan</small>' : '') : '<span class="rl-segera">segera hadir</span>') + '</div>').join('') + '</div>' +
      '<div class="rl-simpan' + (ubah ? ' ubah' : '') + '"><span>' + (ubah ? '✏️ <b>' + ubah + ' perubahan</b> belum disimpan.' : '✔ Semua centang sudah tersimpan.') + '</span><span id="rl-pesan" class="catatan"></span><button class="btn hijau" type="button" id="rl-simpan"' + (ubah ? '' : ' disabled') + '>💾 Simpan</button></div>';
    el.querySelector('.tab-mini').onclick = e => { const b = e.target.closest('button'); if (!b) return; MRILIS = b.dataset.m; gambarRilis(); };
    el.querySelectorAll('input[data-id]').forEach(c => c.onchange = () => { if (c.checked) CENTANG.add(c.dataset.id); else CENTANG.delete(c.dataset.id); gambarRilis(); });
    el.querySelectorAll('input[data-grup]').forEach(c => c.onchange = () => { c.dataset.grup.split(',').forEach(id => { if (c.checked) CENTANG.add(id); else CENTANG.delete(id); }); gambarRilis(); });
    el.querySelectorAll('[data-semua]').forEach(b => b.onclick = () => { d.indikator.forEach(x => { const id = J.id(MRILIS, x.no, +b.dataset.semua); if (ADA.has(id)) CENTANG.add(id); }); gambarRilis(); });
    el.querySelector('[data-kosong]').onclick = () => { [...CENTANG].forEach(id => { const it = J.info(id); if (it && it.m === MRILIS && it.jenis === 'jb') CENTANG.delete(id); }); gambarRilis(); };
    $('rl-simpan').onclick = simpanRilis;
  }

  async function simpanRilis() {
    const b = $('rl-simpan'), lama = new Set(DATA.rilis || []);
    b.disabled = true; $('rl-pesan').textContent = 'Menyimpan…';
    const r = await TKA.api({ aksi: 'simpanRilis', kode: KELAS.kode, pin: KELAS.pin, dibuka: [...CENTANG] });
    if (!r.ok) { b.disabled = false; $('rl-pesan').textContent = r.pesan || 'Gagal menyimpan. Coba lagi.'; return; }
    DATA.rilis = r.rilis; if (r.rilisWaktu) DATA.rilisWaktu = r.rilisWaktu; CENTANG = new Set(r.rilis);
    const baru = r.rilis.filter(id => !lama.has(id));
    gambarRilis(); gambarBaru(); gambarAnalisis();
    if (typeof gambarLangkah === 'function') gambarLangkah();
    if (typeof KAL_TKA !== 'undefined') KAL_TKA.guru();
    kabarRilis(baru);
  }
  function kabarRilis(baru) {
    const t = new URL('belajar.html?kelas=' + KELAS.kode, location.href).href;
    const pesan = 'Anak-anak ' + KELAS.kelas + ', ada latihan baru di *Peta Belajar* Kelas Intensif TKA 🎉\n\n' + baru.slice(0, 12).map(id => '• ' + namaItem(id)).join('\n') + (baru.length > 12 ? '\n• … dan ' + (baru.length - 12) + ' latihan lain' : '') +
      '\n\n👉 ' + t + '\n\nPilih namamu, lalu kerjakan dari yang paling atas. Kerjakan dengan teliti, baca pembahasannya, lalu ulangi bila nilaimu belum memuaskan. Semangat! 💪\n— ' + KELAS.guru;
    dialogInfo('✅ Tersimpan', 'Latihan yang dicentang <b>langsung terlihat</b> di Peta Belajar siswa' + (baru.length ? ' (' + baru.length + ' latihan baru dibuka)' : '') + '.' + (baru.length ? '<br><br><b>Langkah berikutnya:</b> kabari siswa lewat WhatsApp.' : ''),
      baru.length ? [['📲 Kabari siswa lewat WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(pesan)]] : []);
  }

  function dialogInfo(judul, isi, tautan) {
    let d = $('dlg-jg');
    if (!d) { d = document.createElement('dialog'); d.id = 'dlg-jg'; d.className = 'dlg-jg'; document.body.appendChild(d); }
    d.innerHTML = '<h3 style="margin:0 0 6px">' + judul + '</h3><p style="margin:0 0 14px;font-size:14.5px">' + isi + '</p><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      tautan.map(([t, h]) => '<a class="btn wa" target="_blank" rel="noopener" href="' + h + '">' + t + '</a>').join('') + '<button class="btn ghost" type="button">Tutup</button></div>';
    d.querySelector('button').onclick = () => d.close();
    d.showModal();
  }



  /* ---------- rapor orang tua: kemajuan Jalur Belajar seorang siswa ---------- */
  function raporJalur(nama) {
    const d = ((petaKemajuan().get(kn(nama)) || {}).data) || {}, rilis = DATA.rilis || [], hasil = [];
    for (const m of Object.keys(JALUR_TKA.mapel)) {
      const baris = [];
      JALUR_TKA.mapel[m].indikator.forEach(x => {
        const sel = {}; let ada = false;
        [1, 2, 3, 4].forEach(v => { const id = J.id(m, x.no, v), k = keadaan(id, d[id]); if (k.k === 'nilai') { sel[v] = Math.round(k.n); ada = true; } });
        if (!ada) return;
        const vs = Object.keys(sel).map(Number), puncak = Math.max(...vs);
        baris.push({ no: x.no, judul: x.judul, sel, puncak, nilai: sel[puncak] });
      });
      const belum = rilis.filter(id => { const it = J.info(id); return it && it.m === m && it.jenis === 'jb' && keadaan(id, d[id]).k === 'belum'; })
        .sort((a, b) => J.info(a).no - J.info(b).no || J.info(a).versi - J.info(b).versi);
      const tes = JALUR_TKA.paket.filter(p => p.ada && p.m === m).map(p => ({ p, k: keadaan(p.id, d[p.id]) })).filter(x => x.k.k === 'nilai').map(x => ({ nama: 'Tes akhir Paket ' + J.info(x.p.id).paket, nilai: Math.round(x.k.n) }));
      hasil.push({ m, mapel: JALUR_TKA.mapel[m].nama, baris, belum: belum.map(id => ({ id, nama: namaItem(id) })), tes,
        tuntas: baris.filter(b => b.nilai >= ambangTKA()).length, perlu: baris.filter(b => b.nilai < ambangTKA()) });
    }
    return hasil;
  }
  /* ---------- pembaruan soal: catatan cetak & pemberitahuan ---------- */
  const PBR = typeof PEMBARUAN_TKA === 'undefined' ? [] : PEMBARUAN_TKA;
  function simpanan(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } return v; }
  function logCetak() { return simpanan('tka-cetak-' + KELAS.kode) || {}; }
  function catatCetak(ids, kunci) { const l = logCetak(), t = Date.now(); ids.forEach(id => { l[id] = l[id] || {}; l[id][kunci ? 'k' : 's'] = t; }); simpanan('tka-cetak-' + KELAS.kode, l); }
  /** Waktu dasbor ini mulai mencatat cetakan. Pembaruan sebelum waktu ini: riwayat cetak guru tidak diketahui. */
  function mulaiCatat() { let m = simpanan('tka-cetak-mulai'); if (!m) m = simpanan('tka-cetak-mulai', Date.now()); return m || Date.now(); }
  function kelasLama(u) { const d = DATA && DATA.kelas && DATA.kelas.dibuat; return !d || d < u.waktu; }
  function kenaPbr(u, id, kunci) { return (u.soal || []).includes(id) || (kunci && (u.kunci || []).includes(id)); }
  /** Apakah cetakan dokumen ini perlu diulang? null, atau { u, pasti } untuk pembaruan terbaru yang mengenainya. */
  function perluUlang(id, kunci) {
    const l = logCetak()[id], t = l && (kunci ? l.k : l.s);
    for (const u of PBR) {
      if (!kenaPbr(u, id, kunci) || !kelasLama(u)) continue;
      if (t) return t < u.waktu ? { u, pasti: true } : null;
      return mulaiCatat() >= u.waktu && Date.now() - u.waktu < 60 * 864e5 ? { u, pasti: false } : null;
    }
    return null;
  }
  function tandaUlang(ids, kunci) {
    const st = ids.map(id => perluUlang(id, kunci)).filter(Boolean);
    if (!st.length) return '';
    const pasti = st.some(x => x.pasti);
    return ' <span class="ct-baru' + (pasti ? ' pasti' : '') + '" title="Diperbarui ' + st[0].u.tgl + (pasti ? '. Anda pernah mencetak versi lama: cetak ulang.' : '. Bila pernah mencetak sebelum tanggal ini, cetak ulang.') + '">🔄</span>';
  }
  /** Daftar dokumen yang pernah dicetak sebelum pembaruan u. */
  function cetakanLama(u) {
    const l = logCetak(), hasil = [];
    Object.keys(l).forEach(id => { if (!J.info(id) && !/^kls-/.test(id)) return;
      if (l[id].s && l[id].s < u.waktu && kenaPbr(u, id, false)) hasil.push('📄 ' + judulCetak(id));
      if (l[id].k && l[id].k < u.waktu && kenaPbr(u, id, true)) hasil.push('🔑 ' + judulCetak(id)); });
    return hasil;
  }
  let PBR_DICEK = false;
  function cekPembaruan(semuaRiwayat) {
    if (!PBR.length || !KELAS) return;
    const kunciLihat = 'tka-pbr-lihat-' + KELAS.kode, lihat = simpanan(kunciLihat) || [];
    const tampil = [];
    PBR.forEach(u => {
      if (!semuaRiwayat && (lihat.includes(u.kode) || !kelasLama(u))) return;
      const lama = cetakanLama(u), target = !u.semua;
      if (!semuaRiwayat && target && !lama.length && mulaiCatat() < u.waktu) { lihat.push(u.kode); return; }   // tidak pernah mencetak dokumen yang berubah
      tampil.push({ u, lama });
    });
    simpanan(kunciLihat, lihat);
    if (!tampil.length) return;
    let d = $('dlg-pbr');
    if (!d) { d = document.createElement('dialog'); d.id = 'dlg-pbr'; d.className = 'dlg-jg dlg-pbr'; document.body.appendChild(d); }
    const adaCetak = tampil.some(x => !x.u.semua);
    d.innerHTML = '<h3 style="margin:0 0 4px">🔔 ' + (semuaRiwayat ? 'Catatan pembaruan soal' : 'Ada pembaruan soal') + '</h3>' +
      '<p class="sub" style="margin:0 0 10px">Siswa yang mengerjakan di HP otomatis mendapat versi terbaru. Nilai yang sudah masuk tetap tersimpan.</p>' +
      tampil.map(({ u, lama }) => '<div class="pbr-blok"><b>' + u.judul + '</b> <small>' + u.tgl + '</small><ul>' + u.poin.map(x => '<li>' + x + '</li>').join('') + '</ul>' +
        (u.semua ? '' : lama.length
          ? '<div class="pbr-cetak"><b>🖨️ Dokumen yang pernah Anda cetak dan sudah berubah:</b><ul>' + lama.slice(0, 8).map(x => '<li>' + esc(x) + '</li>').join('') + (lama.length > 8 ? '<li>dan ' + (lama.length - 8) + ' dokumen lainnya</li>' : '') + '</ul>Cetak ulang dokumen tersebut. Di tab Cetak Soal, dokumen ini ditandai 🔄.</div>'
          : '<div class="pbr-cetak"><b>🖨️ Pernah mencetak atau menyimpan PDF soal sebelum ' + u.tgl + '?</b> Cetak ulang <b>lembar soal dan kuncinya bersamaan</b> di tab Cetak Soal (ditandai 🔄). Jangan memasangkan lembar soal lama dengan kunci baru, karena urutan pernyataan dapat berbeda.</div>') + '</div>').join('') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + (adaCetak ? '<button class="btn" type="button" data-pbr-cetak>🖨️ Buka Cetak Soal</button>' : '') +
      (tampil.some(x => x.u.semua) ? (premiumAktif() ? '<button class="btn ghost" type="button" data-pbr-rilis>📋 Buka Atur Rilis</button>' : '<button class="btn emas" type="button" data-pbr-premium>⭐ Lihat Kelas Premium</button>') : '') + '<button class="btn ghost" type="button" data-pbr-tutup>Mengerti</button></div>';
    const tandai = () => { const l2 = simpanan(kunciLihat) || []; tampil.forEach(x => { if (!l2.includes(x.u.kode)) l2.push(x.u.kode); }); simpanan(kunciLihat, l2); };
    d.onclose = tandai;
    d.querySelector('[data-pbr-tutup]').onclick = () => d.close();
    const bc = d.querySelector('[data-pbr-cetak]'); if (bc) bc.onclick = () => { d.close(); bukaTab('cetak', true); };
    const br = d.querySelector('[data-pbr-rilis]'); if (br) br.onclick = () => { d.close(); bukaTab('rilis', true); };
    const bp = d.querySelector('[data-pbr-premium]'); if (bp) bp.onclick = () => { d.close(); ajakPremium(); };
    d.showModal();
  }

  /* ---------- 📣 kabar paket baru: sekali per kelas saat dasbor pertama dibuka, untuk Kelas Gratis dan Premium (pemilik 27 Des 2026) ---------- */
  const KABAR = { kode: 'tb7', waktu: Date.UTC(2026, 11, 29, 5), sampai: Date.UTC(2027, 3, 8), paket: 'sd-mat-12', gambar: 'bank/gambar/tb7-bi-tupai.webp', alt: 'Kelinci membawa wortel untuk tupai yang kehujanan' };
  let KABAR_DICEK = false;
  /** true bila jendela kabar ditampilkan. */
  function kabarPaket() {
    const kunci = 'tka-kabar-' + KABAR.kode + '-' + KELAS.kode;
    if (KABAR_DICEK || Date.now() > KABAR.sampai || simpanan(kunci)) return false;
    if (!kelasLama(KABAR) && !(DATA.siswa || []).length) return false;   // kelas yang baru dibuat: selesaikan Langkah 1 dulu
    if (document.querySelector('dialog[open]')) return false;
    KABAR_DICEK = true;
    const pr = DATA.premium || {}, premium = premiumAktif(), hari = pr.hariCoba || 14;
    let d = $('dlg-kabar'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg-kabar'; d.className = 'dlg-jg'; document.body.appendChild(d); }
    d.setAttribute('aria-labelledby', 'kabar-judul');
    d.innerHTML = '<img src="' + KABAR.gambar + '" alt="' + KABAR.alt + '" width="900" height="600" style="display:block;width:100%;height:auto;max-height:26vh;object-fit:cover;border-radius:12px">' +
      '<h3 id="kabar-judul" style="margin:12px 0 6px">🏆 Baru: Try Out Bersama 7</h3>' +
      '<p style="margin:0 0 8px;font-size:14.5px">Paket ujian serentak baru untuk siswa kelas 6: <b>30 soal Matematika</b> dan <b>30 soal Bahasa Indonesia</b>, masing-masing 75 menit, dengan ilustrasi berwarna.</p>' +
      '<p style="margin:0 0 14px;font-size:14.5px">' + (premium
        ? 'Paket ini sudah tersedia untuk kelas Bapak/Ibu. Jadwalkan di tab <b>🕘 Ujian Serentak</b>. Soal dan kuncinya dapat dibuka guru setelah ada siswa yang mengumpulkan ujian.'
        : 'Paket ini untuk <b>Kelas Premium</b>. ' + (pr.cobaDipakai ? 'Kelas Premium Rp50.000 per kelas per tahun ajaran.' : 'Bapak/Ibu dapat mencobanya <b>gratis ' + hari + ' hari</b>. Setelah itu Rp50.000 per kelas per tahun ajaran bila ingin melanjutkan.') + ' Latihan Kelas Gratis tetap dapat dipakai seperti biasa.') + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ' + (premium ? '' : pr.cobaDipakai ? 'emas' : 'hijau') + '" type="button" data-kabar-ya>' +
      (premium ? '🕘 Jadwalkan ujian' : pr.cobaDipakai ? '⭐ Lihat Kelas Premium' : '🎁 Coba gratis ' + hari + ' hari') + '</button><button class="btn ghost" type="button" data-kabar-tutup>Nanti saja</button></div>';
    const jadwal = () => { bukaTab('ujian', true); const s = $('uj-paket'); if (s && s.querySelector('[value="' + KABAR.paket + '"]')) { s.value = KABAR.paket; s.dispatchEvent(new Event('change', { bubbles: true })); } };
    d.onclose = () => { simpanan(kunci, Date.now()); };
    d.querySelector('[data-kabar-tutup]').onclick = () => d.close();
    d.querySelector('[data-kabar-ya]').onclick = async e => {
      if (!premium && !pr.cobaDipakai) { if (!await cobaPremiumKelas(e.currentTarget)) return; d.close(); jadwal(); return; }
      d.close(); if (premium) jadwal(); else lihatPremium();
    };
    d.showModal();
    return true;
  }

  /* ---------- jebakan umum (miskonsepsi) dan cara membahas ---------- */
  const JB = typeof JEBAKAN_TKA === 'undefined' ? null : JEBAKAN_TKA;
  function bagianJebakan(m, kelasInd) {
    if (!JB || !JB.data[m]) return '';
    const semua = JALUR_TKA.mapel[m].indikator.map(x => ({ x, d: JB.data[m][x.no], r: kelasInd[x.no] })).filter(o => o.d && o.d.kartu && o.d.kartu.length);
    const lemah = semua.filter(o => o.r !== undefined && o.r < ambangTKA()).sort((a, b) => a.r - b.r);
    const pilih = lemah.length ? lemah : semua.filter(o => o.d.p !== null).sort((a, b) => a.d.p - b.d.p).slice(0, 5);
    const ket = o => [o.r !== undefined ? 'rata-rata kelas ' + angka(Math.round(o.r)) : '', o.d.p !== null ? 'semua pengguna ' + o.d.p + '% benar' : '', nas(m, o.x.no) !== undefined ? 'nasional TKA ' + pctNas(nas(m, o.x.no)) : ''].filter(Boolean).join(' · ');
    const kartu = o => '<details class="jb-kartu"><summary><b>' + o.x.no + '. ' + esc(o.x.judul) + '</b><span>' + ket(o) + '</span></summary>' +
      o.d.kartu.map(k => '<div class="jb-isi"><p>⚠️ <b>Jebakan:</b> ' + esc(k.j) + '</p><p>✏️ <b>Contoh kesalahan:</b> ' + esc(k.c) + '</p><p>💬 <b>Cara membahas:</b> ' + esc(k.b) + '</p></div>').join('') +
      (typeof tombolMateri === 'function' ? '<div class="jb-isi">' + tombolMateri(m, o.x.no) + '</div>' : '') + '</details>';
    const mt = typeof MATERI_TKA !== 'undefined' && MATERI_TKA.mapel[m] ? MATERI_TKA.mapel[m].urut : [];
    return Lipat.html('an-jebakan', '💡 Jebakan umum &amp; cara membahas', (lemah.length ? lemah.length + ' indikator kelas Anda yang belum dikuasai, lengkap dengan cara membahasnya' : '5 indikator tersulit bagi seluruh pengguna'), '<div class="jb-blok">' +
      (mt.length ? '<p class="sub" style="margin:0 0 6px">📖 <b>Materi per indikator</b> (ringkasan, contoh, trik, dan lembar latihan cetak) tersedia untuk ' + mt.length + ' indikator ' + esc(JALUR_TKA.mapel[m].nama) + ': ' + mt.map(no => '<a href="materi.html?no=' + no + (m === 'bi' ? '&mapel=bi' : '') + '&kelas=' + encodeURIComponent(KELAS.kode) + '" target="_blank" rel="noopener">' + no + '</a>').join(', ') + '. Siswa membukanya dari Peta Belajar. Di setiap kartu di bawah ada tombol <b>📤 Kirim materi ke siswa</b>.</p>' : '') +
      '<p class="sub" style="margin:0 0 6px">' +
      (lemah.length ? 'Indikator yang belum dikuasai kelas Anda (rata-rata di bawah ' + ambangTKA() + '), dimulai dari yang terendah.' : 'Belum ada indikator kelas yang perlu pendalaman. Berikut 5 indikator yang paling sulit bagi seluruh pengguna aplikasi ini.') +
      ' Ketuk judul untuk membuka. Bahas jebakan ini sebelum siswa mengerjakan V2/V3.</p>' + pilih.map(kartu).join('') +
      '<details class="jb-semua"><summary>Lihat semua ' + semua.length + ' indikator ' + esc(JALUR_TKA.mapel[m].nama) + '</summary>' + semua.map(kartu).join('') + '</details>' +
      '<p class="catatan" style="margin:6px 0 0">"Semua pengguna" = rata-rata jawaban benar seluruh siswa pengguna aplikasi pada indikator itu (data ' + esc(JB.per) + '). Contoh kesalahan disusun dari pola jawaban siswa dan tidak sama dengan soal latihan.</p></div>');
  }

  /* ---------- ringkasan kelas: indikator terlemah & siswa yang perlu dibantu ---------- */
  /** Nilai siswa pada satu indikator: versi tertinggi yang sudah bernilai. */
  function nilaiInd(x, m, no) {
    for (let v = 4; v >= 1; v--) { const id = J.id(m, no, v), k = keadaan(id, x && x.data[id]); if (k.k === 'nilai') return k.n; }
    return null;
  }
  function ringkasKelas() {
    const km = petaKemajuan(), siswa = namaSiswa(), ind = [];
    Object.keys(JALUR_TKA.mapel).forEach(m => JALUR_TKA.mapel[m].indikator.forEach(d => {
      const n = siswa.map(s => ({ s, n: nilaiInd(km.get(kn(s)), m, d.no) })).filter(o => o.n !== null);
      if (!n.length) return;
      ind.push({ m, no: d.no, judul: d.judul, r: n.reduce((a, o) => a + o.n, 0) / n.length, jml: n.length, lemah: n.filter(o => o.n < ambangTKA()).map(o => o.s) });
    }));
    const lemahInd = ind.filter(o => o.r < ambangTKA()).sort((a, b) => a.r - b.r || b.lemah.length - a.lemah.length);
    const perlu = siswa.map(s => {
      const x = km.get(kn(s)); if (!x) return null;
      const n = ind.map(o => nilaiInd(x, o.m, o.no)).filter(v => v !== null);
      return n.length ? { s, r: n.reduce((a, b) => a + b, 0) / n.length } : null;
    }).filter(o => o && o.r < bawahTKA()).sort((a, b) => a.r - b.r);
    return { ind, lemahInd, perlu, siswa };
  }
  /** Kalimat pratinjau, mis. "5 siswa perlu bantuan di Pecahan dari gambar". */
  function kalimatPratinjau(rk) {
    const o = rk.lemahInd.filter(x => x.lemah.length).sort((a, b) => b.lemah.length - a.lemah.length || a.r - b.r)[0];
    return o ? '<b>' + o.lemah.length + ' siswa</b> perlu bantuan di <b>' + esc(o.judul) + '</b> (' + esc(JALUR_TKA.mapel[o.m].nama) + ')' : '';
  }

  /* ---------- Laporan Senin untuk guru ---------- */
  const HARI = 864e5;
  function awalMinggu(t) { const d = new Date(t); const h = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); return d.getTime() - h * HARI; }
  const rentang = (a, b) => { const x = new Date(a), y = new Date(b); return (x.getMonth() === y.getMonth() ? x.getDate() : tglPendek(a)) + '–' + tglPendek(b, true); };
  const tglPendek = (w, th) => new Date(w).toLocaleDateString('id-ID', th ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' });
  function dataPekan(mulai, akhir) {
    const daftar = new Set(namaSiswa().map(kn));
    const b = ((DATA && DATA.baris) || []).filter(x => { const w = Number(x.waktu) || Date.parse(x.waktu) || 0; return w >= mulai && w < akhir; });
    const aktif = new Set(b.map(x => kn(x.nama)).filter(n => !daftar.size || daftar.has(n)));
    const jb = b.filter(x => J.info(x.paket));
    const rw = (DATA && DATA.rilisWaktu) || {};
    const misi = new Set(jb.map(x => kn(x.nama) + '|' + x.paket)).size;
    return { aktif, latihan: b.length, misi, rata: jb.length ? jb.reduce((a, x) => a + (Number(x.nilai) || 0), 0) / jb.length : null,
      baru: ((DATA && DATA.rilis) || []).filter(id => rw[id] >= mulai && rw[id] < akhir).length };
  }
  function laporanSenin() {
    const now = Date.now(), akhir = awalMinggu(now), mulai = akhir - 7 * HARI;
    const p = dataPekan(mulai, akhir), lalu = dataPekan(mulai - 7 * HARI, mulai), rk = ringkasKelas();
    const belum = rk.siswa.filter(s => !p.aktif.has(kn(s)));
    const saran = [];
    const t = rk.lemahInd[0];
    if (t) {
      const kartu = JB && JB.data[t.m] && JB.data[t.m][t.no] && JB.data[t.m][t.no].kartu;
      saran.push('Bahas ulang "' + t.judul + '" di kelas' + (kartu && kartu[0] ? ': ' + kartu[0].b : '.'));
      if (t.lemah.length) saran.push('Minta ' + t.lemah.length + ' siswa yang nilainya di bawah ' + ambangTKA() + ' mengulang V1 "' + t.judul + '" sampai minimal ' + ambangTKA() + '.');
    }
    if (belum.length) saran.push('Sapa ' + belum.length + ' siswa yang belum berlatih pekan lalu secara pribadi (bukan di grup), tanyakan kendalanya.');
    if (!p.baru) saran.push('Pekan lalu belum ada latihan baru. Buka V1 untuk 2–4 indikator di tab 📋 Atur Rilis.');
    const r2 = rk.lemahInd.find(x => x !== t && x.r >= bawahTKA());
    if (r2) saran.push('"' + r2.judul + '" hampir dikuasai (rata-rata ' + Math.round(r2.r) + '). Lanjutkan ke V2/V3.');
    return { mulai, akhir, p, lalu, rk, belum, saran: saran.slice(0, 4) };
  }
  const selisih = (a, b) => a === b ? 'sama dengan pekan sebelumnya' : (a > b ? '▲ ' + (a - b) : '▼ ' + (b - a)) + ' dari pekan sebelumnya';
  function teksSenin(L, premium, pakaiNama) {
    const n = L.rk.siswa.length, p = L.p, mp = m => JALUR_TKA.mapel[m].nama;
    let t = '📰 *Laporan Senin · Kelas Intensif TKA*\n' + KELAS.kelas + ' · ' + KELAS.sekolah + '\nPekan ' + rentang(L.mulai, L.akhir - HARI) + '\n\n' +
      '👥 Siswa aktif: ' + p.aktif.size + ' dari ' + n + (n ? ' (' + Math.round(p.aktif.size / n * 100) + '%)' : '') + '\n' +
      '✍️ Latihan dikerjakan: ' + p.latihan + ' (' + selisih(p.latihan, L.lalu.latihan) + ')\n' +
      (p.rata !== null ? '📊 Rata-rata nilai latihan: ' + Math.round(p.rata) + '\n' : '') +
      '🆕 Latihan baru dibuka: ' + p.baru + '\n' +
      '🤝 Misi Kelas: ' + p.misi + ' dari ' + targetMisi() + ' latihan' + (p.misi >= targetMisi() ? ' (tercapai 🎉)' : '') + '\n';
    if (premium) {
      if (L.rk.lemahInd.length) t += '\n📉 *Indikator terlemah*\n' + L.rk.lemahInd.slice(0, 3).map((o, i) => (i + 1) + '. ' + o.judul + ' (' + mp(o.m) + '): rata-rata ' + Math.round(o.r) + (o.lemah.length ? ', ' + o.lemah.length + ' siswa di bawah ' + ambangTKA() : '')).join('\n') + '\n';
      if (L.rk.perlu.length) t += '\n🧡 *Perlu dibantu*: ' + L.rk.perlu.length + ' siswa (rata-rata di bawah ' + bawahTKA() + ')' + (pakaiNama ? ': ' + L.rk.perlu.map(x => x.s).join(', ') : '') + '\n';
      if (L.belum.length) t += '💤 Belum berlatih pekan lalu: ' + L.belum.length + ' siswa' + (pakaiNama ? ': ' + L.belum.join(', ') : '') + '\n';
      if (L.saran.length) t += '\n💡 *Saran pekan ini*\n' + L.saran.map(s => '• ' + s).join('\n') + '\n';
    }
    return t + '\n— dari dasbor Kelas Intensif TKA';
  }
  function gambarSenin() {
    const el = $('k-senin'); if (!el) return;
    const L = laporanSenin(), n = L.rk.siswa.length;
    if (!n) { el.hidden = true; return; }
    const premium = premiumAktif(), p = L.p, mp = m => JALUR_TKA.mapel[m].nama, pr = (DATA.premium || {});
    const naik = (a, b) => a === b ? '' : '<em class="' + (a > b ? 'sn-naik' : 'sn-turun') + '">' + (a > b ? '▲ ' + (a - b) : '▼ ' + (b - a)) + '</em>';
    let isi = '<div class="kepala-kelas"><div><h2 style="margin:0">📰 Laporan Senin</h2><p class="sub" style="margin:2px 0 0">Pekan <b>' + rentang(L.mulai, L.akhir - HARI) + '</b>. Bagikan ke WA Anda sendiri, kepala sekolah, atau sesama guru.</p></div></div>' +
      '<div class="ingat-angka"><div><b>' + p.aktif.size + '/' + n + '</b><small>siswa aktif berlatih ' + naik(p.aktif.size, L.lalu.aktif.size) + '</small></div>' +
      '<div><b>' + p.latihan + '</b><small>latihan dikerjakan ' + naik(p.latihan, L.lalu.latihan) + '</small></div>' +
      '<div><b>' + (p.rata === null ? '–' : angka(Math.round(p.rata))) + '</b><small>rata-rata nilai latihan</small></div>' +
      '<div><b>' + p.baru + '</b><small>latihan baru dibuka</small></div>' +
      '<div><b>' + p.misi + '/' + targetMisi() + '</b><small>Misi Kelas ' + (p.misi >= targetMisi() ? 'tercapai 🎉' : 'pekan itu') + '</small></div></div>';
    if (premium) {
      isi += '<div class="sn-premium">' +
        (L.rk.lemahInd.length ? '<p><b>📉 Indikator terlemah</b></p><ol>' + L.rk.lemahInd.slice(0, 3).map(o => '<li>' + esc(o.judul) + ' <small>(' + esc(mp(o.m)) + ' · rata-rata ' + angka(Math.round(o.r)) + (o.lemah.length ? ' · ' + o.lemah.length + ' siswa di bawah ' + ambangTKA() : '') + ')</small></li>').join('') + '</ol>' : '<p><b>📉 Indikator terlemah:</b> belum ada nilai latihan.</p>') +
        '<p><b>🧡 Perlu dibantu</b> (rata-rata di bawah ' + bawahTKA() + '): ' + (L.rk.perlu.length ? L.rk.perlu.map(x => esc(x.s) + ' (' + angka(Math.round(x.r)) + ')').join(', ') : 'tidak ada 👍') + '</p>' +
        (L.belum.length ? '<p><b>💤 Belum berlatih pekan lalu:</b> ' + L.belum.map(esc).join(', ') + '</p>' : '') +
        (L.saran.length ? '<p><b>💡 Saran pekan ini</b></p><ul>' + L.saran.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') + '</div>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:13.5px;margin:4px 0 10px"><input type="checkbox" id="sn-nama"> Sertakan nama siswa di pesan WA <span style="color:var(--muted)">(hanya untuk Anda/kepala sekolah, bukan grup siswa)</span></label>';
    } else {
      const kal = kalimatPratinjau(L.rk);
      isi += '<div class="kunci-pratinjau"><b>🔒 Laporan lengkap di Kelas Premium</b>' +
        '<p>' + (kal ? kal + '. ' : L.rk.perlu.length ? L.rk.perlu.length + ' siswa perlu dibantu. ' : '') +
        'Kelas Premium menambahkan nama siswa yang perlu dibantu, 3 indikator terlemah, dan saran tindak lanjut setiap Senin.</p>' +
        '<button type="button" class="btn emas kecil" id="sn-premium">' + (pr.cobaDipakai ? '⭐ Lihat Kelas Premium' : '🎁 Coba gratis ' + (pr.hariCoba || 14) + ' hari') + '</button></div>';
    }
    isi += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn wa" type="button" id="sn-wa">💬 Bagikan laporan ke WA</button></div>';
    el.innerHTML = isi; el.hidden = false;
    $('sn-wa').onclick = () => { const c = $('sn-nama'); window.open('https://wa.me/?text=' + encodeURIComponent(teksSenin(L, premium, !!(c && c.checked))), '_blank', 'noopener'); };
    const bp = $('sn-premium'); if (bp) bp.onclick = () => pr.cobaDipakai ? lihatPremium() : (typeof cobaPremiumKelas === 'function' && cobaPremiumKelas(bp));
  }
  function lihatPremium() { bukaTab('ringkas', false); setTimeout(() => $('k-premium').scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); }

  /* ---------- tawaran coba gratis: sekali, saat guru pertama kali membuka Analisis yang sudah berisi nilai ---------- */
  function tawarCoba() {
    if (!DATA || premiumAktif() || (DATA.premium || {}).cobaDipakai) return;
    const kunci = 'tka-guru-tawar-' + KELAS.kode;
    const kb = $('dlg-kabar'), pbr = kb && kb.open ? kb : $('dlg-pbr'); if (pbr && pbr.open) { pbr.addEventListener('close', () => setTimeout(tawarCoba, 400), { once: true }); return; }   // jangan bertumpuk dengan jendela pembaruan
    if (TAB !== 'analisis') return;
    if (TKA.simpan.get(kunci)) return;
    const rk = ringkasKelas(); if (!rk.ind.length) return;
    TKA.simpan.set(kunci, Date.now());
    const kal = kalimatPratinjau(rk), hari = (DATA.premium || {}).hariCoba || 14;
    dialogInfo('📊 Analisis pertama kelas Anda sudah siap',
      (kal ? kal + '.<br><br>' : '') +
      'Dengan <b>Kelas Premium</b>, setiap Senin Anda mendapat laporan lengkap: <b>siapa yang perlu dibantu</b>, <b>indikator terlemah</b>, dan <b>saran tindak lanjut</b>, ditambah kunci &amp; pembahasan, rapor orang tua, dan laporan kepala sekolah.<br><br>' +
      '🎁 Silakan <b>coba gratis ' + hari + ' hari</b> dengan sekali klik. Bila tidak dilanjutkan, kelas kembali ke Gratis dan semua data tetap aman. Bila ingin melanjutkan, dukungannya Rp50.000 per kelas per tahun ajaran.', []);
    const d = $('dlg-jg'), b = document.createElement('button');
    b.className = 'btn hijau'; b.type = 'button'; b.textContent = '🎁 Coba gratis ' + hari + ' hari';
    b.onclick = async () => { if (typeof cobaPremiumKelas === 'function' && await cobaPremiumKelas(b)) d.close(); };
    d.querySelector('div').prepend(b);
    const t = d.querySelector('.btn.ghost'); if (t) t.textContent = 'Nanti saja';
  }

  /* ---------- analisis ---------- */
  function gambarAnalisis() {
    const el = $('k-analisis'); if (!el) return;
    const km = petaKemajuan(), siswa = namaSiswa(), rilis = new Set(DATA.rilis || []);
    const m = MANALISIS;
    // kolom: item jb mapel ini yang dibuka atau sudah pernah dikerjakan
    const kol = new Set();
    rilis.forEach(id => { const it = J.info(id); if (it && it.jenis === 'jb' && it.m === m) kol.add(id); });
    (DATA.kemajuan || []).forEach(x => Object.keys(x.data).forEach(id => { const it = J.info(id); if (it && it.jenis === 'jb' && it.m === m) kol.add(id); }));
    const kolom = [...kol].sort((a, b) => { const x = J.info(a), y = J.info(b); return x.no - y.no || x.versi - y.versi; });
    const ind = []; kolom.forEach(id => { const it = J.info(id); let g = ind.find(g => g.no === it.no); if (!g) ind.push(g = { no: it.no, ids: [] }); g.ids.push(id); });
    const kepala = '<div class="kepala-kelas"><div><h2 style="margin:0">📊 Analisis Jalur Belajar</h2><p class="sub" style="margin:2px 0 0">Nilai setiap siswa per indikator dan versi. Semua angka, rata-rata, status indikator, rapor, dan laporan memakai <b>nilai asli</b> = pengerjaan pertama, sebelum siswa membaca pembahasan atau mengulang.</p><p class="catatan cetak-sembunyi" style="margin:4px 0 0">🎯 Ambang tuntas kelas: <b>' + ambangTKA() + '</b> · <a href="#" id="an-ubah-ambang">ubah di 📋 Rekap Kelas</a></p></div></div>' +
      '<div class="tab-mini">' + Object.keys(JALUR_TKA.mapel).map(x => '<button type="button" data-m="' + x + '" class="' + (x === m ? 'aktif' : '') + '">' + esc(JALUR_TKA.mapel[x].nama) + '</button>').join('') + '</div>';
    let isi = ''; const kelasInd = {};
    if (!kolom.length) {
      isi = '<div class="kosong"><b>Belum ada latihan ' + esc(JALUR_TKA.mapel[m].nama) + ' yang dibuka</b>Rilis latihan di tab 📋 Atur Rilis. Setelah siswa mengerjakan, analisisnya muncul di sini.<br><br><button class="btn" type="button" data-ke="rilis">📋 Buka Atur Rilis</button></div>';
    } else {
      // rata-rata per kolom & status indikator
      const rata = {}, jumlah = {};
      kolom.forEach(id => {
        const n = siswa.map(s => keadaan(id, (km.get(kn(s)) || { data: {} }).data[id])).filter(x => x.k === 'nilai').map(x => x.n);
        jumlah[id] = n.length; rata[id] = n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
      });
      const statusInd = ind.map(g => { const ada = g.ids.filter(id => rata[id] !== null); if (!ada.length) return { g, r: null }; const id = ada[ada.length - 1]; return { g, r: rata[id], id }; });
      statusInd.forEach(x => { if (x.r !== null) kelasInd[x.g.no] = x.r; });
      const A = ambangTKA(), B = bawahTKA(), merah = statusInd.filter(x => x.r !== null && x.r < B), kuning = statusInd.filter(x => x.r !== null && x.r >= B && x.r < A), hijau = statusInd.filter(x => x.r !== null && x.r >= A);
      const belumSama = siswa.filter(s => { const x = km.get(kn(s)); return !x || !kolom.some(id => x.data[id] && x.data[id].j); });
      const perhatian = siswa.map(s => { const x = km.get(kn(s)); if (!x) return null; const n = kolom.map(id => keadaan(id, x.data[id])).filter(k => k.k === 'nilai').map(k => k.n); return n.length ? { s, r: n.reduce((a, b) => a + b, 0) / n.length } : null; }).filter(x => x && x.r < bawahTKA());
      const habis = []; siswa.forEach(s => { const x = km.get(kn(s)); if (x) kolom.forEach(id => { if (keadaan(id, x.data[id]).k === 'habis') habis.push([s, id]); }); });
      isi += '<div class="ringkas-an">' +
        '<div class="ra merah"><b>🔴 ' + merah.length + ' indikator perlu pendalaman</b>' + (merah.length ? '<ul>' + merah.map(x => '<li><a href="#" role="button" class="ind-klik" data-ind="' + x.g.no + '">' + x.g.no + '. ' + esc(judulInd(m, x.g.no)) + '</a> <small>(rata-rata ' + angka(Math.round(x.r)) + (nas(m, x.g.no) !== undefined ? ' · nasional ' + pctNas(nas(m, x.g.no)) : '') + ')</small>' + (sulit(m, x.g.no) ? ' 🔥' : '') + '</li>').join('') + '</ul><small>Ajarkan ulang dan minta siswa mengulang V1, lalu ukur lagi dengan V2 (nilai asli baru).</small>' : '<small>Tidak ada. 👍</small>') + '</div>' +
        '<div class="ra kuning"><b>⚠️ ' + kuning.length + ' indikator hampir dikuasai</b>' + (kuning.length ? '<ul>' + kuning.map(x => '<li><a href="#" role="button" class="ind-klik" data-ind="' + x.g.no + '">' + x.g.no + '. ' + esc(judulInd(m, x.g.no)) + '</a> <small>(' + angka(Math.round(x.r)) + ')</small></li>').join('') + '</ul>' : '<small>–</small>') + '</div>' +
        '<div class="ra hijau"><b>✅ ' + hijau.length + ' indikator sudah dikuasai</b>' + (hijau.length ? '<ul>' + hijau.map(x => '<li><a href="#" role="button" class="ind-klik" data-ind="' + x.g.no + '">' + x.g.no + '. ' + esc(judulInd(m, x.g.no)) + '</a> <small>(' + angka(Math.round(x.r)) + ')</small></li>').join('') + '</ul><small>Siap lanjut ke versi berikutnya.</small>' : '<small>Belum ada.</small>') + '</div></div>' +
        '<p class="catatan cetak-sembunyi" style="margin:2px 0 0">👆 Ketuk <b>judul indikator</b> untuk melihat nilai setiap siswa. Ketuk lagi untuk menyembunyikan.</p><div class="hm-detail ind-rinci" id="an-ind" hidden></div>' +
        (belumSama.length ? '<p class="catatan" style="margin:8px 0 0">⏳ <b>Belum mengerjakan sama sekali:</b> ' + belumSama.map(esc).join(', ') + '</p>' : '') +
        (perhatian.length ? '<p class="catatan" style="margin:4px 0 0">🧡 <b>Perlu perhatian khusus (rata-rata &lt; ' + bawahTKA() + '):</b> ' + perhatian.map(x => esc(x.s) + ' (' + angka(Math.round(x.r)) + ')').join(', ') + '</p>' : '') +
        (habis.length ? '<p class="catatan" style="margin:4px 0 0">⚠️ <b>Jawaban tidak terkumpul</b> (waktu habis, mungkin internet putus): ' + habis.map(([s, id]) => esc(s) + ' – ' + J.info(id).no + '·' + V[J.info(id).versi].kode).join(', ') + '. Ketuk selnya untuk <b>Izinkan ulang</b>.</p>' : '');
      isi += capaianAsli(m, siswa, km, ind, kolom);
      const nilaiSemua = siswa.filter(s => { const x = km.get(kn(s)); return x && kolom.some(id => keadaan(id, x.data[id]).k === 'nilai'); }).length;
      isi += Lipat.html('an-peta', '🗺️ Peta nilai seluruh siswa', nilaiSemua + ' dari ' + siswa.length + ' siswa bernilai · ' + kolom.length + ' latihan · ketuk sel untuk rinciannya', '<div class="hm-legenda"><span><i class="hm-b"></i>≥ ' + ambangTKA() + ' dikuasai</span><span><i class="hm-c"></i>' + bawahTKA() + '–' + (ambangTKA() - 1) + ' hampir</span><span><i class="hm-k"></i>&lt; ' + bawahTKA() + ' perlu bimbingan</span><span><i class="hm-0"></i>belum</span><span>⏳ sedang · ⚠️ tidak terkumpul · 🔁 diizinkan ulang · <sup>3×</sup> jumlah percobaan V1</span></div><p class="catatan" style="margin:0 0 6px">Angka di setiap kotak = <b>nilai asli</b> (pengerjaan pertama). Ketuk kotak untuk melihat nilai setelah belajar.</p>' +
        '<div class="hm-wadah"><table class="hm"><thead><tr><th class="hm-nama" rowspan="2">Siswa</th>' + ind.map(g => '<th colspan="' + g.ids.length + '" class="hm-ind" title="' + esc(judulInd(m, g.no)) + '">' + g.no + '<small>' + esc(judulInd(m, g.no).slice(0, 14)) + (judulInd(m, g.no).length > 14 ? '…' : '') + '</small></th>').join('') + '<th rowspan="2">Rata-<br>rata</th></tr>' +
        '<tr>' + kolom.map(id => '<th class="hm-v v' + J.info(id).versi + '">' + V[J.info(id).versi].kode + (rilis.has(id) ? '' : '<small title="Sudah ditutup">🔒</small>') + '</th>').join('') + '</tr></thead><tbody>' +
        siswa.map(s => {
          const x = km.get(kn(s)) || { data: {} }, nilai = [];
          const sel = kolom.map(id => {
            const k = keadaan(id, x.data[id]), it = J.info(id);
            if (k.k === 'nilai') { nilai.push(k.n); return '<td class="' + warna(k.n) + '" data-s="' + esc(s) + '" data-id="' + id + '" title="' + esc(s + ' · ' + namaItem(id) + ' · nilai asli ' + angka(k.n) + (k.sb !== k.n ? ' → ' + (it.sekali ? 'nilai ulang ' : 'terbaik setelah belajar ') + angka(k.sb) : '') + (!it.sekali && k.d.j > 1 ? ' (' + k.d.j + '× mencoba)' : '')) + '">' + angka(Math.round(k.n)) + (!it.sekali && k.d.j > 1 ? '<sup>' + k.d.j + '×</sup>' : '') + (k.d.iz ? '<sup>🔁</sup>' : '') + '</td>'; }
            if (k.k === 'habis') return '<td class="hm-x" data-s="' + esc(s) + '" data-id="' + id + '" title="Waktu habis, jawaban tidak terkumpul">⚠️</td>';
            if (k.k === 'izin') return '<td class="hm-0" data-s="' + esc(s) + '" data-id="' + id + '" title="Sudah diizinkan ulang">🔁</td>';
            if (k.k === 'jalan') return '<td class="hm-0" data-s="' + esc(s) + '" data-id="' + id + '" title="Sedang mengerjakan">⏳</td>';
            return '<td class="hm-0"' + (rilis.has(id) ? ' title="Belum mengerjakan"' : '') + '></td>';
          }).join('');
          const r = nilai.length ? nilai.reduce((a, b) => a + b, 0) / nilai.length : null;
          return '<tr><td class="hm-nama" title="' + esc(s) + '"><button type="button" class="btn-mini hm-rapor cetak-sembunyi" data-rapor-jg="' + esc(s) + '" title="Rapor untuk orang tua">📄</button> ' + esc(s) + '</td>' + sel + '<td class="hm-rata">' + (r === null ? '–' : '<b class="' + warna(r) + '">' + angka(Math.round(r)) + '</b>') + '</td></tr>';
        }).join('') +
        '</tbody><tfoot><tr><td class="hm-nama">Rata-rata kelas</td>' + kolom.map(id => '<td>' + (rata[id] === null ? '–' : '<b class="' + warna(rata[id]) + '">' + angka(Math.round(rata[id])) + '</b>') + '<small>' + jumlah[id] + ' siswa</small></td>').join('') + '<td></td></tr>' +
        '<tr><td class="hm-nama">Status</td>' + ind.map(g => { const st = statusInd.find(x => x.g === g); return '<td colspan="' + g.ids.length + '" class="hm-st">' + (st.r === null ? '–' : st.r >= ambangTKA() ? '✅' : st.r >= bawahTKA() ? '⚠️' : '🔴') + '</td>'; }).join('') + '<td></td></tr>' +
        (NAS ? '<tr><td class="hm-nama" title="Persentase benar rata-rata nasional pada TKA, sebagai acuan tingkat kesulitan">Nasional TKA</td>' + ind.map(g => '<td colspan="' + g.ids.length + '" class="hm-nas">' + (nas(m, g.no) === undefined ? '–' : pctNas(nas(m, g.no)) + (sulit(m, g.no) ? '<small>🔥 sulit</small>' : '')) + '</td>').join('') + '<td></td></tr>' : '') + '</tfoot></table></div>' +
        (NAS ? '<p class="catatan" style="margin:6px 0 0"><b>Nasional TKA</b> = persentase jawaban benar rata-rata nasional pada TKA SD, sebagai acuan tingkat kesulitan indikator. Nilai latihan kelas dan angka nasional berasal dari soal yang berbeda, jadi bandingkan polanya, bukan angkanya persis. 🔥 = 6 indikator tersulit secara nasional.</p>' : '') +
        '<div class="hm-detail" id="hm-detail" hidden></div>');
    }
    let ajak = '';
    if (kolom.length && !premiumAktif()) {
      const kal = kalimatPratinjau(ringkasKelas()), pr = DATA.premium || {};
      if (kal) ajak = '<div class="ajak-premium cetak-sembunyi"><span>💡 ' + kal + '. <b>Saran tindak lanjut</b> dan <b>Laporan Senin lengkap</b> tersedia di Kelas Premium.</span> <button type="button" class="btn emas kecil" id="an-premium">' + (pr.cobaDipakai ? '⭐ Lihat Kelas Premium' : '🎁 Coba gratis ' + (pr.hariCoba || 14) + ' hari') + '</button></div>';
    }
    el.innerHTML = kepala + ajak + isi + bagianJebakan(m, kelasInd) + gambarImpor() + gambarPerkembangan();
    const anp = $('an-premium'); if (anp) anp.onclick = () => (DATA.premium || {}).cobaDipakai ? lihatPremium() : (typeof cobaPremiumKelas === 'function' && cobaPremiumKelas(anp));
    pasangImpor(el);
    el.querySelector('.tab-mini').onclick = e => { const b = e.target.closest('button'); if (!b) return; MANALISIS = b.dataset.m; gambarAnalisis(); };
    const ke = el.querySelector('[data-ke]'); if (ke) ke.onclick = () => bukaTab('rilis', true);
    const ua = $('an-ubah-ambang'); if (ua) ua.onclick = e => { e.preventDefault(); bukaTab('rekap', true); setTimeout(() => { const n = $('rk-ambang-n'); if (n) { n.focus(); n.select(); } }, 400); };
    el.querySelectorAll('td[data-id]').forEach(td => td.onclick = () => detail(td.dataset.s, td.dataset.id));
    el.querySelectorAll('[data-rapor-jg]').forEach(b => b.onclick = e => { e.stopPropagation(); if (typeof raporSiswa === 'function') raporSiswa(b.dataset.raporJg); });
    el.querySelectorAll('td[data-kls]').forEach(td => td.onclick = () => detail(td.dataset.s, td.dataset.kls));
    el.querySelectorAll('.ind-klik').forEach(b => b.onclick = e => { e.preventDefault(); rinciIndikator(m, +b.dataset.ind, b); });
  }

  /* ---------- CAPAIAN ASLI KELAS: rata-rata nilai pertama (sebelum pembahasan/mengulang) ---------- */
  function capaianAsli(m, siswa, km, ind, kolom) {
    const rataDari = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
    const sel = r => r === null ? '<td class="hm-0">–</td>' : '<td><b class="' + warna(r) + '">' + angka(Math.round(r)) + '</b></td>';
    const semuaAsli = [], semuaSb = [];
    const baris = ind.map(g => {
      const per = {};
      g.ids.forEach(id => {
        const k = siswa.map(s => keadaan(id, (km.get(kn(s)) || { data: {} }).data[id])).filter(x => x.k === 'nilai');
        if (!k.length) return;
        const v = J.info(id).versi;
        per[v] = { a: rataDari(k.map(x => x.n)), b: rataDari(k.map(x => x.sb)), j: k.length };
        const ulangBoleh = !J.info(id).sekali; k.forEach(x => { semuaAsli.push(x.n); if (ulangBoleh) semuaSb.push(x.sb); });
      });
      return { no: g.no, per };
    }).filter(b => Object.keys(b.per).length);
    // tes akhir (edisi kelas) dan Paket 3 ujian serentak: nilai pengerjaan pertama
    const tes = [];
    JALUR_TKA.paket.filter(p => p.ada && p.m === m).forEach(p => {
      const n = siswa.map(s => keadaan(p.id, (km.get(kn(s)) || { data: {} }).data[p.id])).filter(x => x.k === 'nilai').map(x => x.n);
      if (n.length) tes.push({ nama: 'Tes akhir ' + p.paket + ' (edisi kelas)', r: rataDari(n), j: n.length });
    });
    const eks = (typeof PAKET_EKSKLUSIF === 'undefined' ? [] : PAKET_EKSKLUSIF).filter(p => p.id.indexOf('-' + m + '-') > 0);   // asesmen awal ikut tampil
    eks.forEach(p => {
      const pertama = new Map();
      ((DATA && DATA.baris) || []).filter(b => b.paket === p.id).sort((a, b) => (Number(a.waktu) || Date.parse(a.waktu) || 0) - (Number(b.waktu) || Date.parse(b.waktu) || 0))
        .forEach(b => { const kk = kn(b.nama); if (!pertama.has(kk)) pertama.set(kk, b.nilai); });
      const n = [...pertama.values()].filter(v => typeof v === 'number');
      if (n.length) tes.push({ nama: p.awal ? '🧭 Asesmen awal' : '⭐ ' + p.paket + ' ujian serentak', r: rataDari(n), j: n.length });
    });
    const ra = rataDari(semuaAsli), rb = rataDari(semuaSb);
    const versiAda = [1, 2, 3, 4].filter(v => baris.some(b => b.per[v]));
    const status = baris.map(b => { const vs = Object.keys(b.per).map(Number); return b.per[Math.max(...vs)].a; });
    const A = ambangTKA(), B = bawahTKA(), jm = status.filter(r => r < B).length, jk = status.filter(r => r >= B && r < A).length, jh = status.filter(r => r >= A).length;
    const ringkas = (ra === null ? 'Belum ada nilai' : 'Rata-rata asli ' + angka(Math.round(ra)) + ' · ✅ ' + jh + ' · ⚠️ ' + jk + ' · 🔴 ' + jm + ' indikator');
    const isi = '<p class="sub" style="margin:0 0 8px"><b>Nilai asli</b> = nilai <b>pengerjaan pertama</b> setiap siswa, sebelum membaca pembahasan atau mengulang. Inilah capaian siswa yang sebenarnya. Angka <b>Setelah belajar</b> memakai nilai terbaik setelah siswa membaca pembahasan dan mengulang.</p>' +
      (ra === null ? '<div class="kosong" style="padding:14px"><b>Belum ada nilai</b>Capaian asli muncul setelah siswa mengerjakan latihan.</div>' :
      '<div class="angka" style="margin:0 0 10px"><div><small>Rata-rata nilai asli kelas</small><b class="' + warna(ra) + '">' + angka(Math.round(ra)) + '</b></div>' +
        (rb !== null && Math.round(rb) !== Math.round(ra) ? '<div><small>Setelah belajar (nilai terbaik)</small><b>' + angka(Math.round(rb)) + '</b></div>' : '') +
        '<div><small>Indikator dikuasai (≥ ' + A + ')</small><b>' + jh + '</b></div><div><small>Hampir (' + B + '–' + (A - 1) + ')</small><b>' + jk + '</b></div><div><small>Perlu bimbingan (&lt; ' + B + ')</small><b>' + jm + '</b></div></div>' +
      '<div class="hm-wadah"><table class="hm"><thead><tr><th class="hm-nama">Indikator</th>' + versiAda.map(v => '<th class="hm-v v' + v + '">' + V[v].kode + '<small>asli</small></th>').join('') + (versiAda.includes(1) ? '<th>V1 setelah<br>belajar</th>' : '') + '<th>Siswa</th></tr></thead><tbody>' +
        baris.map(b => '<tr><td class="hm-nama" title="' + esc(judulInd(m, b.no)) + '">' + b.no + '. ' + esc(judulInd(m, b.no)) + '</td>' + versiAda.map(v => sel(b.per[v] ? b.per[v].a : null)).join('') +
          (versiAda.includes(1) ? (b.per[1] ? '<td>' + angka(Math.round(b.per[1].b)) + (Math.round(b.per[1].b) > Math.round(b.per[1].a) ? ' <small style="color:#175a43">▲' + angka(Math.round(b.per[1].b - b.per[1].a)) + '</small>' : '') + '</td>' : '<td class="hm-0">–</td>') : '') +
          '<td><small>' + Math.max(...Object.values(b.per).map(x => x.j)) + '</small></td></tr>').join('') +
        '</tbody></table></div>' +
      (tes.length ? '<p style="margin:10px 0 4px"><b>🏁 Tes akhir dan ujian serentak (nilai asli)</b></p><ul style="margin:0;padding-left:18px">' + tes.map(t => '<li>' + esc(t.nama) + ': rata-rata <b class="' + warna(t.r) + '">' + angka(Math.round(t.r)) + '</b> <small>(' + t.j + ' siswa)</small></li>').join('') + '</ul>' : ''));
    return Lipat.html('an-asli', '🌱 Capaian asli kelas', ringkas, isi, { buka: true });
  }

  /** Umum → khusus: nilai setiap siswa pada satu indikator (versi tertinggi yang sudah bernilai). Ketuk lagi = sembunyikan. */
  function rinciIndikator(m, no, tombol) {
    const box = $('an-ind'); if (!box) return;
    const aktif = tombol.classList.contains('dipilih');
    document.querySelectorAll('.ind-klik.dipilih').forEach(b => b.classList.remove('dipilih'));
    if (aktif) { box.hidden = true; box.innerHTML = ''; return; }
    tombol.classList.add('dipilih');
    const km = petaKemajuan();
    const daftar = namaSiswa().map(s => {
      const x = km.get(kn(s));
      for (let v = 4; v >= 1; v--) { const id = J.id(m, no, v), k = keadaan(id, x && x.data[id]); if (k.k === 'nilai') return { s, n: k.n, v }; }
      return { s, n: null };
    });
    const ada = daftar.filter(o => o.n !== null).sort((a, b) => a.n - b.n), belum = daftar.filter(o => o.n === null);
    const A = ambangTKA(), B = bawahTKA(), kel = [['🔴 Perlu bimbingan (&lt; ' + B + ')', ada.filter(o => o.n < B)], ['⚠️ Hampir (' + B + '–' + (A - 1) + ')', ada.filter(o => o.n >= B && o.n < A)], ['✅ Dikuasai (≥ ' + A + ')', ada.filter(o => o.n >= A)]];
    box.innerHTML = '<div class="ir-kepala"><b>' + no + '. ' + esc(judulInd(m, no)) + '</b><button type="button" class="btn ghost kecil cetak-sembunyi" id="an-ind-tutup">✖ Sembunyikan</button></div>' +
      kel.map(([j, a]) => '<div class="ir-baris"><b>' + j + ' · ' + a.length + ' siswa</b>' + (a.length ? '<div class="ir-nama">' + a.map(o => '<span class="' + warna(o.n) + '">' + esc(o.s) + ' <b>' + angka(Math.round(o.n)) + '</b> <small>' + V[o.v].kode + '</small></span>').join('') + '</div>' : ' <small>–</small>') + '</div>').join('') +
      (belum.length ? '<div class="ir-baris"><b>⏳ Belum mengerjakan · ' + belum.length + ' siswa</b><div class="ir-nama">' + belum.map(o => '<span class="hm-0">' + esc(o.s) + '</span>').join('') + '</div></div>' : '') +
      '<p class="catatan" style="margin:6px 0 0">Nilai asli (pengerjaan pertama) dari versi tertinggi yang sudah dikerjakan siswa.</p>';
    box.hidden = false;
    $('an-ind-tutup').onclick = () => { tombol.classList.remove('dipilih'); box.hidden = true; box.innerHTML = ''; };
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function detail(nama, id) {
    const box = $('hm-detail') || $('pk-detail-kls'); if (!box) return;
    const x = petaKemajuan().get(kn(nama)), d = x && x.data[id], k = keadaan(id, d), it = J.info(id);
    let isi = '<b>' + esc(nama) + '</b> · ' + esc(namaItem(id)) + '<br>';
    if (k.k === 'nilai') isi += it.sekali ? 'Nilai asli: <b>' + angka(k.n) + '</b>' + (d.iz ? ' · sudah diizinkan ulang ' + d.iz + '×' + (k.sb !== k.n ? ', nilai ulang ' + angka(k.sb) + ' (laporan tetap memakai nilai asli)' : '') : '') : 'Nilai asli (pertama) <b>' + angka(k.n) + '</b> → terbaik setelah belajar <b>' + angka(d.b) + '</b>, terakhir ' + angka(d.t) + ' · ' + d.j + '× mencoba';
    else if (k.k === 'habis') isi += '⚠️ Waktu mengerjakan habis dan jawaban tidak terkumpul (mungkin internet putus atau halaman ditutup).';
    else if (k.k === 'izin') isi += '🔁 Sudah diizinkan ulang. Menunggu siswa mengerjakan.';
    else if (k.k === 'jalan') isi += '⏳ Sedang mengerjakan.';
    const bisaIzin = it.sekali && d && (k.k === 'nilai' || k.k === 'habis');
    box.innerHTML = isi + (bisaIzin ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn kecil" type="button" id="hm-izin">🔁 Izinkan ulang</button><span class="catatan">Beri satu kesempatan lagi (mis. HP mati atau internet putus). Bila nilai asli sudah tercatat, nilai ulang dicatat terpisah dan laporan tetap memakai nilai asli.</span></div>' : '');
    box.hidden = false;
    const b = $('hm-izin');
    if (b) b.onclick = async () => {
      if (!confirm('Izinkan ' + nama + ' mengerjakan ' + namaItem(id) + ' sekali lagi?')) return;
      b.disabled = true;
      const r = await TKA.api({ aksi: 'izinUlang', kode: KELAS.kode, pin: KELAS.pin, item: id, nama });
      if (!r.ok) { b.disabled = false; alert(r.pesan || 'Gagal.'); return; }
      DATA.kemajuan = r.kemajuan; gambarAnalisis();
      const bx = $('hm-detail'); if (bx) { bx.hidden = false; bx.innerHTML = '✅ <b>' + esc(nama) + '</b> sekarang bisa mengerjakan <b>' + esc(namaItem(id)) + '</b> lagi dari Peta Belajarnya.'; }
    };
  }

  /* ---------- 🔁 izinkan ulang tes akhir (tab Hasil Tes) ----------
     Tabel Analisis hanya memuat latihan V1–V4, sehingga tes akhir perlu tempat sendiri. V1–V4 boleh diulang tanpa izin. */
  function gambarIzin(kabar) {
    const el = $('k-izin'); if (!el) return;
    const km = petaKemajuan(), tes = paketKelas().map(p => p.id), jam = w => new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const semua = []; namaSiswa().forEach(s => { const x = km.get(kn(s)); if (x) tes.forEach(id => { if (x.data[id]) semua.push({ s, id, k: keadaan(id, x.data[id]) }); }); });
    el.hidden = !semua.length; if (!semua.length) return;
    const pilih = k => semua.filter(x => x.k.k === k), habis = pilih('habis'), izin = pilih('izin'), jalan = pilih('jalan'), nilai = pilih('nilai');
    const baris = (x, ket, tombol) => '<div class="iz-baris"><span><b>' + esc(x.s) + '</b><small>' + esc(namaItem(x.id)) + ' · ' + ket + '</small></span>' + (tombol ? '<button class="btn ' + (tombol === 1 ? 'hijau' : 'ghost') + ' kecil" type="button" data-iz-s="' + esc(x.s) + '" data-iz-id="' + x.id + '">🔁 Izinkan ulang</button>' : '') + '</div>';
    const buka = el.querySelector('details') && el.querySelector('details').open;
    el.innerHTML = '<h2 style="margin:0 0 4px">🔁 Siswa terkendala saat tes akhir?</h2>' +
      (habis.length ? '<p class="sub" style="margin:0 0 8px">Waktu siswa berikut sudah habis dan jawabannya <b>tidak terkumpul</b>. Ketuk <b>Izinkan ulang</b> agar ia bisa mengerjakan sekali lagi.</p>' + habis.map(x => baris(x, '⚠️ jawaban tidak terkumpul', 1)).join('')
        : '<p class="sub" style="margin:0 0 8px">Tidak ada jawaban yang gagal terkumpul. 👍</p>') +
      jalan.map(x => baris(x, '⏳ sedang mengerjakan sampai pukul ' + jam(x.k.d.m + J.info(x.id).durasi * 60000) + '. Bila keluar, buka lagi dari HP yang sama.')).join('') +
      izin.map(x => baris(x, '🔁 sudah diizinkan, menunggu siswa mengerjakan')).join('') +
      (nilai.length ? '<details' + (buka ? ' open' : '') + '><summary>Siswa yang sudah mengumpulkan (' + nilai.length + ')</summary><p class="catatan" style="margin:6px 0">Bila diizinkan ulang, nilai pertama tetap menjadi nilai asli di laporan. Nilai ulang dicatat terpisah.</p>' + nilai.map(x => baris(x, 'nilai asli ' + angka(x.k.n) + (x.k.sb !== x.k.n ? ', nilai ulang ' + angka(x.k.sb) : ''), 2)).join('') + '</details>' : '') +
      '<p class="iz-kabar" role="status">' + (kabar || '') + '</p>';
    el.querySelectorAll('[data-iz-id]').forEach(b => b.onclick = async () => {
      const nama = b.dataset.izS, id = b.dataset.izId;
      if (!confirm('Izinkan ' + nama + ' mengerjakan ' + namaItem(id) + ' sekali lagi?')) return;
      b.disabled = true; b.textContent = 'Menyimpan…';
      const r = await TKA.api({ aksi: 'izinUlang', kode: KELAS.kode, pin: KELAS.pin, item: id, nama });
      if (!r.ok) { gambarIzin('⚠️ ' + esc(r.pesan || 'Belum berhasil. Coba lagi.')); return; }
      DATA.kemajuan = r.kemajuan; gambarAnalisis(); gambarIzin('✅ <b>' + esc(nama) + '</b> sekarang bisa mengerjakan <b>' + esc(namaItem(id)) + '</b> lagi. Minta ia membuka Peta Belajar, lalu memilih tes itu.');
    });
  }

  /* ---------- impor hasil TKA sekolah (tahun lalu) ---------- */
  const TKA_WEB = 'https://tka.kemendikdasmen.go.id/hasiltka';
  /** Rata-rata kelas per indikator dari latihan tahun ini (versi tertinggi yang sudah ada nilainya). */
  function rataIndikator(m) {
    const km = petaKemajuan(), siswa = namaSiswa(), hasil = {};
    for (const { no } of JALUR_TKA.mapel[m].indikator) {
      for (let v = 4; v >= 1; v--) {
        const id = J.id(m, no, v), n = siswa.map(s => keadaan(id, (km.get(kn(s)) || { data: {} }).data[id])).filter(x => x.k === 'nilai').map(x => x.n);
        if (n.length) { hasil[no] = { r: n.reduce((a, b) => a + b, 0) / n.length, v, jml: n.length }; break; }
      }
    }
    return hasil;
  }
  /** Label tiap indikator: gabungan pola sekolah tahun lalu dan latihan kelas tahun ini. */
  function labelImpor(m) {
    const d = ImporTKA.ambil(KELAS.kode)[m]; if (!d) return null;
    const kini = rataIndikator(m);
    return JALUR_TKA.mapel[m].indikator.map(x => {
      const t = d.ind[x.no] || {}, k = kini[x.no], lemahLalu = t.s !== null && t.n !== null && t.s !== undefined && t.s < t.n;
      let lb;
      if (k) lb = k.r < bawahTKA() ? (lemahLalu ? 'prioritas' : 'pantau') : k.r < ambangTKA() ? (lemahLalu ? 'pantau' : 'aman') : 'aman';
      else lb = lemahLalu ? 'waspada' : 'aman';
      return { no: x.no, judul: x.judul, t, k, lemahLalu, lb };
    });
  }
  const LB = { prioritas: ['🔴', 'Prioritas', 'Lemah tahun lalu dan lemah juga di latihan tahun ini'], waspada: ['🟠', 'Waspada', 'Lemah tahun lalu, latihan tahun ini belum ada'], pantau: ['🟡', 'Pantau', 'Salah satu sumber menunjukkan kelemahan'], aman: ['🟢', 'Aman', 'Baik tahun lalu atau sudah dikuasai tahun ini'] };
  const persen = v => v === null || v === undefined ? '–' : angka(Math.round(v * 10) / 10) + '%';
  function panduanUnduh() {
    return '<details class="strategi"' + (Object.keys(ImporTKA.ambil(KELAS.kode)).length ? '' : ' open') + '><summary>📥 Cara mengunduh berkas hasil TKA sekolah</summary><div class="panduan-kecil" style="margin:8px 0 0"><ol>' +
      '<li>Buka <a href="' + TKA_WEB + '" target="_blank" rel="noopener"><b>tka.kemendikdasmen.go.id/hasiltka</b></a>.</li>' +
      '<li>Masuk dengan <b>akun proktor TKA</b> sekolah Anda. Akun ini biasanya dipegang proktor atau operator sekolah; mintalah bantuan bila bukan Anda yang memegangnya. Jangan bagikan kata sandi proktor kepada siapa pun.</li>' +
      '<li>Pilih jenjang <b>SD</b>, tingkat wilayah <b>Sekolah</b>, dan mata pelajaran <b>Matematika</b>.</li>' +
      '<li>Buka tampilan <b>Hierarki</b> (Elemen → Indikator), lalu unduh sebagai <b>Excel</b>. Nama berkasnya berawalan <code>Hierarki_Matematika_Sekolah_…</code>.</li>' +
      '<li>Ulangi untuk <b>Bahasa Indonesia</b>.</li>' +
      '<li>Kembali ke halaman ini, ketuk <b>📂 Pilih berkas</b>, lalu pilih kedua berkas sekaligus.</li></ol>' +
      '<p style="margin:6px 0 0">🔒 Berkas dibaca langsung di perangkat ini dan <b>tidak dikirim</b> ke server Kelas Intensif. Datanya tersimpan di perangkat ini saja, jadi ulangi impor bila Anda membuka dasbor dari HP/laptop lain.</p></div></details>';
  }
  function gambarImpor() {
    const premium = premiumAktif(), m = MANALISIS, nama = JALUR_TKA.mapel[m].nama;
    const bungkus = (isi, ringkas) => Lipat.html('an-impor', '🏫 Hasil TKA sekolah tahun lalu', ringkas, isi);
    let h = '<p class="sub" style="margin:0 0 8px">Pola sekolah dari angkatan sebelumnya, dibandingkan dengan rata-rata nasional dan latihan kelas tahun ini. <b>Bukan penilaian siswa tahun ini</b>, melainkan petunjuk materi yang perlu mendapat porsi lebih.</p>';
    if (!premium) return bungkus(h + '<div class="ajak-premium"><b>⭐ Fitur Kelas Premium.</b> Impor berkas hasil TKA sekolah dari web TKA, lalu dapatkan saran indikator yang perlu dirilis lebih dulu. <button type="button" class="btn emas kecil" id="im-premium">🎁 Coba gratis 14 hari / ⭐ Aktifkan Premium</button></div>', '⭐ Kelas Premium · bandingkan dengan nasional');
    const data = ImporTKA.ambil(KELAS.kode), d = data[m];
    h += panduanUnduh() + '<div class="rl-alat" style="margin-top:8px"><label class="btn kecil" style="cursor:pointer">📂 Pilih berkas<input type="file" id="im-berkas" accept=".xlsx,.xls" multiple hidden></label>' +
      (d ? '<button type="button" class="btn ghost kecil" id="im-hapus">🗑️ Hapus data ' + esc(nama) + '</button>' : '') + '<span id="im-pesan" class="catatan"></span></div>';
    if (!d) return bungkus(h + '<div class="kosong" style="padding:14px"><b>Belum ada data hasil TKA ' + esc(nama) + '</b>Ikuti langkah di atas untuk mengunduh berkas Hierarki dari web TKA, lalu impor di sini.' + (Object.keys(data).length ? '<br>Data mapel lain sudah ada; pilih tab mapelnya di atas.' : '') + '</div>', 'Belum ada data ' + esc(nama) + ' · impor dari web TKA');
    const L = labelImpor(m), hit = k => L.filter(x => x.lb === k).length;
    const rataS = L.filter(x => x.t.s !== null && x.t.s !== undefined), rs = rataS.reduce((a, x) => a + x.t.s, 0) / (rataS.length || 1), rn = rataS.reduce((a, x) => a + (x.t.n || 0), 0) / (rataS.length || 1);
    const urut = L.filter(x => x.lb === 'prioritas' || x.lb === 'waspada').sort((a, b) => (a.lb === 'prioritas' ? 0 : 1) - (b.lb === 'prioritas' ? 0 : 1) || (a.t.s - a.t.n) - (b.t.s - b.t.n));
    h += '<p class="catatan" style="margin:8px 0">Sumber: <b>' + esc(d.berkas) + '</b>' + (d.diunduh ? ' · diunduh ' + esc(d.diunduh) : '') + (d.peserta ? ' · ' + d.peserta + ' peserta' : '') + (d.kabupaten ? ' · ' + esc(d.kabupaten) : '') + '. Rata-rata sekolah <b>' + persen(rs) + '</b>, nasional <b>' + persen(rn) + '</b>.' + (d.peserta && d.peserta < 15 ? ' Jumlah peserta kecil, jadi angkanya cukup dijadikan petunjuk.' : '') + '</p>' +
      '<div class="ringkas-an">' + ['prioritas', 'waspada', 'pantau', 'aman'].map(k => '<div class="ra ' + (k === 'prioritas' ? 'merah' : k === 'aman' ? 'hijau' : 'kuning') + '"><b>' + LB[k][0] + ' ' + hit(k) + ' ' + LB[k][1] + '</b><small>' + LB[k][2] + '.</small></div>').join('') + '</div>' +
      (urut.length ? '<div class="rl-alat" style="margin-top:8px"><button type="button" class="btn hijau kecil" id="im-saran">📋 Centang V1 untuk ' + Math.min(4, urut.length) + ' indikator prioritas</button><span class="catatan">Indikator: ' + urut.slice(0, 4).map(x => x.no).join(', ') + '. Anda tetap bisa mengubah centangnya sebelum menyimpan.</span></div>' : '') +
      '<div style="overflow-x:auto;margin-top:8px"><table class="pk-tabel"><thead><tr><th>Indikator</th><th>TKA sekolah<br><small>tahun lalu</small></th><th>Nasional</th><th>Latihan kelas<br><small>tahun ini</small></th><th>Status</th></tr></thead><tbody>' +
      L.map(x => '<tr><td><b>' + x.no + '.</b> ' + esc(x.judul) + '</td><td' + (x.lemahLalu ? ' style="color:#b91c1c;font-weight:700"' : '') + '>' + persen(x.t.s) + '</td><td>' + persen(x.t.n) + '</td><td>' + (x.k ? '<b class="' + warna(x.k.r) + '">' + angka(Math.round(x.k.r)) + '</b> <small>' + V[x.k.v].kode + ', ' + x.k.jml + ' siswa</small>' : '<span class="catatan">belum</span>') + '</td><td title="' + esc(LB[x.lb][2]) + '">' + LB[x.lb][0] + ' ' + LB[x.lb][1] + '</td></tr>').join('') +
      '</tbody></table></div><p class="catatan" style="margin:6px 0 0">Angka merah = di bawah rata-rata nasional. Untuk beberapa indikator Matematika, angka nasional dari web TKA dihitung per kompetensi sehingga sama untuk indikator sekelompok.</p>';
    return bungkus(h, 'Sekolah ' + persen(rs) + ' · nasional ' + persen(rn) + (hit('prioritas') ? ' · ' + hit('prioritas') + ' ' + LB.prioritas[1] : ''));
  }
  function pasangImpor(el) {
    const ap = el.querySelector('#im-premium'); if (ap) ap.onclick = ajakPremium;
    const f = el.querySelector('#im-berkas');
    if (f) f.onchange = async () => {
      const pesan = el.querySelector('#im-pesan'), data = ImporTKA.ambil(KELAS.kode), ok = [], galat = [];
      pesan.textContent = '⏳ Membaca berkas…';
      for (const file of f.files) { try { const d = await ImporTKA.baca(file); data[d.m] = d; ok.push(JALUR_TKA.mapel[d.m].nama); } catch (e) { galat.push(e.message); } }
      if (ok.length && !ImporTKA.simpan(KELAS.kode, data)) galat.push('Data tidak dapat disimpan di perangkat ini (mode penyamaran?).');
      if (ok.length) { const m1 = Object.keys(data).find(m => JALUR_TKA.mapel[m].nama === ok[0]); if (m1 && !data[MANALISIS]) MANALISIS = m1; gambarAnalisis(); }
      const p2 = $('im-pesan'); if (p2) p2.innerHTML = (ok.length ? '✅ Berhasil: ' + ok.map(esc).join(', ') + '. ' : '') + (galat.length ? '<span style="color:#b91c1c">⚠️ ' + galat.map(esc).join(' ') + '</span>' : '');
    };
    const hp = el.querySelector('#im-hapus');
    if (hp) hp.onclick = () => { if (!confirm('Hapus data hasil TKA ' + JALUR_TKA.mapel[MANALISIS].nama + ' dari perangkat ini?')) return; ImporTKA.hapus(KELAS.kode, MANALISIS); gambarAnalisis(); };
    const sr = el.querySelector('#im-saran');
    if (sr) sr.onclick = () => {
      const L = labelImpor(MANALISIS).filter(x => x.lb === 'prioritas' || x.lb === 'waspada').sort((a, b) => (a.lb === 'prioritas' ? 0 : 1) - (b.lb === 'prioritas' ? 0 : 1) || (a.t.s - a.t.n) - (b.t.s - b.t.n)).slice(0, 4);
      if (!CENTANG) CENTANG = new Set(DATA.rilis || []);
      L.forEach(x => { const id = J.id(MANALISIS, x.no, 1); if (ADA.has(id)) CENTANG.add(id); });
      MRILIS = MANALISIS; bukaTab('rilis', true); gambarRilis();
      const ps = $('rl-pesan'); if (ps) ps.textContent = '📋 V1 indikator ' + L.map(x => x.no).join(', ') + ' sudah dicentang dari saran hasil TKA. Ketuk 💾 Simpan untuk membukanya bagi siswa.';
    };
  }
  /** Bagian laporan kepala sekolah: indikator tersulit nasional dan capaian latihan kelas. */
  function laporanNasional() {
    if (!NAS || typeof KELAS === 'undefined' || !KELAS) return '';
    return '<h2>Indikator tersulit secara nasional</h2><p>Enam indikator dengan persentase benar terendah pada TKA SD tingkat nasional, beserta capaian latihan kelas ini. Indikator-indikator ini layak mendapat porsi latihan lebih.</p>' +
      Object.keys(JALUR_TKA.mapel).map(m => {
        const kini = rataIndikator(m), daf = [...SULIT[m]].sort((a, b) => nas(m, a) - nas(m, b));
        return '<section><h3>' + esc(JALUR_TKA.mapel[m].nama) + '</h3><table><tr><th>Indikator</th><th>Nasional TKA</th><th>Latihan kelas</th></tr>' +
          daf.map(no => '<tr><td>' + no + '. ' + esc(judulInd(m, no)) + '</td><td style="text-align:center">' + pctNas(nas(m, no)) + '</td><td style="text-align:center">' + (kini[no] ? angka(Math.round(kini[no].r)) + ' <small>(' + V[kini[no].v].kode + ', ' + kini[no].jml + ' siswa)</small>' : 'belum dilatih') + '</td></tr>').join('') + '</table></section>';
      }).join('');
  }
  /** Bagian laporan kepala sekolah (kosong bila belum ada data impor). */
  function laporanImpor() {
    if (typeof KELAS === 'undefined' || !KELAS) return '';
    const data = ImporTKA.ambil(KELAS.kode), ms = Object.keys(JALUR_TKA.mapel).filter(m => data[m]);
    if (!ms.length) return '';
    return '<h2>Hasil TKA sekolah tahun lalu dan tindak lanjutnya</h2><p>Data angkatan sebelumnya dari web hasil TKA, dipakai sebagai petunjuk materi yang perlu mendapat porsi lebih. Bukan penilaian siswa tahun ini.</p>' +
      ms.map(m => {
        const L = labelImpor(m), d = data[m], ada = L.filter(x => x.t.s !== null && x.t.s !== undefined);
        const rs = ada.reduce((a, x) => a + x.t.s, 0) / (ada.length || 1), rn = ada.reduce((a, x) => a + (x.t.n || 0), 0) / (ada.length || 1);
        const pr = L.filter(x => x.lb === 'prioritas'), ws = L.filter(x => x.lb === 'waspada');
        return '<section><h3>' + esc(JALUR_TKA.mapel[m].nama) + '</h3><div class="kotak"><div><small>Rata-rata sekolah</small><b>' + persen(rs) + '</b></div><div><small>Rata-rata nasional</small><b>' + persen(rn) + '</b></div><div><small>Peserta</small><b>' + (d.peserta || '–') + '</b></div><div><small>Indikator di bawah nasional</small><b>' + L.filter(x => x.lemahLalu).length + '</b></div></div>' +
          (pr.length ? '<p style="margin:8px 0 2px"><b>🔴 Prioritas</b> (lemah tahun lalu dan lemah juga di latihan tahun ini):</p><ol>' + pr.map(x => '<li>' + x.no + '. ' + esc(x.judul) + ' — TKA ' + persen(x.t.s) + ' (nasional ' + persen(x.t.n) + '), latihan ' + angka(Math.round(x.k.r)) + '</li>').join('') + '</ol>' : '') +
          (ws.length ? '<p style="margin:8px 0 2px"><b>🟠 Waspada</b> (lemah tahun lalu, belum dilatih tahun ini):</p><p>' + ws.map(x => x.no + '. ' + esc(x.judul)).join('; ') + '</p>' : '') + '</section>';
      }).join('');
  }

  /* ---------- nilai awal → tes akhir ---------- */
  function gambarPerkembangan() {
    const km = petaKemajuan(), siswa = namaSiswa(), baris = (DATA && DATA.baris) || [];
    const awal = (s, m) => { const milik = baris.filter(b => kn(b.nama) === kn(s)), as = milik.filter(b => b.paket === 'sd-' + m + '-13' && b.nilai > 0);   // asesmen awal didahulukan
      const b = (as.length ? as : milik.filter(b => new RegExp('^sd-' + m + '-[12]$').test(b.paket))).sort((a, b) => (+new Date(a.waktu) || a.waktu) - (+new Date(b.waktu) || b.waktu))[0]; return b ? b.nilai : null; };
    const akhir = (s, m) => { const x = km.get(kn(s)); if (!x) return null; const c = ['kls-' + m + '-1', 'kls-' + m + '-2'].map(id => x.data[id]).filter(d => d && d.j).sort((a, b) => (b.w || 0) - (a.w || 0)); return c.length ? (c[0].p !== undefined && c[0].p !== null ? c[0].p : c[0].t) : null; };   // nilai asli tes akhir
    const baris2 = siswa.map(s => ({ s, a: { mat: awal(s, 'mat'), bi: awal(s, 'bi') }, z: { mat: akhir(s, 'mat'), bi: akhir(s, 'bi') } })).filter(x => x.a.mat !== null || x.a.bi !== null || x.z.mat !== null || x.z.bi !== null);
    const sel = (a, z) => {
      if (a === null && z === null) return '<td>–</td><td>–</td><td></td>';
      const d = a !== null && z !== null ? z - a : null;
      return '<td>' + (a === null ? '–' : angka(a)) + '</td><td>' + (z === null ? '<span class="catatan">belum</span>' : '<b>' + angka(z) + '</b>') + '</td><td>' + (d === null ? '' : '<b class="' + (d >= 0 ? 'naik' : 'turun') + '">' + (d >= 0 ? '▲ +' : '▼ ') + angka(Math.round(d * 10) / 10) + '</b>') + '</td>';
    };
    const naik = baris2.filter(x => ['mat', 'bi'].some(m => x.a[m] !== null && x.z[m] !== null && x.z[m] >= x.a[m])).length;
    return Lipat.html('an-kembang', '📈 Nilai awal → tes akhir', baris2.length ? baris2.length + ' siswa bernilai' + (naik ? ' · ' + naik + ' naik' : '') : 'Belum ada data', '<p class="sub" style="margin:0 0 8px"><b>Nilai Awal</b> = nilai asesmen awal. Bila belum ada, dipakai pengerjaan pertama Paket 1/2 sebelum pembaruan. <b>Tes Akhir</b> = Paket edisi kelas (sekali kesempatan, soal baru). Selisihnya menunjukkan perkembangan setelah berlatih.</p>' +
      (baris2.length ? '<div style="overflow-x:auto"><table class="pk-tabel"><thead><tr><th rowspan="2">Siswa</th><th colspan="3">Matematika</th><th colspan="3">Bahasa Indonesia</th></tr><tr><th>Awal</th><th>Akhir</th><th>Selisih</th><th>Awal</th><th>Akhir</th><th>Selisih</th></tr></thead><tbody>' +
        baris2.map(x => '<tr><td><b>' + esc(x.s) + '</b></td>' + sel(x.a.mat, x.z.mat) + sel(x.a.bi, x.z.bi) + '</tr>').join('') + '</tbody></table></div>'
        : '<div class="kosong" style="padding:14px"><b>Belum ada data</b>Nilai Awal muncul setelah siswa mengerjakan asesmen awal. Tes Akhir muncul setelah Anda merilis dan siswa mengerjakan Paket edisi kelas.</div>'));
  }


  /* ---------- cetak soal (PDF) untuk kelas tanpa HP ---------- */
  let MCETAK = 'mat';
  function judulCetak(id) {
    const it = J.info(id);
    if (it.jenis === 'kls') return 'Tes Akhir ' + JALUR_TKA.mapel[it.m].nama + ' · Paket ' + it.paket + ' (edisi kelas)';
    return 'Latihan ' + V[it.versi].kode + ' ' + V[it.versi].nama + ' · ' + JALUR_TKA.mapel[it.m].nama + ' · ' + it.no + '. ' + judulInd(it.m, it.no);
  }
  async function cetak(ids, kunci) {
    if (kunci && !premiumAktif()) { ajakPremium(); return; }
    const w = window.open('', '_blank');
    if (!w) { alert('Izinkan jendela pop-up untuk membuka dokumen cetak.'); return; }
    w.document.write('<p style="font-family:sans-serif;padding:30px;text-align:center">⏳ Menyiapkan ' + ids.length + ' dokumen soal… Mohon tunggu.</p>');
    const bagian = []; let kepala = '';
    try {
      for (const id of ids) {
        const b = await bankUntuk(id);
        let rinci = null;
        if (kunci) { rinci = await ambilPembahasan(id); if (!rinci) throw new Error('Kunci & pembahasan ' + judulCetak(id) + ' tersedia untuk Kelas Premium.'); }
        const it = J.info(id), eks = !it;
        const html = TKA.dokumenSoal(b, rinci, KELAS.kelas + ' · ' + KELAS.sekolah + ' · Guru: ' + KELAS.guru,
          { judul: eks ? null : judulCetak(id), kop: 'KELAS INTENSIF TKA · ' + KELAS.kelas.toUpperCase() + ' · ' + KELAS.sekolah.toUpperCase(), petunjuk: it && it.versi === 1, tanpaAjak: true });
        if (!kepala) kepala = html.split('<body>')[0];
        bagian.push(html.split('<body>')[1].split('</body>')[0]);
      }
    } catch (e) { w.document.open(); w.document.write('<p style="font-family:sans-serif;padding:30px;text-align:center">⚠️ ' + esc(e.message || 'Dokumen gagal dibuat.') + '</p>'); w.document.close(); return; }
    const alat = '<div class="jangan-cetak" style="position:sticky;top:0;background:#fffbeb;border-bottom:1px solid #f5d58a;padding:8px 12px;font:14px sans-serif;z-index:9"><button onclick="print()" style="font:inherit;font-weight:700;padding:6px 14px">🖨️ Cetak / Simpan PDF</button> Pilih <b>"Simpan sebagai PDF"</b> pada jendela cetak untuk menyimpan berkas.</div><style>@media print{.jangan-cetak{display:none}}</style>';
    tampilDokumen(w, kepala + '<body>' + alat + bagian.join('<div style="break-before:page;page-break-before:always"></div>') + '</body></html>');
    catatCetak(ids, kunci); gambarCetak();
  }
  /* ---------- Unduh Word (.docx) khusus guru ---------- */
  function pilihWord(tb, ids) {
    if (typeof WordSoal === 'undefined') { alert('Fitur Word belum termuat. Muat ulang halaman, lalu coba lagi.'); return; }
    if (!premiumAktif()) { unduhWord(tb, ids, false); return; }
    dialogInfo('📝 Unduh Word (.docx)', 'Berkas Word bisa disunting di Microsoft Word atau Google Docs, dan semua gambar soal ikut tersimpan di dalamnya.<br><br>Pilih isi berkas:', []);
    const d = $('dlg-jg'), kotak = d.querySelector('div');
    [['📄 Soal saja', false, 'btn'], ['🔑 Soal + kunci & pembahasan', true, 'btn emas']].reverse().forEach(([t, k, c]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t;
      b.onclick = () => { d.close(); unduhWord(tb, ids, k); }; kotak.prepend(b);
    });
  }
  async function unduhWord(tb, ids, kunci) {
    if (kunci && !premiumAktif()) { ajakPremium(); return; }
    const teks = tb.textContent; tb.disabled = true; tb.textContent = '⏳ Menyiapkan…';
    try {
      const daftar = [];
      for (const id of ids) {
        const b = await bankUntuk(id);
        let rinci = null;
        if (kunci) { rinci = await ambilPembahasan(id); if (!rinci) throw new Error('Kunci & pembahasan ' + judulCetak(id) + ' tersedia untuk Kelas Premium.'); }
        const it = J.info(id);
        daftar.push({ bank: b, rinci, judul: it ? judulCetak(id) : 'Try Out TKA ' + b.jenjang + ' ' + b.mapel + ' · ' + b.paket,
          ket: KELAS.kelas + ' · ' + KELAS.sekolah + ' · Guru: ' + KELAS.guru,
          opsi: { kop: 'KELAS INTENSIF TKA · ' + KELAS.kelas.toUpperCase() + ' · ' + KELAS.sekolah.toUpperCase(), petunjuk: it && it.versi === 1 } });
      }
      tb.textContent = '⏳ Menyusun Word…';
      const blob = await WordSoal.buat(daftar);
      WordSoal.simpan(blob, (kunci ? 'Kunci ' : 'Soal ') + (ids.length === 1 ? daftar[0].judul : ids.length + ' latihan ' + JALUR_TKA.mapel[MCETAK].nama) + ' - ' + KELAS.kelas);
      catatCetak(ids, kunci);
    } catch (e) { alert('Berkas Word gagal dibuat: ' + (e.message || e)); }
    finally { tb.disabled = false; tb.textContent = teks; }
  }
  function ajakPremium() {
    dialogInfo('⭐ Kunci & pembahasan khusus Kelas Premium',
      'Cetak <b>kunci jawaban dan pembahasan lengkap</b> setiap soal (latihan V1–V4 dan tes akhir) untuk membahas soal bersama siswa di kelas.<br><br>' +
      '🎁 <b>Coba gratis 14 hari</b>, cukup satu klik, atau berlangganan <b>Rp50.000 per kelas per tahun ajaran</b>. Kelas Premium juga membuka ujian serentak, paket eksklusif (Paket 3, Try Out Bersama 1–7, dan Try Out Pengayaan) beserta piagam siswa, peta kemampuan, rapor orang tua, dan laporan kepala sekolah.<br><br>' +
      '<b>Langkah berikutnya:</b> ketuk <b>⭐ Lihat Kelas Premium</b>, lalu pilih <b>🎁 Coba Premium gratis 14 hari</b> atau <b>⭐ Aktifkan Premium</b>.', []);
    const d = $('dlg-jg'), b = document.createElement('button');
    b.className = 'btn emas'; b.type = 'button'; b.textContent = '⭐ Lihat Kelas Premium';
    b.onclick = () => { d.close(); bukaTab('ringkas', false); setTimeout(() => $('k-premium').scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); };
    d.querySelector('div').prepend(b);
  }
  function gambarCetak() {
    const el = $('k-cetak'); if (!el) return;
    const d = JALUR_TKA.mapel[MCETAK], premium = premiumAktif();
    const grup = []; d.indikator.forEach(x => { let g = grup.find(g => g.el === x.elemen); if (!g) grup.push(g = { el: x.elemen, isi: [] }); g.isi.push(x); });
    const tombolCetak = (ids, kunci, label) => '<button type="button" class="btn-mini' + (kunci ? (premium ? ' kunci' : ' kunci-tutup') : '') + '" data-cetak="' + ids.join(',') + '"' + (kunci ? ' data-kunci="1" title="' + (premium ? 'Kunci & pembahasan untuk guru' : 'Khusus Kelas Premium') + '"' : '') + '>' + (kunci && !premium ? label.replace('🔑', '🔒') + ' ⭐' : label) + (kunci && !premium ? '' : tandaUlang(ids, kunci)) + '</button>';
    const tombol = (ids, kunci, label) => tombolCetak(ids, kunci, label) + (kunci ? '' : '<button type="button" class="btn-mini word" data-word="' + ids.join(',') + '" title="Unduh Word (.docx) untuk disunting' + (premium ? '; bisa dengan kunci & pembahasan' : '') + '">📝 Word</button>');
    const versi = premium ? [1, 2, 3, 4] : [1, 2, 3];
    el.innerHTML = '<div class="kepala-kelas"><div><h2 style="margin:0">🖨️ Cetak Soal (PDF)</h2><p class="sub" style="margin:2px 0 0">Untuk pembelajaran di kelas bila tidak semua siswa memiliki HP. Soal dicetak lengkap dengan <b>lembar jawaban</b>.</p></div></div>' +
      '<div class="panduan-kecil"><p style="margin:0 0 6px"><b>⏱️ Tidak perlu mengunduh semuanya. Pilih satu sesuai keperluan:</b></p><ul style="margin:0 0 8px;padding-left:20px"><li><b>📄 Soal (PDF)</b>: untuk langsung dicetak dan dibagikan di kelas.</li><li><b>📝 Word</b>: bila ingin menyunting dulu, misalnya menambah kop sekolah atau mengurangi soal.</li><li><b>🔑 Kunci &amp; pembahasan</b>: hanya untuk pegangan guru saat membahas' + (premium ? '' : ' (Kelas Premium)') + '.</li><li>Perlu banyak indikator sekaligus? Ketuk <b>📄 Semua V1</b> (dan seterusnya) di baris kelompok: satu berkas untuk satu elemen, tidak perlu satu per satu.</li></ul><b>Cara memakai:</b><ol><li>Ketuk <b>📝 Word</b> untuk mengunduh soal sebagai berkas Word (.docx) yang bisa disunting di Microsoft Word atau Google Docs. Gambar soal ikut tersimpan di dalam berkas.' + (premium ? ' Kelas Premium dapat memilih versi dengan kunci &amp; pembahasan.' : '') + '</li><li>Ketuk <b>📄 Soal</b> untuk lembar soal siswa (gratis), atau <b>🔑 Kunci</b> untuk kunci &amp; pembahasan sebagai pegangan guru (Kelas Premium).</li><li>Dokumen terbuka di tab baru. Ketuk <b>🖨️ Cetak / Simpan PDF</b> di bagian atas (atau tekan Ctrl + P), lalu pilih printer atau <b>Simpan sebagai PDF</b>.</li><li>Ingin satu berkas untuk satu elemen? Ketuk tombol di baris kelompok (misalnya <b>📄 Semua V1</b>).</li></ol>' +
      '<p style="margin:6px 0 0"><b>Perlu diingat:</b> nilai dari lembar kertas tidak masuk dasbor secara otomatis. Soal yang sudah dikerjakan siswa di kertas sebaiknya <b>tidak dirilis lagi di HP</b> untuk siswa yang sama, agar nilai di dasbor tetap murni. Latihan V1 dicetak beserta 💡 petunjuknya.</p>' + (PBR.length ? '<p style="margin:6px 0 0"><span class="ct-baru">🔄</span> = soal atau kunci <b>diperbarui</b> setelah Anda mencetaknya. Cetak ulang lembar soal dan kuncinya bersamaan. <button type="button" class="btn ghost kecil" data-pbr-riwayat>📰 Catatan pembaruan</button></p>' : '') + '</div>' +
      '<div class="tab-mini">' + Object.keys(JALUR_TKA.mapel).map(m => '<button type="button" data-m="' + m + '" class="' + (m === MCETAK ? 'aktif' : '') + '">' + esc(JALUR_TKA.mapel[m].nama) + '</button>').join('') + '</div>' +
      '<div style="overflow-x:auto"><table class="rl-tabel ct-tabel"><thead><tr><th>Indikator</th>' + versi.map(v => '<th class="rl-v v' + v + '">' + V[v].ikon + ' ' + V[v].kode + '<small>' + V[v].nama + '</small></th>').join('') + '</tr></thead><tbody>' +
      grup.map(g => {
        const sel = versi.map(v => { const ids = g.isi.map(x => J.id(MCETAK, x.no, v)).filter(id => ADA.has(id)); return '<td class="rl-c">' + (ids.length ? tombol(ids, false, '📄 Semua ' + V[v].kode) + tombol(ids, true, '🔑') : '') + '</td>'; }).join('');
        return '<tr class="rl-grup"><td>' + esc(g.el) + ' <span style="font-weight:600;text-transform:none;letter-spacing:0">(' + g.isi.length + ' indikator)</span></td>' + sel + '</tr>' +
          g.isi.map(x => '<tr><td><b>' + x.no + '. ' + esc(x.judul) + '</b><small>' + esc(x.indikator) + '</small></td>' + versi.map(v => { const id = J.id(MCETAK, x.no, v); return '<td class="rl-c">' + (ADA.has(id) ? tombol([id], false, '📄 Soal') + tombol([id], true, '🔑 Kunci') : '<span class="rl-segera">segera</span>') + '</td>'; }).join('') + '</tr>').join('');
      }).join('') + '</tbody></table></div>' +
      '<h3 style="margin:18px 0 6px">🏁 Paket soal 30 butir</h3><div class="rl-paket">' +
      JALUR_TKA.paket.filter(p => p.ada).map(p => '<div><b>' + esc(p.mapel + ' · ' + p.paket) + '</b><small>Edisi kelas (soal hanya di Kelas Intensif) · 30 soal · 75 menit</small>' + tombol([p.id], false, '📄 Soal + lembar jawaban') + tombol([p.id], true, '🔑 Kunci') + '</div>').join('') +
      (typeof PAKET_EKSKLUSIF === 'undefined' ? [] : PAKET_EKSKLUSIF).filter(p => !p.awal || soalTerbuka(p.id)).map(p => '<div><b>⭐ ' + esc(p.mapel + ' · ' + p.paket) + '</b><small>Eksklusif ujian serentak · Kelas Premium</small>' + (!premium ? '<span class="rl-segera">⭐ Kelas Premium</span>' : soalTerbuka(p.id) ? tombol([p.id], false, '📄 Soal + lembar jawaban') + tombol([p.id], true, '🔑 Kunci') : '<button type="button" class="btn-mini kunci-tutup" data-kunci-uji>🔒 Terbuka setelah siswa ujian</button>') + '</div>').join('') +
      PAKET_TKA.map(p => '<div><b>' + esc(p.mapel + ' · ' + p.paket) + '</b><small>Paket umum (juga terbuka di halaman Try Out TKA)</small><a class="btn-mini" href="pdf/' + p.id + '.pdf?v=3" target="_blank" rel="noopener">📄 Unduh PDF</a></div>').join('') + '</div>' +
      (premium ? '<p class="catatan" style="margin:10px 0 0">⭐ Kelas Premium aktif: kunci &amp; pembahasan latihan dan tes akhir dapat dicetak. Paket ⭐ eksklusif terbuka setelah ada siswa yang mengumpulkan ujiannya.</p>' : '<div class="ajak-premium"><b>🔒 Kunci &amp; pembahasan khusus Kelas Premium.</b> Lembar soal tetap gratis. Ingin mencetak kunci untuk membahas soal di kelas? <button type="button" class="btn emas kecil" id="ct-premium">🎁 Coba gratis 14 hari / ⭐ Aktifkan Premium</button></div>');
    el.querySelector('.tab-mini').onclick = e => { const b = e.target.closest('button'); if (!b) return; MCETAK = b.dataset.m; gambarCetak(); };
    el.querySelectorAll('[data-cetak]').forEach(b => b.onclick = () => cetak(b.dataset.cetak.split(','), !!b.dataset.kunci));
    el.querySelectorAll('[data-word]').forEach(b => b.onclick = () => pilihWord(b, b.dataset.word.split(',')));
    const rw = el.querySelector('[data-pbr-riwayat]'); if (rw) rw.onclick = () => cekPembaruan(true);
    el.querySelectorAll('[data-kunci-uji]').forEach(b => b.onclick = () => {
      dialogInfo('🔒 Paket ini belum dibuka', kalimatTerkunci() + '<br><br>Jadwalkan paketnya di tab <b>🕘 Ujian Serentak</b>. Setelah siswa mengumpulkan, muat ulang halaman ini. Soal dan kuncinya lalu bisa dicetak di sini.', []);
      const d = $('dlg-jg'), t = document.createElement('button'); t.className = 'btn'; t.type = 'button'; t.textContent = '🕘 Jadwalkan ujian';
      t.onclick = () => { d.close(); bukaTab('ujian', true); }; d.querySelector('div').prepend(t);
    });
    const ap = $('ct-premium'); if (ap) ap.onclick = ajakPremium;
  }

  /** Dipanggil setiap data dasbor dimuat ulang. */
  function gambarSemua() {
    if (DATA && !DATA._diterima) DATA._diterima = Date.now();
    CENTANG = new Set(DATA.rilis || []);
    pasangTab(); if (typeof AWAL !== 'undefined') AWAL.gambar(); gambarBaru(); gambarIngat(); gambarSenin(); gambarRilis(); gambarAnalisis(); gambarIzin(); gambarCetak(); if (typeof KAL_TKA !== 'undefined') KAL_TKA.guru();
    if (TAB === 'analisis') setTimeout(tawarCoba, 700);
    if (TAB === 'rekap' && typeof RK !== 'undefined') RK.gambar();
    if (!PBR_DICEK) { PBR_DICEK = true; mulaiCatat(); setTimeout(() => { if (typeof AWAL !== 'undefined' && (AWAL.terkunci() || AWAL.ingatkan())) return; if (!kabarPaket()) cekPembaruan(false);   /* satu jendela per kunjungan */ }, 600); }
    document.querySelectorAll('#tab-dasbor button').forEach(b => b.classList.toggle('aktif', b.dataset.tab === TAB));
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== TAB; });
    const jml = (DATA.rilis || []).length, tb = document.querySelector('#tab-dasbor [data-tab="rilis"] small');
    if (tb) tb.textContent = jml ? ' (' + jml + ')' : '';
  }

  /** Setelah status Premium berubah: gambar ulang bagian yang bergantung pada Premium tanpa mengubah centang rilis. */
  function gambarUlang() { gambarSenin(); gambarAnalisis(); gambarCetak(); if (typeof KAL_TKA !== 'undefined') KAL_TKA.guru(); }

  /** Setelah tab Program TKA merilis latihan: samakan centang (perubahan yang belum disimpan tetap ada), lalu tawarkan kabar WA. */
  function setelahRilis(baru) {
    if (CENTANG) baru.forEach(id => CENTANG.add(id));
    gambarRilis(); gambarBaru(); gambarIngat(); gambarAnalisis(); if (typeof gambarLangkah === 'function') gambarLangkah();
    kabarRilis(baru);
  }

  return { segarMulai: gambarBaru, setelahRilis, inti: { keadaan, petaKemajuan, namaSiswa, judulInd, kn }, gambarUlang, raporJalur, laporanImpor, laporanNasional, gambarSemua, bukaTab, paketTab, paketKelas, namaItem, tab: () => TAB, paketPanel: t => { const p = document.querySelector('[data-panel="' + t + '"]'); if (p && $('d-paket').parentElement !== p) { p.appendChild($('d-paket')); p.appendChild($('d-isi')); } } };
})();
