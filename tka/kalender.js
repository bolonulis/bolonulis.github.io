/* 🗓️ Kalender & Program Menuju TKA SD 2027 (disetujui pemilik 27 Des 2026). Halaman saja, tidak mengubah server.
   - Guru: hitung mundur, tanggal penting, pembagian indikator per minggu menurut sisa waktu, tombol "Rilis minggu ini", cetak program.
   - Siswa: kartu hitung mundur di Peta Belajar.
   - Jadwal sesi, isi hari ujian, serta pengingat guru dan operator (29 Des 2026): tab Program TKA dan halaman umum tka/jadwal.html.
   Tanggal dan jam: gambar "Jadwal Pelaksanaan" dan "Linimasa Pelaksanaan" TKA 2027 dari pemilik, 29 Des 2026. Bila ada perubahan resmi, ubah AGENDA, HARI_UJIAN, SESI. */
const KAL_TKA = (() => {
  const H = 864e5, hari = t => Math.floor((t + 7 * 36e5) / H);                 // nomor hari WIB
  const tgl = s => Math.round(Date.parse(s + 'T00:00:00Z') / H);
  const AGENDA = [
    { a: tgl('2027-01-06'), b: tgl('2027-02-07'), n: 'Pendaftaran TKA (lewat sekolah)', i: '📝' },
    { a: tgl('2027-02-01'), b: tgl('2027-02-04'), n: 'Simulasi TKA', i: '💻' },
    { a: tgl('2027-02-22'), b: tgl('2027-02-25'), n: 'Gladi bersih TKA SD/MI', i: '🎬', pa: '27–28 Februari 2027' },
    { a: tgl('2027-04-05'), b: tgl('2027-04-08'), n: 'TKA SD/MI', i: '🏁', utama: true, pa: '10–11 April 2027' },
    { a: tgl('2027-04-19'), b: tgl('2027-04-22'), n: 'TKA susulan SD/MI', i: '🔁', pa: '24–25 April 2027' },
    { a: tgl('2027-05-10'), b: tgl('2027-05-10'), n: 'Pengumuman hasil', i: '📣' }];
  const UJIAN = tgl('2027-04-05'), AKHIR_UJIAN = tgl('2027-04-08'), SELESAI = tgl('2027-05-10');
  const HARI_UJIAN = [['Hari pertama', ['10 menit latihan', '75 menit Matematika dan Numerasi (30 soal)', '20 menit Survei Karakter']],
    ['Hari kedua', ['10 menit latihan', '75 menit Bahasa Indonesia dan Literasi (30 soal)', '20 menit Survei Lingkungan Belajar']]];
  const SESI = [['07.00–08.45', '08.00–09.45', '09.00–10.45'], ['09.15–11.00', '10.15–12.00', '11.15–13.00'], ['11.30–13.15', '12.30–14.15', '13.30–15.15'], ['13.45–15.30', '14.45–16.30', '15.45–17.30']];
  /** Saran persiapan per tahap, urut sama dengan AGENDA. Bukan ketentuan resmi. */
  const SIAP = [
    { guru: ['Cocokkan ejaan nama dan tanggal lahir murid kelas 6 bersama operator.', 'Kabari orang tua bahwa pendaftaran dilakukan lewat sekolah.', 'Tanyakan ke operator apakah semua murid sudah terdaftar.'],
      operator: ['Periksa data murid kelas 6: nama, NISN, dan tanggal lahir.', 'Daftarkan murid jauh sebelum hari terakhir, 7 Februari 2027.', 'Cocokkan jumlah murid yang terdaftar dengan daftar kelas, lalu simpan buktinya.'] },
    { guru: ['Latih murid memakai komputer: masuk, memilih jawaban, dan pindah soal.', 'Catat murid yang masih kesulitan memakai perangkat.'],
      operator: ['Periksa komputer, jaringan, dan listrik sebelum 1 Februari.', 'Catat kendala saat simulasi dan bereskan sebelum gladi bersih.'] },
    { guru: ['Jelaskan urutan kegiatan hari pertama dan hari kedua kepada murid.', 'Beri tahu murid hari dan sesinya sesuai pembagian sekolah.'],
      operator: ['Pastikan kendala saat simulasi sudah beres.', 'Siapkan pembagian hari dan sesi murid, lalu bagikan ke guru kelas 6.', 'Siapkan perangkat cadangan bila ada.'] },
    { guru: ['Ingatkan murid dan orang tua: hari, sesi, dan jam datang.', 'Minta murid tidur cukup dan sarapan.', 'Catat murid yang tidak hadir dan segera kabari operator.'],
      operator: ['Nyalakan dan periksa perangkat sebelum sesi pertama.', 'Cocokkan daftar hadir setiap sesi.', 'Data murid yang tidak hadir untuk TKA susulan.'] },
    { guru: ['Kabari orang tua murid yang mengikuti susulan.', 'Dampingi murid berlatih lagi sebelum harinya.'],
      operator: ['Pastikan murid yang tidak hadir masuk daftar susulan.', 'Siapkan kembali perangkat dan jaringan.'] },
    { guru: ['Sampaikan hasil kepada murid dan orang tua dengan bijak.', 'Pakai hasilnya untuk memperbaiki pembelajaran tahun depan.'],
      operator: ['Ikuti pemberitahuan dinas tentang cara melihat hasil.', 'Simpan salinan hasil untuk arsip sekolah.'] }];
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
    '.kal-atur{display:flex;gap:8px 18px;flex-wrap:wrap;margin:6px 0;font-size:14px}.kal-atur label{display:flex;gap:6px;align-items:center;cursor:pointer}.kal-daftar{display:grid;gap:8px}.kal-w{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff;font-size:14px}.kal-w.kini{border-color:#1b7f3e;box-shadow:0 0 0 2px #d6f0de}.kal-w.libur{background:#f7f7fa;color:var(--muted)}.kal-w .kp{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.kal-w .kp label{font-size:13px;display:flex;gap:5px;align-items:center;cursor:pointer}.kal-w p{margin:4px 0 0}.kal-tanda{display:inline-block;background:#fff3c4;color:#6b4a00;border-radius:99px;padding:1px 9px;font-size:12.5px;font-weight:700;margin:4px 4px 0 0}' +
    '.kal-agenda li small{display:block;color:var(--muted);font-size:12.5px}.kal-ingat{border:2px solid #cfe0f5;background:#f5f9ff;border-radius:16px;padding:14px 16px;margin:14px 0}#isi .kal-ingat{margin:0}.kal-ingat h3{margin:0 0 8px}.kal-tahap+.kal-tahap{border-top:1px solid #cfe0f5;margin-top:12px;padding-top:12px}.kal-dua{display:grid;gap:10px;margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));font-size:14px}.kal-dua>div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.kal-dua ul{margin:4px 0 0;padding-left:18px}.kal-dua li{margin:3px 0}.kal-wa{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.kal-wa .btn{text-decoration:none}' +
    '.kal-sesi{width:100%;border-collapse:collapse;margin-top:12px;font-size:14px;font-variant-numeric:tabular-nums}.kal-sesi th,.kal-sesi td{border:1px solid var(--line);padding:7px 4px;text-align:center}.kal-sesi th{background:#eaf2fb}.kal-lipat{border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:14px 0;background:#fff}.kal-lipat summary{font-weight:800;cursor:pointer}';
  function gaya() { if (document.getElementById('kal-gaya')) return; const s = document.createElement('style'); s.id = 'kal-gaya'; s.textContent = GAYA; document.head.appendChild(s); }
  function angka(now) {
    const n = hitungMundur(now), k = hari(now);
    return n > 0 ? '<div class="kal-angka"><b>' + n + '</b><small>hari menuju TKA</small></div>' : k <= AKHIR_UJIAN ? '<div class="kal-angka"><b>🏁</b><small>Pekan TKA SD</small></div>' : '';
  }
  const kalimat = x => x.i + ' <b>' + x.n + '</b>: ' + rentang(x.a, x.b);
  const SUMBER = 'Tanggal dan jam menurut Jadwal dan Linimasa Pelaksanaan TKA Tahun 2027. Bila ada perubahan, ikuti pemberitahuan dari dinas atau sekolah.';

  /* ---------- jadwal ujian dan pengingat guru + operator (tidak memakai TKA/KELAS, dipakai juga di jadwal.html) ---------- */
  const HAL = 'https://bolonulis.github.io/tka/jadwal.html', NAMA_PERAN = { guru: 'guru kelas 6', operator: 'operator sekolah' };
  /** Tahap yang perlu diingat sekarang: yang sedang berlangsung + yang mulai dalam 14 hari; bila kosong, satu tahap berikutnya. */
  function tahapKini(now) {
    const k = hari(now), d = AGENDA.map((x, i) => Object.assign({ no: i }, x, SIAP[i])).filter(x => x.b >= k), dekat = d.filter(x => x.a - k <= 14);
    return dekat.length ? dekat : d.slice(0, 1);
  }
  function kapan(x, k) { return x.a > k ? (x.a - k === 1 ? 'besok' : x.a - k + ' hari lagi') : x.b === k ? 'hari terakhir' : x.b - k <= 14 ? 'berlangsung, sisa ' + (x.b - k) + ' hari' : 'sedang berlangsung'; }
  function teksWA(peran, now) {
    const k = hari(now);
    return 'Bapak/Ibu ' + NAMA_PERAN[peran] + ', ini pengingat TKA SD 2027.\n\n' + tahapKini(now).map(x => x.i + ' *' + x.n + '*\n' + rentang(x.a, x.b) + (x.a === x.b && x.a === k ? ' (hari ini)' : ' (' + kapan(x, k) + ')') + '\n' + x[peran].map(t => '- ' + t).join('\n')).join('\n\n') +
      '\n\nJadwal lengkap dan jam sesi:\n' + HAL + '\n\nBila ada perubahan, ikuti pemberitahuan dari dinas.';
  }
  function htmlPengingat(now) {
    const k = hari(now), t = tahapKini(now); if (!t.length) return '';
    return '<div class="kal-ingat"><h3>🔔 Pengingat untuk guru dan operator</h3>' + t.map(x => '<div class="kal-tahap"><p style="margin:0"><b>' + x.i + ' ' + x.n + '</b><br>' + rentang(x.a, x.b) + ' · ' + (x.a === x.b && x.a === k ? 'hari ini' : kapan(x, k)) + '</p><div class="kal-dua">' +
      [['guru', '👩‍🏫 Guru kelas 6'], ['operator', '💻 Operator sekolah']].map(([p, n]) => '<div><b>' + n + '</b><ul>' + x[p].map(y => '<li>' + y + '</li>').join('') + '</ul></div>').join('') + '</div></div>').join('') +
      '<div class="kal-wa">' + [['operator', '📲 Kirim ke operator'], ['guru', '📲 Kirim ke guru']].map(([p, n]) => '<a class="btn hijau" target="_blank" rel="noopener" data-kal-wa="' + p + '" href="https://wa.me/?text=' + encodeURIComponent(teksWA(p, now)) + '">' + n + '</a>').join('') + '</div><p class="catatan" style="margin:8px 0 0">Daftar ini saran persiapan, bukan ketentuan resmi.</p></div>';
  }
  const tabelSesi = () => '<table class="kal-sesi"><thead><tr><th>Sesi</th><th>WIB</th><th>WITA</th><th>WIT</th></tr></thead><tbody>' + SESI.map((r, i) => '<tr><td>' + (i + 1) + '</td>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const htmlUjian = () => '<div class="kal-dua">' + HARI_UJIAN.map(([n, d]) => '<div><b>' + n + '</b><ul>' + d.map(x => '<li>' + x + '</li>').join('') + '</ul></div>').join('') + '</div>' + tabelSesi();
  const htmlAgenda = k => '<ul class="kal-agenda">' + AGENDA.map(x => '<li class="' + (x.b < k ? 'lewat' : x.utama ? 'utama' : '') + '"><b>' + x.i + ' ' + x.n + '</b>' + rentang(x.a, x.b) + (x.b < k ? ' · selesai' : x.a <= k ? ' · sedang berlangsung' : ' · ' + (x.a - k) + ' hari lagi') + (x.pa ? '<small>Paket A: ' + x.pa + '</small>' : '') + '</li>').join('') + '</ul>';
  /** Halaman umum tka/jadwal.html: bisa dibuka operator tanpa masuk. */
  function umum(el) {
    gaya(); const now = Date.now();
    el.innerHTML = '<div class="kartu"><div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:200px"><h1>🗓️ Jadwal TKA SD 2027</h1><p class="sub">Untuk guru kelas 6 dan operator sekolah.</p></div></div>' + htmlAgenda(hari(now)) + '</div>' +
      (tahapKini(now).length ? '<div class="kartu">' + htmlPengingat(now) + '</div>' : '') +
      '<div class="kartu"><h2>⏰ Isi dan jam ujian</h2><p class="sub">Satu sesi berlangsung 105 menit. Hari dan sesi setiap murid mengikuti pembagian dari sekolah.</p>' + htmlUjian() + '<p class="catatan" style="margin:10px 0 0">' + SUMBER + '</p></div>';
  }

  /* ---------- siswa ---------- */
  function siswa(el) {
    if (!el) return; const now = Date.now(), k = hari(now), d = berikut(now);
    if (!d.length || k > SELESAI) { el.hidden = true; return; }
    gaya(); const n = hitungMundur(now), pesan = n > 0 ? 'Masih ada waktu. Berlatih sedikit setiap hari, ya.' : k <= AKHIR_UJIAN ? 'Kerjakan dengan tenang dan teliti. Semangat!' : 'Terima kasih sudah berlatih dengan rajin.';
    el.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:190px"><h2 style="margin:0 0 4px">🗓️ Menuju TKA SD 2027</h2><p class="sub" style="margin:0">' + pesan + '</p><p style="margin:6px 0 0;font-size:14px">' + (d[0].a <= k ? 'Sedang berlangsung: ' : 'Berikutnya: ') + kalimat(d[0]) + '</p></div></div>' +
      (k >= tgl('2027-02-15') && k <= AKHIR_UJIAN ? '<div class="kal-dua">' + HARI_UJIAN.map(([h, x]) => '<div><b>' + h + '</b><ul>' + x.map(y => '<li>' + y + '</li>').join('') + '</ul></div>').join('') + '</div><p style="margin:8px 0 0;font-size:14px">Tanyakan hari dan sesimu kepada Bapak/Ibu Guru.</p>' : '');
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
      if (d) rk.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:200px"><h2 style="margin:0 0 4px">🗓️ Menuju TKA SD 2027</h2><p style="margin:0;font-size:14.5px">' + (d.a <= k ? 'Sedang berlangsung: ' : 'Berikutnya: ') + kalimat(d) + '</p><p style="margin:4px 0 0;font-size:14px"><a href="https://wa.me/?text=' + encodeURIComponent(teksWA('operator', now)) + '" target="_blank" rel="noopener">📲 Ingatkan operator lewat WhatsApp</a></p></div><button class="btn ghost kecil" type="button" data-kal-buka>Lihat program lengkap</button></div>' + kartuMinggu(p, true);
      rk.querySelectorAll('[data-kal-buka]').forEach(b => b.onclick = () => JG.bukaTab('program', true));
    }
    el.innerHTML = '<div class="kal-atas">' + angka(now) + '<div style="flex:1;min-width:220px"><h2 style="margin:0 0 4px">🗓️ Kalender dan Program Menuju TKA</h2><p class="sub" style="margin:0">Materi yang belum dibuka dibagi otomatis ke minggu yang tersisa. Bapak/Ibu tinggal merilis setiap minggu.</p></div></div>' +
      htmlAgenda(k) + '<p class="catatan" style="margin:8px 0 0">' + SUMBER + '</p>' + kartuMinggu(p, false) + htmlPengingat(now) +
      '<details class="kal-lipat"' + (k >= tgl('2027-02-15') && k <= AKHIR_UJIAN ? ' open' : '') + '><summary>⏰ Isi dan jam ujian</summary><p class="catatan" style="margin:6px 0">Satu sesi berlangsung 105 menit. Hari dan sesi setiap murid mengikuti pembagian dari sekolah.</p>' + htmlUjian() + '<p style="margin:10px 0 0;font-size:14px"><a href="jadwal.html" target="_blank" rel="noopener">Buka halaman jadwal untuk dibagikan</a> (tanpa kode kelas)</p></details>' +
      (p.pekan.length ?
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
      '<h2>Tanggal penting</h2><table><tbody>' + AGENDA.map(x => '<tr><td style="width:45%">' + x.n + '</td><td>' + rentang(x.a, x.b) + (x.pa ? ' (Paket A: ' + x.pa + ')' : '') + '</td></tr>').join('') + '</tbody></table><h2>Isi dan jam ujian</h2><table><tbody>' + HARI_UJIAN.map(([n, d]) => '<tr><td style="width:20%">' + n + '</td><td>' + d.join(', ') + '</td></tr>').join('') + '</tbody></table><div style="height:6px"></div>' + tabelSesi() + '<h2>Pembagian materi per minggu</h2>' +
      '<table><thead><tr><th style="width:5%">No.</th><th style="width:21%">Minggu</th><th>Matematika</th><th>Bahasa Indonesia</th><th style="width:19%">Keterangan</th></tr></thead><tbody>' +
      p.pekan.map((w, i) => '<tr><td>' + (i + 1) + '</td><td>' + rentang(w.senin, w.jumat) + '</td>' + (w.libur ? '<td colspan="2">Libur</td>' : w.tes ? ['mat', 'bi'].map(m => '<td>Tes akhir Paket ' + w.tes + (w.v3[m].length ? '<br>' + sel(w, m) : '') + '</td>').join('') : '<td>' + sel(w, 'mat') + '</td><td>' + sel(w, 'bi') + '</td>') + '<td>' + agendaPekan(w).map(x => x.n + ', ' + rentang(x.a, x.b)).join('<br>') + '</td></tr>').join('') + '</tbody></table>' +
      '<p style="font-size:9.5pt">Setiap materi dilatih bertahap: V1 dan V2 pada minggu itu, V3 pada minggu berikutnya. ' + SUMBER + '</p>' +
      '<div class="ttd"><div>Mengetahui,<br>Kepala Sekolah<div class="r"></div>(....................................)</div><div>&nbsp;<br>Guru Kelas<div class="r"></div><b>' + esc(KELAS.guru) + '</b></div></div></body></html>';
  }
  function cetak() {
    const w = window.open('', '_blank'); if (!w) { alert('Izinkan jendela pop-up untuk membuka dokumen cetak.'); return; }
    w.document.write(dokumen()); w.document.close();
  }
  return { susun, siswa, guru, dokumen, umum, tahapKini, teksWA, hitungMundur, AGENDA, tgl, rentang };
})();
