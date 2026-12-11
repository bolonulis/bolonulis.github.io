/* 📥 Ambil data siswa dari berkas Dapodik (halaman saja; server tidak berubah).
 * Berkas: unduhan "Daftar Peserta Didik" dari Dapodik (daftar_pd-….xlsx). Dibaca di perangkat guru, tidak dikirim ke mana pun.
 * Hasilnya hanya MENGISI TABEL siswa rombel yang sedang dibuka. Tersimpan setelah guru menekan "Simpan daftar siswa"
 * (aksi lama simpanSiswa), jadi semua pemeriksaan server tetap berlaku.
 * Aturan gabung:
 *  - siswa yang sudah ada dicocokkan lewat NISN, bila tidak ada NISN lewat nama; ID siswa lama tetap (nilai tidak hilang);
 *  - isian lama tidak ditimpa, kecuali guru mencentang "Ganti isian yang berbeda";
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
  function gabung(lama, dap, timpa) {
    const daftar = lama.map(s => Object.assign({}, s));
    const dipakai = new Set(), baru = [], diperbarui = [], sama = [], dobel = [];
    const sudahNisn = new Set();
    dap.forEach(d => {
      if (d.nisn && sudahNisn.has(d.nisn)) { dobel.push(d.nama); return; }
      if (d.nisn) sudahNisn.add(d.nisn);
      let i = d.nisn ? daftar.findIndex((s, k) => !dipakai.has(k) && String(s.nisn || '').replace(/\s/g, '') === d.nisn) : -1;
      if (i < 0) i = daftar.findIndex((s, k) => !dipakai.has(k) && kunciNama(s.nama) && kunciNama(s.nama) === kunciNama(d.nama) &&
        (!String(s.nisn || '').trim() || !d.nisn));
      if (i < 0) {
        const s = {}; BIDANG.forEach(b => { if (d[b]) s[b] = d[b]; });
        daftar.push(s); dipakai.add(daftar.length - 1); baru.push(d.nama); return;
      }
      dipakai.add(i);
      const s = daftar[i], ubah = [];
      BIDANG.forEach(b => {
        const v = d[b], ada = String(s[b] == null ? '' : s[b]).trim();
        if (!v || ada === v) return;
        if (ada && !timpa) return;
        if (b === 'nama' && ada && kunciNama(ada) === kunciNama(v)) return; // hanya beda huruf besar/kecil
        s[b] = v; ubah.push(JUDUL_BIDANG[b]);
      });
      (ubah.length ? diperbarui : sama).push(ubah.length ? { nama: s.nama, ubah } : s.nama);
    });
    const tidakAda = daftar.filter((s, k) => !dipakai.has(k)).map(s => s.nama);
    return { daftar, baru, diperbarui, sama, tidakAda, dobel };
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
    st.textContent = '#dpd-jendela{max-width:620px;width:calc(100% - 24px);border:0;border-radius:18px;padding:0;box-shadow:0 20px 60px #0004}' +
      '#dpd-jendela::backdrop{background:#0006}#dpd-jendela .isi{padding:18px 20px;max-height:80vh;overflow:auto}' +
      '#dpd-jendela h3{margin:0 0 6px}#dpd-jendela .kotak{border:1px solid #e5dcc6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fffdf7}' +
      '#dpd-jendela .kotak b.angka{font-size:18px}#dpd-jendela ul{margin:6px 0 0;padding-left:20px;max-height:160px;overflow:auto;font-size:14px}' +
      '#dpd-jendela .baru{border-color:#9fd3a8;background:#f1fbf3}#dpd-jendela .tetap{border-color:#f0c98a;background:#fff8ec}' +
      '#dpd-jendela select{font:inherit;padding:8px 10px;border:1px solid #d9cfb8;border-radius:10px;max-width:100%}' +
      '#dpd-jendela .tombol{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#dpd-jendela .aman{font-size:13px;color:#5b5446}';
    document.head.appendChild(st);
  }
  function jendela() {
    let d = document.getElementById('dpd-jendela');
    if (!d) { gaya(); d = document.createElement('dialog'); d.id = 'dpd-jendela'; document.body.appendChild(d); }
    return d;
  }
  const isiTabel = () => SISWA.filter(s => !barisKosong(s));

  function render() {
    const d = jendela(), pilih = d.querySelector('#dpd-rombel') ? d.querySelector('#dpd-rombel').value : HASIL.pilih;
    const timpa = !!(d.querySelector('#dpd-timpa') && d.querySelector('#dpd-timpa').checked);
    HASIL.pilih = pilih;
    const dap = HASIL.data.siswa.filter(s => s.rombel === pilih);
    const g = gabung(isiTabel(), dap, timpa);
    HASIL.g = g;
    const label = labelRombel(ROMBEL);
    const daftarLi = a => '<ul>' + a.map(x => '<li>' + e(typeof x === 'string' ? x : x.nama + ' (' + x.ubah.join(', ') + ')') + '</li>').join('') + '</ul>';
    d.innerHTML = '<div class="isi"><h3>📥 Data siswa dari Dapodik</h3>' +
      '<p class="aman">🔒 Berkas dibaca di perangkat ini saja. Yang diambil hanya isian tabel siswa (NIK, KK, rekening, dan KIP tidak dibaca).</p>' +
      '<label for="dpd-rombel"><b>Rombel di Dapodik</b> untuk ' + e(label) + ':</label><br>' +
      '<select id="dpd-rombel">' + (pilih ? '' : '<option value="">— pilih rombel —</option>') +
      HASIL.data.rombel.map(r => '<option value="' + e(r.nama) + '"' + (r.nama === pilih ? ' selected' : '') + '>' + e(r.nama || '(tanpa rombel)') + ' · ' + r.jumlah + ' siswa</option>').join('') + '</select>' +
      (pilih ? '<div class="kotak baru"><b class="angka">' + g.baru.length + '</b> siswa baru akan ditambahkan' + (g.baru.length ? daftarLi(g.baru) : '') + '</div>' +
        '<div class="kotak"><b class="angka">' + g.diperbarui.length + '</b> siswa yang sudah ada dilengkapi' + (g.diperbarui.length ? daftarLi(g.diperbarui) : '') +
        (g.sama.length ? '<div class="aman" style="margin-top:6px">' + g.sama.length + ' siswa lain sudah sama, tidak berubah.</div>' : '') + '</div>' +
        '<label style="display:block;margin:6px 0"><input type="checkbox" id="dpd-timpa"' + (timpa ? ' checked' : '') + '> Ganti juga isian yang berbeda dengan Dapodik (bawaan: hanya mengisi kotak yang masih kosong)</label>' +
        (g.tidakAda.length ? '<div class="kotak tetap"><b class="angka">' + g.tidakAda.length + '</b> siswa di tabel tidak ada di rombel Dapodik ini. <b>Tetap di daftar</b> (misalnya siswa pindahan yang belum masuk Dapodik). Hapus sendiri bila memang sudah keluar.' + daftarLi(g.tidakAda) + '</div>' : '') +
        (g.dobel.length ? '<div class="kotak tetap">' + g.dobel.length + ' baris di berkas punya NISN kembar, dilewati: ' + e(g.dobel.join(', ')) + '</div>' : '') +
        (g.daftar.length > 100 ? '<div class="kotak tetap">Jumlah siswa menjadi ' + g.daftar.length + ', padahal satu rombel paling banyak 100. Pilih rombel Dapodik yang benar.</div>' : '')
        : '<p>Pilih rombel Dapodik yang sesuai dengan ' + e(label) + '.</p>') +
      '<div class="tombol"><button class="btn" type="button" id="dpd-pakai"' + (pilih && g.daftar.length <= 100 && (g.baru.length || g.diperbarui.length) ? '' : ' disabled') + '>Masukkan ke tabel</button>' +
      '<button class="btn ghost" type="button" id="dpd-batal">Batal</button></div>' +
      '<p class="aman">Belum tersimpan. Setelah masuk ke tabel, periksa, lalu tekan <b>Simpan daftar siswa</b>.</p></div>';
    d.querySelector('#dpd-rombel').onchange = render;
    const t = d.querySelector('#dpd-timpa'); if (t) t.onchange = render;
    d.querySelector('#dpd-batal').onclick = () => d.close();
    d.querySelector('#dpd-pakai').onclick = pakai;
  }

  function pakai() {
    const g = HASIL.g, d = jendela();
    SISWA = g.daftar;
    if (TARGET && SISWA.length > TARGET) { TARGET = SISWA.length; const t = document.getElementById('s-target'); if (t) t.value = TARGET; }
    isiBarisKosong(TARGET);
    UBAH = true; renderTabel();
    d.close();
    pesan('#s-msg', 'Dari Dapodik: ' + g.baru.length + ' siswa baru, ' + g.diperbarui.length + ' dilengkapi' +
      (g.tidakAda.length ? ', ' + g.tidakAda.length + ' siswa lain tetap di daftar' : '') +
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
