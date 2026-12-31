/* Kelas Intensif TKA · 📋 Rekap Kelas (per materi / per siswa) dan laporan untuk orang tua.
   Halaman saja (tidak mengubah server). Memakai variabel dasbor dari guru.html (KELAS, DATA, $, esc, angka, bankUntuk,
   bukaDokumen, cekPremiumUntuk, tautanKelas) dan JG.inti dari jalur-guru.js saat fungsi dipanggil.
   Nilai per materi (indikator) = gabungan SEMUA latihan dan tes: nilai asli (pengerjaan pertama) latihan V1–V4
   dibobot jumlah soalnya, ditambah skor setiap soal tes akhir edisi kelas dan ujian serentak Paket 3 pada materi itu.
   "Setelah belajar" = nilai terbaik yang pernah dicapai pada materi itu setelah membaca pembahasan/mengulang. */
const RK = (() => {
  const J = TKA.jalur, V = J.VERSI;
  const I = () => JG.inti;
  const A = () => ambangTKA();
  const rataDari = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const bulat = v => angka(Math.round(v));
  const mapelNama = m => JALUR_TKA.mapel[m].nama;
  let MAPEL = 'mat', SUDUT = 'angka', SUMBER = 'semua', PAKAI_NAMA = false;
  const PETA_TES = {};   // id paket tes -> nomor materi untuk setiap soal (urut soal), atau null bila soal tidak dapat dimuat

  /* ---------- kegiatan di rumah untuk orang tua (satu per materi) ---------- */
  const RUMAH = {
    mat: [
      'Potong roti atau kue menjadi beberapa bagian sama besar. Tanyakan: berapa bagian yang dimakan dari seluruhnya (misalnya 3 dari 8 bagian = 3/8)?',
      'Tulis 4 bilangan di kertas (misalnya 0,5; 1/4; 60%; 2). Minta anak mengurutkan dari yang terkecil dan menjelaskan alasannya.',
      'Lihat label potongan harga di brosur atau toko (misalnya diskon 25% dan "setengah harga"). Ajak anak menentukan potongan mana yang lebih besar.',
      'Ajak anak menghitung jumlah belanja dan uang kembalian saat berbelanja (angka ribuan).',
      'Ceritakan kejadian sehari-hari (misalnya 4 kotak berisi 12 telur). Minta anak menulis kalimat matematikanya dulu (4 × 12) sebelum menghitung.',
      'Gunakan resep masakan: bila 1 resep memakai 1/2 gelas gula, berapa gelas untuk 3 resep? Hitung bersama.',
      'Main "mesin angka": masukkan 5 → dikali 3 → ditambah 4. Anak menebak hasilnya, lalu bergantian membuat soal.',
      'Main tebak angka: "Aku memikirkan sebuah bilangan. Ditambah 15 hasilnya 42. Berapa bilanganku?"',
      'Main tebak angka: "Uangku dipakai Rp7.000 dan tersisa Rp18.000. Berapa uangku semula?"',
      'Main tebak angka dengan perkalian dan pembagian: "Sebuah bilangan dikali 6 hasilnya 54. Berapa bilangannya?"',
      'Berikan pernyataan seperti "3 buku seharga Rp4.000 = Rp12.000, benar atau salah?". Minta anak memeriksa dan menjelaskan.',
      'Gunakan jadwal: "Kakak les setiap 4 hari, adik setiap 6 hari. Kapan les bersamaan?" Juga bagi permen sama banyak ke beberapa kantong.',
      'Cari benda berbentuk persegi, persegi panjang, segitiga, dan lingkaran di rumah. Minta anak menyebutkan ciri sisi dan sudutnya.',
      'Gunting kertas menjadi segitiga dan persegi, lalu susun menjadi bentuk lain (rumah, perahu). Tanyakan bangun apa saja penyusunnya.',
      'Buka kardus bekas sampai menjadi jaring-jaring, lalu lipat kembali. Tumpuk dadu atau kotak kecil dan hitung jumlahnya.',
      'Tanyakan satuan yang cocok: tinggi pintu (meter atau sentimeter?), jarak ke pasar (kilometer?), panjang pensil (sentimeter).',
      'Susun kotak korek api atau dadu menjadi balok, lalu hitung berapa kotak yang diperlukan.',
      'Buat timbangan dari gantungan baju: "Bila 1 apel sama berat dengan 2 jeruk, 3 apel sama dengan berapa jeruk?"',
      'Gunakan jam dinding: "Mulai belajar pukul 15.20, selesai pukul 16.05. Berapa lama belajarnya?"',
      'Ukur keliling meja atau pagar dengan meteran atau tali, lalu jumlahkan panjang semua sisinya.',
      'Lipat kertas persegi menjadi dua segitiga. Tunjukkan bahwa luas segitiga setengah luas persegi, lalu hitung bersama.',
      'Ukur meja atau lantai kamar. Hitung kelilingnya (untuk pita) dan luasnya (untuk taplak atau keramik).',
      'Main tebak benda: sebutkan cirinya ("empat sisi sama panjang"), anak menebak benda di rumah yang bentuknya sesuai.',
      'Bandingkan berat kemasan beras 1 kg dan gula 500 g. Latih mengubah satuan (kg ke g, m ke cm).',
      'Amati jarum jam: pukul 3 membentuk sudut siku-siku. Buka pintu sedikit (sudut lancip) dan lebar (sudut tumpul).',
      'Buat diagram batang buah kesukaan keluarga. Sengaja buat satu batang salah, lalu minta anak menemukan kesalahannya.',
      'Baca jadwal pelajaran, jadwal bus, atau acara TV bersama, lalu ajukan pertanyaan: "Pukul berapa…? Berapa lama…?"',
      'Kelompokkan pakaian atau mainan menurut warna atau jenis, catat jumlahnya, lalu tanyakan kelompok mana yang terbanyak.',
      'Catat pengeluaran atau suhu harian selama seminggu, lalu buat tabel dan diagram batang sederhana bersama.',
      'Cari diagram di koran, brosur, atau buku. Tanyakan: mana yang terbanyak, mana yang paling sedikit, berapa selisihnya?'
    ],
    bi: [
      'Setelah membaca artikel pendek, minta anak membuat bagan: judul di tengah, hal-hal penting di sekelilingnya.',
      'Gunakan ungkapan sehari-hari (misalnya "buah tangan", "ringan tangan"). Tanyakan artinya dari kalimat yang dibaca.',
      'Bacakan cerita atau berita tanpa judulnya. Minta anak membuat judul yang paling cocok dengan isinya.',
      'Setelah membaca bersama, minta anak menceritakan kembali isi bacaan dalam 2–3 kalimat.',
      'Bandingkan dua berita atau iklan tentang hal yang sama. Minta anak menyebutkan perbedaannya.',
      'Setelah membaca cerita, tanyakan: "Pelajaran baik apa yang kamu dapat dari cerita ini?"',
      'Kumpulkan beberapa ungkapan (misalnya "kepala batu", "besar kepala"), bahas artinya, lalu buat kalimat bersama.',
      'Tanyakan: "Pernahkah kamu mengalami hal seperti tokoh ini? Apa yang kamu lakukan waktu itu?"',
      'Baca berita pendek, lalu ajukan pertanyaan apa, siapa, kapan, di mana, mengapa, dan bagaimana.',
      'Tanyakan hal yang tidak tertulis langsung: "Menurutmu, mengapa tokoh itu terlambat?" Minta anak menunjukkan buktinya di bacaan.',
      'Bacakan dongeng binatang, lalu minta anak menjawab siapa tokohnya, di mana, dan apa yang terjadi.',
      'Baca resep atau petunjuk pemakaian bersama, lalu tanyakan langkah keberapa melakukan apa.',
      'Saat membaca, minta anak menandai kata keterangan waktu (pagi, kemarin, setelah itu) dan mengurutkan kejadiannya.',
      'Setelah membaca cerita, bahas tokoh, tempat, waktu, dan masalah yang terjadi di dalamnya.',
      'Setelah membaca bacaan pengetahuan, tanyakan: "Hal baru apa yang kamu ketahui? Bagaimana memakainya di rumah?"',
      'Baca satu paragraf, lalu minta anak menunjuk kalimat yang paling penting (ide pokok).',
      'Minta anak meringkas bacaan dalam satu kalimat: "Bacaan ini menceritakan tentang…"',
      'Tutup gambar di buku cerita. Minta anak menggambar sesuai isi bacaan, lalu bandingkan dengan gambar aslinya.',
      'Baca pengumuman (sekolah, rumah ibadah, RT) bersama. Tanyakan: acara apa, kapan, di mana, dan siapa yang diundang.',
      'Tanyakan: "Bagaimana perasaan tokoh saat itu? Dari kalimat mana kamu tahu?"',
      'Ajak anak menceritakan satu hal baru dari bacaan dan mempraktikkannya di rumah (misalnya cara menghemat air).',
      'Kenalkan satu peribahasa setiap hari (misalnya "Hemat pangkal kaya"), bahas arti dan contohnya.',
      'Bandingkan sifat tokoh di awal dan di akhir cerita. Tanyakan: "Apa yang membuatnya berubah?"',
      'Baca kisah tokoh teladan, lalu bahas sikap yang dapat ditiru anak di rumah dan di sekolah.',
      'Main tebak kata: sebutkan ciri benda ("alat untuk menyapu lantai"), anak mencari kata yang paling tepat.',
      'Minta anak menunjukkan bagian cerita saat tokoh berubah sikap dan menjelaskan penyebabnya.',
      'Tanyakan: "Kalau kamu menjadi tokoh itu, bagaimana perasaanmu? Apa yang akan kamu lakukan?"',
      'Setelah membaca, minta anak menyebutkan nama tokoh, ciri-cirinya, dan perbuatannya.',
      'Minta anak menyebutkan sifat tokoh dan menunjukkan kalimat yang menjadi buktinya di bacaan.',
      'Tanyakan: "Bagian mana yang membuatmu senang atau sedih? Mengapa?"'
    ]
  };
  const kegiatanRumah = (m, no) => (RUMAH[m] || [])[no - 1] || 'Ajak anak membaca dan berlatih soal tentang materi ini 15–20 menit setiap hari, lalu minta ia menjelaskan cara mengerjakannya.';

  /* ---------- ambang tuntas ---------- */
  function simpanAmbang(v) {
    v = Math.round(Number(v));
    if (!(v >= 50 && v <= 95)) return false;
    try { localStorage.setItem('tka-ambang-' + KELAS.kode, String(v)); } catch (e) { return false; }
    return true;
  }

  /* ---------- tes: soal → materi ---------- */
  // urutan = urutan waktu yang lazim: simulasi umum (awal) → tes akhir edisi kelas → ujian serentak Paket 3
  const pkt = t => String(t).replace('Try Out Bersama ', 'TOB').replace('Paket ', 'P');
  const semuaTes = () => (typeof PAKET_TKA === 'undefined' ? [] : PAKET_TKA).map(p => ({ id: p.id, m: /-bi-/.test(p.id) ? 'bi' : 'mat', nama: 'Try Out ' + p.paket, atas: 'Try Out', bawah: pkt(p.paket) }))
    .concat(JALUR_TKA.paket.filter(p => p.ada).map(p => ({ id: p.id, m: p.m, nama: 'Tes akhir ' + p.paket + ' (edisi kelas)', atas: 'Tes akhir', bawah: pkt(p.paket) })))
    .concat((typeof PAKET_EKSKLUSIF === 'undefined' ? [] : PAKET_EKSKLUSIF).map(p => ({ id: p.id, m: /-bi-/.test(p.id) ? 'bi' : 'mat', nama: p.awal ? 'Asesmen awal' : p.paket + ' ujian serentak', atas: p.awal ? 'Asesmen' : 'Ujian ⭐', bawah: p.awal ? 'Awal' : pkt(p.paket) })));
  const tesAda = m => { const ada = new Set(((DATA && DATA.baris) || []).map(b => b.paket)); return semuaTes().filter(p => (!m || p.m === m) && ada.has(p.id)); };
  function noMateri(m, q, i) {
    if (q.ind) return Number(q.ind) || null;
    const L = JALUR_TKA.mapel[m].indikator;
    if (L[i] && L[i].indikator === q.indikator) return L[i].no;
    const d = L.find(x => x.indikator === q.indikator); return d ? d.no : null;
  }
  async function siapkan() {
    for (const p of tesAda()) {
      if (p.id in PETA_TES) continue;
      try { const bank = await bankUntuk(p.id); PETA_TES[p.id] = (bank.soal || []).map((q, i) => noMateri(p.m, q, i)); }
      catch (e) { PETA_TES[p.id] = null; }
    }
  }
  const waktu = w => typeof w === 'number' ? w : new Date(w).getTime() || 0;
  function pertama(id, nama) {
    const k = I().kn(nama); let hasil = null;
    ((DATA && DATA.baris) || []).forEach(b => { if (b.paket === id && I().kn(b.nama) === k && (!hasil || waktu(b.waktu) < waktu(hasil.waktu))) hasil = b; });
    return hasil;
  }

  /* ---------- hitung nilai per siswa per materi ---------- */
  /** { siswa: [nama], per: Map(nama -> { no: {n, kini, j} }) } untuk satu mapel dan sumber nilai. */
  function hitung(m, sumber) {
    const km = I().petaKemajuan(), siswa = I().namaSiswa(), per = new Map();
    siswa.forEach(s => {
      const x = km.get(I().kn(s)), o = {};
      const tambah = (no, n, w, kini, lat) => { const r = o[no] || (o[no] = { w: 0, t: 0, kini: 0, j: 0, lat: false }); r.w += w; r.t += n * w; r.j++; r.kini = Math.max(r.kini, kini); if (lat) r.lat = true; };
      if (x) JALUR_TKA.mapel[m].indikator.forEach(d => [1, 2, 3, 4].forEach(v => {
        if (sumber !== 'semua' && sumber !== 'v' + v) return;
        const id = J.id(m, d.no, v), k = I().keadaan(id, x.data[id]);
        if (k.k !== 'nilai') return;
        const it = J.info(id);
        tambah(d.no, Number(k.n) || 0, it.soal || 5, Math.max(Number(k.n) || 0, Number(k.sb) || 0), true);
      }));
      tesAda(m).forEach(p => {
        if (sumber !== 'semua' && sumber !== p.id) return;
        const peta = PETA_TES[p.id], b = peta && pertama(p.id, s);
        if (!b || !Array.isArray(b.skor)) return;
        peta.forEach((no, i) => { const sk = Number(b.skor[i]); if (no && b.skor[i] !== '' && b.skor[i] !== null && !isNaN(sk)) tambah(no, sk * 100, 1, 0); });   // satu soal tes tidak dihitung sebagai "setelah belajar"
      });
      Object.keys(o).forEach(no => { const r = o[no]; r.n = r.t / r.w; r.kini = Math.max(r.kini, r.n); r.cukup = r.lat || r.j >= 2; });   // cukup = ada latihan atau ≥ 2 soal (satu soal tes belum cukup untuk menilai anak)
      per.set(s, o);
    });
    return { siswa, per };
  }
  /* ---------- tingkat berpikir (Perkaban 047/2025): P Pengetahuan & Pemahaman, A Aplikasi, N Penalaran ---------- */
  const TINGKAT = { P: ['📗', 'Pengetahuan & Pemahaman', 'mengingat dan memahami fakta, konsep, atau informasi yang tertulis jelas'], A: ['📘', 'Aplikasi', 'menerapkan konsep atau cara pada soal yang sudah biasa dikerjakan'], N: ['📕', 'Penalaran', 'menganalisis, menilai pernyataan, membandingkan kemungkinan, dan memecahkan masalah yang tidak biasa'] };
  const SARAN_TINGKAT = { P: 'Perkuat konsep dasar: buka 📖 Materi per indikator dan latihan 🌱 V1, lalu minta siswa menjelaskan istilah dengan kata-katanya sendiri.', A: 'Perbanyak soal cerita bertahap (V1–V2): siswa menulis langkah satu per satu sebelum menghitung atau menjawab.', N: 'Latih soal Model TKA (V2–V4): minta siswa memberi alasan, memeriksa setiap pernyataan Benar/Salah, dan membandingkan pilihan jawaban.' };
  const petaTingkat = () => typeof TKA_TINGKAT === 'undefined' ? {} : TKA_TINGKAT;
  /** Skor per tingkat berpikir per siswa dari pengerjaan pertama setiap try out/tes DAN latihan (V1–V4, latihan gratis) yang soalnya sudah diberi label. */
  function hitungTingkat(m) {
    const peta = petaTingkat(), siswa = I().namaSiswa(), per = new Map();
    const tes = [...new Set(((DATA && DATA.baris) || []).map(b => b.paket))].filter(id => peta[id] && (/-bi-/.test(id) ? 'bi' : 'mat') === m).map(id => ({ id, latihan: /^(jb|lt)-/.test(id) }));
    siswa.forEach(s => {
      const o = { P: [0, 0], A: [0, 0], N: [0, 0] }; let ada = false;
      tes.forEach(p => {
        const b = pertama(p.id, s), t = peta[p.id]; if (!b || !Array.isArray(b.skor)) return;
        b.skor.forEach((v, i) => { const sk = Number(v), lv = t[i]; if (!o[lv] || v === '' || v === null || isNaN(sk)) return; o[lv][0] += sk * 100; o[lv][1]++; ada = true; });
      });
      per.set(s, ada ? { P: o.P[1] ? o.P[0] / o.P[1] : null, A: o.A[1] ? o.A[0] / o.A[1] : null, N: o.N[1] ? o.N[0] / o.N[1] : null, j: o } : null);
    });
    const kelas = {}; ['P', 'A', 'N'].forEach(k => { kelas[k] = rataDari(siswa.map(s => per.get(s) && per.get(s)[k]).filter(v => v !== null && v !== undefined)); });
    const ada = [...per.values()].filter(Boolean);
    const lemah = ['P', 'A', 'N'].filter(k => kelas[k] !== null).sort((x, y) => kelas[x] - kelas[y])[0];
    return { tes, siswa, per, kelas, lemah, dinilai: ada.length, nTes: tes.filter(p => !p.latihan).length, nLatihan: tes.filter(p => p.latihan).length };
  }
  /* tingkat berpikir satu anak untuk laporan orang tua (21 Des 2026) */
  const RUMAH_TINGKAT = { P: 'Minta ananda menjelaskan arti istilah atau langkah dengan kata-katanya sendiri.', A: 'Ajak ananda memakai pelajaran pada kejadian sehari-hari (belanja, resep, jadwal) dan menuliskan langkahnya.', N: 'Biasakan bertanya "mengapa?" dan "bagaimana kamu tahu?", lalu minta ananda memeriksa jawabannya sendiri.' };
  function tingkatAnak(nama) {
    return Object.keys(JALUR_TKA.mapel).map(m => { const r = hitungTingkat(m).per.get(nama); return r ? { m, r, lemah: ['P', 'A', 'N'].filter(k => r[k] !== null && r[k] !== undefined).sort((x, y) => r[x] - r[y])[0] } : null; }).filter(Boolean);
  }
  function htmlTingkatOrtu(nama) {
    const t = tingkatAnak(nama); if (!t.length) return '';
    const v = x => x === null || x === undefined ? '–' : bulat(x), warna = x => x === null || x === undefined ? '#f8fafc' : x >= A() ? '#dcfce7' : x >= bawahTKA() ? '#fef3c7' : '#fee2e2';
    const lemah = t.filter(x => x.r[x.lemah] < A());
    return '<h2>🧠 Cara berpikir ananda</h2><p style="margin:0 0 4px;font-size:12.5px;color:#475569">Persen skor pada tiga jenis soal TKA: 📗 <b>Pengetahuan</b> (mengingat dan memahami), 📘 <b>Aplikasi</b> (memakai pada soal biasa), 📕 <b>Penalaran</b> (menalar dan menilai).</p>' +
      '<table><tr><th>Mapel</th><th>📗 Pengetahuan</th><th>📘 Aplikasi</th><th>📕 Penalaran</th></tr>' + t.map(x => '<tr><td>' + esc(mapelNama(x.m)) + '</td>' + ['P', 'A', 'N'].map(k => '<td style="text-align:center;background:' + warna(x.r[k]) + '">' + v(x.r[k]) + '</td>').join('') + '</tr>').join('') + '</table>' +
      (lemah.length ? '<p style="margin:6px 0 0">🏠 <b>Di rumah:</b> ' + [...new Set(lemah.map(x => x.lemah))].map(k => RUMAH_TINGKAT[k]).join(' ') + '</p>' : '<p style="margin:6px 0 0">🌟 Ketiga jenis soal sudah baik. Pertahankan!</p>');
  }
  function teksTingkatOrtu(nama) {
    const t = tingkatAnak(nama); if (!t.length) return '';
    const NM = { P: 'Pengetahuan', A: 'Aplikasi', N: 'Penalaran' };
    return '🧠 *Cara berpikir:* ' + t.map(x => mapelNama(x.m) + ' ' + ['P', 'A', 'N'].filter(k => x.r[k] !== null && x.r[k] !== undefined).map(k => NM[k] + ' ' + Math.round(x.r[k])).join(', ')).join(' · ') + '\n';
  }
  const lemahSiswa = r => ['P', 'A', 'N'].filter(k => r[k] !== null && r[k] < A()).sort((x, y) => r[x] - r[y]);
  /** Angka per materi per sumber untuk satu siswa: { no: { v1: {n, sb}, …, <id tes>: {n} } } (nilai asli; sb = setelah belajar). */
  function angkaSiswa(m, nama, km) {
    const x = (km || I().petaKemajuan()).get(I().kn(nama)), o = {};
    const isi = (no, id, v) => { (o[no] || (o[no] = {}))[id] = v; };
    if (x) JALUR_TKA.mapel[m].indikator.forEach(d => [1, 2, 3, 4].forEach(v => {
      const id = J.id(m, d.no, v), k = I().keadaan(id, x.data[id]);
      if (k.k === 'nilai') isi(d.no, 'v' + v, { n: Number(k.n) || 0, sb: J.info(id).sekali ? null : Number(k.sb) || 0 });
    }));
    tesAda(m).forEach(p => {
      const peta = PETA_TES[p.id], b = peta && pertama(p.id, nama);
      if (!b || !Array.isArray(b.skor)) return;
      const jml = {};
      peta.forEach((no, i) => { const sk = Number(b.skor[i]); if (no && b.skor[i] !== '' && b.skor[i] !== null && !isNaN(sk)) { const j = jml[no] || (jml[no] = [0, 0]); j[0] += sk * 100; j[1]++; } });
      Object.keys(jml).forEach(no => isi(+no, p.id, { n: jml[no][0] / jml[no][1], soal: jml[no][1] }));
    });
    return o;
  }
  /** Kolom tabel angka: simulasi → V1–V4 → tes akhir → ujian (hanya yang ada nilainya). */
  function kolomAngka(m, semua) {
    const ada = new Set(); semua.forEach(o => Object.values(o).forEach(r => Object.keys(r).forEach(id => ada.add(id))));
    const tes = tesAda(m).filter(p => ada.has(p.id)).map(p => ({ id: p.id, atas: p.atas, bawah: p.bawah, judul: p.nama }));
    return tes.filter(k => /^sd-.*-[12]$/.test(k.id)).concat([1, 2, 3, 4].filter(v => ada.has('v' + v)).map(v => ({ id: 'v' + v, atas: 'Latihan', bawah: V[v].kode, judul: 'Latihan ' + V[v].kode })), tes.filter(k => !/^sd-.*-[12]$/.test(k.id)));
  }
  const selAngka = (r, sb) => !r ? '<td class="hm-0">–</td>' : '<td class="' + kelasWarna(r.n) + '">' + bulat(r.n) + (sb && r.sb > r.n ? '<small class="rk-sb" title="setelah belajar/mengulang">→' + bulat(r.sb) + '</small>' : '') + '</td>';
  /** Tabel angka satu anak (satu mapel): baris = materi, kolom = latihan & simulasi/tes, + gabungan. */
  function tabelAnak(m, nama) {
    const o = angkaSiswa(m, nama), kol = kolomAngka(m, [o]), gab = hitung(m, 'semua').per.get(nama) || {};
    const no = Object.keys(o).map(Number).sort((a, b) => a - b);
    if (!no.length) return '';
    return '<table class="rk-angka"><thead><tr><th>Materi</th>' + kol.map(k => '<th title="' + esc(k.judul) + '">' + esc(k.atas) + '<br>' + esc(k.bawah) + '</th>').join('') + '<th>Gabungan</th></tr></thead><tbody>' +
      no.map(n => '<tr><td class="rk-materi">' + n + '. ' + esc(I().judulInd(m, n)) + '</td>' + kol.map(k => selAngka(o[n][k.id], true)).join('') + (gab[n] ? '<td class="' + kelasWarna(gab[n].n) + '"><b>' + bulat(gab[n].n) + '</b></td>' : '<td class="hm-0">–</td>') + '</tr>').join('') + '</tbody></table>';
  }
  /** Data tabel angka kelas: per materi, rata-rata kelas tiap kolom + per siswa. */
  function angkaKelas(m) {
    const km = I().petaKemajuan(), siswa = I().namaSiswa(), per = new Map(siswa.map(s => [s, angkaSiswa(m, s, km)]));
    const kol = kolomAngka(m, [...per.values()]), gab = hitung(m, 'semua').per, a = A();
    const baris = JALUR_TKA.mapel[m].indikator.filter(d => siswa.some(s => per.get(s)[d.no])).map(d => {
      const sel = {}; kol.forEach(k => { const v = siswa.map(s => (per.get(s)[d.no] || {})[k.id]).filter(Boolean); sel[k.id] = v.length ? { n: rataDari(v.map(x => x.n)), j: v.length, sb: /^v[1-4]$/.test(k.id) ? rataDari(v.map(x => x.sb || x.n)) : null } : null; });
      const g = siswa.filter(s => gab.get(s)[d.no]).map(s => gab.get(s)[d.no].n);
      return { no: d.no, judul: d.judul, sel, gab: rataDari(g), bawah: g.filter(n => n < a).length, dinilai: g.length };
    });
    return { kol, baris, siswa, per, gab };
  }
  const saranUntuk = (masih, dinilai) => {
    const f = dinilai ? masih / dinilai : 0;
    if (!masih) return ['ok', '✅ Semua sudah tuntas', 'Lanjutkan ke versi berikutnya.'];
    if (f > 0.5) return ['merah', '🔴 Ajar ulang satu kelas', 'Lebih dari separuh kelas belum tuntas: ajarkan ulang dengan contoh lain, lalu ukur lagi.'];
    if (f >= 0.2) return ['oranye', '🟠 Kelompok kecil', 'Bimbing kelompok kecil ini sambil siswa lain berlatih versi berikutnya.'];
    return ['hijau', '🟢 Bimbingan perorangan', 'Cukup bimbingan singkat satu per satu.'];
  };
  /** Baris rekap per materi, terlemah lebih dulu. */
  function rekapMateri(m, sumber) {
    const { siswa, per } = hitung(m, sumber), a = A();
    return JALUR_TKA.mapel[m].indikator.map(d => {
      const dinilai = siswa.filter(s => per.get(s)[d.no]).map(s => ({ s, n: per.get(s)[d.no].n, kini: per.get(s)[d.no].kini }));
      if (!dinilai.length) return null;
      const bawah = dinilai.filter(o => o.n < a).sort((x, y) => x.n - y.n);
      const masih = bawah.filter(o => o.kini < a);
      return { no: d.no, judul: d.judul, cap: rataDari(dinilai.map(o => o.n)), dinilai, bawah, masih,
        tutor: dinilai.filter(o => o.n >= 90).sort((x, y) => y.n - x.n), belum: siswa.filter(s => !per.get(s)[d.no]), saran: saranUntuk(masih.length, dinilai.length) };
    }).filter(Boolean).sort((x, y) => x.cap - y.cap || y.masih.length - x.masih.length);
  }
  /** Baris rekap per siswa. */
  function rekapSiswa(m, sumber) {
    const { siswa, per } = hitung(m, sumber), a = A();
    return siswa.map(s => {
      const o = per.get(s), no = Object.keys(o).map(Number);
      if (!no.length) return { s, kosong: true };
      const lemah = no.filter(n => o[n].kini < a && o[n].cukup).sort((x, y) => o[x].n - o[y].n).slice(0, 3).map(n => ({ no: n, judul: I().judulInd(m, n), n: o[n].n }));
      return { s, rata: rataDari(no.map(n => o[n].n)), tuntas: no.filter(n => o[n].kini >= a).length, dinilai: no.length, lemah };
    });
  }

  /* ---------- tampilan ---------- */
  const kelasWarna = n => n >= A() ? 'hm-b' : n >= bawahTKA() ? 'hm-c' : 'hm-k';
  const chip = o => '<span class="' + (o.kini >= A() ? 'hm-b' : kelasWarna(o.n)) + '">' + esc(o.s) + ' <b>' + bulat(o.n) + '</b>' + (o.kini >= A() && o.n < A() ? ' → ' + bulat(o.kini) + ' ✅' : '') + '</span>';
  function pilihanSumber(m) {
    const op = [['semua', 'Semua latihan dan tes (gabungan)']];
    [1, 2, 3, 4].forEach(v => op.push(['v' + v, 'Latihan ' + V[v].kode + ' saja']));
    tesAda(m).forEach(p => op.push([p.id, p.nama + ' saja']));
    if (!op.some(o => o[0] === SUMBER)) SUMBER = 'semua';
    return op.map(o => '<option value="' + o[0] + '"' + (o[0] === SUMBER ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('');
  }
  const namaSumber = () => { const t = tesAda(MAPEL).find(p => p.id === SUMBER); return SUMBER === 'semua' ? 'semua latihan dan tes' : t ? t.nama : 'latihan ' + V[+SUMBER.slice(1)].kode; };

  async function gambar() {
    const el = $('k-rekap'); if (!el || !DATA) return;
    if (tesAda().some(p => !(p.id in PETA_TES))) { el.innerHTML = '<div class="memuat">Menghitung nilai per materi…</div>'; await siapkan(); }
    const a = A(), m = MAPEL;
    const kotakAmbang = '<div class="rk-ambang" id="rk-ambang"><div><b>🎯 Ambang tuntas (KKTP) kelas ini</b><small>Nilai di bawah angka ini dianggap <b>belum tuntas</b>. Berlaku untuk warna dan status di tab Analisis, Rekap Kelas, dan laporan orang tua.</small></div>' +
      '<div class="rk-ambang-isi"><input type="number" id="rk-ambang-n" min="50" max="95" step="1" value="' + a + '" aria-label="Ambang tuntas"><button type="button" class="btn kecil" id="rk-ambang-simpan">Simpan</button><span class="catatan" id="rk-ambang-pesan">Bawaan 75 · pilihan 50–95 · tersimpan di perangkat ini</span></div></div>';
    const kepala = '<div class="kepala-kelas"><div><h2 style="margin:0">📋 Rekap Kelas</h2><p class="sub" style="margin:2px 0 0">Siapa yang belum tuntas di materi apa, dan saran tindak lanjutnya. Nilai = <b>nilai asli</b> (pengerjaan pertama) dari <b>semua latihan dan tes</b>.</p></div></div>' + kotakAmbang +
      '<div class="tab-mini" id="rk-mapel">' + Object.keys(JALUR_TKA.mapel).map(x => '<button type="button" data-m="' + x + '" class="' + (x === m ? 'aktif' : '') + '">' + esc(mapelNama(x)) + '</button>').join('') + '</div>' +
      '<div class="rk-kendali"><label' + (SUDUT === 'angka' || SUDUT === 'tingkat' ? ' hidden' : '') + '>Sumber nilai <select id="rk-sumber">' + pilihanSumber(m) + '</select></label>' +
      '<div class="rk-sudut" role="group" aria-label="Sudut pandang"><button type="button" data-sudut="angka" class="' + (SUDUT === 'angka' ? 'aktif' : '') + '">🔢 Angka per indikator</button><button type="button" data-sudut="materi" class="' + (SUDUT === 'materi' ? 'aktif' : '') + '">🎯 Per materi</button><button type="button" data-sudut="siswa" class="' + (SUDUT === 'siswa' ? 'aktif' : '') + '">👩‍🎓 Per siswa</button><button type="button" data-sudut="tingkat" class="' + (SUDUT === 'tingkat' ? 'aktif' : '') + '">🧠 Tingkat berpikir</button><button type="button" data-sudut="peta">🗺️ Peta warna</button></div></div>' +
      '<div class="rk-aksi cetak-sembunyi"><button type="button" class="btn ghost kecil" id="rk-cetak">🖨️ Cetak / PDF</button><button type="button" class="btn ghost kecil" id="rk-salin">📋 Salin ke Excel</button><button type="button" class="btn wa kecil" id="rk-wa">💬 Bagikan ke WA</button>' +
      '<label class="rk-nama"><input type="checkbox" id="rk-pakai-nama"' + (PAKAI_NAMA ? ' checked' : '') + '> Sertakan nama siswa di pesan WA</label>' +
      '<button type="button" class="btn emas kecil" id="rk-ortu-semua">📄 Buat laporan semua anak</button></div><p class="catatan" id="rk-pesan" style="margin:4px 0 0" aria-live="polite"></p>';
    let isi;
    if (SUDUT === 'angka') {
      const ak = angkaKelas(m), lebar = ak.kol.length + 3;
      isi = ak.baris.length ? '<p class="catatan" style="margin:8px 0 4px">Angka = rata-rata kelas <b>nilai asli</b> (pengerjaan pertama) setiap latihan dan try out/tes, urut dari awal ke akhir. <small>→</small> = rata-rata setelah belajar/mengulang. <b>Ketuk baris materi</b> untuk melihat angka setiap siswa.</p>' +
        '<div class="hm-wadah"><table class="rk-angka" id="rk-angka"><thead><tr><th>Materi</th>' + ak.kol.map(k => '<th title="' + esc(k.judul) + '">' + esc(k.atas) + '<br>' + esc(k.bawah) + '</th>').join('') + '<th>Gabungan</th><th>Di bawah ' + a + '</th></tr></thead><tbody>' +
        ak.baris.map(r => '<tr class="rk-a-baris" data-no="' + r.no + '" tabindex="0"><td class="rk-materi"><span class="rk-panah">▸</span> ' + r.no + '. ' + esc(r.judul) + '</td>' +
          ak.kol.map(k => !r.sel[k.id] ? '<td class="hm-0">–</td>' : '<td class="' + kelasWarna(r.sel[k.id].n) + '" title="' + r.sel[k.id].j + ' siswa">' + bulat(r.sel[k.id].n) + (r.sel[k.id].sb > r.sel[k.id].n + 0.5 ? '<small class="rk-sb">→' + bulat(r.sel[k.id].sb) + '</small>' : '') + '</td>').join('') +
          '<td class="' + kelasWarna(r.gab) + '"><b>' + bulat(r.gab) + '</b></td><td>' + r.bawah + ' dari ' + r.dinilai + '</td></tr>' +
          '<tr class="rk-a-rinci" data-rinci="' + r.no + '" hidden><td colspan="' + lebar + '"><table class="rk-angka rk-anak"><thead><tr><th>Siswa</th>' + ak.kol.map(k => '<th>' + esc(k.atas) + '<br>' + esc(k.bawah) + '</th>').join('') + '<th>Gabungan</th></tr></thead><tbody>' +
          ak.siswa.map(s => { const o = ak.per.get(s)[r.no], g = ak.gab.get(s)[r.no]; return '<tr><td class="rk-materi">' + esc(s) + '</td>' + (o ? ak.kol.map(k => selAngka(o[k.id], true)).join('') + '<td class="' + kelasWarna(g.n) + '"><b>' + bulat(g.n) + '</b></td>' : '<td colspan="' + (ak.kol.length + 1) + '" class="hm-0">⏳ belum mengerjakan</td>') + '</tr>'; }).join('') +
          '</tbody></table></td></tr>').join('') + '</tbody></table></div>' : kosong(m);
    } else if (SUDUT === 'tingkat') {
      const t = hitungTingkat(m), pct = v => v === null || v === undefined ? '<td class="hm-0">–</td>' : '<td class="' + kelasWarna(v) + '">' + bulat(v) + '</td>';
      isi = '<div class="rk-tingkat-info"><b>🧠 Apa itu tingkat berpikir?</b> Setiap soal try out/tes diberi label sesuai Kerangka Asesmen TKA:<ul>' + ['P', 'A', 'N'].map(k => '<li>' + TINGKAT[k][0] + ' <b>' + TINGKAT[k][1] + '</b>: ' + TINGKAT[k][2] + '.</li>').join('') + '</ul><small>Dihitung dari <b>pengerjaan pertama</b> try out, tes akhir, dan latihan (V1–V4 dan latihan gratis). Angka = persen skor soal pada tingkat itu.</small></div>' +
        (!t.dinilai ? '<div class="kosong"><b>Belum ada nilai ' + esc(mapelNama(m)) + '</b>Tingkat berpikir muncul setelah siswa mengerjakan latihan, try out, atau tes akhir.</div>' :
        '<div class="rk-tingkat-kelas">' + ['P', 'A', 'N'].map(k => { const v = t.kelas[k]; return '<div class="rk-tk"><span>' + TINGKAT[k][0] + ' ' + TINGKAT[k][1] + '</span><div class="rk-tk-bar"><i class="' + (v === null ? 'hm-0' : kelasWarna(v)) + '" style="width:' + (v === null ? 0 : Math.max(3, Math.min(100, v))) + '%"></i></div><b>' + (v === null ? '–' : bulat(v)) + '</b></div>'; }).join('') + '</div>' +
        (t.lemah ? '<div class="rk-baris rk-oranye"><div class="rk-info">🎯 <b>Paling perlu dilatih kelas ini: ' + TINGKAT[t.lemah][0] + ' ' + TINGKAT[t.lemah][1] + '</b> (rata-rata ' + bulat(t.kelas[t.lemah]) + ')</div><div class="rk-kecil">' + SARAN_TINGKAT[t.lemah] + '</div></div>' : '') +
        '<p class="catatan" style="margin:8px 0 4px">Sumber: ' + [t.nTes ? t.nTes + ' try out/tes' : '', t.nLatihan ? t.nLatihan + ' latihan' : ''].filter(Boolean).join(' dan ') + ' yang sudah dikerjakan siswa.</p>' +
        '<div class="hm-wadah"><table class="rk-tabel" id="rk-tingkat"><thead><tr><th>No</th><th>Nama</th>' + ['P', 'A', 'N'].map(k => '<th>' + TINGKAT[k][0] + '<br>' + TINGKAT[k][1].replace(' & Pemahaman', '') + '</th>').join('') + '<th>Perlu dilatih</th></tr></thead><tbody>' +
        t.siswa.map((s, i) => { const r = t.per.get(s); return '<tr><td>' + (i + 1) + '</td><td>' + esc(s) + '</td>' + (!r ? '<td colspan="4" class="hm-0">⏳ Belum mengerjakan</td>' : ['P', 'A', 'N'].map(k => pct(r[k])).join('') + '<td>' + (lemahSiswa(r).map(k => TINGKAT[k][0] + ' ' + TINGKAT[k][1]).join('<br>') || '🎉 Semua ≥ ' + a) + '</td>') + '</tr>'; }).join('') + '</tbody></table></div>');
    } else if (SUDUT === 'siswa') {
      const rs = rekapSiswa(m, SUMBER);
      isi = rs.some(r => !r.kosong) ? '<div class="hm-wadah"><table class="rk-tabel"><thead><tr><th>No</th><th>Nama</th><th>Rata-rata<br><small>nilai asli</small></th><th>Tuntas</th><th>Materi yang perlu dilatih (maks. 3)</th><th class="cetak-sembunyi">Orang tua</th></tr></thead><tbody>' +
        rs.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(r.s) + '</td>' + (r.kosong ? '<td colspan="3" class="hm-0">⏳ Belum mengerjakan ' + esc(namaSumber()) + '</td>' :
          '<td><b class="' + kelasWarna(r.rata) + '">' + bulat(r.rata) + '</b></td><td>' + r.tuntas + ' dari ' + r.dinilai + '</td><td>' + (r.lemah.length ? r.lemah.map(x => esc(x.no + '. ' + x.judul) + ' <small>(' + bulat(x.n) + ')</small>').join('<br>') : '🎉 Semua tuntas') + '</td>') +
          '<td class="cetak-sembunyi"><button type="button" class="btn-mini" data-anak="' + esc(r.s) + '"' + (r.kosong ? ' disabled' : '') + '>🔢 Angka</button> <button type="button" class="btn-mini" data-ortu="' + esc(r.s) + '">📄 Laporan</button></td></tr>').join('') + '</tbody></table></div><div id="rk-anak" class="hm-wadah rk-anak-kotak" hidden></div>' : kosong(m);
    } else {
      const rm = rekapMateri(m, SUMBER);
      isi = rm.length ? '<p class="catatan" style="margin:8px 0 4px">Urut dari materi yang <b>paling lemah</b>. ✅ = nilai asli di bawah ' + a + ', tetapi sudah tuntas setelah belajar atau mengulang. 🤝 Tutor sebaya = nilai asli ≥ 90.</p>' +
        rm.map(r => '<div class="rk-baris rk-' + r.saran[0] + '"><div class="rk-kepala"><b>' + r.no + '. ' + esc(r.judul) + '</b><span class="rk-cap ' + kelasWarna(r.cap) + '" title="Capaian kelas (rata-rata nilai asli)">' + bulat(r.cap) + '</span></div>' +
          '<div class="rk-info">🔻 <b>' + r.bawah.length + ' dari ' + r.dinilai.length + '</b> siswa di bawah ' + a + (r.bawah.length > r.masih.length ? ' <small>(' + (r.bawah.length - r.masih.length) + ' sudah tuntas setelah remedial)</small>' : '') + ' · <b>' + r.saran[1] + '</b> <small>' + r.saran[2] + '</small></div>' +
          (r.bawah.length ? '<div class="ir-nama">' + r.bawah.map(chip).join('') + '</div>' : '') +
          (r.tutor.length && r.masih.length ? '<div class="rk-kecil">🤝 <b>Tutor sebaya:</b> ' + r.tutor.slice(0, 5).map(o => esc(o.s) + ' (' + bulat(o.n) + ')').join(', ') + '</div>' : '') +
          (r.belum.length ? '<div class="rk-kecil">⏳ <b>Belum mengerjakan (' + r.belum.length + '):</b> ' + r.belum.map(esc).join(', ') + '</div>' : '') +
          (r.masih.length ? '<button type="button" class="btn ghost kecil cetak-sembunyi" data-kirim="' + r.no + '">📝 Kirim latihan ke ' + r.masih.length + ' siswa yang di bawah ' + a + '</button>' : '') +
          (typeof tombolMateri === 'function' ? tombolMateri(m, r.no) : '') + '</div>').join('') : kosong(m);
    }
    el.innerHTML = kepala + isi;
    pasang(el);
  }
  const kosong = m => '<div class="kosong"><b>Belum ada nilai ' + esc(mapelNama(m)) + ' dari ' + esc(namaSumber()) + '</b>Rekap muncul setelah siswa mengerjakan latihan atau tes. Rilis latihan di tab 📋 Atur Rilis.</div>';

  function pasang(el) {
    $('rk-ambang-simpan').onclick = () => {
      const v = $('rk-ambang-n').value;
      if (!simpanAmbang(v)) { $('rk-ambang-pesan').textContent = '⚠️ Isi angka 50 sampai 95.'; return; }
      if (typeof JG.gambarUlang === 'function') JG.gambarUlang();
      gambar().then(() => { $('rk-ambang-pesan').textContent = '✅ Ambang tuntas sekarang ' + A() + '. Warna dan status sudah diperbarui.'; });
    };
    $('rk-ambang-n').onkeydown = e => { if (e.key === 'Enter') $('rk-ambang-simpan').click(); };
    $('rk-mapel').onclick = e => { const b = e.target.closest('button'); if (!b) return; MAPEL = b.dataset.m; SUMBER = 'semua'; gambar(); };
    $('rk-sumber').onchange = e => { SUMBER = e.target.value; gambar(); };
    el.querySelector('.rk-sudut').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sudut === 'peta') return bukaPeta();
      SUDUT = b.dataset.sudut; gambar();
    };
    $('rk-pakai-nama').onchange = e => { PAKAI_NAMA = e.target.checked; };
    $('rk-cetak').onclick = cetak;
    $('rk-salin').onclick = salin;
    $('rk-wa').onclick = bagikanWA;
    $('rk-ortu-semua').onclick = laporanSemua;
    el.querySelectorAll('[data-kirim]').forEach(b => b.onclick = () => kirimLatihan(MAPEL, +b.dataset.kirim));
    el.querySelectorAll('tr.rk-a-baris').forEach(tr => { const buka = () => { const r = el.querySelector('[data-rinci="' + tr.dataset.no + '"]'); r.hidden = !r.hidden; tr.classList.toggle('buka', !r.hidden); }; tr.onclick = buka; tr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(); } }; });
    el.querySelectorAll('[data-anak]').forEach(b => b.onclick = () => { const box = $('rk-anak'), s = b.dataset.anak; box.innerHTML = '<div class="ir-kepala"><b>🔢 ' + esc(s) + ' · ' + esc(mapelNama(MAPEL)) + '</b><button type="button" class="btn ghost kecil" id="rk-anak-tutup">✖ Tutup</button></div>' + tabelAnak(MAPEL, s); box.hidden = false; $('rk-anak-tutup').onclick = () => { box.hidden = true; }; box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    el.querySelectorAll('[data-ortu]').forEach(b => b.onclick = () => { if (typeof raporSiswa === 'function') raporSiswa(b.dataset.ortu); });
  }
  function bukaPeta() {
    JG.bukaTab('analisis', true);
    setTimeout(() => { const d = document.querySelector('details[data-lipat="an-peta"]'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 250);
  }
  const pesan = t => { const p = $('rk-pesan'); if (p) p.textContent = t; };

  /* ---------- cetak, salin, WA ---------- */
  function judulDok() { return 'Rekap Kelas ' + mapelNama(MAPEL) + ' (' + (SUDUT === 'angka' ? 'angka per indikator' : SUDUT === 'tingkat' ? 'tingkat berpikir' : namaSumber()) + ')'; }
  function cetak() {
    const a = A(), kop = '<div class="kop"><div><small>KELAS INTENSIF TKA · REKAP KELAS</small><h1>' + esc(judulDok()) + '</h1>Ambang tuntas: ' + a + ' · nilai asli (pengerjaan pertama)</div><div style="text-align:right">' + esc(KELAS.kelas) + '<br>' + esc(KELAS.sekolah) + '<br>' + new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }) + '</div></div>';
    let isi;
    if (SUDUT === 'angka') {
      const ak = angkaKelas(MAPEL), kepalaK = ak.kol.map(k => '<th>' + esc(k.atas) + '<br>' + esc(k.bawah) + '</th>').join('');
      const warnaC = n => n >= a ? '#dcfce7' : n >= bawahTKA() ? '#fef3c7' : '#fee2e2';
      const td = r => !r ? '<td style="text-align:center;color:#94a3b8">–</td>' : '<td style="text-align:center;background:' + warnaC(r.n) + '">' + bulat(r.n) + '</td>';
      isi = '<p style="font-size:12.5px;color:#475569">Rata-rata kelas nilai asli setiap latihan dan try out/tes, urut dari awal ke akhir.</p><table><tr><th>Materi</th>' + kepalaK + '<th>Gabungan</th><th>Di bawah ' + a + '</th></tr>' +
        ak.baris.map(r => '<tr><td>' + r.no + '. ' + esc(r.judul) + '</td>' + ak.kol.map(k => td(r.sel[k.id])).join('') + td({ n: r.gab }) + '<td>' + r.bawah + ' dari ' + r.dinilai + '</td></tr>').join('') + '</table>' +
        '<h2>Angka setiap siswa</h2>' + ak.siswa.map(s => { const o = ak.per.get(s), no = Object.keys(o).map(Number).sort((x, y) => x - y); return no.length ? '<section><h3>' + esc(s) + '</h3><table><tr><th>Materi</th>' + kepalaK + '<th>Gabungan</th></tr>' +
          no.map(n => '<tr><td>' + n + '. ' + esc(I().judulInd(MAPEL, n)) + '</td>' + ak.kol.map(k => td(o[n][k.id])).join('') + td(ak.gab.get(s)[n]) + '</tr>').join('') + '</table></section>' : ''; }).join('');
    } else if (SUDUT === 'tingkat') {
      const t = hitungTingkat(MAPEL), v = x => x === null || x === undefined ? '–' : bulat(x);
      isi = '<p style="font-size:12.5px;color:#475569">Persen skor per tingkat berpikir (Kerangka Asesmen TKA) dari pengerjaan pertama ' + [t.nTes ? t.nTes + ' try out/tes' : '', t.nLatihan ? t.nLatihan + ' latihan' : ''].filter(Boolean).join(' dan ') + '.</p><table><tr><th>Kelas</th>' + ['P', 'A', 'N'].map(k => '<th>' + TINGKAT[k][1] + '</th>').join('') + '</tr><tr><td>Rata-rata kelas</td>' + ['P', 'A', 'N'].map(k => '<td style="text-align:center">' + v(t.kelas[k]) + '</td>').join('') + '</tr></table>' +
        (t.lemah ? '<p><b>Paling perlu dilatih: ' + TINGKAT[t.lemah][1] + '.</b> ' + SARAN_TINGKAT[t.lemah].replace(/[📖🌱]/gu, '') + '</p>' : '') +
        '<table><tr><th>No</th><th>Nama</th>' + ['P', 'A', 'N'].map(k => '<th>' + TINGKAT[k][1] + '</th>').join('') + '<th>Perlu dilatih</th></tr>' + t.siswa.map((s, i) => { const r = t.per.get(s); return '<tr><td>' + (i + 1) + '</td><td>' + esc(s) + '</td>' + (!r ? '<td colspan="4">Belum mengerjakan</td>' : ['P', 'A', 'N'].map(k => '<td style="text-align:center">' + v(r[k]) + '</td>').join('') + '<td>' + (lemahSiswa(r).map(k => TINGKAT[k][1]).join(', ') || 'Semua tuntas') + '</td>') + '</tr>'; }).join('') + '</table>';
    } else if (SUDUT === 'siswa') {
      isi = '<table><tr><th>No</th><th>Nama</th><th>Rata-rata</th><th>Tuntas</th><th>Materi yang perlu dilatih</th></tr>' + rekapSiswa(MAPEL, SUMBER).map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(r.s) + '</td>' +
        (r.kosong ? '<td colspan="3">Belum mengerjakan</td>' : '<td>' + bulat(r.rata) + '</td><td>' + r.tuntas + ' dari ' + r.dinilai + '</td><td>' + (r.lemah.map(x => esc(x.judul) + ' (' + bulat(x.n) + ')').join('; ') || 'Semua tuntas') + '</td>') + '</tr>').join('') + '</table>';
    } else {
      isi = '<table><tr><th>Materi</th><th>Capaian kelas</th><th>Di bawah ' + a + '</th><th>Nama (nilai asli → setelah belajar)</th><th>Saran</th></tr>' + rekapMateri(MAPEL, SUMBER).map(r => '<tr><td>' + r.no + '. ' + esc(r.judul) + '</td><td>' + bulat(r.cap) + '</td><td>' + r.bawah.length + ' dari ' + r.dinilai.length + '</td><td>' +
        (r.bawah.map(o => esc(o.s) + ' ' + bulat(o.n) + (o.kini >= a ? ' → ' + bulat(o.kini) + ' ✅' : '')).join(', ') || '–') + (r.belum.length ? '<br><small>Belum mengerjakan: ' + r.belum.map(esc).join(', ') + '</small>' : '') + (r.tutor.length && r.masih.length ? '<br><small>Tutor sebaya: ' + r.tutor.slice(0, 5).map(o => esc(o.s)).join(', ') + '</small>' : '') + '</td><td>' + r.saran[1] + '</td></tr>').join('') + '</table>' +
        '<p style="font-size:12px;color:#64748b">🔴 Ajar ulang satu kelas = lebih dari 50% siswa belum tuntas · 🟠 Kelompok kecil = 20–50% · 🟢 Bimbingan perorangan = di bawah 20% · ✅ = tuntas setelah remedial.</p>';
    }
    bukaDokumen(judulDok(), kop + isi + '<div class="ttd"><div><p>Mengetahui,<br>Kepala Sekolah</p><div class="isi"></div><p>(............................)</p></div><div><p>Guru Kelas</p><div class="isi"></div><p><b>' + esc(KELAS.guru) + '</b></p></div></div>');
  }
  function teksTabel() {
    const a = A(), sel = v => String(v).replace(/[\t\n]/g, ' ');
    if (SUDUT === 'angka') {
      const ak = angkaKelas(MAPEL), nil = r => r ? Math.round(r.n) : '', kep = ak.kol.map(k => k.atas + ' ' + k.bawah);
      return [['Siswa', 'No materi', 'Materi'].concat(kep, ['Gabungan'])].concat(ak.baris.map(r => ['Rata-rata kelas', r.no, r.judul].concat(ak.kol.map(k => nil(r.sel[k.id])), [Math.round(r.gab)])))
        .concat(...ak.siswa.map(s => { const o = ak.per.get(s); return Object.keys(o).map(Number).sort((x, y) => x - y).map(n => [s, n, I().judulInd(MAPEL, n)].concat(ak.kol.map(k => nil(o[n][k.id])), [nil(ak.gab.get(s)[n])])); }))
        .map(b => b.map(sel).join('\t')).join('\n');
    }
    if (SUDUT === 'tingkat') { const t = hitungTingkat(MAPEL), v = x => x === null || x === undefined ? '' : Math.round(x);
      return [['No', 'Nama'].concat(['P', 'A', 'N'].map(k => TINGKAT[k][1]), ['Perlu dilatih'])].concat([['', 'Rata-rata kelas'].concat(['P', 'A', 'N'].map(k => v(t.kelas[k])), [''])], t.siswa.map((s, i) => { const r = t.per.get(s); return r ? [i + 1, s].concat(['P', 'A', 'N'].map(k => v(r[k])), [lemahSiswa(r).map(k => TINGKAT[k][1]).join('; ')]) : [i + 1, s, '', '', '', 'Belum mengerjakan']; })).map(b => b.map(sel).join('\t')).join('\n'); }
    if (SUDUT === 'siswa') return [['No', 'Nama', 'Rata-rata nilai asli', 'Materi tuntas', 'Materi dinilai', 'Materi yang perlu dilatih']].concat(rekapSiswa(MAPEL, SUMBER).map((r, i) => r.kosong ? [i + 1, r.s, '', '', '', 'Belum mengerjakan'] :
      [i + 1, r.s, Math.round(r.rata), r.tuntas, r.dinilai, r.lemah.map(x => x.judul + ' (' + Math.round(x.n) + ')').join('; ')])).map(b => b.map(sel).join('\t')).join('\n');
    return [['No materi', 'Materi', 'Capaian kelas', 'Jumlah di bawah ' + a, 'Jumlah dinilai', 'Nama (nilai asli → setelah belajar)', 'Belum mengerjakan', 'Tutor sebaya', 'Saran']].concat(rekapMateri(MAPEL, SUMBER).map(r =>
      [r.no, r.judul, Math.round(r.cap), r.bawah.length, r.dinilai.length, r.bawah.map(o => o.s + ' ' + Math.round(o.n) + (o.kini >= a ? ' → ' + Math.round(o.kini) + ' tuntas' : '')).join(', '), r.belum.join(', '), r.tutor.map(o => o.s).join(', '), r.saran[1].replace(/^\S+\s/, '')])).map(b => b.map(sel).join('\t')).join('\n');
  }
  async function salin() {
    const t = teksTabel();
    try { await navigator.clipboard.writeText(t); pesan('✅ Tersalin. Buka Excel atau Google Sheets, klik sel A1, lalu tempel (Ctrl+V).'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); pesan('✅ Tersalin. Tempel di Excel (Ctrl+V).'); } catch (x) { pesan('Gagal menyalin. Coba lagi.'); } ta.remove(); }
  }
  function teksWA() {
    const a = A(), nm = PAKAI_NAMA;
    let t = '📋 *Rekap Kelas ' + mapelNama(MAPEL) + '*\n' + KELAS.kelas + ' · ' + KELAS.sekolah + '\nSumber: ' + namaSumber() + ' · ambang tuntas ' + a + '\n';
    if (SUDUT === 'tingkat') {
      const tk = hitungTingkat(MAPEL);
      t = '🧠 *Tingkat Berpikir ' + mapelNama(MAPEL) + '*\n' + KELAS.kelas + ' · ' + KELAS.sekolah + '\nDari latihan dan try out/tes (pengerjaan pertama) · ' + tk.dinilai + ' siswa\n\n' + ['P', 'A', 'N'].map(k => TINGKAT[k][0] + ' ' + TINGKAT[k][1] + ': ' + (tk.kelas[k] === null ? '–' : Math.round(tk.kelas[k]))).join('\n') + '\n';
      if (tk.lemah) t += '\n🎯 Paling perlu dilatih: *' + TINGKAT[tk.lemah][1] + '*\n' + SARAN_TINGKAT[tk.lemah] + '\n';
      if (nm) { const kurang = tk.siswa.filter(s => tk.per.get(s) && lemahSiswa(tk.per.get(s)).length); if (kurang.length) t += '\n*Perlu berlatih:*\n' + kurang.map(s => '• ' + s + ': ' + lemahSiswa(tk.per.get(s)).map(k => TINGKAT[k][1]).join(', ')).join('\n') + '\n'; }
    } else if (SUDUT === 'siswa') {
      const rs = rekapSiswa(MAPEL, SUMBER).filter(r => !r.kosong), kurang = rs.filter(r => r.lemah.length);
      t += '\n👩‍🎓 ' + rs.length + ' siswa bernilai · ' + (rs.length - kurang.length) + ' siswa tuntas semua materi\n';
      if (kurang.length) t += nm ? '\n*Perlu berlatih lagi:*\n' + kurang.map(r => '• ' + r.s + ': ' + r.lemah.map(x => x.judul).join(', ')).join('\n') + '\n' : '🎯 ' + kurang.length + ' siswa masih perlu berlatih pada 1–3 materi.\n';
    } else {
      const rm = rekapMateri(MAPEL, SUMBER);
      t += '\n📉 *Materi terlemah*\n' + rm.slice(0, 5).map((r, i) => (i + 1) + '. ' + r.judul + ': capaian ' + Math.round(r.cap) + ', ' + r.masih.length + ' dari ' + r.dinilai.length + ' siswa belum tuntas' + (nm && r.masih.length ? ' (' + r.masih.map(o => o.s).join(', ') + ')' : '') + ' → ' + r.saran[1].replace(/^\S+\s/, '')).join('\n') + '\n';
      const tuntas = rm.filter(r => !r.masih.length).length; if (tuntas) t += '\n✅ ' + tuntas + ' materi sudah tuntas semua siswa.\n';
    }
    return t + '\n— ' + KELAS.guru;
  }
  function bagikanWA() { window.open('https://wa.me/?text=' + encodeURIComponent(teksWA()), '_blank', 'noopener'); }

  /* ---------- kirim latihan ke siswa yang belum tuntas ---------- */
  function kirimLatihan(m, no) {
    const r = rekapMateri(m, SUMBER).find(x => x.no === no); if (!r) return;
    const a = A(), id = J.id(m, no, 1), adaV1 = (JALUR_TKA.ada || []).includes(id), dibuka = (DATA.rilis || []).includes(id);
    const nama = r.masih.map(o => o.s), tautan = tautanKelas(KELAS);
    const teks = pakaiNama => 'Anak-anak ' + KELAS.kelas + ' 👋\n\n' + (pakaiNama ? 'Untuk *' + nama.join(', ') + '*, ' : 'Bagi yang nilainya belum mencapai ' + a + ' pada materi ini, ') +
      'mari berlatih lagi materi *' + r.judul + '* (' + mapelNama(m) + ').\n\n👉 Buka Peta Belajar: ' + tautan + '\nPilih namamu, kerjakan *🌱 ' + V[1].kode + ' ' + r.judul + '*, baca pembahasannya, lalu ulangi sampai nilaimu minimal ' + a + '. Semangat! 💪\n— ' + KELAS.guru;
    let d = $('dlg-rk-kirim');
    if (!d) { d = document.createElement('dialog'); d.id = 'dlg-rk-kirim'; d.className = 'rk-dialog'; document.body.appendChild(d); }
    d.innerHTML = '<h2 style="margin:0 0 4px">📝 Kirim latihan</h2><p class="sub" style="margin:0 0 8px">' + esc(no + '. ' + r.judul) + ' · ' + esc(mapelNama(m)) + '</p>' +
      '<p style="margin:0 0 6px"><b>' + nama.length + ' siswa belum tuntas (di bawah ' + a + '):</b></p><div class="ir-nama">' + r.masih.map(chip).join('') + '</div>' +
      (r.tutor.length ? '<p class="catatan" style="margin:8px 0 0">🤝 Tutor sebaya yang dapat membantu: ' + r.tutor.slice(0, 5).map(o => esc(o.s)).join(', ') + '</p>' : '') +
      '<p style="margin:10px 0 4px"><b>Latihan yang disarankan:</b> 🌱 ' + esc(V[1].kode + ' ' + r.judul) + ' (boleh diulang sampai tuntas).</p>' +
      (!adaV1 ? '<p class="catatan">Latihan untuk materi ini belum tersedia.</p>' : dibuka ? '<p class="catatan">✅ Latihan ini sudah terbuka di Peta Belajar.</p>' : '<p class="catatan">🔒 Latihan ini belum dibuka. <button type="button" class="btn kecil" id="rk-buka">🔓 Buka sekarang</button></p>') +
      '<label class="rk-nama" style="margin-top:8px"><input type="checkbox" id="rk-kirim-nama"> Sebut nama siswa di pesan (kirim ke siswa langsung, bukan ke grup)</label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><a class="btn wa" id="rk-kirim-wa" target="_blank" rel="noopener">💬 Kirim lewat WA</a><button type="button" class="btn ghost" id="rk-salin-nama">📋 Salin daftar nama</button><button type="button" class="btn ghost" onclick="this.closest(\'dialog\').close()">Tutup</button></div><p class="catatan" id="rk-kirim-pesan" aria-live="polite"></p>';
    const perbarui = () => { $('rk-kirim-wa').href = 'https://wa.me/?text=' + encodeURIComponent(teks($('rk-kirim-nama').checked)); };
    perbarui(); $('rk-kirim-nama').onchange = perbarui;
    $('rk-salin-nama').onclick = async () => { try { await navigator.clipboard.writeText(nama.join('\n')); $('rk-kirim-pesan').textContent = '✅ Daftar nama tersalin.'; } catch (e) { $('rk-kirim-pesan').textContent = nama.join(', '); } };
    const bk = $('rk-buka');
    if (bk) bk.onclick = async () => {
      bk.disabled = true; $('rk-kirim-pesan').textContent = 'Membuka latihan…';
      const res = await TKA.api({ aksi: 'simpanRilis', kode: KELAS.kode, pin: KELAS.pin, dibuka: [...new Set((DATA.rilis || []).concat(id))] });
      if (!res.ok) { bk.disabled = false; $('rk-kirim-pesan').textContent = res.pesan || 'Gagal membuka. Coba lagi.'; return; }
      DATA.rilis = res.rilis; JG.gambarSemua();
      bk.parentElement.innerHTML = '✅ Latihan sudah terbuka di Peta Belajar. Silakan kirim pesannya.';
      $('rk-kirim-pesan').textContent = '';
    };
    d.showModal();
  }

  /* ---------- laporan untuk orang tua ---------- */
  /** Data satu anak: materi dikuasai, maks. 3 materi untuk dilatih (dengan kegiatan di rumah), kemajuan awal → sekarang. */
  function dataOrtu(nama) {
    const a = A(), kuasai = [], latih = [];
    let dinilai = 0;
    Object.keys(JALUR_TKA.mapel).forEach(m => {
      const o = hitung(m, 'semua').per.get(nama) || {};
      Object.keys(o).map(Number).filter(no => o[no].cukup).forEach(no => {
        dinilai++;
        const x = { m, no, judul: I().judulInd(m, no), n: o[no].n, kini: o[no].kini };
        (x.kini >= a ? kuasai : latih).push(x);
      });
    });
    latih.sort((x, y) => x.n - y.n);
    // kemajuan: nilai pengerjaan pertama setiap latihan/tes, urut waktu
    const k = I().kn(nama), pertamaPaket = new Map();
    ((DATA && DATA.baris) || []).filter(b => I().kn(b.nama) === k).forEach(b => { const p = pertamaPaket.get(b.paket); if (!p || waktu(b.waktu) < waktu(p.waktu)) pertamaPaket.set(b.paket, b); });
    const urut = [...pertamaPaket.values()].sort((x, y) => waktu(x.waktu) - waktu(y.waktu)).map(b => Number(b.nilai) || 0);
    const kemajuan = urut.length >= 4 ? { awal: rataDari(urut.slice(0, 3)), kini: rataDari(urut.slice(-3)), jumlah: urut.length } : null;
    const xk = I().petaKemajuan().get(k);
    const belum = (DATA.rilis || []).filter(id => { const it = J.info(id); return it && it.jenis === 'jb' && I().keadaan(id, xk && xk.data[id]).k === 'belum'; }).length;
    const jmlTes = [...pertamaPaket.keys()].filter(id => !/^(jb|lt)-/.test(id)).length;
    return { nama, kuasai, latih: latih.slice(0, 3), sisaLatih: latih.length, dinilai, kemajuan, latihanSelesai: urut.length, jmlTes, belum };
  }
  /** Belum ada nilai per materi: bedakan anak yang sudah ikut try out/tes, sudah mulai berlatih, dan belum mulai (22 Des 2026). */
  function belumPerMateri(r) {
    if (r.jmlTes) return ['Ananda sudah mengikuti ' + r.jmlTes + ' try out/tes', 'Latihan per materi belum dikerjakan, jadi laporan per materi belum bisa ditampilkan. Mohon ajak ananda membuka', 'dan mulai dari latihan yang paling atas.'];
    if (r.latihanSelesai) return ['Ananda sudah mulai berlatih', 'Hasilnya belum cukup untuk dinilai per materi. Mohon ajak ananda membuka', 'dan melanjutkan latihannya.'];
    return ['Belum ada hasil latihan', 'Ananda belum mengerjakan latihan. Mohon ajak ananda membuka', 'dan mulai dari latihan yang paling atas.'];
  }
  function htmlOrtu(r, catatan) {
    const a = A(), perMapel = daftar => Object.keys(JALUR_TKA.mapel).map(m => { const x = daftar.filter(o => o.m === m); return x.length ? '<p style="margin:4px 0"><b>' + esc(mapelNama(m)) + ' (' + x.length + ' materi):</b> ' + x.slice(0, 5).map(o => esc(o.judul)).join(', ') + (x.length > 5 ? ', dan ' + (x.length - 5) + ' materi lainnya' : '') + '.</p>' : ''; }).join('');
    const naik = r.kemajuan ? Math.round(r.kemajuan.kini - r.kemajuan.awal) : 0;
    return '<div class="kop"><div><small>KELAS INTENSIF TKA · LAPORAN UNTUK ORANG TUA</small><h1>Laporan Belajar Ananda</h1>Perkembangan latihan persiapan TKA (Matematika dan Bahasa Indonesia)</div><div style="text-align:right">' + new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }) + '</div></div>' +
      '<table class="id"><tr><td>Nama</td><td>' + esc(r.nama) + '</td><td>Kelas</td><td>' + esc(KELAS.kelas) + '</td></tr><tr><td>Sekolah</td><td>' + esc(KELAS.sekolah) + '</td><td>Guru</td><td>' + esc(KELAS.guru) + '</td></tr></table>' +
      (!r.dinilai ? (([j, k, l]) => '<h2>' + j + '</h2><p>' + k + ' <b>Peta Belajar</b> ' + l + '</p>')(belumPerMateri(r)) :
        '<h2>📊 Nilai per materi</h2><p style="margin:0 0 4px;font-size:12.5px;color:#475569">Nilai pengerjaan pertama setiap latihan dan try out/tes, urut dari awal ke akhir (→ = setelah belajar). Hijau = sudah mencapai ' + a + '.</p>' +
          Object.keys(JALUR_TKA.mapel).map(m => { const t = tabelAnak(m, r.nama); return t ? '<h3>' + esc(mapelNama(m)) + '</h3>' + t.replace(/ class="(hm-[bck0])"/g, (x, c) => ' style="text-align:center;background:' + ({ 'hm-b': '#dcfce7', 'hm-c': '#fef3c7', 'hm-k': '#fee2e2', 'hm-0': '#f8fafc' })[c] + '"') : ''; }).join('') +
        '<h2>🌟 Yang sudah dikuasai ananda</h2>' + (r.kuasai.length ? '<p style="margin:0 0 4px">Ananda sudah menguasai <b>' + r.kuasai.length + ' dari ' + r.dinilai + ' materi</b> yang sudah dilatih:</p>' + perMapel(r.kuasai) : '<p>Ananda sedang berproses. Setiap latihan yang dikerjakan dengan sungguh-sungguh membawa ananda makin dekat ke tujuan.</p>') +
        (r.kemajuan ? '<h2>📈 Kemajuan ananda</h2><p style="margin:0">Rata-rata nilai 3 latihan pertama <b>' + bulat(r.kemajuan.awal) + '</b> → 3 latihan terakhir <b>' + bulat(r.kemajuan.kini) + '</b>' +
          (naik > 0 ? ' (<b>naik ' + naik + ' poin</b> 🎉)' : naik < 0 ? ' (turun ' + (-naik) + ' poin; mohon bantu ananda tetap semangat berlatih)' : ' (stabil)') + '. Sudah ' + r.latihanSelesai + ' latihan dan tes dikerjakan.</p>' : '') +
        '<h2>🎯 Yang perlu dilatih' + (r.latih.length ? ' (maksimal 3)' : '') + '</h2>' + (r.latih.length ? '<table><tr><th style="width:38%">Materi</th><th>Kegiatan di rumah (10–15 menit)</th></tr>' + r.latih.map(x => '<tr><td><b>' + esc(x.judul) + '</b><br><small>' + esc(mapelNama(x.m)) + '</small></td><td>' + esc(kegiatanRumah(x.m, x.no)) + '</td></tr>').join('') + '</table>' +
          (r.sisaLatih > 3 ? '<p style="margin:4px 0 0;font-size:12.5px;color:#475569">Guru akan membimbing materi lainnya secara bertahap di sekolah.</p>' : '') : '<p>🎉 Semua materi yang sudah dilatih sudah dikuasai. Pertahankan dengan berlatih rutin.</p>')) +
      (r.latihanSelesai ? htmlTingkatOrtu(r.nama) : '') +
      (r.belum ? '<p style="margin:8px 0 0">📌 Ada <b>' + r.belum + ' latihan</b> dari guru yang belum dikerjakan ananda di Peta Belajar.</p>' : '') +
      '<h2>🏠 Cara mendampingi di rumah</h2><ul><li>Berikan pujian atas usaha ananda, bukan hanya pada nilainya.</li><li>Sediakan waktu belajar rutin 20–30 menit setiap hari. Sedikit tetapi teratur lebih baik.</li><li>Pastikan ananda cukup tidur dan sarapan sebelum belajar atau ujian.</li></ul>' +
      (catatan ? '<h2>Catatan guru</h2><div class="catatan">' + esc(catatan).replace(/\n/g, '<br>') + '</div>' : '') +
      '<p style="font-size:11.5px;color:#64748b;margin-top:10px">Laporan ini berisi hasil latihan ananda sendiri, tanpa peringkat dan tanpa membandingkan dengan anak lain. "Dikuasai" = nilai minimal ' + a + ' pada latihan dan tes materi itu. Materi yang baru dinilai dari satu soal tes hanya tampil di tabel, belum dimasukkan ke daftar dikuasai/perlu dilatih. Ini hasil latihan, bukan nilai resmi TKA.</p>' +
      '<div class="ttd"><div><p>Orang tua/Wali</p><div class="isi"></div><p>(............................)</p></div><div><p>Guru Kelas</p><div class="isi"></div><p><b>' + esc(KELAS.guru) + '</b></p></div></div>';
  }
  function teksOrtuWA(r, catatan) {
    const a = A();
    let t = 'Assalamu’alaikum/Salam sejahtera, Bapak/Ibu orang tua/wali *' + r.nama + '* 🙏\n\nBerikut perkembangan latihan TKA ananda di ' + KELAS.kelas + ':\n';
    if (!r.dinilai) { const [j, k] = belumPerMateri(r); t += '\n' + (r.latihanSelesai ? j + '. ' : '') + k + ' Peta Belajar 👉 ' + tautanKelas(KELAS) + '\n'; }
    else {
      t += '\n🌟 *Sudah dikuasai:* ' + r.kuasai.length + ' dari ' + r.dinilai + ' materi' + (r.kuasai.length ? ' (' + r.kuasai.slice(0, 4).map(x => x.judul).join(', ') + (r.kuasai.length > 4 ? ', dan lainnya' : '') + ')' : '') + '\n';
      if (r.kemajuan) { const n = Math.round(r.kemajuan.kini - r.kemajuan.awal); t += '📈 *Kemajuan:* rata-rata ' + Math.round(r.kemajuan.awal) + ' → ' + Math.round(r.kemajuan.kini) + (n > 0 ? ' (naik ' + n + ' poin 🎉)' : '') + '\n'; }
      if (r.latih.length) t += '\n🎯 *Perlu dilatih & kegiatan di rumah:*\n' + r.latih.map((x, i) => (i + 1) + '. *' + x.judul + '* (' + mapelNama(x.m) + ')\n   🏠 ' + kegiatanRumah(x.m, x.no)).join('\n') + '\n';
      else t += '\n🎉 Semua materi yang sudah dilatih sudah dikuasai (nilai minimal ' + a + ').\n';
      if (r.belum) t += '\n📌 Ada ' + r.belum + ' latihan dari guru yang belum dikerjakan. Buka Peta Belajar 👉 ' + tautanKelas(KELAS) + '\n';
    }
    if (r.latihanSelesai && teksTingkatOrtu(r.nama)) t += '\n' + teksTingkatOrtu(r.nama);
    return t + (catatan ? '\n*Catatan guru:* ' + catatan + '\n' : '') + '\nMohon dampingi ananda berlatih 20–30 menit setiap hari. Terima kasih.\n— ' + KELAS.guru;
  }
  async function laporanOrtu(nama, mode, catatan) {
    await siapkan();
    const r = dataOrtu(nama);
    if (mode === 'wa') return window.open('https://wa.me/?text=' + encodeURIComponent(teksOrtuWA(r, catatan)), '_blank', 'noopener');
    bukaDokumen('Laporan Belajar ' + nama, htmlOrtu(r, catatan));
  }
  async function laporanSemua() {
    if (!cekPremiumUntuk('Laporan untuk orang tua')) return;
    await siapkan();
    const siswa = I().namaSiswa(); if (!siswa.length) { pesan('Daftar siswa masih kosong.'); return; }
    const isi = siswa.map((s, i) => '<div class="lap"' + (i < siswa.length - 1 ? ' style="page-break-after:always;break-after:page"' : '') + '>' + htmlOrtu(dataOrtu(s), '') + '</div>').join('');
    bukaDokumen('Laporan Orang Tua ' + KELAS.kelas, '<style>@media print{.tombol-info{display:none}}</style><p class="tombol-info" style="font-size:12px;color:#64748b">📄 ' + siswa.length + ' laporan, satu halaman per anak. Cetak lalu bagikan kepada setiap orang tua. Jangan dibagikan di grup.</p>' + isi);
  }

  return { gambar, laporanOrtu, dataOrtu, rekapMateri, rekapSiswa, siapkan, kegiatanRumah, simpanAmbang };
})();
