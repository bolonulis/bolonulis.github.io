/* 📥 Ambil data siswa dari berkas Dapodik (halaman saja; server tidak berubah).
 * Berkas: unduhan "Daftar Peserta Didik" dari Dapodik (daftar_pd-….xlsx). Dibaca di perangkat guru, tidak dikirim ke mana pun.
 * Hasilnya hanya MENGISI TABEL siswa rombel yang sedang dibuka. Tersimpan setelah guru menekan "Simpan daftar siswa"
 * (aksi lama simpanSiswa), jadi semua pemeriksaan server tetap berlaku.
 * Aturan gabung:
 *  - siswa yang sudah ada dicocokkan lewat NISN dulu, lalu lewat nama (juga bila NISN di aplikasi berbeda dengan Dapodik,
 *    70.39: ditandai "NISN berbeda"); ID siswa lama tetap (nilai tidak hilang);
 *  - 70.39: setiap perbedaan isian (aplikasi vs Dapodik) tampil sebagai daftar centang. Kotak yang masih kosong
 *    bawaannya dicentang (diisi), isian yang berbeda bawaannya tidak dicentang (tidak ditimpa) sampai guru memilih;
 *  - siswa baru juga bisa dipilih satu per satu (bawaan: semua dicentang);
 *  - siswa di tabel yang tidak ada di berkas (mis. pindahan yang belum masuk Dapodik) TETAP di tabel;
 *  - siswa baru ditambahkan di bawah. Nama panggilan dan seni tidak diambil dari Dapodik.
 * Data yang dibaca hanya kolom yang ada di tabel siswa. NIK, KK, rekening, KIP, dan sejenisnya tidak dibaca. */
(function () {
  const BIDANG = ['nama', 'nis', 'nisn', 'jk', 'agama', 'tempatLahir', 'tanggalLahir', 'ayah', 'ibu', 'wali', 'alamat',
    'pendidikanSebelumnya', 'pekerjaanAyah', 'pekerjaanIbu', 'pekerjaanWali'];
  const JUDUL_BIDANG = { nama: 'nama', nis: 'NIS', nisn: 'NISN', jk: 'L/P', agama: 'agama', tempatLahir: 'tempat lahir', tanggalLahir: 'tanggal lahir',
    ayah: 'nama ayah', ibu: 'nama ibu', wali: 'nama wali', alamat: 'alamat', pendidikanSebelumnya: 'pendidikan sebelumnya',
    pekerjaanAyah: 'pekerjaan ayah', pekerjaanIbu: 'pekerjaan ibu', pekerjaanWali: 'pekerjaan wali' };
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const KOSONG = /^(-+|0|tidak diisi|tidak ada|tidak dapat diterapkan|null)$/i;

  /* Huruf rusak dari Dapodik ("â€“" untuk "–"): dikembalikan bila bisa. */
  function rapikanHuruf(s) {
    s = String(s == null ? '' : s);
    if (/Ã|â€|Â/.test(s)) {
      try { const b = Uint8Array.from([...s].map(c => c.charCodeAt(0) > 255 ? 63 : c.charCodeAt(0))); s = new TextDecoder('utf-8', { fatal: true }).decode(b); }
      catch (e) { s = s.replace(/â€“|â€”/g, '–').replace(/â€™|â€˜/g, "'").replace(/â€œ|â€\u009d/g, '"').replace(/Â/g, ''); }
    }
    return s.replace(/\s+/g, ' ').trim();
  }
  const isi = v => { const t = rapikanHuruf(v); return KOSONG.test(t) ? '' : t; };
  /* Dapodik menulis "Kepercayaan kpd Tuhan YME"; aplikasi memakai ejaan baku "Kepercayaan terhadap Tuhan YME"
     (ejaan singkat itu ditolak saat simpan sebagai agama tidak dikenal). Agama lain dibiarkan apa adanya. */
  const agamaBaku = t => /^(aliran )?kepercayaan\b/i.test(t) || /^penghayat\b/i.test(t) ? 'Kepercayaan terhadap Tuhan YME' : t;

  function teksSel(v) {
    if (v == null) return '';
    if (v instanceof Date) return v;
    if (typeof v === 'object') {
      if (v.richText) return v.richText.map(r => r.text).join('');
      if ('result' in v) return teksSel(v.result);
      if (v.text) return String(v.text);
      return '';
    }
    return v;
  }
  const dua = n => String(n).padStart(2, '0');
  function tanggal(v) {
    if (v instanceof Date && !isNaN(v)) return dua(v.getUTCDate()) + '/' + dua(v.getUTCMonth() + 1) + '/' + v.getUTCFullYear();
    if (typeof v === 'number' && v > 20000 && v < 80000) return tanggal(new Date(Math.round((v - 25569) * 864e5)));
    const t = isi(v), m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    return m ? dua(m[3]) + '/' + dua(m[2]) + '/' + m[1] : t;
  }
  function nisn(v) {
    if (typeof v === 'number') return String(Math.round(v)).padStart(10, '0');
    const t = isi(v).replace(/\s/g, '');
    return /^\d{1,10}$/.test(t) ? t.padStart(10, '0') : t;
  }

  /**
   * Membaca baris lembar (larik larik nilai, kolom mulai 0) menjadi daftar siswa.
   * @returns {{siswa: object[], rombel: string[]}} atau melempar Error dengan pesan untuk guru.
   */
  function bacaBaris(baris) {
    let h = -1;
    for (let r = 0; r < Math.min(baris.length, 25); r++) {
      const sel = (baris[r] || []).map(x => norm(teksSel(x)));
      if (sel.includes('nama') && sel.includes('nisn')) { h = r; break; }
    }
    if (h < 0) throw new Error('Berkas ini bukan unduhan Daftar Peserta Didik dari Dapodik (kolom Nama dan NISN tidak ditemukan).');
    const atas = baris[h] || [], bawah = baris[h + 1] || [];
    const lebar = Math.max(atas.length, bawah.length);
    const kolom = {}; let grup = '';
    for (let c = 0; c < lebar; c++) {
      const a = norm(teksSel(atas[c])), b = norm(teksSel(bawah[c]));
      if (a) grup = a;
      const kunci = b && /^data (ayah|ibu|wali)$/.test(grup) ? grup.replace('data ', '') + ':' + b : (a || '');
      if (kunci && !(kunci in kolom)) kolom[kunci] = c;
      if (!a && !b) grup = '';
    }
    if (!('nama' in kolom)) throw new Error('Kolom Nama tidak ditemukan di berkas Dapodik.');
    const adaSub = ['ayah:nama', 'ibu:nama'].some(k => k in kolom);
    const ambil = (r, k) => (k in kolom ? teksSel(r[kolom[k]]) : '');
    const siswa = [], rombel = {};
    for (let i = h + (adaSub ? 2 : 1); i < baris.length; i++) {
      const r = baris[i] || [], nama = isi(ambil(r, 'nama'));
      if (!nama) continue;
      if (norm(nama) === 'nama') continue;
      const rt = isi(ambil(r, 'rt')), rw = isi(ambil(r, 'rw'));
      const alamat = [isi(ambil(r, 'alamat')), [rt ? 'RT ' + rt : '', rw ? 'RW ' + rw : ''].filter(Boolean).join('/'), isi(ambil(r, 'dusun')),
        isi(ambil(r, 'kelurahan')), isi(ambil(r, 'kecamatan'))].filter(Boolean).join(', ').slice(0, 300);
      const s = {
        nama: nama.slice(0, 100), nis: isi(ambil(r, 'nipd')).replace(/\s/g, ''), nisn: nisn(ambil(r, 'nisn')),
        jk: isi(ambil(r, 'jk')).toUpperCase().slice(0, 1), agama: agamaBaku(isi(ambil(r, 'agama'))),
        tempatLahir: isi(ambil(r, 'tempat lahir')).slice(0, 100), tanggalLahir: tanggal(ambil(r, 'tanggal lahir')),
        ayah: isi(ambil(r, 'ayah:nama')).slice(0, 100), pekerjaanAyah: isi(ambil(r, 'ayah:pekerjaan')).slice(0, 100),
        ibu: isi(ambil(r, 'ibu:nama')).slice(0, 100), pekerjaanIbu: isi(ambil(r, 'ibu:pekerjaan')).slice(0, 100),
        wali: isi(ambil(r, 'wali:nama')).slice(0, 100), pekerjaanWali: isi(ambil(r, 'wali:pekerjaan')).slice(0, 100),
        alamat, pendidikanSebelumnya: isi(ambil(r, 'sekolah asal')).slice(0, 100),
        rombel: isi(ambil(r, 'rombel saat ini'))
      };
      if (s.jk && !/^[LP]$/.test(s.jk)) s.jk = '';
      siswa.push(s);
      rombel[s.rombel] = (rombel[s.rombel] || 0) + 1;
    }
    if (!siswa.length) throw new Error('Tidak ada data siswa di berkas Dapodik ini.');
    return { siswa, rombel: Object.keys(rombel).sort((a, b) => a.localeCompare(b, 'id', { numeric: true })).map(n => ({ nama: n, jumlah: rombel[n] })) };
  }

  /* "Kelas 5 A" → "5A"; dipakai untuk memilih otomatis rombel Dapodik yang sama dengan rombel yang dibuka. */
  const labelPendek = s => String(s || '').toUpperCase().replace(/KELAS|ROMBEL/g, '').replace(/[^0-9A-Z]/g, '');
  function rombelCocok(daftar, rombelDnd) {
    if (!rombelDnd) return '';
    const t = labelPendek(rombelDnd.nama);
    const sama = daftar.find(r => labelPendek(r.nama) === t);
    if (sama) return sama.nama;
    const sekelas = daftar.filter(r => labelPendek(r.nama).replace(/[A-Z]+$/, '') === String(rombelDnd.kelas));
    return sekelas.length === 1 ? sekelas[0].nama : '';
  }

  const kunciNama = s => norm(s).replace(/\s+/g, ' ');
  /**
   * Menggabungkan siswa Dapodik ke daftar siswa tabel. Tidak mengubah larik asli.
   * @returns {{daftar, baru, diperbarui, sama, tidakAda, dobel}}
   */
  const nisnSama = (a, b) => nisn(a) === nisn(b);
  /**
   * Menggabungkan siswa Dapodik ke daftar siswa tabel. Tidak mengubah larik asli.
   * pilih: Set kunci perbedaan yang diambil dari Dapodik ("<baris>|<bidang>"), undefined = bawaan (hanya mengisi kotak kosong).
   * pilihBaru: Set kunci siswa baru ("baru|<urutan>") yang ditambahkan, undefined = semua.
   * @returns {{daftar, baru, diperbarui, sama, tidakAda, dobel, beda, nisnBeda, calonBaru}}
   */
  function gabung(lama, dap, pilih, pilihBaru) {
    const daftar = lama.map(s => Object.assign({}, s));
    const dipakai = new Set(), baru = [], diperbarui = [], sama = [], dobel = [], beda = [], nisnBeda = [], calonBaru = [];
    const sudahNisn = new Set(), antre = [];
    dap.forEach(d => {
      if (d.nisn && sudahNisn.has(d.nisn)) { dobel.push(d.nama); return; }
      if (d.nisn) sudahNisn.add(d.nisn);
      antre.push(d);
    });
    // Tahap 1: NISN sama. Tahap 2: nama sama (NISN kosong di salah satu, atau berbeda → ditandai).
    const pas = new Map();
    antre.forEach(d => {
      if (!d.nisn) return;
      const i = daftar.findIndex((s, k) => !dipakai.has(k) && String(s.nisn || '').trim() && nisnSama(s.nisn, d.nisn));
      if (i >= 0) { dipakai.add(i); pas.set(d, i); }
    });
    antre.forEach(d => {
      if (pas.has(d)) return;
      const i = daftar.findIndex((s, k) => !dipakai.has(k) && kunciNama(s.nama) && kunciNama(s.nama) === kunciNama(d.nama));
      if (i < 0) return;
      dipakai.add(i); pas.set(d, i);
      const lamaNisn = String(daftar[i].nisn || '').trim();
      if (lamaNisn && d.nisn && !nisnSama(lamaNisn, d.nisn)) nisnBeda.push({ nama: daftar[i].nama, lama: lamaNisn, baru: d.nisn });
    });
    antre.forEach((d, urut) => {
      if (!pas.has(d)) {
        const kunci = 'baru|' + urut;
        calonBaru.push({ kunci, nama: d.nama, nisn: d.nisn });
        if (pilihBaru && !pilihBaru.has(kunci)) return;
        const s = {}; BIDANG.forEach(b => { if (d[b]) s[b] = d[b]; });
        daftar.push(s); dipakai.add(daftar.length - 1); baru.push(d.nama);
        return;
      }
      const i = pas.get(d), s = daftar[i], namaAwal = s.nama, ubah = [];
      BIDANG.forEach(b => {
        const v = d[b], ada = String(s[b] == null ? '' : s[b]).trim();
        if (!v || ada === v) return;
        if (b === 'nama' && ada && kunciNama(ada) === kunciNama(v)) return; // hanya beda huruf besar/kecil
        if (b === 'nisn' && ada && nisnSama(ada, v)) return;               // hanya beda nol di depan
        const kunci = i + '|' + b, kosong = !ada;
        const ambil = pilih ? pilih.has(kunci) : kosong;
        beda.push({ kunci, nama: namaAwal, bidang: b, judul: JUDUL_BIDANG[b], lama: ada, baru: v, kosong, ambil });
        if (ambil) { s[b] = v; ubah.push(JUDUL_BIDANG[b]); }
      });
      (ubah.length ? diperbarui : sama).push(ubah.length ? { nama: s.nama, ubah } : s.nama);
    });
    const tidakAda = daftar.filter((s, k) => !dipakai.has(k)).map(s => s.nama);
    return { daftar, baru, diperbarui, sama, tidakAda, dobel, beda, nisnBeda, calonBaru };
  }

  async function bacaBerkas(berkas) {
    if (!/\.xlsx$/i.test(berkas.name)) throw new Error('Pilih berkas Excel (.xlsx) hasil unduhan Daftar Peserta Didik dari Dapodik.');
    await muatPustaka('ExcelJS');
    const wb = new ExcelJS.Workbook();
    try { await wb.xlsx.load(await berkas.arrayBuffer()); }
    catch (e) { throw new Error('Berkas tidak bisa dibuka. Pastikan berkas .xlsx asli dari Dapodik (bukan hasil foto atau PDF).'); }
    let terakhir = null;
    for (const ws of wb.worksheets) {
      const baris = [];
      ws.eachRow({ includeEmpty: true }, (row, n) => { baris[n - 1] = (row.values || []).slice(1); });
      try { return bacaBaris(baris); } catch (e) { terakhir = e; }
    }
    throw terakhir || new Error('Berkas kosong.');
  }

  /* ---------- tampilan ---------- */
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let HASIL = null;
  function gaya() {
    if (document.getElementById('dpd-gaya')) return;
    const st = document.createElement('style'); st.id = 'dpd-gaya';
    st.textContent = '#dpd-jendela{max-width:720px;width:calc(100% - 24px);border:0;border-radius:18px;padding:0;box-shadow:0 20px 60px #0004}' +
      '#dpd-jendela::backdrop{background:#0006}#dpd-jendela .isi{padding:18px 20px;max-height:80vh;overflow:auto}' +
      '#dpd-jendela h3{margin:0 0 6px}#dpd-jendela .kotak{border:1px solid #e5dcc6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fffdf7}' +
      '#dpd-jendela .kotak b.angka{font-size:18px}#dpd-jendela ul{margin:6px 0 0;padding-left:20px;max-height:160px;overflow:auto;font-size:14px}' +
      '#dpd-jendela .baru{border-color:#9fd3a8;background:#f1fbf3}#dpd-jendela .tetap{border-color:#f0c98a;background:#fff8ec}' +
      '#dpd-jendela select{font:inherit;padding:8px 10px;border:1px solid #d9cfb8;border-radius:10px;max-width:100%}' +
      '#dpd-jendela .tombol{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#dpd-jendela .aman{font-size:13px;color:#5b5446}' +
      '#dpd-jendela .bd-siswa{margin:6px 0 8px;max-height:none}#dpd-jendela .bd-siswa > b{display:block;font-size:14px;margin:8px 0 2px}' +
      '#dpd-jendela label.bd{display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap;font-size:13.5px;padding:4px 6px;border-radius:8px;margin:2px 0;cursor:pointer}' +
      '#dpd-jendela label.bd:hover{background:#f6f0e2}#dpd-jendela label.bd input{margin-top:2px;width:17px;height:17px;flex:none}' +
      '#dpd-jendela .bd-judul{font-weight:700}#dpd-jendela .bd-lama{color:#8a2b2b;text-decoration:line-through}#dpd-jendela .bd-kosong .bd-lama{text-decoration:none;color:#8a8170}' +
      '#dpd-jendela .bd-baru{color:#1d6b33;font-weight:700}#dpd-jendela .bd-nisn{background:#fff3e0}';
    document.head.appendChild(st);
  }
  function jendela() {
    let d = document.getElementById('dpd-jendela');
    if (!d) { gaya(); d = document.createElement('dialog'); d.id = 'dpd-jendela'; document.body.appendChild(d); }
    return d;
  }
  const isiTabel = () => SISWA.filter(s => !barisKosong(s));

  function render(gantiRombel) {
    const d = jendela(), pilih = d.querySelector('#dpd-rombel') ? d.querySelector('#dpd-rombel').value : HASIL.pilih;
    if (gantiRombel || pilih !== HASIL.pilih) { HASIL.cek = undefined; HASIL.cekBaru = undefined; }
    HASIL.pilih = pilih;
    const dap = HASIL.data.siswa.filter(s => s.rombel === pilih);
    const g = gabung(isiTabel(), dap, HASIL.cek, HASIL.cekBaru);
    HASIL.g = g;
    if (!HASIL.cek) HASIL.cek = new Set(g.beda.filter(x => x.ambil).map(x => x.kunci));
    if (!HASIL.cekBaru) HASIL.cekBaru = new Set(g.calonBaru.map(x => x.kunci));
    const label = labelRombel(ROMBEL);
    const daftarLi = a => '<ul>' + a.map(x => '<li>' + e(typeof x === 'string' ? x : x.nama + ' (' + x.ubah.join(', ') + ')') + '</li>').join('') + '</ul>';
    const tampilNilai = v => v ? e(v) : '<i>(kosong)</i>';
    // daftar centang perbedaan, dikelompokkan per siswa
    const perSiswa = {};
    g.beda.forEach(x => { (perSiswa[x.nama] = perSiswa[x.nama] || []).push(x); });
    const nBeda = g.beda.filter(x => !x.kosong).length, nKosong = g.beda.filter(x => x.kosong).length;
    const daftarBeda = Object.keys(perSiswa).map(n => '<div class="bd-siswa"><b>' + e(n) + '</b>' +
      perSiswa[n].map(x => '<label class="bd' + (x.kosong ? ' bd-kosong' : '') + (x.bidang === 'nisn' && !x.kosong ? ' bd-nisn' : '') + '"><input type="checkbox" data-kunci="' + e(x.kunci) + '"' + (HASIL.cek.has(x.kunci) ? ' checked' : '') + '> ' +
        '<span class="bd-judul">' + e(x.judul) + ':</span> <span class="bd-lama">' + tampilNilai(x.lama) + '</span> → <span class="bd-baru">' + e(x.baru) + '</span></label>').join('') + '</div>').join('');
    d.innerHTML = '<div class="isi"><h3>📥 Data siswa dari Dapodik</h3>' +
      '<p class="aman">🔒 Berkas dibaca di perangkat ini saja. Yang diambil hanya isian tabel siswa (NIK, KK, rekening, dan KIP tidak dibaca).</p>' +
      '<label for="dpd-rombel"><b>Rombel di Dapodik</b> untuk ' + e(label) + ':</label><br>' +
      '<select id="dpd-rombel">' + (pilih ? '' : '<option value="">— pilih rombel —</option>') +
      HASIL.data.rombel.map(r => '<option value="' + e(r.nama) + '"' + (r.nama === pilih ? ' selected' : '') + '>' + e(r.nama || '(tanpa rombel)') + ' · ' + r.jumlah + ' siswa</option>').join('') + '</select>' +
      (pilih ?
        (g.nisnBeda.length ? '<div class="kotak tetap">⚠️ <b>' + g.nisnBeda.length + ' siswa NISN-nya berbeda</b> dengan Dapodik, tetapi namanya sama, jadi dianggap siswa yang sama (nilainya tetap). ' +
          'Periksa NISN mana yang benar, lalu centang di daftar bawah bila NISN Dapodik yang dipakai.' +
          '<ul>' + g.nisnBeda.map(x => '<li>' + e(x.nama) + ': aplikasi <b>' + e(x.lama) + '</b>, Dapodik <b>' + e(x.baru) + '</b></li>').join('') + '</ul></div>' : '') +
        '<div class="kotak baru"><b class="angka">' + g.calonBaru.length + '</b> siswa baru akan ditambahkan' +
          (g.calonBaru.length ? '<div class="bd-siswa">' + g.calonBaru.map(x => '<label class="bd"><input type="checkbox" data-baru="' + e(x.kunci) + '"' + (HASIL.cekBaru.has(x.kunci) ? ' checked' : '') + '> ' + e(x.nama) + (x.nisn ? ' <span class="aman">· NISN ' + e(x.nisn) + '</span>' : '') + '</label>').join('') + '</div>' : '') + '</div>' +
        '<div class="kotak"><b class="angka">' + Object.keys(perSiswa).length + '</b> siswa yang sudah ada dilengkapi atau berbeda dengan Dapodik' +
          (g.beda.length ? '<div class="aman" style="margin:6px 0">Centang data yang ingin diambil dari Dapodik. ' + (nKosong ? nKosong + ' kotak yang masih kosong sudah dicentang. ' : '') +
            (nBeda ? nBeda + ' isian berbeda belum dicentang (data di aplikasi tetap).' : '') + '</div>' +
            '<div class="tombol" style="margin:4px 0 6px"><button class="btn ghost small" type="button" id="dpd-semua">Centang semua</button><button class="btn ghost small" type="button" id="dpd-kosongkan">Hapus semua centang</button></div>' +
            daftarBeda : '') +
          (g.sama.length && !g.beda.length ? '<div class="aman" style="margin-top:6px">Semua siswa yang sudah ada sama dengan Dapodik.</div>' : '') +
          (g.sama.length && g.beda.length ? '<div class="aman" style="margin-top:6px">' + g.sama.length + ' siswa lain sudah sama, tidak berubah.</div>' : '') + '</div>' +
        (g.tidakAda.length ? '<div class="kotak tetap"><b class="angka">' + g.tidakAda.length + '</b> siswa di tabel tidak ada di rombel Dapodik ini. <b>Tetap di daftar</b> (misalnya siswa pindahan yang belum masuk Dapodik). Hapus sendiri bila memang sudah keluar.' + daftarLi(g.tidakAda) + '</div>' : '') +
        (g.dobel.length ? '<div class="kotak tetap">' + g.dobel.length + ' baris di berkas punya NISN kembar, dilewati: ' + e(g.dobel.join(', ')) + '</div>' : '') +
        (g.daftar.length > 100 ? '<div class="kotak tetap">Jumlah siswa menjadi ' + g.daftar.length + ', padahal satu rombel paling banyak 100. Pilih rombel Dapodik yang benar.</div>' : '')
        : '<p>Pilih rombel Dapodik yang sesuai dengan ' + e(label) + '.</p>') +
      '<div class="tombol"><button class="btn" type="button" id="dpd-pakai">Masukkan ke tabel</button>' +
      '<button class="btn ghost" type="button" id="dpd-batal">Batal</button></div>' +
      '<p class="aman">Belum tersimpan. Setelah masuk ke tabel, periksa, lalu tekan <b>Simpan daftar siswa</b>.</p></div>';
    const tombolPakai = () => {
      const h = gabung(isiTabel(), dap, HASIL.cek, HASIL.cekBaru);
      HASIL.g = h;
      d.querySelector('#dpd-pakai').disabled = !(pilih && h.daftar.length <= 100 && (h.baru.length || h.diperbarui.length));
    };
    d.querySelector('#dpd-rombel').onchange = () => render(true);
    d.querySelectorAll('input[data-kunci]').forEach(c => { c.onchange = () => { c.checked ? HASIL.cek.add(c.dataset.kunci) : HASIL.cek.delete(c.dataset.kunci); tombolPakai(); }; });
    d.querySelectorAll('input[data-baru]').forEach(c => { c.onchange = () => { c.checked ? HASIL.cekBaru.add(c.dataset.baru) : HASIL.cekBaru.delete(c.dataset.baru); tombolPakai(); }; });
    const semua = on => { d.querySelectorAll('input[data-kunci]').forEach(c => { c.checked = on; on ? HASIL.cek.add(c.dataset.kunci) : HASIL.cek.delete(c.dataset.kunci); }); tombolPakai(); };
    const bs = d.querySelector('#dpd-semua'); if (bs) bs.onclick = () => semua(true);
    const bk = d.querySelector('#dpd-kosongkan'); if (bk) bk.onclick = () => semua(false);
    d.querySelector('#dpd-batal').onclick = () => d.close();
    d.querySelector('#dpd-pakai').onclick = pakai;
    tombolPakai();
  }

  function pakai() {
    const d = jendela(), g = HASIL.g;
    SISWA = g.daftar;
    if (TARGET && SISWA.length > TARGET) { TARGET = SISWA.length; const t = document.getElementById('s-target'); if (t) t.value = TARGET; }
    isiBarisKosong(TARGET);
    UBAH = true; renderTabel();
    d.close();
    pesan('#s-msg', 'Dari Dapodik: ' + g.baru.length + ' siswa baru, ' + g.diperbarui.length + ' dilengkapi' +
      (g.tidakAda.length ? ', ' + g.tidakAda.length + ' siswa lain tetap di daftar' : '') +
      (g.nisnBeda.length ? ', ' + g.nisnBeda.length + ' NISN berbeda (periksa)' : '') +
      '. Periksa tabel, isi Seni Pilihan bila perlu, lalu tekan Simpan daftar siswa.', true);
  }

  async function mulai(berkas) {
    try {
      pesan('#s-msg', 'Membaca berkas Dapodik…', true);
      const data = await bacaBerkas(berkas);
      HASIL = { data, pilih: rombelCocok(data.rombel, ROMBEL) };
      const d = jendela(); d.innerHTML = '';
      render();
      if (!d.open) d.showModal();
      pesan('#s-msg', '', true);
    } catch (err) {
      pesan('#s-msg', err.message || 'Berkas tidak bisa dibaca.', false);
    }
  }

  /* Tanda BARU: hilang setelah tombol dipakai sekali di perangkat ini, atau setelah 19 Des 2026. */
  const KUNCI_BARU = 'baru-dapodik-1';
  function tandaBaru() {
    let lihat = false; try { lihat = localStorage.getItem(KUNCI_BARU) === '1'; } catch (x) { /* abaikan */ }
    if (lihat || Date.now() > Date.UTC(2026, 11, 19, 17)) document.querySelectorAll('.baru-dpd').forEach(el => el.remove());
  }
  function sudahDipakai() { try { localStorage.setItem(KUNCI_BARU, '1'); } catch (x) { /* abaikan */ } }
  function gayaBaru() {
    const st = document.createElement('style');
    st.textContent = '.baru-dpd{display:inline-block;background:#d71f2b;color:#fff;font-size:11px;font-weight:800;letter-spacing:.5px;padding:1px 7px;border-radius:999px;margin-left:6px;vertical-align:middle}' +
      '.tile{position:relative}.tile .baru-ubin{position:absolute;top:-9px;left:14px;margin:0;font-size:10px;color:#fff!important;line-height:1.6;width:auto;box-shadow:0 2px 6px #0003}#rb-dapodik b:first-child{display:block;margin-bottom:4px}';
    document.head.appendChild(st);
  }
  function pasang() {
    const b = document.getElementById('s-dapodik'), f = document.getElementById('s-dapodik-berkas');
    if (!b || !f) return;
    gayaBaru(); tandaBaru();
    b.addEventListener('click', () => { sudahDipakai(); f.value = ''; f.click(); });
    const m = document.getElementById('rb-dapodik-mulai');
    if (m) m.addEventListener('click', () => {
      const daftar = (typeof DATA !== 'undefined' && DATA && DATA.rombel) || [];
      if (!daftar.length) return pesan('#rb-msg', 'Tambah rombel dulu (tombol + Tambah rombel di bawah), lalu isi siswanya dari Dapodik.', false);
      const r = daftar.find(x => !x.jumlah) || daftar[0];
      bukaSiswa(r.id).then(() => pesan('#s-msg', 'Klik 📥 Ambil dari berkas Dapodik, lalu pilih berkas Daftar Peserta Didik.', true));
    });
    f.addEventListener('change', () => { if (f.files[0]) mulai(f.files[0]); });
  }
  if (typeof document !== 'undefined') pasang();
  window.DAPODIK = { bacaBaris, gabung, rombelCocok, rapikanHuruf, tanggal, nisn };
})();
