/* 🧭 Asesmen Awal: langkah 1 kelas baru (keputusan pemilik 31 Des 2026).
   - Kelas baru: menu lain terkunci sampai 80% siswa selesai di kedua mapel, atau 7 hari setelah kelas dibuat. Penentunya server (DATA.awal).
   - Kelas lama: tidak pernah dikunci; yang belum mengerjakan mendapat kartu pengingat, yang sudah tidak melihat apa pun.
   Dipakai di guru.html setelah jalur-guru.js. */
const AWAL = (() => {
  const MP = [['mat', 'Matematika'], ['bi', 'Bahasa Indonesia']], HARI = 864e5, DURASI = 75;
  const KUNCI_TAB = { rilis: 'Atur Rilis', analisis: 'Analisis', rekap: 'Rekap Kelas', cetak: 'Cetak Soal', ujian: 'Ujian Serentak', riwayat: 'Riwayat Lama' };
  let PANTAU_ID = '', LEWAT = false, UBAH = '';
  const st = () => (typeof DATA !== 'undefined' && DATA && DATA.awal) || null;
  const terkunci = () => !!(st() && st().terkunci);
  const jam = w => new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const tgl = w => new Date(w).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const kini = () => Date.now() + (DATA.sekarang ? DATA.sekarang - (DATA._diterima || Date.now()) : 0);
  const jadwal = m => ((DATA.ujian) || []).filter(u => u.paket === st().paket[m] && u.status !== 'BATAL').sort((a, b) => b.mulai - a.mulai);
  const isoTgl = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  /** Hari sekolah ke-n dari besok (Minggu dan 1 Januari dilewati). */
  function hariSekolah(n) { const d = new Date(); for (let i = 0; i < n; i++) do d.setDate(d.getDate() + 1); while (d.getDay() === 0 || (d.getMonth() === 0 && d.getDate() === 1)); return isoTgl(d); }
  const ingatKey = () => 'tka-awal-nanti-' + KELAS.kode;

  /* ---------- hasil: materi dari yang terlemah ---------- */
  function materi(m) {
    const pertama = new Map(), id = st().paket[m];
    (DATA.baris || []).filter(b => b.paket === id && b.ujian && b.nilai > 0).forEach(b => { const k = JG.inti.kn(b.nama), x = pertama.get(k); if (!x || new Date(b.waktu) < new Date(x.waktu)) pertama.set(k, b); });
    const a = [...pertama.values()]; if (!a.length) return null;
    const rata = a.reduce((s, b) => s + b.nilai, 0) / a.length;
    const per = a[0].skor.map((_, i) => ({ no: i + 1, r: Math.round(a.reduce((s, b) => s + (b.skor[i] || 0), 0) / a.length * 100) }));
    return { n: a.length, rata, per: per.sort((x, y) => x.r - y.r || x.no - y.no) };
  }
  function hasil() {
    const isi = MP.map(([m, nama]) => {
      const h = materi(m); if (!h) return '';
      const lemah = h.per.filter(x => x.r < ambangTKA()).slice(0, 5);
      return '<div class="aw-hasil"><h3>' + nama + ' <small>' + h.n + ' siswa · rata-rata ' + angka(Math.round(h.rata)) + '</small></h3>' + (lemah.length ? '<ol>' + lemah.map(x => '<li><span>' + esc(JG.inti.judulInd(m, x.no)) + '</span><i><u style="width:' + Math.max(3, x.r) + '%"></u></i><b>' + x.r + '</b></li>').join('') + '</ol>' : '<p class="aw-jadwal">👏 Semua materi sudah mencapai ' + ambangTKA() + '.</p>') + '</div>';
    }).join('');
    return isi ? '<p class="aw-ket"><b>Materi yang paling perlu dibantu</b> (rata-rata skor kelas di bawah ' + ambangTKA() + '):</p><div class="aw-dua">' + isi + '</div>' : '';
  }
  /** V1 dari dua materi terlemah tiap mapel yang belum dibuka. */
  function saran() {
    const buka = new Set(DATA.rilis || []);
    return MP.flatMap(([m]) => { const h = materi(m); return h ? h.per.filter(x => x.r < ambangTKA()).slice(0, 5).map(x => TKA.jalur.id(m, x.no, 1)).filter(id => !buka.has(id)).slice(0, 2) : []; });
  }

  /* ---------- baris satu mapel ---------- */
  function barisMapel(m, nama, urut) {
    const s = st(), now = kini(), J = jadwal(m), u = J[0], n = s[m], cukup = s.siswa && n >= s.perlu;
    const form = !cukup && (!u || now > u.selesai || UBAH === m);
    let h = '<div class="aw-mapel' + (cukup ? ' ok' : '') + '" data-m="' + m + '"><div class="aw-judul"><b>' + (cukup ? '✅ ' : '') + nama + '</b><span>' + n + ' dari ' + s.siswa + ' siswa selesai</span></div>' +
      '<div class="aw-batang" role="img" aria-label="' + n + ' siswa selesai, perlu ' + s.perlu + '"><u style="width:' + (s.siswa ? Math.min(100, n / s.siswa * 100) : 0) + '%"></u></div>';
    if (cukup) return h + '</div>';
    if (u && now <= u.selesai) {
      h += '<p class="aw-jadwal">' + (now >= u.mulai ? '🟢 <b>Sedang berlangsung</b> sampai pukul ' + jam(u.selesai) : '🗓️ ' + tgl(u.mulai) + ', pukul ' + jam(u.mulai) + '–' + jam(u.selesai)) + '</p>' +
        '<div class="aw-aksi"><button class="btn wa kecil" type="button" data-aw="wa" data-id="' + u.id + '">Bagikan ke WhatsApp</button><button class="btn ghost kecil" type="button" data-aw="salin" data-id="' + u.id + '">🔗 Salin tautan</button><button class="btn ghost kecil" type="button" data-aw="pantau" data-id="' + u.id + '">👀 Pantau</button>' +
        (now < u.mulai ? '<button class="btn ghost kecil" type="button" data-aw="batal" data-id="' + u.id + '">✕ Batalkan</button>' : '') + '</div><div class="uj-pantau" hidden></div>';
    }
    if (form) h += (u ? '<p class="aw-jadwal">Baru ' + n + ' siswa selesai, perlu ' + s.perlu + '. Jadwalkan <b>susulan</b> untuk yang belum; siswa yang sudah selesai tidak perlu mengulang.</p>' : '') +
      '<div class="aw-form"><label>Tanggal<input type="date" data-aw-tgl value="' + hariSekolah(u ? 1 : urut) + '" min="' + isoTgl(new Date()) + '"></label><label>Jam mulai<input type="time" data-aw-jam value="08:00"></label>' +
      '<button class="btn hijau" type="button" data-aw="jadwal">' + (u ? 'Jadwalkan susulan' : 'Jadwalkan') + '</button></div>';
    return h + '<p class="salah" data-aw-pesan role="status"></p></div>';
  }

  /* ---------- kartu ---------- */
  function gambar() {
    const el = $('k-awal'), s = st(); if (!el) return;
    const kunci = terkunci(), adaHasil = s && (s.mat || s.bi);
    // tampil: kelas terkunci; kelas (lama/baru) yang belum; atau hasil yang belum ditutup setelah selesai
    const tutup = s && s.sudah && (!s.selesai || TKA.simpan.get('tka-awal-tutup-' + KELAS.kode, 0));
    const nanti = !kunci && !adaHasil && s && !jadwal('mat').length && !jadwal('bi').length && Number(TKA.simpan.get(ingatKey(), 0)) > Date.now();
    const mulai = !kunci && s && !s.siswa && !(DATA.rilis || []).length;   // kelas lama yang belum mulai: kartu tiga langkah yang meminta nama siswa
    el.hidden = !s || tutup || nanti || mulai;
    tandaiTab();
    const atas = $('v-dasbor'), asal = document.querySelector('[data-panel="ringkas"]');
    const diAtas = kunci || (s && s.selesai && !(DATA.rilis || []).length);
    if (diAtas && atas && el.parentElement !== atas) atas.prepend(el);
    if (!diAtas && asal && el.parentElement !== asal) asal.prepend(el);
    if (el.hidden) { el.innerHTML = ''; return; }
    if (kunci && KUNCI_TAB[JG.tab()]) JG.bukaTab('ringkas', false);
    if (s.selesai) {
      const ids = saran();
      el.innerHTML = '<h2>🎉 Asesmen awal selesai. Semua menu sudah terbuka</h2>' + hasil() +
        '<div class="aw-aksi">' + (ids.length ? '<button class="btn hijau" type="button" data-aw="buka">Buka latihan V1 untuk ' + ids.length + ' materi terlemah ›</button>' : '') + '<button class="btn ghost" type="button" data-aw="tutup">Tutup kartu ini</button></div><p class="salah" data-aw-umum role="status"></p>';
    } else if (!s.siswa) {
      el.innerHTML = '<h2>' + (kunci ? '🧭 Langkah 1: isi nama siswa' : '🧭 Asesmen awal: isi nama siswa dulu') + '</h2><p class="aw-ket">Tulis satu nama per baris. Boleh disalin dari Excel atau WhatsApp. Sesudah itu Bapak/Ibu menjadwalkan <b>asesmen awal</b> untuk seluruh siswa.</p>' +
        '<textarea id="aw-nama" rows="6" aria-label="Daftar nama siswa" placeholder="Contoh:&#10;Aisyah Putri&#10;Bima Saputra"></textarea><div class="aw-aksi"><button class="btn hijau" type="button" data-aw="nama">Simpan dan lanjut ›</button>' + (kunci ? '' : '<button class="btn ghost" type="button" data-aw="nanti">Ingatkan 3 hari lagi</button>') + '</div><p class="salah" data-aw-umum role="status"></p>';
    } else {
      el.innerHTML = '<h2>' + (kunci ? '🧭 Langkah 1: asesmen awal seluruh siswa' : '🧭 Kelas ini belum melakukan asesmen awal') + '</h2>' +
        '<p class="aw-ket">Semua siswa mengerjakan <b>30 soal per mapel</b> (75 menit) secara serentak. Hasilnya menunjukkan materi yang sudah dan belum dikuasai, sehingga latihan bisa dimulai dari yang paling perlu. <b>Gratis</b> untuk semua kelas.</p>' +
        (kunci ? '<p class="aw-kunci">🔒 Menu lain terbuka setelah <b>' + s.perlu + ' dari ' + s.siswa + ' siswa</b> selesai di kedua mapel, atau otomatis pada <b>' + tgl(s.buka) + '</b>. Sambil menunggu, <a href="materi.html" target="_blank" rel="noopener">📖 Materi</a>, <a href="./" target="_blank" rel="noopener">contoh soal TKA</a>, dan panduan tetap dapat dibuka.</p>'
          : '<p class="aw-kunci lama">Latihan yang sedang berjalan tidak berubah dan tidak ada menu yang dikunci.</p>') +
        MP.map(([m, nama], i) => barisMapel(m, nama, i + 1)).join('') + (adaHasil ? hasil() : '') +
        (kunci || adaHasil || jadwal('mat').length || jadwal('bi').length ? '' : '<div class="aw-aksi"><button class="btn ghost kecil" type="button" data-aw="nanti">Ingatkan 3 hari lagi</button></div>') + '<p class="salah" data-aw-umum role="status"></p>';
    }
    pasang(el);
  }
  function kirimWA(u) {
    const nama = MP.find(([m]) => st().paket[m] === u.paket)[1];
    const pesan = '📢 *Asesmen Awal TKA ' + KELAS.kelas + '*\n' + nama + ' · 30 soal\n🗓️ ' + new Date(u.mulai).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '\n⏰ Pukul ' + jam(u.mulai) + '–' + jam(u.selesai) + '\n👉 ' + tautanUjian(u.id) +
      '\n\nBuka tautan sebelum jam mulai, lalu pilih namamu. Kerjakan sendiri dan sejujurnya, ya. Hasilnya dipakai untuk memilih latihan yang cocok untukmu, bukan untuk nilai rapor.\n— ' + KELAS.guru;
    window.open('https://wa.me/?text=' + encodeURIComponent(pesan), '_blank', 'noopener');
  }
  function pasang(el) {
    el.onclick = async e => {
      const b = e.target.closest('[data-aw]'); if (!b) return;
      const a = b.dataset.aw, kotak = b.closest('.aw-mapel'), pesan = t => { const p = (kotak || el).querySelector(kotak ? '[data-aw-pesan]' : '[data-aw-umum]'); if (p) p.textContent = t; };
      const u = b.dataset.id && (DATA.ujian || []).find(x => x.id === b.dataset.id);
      const kirim = async (req, tunggu) => { b.disabled = true; pesan(tunggu); const r = await TKA.api(Object.assign({ kode: KELAS.kode, pin: KELAS.pin }, req)); if (!r.ok) { b.disabled = false; pesan(r.pesan || 'Belum berhasil. Coba lagi.'); return null; } return r; };
      if (a === 'wa') return kirimWA(u);
      if (a === 'salin') { try { await navigator.clipboard.writeText(tautanUjian(u.id)); b.textContent = '✔ Tersalin'; } catch (x) { prompt('Salin tautan ini:', tautanUjian(u.id)); } return; }
      if (a === 'pantau') return pantauUjian(u.id, kotak.querySelector('.uj-pantau'));
      if (a === 'tutup') { TKA.simpan.set('tka-awal-tutup-' + KELAS.kode, 1); gambar(); return JG.segarMulai(); }
      if (a === 'nanti') { TKA.simpan.set(ingatKey(), Date.now() + 3 * HARI); return gambar(); }
      if (a === 'nama') {
        const isi = $('aw-nama').value.trim(); if (!isi) { pesan('Tulis minimal satu nama.'); $('aw-nama').focus(); return; }
        if (await kirim({ aksi: 'aturSiswa', siswa: isi }, 'Menyimpan…')) await muat();
        return;
      }
      if (a === 'jadwal') {
        const mulai = new Date(kotak.querySelector('[data-aw-tgl]').value + 'T' + kotak.querySelector('[data-aw-jam]').value).getTime();
        if (!mulai) { pesan('Isi tanggal dan jam mulai.'); return; }
        const r = await kirim({ aksi: 'buatUjian', paket: st().paket[kotak.dataset.m], mulai, durasi: DURASI, ketat: false }, 'Menyimpan jadwal…');
        if (r) { DATA.ujian = r.daftar; gambar(); gambarUjian(); }
        return;
      }
      if (a === 'batal') {
        if (!confirm('Batalkan jadwal ini? Siswa tidak dapat membuka tautannya lagi.')) return;
        const r = await kirim({ aksi: 'batalUjian', id: u.id }, 'Membatalkan…'); if (r) { DATA.ujian = r.daftar; gambar(); gambarUjian(); }
        return;
      }
      if (a === 'buka') {
        const ids = saran(), r = await kirim({ aksi: 'simpanRilis', dibuka: [...new Set((DATA.rilis || []).concat(ids))] }, 'Membuka latihan…');
        if (r) { DATA.rilis = r.rilis; if (r.rilisWaktu) DATA.rilisWaktu = r.rilisWaktu; TKA.simpan.set('tka-awal-tutup-' + KELAS.kode, 1); JG.gambarSemua(); await window.gambar(); JG.setelahRilis(ids); }
      }
    };
  }

  /* ---------- kunci menu ---------- */
  function tandaiTab() {
    const k = terkunci();
    document.querySelectorAll('#tab-dasbor button').forEach(b => { const t = k && !!KUNCI_TAB[b.dataset.tab]; b.classList.toggle('terkunci', t); b.title = t ? 'Terbuka setelah asesmen awal' : ''; });
  }
  /** true bila tab itu terkunci (penjelasan ditampilkan). */
  function tahan(t) {
    if (!terkunci() || !KUNCI_TAB[t]) return false;
    let d = $('dlg-awal'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg-awal'; d.className = 'dlg-jg'; document.body.appendChild(d); }
    const s = st();
    d.innerHTML = '<h3 style="margin:0 0 8px">🔒 ' + KUNCI_TAB[t] + ' terbuka setelah asesmen awal</h3><p style="margin:0 0 14px">' + (s.siswa ? 'Terbuka begitu <b>' + s.perlu + ' dari ' + s.siswa + ' siswa</b> selesai mengerjakan Matematika dan Bahasa Indonesia, atau otomatis pada <b>' + tgl(s.buka) + '</b>.' : 'Mulai dengan mengisi nama siswa, lalu jadwalkan asesmen awal. Menu ini juga terbuka otomatis pada <b>' + tgl(s.buka) + '</b>.') + '</p><button class="btn hijau" type="button">Ke asesmen awal</button>';
    d.querySelector('button').onclick = () => { d.close(); $('k-awal').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    d.showModal(); return true;
  }
  /** Jendela pengingat sekali per kelas lama yang belum asesmen awal. true bila ditampilkan. */
  function ingatkan() {
    const s = st(), kunci = 'tka-awal-ingat-' + KELAS.kode;
    if (!s || s.sudah || s.terkunci || !s.siswa || LEWAT || TKA.simpan.get(kunci, 0) || jadwal('mat').length || jadwal('bi').length || document.querySelector('dialog[open]')) return false;
    LEWAT = true;
    let d = $('dlg-awal'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg-awal'; d.className = 'dlg-jg'; document.body.appendChild(d); }
    d.innerHTML = '<h3 style="margin:0 0 8px">🧭 Yuk, lakukan asesmen awal</h3><p style="margin:0 0 8px">Kelas Bapak/Ibu belum melakukan asesmen awal. Seluruh siswa mengerjakan 30 soal Matematika dan 30 soal Bahasa Indonesia secara serentak, masing-masing 75 menit.</p><p style="margin:0 0 14px">Hasilnya menunjukkan materi mana yang perlu dilatih lebih dulu. <b>Gratis</b>, dan latihan yang sudah berjalan tidak berubah.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn hijau" type="button" data-ya>Jadwalkan sekarang</button><button class="btn ghost" type="button" data-tidak>Nanti saja</button></div>';
    d.onclose = () => TKA.simpan.set(kunci, Date.now());
    d.querySelector('[data-tidak]').onclick = () => d.close();
    d.querySelector('[data-ya]').onclick = () => { d.close(); buka(); };
    d.showModal(); return true;
  }
  /** Kartu ini satu-satunya langkah di dasbor: kelas terkunci, atau baru selesai dan belum ada latihan yang dibuka. */
  const utama = () => terkunci() || !!(st() && st().selesai && !(DATA.rilis || []).length && !$('k-awal').hidden);
  const buka = () => { TKA.simpan.set(ingatKey(), 0); JG.bukaTab('ringkas', false); gambar(); $('k-awal').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return { gambar, terkunci, tahan, ingatkan, utama, buka };
})();
