// Formulir pesanan 4 langkah (halaman guru dan halaman Admin). Tanpa pustaka luar. Butuh aturan.js (AturanJP).
// Pola pembelian (pemilik 20 Des 2026): Langkah 1 Pilih paket (guru apa, kelas, semester, mapel + simulasi harga)
// -> Langkah 2 Jadwal pelajaran (JP menurut Permendikdasmen 13/2025) -> Langkah 3 Data sekolah & guru (WA wajib)
// -> Langkah 4 Periksa & setuju bayar. Sesudah terkirim, halaman menampilkan QRIS dan tombol WA Admin.
var Formulir = (function () {
  var A = window.AturanJP, S = A.struktur, HARI = A.HARI, ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  function el(tag, atr, anak) {
    var e = document.createElement(tag);
    Object.keys(atr || {}).forEach(function (k) { if (k === 'teks') e.textContent = atr[k]; else e.setAttribute(k, atr[k]); });
    (anak || []).forEach(function (a) { if (a != null) e.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); });
    return e;
  }
  function pilihan(nilai, kosong) {
    return (kosong ? [el('option', { value: '', teks: kosong })] : []).concat(nilai.map(function (v) { return el('option', { value: String(v[0]), teks: v[1] }); }));
  }
  function baris(label, input, bantu) {
    return el('label', { class: 'isian' }, [el('span', { class: 'label', teks: label.replace(/ \*$/, '\u00A0*') }), input].concat(bantu ? [el('small', { teks: bantu })] : []));
  }
  function daftarMasalah(wadah, masalah, judul) {
    wadah.innerHTML = '';
    if (!masalah.length) return;
    var ul = el('ul');
    masalah.forEach(function (x) { ul.appendChild(el('li', { teks: x })); });
    wadah.appendChild(el('div', { class: 'pesan buruk' }, [el('p', { teks: judul }), ul]));
    wadah.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /**
   * Pasang formulir. katalog = { mapel: [{kode, judul, kelas, struktur, semester: [siap]}], harga }.
   * opsi.saatLangkah(n) dipanggil setiap pindah langkah (halaman menampilkan tombol Kirim di langkah 4).
   * Kembalikan { ambil(), langkah() }.
   */
  function pasang(wadah, katalog, opsi) {
    opsi = opsi || {};
    wadah.innerHTML = '';
    var f = {}, langkahKini = 1;
    var penanda = el('p', { class: 'penanda' });
    if (katalog.pesananDibuka === false) wadah.appendChild(el('p', { class: 'pesan', id: 'tutupPesanan', teks: 'Pemesanan sedang ditutup sementara. Kakak tetap boleh melihat daftar paket.' }));
    if (katalog.pengumuman) wadah.appendChild(el('p', { class: 'pesan', id: 'pengumuman', teks: '📢 ' + katalog.pengumuman }));
    wadah.appendChild(penanda);

    // Bentuk berkas (pemilik 25 Des 2026): PDF dulu, Word menyusul dengan harga 2 kali PDF.
    var BENTUK = katalog.bentuk || [{ kode: 'pdf', nama: 'PDF', harga: Number(katalog.harga) || 0, buka: true }, { kode: 'word', nama: 'Word', harga: 2 * (Number(katalog.harga) || 0), buka: false }];
    var KET_BENTUK = { pdf: 'Siap cetak. Tampilannya sama di semua laptop dan HP. Isinya tidak bisa diubah sendiri.', word: 'Isinya bisa Kakak ubah sendiri.' };
    var rp = function (n) { return 'Rp' + Number(n).toLocaleString('id-ID'); };

    /** 'YYYY-MM-DD' -> ' sampai 31 Januari 2027'. */
    var sampaiPromo = (function (t) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t || ''); return m ? ' sampai ' + Number(m[3]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][m[2] - 1] + ' ' + m[1] : ''; })(katalog.promoSampai);

    /* ---------- Langkah 1: pilih paket (guru apa, kelas, semester, mapel, bentuk berkas, simulasi harga) ---------- */
    f.bentuk = {};
    var kotakBentuk = el('fieldset', {}, [el('legend', { teks: 'Bentuk berkas' })].concat(BENTUK.map(function (b) {
      var r = el('input', { type: 'radio', name: 'bentuk', value: b.kode }); f.bentuk[b.kode] = r;
      if (b.buka) { if (b.kode === 'pdf') r.checked = true; r.onchange = function () { tulisHargaIsi(); hitungHarga(); }; } else r.disabled = true;
      return el('label', { class: 'pilih' + (b.buka ? '' : ' mati') }, [r, ' ', el('strong', { teks: b.nama + (b.harga ? ' — ' : '') }), b.normal ? el('s', { class: 'coret', teks: rp(b.normal) }) : '', b.normal ? ' ' : '', b.harga ? el('strong', { teks: rp(b.harga) }) : '', b.normal ? el('span', { class: 'promo', teks: 'promo' + sampaiPromo }) : '', b.buka ? '' : el('span', { class: 'segera', teks: 'segera hadir' }), el('span', { class: 'bantu ketBentuk', teks: KET_BENTUK[b.kode] })]);
    })).concat([el('p', { class: 'bantu', teks: 'Harga untuk satu paket lengkap, satu semester. Pembeli PDF bisa beralih ke Word dengan menambah selisih harganya' + (BENTUK.every(function (b) { return b.buka; }) ? '.' : ', sesudah Word dibuka.') })]));
    function bentukDipilih() { return BENTUK.filter(function (b) { return f.bentuk[b.kode].checked; })[0]; }
    /* Isi paket (pemilik 2 Jan 2027): lengkap, hanya RPP, atau hanya perangkat tanpa RPP. Harganya bagian dari harga bentuk berkas (A.ISI_PAKET). */
    var KET_ISI = { lengkap: 'RPP dan semua perangkatnya. Paling hemat.', rpp: 'RPP dengan lembar kerja murid, soal sumatif, dan kuncinya.', perangkat: 'Jadwal, ATP, Prota dan Promes, Jurnal Mengajar, dan Program Evaluasi.' }, hargaIsiEl = {};
    f.isi = {};
    var kotakIsi = el('fieldset', { id: 'kotakIsi' }, [el('legend', { teks: 'Isi paket' })].concat(Object.keys(A.ISI_PAKET).map(function (i) {
      var r = el('input', { type: 'radio', name: 'isi', value: i }); f.isi[i] = r; r.checked = i === 'lengkap'; r.onchange = function () { isiPaket(); }; hargaIsiEl[i] = el('span', { class: 'ketBentuk' });
      return el('label', { class: 'pilih' }, [r, ' ', el('strong', { teks: A.ISI_PAKET[i].nama }), hargaIsiEl[i], el('span', { class: 'bantu ketBentuk', teks: KET_ISI[i] })]);
    })).concat([el('p', { class: 'bantu', teks: 'Harga per mapel (guru mata pelajaran: per kelas) untuk satu semester.' })]));
    function isiDipilih() { return Object.keys(f.isi).filter(function (i) { return f.isi[i].checked; })[0]; }
    function tulisHargaIsi() { var b = bentukDipilih(); Object.keys(hargaIsiEl).forEach(function (i) { hargaIsiEl[i].innerHTML = ''; if (!b.harga) return;
      [b.normal ? el('s', { class: 'coret', teks: rp(A.hargaIsi(b.normal, i)) }) : '', b.normal ? ' ' : '', el('strong', { teks: rp(A.hargaIsi(b.harga, i)) })].forEach(function (x) { hargaIsiEl[i].appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); }); }
    tulisHargaIsi();
    /* Excel Pengolah Nilai (pemilik 26 Des 2026): dijual terpisah, ditawarkan sesudah paket dipilih, tidak ada yang tercentang lebih dulu. */
    var EX = katalog.excel && katalog.excel.buka ? katalog.excel : null;
    f.excel = { ya: el('input', { type: 'radio', name: 'excel', value: 'ya' }), tidak: el('input', { type: 'radio', name: 'excel', value: 'tidak' }) };
    var ketExcel = el('p'), kotakExcel = el('fieldset', { id: 'kotakExcel', hidden: '' });
    if (EX) {
      [el('legend', { teks: 'Butuh bantuan mengolah nilai?' }), ketExcel,
        el('ul', { class: 'ceklis' }, ['Skor sudah terisi penuh, Kakak cukup mengubah jawaban yang salah', 'Nilai setiap TP dihitung otomatis', 'Analisis soal: mana yang sudah dikuasai dan mana yang perlu diajarkan ulang',
          'Daftar murid untuk perbaikan dan pengayaan', 'Nilai praktik lengkap dengan rubriknya', 'Rekap nilai per TP, siap dipindahkan ke e-Rapor'].map(function (t) { return el('li', { teks: t }); })),
        el('a', { href: 'contoh-excel.jpg?v=1', target: '_blank', rel: 'noopener' }, [el('img', { class: 'contohExcel', src: 'contoh-excel.jpg?v=1', alt: 'Contoh lembar nilai dan analisis soal di Excel', width: 1240, height: 861 })]),
        el('p', { class: 'bantu', teks: 'Ketuk gambar untuk memperbesar. Contoh memakai nama murid buatan. File dibuka di laptop dengan Microsoft Excel, bukan di HP. File ini alat bantu guru, bukan aplikasi resmi Kementerian.' }),
        el('p', {}, ['Harga satu file untuk satu semester: ', EX.normal ? el('s', { class: 'coret', teks: rp(EX.normal) }) : '', ' ', el('strong', { teks: rp(EX.harga) }), EX.normal ? el('span', { class: 'promo', teks: 'promo' + sampaiPromo }) : '']),
        el('label', { class: 'pilih' }, [f.excel.ya, ' Ya, tambahkan']), el('label', { class: 'pilih' }, [f.excel.tidak, ' Tidak, cukup perangkatnya'])].forEach(function (x) { kotakExcel.appendChild(x); });
      f.excel.ya.onchange = f.excel.tidak.onchange = function () { hitungHarga(); };
    }
    function pakaiExcel() { return !!EX && isiDipilih() === 'lengkap' && f.excel.ya.checked; } // Excel hanya untuk paket lengkap
    var guruKelas = el('input', { type: 'radio', name: 'jenisGuru', value: 'kelas', id: 'guruKelas' });
    var guruAgama = el('input', { type: 'radio', name: 'jenisGuru', value: 'agama', id: 'guruAgama' });
    var guruPjok = el('input', { type: 'radio', name: 'jenisGuru', value: 'pjok', id: 'guruPjok' }); // PJOK dan Bahasa Inggris dibuka 27 Des 2026
    var guruBing = el('input', { type: 'radio', name: 'jenisGuru', value: 'bing', id: 'guruBing' });
    f.kelas = el('select', { name: 'kelas' }, pilihan([1, 2, 3, 4, 5, 6].map(function (k) { return [k, 'Kelas ' + ROMAWI[k]]; }), 'Pilih kelas'));
    var smtCek = { 1: el('input', { type: 'checkbox', class: 'pilihSemester', value: '1' }), 2: el('input', { type: 'checkbox', class: 'pilihSemester', value: '2' }) };
    var daftarPaket = el('div'), simulasi = el('div', { class: 'simulasi', 'aria-live': 'polite' }), masalah0 = el('div'), paketCek = {};
    var lanjut0 = el('button', { type: 'button', id: 'lanjut0', teks: 'Lanjut: Jadwal Pelajaran ▶' });
    f.agama = el('select', { name: 'agama' }, pilihan(A.AGAMA.map(function (a) { return [a, A.namaAgama(a)]; }), 'Pilih agama yang diajarkan'));
    var barisAgama = baris('Agama yang diajarkan *', f.agama), barisKelas = baris('Kelas yang diajar *', f.kelas), judulPaket = el('legend', { teks: 'Pilih mata pelajaran' });
    barisAgama.hidden = true;
    /** Kelas yang dipilih: [k]; guru mapel (agama, PJOK, Bahasa Inggris) boleh beberapa atau semua kelas (pemilik 25 Des 2026). */
    function kelasDipilih() { return guruMapel() ? paketDipilih().map(function (k) { return paketCek[k].kelas; }) : Number(f.kelas.value) ? [Number(f.kelas.value)] : []; }
    function jenisGuru() { return guruAgama.checked ? 'agama' : guruPjok.checked ? 'pjok' : guruBing.checked ? 'bing' : 'kelas'; }
    function guruMapel() { return A.guruMapel(jenisGuru()); }
    /** Kelas yang punya mapel ini: PJOK dan agama I–VI, Bahasa Inggris III–VI. */
    function kelasMapel() { return A.GURU_MAPEL[jenisGuru()].kelas; }
    /* Pembeli lama (pemilik 29 Des 2026): kode pesanan + PIN unduh mengisi data sekolah dan jadwal; guru tinggal memilih semester dan mapel. */
    var lamaKode = el('input', { id: 'lamaKode', autocomplete: 'off', autocapitalize: 'characters', maxlength: 30, placeholder: 'mis. RSC-261220-AB12' }), lamaPin = el('input', { id: 'lamaPin', inputmode: 'numeric', autocomplete: 'off', maxlength: 6 });
    var lamaTombol = el('button', { type: 'button', id: 'lamaIsi', teks: 'Isi dengan data lama' }), lamaKabar = el('div', { id: 'lamaKabar', 'aria-live': 'polite' });
    var kotakLama = el('details', { class: 'dataLama', id: 'dataLama' }, [el('summary', { teks: '📂 Pernah pesan? Pakai data lama' }),
      el('p', { class: 'bantu', teks: 'Data sekolah dan jadwal terisi sendiri dari pesanan Kakak sebelumnya. Kode pesanan dan PIN ada di pesan WA "siap diunduh" dari Admin.' }),
      baris('Kode pesanan lama', lamaKode), baris('PIN unduh (6 angka)', lamaPin), lamaTombol, lamaKabar]);
    lamaTombol.onclick = function () {
      var kode = lamaKode.value.trim().toUpperCase(), pin = lamaPin.value.replace(/\s/g, ''), kabar = function (baik, t) { lamaKabar.innerHTML = ''; lamaKabar.appendChild(el('p', { class: 'pesan ' + (baik ? 'baik' : 'buruk'), teks: t })); };
      if (!kode || !/^\d{6}$/.test(pin)) { kabar(false, 'Isi kode pesanan dan PIN 6 angka.'); return; }
      lamaTombol.disabled = true; lamaTombol.textContent = 'Mengambil data…';
      panggilServer({ aksi: 'dataLama', kode: kode, pin: pin }).then(function (r) { kabar(r.ok, r.ok ? isiDataLama(r.data) : r.pesan); })
        .catch(function () { kabar(false, 'Data belum bisa diambil. Coba sekali lagi.'); })
        .then(function () { lamaTombol.disabled = false; lamaTombol.textContent = 'Isi dengan data lama'; });
    };
    var ketSemester = el('p', { class: 'ketSemester', id: 'ketSemester', hidden: '' });
    var L0 = el('section', { class: 'langkah', 'data-langkah': '1' }, [
      kotakLama,
      el('fieldset', {}, [el('legend', { teks: 'Kakak guru apa?' }),
        el('label', { class: 'pilih' }, [guruKelas, ' Guru Kelas']),
        el('label', { class: 'pilih' }, [guruAgama, ' Guru Pendidikan Agama']),
        el('label', { class: 'pilih' }, [guruPjok, ' Guru PJOK']),
        el('label', { class: 'pilih' }, [guruBing, ' Guru Bahasa Inggris'])]),
      el('fieldset', {}, [el('legend', { teks: 'Kelas dan semester' }), barisAgama, barisKelas,
        el('div', { class: 'isian' }, [el('span', { class: 'label', teks: 'Semester * (boleh keduanya)' }), ketSemester,
          el('label', { class: 'centang' }, [smtCek[1], ' Semester 1 (Juli–Desember)']), el('label', { class: 'centang' }, [smtCek[2], ' Semester 2 (Januari–Juni)'])])]),
      el('fieldset', {}, [judulPaket, daftarPaket]), kotakIsi, kotakBentuk, kotakExcel,
      simulasi, masalah0, lanjut0]);
    guruKelas.checked = true;

    /** Mapel yang sudah dibayar menurut data lama: { kode: [semester] }. Kosong untuk pembeli baru. */
    var dimiliki = {}, bagian = null, adaPdf = '', pesanUlang = el('input', { type: 'checkbox', id: 'pesanUlang' }), adaMilik = false;
    pesanUlang.onchange = function () { isiPaket(); };
    function punyaBagian(kode, i, x) { return ((bagian ? (bagian[kode] || {})[i] : dimiliki[kode]) || []).indexOf(x) >= 0; }
    function sudahPunya(kode) { return pesanUlang.checked ? [] : semesterDipilih().filter(function (x) { return ['rpp', 'perangkat'].some(function (i) { return A.isiBertindih(isiDipilih(), i) && punyaBagian(kode, i, x); }); }); }
    /** '' bila yang dimiliki lengkap; selain itu menyebut bagiannya, supaya guru tahu ia bisa memesan bagian yang lain. */
    function sebutBagian(kode, smt) { var r = smt.some(function (x) { return punyaBagian(kode, 'rpp', x); }), q = smt.some(function (x) { return punyaBagian(kode, 'perangkat', x); }); return r && q ? '' : r ? 'RPP ' : 'perangkat '; }
    function semesterDipilih() { return [1, 2].filter(function (x) { return smtCek[x].checked; }); }
    function paketDipilih() { return Object.keys(paketCek).filter(function (k) { return paketCek[k].cek.checked && !paketCek[k].cek.disabled; }); }
    /** Buka/tutup diatur dari Pusat Kendali (katalog.mapel[].buka, 25 Des 2026). Daftar ini hanya dipakai bila server lama belum mengirimnya. */
    var DITUTUP = ['ipas', 'pp', 'pjok', 'mtk', 'bin', 'bing', 'kka', 'seni', 'agama', 'jawa'];
    /** Tema sampul (pemilik 22 Des 2026: guru memilih sendiri; semua berlatar terang supaya hemat tinta). */
    var TEMA_SAMPUL = [
      ['Tanpa hiasan', [['polos', 'Tanpa sampul warna']]],
      ['Bernuansa alam dan klasik', [['kopi', 'Gunung dan Kopi'], ['batik', 'Batik Klasik'], ['telaga', 'Memancing di Telaga'], ['kayu', 'Papan Kayu'], ['navy', 'Biru Navy']]],
      ['Lembut dan berbunga', [['mawar', 'Mawar Pastel'], ['lavender', 'Kebun Lavender'], ['teh', 'Teh Sore dan Renda'], ['hijau', 'Hijau Daun']]],
      ['Muda dan ceria', [['retro', 'Retro Ceria'], ['tempel', 'Buku Tempel'], ['piksel', 'Gim Piksel'], ['gradasi', 'Gradasi Kekinian'], ['biru', 'Biru Ceria']]]];
    function namaTema(k) { var n = ''; TEMA_SAMPUL.forEach(function (g) { g[1].forEach(function (t) { if (t[0] === k) n = t[1]; }); }); return n; }
    f.tema = {};
    /** Semua mapel kelas ditampilkan; yang belum siap abu-abu "segera hadir" (pemilik 20 Des 2026, 4A). */
    function isiPaket() {
      var lama = {}; Object.keys(paketCek).forEach(function (k) { lama[k] = paketCek[k].cek.checked; });
      daftarPaket.innerHTML = ''; paketCek = {}; adaMilik = false;
      var kelas = Number(f.kelas.value), smt = semesterDipilih();
      var jenis = jenisGuru(), mapel = guruMapel();
      judulPaket.textContent = mapel ? 'Kelas yang diajar (boleh beberapa atau semua)' : 'Pilih mata pelajaran';
      if (!mapel && !kelas) { daftarPaket.appendChild(el('p', { class: 'bantu', teks: 'Pilih kelas dulu.' })); hitungHarga(); return; }
      if (jenis === 'agama' && !f.agama.value) { daftarPaket.appendChild(el('p', { class: 'bantu', teks: 'Pilih agama yang diajarkan dulu.' })); hitungHarga(); return; }
      // Guru agama: hanya paket agamanya. Guru PJOK dan Bahasa Inggris: hanya paket mapelnya. Guru kelas: tanpa paket agama, ditambah Bahasa Jawa (Muatan Lokal).
      var ada = {}; (katalog.mapel || []).filter(function (m) { return mapel ? m.struktur === jenis && (jenis !== 'agama' || m.agama === f.agama.value) : Number(m.kelas) === kelas && m.struktur !== 'agama'; }).forEach(function (m) { ada[mapel ? jenis + m.kelas : m.struktur === 'seni' ? m.kode.split('-')[0] : m.struktur] = m; });
      daftarPaket.appendChild(el('p', { class: 'bantu', teks: mapel ? 'Satu paket lengkap = 6 dokumen untuk satu kelas, satu semester. Centang kelas yang Kakak ajar.' : 'Satu paket lengkap = 6 dokumen untuk satu mata pelajaran, satu semester.' }));
      if (mapel) { cekSemua = el('input', { type: 'checkbox', id: 'semuaKelas' }); daftarPaket.appendChild(el('label', { class: 'pilih' }, [cekSemua, ' ', el('strong', { teks: 'Semua kelas' })])); }
      var baris1 = mapel ? kelasMapel().map(function (k) { return { kode: jenis + k, tutup: jenis, nama: 'Kelas ' + ROMAWI[k] }; })
        : A.daftarMapel(kelas, kelas >= 5).filter(function (m) { return m.kode !== 'agama'; }).concat([{ kode: 'jawa', nama: 'Bahasa Jawa (Muatan Lokal Jawa Tengah)' }])
          // Seni dan Budaya: satu seni setahun, atau satu seni setiap semester bila kelas mengajarkan dua seni (29 Des 2026). Semuanya satu paket, jadi guru memilih salah satu.
          .reduce(function (h, m) { return h.concat(m.kode !== 'seni' ? [m] : [{ kode: 'srupa', tutup: 'seni', nama: m.nama + ': Seni Rupa', seniAwal: true }, { kode: 'smusik', tutup: 'seni', nama: m.nama + ': Seni Musik' }]
            .concat(Object.keys(A.SENI_GANTIAN).map(function (g) { return { kode: g, tutup: 'seni', nama: m.nama + ': ' + A.SENI_GANTIAN[g].nama, gantian: true }; }))); }, [])
          .filter(function (m) { return !m.gantian || (ada[m.kode] && ada[m.kode].buka !== false); });
      var adaGantian = baris1.some(function (m) { return m.gantian; });
      baris1.forEach(function (m) {
        if (m.seniAwal) daftarPaket.appendChild(el('p', { class: 'bantu', id: 'bantuSeni', teks: adaGantian ? 'Seni: pilih satu saja, sesuai yang diajarkan di sekolah. Bila kelas Kakak mengajarkan Seni Rupa dan Seni Musik, pilih yang bergantian. Ada yang bergantian setiap semester, ada yang bergantian di tengah semester.' : 'Seni Rupa atau Seni Musik: pilih salah satu, sesuai yang diajarkan di sekolah.' }));
        var a0 = ada[m.kode], k = a0 && (a0.buka === undefined ? DITUTUP.indexOf(m.tutup || m.kode) < 0 : a0.buka) ? a0 : null, siap = k ? (k.semester || []) : [], kurang = smt.filter(function (x) { return siap.indexOf(x) < 0; });
        if (k && siap.length) {
          var c = el('input', { type: 'checkbox', class: 'pilihPaket', value: k.kode });
          c.checked = !!lama[k.kode]; c.onchange = function () { if (mapel) tandaiSemua(); if (c.checked && k.struktur === 'seni') lepasSeniLain(k.kode); hitungHarga(); };
          var ket = siap.length < 2 ? ' — tersedia semester ' + siap.join(' dan ') : '';
          var punya = sudahPunya(k.kode); if (punya.length) adaMilik = true;
          if (smt.length && (kurang.length || punya.length)) { c.disabled = true; c.checked = false; }
          paketCek[k.kode] = { cek: c, struktur: k.struktur, judul: k.judul, kelas: Number(k.kelas) };
          daftarPaket.appendChild(el('label', { class: 'pilih' + (c.disabled ? ' mati' : '') }, [c, ' ' + m.nama + ket,
            punya.length ? el('span', { class: 'segera punya', teks: '✓ ' + sebutBagian(k.kode, punya) + 'semester ' + punya.join(' dan ') + ' sudah dipesan' }) : c.disabled ? el('span', { class: 'segera', teks: 'semester ' + kurang.join(' dan ') + ' segera hadir' }) : null]));
        } else daftarPaket.appendChild(el('label', { class: 'pilih mati' }, [el('input', { type: 'checkbox', disabled: '' }), ' ' + m.nama + ' ', el('span', { class: 'segera', teks: 'segera hadir' })]));
      });
      if (mapel) {
        var bisa = Object.keys(paketCek).filter(function (k) { return !paketCek[k].cek.disabled; });
        cekSemua.disabled = !bisa.length; if (!bisa.length) cekSemua.parentNode.className = 'pilih mati';
        // Semua kelas = semua kelas yang punya mapel ini; bila sebagian belum tersedia, disebutkan supaya guru tidak salah paham.
        if (bisa.length && bisa.length < kelasMapel().length) cekSemua.parentNode.appendChild(el('span', {}, [adaMilik ? ' yang belum dipesan' : ' yang sudah tersedia']));
        cekSemua.onchange = function () { bisa.forEach(function (k) { paketCek[k].cek.checked = cekSemua.checked; }); hitungHarga(); };
        tandaiSemua();
      }
      if (adaPdf && (adaMilik || pesanUlang.checked) && BENTUK.some(function (b) { return b.kode === 'word' && b.buka; })) daftarPaket.appendChild(el('p', { class: 'pemberitahuan', id: 'ajakWord' }, [el('strong', { teks: 'Sudah punya PDF dan ingin Word? ' }), 'Tidak perlu memesan ulang. Kakak cukup membayar selisihnya. ',
        el('a', { href: 'https://wa.me/6281196939694?text=' + encodeURIComponent('Halo Admin, saya ingin beralih dari PDF ke Word. Kode pesanan: ' + adaPdf), target: '_blank', rel: 'noopener', teks: '💬 Tanya selisihnya ke Admin' })]));
      if (adaMilik || pesanUlang.checked) daftarPaket.appendChild(el('label', { class: 'centang bantu' }, [pesanUlang, ' Saya perlu memesan ulang yang sudah dipesan, misalnya karena jadwalnya salah.']));
      if (!mapel) daftarPaket.appendChild(el('p', { class: 'bantu', teks: 'Pendidikan Agama dipesan guru agama lewat pilihan "Guru Pendidikan Agama" di atas.' }));
      hitungHarga();
    }
    var cekSemua;
    function lepasSeniLain(kode) { Object.keys(paketCek).forEach(function (k) { if (k !== kode && paketCek[k].struktur === 'seni') paketCek[k].cek.checked = false; }); }
    function tandaiSemua() { var b = Object.keys(paketCek).filter(function (k) { return !paketCek[k].cek.disabled; }); cekSemua.checked = !!b.length && paketDipilih().length === b.length; }
    var satuan = function () { return guruMapel() ? ' kelas × ' : ' mapel × '; };
    /** Diskon paket lengkap, berbeda untuk PDF dan Word (A.diskonBentuk; pemilik 26 dan 30 Des 2026). */
    function ajakLengkap(n, s, diskon) {
      var kl = guruMapel() ? kelasMapel() : null, w = bentukDipilih(), D1 = rp(A.diskonBentuk(w.kode, 1)), D2 = rp(A.diskonBentuk(w.kode, 2));
      if (diskon) return s === 1 ? 'Bila memesan semester 1 dan 2 sekaligus, diskonnya menjadi ' + D2 + '.' : 'Diskon sudah dipotong dari jumlah di atas.';
      var t = 'Diskon paket lengkap (' + w.nama + '): ' + D1 + ' untuk 1 semester, ' + D2 + ' untuk 2 semester. Lengkap berarti ' + (kl ? 'semua kelas, ' + ROMAWI[kl[0]] + ' sampai ' + ROMAWI[kl[kl.length - 1]] + '.' : 'semua mapel guru kelas, tanpa PJOK dan agama. Seni cukup satu.');
      if (adaMilik) return 'Diskon paket lengkap dihitung dari mapel yang dipesan dalam satu pesanan.';
      var kurang = n ? A.kurangLengkap(jenisGuru(), Number(f.kelas.value), paketDipilih()) : [];
      return t + (kurang.length ? ' Yang belum dipilih: ' + kurang.join(', ') + '.' : '');
    }
    function hitungHarga() {
      var n = paketDipilih().length, s = semesterDipilih().length, isi = isiDipilih(), penuh = bentukDipilih().harga, harga = A.hargaIsi(penuh, isi);
      simulasi.innerHTML = ''; masalah0.innerHTML = '';
      if (EX) {
        kotakExcel.hidden = !(n && s && isi === 'lengkap');
        ketExcel.textContent = 'Tersedia file Excel Pengolah Nilai, sesuai soal sumatif di RPP kami. Satu file berisi ' + (guruMapel() ? 'semua kelas yang tersedia' : 'semua mata pelajaran di kelas Kakak') + ' untuk satu semester' + (guruMapel() ? '.' : ', termasuk yang RPP-nya tidak dipesan.');
      }
      if (!harga) { simulasi.appendChild(el('p', { teks: 'Harga: silakan hubungi Admin.' })); return; }
      simulasi.appendChild(el('p', {}, [el('strong', { teks: (isi === 'lengkap' ? 'Simulasi harga (' : A.ISI_PAKET[isi].nama + ' (') + bentukDipilih().nama + '): ' }), n + satuan() + s + ' semester × ' + rp(harga) + ' = ', el('strong', { class: 'total', teks: rp(n * s * harga) })]));
      if (pakaiExcel() && n && s) {
        simulasi.appendChild(el('p', {}, ['Excel Pengolah Nilai: ' + s + ' semester × ' + rp(EX.harga) + ' = ', el('strong', { teks: rp(s * EX.harga) })]));
      }
      var diskonPenuh = n && s ? A.diskonLengkap(jenisGuru(), Number(f.kelas.value), paketDipilih(), s, null, bentukDipilih().kode) : 0, diskon = isi === 'lengkap' ? diskonPenuh : 0, excel = pakaiExcel() && n && s ? s * EX.harga : 0;
      if (diskon) simulasi.appendChild(el('p', { class: 'diskon', id: 'diskonLengkap' }, ['🎉 Diskon paket lengkap ' + s + ' semester: ', el('strong', { teks: '−' + rp(diskon) })]));
      if (excel || diskon) simulasi.appendChild(el('p', {}, ['Jumlah semuanya: ', el('strong', { class: 'total', id: 'jumlahSemua', teks: rp(n * s * harga + excel - diskon) })]));
      // Diskon paket lengkap bisa membuat isi lengkap sama murah atau lebih murah daripada sebagian: guru diberi tahu sebelum memesan.
      if (isi !== 'lengkap') {
        var bayarPenuh = n * s * penuh - diskonPenuh;
        if (n && s && bayarPenuh <= n * s * harga) simulasi.appendChild(el('p', { class: 'diskon', id: 'lengkapHemat', teks: '💡 Paket lengkap untuk pilihan ini ' + (bayarPenuh < n * s * harga ? 'lebih murah' : 'harganya sama') + ': ' + rp(bayarPenuh) + ', sudah dengan diskon. Pilih "Paket lengkap" di atas bila mau.' }));
        else simulasi.appendChild(el('p', { class: 'bantu', id: 'ajakLengkap', teks: 'Diskon dan file Excel Pengolah Nilai hanya untuk paket lengkap.' }));
        return;
      }
      simulasi.appendChild(el('p', { class: 'bantu', id: 'ajakLengkap', teks: ajakLengkap(n, s, diskon) }));
    }
    f.kelas.onchange = function () { isiPaket(); bangunJadwal(); };
    f.agama.onchange = isiPaket;
    guruKelas.onchange = guruAgama.onchange = guruPjok.onchange = guruBing.onchange = function () { barisAgama.hidden = jenisGuru() !== 'agama'; barisKelas.hidden = guruMapel(); paketCek = {}; isiPaket(); bangunMurid(); bangunJadwal(); };
    smtCek[1].onchange = smtCek[2].onchange = isiPaket;

    /* ---------- Langkah 2: jadwal (kisi Senin–Sabtu × jam ke-1..10) ---------- */
    f.hariSekolah = el('select', { name: 'hariSekolah' }, pilihan([[6, '6 hari (Senin–Sabtu)'], [5, '5 hari (Senin–Jumat)']], 'Pilih hari sekolah'));
    var isiJadwal = el('div'), masalah1 = el('div');
    var lanjut1 = el('button', { type: 'button', id: 'lanjut1', teks: 'Lanjut: Data Sekolah dan Guru ▶' });
    var jadwalSama = { ya: el('input', { type: 'radio', name: 'jadwalSama', value: 'ya' }), ubah: el('input', { type: 'radio', name: 'jadwalSama', value: 'ubah' }) }, ketJadwalSama = el('p', { class: 'bantu' });
    var kotakJadwalSama = el('fieldset', { id: 'kotakJadwalSama', hidden: '' }, [el('legend', { teks: 'Apakah jadwalnya masih sama?' }), el('p', { class: 'bantu', id: 'asalJadwal' }),
      el('label', { class: 'pilih' }, [jadwalSama.ya, ' Ya, masih sama']), el('label', { class: 'pilih' }, [jadwalSama.ubah, ' Ada yang berubah']), ketJadwalSama]);
    var jadwalAsal = null; // isi jadwal pesanan lama, untuk mencocokkan jawaban "masih sama"
    /** Bagian jadwal yang berbeda dari pesanan lama. Guru mapel: hanya jam kelas yang sekarang dipesan. */
    function bedaJadwal() {
      var a = jadwalAsal, jk = jadwalKelas(), b = [], mapel = guruMapel(), hari = Number(f.hariSekolah.value), kl = mapel ? jk.kelas.map(function (k) { return jk.hanya + k; }) : null;
      if (hari !== a.hari) b.push('Hari sekolah');
      if (mapel ? jk.hanya !== a.jk.hanya : a.jk.hanya || jk.kelas !== Number(a.jk.kelas)) return ['Kelas atau jenis guru'];
      if (!mapel) {
        if (jk.seni !== a.jk.seni) b.push('Jenis seni');
        if (!!jk.kka !== !!a.jk.kka) b.push('Koding dan Kecerdasan Artifisial');
        var teks = function (x) { return JSON.stringify((x || []).map(function (m) { return [m.nama, Number(m.jp)]; })); }, kok = function (x) { return x ? [].concat(x.bentuk).sort().join('|') + Number(x.jp) : ''; };
        if (teks(jk.mulok) !== teks(a.jk.mulok)) b.push('Muatan Lokal');
        if (teks(jk.tambahan) !== teks(a.jk.tambahan)) b.push('Mapel/kegiatan lain khas sekolah');
        if (kok(jk.kokurikuler) !== kok(a.jk.kokurikuler)) b.push('Kokurikuler');
      }
      for (var h = 1; h <= 6; h++) for (var j = 0; j < A.JAM; j++) {
        var lama = ((a.jk.kisi || {})[h] || [])[j] || '', kini = (jk.kisi[h] || [])[j] || '';
        if (kl && kl.indexOf(lama) < 0) lama = '';
        if (lama !== kini) b.push(HARI[h] + ' jam ke-' + (j + 1));
      }
      return b;
    }
    function masalahJadwalSama() {
      if (!jadwalAsal) return [];
      if (!jadwalSama.ya.checked && !jadwalSama.ubah.checked) return ['Jawab dulu di bagian atas: apakah jadwalnya masih sama?'];
      var b = bedaJadwal();
      if (jadwalSama.ya.checked && b.length) return ['Kakak memilih "Ya, masih sama", tetapi ada yang berbeda dari pesanan lama: ' + b.slice(0, 6).join(', ') + (b.length > 6 ? ', dan ' + (b.length - 6) + ' lainnya' : '') + '. Kembalikan seperti semula, atau pilih "Ada yang berubah".'];
      if (jadwalSama.ubah.checked && !b.length) return ['Kakak memilih "Ada yang berubah", tetapi isi jadwalnya masih sama dengan pesanan lama. Betulkan bagian yang berubah, atau pilih "Ya, masih sama".'];
      return [];
    }
    jadwalSama.ya.onchange = jadwalSama.ubah.onchange = function () { ketJadwalSama.textContent = jadwalSama.ubah.checked ? 'Silakan ubah kotak jadwal di bawah ini, lalu tekan Lanjut.' : 'Baik. Gulir ke bawah, lalu tekan Lanjut.'; };
    var L1 = el('section', { class: 'langkah', 'data-langkah': '2', hidden: '' }, [
      kotakJadwalSama,
      el('fieldset', {}, [el('legend', { teks: 'Hari sekolah' }), baris('Hari sekolah *', f.hariSekolah)]),
      isiJadwal, masalah1, el('p', { class: 'tombol' }, [el('button', { type: 'button', class: 'abu', id: 'kembali1', teks: '◀ Kembali' }), ' ', lanjut1])]);
    var SINGKAT = { agama: 'Agama', pp: 'Pancasila', bin: 'B. Indo', mtk: 'MTK', ipas: 'IPAS', pjok: 'PJOK', seni: 'Seni', bing: 'B. Inggris', kka: 'KKA', kok: 'Kokurikuler' };
    var WARNA = ['#fde68a', '#bfdbfe', '#bbf7d0', '#fecaca', '#ddd6fe', '#fed7aa', '#a5f3fc', '#fbcfe8', '#d9f99d', '#e5e7eb', '#f5d0fe', '#fef08a', '#99f6e4'];
    var sel = []; // sel[hari][jam] = <select>
    var wadahMulok, wadahTambah, tCek, tJumlahHari, ketMulok;

    /** JP seminggu mapel guru ini (sama di semua kelasnya): agama dan PJOK 3 JP, Bahasa Inggris 2 JP. */
    function jpMapel() { var j = jenisGuru(); return S.mapelKelas(kelasMapel()[0]).filter(function (m) { return m.kode === j; })[0].jpMinggu; }

    function singkat(x, jk) {
      if (x.singkat) return x.singkat;
      if (x.kode === 'seni') return jk.seni ? A.seniSemester(jk.seni) : 'Seni';
      if (x.jenis === 'mulok' || x.jenis === 'tambahan') return x.nama;
      return SINGKAT[x.kode] || x.nama;
    }

    function daftarBaris(w, kelas) { return w ? Array.prototype.slice.call(w.querySelectorAll(kelas)) : []; }
    /** Semua mulok ditulis guru di satu tempat (31 Des 2026). Yang muat 2 JP seminggu = Muatan Lokal (Bahasa Jawa didahulukan);
     *  selebihnya tercatat sebagai mapel khas sekolah, sesudah mapel khas yang diisi guru. Hasil: { resmi, lebih } berisi baris isian. */
    function bagiMulok() {
      var r = daftarBaris(wadahMulok, '.mulokBaris'), jawa = function (x) { return /\bjawa\b/i.test(x.querySelector('.namaMulok').value); }, total = 0, resmi = [];
      r.filter(jawa).concat(r.filter(function (x) { return !jawa(x); })).forEach(function (x) {
        var jp = Number(x.querySelector('.jpMulok').value) || 0;
        if (resmi.length < A.MAKS_MULOK && total + jp <= S.MULOK.maksPerMinggu) { resmi.push(x); total += jp; }
      });
      return { resmi: r.filter(function (x) { return resmi.indexOf(x) >= 0; }), lebih: r.filter(function (x) { return resmi.indexOf(x) < 0; }) };
    }
    function isiMulok(r) { return { nama: r.querySelector('.namaMulok').value.trim(), jp: Number(r.querySelector('.jpMulok').value) || 0 }; }
    /** Satu baris mulok: pilih Bahasa Jawa, atau tulis nama mulok yang tidak ada di daftar kami (pemilik 31 Des 2026). */
    function barisMulok(no) {
      var jenis = el('select', { class: 'jenisMulok', 'aria-label': 'Muatan Lokal ' + no }, pilihan([['jawa', 'Bahasa Jawa'], ['lain', 'Mulok lain (tulis namanya)']], 'Pilih mulok')),
        nama = el('input', { class: 'namaMulok', placeholder: 'Tulis nama mulok, mis. BTQ', maxlength: 40, hidden: '' }), jp = el('select', { class: 'jpMulok' }),
        r = el('div', { class: 'mulokBaris' }, [el('strong', { teks: 'Muatan Lokal ' + no }), jenis, nama, jp]);
      tataMulok(r);
      jenis.onchange = function () { nama.value = jenis.value === 'jawa' ? 'Bahasa Jawa' : ''; tataMulok(r); if (jenis.value === 'jawa') jp.value = '2'; isiPilihanKotak(); };
      nama.oninput = jp.onchange = isiPilihanKotak;
      return r;
    }
    function tataMulok(r) {
      var lain = r.querySelector('.jenisMulok').value === 'lain', jp = r.querySelector('.jpMulok'), v = jp.value;
      r.querySelector('.namaMulok').hidden = !lain; jp.innerHTML = '';
      pilihan(Array.from({ length: lain ? A.MAKS_JP_TAMBAHAN : S.MULOK.maksPerMinggu }, function (_, k) { return [k + 1, (k + 1) + ' JP']; }), 'JP').forEach(function (o) { jp.appendChild(o); });
      jp.value = v; if (jp.selectedIndex < 0) jp.value = '';
    }
    function tulisMulok(r, nama, jp) { r.querySelector('.jenisMulok').value = nama === 'Bahasa Jawa' ? 'jawa' : 'lain'; tataMulok(r); r.querySelector('.namaMulok').value = nama; r.querySelector('.jpMulok').value = String(jp); }
    /** Kode kotak setiap mulok bisa berganti saat JP atau namanya diubah; isi kotak jadwal ikut dipindah supaya guru tidak mengulang. */
    function pindahKodeMulok() {
      var b = bagiMulok(), khas = daftarBaris(wadahTambah, '.tambahBaris').length, peta = {}, ganti = function (awal, geser) { return function (r, i) { var k = awal + (i + 1 + geser); if (r.kodeKotak) peta[r.kodeKotak] = k; r.kodeKotak = k; }; };
      b.resmi.forEach(ganti('mulok', 0)); b.lebih.forEach(ganti('tambah', khas));
      if (ketMulok) {
        ketMulok.hidden = !b.lebih.length;
        ketMulok.textContent = 'Menurut Permendikdasmen No. 13 Tahun 2025, Muatan Lokal paling banyak ' + S.MULOK.maksPerMinggu + ' JP seminggu. Karena itu ' + b.lebih.map(function (r) { return r.querySelector('.namaMulok').value.trim() || r.querySelector('strong').textContent; }).join(', ').replace(/, ([^,]*)$/, ' dan $1') + ' kami catat sebagai mapel khas sekolah. Jadwalnya tetap bisa dilanjutkan, dan tidak perlu diisi lagi di bagian bawah.';
      }
      return function (v) { if (peta[v]) return peta[v]; if (/^mulok/.test(v) || (/^tambah/.test(v) && Number(v.slice(6)) > khas)) return ''; return v; };
    }
    /** Kalimat masalah untuk mulok yang tercatat sebagai mapel khas tetap menyebut nomor Muatan Lokal di layar. */
    function namaiMasalah(x) {
      var khas = daftarBaris(wadahTambah, '.tambahBaris').length, r = daftarBaris(wadahMulok, '.mulokBaris'), b = bagiMulok();
      return x.replace(/^(Mapel\/kegiatan lain|Muatan Lokal) (\d+)/, function (s, jenis, n) { var y = jenis === 'Muatan Lokal' ? b.resmi[n - 1] : b.lebih[n - 1 - khas]; return y ? 'Muatan Lokal ' + (r.indexOf(y) + 1) : s; });
    }

    function jadwalKelas() {
      if (guruMapel()) {
        var ja = { kelas: kelasDipilih(), hanya: jenisGuru(), murid: {}, kisi: {} };
        ja.kelas.forEach(function (k) { ja.murid[k] = Number(muridJenis()[k] || 0); });
        sel.forEach(function (kol, h) { if (kol) ja.kisi[h] = kol.map(function (s) { return s.value; }); });
        return ja;
      }
      var jk = { kelas: Number(f.kelas.value), seni: f.seni ? f.seni.value : '', kka: f.kka ? (f.kka.value === 'ya' ? true : f.kka.value === 'tidak' ? false : null) : false,
        mulok: [], kokurikuler: { bentuk: [], jp: Number(f.jpKok && f.jpKok.value) || 0 }, kisi: {} };
      var bagi = bagiMulok(); jk.mulok = bagi.resmi.map(isiMulok);
      if (wadahTambah) jk.tambahan = Array.prototype.map.call(wadahTambah.querySelectorAll('.tambahBaris'), function (r) {
        return { nama: r.querySelector('.namaTambah').value.trim(), jp: Number(r.querySelector('.jpTambah').value) || 0 };
      }).concat(bagi.lebih.map(isiMulok));
      jk.kokurikuler.bentuk = Array.prototype.filter.call(isiJadwal.querySelectorAll('.bentukKok'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      sel.forEach(function (kol, h) { if (kol) jk.kisi[h] = kol.map(function (s) { return s.value; }); });
      return jk;
    }

    /** Pilihan di setiap kotak mengikuti mapel, seni, KKA, mulok, dan kokurikuler yang berlaku; isian lama dipertahankan bila masih ada. */
    function isiPilihanKotak() {
      var pindah = pindahKodeMulok(), jk = jadwalKelas(), isian = A.isianKisi(jk), warna = {};
      isian.forEach(function (x, i) { warna[x.kode] = WARNA[i % WARNA.length]; });
      sel.forEach(function (kol) {
        if (kol) kol.forEach(function (s) {
          var lama = guruMapel() ? s.value : pindah(s.value);
          s.innerHTML = '';
          pilihan(isian.map(function (x) { return [x.kode, singkat(x, jk)]; }), '—').forEach(function (o) { s.appendChild(o); });
          s.value = isian.some(function (x) { return x.kode === lama; }) ? lama : '';
        });
      });
      f.warna = warna;
      hitung();
    }

    function hitung() {
      masalah1.innerHTML = '';
      if (!tCek) return;
      var jk = jadwalKelas(), pk = A.pertemuanKisi(jk), hari = Number(f.hariSekolah.value);
      sel.forEach(function (kol) { if (kol) kol.forEach(function (s) { s.style.background = s.value ? f.warna[s.value] || '#fff' : '#fff'; }); });
      tCek.innerHTML = '';
      tCek.appendChild(el('tr', {}, ['Mata pelajaran', 'JP maks. seminggu', 'Terisi', 'Cek'].map(function (t) { return el('th', { teks: t }); })));
      var total = 0;
      A.isianKisi(jk).forEach(function (x) {
        var t = (pk.per[x.kode] || []).reduce(function (a, p) { return a + p.jp; }, 0), pas = x.jp >= 1 && t === x.jp;
        total += t;
        var cek = !(x.jp >= 1) ? '⚠️ Pilih JP dulu' : pas ? '✅ Pas' : t < x.jp ? '⚠️ Kurang ' + (x.jp - t) : '⚠️ Lebih ' + (t - x.jp);
        var nama = el('td', {}, [el('span', { class: 'warna', style: 'background:' + f.warna[x.kode] }), ' ' + x.nama + (x.kode === 'seni' && jk.seni ? ' (' + jk.seni + ')' : ''),
          x.jenis === 'tambahan' ? el('small', { class: 'catatanTambah', teks: '📝 TP diisi manual oleh guru (di luar Permendikdasmen).' }) : null]);
        tCek.appendChild(el('tr', { 'data-kode': x.kode }, [nama, el('td', { class: 'angka', teks: x.jp >= 1 ? String(x.jp) : '–' }), el('td', { class: 'angka', teks: String(t) }), el('td', { class: 'cek ' + (pas ? 'pas' : 'kurang'), teks: cek })]));
      });
      tCek.appendChild(el('tr', { class: 'jumlah' }, [el('td', { teks: 'Jumlah seminggu' }), el('td', { teks: '' }), el('td', { class: 'angka', teks: String(total) }), el('td', { teks: '' })]));
      A.rekapHari(jk, hari).forEach(function (r) { var c = tJumlahHari.querySelector('[data-hari="' + r.hari + '"]'); if (c) c.textContent = r.jp + ' JP'; });
    }

    function bangunJadwal() {
      isiJadwal.innerHTML = ''; masalah1.innerHTML = ''; sel = []; tCek = null;
      f.seni = f.kka = f.jpKok = f.jumlahMulok = f.jumlahTambah = null; wadahMulok = wadahTambah = ketMulok = null; f.warna = {};
      var kelas = Number(f.kelas.value), hari = Number(f.hariSekolah.value);
      if (guruMapel() ? !hari : !kelas || !hari) { isiJadwal.appendChild(el('p', { class: 'bantu', teks: guruMapel() ? 'Pilih hari sekolah dulu. Kotak jadwal mengajar akan muncul di sini.' : 'Pilih hari sekolah dan kelas dulu. Kotak jadwal akan muncul di sini.' })); return; }

      var mapel = guruMapel();
      if (!mapel) {
      /* Pilihan yang menentukan isi kotak */
      f.seni = el('select', { name: 'seni' }, pilihan(A.SENI.concat(Object.keys(A.SENI_GANTIAN).map(function (g) { return A.SENI_GANTIAN[g].nama; })).map(function (s) { return [s, s]; }), 'Pilih jenis seni'));
      // Paket seni yang sudah dipilih di Langkah 1 langsung mengisi jenis seninya.
      paketDipilih().forEach(function (k) { if (paketCek[k].struktur === 'seni') { var g = A.SENI_GANTIAN[k.split('-')[0]]; f.seni.value = g ? g.nama : /^srupa-/.test(k) ? 'Seni Rupa' : 'Seni Musik'; } });
      var bagSeni = [baris('Seni dan Budaya: jenis seni yang diajarkan *', f.seni)];
      if (kelas >= 5) {
        f.kka = el('select', { name: 'kka' }, pilihan([['ya', 'Diadakan (2 JP seminggu)'], ['tidak', 'Tidak diadakan']], 'Pilih'));
        bagSeni.push(baris('Koding dan Kecerdasan Artifisial (mata pelajaran pilihan) *', f.kka));
      }
      f.jumlahMulok = el('select', { name: 'jumlahMulok' }, pilihan(Array.from({ length: A.MAKS_TAMBAHAN + 1 }, function (_, i) { return [i, i ? i + ' mulok' : 'Tidak ada']; }), 'Pilih'));
      wadahMulok = el('div'); ketMulok = el('div', { class: 'pemberitahuan', id: 'ketMulok', hidden: '' });
      f.jumlahMulok.onchange = function () {
        var dulu = daftarBaris(wadahMulok, '.mulokBaris');
        wadahMulok.innerHTML = '';
        var n = Number(f.jumlahMulok.value);
        for (var i = 0; i < n; i++) {
          var r = barisMulok(i + 1), d = dulu[i] && dulu[i].querySelector('.jenisMulok').value ? isiMulok(dulu[i]) : null;
          if (dulu[i]) r.kodeKotak = dulu[i].kodeKotak;
          if (d) { r.querySelector('.jenisMulok').value = dulu[i].querySelector('.jenisMulok').value; tataMulok(r); r.querySelector('.namaMulok').value = d.nama; r.querySelector('.jpMulok').value = String(d.jp || ''); }
          else r.querySelector('.jpMulok').value = n === 1 ? '2' : '1';
          wadahMulok.appendChild(r);
        }
        isiPilihanKotak();
      };
      var setara = S.kokurikulerKelas(kelas), minggu = S.KELAS[kelas].minggu;
      f.jpKok = el('select', { name: 'jpKok' }, pilihan(Array.from({ length: A.MAKS_JP_KOK }, function (_, i) { return [i + 1, (i + 1) + ' JP seminggu']; }), 'JP'));
      f.jpKok.value = String(setara.jpMingguSetara);
      var infoKok = el('small');
      var tulisKok = function () { var jp = Number(f.jpKok.value) || 0; infoKok.textContent = (jp ? 'Setahun ±' + jp * minggu + ' JP (' + jp + ' JP × ' + minggu + ' minggu). ' : '') + 'Acuan peraturan: ' + setara.jpTahun + ' JP setahun (setara ' + setara.jpMingguSetara + ' JP seminggu).'; };
      f.jpKok.onchange = function () { tulisKok(); isiPilihanKotak(); };
      tulisKok();
      f.seni.onchange = isiPilihanKotak;
      if (f.kka) f.kka.onchange = isiPilihanKotak;
      var bentuk = S.KOKURIKULER.bentuk.map(function (b) { return el('label', { class: 'centang' }, [el('input', { type: 'checkbox', class: 'bentukKok', value: b }), ' ' + b]); });
      bentuk.forEach(function (b) { b.querySelector('input').onchange = hitung; });

      isiJadwal.appendChild(el('fieldset', {}, [el('legend', { teks: 'Mata pelajaran kelas ' + ROMAWI[kelas] }),
        el('div', { class: 'pemberitahuan', id: 'infoMulok' }, [el('strong', { teks: '📝 Muatan Lokal: ' }), 'RPP dan materi Jurnal tersedia untuk Bahasa Jawa. Mulok lain tetap tercantum di Jadwal dan Jurnal, tetapi kolom materinya kami kosongkan supaya Kakak isi sendiri.']),
        el('p', { class: 'bantu', teks: 'Mata pelajaran wajib dan JP-nya sudah sesuai Permendikdasmen No. 13 Tahun 2025. Lengkapi pilihan berikut.' })].concat(bagSeni, [
        baris('Ada berapa Muatan Lokal di kelas ini? *', f.jumlahMulok, 'Pilih jumlahnya, sampai ' + A.MAKS_TAMBAHAN + ' mulok. Lalu di setiap baris pilih Bahasa Jawa, atau tulis nama mulok lain, dan pilih JP seminggunya.'), wadahMulok, ketMulok,
        el('div', { class: 'isian' }, [el('span', { class: 'label', teks: 'Kokurikuler: bentuk pelaksanaan * (boleh lebih dari satu)' })].concat(bentuk)),
        baris('Kokurikuler: JP seminggu *', f.jpKok), infoKok])));

      /* Mapel/kegiatan di luar Permendikdasmen (mis. Tahfiz, BTQ): tetap difasilitasi, TP diisi guru */
      f.jumlahTambah = el('select', { name: 'jumlahTambah' }, pilihan(Array.from({ length: A.MAKS_TAMBAHAN + 1 }, function (_, i) { return [i, i ? i + ' mapel/kegiatan' : 'Tidak ada']; })));
      wadahTambah = el('div');
      var pemberitahuan = el('div', { class: 'pemberitahuan', id: 'infoKhas', hidden: '' }, [el('strong', { teks: '📝 Perhatian: ' }), A.CATATAN_TAMBAHAN + ' JP-nya tidak dihitung dalam aturan JP mapel resmi.']);
      f.jumlahTambah.onchange = function () {
        var lama = Array.prototype.map.call(wadahTambah.querySelectorAll('.tambahBaris'), function (r) { return [r.querySelector('.namaTambah').value, r.querySelector('.jpTambah').value]; });
        wadahTambah.innerHTML = '';
        var n = Number(f.jumlahTambah.value);
        pemberitahuan.hidden = !n;
        for (var i = 0; i < n; i++) {
          var nama = el('input', { class: 'namaTambah', placeholder: 'Nama, mis. Tahfiz atau BTQ', maxlength: 40 });
          var jp = el('select', { class: 'jpTambah' }, pilihan(Array.from({ length: A.MAKS_JP_TAMBAHAN }, function (_, k) { return [k + 1, (k + 1) + ' JP seminggu']; }), 'JP seminggu'));
          if (lama[i]) { nama.value = lama[i][0]; jp.value = lama[i][1]; }
          nama.oninput = jp.onchange = isiPilihanKotak;
          wadahTambah.appendChild(el('div', { class: 'tambahBaris' }, [el('strong', { teks: 'Mapel/kegiatan lain ' + (i + 1) }), nama, jp]));
        }
        isiPilihanKotak();
      };
      isiJadwal.appendChild(el('fieldset', {}, [el('legend', { teks: 'Mapel/kegiatan lain khas sekolah' }),
        baris('Selain Muatan Lokal di atas, ada mapel atau kegiatan khas sekolah lainnya?', f.jumlahTambah, 'Misalnya Tahfiz, BTQ, Bahasa Arab, atau Fikih. Bisa sampai ' + A.MAKS_TAMBAHAN + '. Isi nama dan JP seminggu, lalu taruh di kotak jadwal. Di jurnal, nama mapelnya tercetak dan materinya Kakak tulis sendiri.'),
        pemberitahuan, wadahTambah]));
      }

      /* Kisi jadwal */
      var t = el('table', { class: 'kisi' }), kepala = el('tr', {}, [el('th', { teks: 'Jam ke' })]);
      for (var h = 1; h <= hari; h++) { kepala.appendChild(el('th', { teks: HARI[h] })); sel[h] = []; }
      t.appendChild(kepala);
      for (var j = 1; j <= A.JAM; j++) {
        var tr = el('tr', {}, [el('th', { teks: String(j) })]);
        for (h = 1; h <= hari; h++) {
          var s = el('select', { class: 'kotakJam', 'data-hari': String(h), 'data-jam': String(j), 'aria-label': HARI[h] + ' jam ke-' + j });
          s.onchange = hitung;
          sel[h].push(s); tr.appendChild(el('td', {}, [s]));
        }
        t.appendChild(tr);
      }
      tJumlahHari = el('tr', { class: 'jumlah' }, [el('th', { teks: 'Jumlah' })]);
      for (h = 1; h <= hari; h++) tJumlahHari.appendChild(el('td', { 'data-hari': String(h), teks: '0 JP' }));
      t.appendChild(tJumlahHari);
      tCek = el('table', { class: 'tcek' });
      isiJadwal.appendChild(el('fieldset', {}, [el('legend', { teks: mapel ? 'Jadwal mengajar seminggu' : 'Jadwal pelajaran seminggu' }),
        el('p', { class: 'bantu', teks: mapel ? 'Pilih kelas pada setiap jam mengajar Kakak. Setiap kelas ' + jpMapel() + ' JP seminggu dan jamnya berurutan' + (jenisGuru() === 'bing' ? ', atau 1 JP di dua hari' : '') + '. Jam tanpa mengajar dibiarkan kosong (—). Di HP, geser tabel ke samping untuk melihat hari lainnya.' : 'Pilih mata pelajaran di setiap jam, dari jam ke-1 sampai jam terakhir. Jam istirahat tidak dihitung. Kosongkan (—) jam yang tidak dipakai. Pelajaran yang sama dalam satu hari harus berurutan, kecuali Kokurikuler. Bahasa Indonesia boleh dibagi 2, 3, atau 4 hari (2 sampai 4 JP sehari). Seni boleh 2 JP dan 1 JP di dua hari. Bahasa Inggris boleh 1 JP di dua hari. Di HP, geser tabel ke samping untuk melihat hari lainnya.' }),
        el('div', { class: 'gulir' }, [t])]));
      isiJadwal.appendChild(el('fieldset', {}, [el('legend', { teks: 'Cek JP seminggu' }),
        el('p', { class: 'bantu', teks: 'Jumlah jam setiap mata pelajaran harus sama dengan JP maksimal. Bila belum sama, jadwal tidak bisa dilanjutkan.' }), tCek]));
      isiPilihanKotak();
      isiMulokJawa();
    }
    /** Paket Bahasa Jawa dipilih: Muatan Lokal diisi "Bahasa Jawa" 2 JP bila guru belum mengisi mulok. */
    function isiMulokJawa() {
      if (!f.jumlahMulok || Number(f.jumlahMulok.value) || !paketDipilih().some(function (k) { return paketCek[k].struktur === 'jawa'; })) return;
      f.jumlahMulok.value = '1'; f.jumlahMulok.onchange();
      tulisMulok(wadahMulok.querySelector('.mulokBaris'), 'Bahasa Jawa', 2);
      isiPilihanKotak();
    }
    f.hariSekolah.onchange = function () { bangunJadwal(); };
    bangunJadwal();

    /* ---------- Langkah 3: data sekolah & guru ---------- */
    function inp(nama, atr) { f[nama] = el('input', Object.assign({ name: nama }, atr || {})); return f[nama]; }
    // Guru mapel: jumlah murid diisi per kelas; isian disimpan supaya tidak hilang saat kembali ke langkah sebelumnya, terpisah untuk setiap jenis guru.
    var barisMurid, wadahMurid = el('div'), murid = {};
    function muridJenis() { var j = jenisGuru(); return murid[j] = murid[j] || {}; }
    function bangunMurid() {
      wadahMurid.innerHTML = '';
      var mapel = guruMapel(), isi = muridJenis(), ket = jenisGuru() === 'agama' ? 'Hanya murid yang mengikuti pelajaran agama ini. ' : ''; barisMurid.hidden = mapel;
      if (mapel) kelasDipilih().forEach(function (k, i) {
        var x = el('input', { type: 'number', min: 1, max: 60, class: 'muridKelas', 'data-kelas': String(k) }); x.value = isi[k] || '';
        x.oninput = function () { isi[k] = x.value; };
        wadahMurid.appendChild(baris('Jumlah murid yang diajar di Kelas ' + ROMAWI[k] + ' *', x, i ? '' : ket + 'Menentukan cara belajar dan jumlah baris nama murid.'));
      });
    }
    // Nama murid (pemilik 31 Des 2026): boleh dilewati; satu kotak per kelas, bisa ditempel dari Excel. Isian disimpan per jenis guru seperti jumlah murid.
    var namaIsi = {}, wadahNama = el('div', { hidden: '' }), namaPilih = {};
    function namaJenis() { var j = jenisGuru(); return namaIsi[j] = namaIsi[j] || {}; }
    function pakaiNama() { return namaPilih.isi.checked; }
    function kotakNama(k, awal) {
      var mapel = guruMapel(), t = el('textarea', { class: 'namaMurid', 'data-kelas': String(k), rows: 7, spellcheck: 'false', autocomplete: 'off', placeholder: 'Ahmad Fauzi\nBunga Lestari\nCitra Dewi' }), status = el('p', { class: 'statusNama', 'aria-live': 'polite' }),
        samakan = el('button', { type: 'button', class: 'abu samakanMurid', hidden: '' }), daftar = el('ol', { class: 'daftarNama' }), lihat = el('details', { hidden: '' }, [el('summary', { teks: 'Lihat nama yang terbaca' }), daftar]);
      t.value = awal || '';
      function jumlah() { return mapel ? wadahMurid.querySelector('.muridKelas[data-kelas="' + k + '"]') : f.jumlahMurid; }
      function segarkan() {
        var a = A.identitas.bacaMurid(t.value), n = Number(jumlah().value) || 0, cocok = a.length === n;
        namaJenis()[k] = t.value; daftar.innerHTML = ''; a.forEach(function (x) { daftar.appendChild(el('li', { teks: x })); });
        lihat.hidden = !a.length; samakan.hidden = !a.length || cocok || a.length > 60;
        samakan.textContent = 'Jadikan jumlah murid ' + a.length;
        status.className = 'statusNama' + (a.length ? cocok ? ' baik' : ' beda' : '');
        status.textContent = !a.length ? 'Belum ada nama.' : a.length > 60 ? a.length + ' nama terbaca. Paling banyak 60 nama.' : cocok ? '✅ ' + a.length + ' nama terbaca, sama dengan jumlah murid.' : a.length + ' nama terbaca, tetapi jumlah murid ' + (n ? 'tertulis ' + n : 'belum diisi') + '.';
      }
      samakan.onclick = function () { jumlah().value = A.identitas.bacaMurid(t.value).length; if (jumlah().oninput) jumlah().oninput(); segarkan(); };
      t.oninput = segarkan; jumlah().addEventListener('input', function () { if (t.isConnected) segarkan(); }); segarkan(); // kotak lama yang sudah diganti tidak ikut menulis
      return el('div', { class: 'blokNama' }, [baris(mapel ? 'Nama murid Kelas ' + ROMAWI[k] : 'Nama murid', t), status, samakan, lihat]);
    }
    function bangunNama() {
      wadahNama.innerHTML = ''; wadahNama.hidden = !pakaiNama(); if (!pakaiNama()) return;
      wadahNama.appendChild(el('p', { class: 'bantu', teks: 'Dari Excel: blok kolom Nama, salin, lalu tempel di kotak ini. Bisa juga diketik, satu nama satu baris. Urutkan sesuai nomor absen.' }));
      (guruMapel() ? kelasDipilih() : [Number(f.kelas.value)]).forEach(function (k) { wadahNama.appendChild(kotakNama(k, namaJenis()[k])); });
    }
    /** { 3: ['…'] } untuk kelas yang dipesan; null = dilewati. */
    function namaMurid() {
      var h = {}; if (!pakaiNama()) return null;
      (guruMapel() ? kelasDipilih() : [Number(f.kelas.value)]).forEach(function (k) { var a = A.identitas.bacaMurid(namaJenis()[k]); if (a.length) h[k] = a; });
      return Object.keys(h).length ? h : null;
    }
    namaPilih.lewati = el('input', { type: 'radio', name: 'pakaiNama', value: 'lewati' }); namaPilih.isi = el('input', { type: 'radio', name: 'pakaiNama', value: 'isi' }); namaPilih.lewati.checked = true;
    namaPilih.lewati.onchange = namaPilih.isi.onchange = bangunNama;
    f.status = el('select', { name: 'status' }, pilihan([['negeri', 'Negeri'], ['swasta', 'Swasta']], 'Pilih…'));
    // Pemilik 29 Des 2026: status dipilih sendiri; NIP/NIY/tidak ditulis dipilih untuk guru dan kepala sekolah masing-masing.
    var nomorGuru = isianNomor('Guru', 'guru'), nomorKepala = isianNomor('Kepala', 'kepala sekolah'), nomorDiperiksa = '';
    function isianNomor(K, siapa) {
      var s = f['jenisNomor' + K] = el('select', { name: 'jenisNomor' + K }), i = inp('nip' + K, { maxlength: 30, autocomplete: 'off' });
      var b = baris('NIP ' + siapa + ' *', i, ' '), w = el('div', { hidden: '' }, [baris('Nomor ' + siapa + ' *', s), b]);
      function segar() {
        var nip = s.value === 'NIP'; b.hidden = !nip && s.value !== 'NIY';
        b.querySelector('.label').textContent = s.value + ' ' + siapa + ' *'; i.inputMode = nip ? 'numeric' : 'text';
        b.querySelector('small').textContent = nip ? '18 angka, untuk PNS dan PPPK.' : 'Sesuai SK yayasan.';
      }
      s.onchange = segar;
      return { wadah: w, atur: function () {
        var negeri = f.status.value === 'negeri', lama = s.value; w.hidden = !f.status.value; s.innerHTML = '';
        (negeri ? pilihan([['NIP', 'NIP'], ['tidak', 'Tidak ditulis (belum punya NIP)']]) : pilihan([['NIY', 'NIY'], ['NIP', 'NIP'], ['tidak', 'Tidak ditulis']], 'Pilih…')).forEach(function (o) { s.appendChild(o); });
        s.value = lama === 'tidak' || (lama === 'NIP' && !negeri) ? lama : negeri ? 'NIP' : ''; segar();
      } };
    }
    f.status.onchange = function () { nomorGuru.atur(); nomorKepala.atur(); };
    /** Gelar dirapikan begitu guru selesai mengetik, dan hasilnya langsung terlihat. */
    function isianNama(nama, label, atr) {
      var i = inp(nama, atr), b = baris(label, i, 'Gelar dirapikan otomatis, misalnya "S. Pd" menjadi "S.Pd."');
      i.onchange = function () { var r = A.identitas.rapiNama(i.value); if (r === i.value) return; i.value = r; b.querySelector('small').textContent = 'Sudah dirapikan. Mohon cek: ' + r; };
      return b;
    }
    var masalah2 = el('div');
    var L2 = el('section', { class: 'langkah', 'data-langkah': '3', hidden: '' }, [el('fieldset', {}, [el('legend', { teks: 'Data sekolah dan guru' }),
      baris('Nama satuan pendidikan *', inp('sekolah', { placeholder: 'mis. SD Negeri 1 Sukamaju', maxlength: 120 })),
      baris('NPSN', inp('npsn', { inputmode: 'numeric', maxlength: 8, placeholder: '8 angka' })),
      baris('Status sekolah *', f.status),
      baris('Kota/kabupaten tempat tanda tangan *', inp('kota', { placeholder: 'mis. Kendal', maxlength: 60 })),
      isianNama('guru', 'Nama lengkap guru dan gelar *', { placeholder: 'mis. Siti Aminah, S.Pd.', maxlength: 120 }), nomorGuru.wadah,
      isianNama('kepala', 'Nama lengkap kepala sekolah dan gelar *', { maxlength: 120 }), nomorKepala.wadah,
      wadahMurid, barisMurid = baris('Jumlah murid di kelas *', inp('jumlahMurid', { type: 'number', min: 1, max: 60 }), 'Menentukan cara belajar (sendiri, berpasangan, atau berkelompok) dan jumlah baris nama murid.')]),
      el('fieldset', { id: 'isianNama' }, [el('legend', { teks: 'Nama murid (boleh dilewati)' }),
        el('p', { class: 'bantu', teks: 'Bila diisi, nama murid langsung tercetak di lembar pengamatan dan penilaian RPP' + (EX ? ', juga di Excel Pengolah Nilai bila Kakak memesannya' : '') + '. Bila dilewati, barisnya kosong untuk ditulis sendiri.' }),
        el('label', { class: 'setuju' }, [namaPilih.lewati, ' ', el('span', { teks: 'Lewati, saya tulis sendiri nanti' })]),
        el('label', { class: 'setuju' }, [namaPilih.isi, ' ', el('span', { teks: 'Isi nama murid sekarang' })]), wadahNama,
        el('p', { class: 'bantu', teks: 'Cukup nama saja. Nama murid hanya dipakai untuk mencetak paket Kakak.' })]),
      el('fieldset', {}, [el('legend', { teks: 'Tema sampul dokumen' }),
        el('p', { class: 'bantu', teks: 'Pilih salah satu tema untuk halaman sampul berhias di setiap dokumen, atau pilih "Tanpa sampul warna" bila tidak ingin memakai sampul. Isi dokumen tetap rapi dan hemat tinta.' })
      ].concat(TEMA_SAMPUL.map(function (k) { return el('div', { class: 'kelompokTema' }, [el('p', { class: 'judulTema', teks: k[0] }),
        el('div', { class: 'temaSampul' }, k[1].map(function (t) {
          var r = el('input', { type: 'radio', name: 'temaSampul', value: t[0] }); if (t[0] === 'polos') r.checked = true; /* pemilik 22 Des 2026: Tanpa sampul warna terpilih lebih dulu */ f.tema[t[0]] = r;
          return el('label', { class: 'kartuTema' }, [el('img', { src: 'tema/' + t[0] + '.jpg', alt: 'Contoh sampul ' + t[1], width: 240, height: 339, loading: 'lazy' }), el('span', {}, [r, ' ' + t[1]])]);
        }))]); }))),
      el('fieldset', {}, [el('legend', { teks: 'Nomor WA' }),
        baris('Nomor WA guru *', inp('wa', { inputmode: 'tel', maxlength: 20, placeholder: 'mis. 0812 3456 7890' }), 'Kabar paket siap dan PIN unduh dikirim Admin ke nomor WA ini.'),
        baris('Catatan untuk Admin', (f.catatan = el('textarea', { name: 'catatan', maxlength: 300, rows: 2 })))]),
      masalah2, el('p', { class: 'tombol' }, [el('button', { type: 'button', class: 'abu', id: 'kembali2', teks: '◀ Kembali' }), ' ', el('button', { type: 'button', id: 'lanjut2', teks: 'Lanjut: Periksa Pesanan ▶' })])]);

    /** Isi formulir dari pesanan lama. Hasil: kalimat untuk guru. Nomor WA sengaja diketik ulang. */
    function isiDataLama(d) {
      var jk = d.jadwalKelas || {}, pilih = function (s, v) { if (s) { s.value = v == null ? '' : String(v); if (s.onchange) s.onchange(); } }, semua = d.semester.length > 1;
      var jenis = { kelas: guruKelas, agama: guruAgama, pjok: guruPjok, bing: guruBing }[d.jenisGuru] || guruKelas, mapel = A.guruMapel(d.jenisGuru);
      dimiliki = d.dimiliki || {}; bagian = d.bagian || null; if (f.isi[d.isi]) f.isi[d.isi].checked = true; adaPdf = d.adaPdf ? d.kode : ''; pesanUlang.checked = false;
      jenis.checked = true; [1, 2].forEach(function (x) { smtCek[x].checked = !semua && d.semester.indexOf(x) < 0; });
      murid[d.jenisGuru] = mapel ? Object.assign({}, jk.murid) : {}; f.agama.value = d.agama || ''; f.kelas.value = mapel ? '' : String(d.kelas); jenis.onchange();
      d.paket.forEach(function (k) { if (paketCek[k] && !paketCek[k].cek.disabled) paketCek[k].cek.checked = true; });
      if (mapel && cekSemua) tandaiSemua();
      hitungHarga();
      pilih(f.hariSekolah, d.hariSekolah);
      if (!mapel) {
        pilih(f.seni, jk.seni); pilih(f.kka, jk.kka ? 'ya' : 'tidak');
        pilih(f.jumlahMulok, (jk.mulok || []).length);
        Array.prototype.forEach.call(wadahMulok.querySelectorAll('.mulokBaris'), function (r, i) { tulisMulok(r, jk.mulok[i].nama, jk.mulok[i].jp); });
        pilih(f.jumlahTambah, (jk.tambahan || []).length);
        Array.prototype.forEach.call(wadahTambah.querySelectorAll('.tambahBaris'), function (r, i) { r.querySelector('.namaTambah').value = jk.tambahan[i].nama; r.querySelector('.jpTambah').value = String(jk.tambahan[i].jp); });
        var kok = jk.kokurikuler || { bentuk: [] };
        Array.prototype.forEach.call(isiJadwal.querySelectorAll('.bentukKok'), function (c) { c.checked = kok.bentuk.indexOf(c.value) >= 0; });
        pilih(f.jpKok, kok.jp);
      }
      isiPilihanKotak();
      sel.forEach(function (kol, h) { if (kol) kol.forEach(function (s, j) { s.value = ((jk.kisi || {})[h] || [])[j] || ''; if (s.selectedIndex < 0) s.value = ''; }); });
      hitung();
      pilih(f.status, d.status); pilih(f.jenisNomorGuru, d.jenisNomorGuru); pilih(f.jenisNomorKepala, d.jenisNomorKepala);
      ['sekolah', 'npsn', 'kota', 'guru', 'nipGuru', 'kepala', 'nipKepala', 'jumlahMurid'].forEach(function (k) { f[k].value = d[k] == null ? '' : d[k]; });
      if (f.tema[d.temaSampul]) f.tema[d.temaSampul].checked = true;
      ketSemester.hidden = false; ketSemester.textContent = 'Pesanan ' + d.kode + ' berisi semester ' + d.semester.join(' dan ') + '. Mau pesan semester berapa sekarang?' + (semua ? '' : ' Semester ' + (3 - d.semester[0]) + ' sudah kami centang. Ganti bila bukan itu.');
      jadwalAsal = { kode: d.kode, hari: Number(d.hariSekolah), jk: jk };
      jadwalSama.ya.checked = jadwalSama.ubah.checked = false; ketJadwalSama.textContent = ''; kotakJadwalSama.hidden = false;
      kotakJadwalSama.querySelector('#asalJadwal').textContent = 'Jadwal di bawah ini dari pesanan ' + d.kode + ' (semester ' + d.semester.join(' dan ') + ').';
      return 'Data pesanan ' + d.kode + ' sudah terisi. ' + (semua ? 'Pesanan itu sudah memuat semester 1 dan 2. Pilih semester, lalu centang mapel yang belum dipesan.' : 'Semester ' + (3 - d.semester[0]) + ' sudah kami pilihkan. Bila ingin menambah mapel di semester ' + d.semester[0] + ', ganti centang semesternya.') + ' Periksa pilihan mapel di bawah, lalu tekan Lanjut. Nomor WA dan nama murid diisi lagi di Langkah 3.';
    }

    function temaDipilih() { var k = Object.keys(f.tema).filter(function (t) { return f.tema[t].checked; }); return k[0] || 'polos'; }
    function periksaData(p) {
      var m = [];
      [['sekolah', 'Nama satuan pendidikan'], ['kota', 'Kota/kabupaten'], ['guru', 'Nama guru'], ['kepala', 'Nama kepala sekolah']].forEach(function (k) { if (!p[k[0]]) m.push(k[1] + ' belum diisi.'); });
      if (!p.status) m.push('Pilih status sekolah: Negeri atau Swasta.');
      else [[p.jenisNomorGuru, p.nipGuru, 'guru'], [p.jenisNomorKepala, p.nipKepala, 'kepala sekolah']].forEach(function (x) {
        if (!x[0]) m.push('Pilih NIP, NIY, atau "Tidak ditulis" untuk ' + x[2] + '.');
        else A.identitas.masalahNomor(p.status, x[0], x[1], x[2]).forEach(function (y) { m.push(y); });
      });
      if (p.npsn && !/^\d{8}$/.test(p.npsn)) m.push('NPSN harus 8 angka.');
      if (A.guruMapel(p.jenisGuru)) p.jadwalKelas.kelas.forEach(function (k) { var n = p.jadwalKelas.murid[k]; if (!(Number.isInteger(n) && n >= 1 && n <= 60)) m.push('Jumlah murid Kelas ' + ROMAWI[k] + ' harus 1–60.'); });
      else if (!(p.jumlahMurid >= 1 && p.jumlahMurid <= 60)) m.push('Jumlah murid harus 1–60.');
      if (pakaiNama()) {
        if (!p.namaMurid) m.push('Nama murid belum diisi. Isi dulu, atau pilih "Lewati".');
        else Object.keys(p.namaMurid).forEach(function (k) { A.identitas.masalahMurid(p.namaMurid[k], A.guruMapel(p.jenisGuru) ? p.jadwalKelas.murid[k] : p.jumlahMurid, A.guruMapel(p.jenisGuru) ? ROMAWI[k] : '').forEach(function (x) { m.push(x); }); });
      }
      if (!/^(\+?62|0)8\d{7,12}$/.test(p.wa.replace(/[\s\-().]/g, ''))) m.push('Nomor WA belum benar (contoh 0812 3456 7890).');
      return m;
    }

    /* ---------- Langkah 4: periksa dan setuju bayar ---------- */
    var ringkasan = el('div'), masalah3 = el('div');
    f.setuju = el('input', { type: 'checkbox', id: 'setujuBayar' });
    f.setujuPakai = el('input', { type: 'checkbox', id: 'setujuPakai' }); // pemilik 25 Des 2026
    var labelSetuju = el('span');
    var L3 = el('section', { class: 'langkah', 'data-langkah': '4', hidden: '' }, [
      el('fieldset', {}, [el('legend', { teks: 'Periksa pesanan' }), ringkasan]),
      el('label', { class: 'setuju' }, [f.setujuPakai, ' ', el('span', { teks: 'Paket ini untuk saya pakai sendiri, tidak saya bagikan atau jual lagi. Nama saya dan sekolah saya tercetak di setiap halaman.' })]),
      el('label', { class: 'setuju' }, [f.setuju, ' ', labelSetuju]),
      masalah3, el('p', { class: 'tombol' }, [el('button', { type: 'button', class: 'abu', id: 'kembali3', teks: '◀ Kembali' })])]);
    function nomorTeks(j, n) { return j === 'tidak' ? 'Tidak ditulis' : j + '. ' + n; }
    function isiRingkasan() {
      var p = ambil(), n = p.paket.length, s = p.semester.length, harga = A.hargaIsi(bentukDipilih().harga, p.isi), excel = p.excel ? s * EX.harga : 0,
        diskon = harga && p.isi === 'lengkap' ? A.diskonLengkap(p.jenisGuru, p.kelas, p.paket.map(function (x) { return x.kode; }), s, p.jadwalKelas, p.bentuk) : 0, total = n * s * harga + excel - diskon;
      ringkasan.innerHTML = '';
      var t = el('table', { class: 'ringkas' });
      [['Guru', p.guru + (p.jenisGuru === 'agama' ? ' (Guru ' + A.namaAgama(f.agama.value) + ')' : A.guruMapel(p.jenisGuru) ? ' (' + A.GURU_MAPEL[p.jenisGuru].jabatan + ')' : ' (Guru Kelas ' + ROMAWI[p.kelas] + ')')], ['Nomor guru', nomorTeks(p.jenisNomorGuru, p.nipGuru)], ['Kepala sekolah', p.kepala], ['Nomor kepala sekolah', nomorTeks(p.jenisNomorKepala, p.nipKepala)], ['Sekolah', p.sekolah + ' (' + (p.status === 'swasta' ? 'Swasta' : 'Negeri') + ')'], ['Semester', p.semester.join(' dan ')]].concat(jadwalAsal ? [['Jadwal', (jadwalSama.ya.checked ? 'Sama dengan pesanan ' : 'Diubah dari pesanan ') + jadwalAsal.kode]] : [], [
        A.guruMapel(p.jenisGuru) ? ['Kelas yang diajar', p.jadwalKelas.kelas.map(function (k) { return ROMAWI[k] + ' (' + p.jadwalKelas.murid[k] + ' murid)'; }).join(', ')]
          : ['Mata pelajaran', p.paket.map(function (x) { return paketCek[x.kode].judul; }).join(', ')],
        ['Nama murid', p.namaMurid ? Object.keys(p.namaMurid).map(function (k) { return (A.guruMapel(p.jenisGuru) ? 'Kelas ' + ROMAWI[k] + ': ' : '') + p.namaMurid[k].length + ' nama'; }).join(', ') : 'Dilewati, barisnya kosong'],
        ['Isi paket', A.ISI_PAKET[p.isi].nama], ['Bentuk berkas', bentukDipilih().nama], ['Tema sampul', namaTema(p.temaSampul)], ['Nomor WA', p.wa],
        ['Jumlah', harga ? n + satuan() + s + ' semester × ' + rp(harga) + ' = ' + rp(n * s * harga) : 'hubungi Admin']],
        EX && p.isi === 'lengkap' ? [['Excel Pengolah Nilai', p.excel ? 'Ya, ' + s + ' semester × ' + rp(EX.harga) + ' = ' + rp(excel) : 'Tidak']] : [], diskon ? [['Diskon paket lengkap', '−' + rp(diskon) + ' (' + s + ' semester)']] : [], excel || diskon ? [['Jumlah dibayar', rp(total)]] : [])
        .forEach(function (b) { t.appendChild(el('tr', {}, [el('th', { teks: b[0] }), el('td', { teks: b[1] })])); });
      ringkasan.appendChild(t);
      ringkasan.appendChild(el('p', { class: 'bantu', teks: (p.isi === 'rpp' ? 'Isi paket: RPP dengan lembar kerja murid, soal sumatif, dan kuncinya untuk semester yang dipilih. Jadwal, ATP, Prota, Promes, Jurnal, dan Program Evaluasi tidak termasuk.' : p.isi === 'perangkat' ? 'Isi paket: Jadwal Pelajaran, ATP, dan Prota untuk satu tahun; Promes, Jurnal Mengajar Harian, dan Program Evaluasi untuk semester yang dipilih. RPP dan soal sumatif tidak termasuk.' : 'Isi paket: Jadwal Pelajaran, ATP, dan Prota untuk satu tahun; Promes, RPP dan Soal Sumatif, Jurnal Mengajar Harian, dan Program Evaluasi untuk semester yang dipilih.') + ' Semua berkas ' + bentukDipilih().nama + (p.excel ? ', ditambah file Excel Pengolah Nilai untuk setiap semester' : '') + '.' }));
      ringkasan.appendChild(el('p', { class: 'pemberitahuan', teks: 'Mohon periksa lagi nama, gelar, dan NIP/NIY, karena tercetak persis seperti ini. Bila ternyata ada salah tulis, kami perbaiki gratis satu kali.' }));
      labelSetuju.textContent = harga ? 'Saya setuju membayar ' + rp(total) + ' ditambah tanda pesanan (Rp1 sampai Rp999, supaya pesanan tidak tertukar) lewat QRIS dan mengirim bukti bayar ke WA Admin.' : 'Saya setuju membayar sesuai harga dari Admin.';
      f.setuju.checked = f.setujuPakai.checked = false;
      if (opsi.saatSetuju) opsi.saatSetuju(false);
    }
    function sudahSetuju() { return f.setuju.checked && f.setujuPakai.checked; }
    f.setuju.onchange = f.setujuPakai.onchange = function () { if (opsi.saatSetuju) opsi.saatSetuju(sudahSetuju()); };

    function ambil() {
      var p = {};
      ['sekolah', 'npsn', 'status', 'kota', 'guru', 'jenisNomorGuru', 'nipGuru', 'kepala', 'jenisNomorKepala', 'nipKepala', 'jumlahMurid', 'hariSekolah', 'kelas', 'wa', 'catatan'].forEach(function (k) { p[k] = String(f[k].value || '').trim(); });
      p.jenisGuru = jenisGuru(); p.semester = semesterDipilih(); p.temaSampul = temaDipilih(); p.bentuk = bentukDipilih().kode; p.isi = isiDipilih(); p.excel = pakaiExcel(); p.setujuPakai = f.setujuPakai.checked;
      p.jumlahMurid = Number(p.jumlahMurid); p.hariSekolah = Number(p.hariSekolah); p.kelas = Number(p.kelas);
      p.guru = A.identitas.rapiNama(p.guru); p.kepala = A.identitas.rapiNama(p.kepala);
      p.nipGuru = /^NI[PY]$/.test(p.jenisNomorGuru) ? p.nipGuru.replace(/\s/g, '') : ''; p.nipKepala = /^NI[PY]$/.test(p.jenisNomorKepala) ? p.nipKepala.replace(/\s/g, '') : '';
      p.jadwalKelas = jadwalKelas(); p.namaMurid = namaMurid();
      p.paket = paketDipilih().map(function (k) {
        return { kode: k, jadwal: A.jadwalMapel(A.untukKelas(p.jadwalKelas, paketCek[k].kelas), paketCek[k].struktur) };
      });
      return p;
    }

    function ke(n) {
      langkahKini = n;
      [L0, L1, L2, L3].forEach(function (L, i) { L.hidden = i + 1 !== n; });
      penanda.textContent = 'Langkah ' + n + ' dari 4: ' + ['Pilih paket', 'Jadwal pelajaran', 'Data sekolah dan guru', 'Periksa dan setuju bayar'][n - 1];
      if (n === 3) bangunNama();
      if (n === 4) isiRingkasan();
      if (opsi.saatLangkah) opsi.saatLangkah(n);
      wadah.scrollIntoView({ behavior: 'smooth' });
    }
    lanjut0.onclick = function () {
      var m = [];
      if (jenisGuru() === 'agama' && !f.agama.value) m.push('Pilih agama yang diajarkan.');
      if (jenisGuru() === 'kelas' && !Number(f.kelas.value)) m.push('Pilih kelas.');
      if (!semesterDipilih().length) m.push('Pilih semester (boleh keduanya).');
      if (!paketDipilih().length) m.push(guruMapel() ? 'Centang kelas yang diajar.' : 'Pilih paling sedikit satu mata pelajaran.');
      if (EX && !kotakExcel.hidden && !f.excel.ya.checked && !f.excel.tidak.checked) m.push('Pilih apakah file Excel Pengolah Nilai ditambahkan atau tidak.');
      daftarMasalah(masalah0, m, 'Mohon lengkapi dulu:');
      if (!m.length) { if (guruMapel()) { if (sel.length) isiPilihanKotak(); else bangunJadwal(); bangunMurid(); } isiMulokJawa(); ke(2); }
    };
    lanjut1.onclick = function () {
      var jk = jadwalKelas(), m = A.periksa(jk, Number(f.hariSekolah.value)).filter(function (x) { return !/^Jumlah murid/.test(x); }).map(namaiMasalah); // jumlah murid ditanyakan di langkah 3
      // Pembagian hari yang bisa dibuat paketnya: A.masalahPola (sama dengan pemeriksaan server).
      paketDipilih().forEach(function (k) {
        A.masalahPola(A.untukKelas(jk, paketCek[k].kelas), paketCek[k].struktur, k).forEach(function (x) { m.push(paketCek[k].judul + ': ' + x); });
      });
      m = masalahJadwalSama().concat(m);
      daftarMasalah(masalah1, m, 'Jadwal belum sesuai aturan. Mohon diperbaiki dulu:');
      if (!m.length) ke(3);
    };
    [L0, L1, L2, L3].forEach(function (L) { wadah.appendChild(L); });
    L1.querySelector('#kembali1').onclick = function () { ke(1); };
    L2.querySelector('#kembali2').onclick = function () { ke(2); };
    L2.querySelector('#lanjut2').onclick = function () {
      var p = ambil(), m = periksaData(p);
      daftarMasalah(masalah2, m, 'Mohon lengkapi dulu:');
      if (m.length) return;
      // NIP yang susunannya janggal: diingatkan sekali, boleh dilanjutkan bila memang benar.
      var j = (p.jenisNomorGuru === 'NIP' ? A.identitas.janggalNIP(p.nipGuru, 'guru') : []).concat(p.jenisNomorKepala === 'NIP' ? A.identitas.janggalNIP(p.nipKepala, 'kepala sekolah') : []);
      if (p.nipGuru && p.nipGuru === p.nipKepala && p.guru !== p.kepala) j.push('Nomor guru dan kepala sekolah sama persis.');
      if (j.length && nomorDiperiksa !== p.nipGuru + '|' + p.nipKepala) {
        nomorDiperiksa = p.nipGuru + '|' + p.nipKepala;
        daftarMasalah(masalah2, j, 'Mohon cek lagi, mungkin ada angka yang salah ketik. Bila sudah sesuai SK, tekan Lanjut sekali lagi.'); return;
      }
      ke(4);
    };
    L3.querySelector('#kembali3').onclick = function () { ke(3); };
    isiPaket();
    ke(1);
    return { ambil: ambil, langkah: function () { return langkahKini; }, setuju: sudahSetuju, masalahLangkah3: masalah3 };
  }
  return { pasang: pasang, HARI: HARI };
})();

/** Kirim permintaan ke server (text/plain agar tidak perlu izin tambahan peramban). */
function panggilServer(req) {
  if (!window.SERVER_RSC) return Promise.reject(new Error('Layanan pesanan belum dibuka.'));
  return fetch(window.SERVER_RSC, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req) })
    .then(function (r) { return r.json(); });
}
