/* 🗓️ Kalender & Program Menuju TKA SD 2027 (disetujui pemilik 27 Des 2026). Halaman saja, tidak mengubah server.
   - Guru: hitung mundur, tanggal penting, pembagian indikator per minggu menurut sisa waktu, tombol "Rilis minggu ini", cetak program.
   - Siswa: kartu hitung mundur di Peta Belajar.
   Tanggal: taklimat media Kemendikdasmen 9 November 2026 (dimuat Medcom, eduinsights, Guru Andalan). Bila ada perubahan resmi, ubah AGENDA. */
const KAL_TKA = (() => {
  const H = 864e5, hari = t => Math.floor((t + 7 * 36e5) / H);                 // nomor hari WIB
  const tgl = s => Math.round(Date.parse(s + 'T00:00:00Z') / H);
  const AGENDA = [
    { a: tgl('2027-01-06'), b: tgl('2027-02-07'), n: 'Pendaftaran TKA (lewat sekolah)', i: '📝' },
    { a: tgl('2027-02-01'), b: tgl('2027-02-04'), n: 'Simulasi TKA', i: '💻' },
    { a: tgl('2027-02-22'), b: tgl('2027-02-25'), n: 'Gladi bersih TKA SD/MI', i: '🎬' },
    { a: tgl('2027-04-05'), b: tgl('2027-04-08'), n: 'TKA SD/MI', i: '🏁', utama: true },
    { a: tgl('2027-04-19'), b: tgl('2027-04-22'), n: 'TKA susulan SD/MI', i: '🔁' },
    { a: tgl('2027-05-14'), b: tgl('2027-05-14'), n: 'Pengumuman hasil', i: '📣' }];
  const UJIAN = tgl('2027-04-05'), AKHIR_UJIAN = tgl('2027-04-08'), SELESAI = tgl('2027-05-14');
  const SENIN1 = tgl('2027-01-04'), SENIN_TES = [tgl('2027-03-22'), tgl('2027-03-29')], AWAL_HITUNG = tgl('2026-12-26');
  const LIBUR_AWAL = [tgl('2027-03-08')];   // perkiraan pekan Idulfitri; guru dapat mengubah
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const pecah = d => { const x = new Date(d * H); return [x.getUTCDate(), x.getUTCMonth(), x.getUTCFullYear()]; };
  function rentang(a, b) {
    const [h1, m1] = pecah(a), [h2, m2, y] = pecah(b);
    return a === b ? h1 + ' ' + BLN[m1] + ' ' + y : m1 === m2 ? h1 + '–' + h2 + ' ' + BLN[m1] + ' ' + y : h1 + ' ' + BLN[m1] + ' – ' + h2 + ' ' + BLN[m2] + ' ' + y;
  }
  const senin = d => d - (d + 3) % 7;

  /** Indikator yang dimuat program: 'lengkap' = semua; 'utama' = 15 indikator tersulit per mapel menurut rata-rata nasional. */
  function pilihan(m, mode, premium) {
    const semua = JALUR_TKA.mapel[m].indikator.map(x => x.no).filter(no => no <= 30 || premium);
    if (mode !== 'utama' || typeof NASIONAL_TKA === 'undefined') return semua;
    const s = new Set(Object.entries(NASIONAL_TKA[m]).sort((a, b) => a[1] - b[1]).slice(0, 15).map(x => +x[0]));
    return semua.filter(no => s.has(no));
  }

  /** Membagi indikator yang belum dibuka ke minggu yang tersisa.
   *  Titik hitung = Sabtu sebelum minggu berjalan, supaya setelah "Rilis minggu ini" isinya tidak bergeser sampai minggu berikutnya. */
  function susun(o) {
    const kini = hari(o.now), ada = new Set(JALUR_TKA.ada), libur = new Set(o.libur || LIBUR_AWAL), dibuka = new Set(o.rilis || []), rw = o.rilisWaktu || {};
    const semua = []; for (let s = SENIN1; s <= SENIN_TES[1]; s += 7) semua.push({ senin: s, jumat: s + 4, libur: libur.has(s), tes: SENIN_TES.indexOf(s) + 1 });
    const pekan = kini > AKHIR_UJIAN ? [] : semua.filter(w => w.senin + 5 > kini);   // Sabtu–Minggu sudah memakai pekan berikutnya
    const it = pekan.findIndex(w => !w.libur); let batas = AWAL_HITUNG;
    if (it >= 0) { let i = semua.indexOf(pekan[it]); while (i > 0 && semua[i - 1].libur) i--; if (i > 0) batas = semua[i].senin - 2; }
    const lama = new Set([...dibuka].filter(id => !rw[id] || hari(rw[id]) < batas));
    const materi = pekan.filter(w => !w.libur && !w.tes);
    pekan.forEach(w => { w.baru = { mat: [], bi: [] }; w.v3 = { mat: [], bi: [] }; w.ids = []; });
    ['mat', 'bi'].forEach(m => {
      const id = (no, v) => TKA.jalur.id(m, no, v), kurang = (no, v) => ada.has(id(no, v)) && !lama.has(id(no, v));
      const daftar = pilihan(m, o.mode, o.premium);
      let sisa = daftar.filter(no => kurang(no, 1) || kurang(no, 2)), siap = daftar.filter(no => !sisa.includes(no) && kurang(no, 3));
      const wadah = materi.concat(pekan.filter(w => w.tes === 1 && !w.libur));
      wadah.forEach((w, i) => {
        const nB = w.tes ? 0 : Math.ceil(sisa.length / (materi.length - i));
        const n3 = Math.min(siap.length, Math.ceil((siap.length + sisa.filter(no => kurang(no, 3)).length) / (wadah.length - i)));
        w.v3[m] = siap.slice(0, n3); siap = siap.slice(n3);
        w.baru[m] = sisa.slice(0, nB); sisa = sisa.slice(nB); siap = siap.concat(w.baru[m].filter(no => kurang(no, 3)));
        w.baru[m].forEach(no => [1, 2].forEach(v => { if (kurang(no, v)) w.ids.push(id(no, v)); }));
        w.v3[m].forEach(no => w.ids.push(id(no, 3)));
      });
      pekan.filter(w => w.tes && !w.libur).forEach(w => { const p = 'kls-' + m + '-' + w.tes; if (ada.has(p) && !lama.has(p)) w.ids.push(p); });
    });
    return { kini, pekan, target: it >= 0 ? pekan[it] : null, materi: materi.length, dibuka };
  }

  const hitungMundur = now => UJIAN - hari(now);
  const berikut = now => AGENDA.filter(x => x.b >= hari(now));
  const esc = s => TKA.esc(s);
  const GAYA = '.kal-atas{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.kal-angka{background:linear-gradient(135deg,#12314f,#1f6fb2);color:#fff;border-radius:16px;padding:10px 18px;text-align:center;line-height:1.1;min-width:104px}.kal-angka b{display:block;font-size:34px;font-variant-numeric:tabular-nums}.kal-angka small{font-size:12.5px;font-weight:700}' +
    '.kal-agenda{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}.kal-agenda li{border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-size:14px;background:#fff}.kal-agenda li b{display:block}.kal-agenda li.lewat{opacity:.55}.kal-agenda li.utama{border-color:#f5c542;background:#fffbea}' +
    '.kal-minggu{border:2px solid #b9e3c6;background:#f6fcf8;border-radius:16px;padding:14px 16px;margin:14px 0}.kal-minggu h3{margin:0 0 4px}.kal-pilih{display:grid;gap:6px;margin:10px 0;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.kal-pilih label{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 10px;font-size:14px;cursor:pointer}.kal-pilih label.ok{background:#eefaf2;cursor:default}.kal-pilih input{width:19px;height:19px;flex:none;margin:1px 0 0}.kal-pilih small{display:block;color:var(--muted);font-size:12.5px}' +
    '.kal-atur{display:flex;gap:8px 18px;flex-wrap:wrap;margin:6px 0;font-size:14px}.kal-atur label{display:flex;gap:6px;align-items:center;cursor:pointer}.kal-daftar{display:grid;gap:8px}.kal-w{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff;font-size:14px}.kal-w.kini{border-color:#1b7f3e;box-shadow:0 0 0 2px #d6f0de}.kal-w.libur{background:#f7f7fa;color:var(--muted)}.kal-w .kp{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.kal-w .kp label{font-size:13px;display:flex;gap:5px;align-items:center;cursor:pointer}.kal-w p{margin:4px 0 0}.kal-tanda{display:inline-block;background:#fff3c4;color:#6b4a00;border-radius:99px;padding:1px 9px;font-size:12.5px;font-weight:700;margin:4px 4px 0 0}';
  function gaya() { if (document.getElementById('kal-gaya')) return; const s = document.createElement('style'); s.id = 'kal-gaya'; s.textContent = GAYA; document.head.appendChild(s); }
  function angka(now) {
    const n = hitungMundur(now), k = hari(now);
    return n > 0 ? '<div class="kal-angka"><b>' + n + '</b><small>hari menuju TKA</small></div>' : k <= AKHIR_UJIAN ? '<div class="kal-angka"><b>🏁</b><small>Pekan TKA SD</small></div>' : '';
  }
  const kalimat = x => x.i + ' <b>' + x.n + '</b>: ' + rentang(x.a, x.b);
  const SUMBER = 'Tanggal menurut taklimat Kemendikdasmen 9 November 2026 yang dimuat media. Jadwal sesi dan perubahan mengikuti pemberitahuan dari sekolah atau dinas.';

  /* ---------- siswa ---------- */
  function siswa(el) {
    if (!el) return; const now = Date.now(), k = hari(now), d = berikut(now);
    if (!d.length || k > SELESAI) { el.hidden = true; return; }
    gaya(); const n = hitungMundur(now), pesan = n > 0 ? 'Masih ada waktu. Berlatih sedikit setiap hari, ya.' : k <= AKHIR_UJIAN ? 'Kerjakan dengan tenang dan teliti. Semangat!' : 'Terima kasih sudah berlatih dengan rajin.';
    el.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:190px"><h2 style="margin:0 0 4px">🗓️ Menuju TKA SD 2027</h2><p class="sub" style="margin:0">' + pesan + '</p><p style="margin:6px 0 0;font-size:14px">' + (d[0].a <= k ? 'Sedang berlangsung: ' : 'Berikutnya: ') + kalimat(d[0]) + '</p></div></div>';
    el.hidden = false;
  }

  /* ---------- guru ---------- */
  const kunci = () => 'tka-program-' + KELAS.kode;
  const atur = () => Object.assign({ mode: 'lengkap', libur: LIBUR_AWAL }, TKA.simpan.get(kunci(), {}));
  const rencana = () => { const a = atur(); return susun({ now: Date.now(), rilis: DATA.rilis, rilisWaktu: DATA.rilisWaktu, premium: premiumAktif(), mode: a.mode, libur: a.libur }); };
  const NM = { mat: 'Matematika', bi: 'Bahasa Indonesia' }, judul = (m, no) => JG.inti.judulInd(m, no);
  const agendaPekan = w => AGENDA.filter(x => x.a <= w.senin + 6 && x.b >= w.senin && !(x.b - x.a > 7 && x.a < w.senin && x.b > w.senin + 6));
  /** Baris pilihan minggu ini: satu centang per indikator (V1+V2 baru, V3 lanjutan) atau per tes akhir. */
  function baris(w) {
    const r = {}; w.ids.forEach(id => { const x = TKA.jalur.info(id), k = x.jenis === 'kls' ? id : x.m + '-' + x.no + (x.versi === 3 ? '-3' : ''); (r[k] = r[k] || { x, ids: [] }).ids.push(id); });
    return Object.values(r);
  }
  function kartuMinggu(p, ringkas) {
    const w = p.target; if (!w) return '';
    const b = baris(w), kurang = b.filter(x => x.ids.some(id => !p.dibuka.has(id))), kini = p.kini >= w.senin - 2, nama = kini ? 'Minggu ini' : 'Minggu pertama program';
    const kepala = '<h3>📌 ' + nama + ' · ' + rentang(w.senin, w.jumat) + '</h3>';
    if (!b.length) return '<div class="kal-minggu">' + kepala + '<p style="margin:0">' + (w.tes ? 'Tes akhir sudah dibuka. Ulangi latihan yang nilainya belum tuntas.' : 'Semua materi program sudah dibuka. Gunakan minggu ini untuk mengulang materi yang masih lemah di tab 📋 Rekap Kelas.') + '</p></div>';
    if (!kurang.length) return '<div class="kal-minggu">' + kepala + '<p style="margin:0">✅ <b>Materi minggu ini sudah dibuka.</b> Lihat siapa yang belum mengerjakan di tab 🏠 Ringkasan.</p></div>';
    const jml = w.ids.length, perHari = Math.ceil(jml / 5);
    if (ringkas) return '<div class="kal-minggu">' + kepala + '<p style="margin:0 0 10px">' + kurang.map(x => esc(JG.namaItem(x.ids[0]).replace(/^V[12] · /, ''))).slice(0, 4).join(', ') + (kurang.length > 4 ? ', dan ' + (kurang.length - 4) + ' lainnya' : '') + '</p><button class="btn hijau" type="button" data-kal-buka>🗓️ Lihat dan rilis materi minggu ini</button></div>';
    return '<div class="kal-minggu">' + kepala + '<p style="margin:0">' + (w.tes ? 'Saatnya mengukur kesiapan. Tes akhir hanya satu kali kesempatan.' : jml + ' latihan pendek, kira-kira ' + perHari + ' latihan (' + perHari * 5 + ' soal) per hari sekolah. ' + (perHari > 5 && atur().mode === 'lengkap' ? 'Cukup padat karena waktunya tinggal sedikit. Pilih <b>Ringkas</b> di bawah bila terlalu berat.' : 'Hapus centang bila terlalu banyak.')) + '</p><div class="kal-pilih">' +
      b.map(x => { const ok = x.ids.every(id => p.dibuka.has(id)), kls = x.x.jenis === 'kls'; return '<label class="' + (ok ? 'ok' : '') + '">' + (ok ? '<span>✅</span>' : '<input type="checkbox" checked value="' + x.ids.join(',') + '">') + '<span><b>' + (kls ? esc(JG.namaItem(x.ids[0])) : x.x.no + '. ' + esc(judul(x.x.m, x.x.no))) + '</b><small>' + (kls ? '30 soal · 75 menit' : NM[x.x.m] + ' · ' + (x.x.versi === 3 ? 'V3 (lanjutan)' : x.ids.map(id => 'V' + TKA.jalur.info(id).versi).join(' dan '))) + '</small></span></label>'; }).join('') +
      '</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn hijau" type="button" id="kal-rilis">📤 Rilis ' + (kini ? 'minggu ini' : 'sekarang') + '</button><span id="kal-pesan" class="catatan" role="status"></span></div></div>';
  }
  async function rilis() {
    const b = document.getElementById('kal-rilis'), ps = document.getElementById('kal-pesan');
    const ids = [...document.querySelectorAll('#k-program .kal-pilih input:checked')].flatMap(x => x.value.split(','));
    if (!ids.length) { ps.textContent = 'Centang minimal satu materi.'; return; }
    b.disabled = true; ps.textContent = 'Membuka latihan…';
    const lama = new Set(DATA.rilis || []);
    const r = await TKA.api({ aksi: 'simpanRilis', kode: KELAS.kode, pin: KELAS.pin, dibuka: [...new Set([...lama, ...ids])] });
    if (!r.ok) { b.disabled = false; ps.textContent = r.pesan || 'Belum berhasil. Coba lagi.'; return; }
    DATA.rilis = r.rilis; if (r.rilisWaktu) DATA.rilisWaktu = r.rilisWaktu;
    JG.setelahRilis(r.rilis.filter(id => !lama.has(id))); guru();
  }
  function isiPekan(w) {
    if (w.libur) return '<p>Libur. Tidak ada materi baru.</p>';
    const bar = m => { const a = w.baru[m].map(no => no + '. ' + esc(judul(m, no))).join('; '), c = w.v3[m].length ? 'lanjutan V3 untuk no. ' + w.v3[m].join(', ') : ''; return a || c ? '<p><b>' + NM[m] + ':</b> ' + [a, c].filter(Boolean).join(' · ') + '</p>' : ''; };
    return (bar('mat') + bar('bi') || (w.tes ? '' : '<p>Mengulang materi yang masih lemah.</p>')) + (w.tes ? '<p><b>Tes akhir Paket ' + w.tes + '</b> Matematika dan Bahasa Indonesia, lalu bahas soal yang banyak salah.' + (w.tes === 2 ? ' Akhir pekan: istirahat cukup.' : '') + '</p>' : '');
  }
  function guru() {
    const el = document.getElementById('k-program'), rk = document.getElementById('k-kal'); if (!el || !DATA) return;
    gaya(); const now = Date.now(), k = hari(now), p = rencana(), a = atur();
    if (rk) {
      const d = berikut(now)[0]; rk.hidden = !d || k > SELESAI;
      if (d) rk.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:200px"><h2 style="margin:0 0 4px">🗓️ Menuju TKA SD 2027</h2><p style="margin:0;font-size:14.5px">' + (d.a <= k ? 'Sedang berlangsung: ' : 'Berikutnya: ') + kalimat(d) + '</p></div><button class="btn ghost kecil" type="button" data-kal-buka>Lihat program lengkap</button></div>' + kartuMinggu(p, true);
      rk.querySelectorAll('[data-kal-buka]').forEach(b => b.onclick = () => JG.bukaTab('program', true));
    }
    el.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:220px"><h2 style="margin:0 0 4px">🗓️ Kalender dan Program Menuju TKA</h2><p class="sub" style="margin:0">Materi yang belum dibuka dibagi otomatis ke minggu yang tersisa. Bapak/Ibu tinggal merilis setiap minggu.</p></div></div>' +
      '<ul class="kal-agenda">' + AGENDA.map(x => '<li class="' + (x.b < k ? 'lewat' : x.utama ? 'utama' : '') + '"><b>' + x.i + ' ' + x.n + '</b>' + rentang(x.a, x.b) + (x.b < k ? ' · selesai' : x.a <= k ? ' · sedang berlangsung' : ' · ' + (x.a - k) + ' hari lagi') + '</li>').join('') + '</ul><p class="catatan" style="margin:8px 0 0">' + SUMBER + '</p>' +
      (p.pekan.length ? kartuMinggu(p, false) +
      '<div class="kepala-kelas" style="margin-top:6px"><h3 style="margin:0">Program per minggu</h3><button class="btn ghost kecil" type="button" id="kal-cetak">🖨️ Cetak program</button></div>' +
      '<div class="kal-atur" role="radiogroup" aria-label="Isi program"><label><input type="radio" name="kal-mode" value="lengkap"' + (a.mode === 'lengkap' ? ' checked' : '') + '> <span><b>Lengkap</b>: semua indikator</span></label><label><input type="radio" name="kal-mode" value="utama"' + (a.mode === 'utama' ? ' checked' : '') + '> <span><b>Ringkas</b>: 15 indikator tersulit per mapel</span></label></div>' +
      '<p class="catatan" style="margin:0 0 10px">Materi baru dibuka V1 dan V2-nya, lalu V3 menyusul minggu berikutnya. Centang <b>Libur</b> pada minggu tanpa pelajaran, materinya bergeser sendiri. Pekan Idulfitri masih perkiraan, sesuaikan dengan kalender sekolah. Pilihan ini tersimpan di perangkat ini.</p>' +
      '<div class="kal-daftar">' + p.pekan.map(w => '<div class="kal-w' + (w === p.target ? ' kini' : '') + (w.libur ? ' libur' : '') + '"><div class="kp"><b>' + rentang(w.senin, w.jumat) + '</b><label><input type="checkbox" data-libur="' + w.senin + '"' + (w.libur ? ' checked' : '') + '> Libur</label></div>' + agendaPekan(w).map(x => '<span class="kal-tanda">' + x.i + ' ' + x.n + ' ' + rentang(x.a, x.b) + '</span>').join('') + isiPekan(w) + '</div>').join('') + '</div>' : '');
    const simpan = x => { TKA.simpan.set(kunci(), Object.assign(atur(), x)); guru(); };
    el.querySelectorAll('[name="kal-mode"]').forEach(r => r.onchange = () => simpan({ mode: r.value }));
    el.querySelectorAll('[data-libur]').forEach(c => c.onchange = () => { const s = new Set(atur().libur); if (c.checked) s.add(+c.dataset.libur); else s.delete(+c.dataset.libur); simpan({ libur: [...s] }); });
    const r = document.getElementById('kal-rilis'); if (r) r.onclick = rilis;
    const c = document.getElementById('kal-cetak'); if (c) c.onclick = cetak;
  }
  function dokumen() {
    const p = rencana(), sel = (w, m) => (w.baru[m].map(no => no + '. ' + esc(judul(m, no))).join('<br>') + (w.v3[m].length ? (w.baru[m].length ? '<br>' : '') + '<i>Lanjutan V3: no. ' + w.v3[m].join(', ') + '</i>' : '')) || '–';
    return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Program Menuju TKA - ' + esc(KELAS.kelas) + '</title><style>@page{size:A4;margin:14mm}body{font:11pt/1.4 "Times New Roman",serif;color:#000;margin:0 auto;max-width:190mm;padding:10px}h1{font-size:14pt;text-align:center;margin:0}.kop{text-align:center;border-bottom:3px double #000;padding-bottom:8px;margin-bottom:12px}table{width:100%;border-collapse:collapse;font-size:10pt}th,td{border:1px solid #000;padding:4px 6px;vertical-align:top;text-align:left}th{background:#e8eef5;-webkit-print-color-adjust:exact;print-color-adjust:exact}tr{break-inside:avoid}thead{display:table-header-group}.ttd{display:flex;justify-content:space-between;margin-top:22px;break-inside:avoid}.ttd div{width:45%;text-align:center}.ttd .r{height:60px}h2{font-size:11.5pt;margin:14px 0 6px}.alat{background:#fffbeb;border:1px solid #f5d58a;padding:8px;font:14px sans-serif;margin-bottom:10px}@media print{.alat{display:none}body{padding:0}}</style></head><body>' +
      '<div class="alat"><button onclick="print()" style="font:inherit;font-weight:700;padding:6px 14px">🖨️ Cetak / Simpan PDF</button></div>' +
      '<div class="kop"><b style="font-size:14pt">' + esc(KELAS.sekolah).toUpperCase() + '</b></div><h1>PROGRAM MENUJU TKA SD TAHUN 2027</h1><p style="text-align:center;margin:2px 0 10px">' + esc(KELAS.kelas) + ' · Guru: ' + esc(KELAS.guru) + '</p>' +
      '<h2>Tanggal penting</h2><table><tbody>' + AGENDA.map(x => '<tr><td style="width:45%">' + x.n + '</td><td>' + rentang(x.a, x.b) + '</td></tr>').join('') + '</tbody></table><h2>Pembagian materi per minggu</h2>' +
      '<table><thead><tr><th style="width:5%">No.</th><th style="width:21%">Minggu</th><th>Matematika</th><th>Bahasa Indonesia</th><th style="width:19%">Keterangan</th></tr></thead><tbody>' +
      p.pekan.map((w, i) => '<tr><td>' + (i + 1) + '</td><td>' + rentang(w.senin, w.jumat) + '</td>' + (w.libur ? '<td colspan="2">Libur</td>' : w.tes ? ['mat', 'bi'].map(m => '<td>Tes akhir Paket ' + w.tes + (w.v3[m].length ? '<br>' + sel(w, m) : '') + '</td>').join('') : '<td>' + sel(w, 'mat') + '</td><td>' + sel(w, 'bi') + '</td>') + '<td>' + agendaPekan(w).map(x => x.n + ', ' + rentang(x.a, x.b)).join('<br>') + '</td></tr>').join('') + '</tbody></table>' +
      '<p style="font-size:9.5pt">Setiap materi dilatih bertahap: V1 dan V2 pada minggu itu, V3 pada minggu berikutnya. ' + SUMBER + '</p>' +
      '<div class="ttd"><div>Mengetahui,<br>Kepala Sekolah<div class="r"></div>(....................................)</div><div>&nbsp;<br>Guru Kelas<div class="r"></div><b>' + esc(KELAS.guru) + '</b></div></div></body></html>';
  }
  function cetak() {
    const w = window.open('', '_blank'); if (!w) { alert('Izinkan jendela pop-up untuk membuka dokumen cetak.'); return; }
    w.document.write(dokumen()); w.document.close();
  }
  return { susun, siswa, guru, dokumen, hitungMundur, AGENDA, tgl, rentang };
})();
