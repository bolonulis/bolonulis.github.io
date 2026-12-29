/* Rak buku dan layar pembaca. Tidak ada data yang dikirim ke mana pun; halaman terakhir dan pilihan suara hanya diingat di perangkat ini. */
(() => {
  /** Pilihan tiap rak (window.RAK), semuanya boleh kosong: judul, kunci (awalan ingatan di perangkat), hias (gambar kecil di rak), saring (tombol kategori). */
  const RAK = Object.assign({ judul: 'Perpustakaan Digital | Bolo Nulis', kunci: 'perpus-', hias: '../logo/bolonulis-ikon.svg' }, window.RAK);
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem(RAK.kunci + k); localStorage.setItem(RAK.kunci + k, v); } catch (e) { return null; } };
  const dua = n => String(n).padStart(2, '0');
  /** Buku utuh: semua halamannya. Buku contoh: halaman yang ditampilkan + lembar penutup + sampul belakang. */
  const jumlahLembar = b => (b.tampil === b.halaman ? b.halaman : b.tampil + 2);
  const alamat = (b, i, jenis) => (b.folder || 'buku/') + b.id + '/' + jenis + '-' + dua(i + 1) + '.webp';
  /** Gambar kecil untuk pilihan soal. */
  const gambarSoalKecil = (b, nama) => (b.folder || 'buku/') + b.id + '/s-' + nama + '.webp';
  $('tahun').textContent = new Date().getFullYear();

  // ---------- Rak ----------
  function halamanTerakhir(b) { const n = parseInt(ingat('hal-' + b.id), 10); return n > 0 && n < b.tampil - 1 ? n : 0; }
  /** Rak dikelompokkan menurut usia pembaca; buku tanpa jenjang memakai kategorinya. */
  const kelompok = b => b.jenjang || b.kategori;
  let jenis = '';
  function susunRak() {
    const kata = $('cari').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const ada = BUKU.filter(b => { if (jenis && kelompok(b) !== jenis) return false; const t = [b.judul, b.subjudul, b.penulis, b.kategori, b.jenjang || ''].join(' ').toLowerCase(); return kata.every(k => t.includes(k)); });
    const lebar = $('rak').clientWidth, kolom = lebar < 520 ? 2 : lebar < 760 ? 3 : 4, tinggi = Math.min(lebar / kolom * 0.76, 190) * 297 / 210;
    $('rak').style.cssText = '--kolom:' + kolom + ';--tinggi:' + tinggi + 'px';
    let html = '';
    for (let i = 0; i < ada.length; i += kolom) {
      html += '<ul class="papan">';
      for (let j = i; j < i + kolom; j++) {
        const b = ada[j];
        if (!b) { html += '<li aria-hidden="true">' + (j === i + kolom - 1 && RAK.hias ? '<span class="hias"><img src="' + RAK.hias + '" alt=""></span>' : '') + '</li>'; continue; }
        const h = halamanTerakhir(b);
        html += '<li><a class="buku" href="#' + esc(b.id) + '"><span class="sampul"><img src="' + alamat(b, 0, 'h') + '" alt=""></span>' + (h ? '<span class="pembatas">Hal.<br>' + (h + 1) + '</span>' : '') +
          '<span class="label"><b>' + esc(b.judul) + '</b><span>' + (h ? 'Lanjut dari halaman ' + (h + 1) : esc(b.kategori) + (b.jenjang ? '<br>' + esc(b.jenjang) : '')) + '</span></span></a></li>';
      }
      html += '</ul>';
    }
    $('rak').innerHTML = html;
    $('kosong').hidden = ada.length > 0;
    $('kosong').textContent = ada.length ? '' : 'Belum ada buku dengan kata “' + $('cari').value.trim() + '”. Coba kata lain, misalnya “model” atau “kokurikuler”.';
  }
  $('cari').addEventListener('input', susunRak);
  if ($('saring')) {
    $('saring').innerHTML = ['', ...new Set(BUKU.map(kelompok).sort((a, b) => /^Usia/.test(b) - /^Usia/.test(a) || (/^Usia/.test(a) ? parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10) : 0)))].map(k => '<button type="button" data-k="' + esc(k) + '" aria-pressed="' + !k + '">' + esc(k || 'Semua') + '</button>').join('');
    $('saring').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; jenis = b.dataset.k; for (const x of $('saring').children) x.setAttribute('aria-pressed', x === b); susunRak(); });
  }

  // ---------- Pembaca ----------
  let buku = null, lembar = null, gambar = new Map(), sebelumBaca = null, waktuPetunjuk = 0;
  /** Gambar dimuat di sekitar halaman yang dibuka saja; yang jauh dilepas supaya memori HP tidak penuh. */
  function ambil(i) {
    if (!buku || i < 0 || i >= jumlahLembar(buku)) return null;
    let g = gambar.get(i);
    if (!g) {
      const im = new Image(), punya = buku; g = { im, jadi: false }; gambar.set(i, g); im.src = alamat(buku, i, 'h');
      const siap = () => { if (gambar.get(i) !== g || buku !== punya) return; g.jadi = im.naturalWidth > 0; if (!g.jadi) { gambar.delete(i); setTimeout(() => { if (buku === punya && lembar && Math.abs(i - lembar.kini) < 4) ambil(i); }, 3000); } else if (lembar) lembar.lukis(); };
      im.decode ? im.decode().then(siap, siap) : (im.onload = im.onerror = siap);
    }
    return g;
  }
  function siapkanSekitar(i) {
    for (const j of [0, 1, -1, 2, -2, 3]) ambil(i + j);
    const tuju = tampak().flatMap(j => (buku.lompat && buku.lompat[j + 1] || []).map(r => r[4] - 1)); tuju.forEach(ambil); // tujuan rambu disiapkan lebih dulu
    for (const j of gambar.keys()) if (Math.abs(j - i) > 7 && !tuju.includes(j)) gambar.delete(j);
  }
  const tampak = () => lembar.muka(lembar.kini).filter(x => x !== null);
  function namaLembar(i) { return i < buku.tampil ? 'Halaman ' + (i + 1) : i === buku.tampil ? 'Akhir contoh' : 'Sampul belakang'; }
  function tulisan() {
    const t = tampak(), h = t.filter(i => i < buku.tampil);
    return h.length === 2 ? 'Halaman ' + (h[0] + 1) + '–' + (h[1] + 1) + ' dari ' + buku.tampil : h.length && h.length === t.length ? 'Halaman ' + (h[0] + 1) + ' dari ' + buku.tampil : t.map(namaLembar).pop();
  }
  function pindah(i) {
    siapkanSekitar(i); const t = tampak(), n = jumlahLembar(buku);
    $('nomor').textContent = tulisan(); $('geser').value = i; $('geser').setAttribute('aria-valuetext', tulisan());
    $('kanvas').setAttribute('aria-label', buku.judul + '. ' + t.map(j => namaLembar(j) + (buku.bab[j + 1] ? ', ' + buku.bab[j + 1] : '')).join('; '));
    const awal = t[0] === 0, akhir = t[t.length - 1] === n - 1;
    $('p-kiri').disabled = $('b-sebelum').disabled = $('z-kiri').disabled = awal; $('p-kanan').disabled = $('b-sesudah').disabled = $('z-kanan').disabled = akhir;
    tombolSoal(t[t.length - 1]);
    $('lengkap').hidden = !buku.lengkap || t[t.length - 1] < buku.tampil;
    ingat('hal-' + buku.id, String(Math.min(i, buku.tampil - 1)));
    history.replaceState(history.state, '', '#' + buku.id + '-h' + (i + 1));
    if (!$('besar').hidden) isiBesar();
  }
  /** Rambu "Buka halaman ..." yang bisa diketuk pada buku bercabang: buku.lompat[halaman] = [[x, y, lebar, tinggi, tujuan], ...] dalam perseribu. */
  function rambu(i, x, y) { const l = i !== null && buku && buku.lompat && buku.lompat[i + 1]; return l && l.find(r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]); }
  function petunjuk(teks, lama) { clearTimeout(waktuPetunjuk); $('petunjuk').textContent = teks; $('petunjuk').hidden = !teks; if (teks) waktuPetunjuk = setTimeout(() => { $('petunjuk').hidden = true; }, lama); }

  function buka(b, i) {
    if (buku === b) { if (i !== null && i !== lembar.kini) lembar.langsung(i); return; }
    tutupLapis(); buku = b; ujian = null; gambar = new Map(); sebelumBaca = scrollY;
    $('rak-layar').hidden = true; $('baca').hidden = false; document.title = b.judul + ' | ' + RAK.judul;
    $('judul').textContent = b.judul; $('geser').max = jumlahLembar(b) - 1; $('lengkap').href = b.lengkap || '#';
    $('lengkap').textContent = 'Buka buku lengkap (' + b.halaman + ' halaman)';
    const mulai = i === null ? halamanTerakhir(b) : i;
    if (!lembar) {
      lembar = new Lembar($('kanvas'), {
        get jumlah() { return buku ? jumlahLembar(buku) : 2; }, rasio: 210 / 297,
        gambar: j => { const g = ambil(j); return g && g.jadi ? g.im : null; },
        saatPindah: j => { if (buku) pindah(j); },
        saatBunyi: j => { petunjuk(''); if (j === 'balik') ingat('pernah', '1'); Suara.mainkan(j); },
        saatCubit: () => bukaBesar(), adaRambu: rambu,
        saatKetuk: (...t) => {
          const r = rambu(...t); if (!r) return false;
          if (tampak().includes(r[4] - 1)) petunjuk('Halaman ' + r[4] + ' ada di sebelahnya', 2500); else lembar.ke(r[4] - 1);
          return true;
        }
      });
      new ResizeObserver(() => { if (!buku) return; const k = lembar.kini; lembar.ukur(); if (lembar.kini !== k) pindah(lembar.kini); else $('nomor').textContent = tulisan(); }).observe($('kanvas'));
    } else lembar.ukur();
    lembar.langsung(mulai);
    if (mulai > 0 && i === null) petunjuk('Dilanjutkan dari halaman ' + (mulai + 1), 3500);
    else if (!ingat('pernah') && $('b-soal').hidden) { petunjuk('Geser atau ketuk halaman untuk membalik', 7000); setTimeout(() => { if (buku === b && lembar.kini === mulai && !lembar.jari) lembar.intip(); }, 1100); }
    $('kanvas').focus({ preventScroll: true });
  }
  function tutup() {
    if (!buku) return;
    const id = buku.id; lembar.selesaikan(); tutupLapis(); buku = null; gambar = new Map(); petunjuk('');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    $('baca').hidden = true; $('rak-layar').hidden = false; document.title = RAK.judul;
    susunRak(); scrollTo(0, sebelumBaca || 0);
    const a = $('rak').querySelector('a[href="#' + id + '"]'); if (a) a.focus({ preventScroll: true });
  }
  /** Alamat: #id-buku atau #id-buku-h5 (halaman 5). Tombol kembali di HP menutup buku. */
  function arahkan() {
    const [, id, h] = /^(.*?)(?:-h(\d+))?$/.exec(location.hash.slice(1)), b = BUKU.find(x => x.id === id);
    if (!b) { tutup(); return; }
    const n = parseInt(h, 10); buka(b, n > 0 ? Math.min(n, jumlahLembar(b)) - 1 : null);
  }
  let dariRak = false;
  $('rak').addEventListener('click', e => { if (e.target.closest('a.buku')) { dariRak = true; Suara.siap(); } });
  addEventListener('hashchange', arahkan);
  $('b-rak').onclick = () => { if (dariRak) { dariRak = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); tutup(); } };

  const maju = () => lembar.geser(1), mundur = () => lembar.geser(-1);
  $('p-kanan').onclick = $('b-sesudah').onclick = maju; $('p-kiri').onclick = $('b-sebelum').onclick = mundur;
  $('geser').addEventListener('input', () => { const i = +$('geser').value; $('nomor').textContent = namaLembar(i); });
  $('geser').addEventListener('change', () => { if (!lembar.ke(+$('geser').value)) pindah(lembar.kini); });

  function gambarSuara() { $('b-suara').setAttribute('aria-pressed', Suara.nyala); $('b-suara').title = Suara.nyala ? 'Suara kertas menyala' : 'Suara kertas mati'; $('b-suara').querySelector('use').setAttribute('href', Suara.nyala ? '#i-suara' : '#i-bisu'); $('b-suara').querySelector('span').textContent = Suara.nyala ? 'Suara' : 'Suara mati'; }
  $('b-suara').onclick = () => { Suara.atur(!Suara.nyala); gambarSuara(); if (Suara.nyala) Suara.mainkan('balik'); petunjuk(Suara.nyala ? 'Suara kertas menyala' : 'Suara kertas mati', 1800); };
  gambarSuara();

  // Sebagian HP (iPhone) tidak menyediakan layar penuh; tombolnya disembunyikan di sana.
  $('b-layar').hidden = !document.fullscreenEnabled;
  $('b-layar').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); };
  document.addEventListener('fullscreenchange', () => { $('b-layar').querySelector('span').textContent = document.fullscreenElement ? 'Keluar layar penuh' : 'Layar penuh'; });

  // ---------- Daftar halaman ----------
  let pemicu = null;
  const lapisBuka = () => document.querySelector('.lapis:not([hidden])');
  function bukaLapis(el) { pemicu = document.activeElement; el.hidden = false; el.querySelector('.tutup').focus(); }
  function tutupLapis() { const buka = lapisBuka(); document.querySelectorAll('.lapis').forEach(l => { l.hidden = true; }); $('z-kertas').innerHTML = ''; if (buka && pemicu) pemicu.focus(); }
  document.querySelectorAll('.lapis .tutup').forEach(b => { b.onclick = tutupLapis; });
  $('b-daftar').onclick = () => {
    const t = tampak();
    $('daftar-isi').innerHTML = Array.from({ length: buku.tampil }, (_, i) => '<li><button data-i="' + i + '"' + (t.includes(i) ? ' aria-current="page"' : '') + '><img src="' + alamat(buku, i, 'k') + '" alt="" loading="lazy"><b>' + (i + 1) + '</b>' + esc(buku.bab[i + 1] || '') + '</button></li>').join('');
    bukaLapis($('daftar')); const k = $('daftar-isi').querySelector('[aria-current]'); if (k) k.scrollIntoView({ block: 'center' });
  };
  $('daftar-isi').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tutupLapis(); lembar.ke(+b.dataset.i); } });

  // ---------- Soal di akhir buku ----------
  /** Bentuk soal: pilihan ganda (k = nomor), beberapa jawaban (k = [nomor, ...]), mengurutkan (urut = [kalimat dalam urutan benar], acak = susunan tampil).
      Bacaan pendek: s.kutipan. Tabel: s.tabel = [[judul kolom], [isi], ...].
      b.soal = [{unsur, t: pertanyaan, p: [pilihan berupa tulisan atau [tulisan, nama gambar]], k: nomor pilihan benar (mulai 0), h: halaman untuk dibaca lagi, a: alasan}], b.obrolan = bahan bicara bersama guru.
      Jawaban hanya ada di layar ini dan hilang saat buku ditutup. */
  let ujian = null;
  const bentuk = s => s.urut ? 'urut' : Array.isArray(s.k) ? 'banyak' : 'satu';
  const tepat = (s, j) => j !== undefined && (bentuk(s) === 'urut' ? j.every((x, i) => x === i) && j.length === s.urut.length : bentuk(s) === 'banyak' ? j.length === s.k.length && s.k.every(x => j.includes(x)) : j === s.k);
  function tombolSoal(akhir) {
    const jalan = ujian && ujian.jawab.length && ujian.i < buku.soal.length;
    $('b-soal').hidden = !buku.soal || !(jalan || akhir >= buku.halamanSoal - 1);
    if ($('b-soal').hidden) return;
    petunjuk(''); $('b-soal').classList.toggle('kanan', lembar.dua && lembar.muka(lembar.kini).every(x => x !== null));
    $('b-soal').textContent = jalan ? 'Kembali ke soal ' + (ujian.i + 1) : 'Kerjakan ' + buku.soal.length + ' soal';
  }
  const bahanSoal = s => (s.kutipan ? '<blockquote>' + esc(s.kutipan).replace(/\n/g, '<br>') + '</blockquote>' : '') +
    (s.tabel ? '<table>' + s.tabel.map((b, i) => '<tr>' + b.map(x => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</table>' : '');
  function pilihanSoal(s, j, pilih) {
    const sudah = j !== undefined, B = bentuk(s);
    const kotak = (atribut, tanda, p, ket, kelas) => '<button ' + atribut + (sudah ? ' disabled' : '') + (kelas ? ' class="' + kelas + '"' : '') + '><b>' + tanda + '</b>' + (Array.isArray(p) ? '<img src="' + gambarSoalKecil(buku, p[1]) + '" alt="" width="84" height="84">' : '') + '<span>' + esc(Array.isArray(p) ? p[0] : p) + (ket ? '<em>' + ket + '</em>' : '') + '</span></button>';
    if (B === 'urut') return sudah ? s.urut.map((p, i) => kotak('', i + 1, p, j[i] === i ? '' : 'Kamu menaruhnya di urutan ' + (j.indexOf(i) + 1), j[i] === i ? 'benar' : 'keliru')).join('')
      : s.acak.map(i => kotak('data-p="' + i + '" aria-pressed="' + pilih.includes(i) + '"', pilih.includes(i) ? pilih.indexOf(i) + 1 : '', s.urut[i])).join('');
    return s.p.map((p, i) => {
      const benar = B === 'banyak' ? s.k.includes(i) : i === s.k, dipilih = sudah && (B === 'banyak' ? j.includes(i) : i === j);
      return kotak('data-p="' + i + '"' + (B === 'banyak' && !sudah ? ' aria-pressed="' + pilih.includes(i) + '"' : ''), 'ABCDEF'[i], p, !sudah ? '' : benar ? (B === 'banyak' && !dipilih ? 'Ini juga benar' : 'Jawaban yang benar') : dipilih ? 'Jawabanmu' : '', !sudah ? '' : benar ? 'benar' : dipilih ? 'keliru' : '');
    }).join('');
  }
  function gambarSoal() {
    const S = buku.soal, u = ujian, el = $('soal-isi'), benar = S.filter((s, i) => tepat(s, u.jawab[i])).length;
    if (u.i >= S.length) {
      const ulang = S.map((s, i) => [s, i]).filter(([s, i]) => !tepat(s, u.jawab[i]));
      $('soal-judul').textContent = 'Hasil';
      el.innerHTML = '<div class="hasil"><h4 tabindex="-1">Kamu menjawab benar ' + benar + ' dari ' + S.length + ' soal</h4><div class="titik">' + S.map((s, i) => '<i class="' + (tepat(s, u.jawab[i]) ? 'ya' : '') + '"></i>').join('') + '</div>' +
        (ulang.length ? '<p>Yuk, baca lagi halaman ini:</p><ul>' + ulang.map(([s]) => '<li><button data-h="' + s.h + '">Halaman ' + s.h + '</button> ' + esc(s.t) + '</li>').join('') + '</ul>' : '<p>Semua jawabanmu benar. Kamu membaca dengan teliti!</p>') +
        (buku.obrolan ? '<div class="obrolan"><b>Ceritakan kepada guru atau orang tuamu</b><p>' + esc(buku.obrolan) + '</p></div>' : '') + '<div class="aksi"><button class="btn-kuning" data-ulang>Kerjakan lagi</button></div></div>';
    } else {
      const s = S[u.i], j = u.jawab[u.i], sudah = j !== undefined;
      $('soal-judul').textContent = 'Soal ' + (u.i + 1) + ' dari ' + S.length;
      el.innerHTML = '<div class="satu"><div class="maju"><i style="width:' + (u.i + sudah) / S.length * 100 + '%"></i></div><p class="unsur">' + esc(s.unsur) + '</p><h4 tabindex="-1">' + esc(s.t) + '</h4>' + bahanSoal(s) + (sudah || bentuk(s) === 'satu' ? '' : '<p class="cara">' + (s.urut ? 'Ketuk satu per satu, mulai dari yang terjadi lebih dulu.' : 'Pilih semua jawaban yang benar.') + '</p>') + '<div class="pilihan">' +
        pilihanSoal(s, j, u.pilih) + '</div>' + (!sudah && bentuk(s) !== 'satu' ? '<div class="aksi"><button class="btn-kuning" data-periksa' + (u.pilih.length < (s.urut ? s.urut.length : 1) ? ' disabled' : '') + '>Periksa jawaban</button></div>' : '') +
        '<div role="status">' + (sudah ? '<div class="alasan"><b>' + (tepat(s, j) ? 'Benar!' : 'Belum tepat.') + '</b> ' + esc(s.a) + '</div>' : '') + '</div>' +
        (sudah ? '<div class="aksi"><button class="btn-garis" data-h="' + s.h + '">Baca lagi halaman ' + s.h + '</button><button class="btn-kuning" data-lanjut>' + (u.i + 1 < S.length ? 'Soal berikutnya' : 'Lihat hasil') + '</button></div>' : '') + '</div>';
    }
  }
  const fokusSoal = pilih => { const f = $('soal-isi').querySelector(pilih); if (f) f.focus(); };
  $('b-soal').onclick = () => { lembar.selesaikan(); if (!ujian || ujian.i >= buku.soal.length) ujian = { i: 0, jawab: [], pilih: [] }; gambarSoal(); bukaLapis($('soal')); $('soal-isi').scrollTop = 0; fokusSoal('h4'); };
  $('soal-isi').addEventListener('click', e => {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.p !== undefined && bentuk(buku.soal[ujian.i]) !== 'satu') { const n = +d.p, a = ujian.pilih, ada = a.indexOf(n); if (ada < 0) a.push(n); else a.splice(ada, 1); const g = $('soal-isi').scrollTop; gambarSoal(); $('soal-isi').scrollTop = g; fokusSoal('[data-p="' + n + '"]'); }
    else if (d.p !== undefined || d.periksa !== undefined) { ujian.jawab[ujian.i] = d.p !== undefined ? +d.p : ujian.pilih; ujian.pilih = []; gambarSoal(); fokusSoal('[data-lanjut]'); }
    else if (d.lanjut !== undefined) { ujian.i++; gambarSoal(); $('soal-isi').scrollTop = 0; fokusSoal('h4'); }
    else if (d.ulang !== undefined) { ujian = { i: 0, jawab: [], pilih: [] }; gambarSoal(); fokusSoal('h4'); }
    else if (d.h) { tutupLapis(); if (!lembar.ke(+d.h - 1)) pindah(lembar.kini); }
  });

  // ---------- Perbesar ----------
  let skala = 1;
  const Z = $('z-isi');
  /** 100% = selebar layar untuk satu halaman (paling lebar 900 titik). */
  const dasar = () => Math.min(Z.clientWidth, 900);
  function ukurBesar(x, y) { // titik (x, y) di layar tetap di tempatnya saat ukuran berubah
    const l = Z.scrollWidth, t = Z.scrollHeight, px = (Z.scrollLeft + x) / l, py = (Z.scrollTop + y) / t;
    $('z-kertas').querySelectorAll('img').forEach(im => { im.style.width = dasar() * skala + 'px'; });
    Z.scrollLeft = px * Z.scrollWidth - x; Z.scrollTop = py * Z.scrollHeight - y;
    $('z-angka').textContent = Math.round(skala * 100) + '%'; $('z-kurang').disabled = skala <= 0.5; $('z-tambah').disabled = skala >= 4;
  }
  function atur(s, x, y) { skala = Math.max(0.5, Math.min(4, s)); ukurBesar(x === undefined ? Z.clientWidth / 2 : x, y === undefined ? Z.clientHeight / 2 : y); }
  function isiBesar() {
    $('z-kertas').innerHTML = tampak().map(i => '<img src="' + alamat(buku, i, i < buku.tampil ? 'b' : 'h') + '" width="1800" height="2546" alt="' + namaLembar(i) + '" draggable="false">').join('');
    ukurBesar(0, 0); Z.scrollLeft = 0; Z.scrollTop = 0;
  }
  function bukaBesar() { if (!$('besar').hidden) return; lembar.selesaikan(); bukaLapis($('besar')); skala = Z.clientWidth < 600 ? 1.6 : lembar.dua ? Math.max(0.6, Math.min(1, Z.clientWidth / 2 / dasar())) : 1; isiBesar(); }
  $('b-besar').onclick = bukaBesar;
  $('z-tambah').onclick = () => atur(skala + 0.25); $('z-kurang').onclick = () => atur(skala - 0.25);
  $('z-kanan').onclick = maju; $('z-kiri').onclick = mundur;
  let cubit = null, tarik = null;
  const jarakJari = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  Z.addEventListener('touchstart', e => { cubit = e.touches.length === 2 ? { j: jarakJari(e), s: skala } : null; }, { passive: true });
  Z.addEventListener('touchmove', e => { if (!cubit || e.touches.length !== 2) return; e.preventDefault(); const r = Z.getBoundingClientRect(); atur(cubit.s * jarakJari(e) / cubit.j, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top); }, { passive: false });
  Z.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { tarik = { x: e.clientX, y: e.clientY, l: Z.scrollLeft, t: Z.scrollTop }; Z.setPointerCapture(e.pointerId); } });
  Z.addEventListener('pointermove', e => { if (tarik) { Z.scrollLeft = tarik.l - e.clientX + tarik.x; Z.scrollTop = tarik.t - e.clientY + tarik.y; } });
  Z.addEventListener('pointerup', () => { tarik = null; }); Z.addEventListener('pointercancel', () => { tarik = null; });
  Z.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const r = Z.getBoundingClientRect(); atur(skala * Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top); }, { passive: false });

  // ---------- Papan ketik ----------
  addEventListener('keydown', e => {
    if (!buku) return;
    const lapis = lapisBuka();
    if (e.key === 'Escape') { if (lapis) tutupLapis(); return; }
    if (lapis && e.key === 'Tab') { // fokus tetap di lapisan yang terbuka
      const f = [...lapis.querySelectorAll('button:not(:disabled),[tabindex="0"]')], a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      return;
    }
    if (lapis || e.target === $('geser') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); maju(); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); mundur(); }
    else if (e.key === 'Home') lembar.ke(0); else if (e.key === 'End') lembar.ke(jumlahLembar(buku) - 1);
  });

  let lebarRak = 0;
  new ResizeObserver(() => { const l = $('rak').clientWidth; if (l && l !== lebarRak) { lebarRak = l; susunRak(); } }).observe($('rak'));
  susunRak(); arahkan();
  window.PERPUS = { get lembar() { return lembar; } }; // dipakai uji otomatis
})();
