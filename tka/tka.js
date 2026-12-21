/* Try Out TKA: fungsi bersama halaman /tka/ dan /tka/ujian.html.
   Kunci jawaban tidak ada di peramban: penilaian dan pembahasan diminta ke server (TKA_API di konfigurasi.js). */
const TKA = (() => {
  const bank = {};
  const simpan = {
    get: (k, awal = null) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? awal; } catch (e) { return awal; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat / penyimpanan penuh */ } },
    hapus: k => { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const HURUF = 'ABCDE';

  /** [[3/4]] → pecahan bersusun; [[1 1/4]] → pecahan campuran. */
  function pecahan(html) {
    return String(html ?? '').replace(/\[\[(?:(\d+) )?(\d+)\/(\d+)\]\]/g, (_, u, a, b) =>
      (u ? '<span class="pc-u">' + u + '</span>' : '') + '<span class="pc"><span>' + a + '</span><span>' + b + '</span></span>')
      // pecahan bersusun bebas {{pembilang//penyebut}}; ~8>4~ = angka 8 dicoret, diganti 4 (pencoretan)
      .replace(/\{\{([\s\S]+?)\/\/([\s\S]+?)\}\}/g, (_, a, b) => {
        const crt = (x, letak) => x.replace(/~([^~>&]+)(?:>|&gt;)([^~]+)~/g, (__, lama, baru) => '<span class="crt crt-' + letak + '"><s>' + lama + '</s><i>' + baru + '</i></span>');
        return '<span class="pcb' + (/~[^~>&]+(?:>|&gt;)[^~]+~/.test(a + b) ? ' ada-crt' : '') + '"><span class="pcb-a">' + crt(a, 'atas') + '</span><span class="pcb-b">' + crt(b, 'bawah') + '</span></span>';
      });
  }

  function idPerangkat() {
    let id = simpan.get('tka-perangkat');
    if (!id) { id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); simpan.set('tka-perangkat', id); }
    return id;
  }

  function siapServer() { return typeof TKA_API === 'string' && /^https:\/\//.test(TKA_API); }

  /* ---------- Loket server & pantauan kapasitas ----------
   Loket utama = TKA_API. Loket cadangan (TKA_LOKET_CADANGAN di konfigurasi.js) adalah proyek Apps Script yang SAMA
   yang dipasang oleh akun Google lain, sehingga data, kunci antrean, dan memori sementara dipakai bersama, sedangkan
   batas "30 proses sekaligus" dihitung per akun. Dengan 3 akun, kapasitas serentak menjadi sekitar tiga kali lipat.
   - Loket cadangan hanya dipakai bila versinya SAMA PERSIS dengan loket utama (diperiksa paling sering 30 menit sekali).
   - Loket utama berjalan di akun yang sama dengan aplikasi lain (Daftar Nilai Digital dll.), jadi siswa dan guru
     memakai loket CADANGAN lebih dulu; loket utama hanya bila tidak ada cadangan yang sehat atau semuanya penuh/gangguan.
   - Tiap perangkat memakai satu loket cadangan pilihan acak (pembagian rata) selama loket itu sehat.
   - Loket yang putus/sibuk ditaruh di belakang selama 2 menit, sehingga percobaan ulang memakai loket lain.
   - Bila loket menjawab "bukan JSON" (ditolak Google sebelum kode berjalan, artinya penuh), permintaan yang sama
     langsung dialihkan ke loket lain. Aman diulang, karena permintaan yang ditolak itu belum dijalankan.
   - Kejadian penuh/sibuk/lambat/putus dicatat di perangkat, lalu dilaporkan ke server paling sering 10 menit sekali. */
  const CADANGAN = (typeof TKA_LOKET_CADANGAN !== 'undefined' && Array.isArray(TKA_LOKET_CADANGAN)) ? TKA_LOKET_CADANGAN.filter(u => /^https:\/\//.test(u)) : [];
  const LOKET = () => [TKA_API].concat(CADANGAN);
  const kirimMentah = async (url, isi, batasMs) => {
    const henti = new AbortController(), batas = setTimeout(() => henti.abort(), batasMs);
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: henti.signal, body: JSON.stringify(isi) });
      const teks = await r.text();
      try { return { j: JSON.parse(teks) }; } catch (e) { return { penuh: true }; }   // halaman galat Google: kode belum berjalan
    } catch (e) { return { putus: true, lama: e.name === 'AbortError' }; }
    finally { clearTimeout(batas); }
  };
  const loket = {
    data: () => simpan.get('tka-loket', {}) || {},
    simpanData: d => simpan.set('tka-loket', d),
    jalan: null,
    /** Periksa versi semua loket (latar belakang, paling sering 30 menit sekali). */
    periksa() {
      if (!CADANGAN.length || loket.jalan) return loket.jalan;
      const d = loket.data();
      if (d.cek && Date.now() - d.cek < 30 * 60000 && d.daftar === LOKET().join('|')) return null;
      loket.jalan = (async () => {
        const tanya = u => kirimMentah(u, { aksi: 'loket' }, 20000).then(h => h.j && h.j.ok ? h.j : null);
        const hasil = await Promise.all(LOKET().map(tanya));
        const utama = hasil[0];
        if (utama && utama.versi) {
          const sehat = CADANGAN.filter((u, i) => hasil[i + 1] && hasil[i + 1].versi === utama.versi);
          const lama = loket.data();
          loket.simpanData({ cek: Date.now(), daftar: LOKET().join('|'), sehat, penuh: lama.penuh || {},
            pilih: sehat.includes(lama.pilih) ? lama.pilih : null });
        }
        loket.jalan = null;
      })().catch(() => { loket.jalan = null; });
      return loket.jalan;
    },
    /** Loket cadangan yang versinya sama dengan loket utama. */
    cadangan() { const d = loket.data(); return (d.sehat || []).filter(u => CADANGAN.includes(u)); },
    /** Urutan loket untuk satu permintaan. Loket CADANGAN didahulukan (loket utama berbagi batas 30 proses dengan
     *  aplikasi lain di akun yang sama): cadangan pilihan perangkat dulu, lalu cadangan lain, dan loket utama paling
     *  akhir. Loket yang baru saja penuh/gangguan ditaruh di belakang selama 2 menit. Tanpa cadangan sehat: loket utama. */
    urutan() {
      const cad = loket.cadangan(); if (!cad.length) return [TKA_API];
      const d = loket.data(), kini = Date.now(), penuh = d.penuh || {};
      let pilih = cad.includes(d.pilih) ? d.pilih : null;
      if (!pilih) { pilih = cad[Math.floor(Math.random() * cad.length)]; d.pilih = pilih; loket.simpanData(d); }
      const aman = u => !(penuh[u] > kini);
      return [pilih].concat(cad.filter(u => u !== pilih), TKA_API).sort((a, b) => aman(b) - aman(a));   // sort stabil: utama tetap terakhir di antara yang aman
    },
    tandaiPenuh(u) { const d = loket.data(); d.penuh = d.penuh || {}; d.penuh[u] = Date.now() + 2 * 60000; loket.simpanData(d); }
  };
  const PANTAU = {
    catat(jenis, aksi, url) {
      const a = simpan.get('tka-pantau', []) || [];
      a.push({ jenis, aksi: String(aksi || '').slice(0, 24), jam: new Date().getHours(), loket: Math.max(0, LOKET().indexOf(url)) + 1 });
      simpan.set('tka-pantau', a.slice(-60));
    },
    kirim() {
      const a = simpan.get('tka-pantau', []) || [];
      if (!a.length || Date.now() - (simpan.get('tka-pantau-kirim', 0) || 0) < 10 * 60000) return;
      simpan.set('tka-pantau-kirim', Date.now());
      kirimMentah(TKA_API, { aksi: 'laporSibuk', kejadian: a, perangkat: idPerangkat() }, 20000)
        .then(h => { if (h.j && h.j.ok) { const kini = simpan.get('tka-pantau', []) || []; simpan.set('tka-pantau', kini.slice(a.length)); } });
    }
  };

  /** Kirim permintaan ke server. Loket penuh → langsung pindah loket; server sibuk atau koneksi putus →
   *  dicoba ulang otomatis dengan jeda yang makin panjang dan sedikit acak. */
  async function api(req) {
    if (!siapServer()) return { ok: false, pesan: 'Server penilaian belum dipasang oleh Admin.' };
    loket.periksa();
    const isi = { ...req, perangkat: idPerangkat() };
    const jeda = [0, 2500, 6000, 12000];
    for (let i = 0; i < jeda.length; i++) {
      if (jeda[i]) await new Promise(t => setTimeout(t, jeda[i] + Math.random() * 1500));
      const urut = loket.urutan();
      for (let k = 0; k < urut.length; k++) {
        const url = urut[k], mulai = Date.now();
        const h = await kirimMentah(url, isi, 120000);
        if (h.penuh) { PANTAU.catat('penuh', req.aksi, url); loket.tandaiPenuh(url); continue; }   // aman: belum dijalankan
        if (h.putus) { PANTAU.catat(h.lama ? 'lambat' : 'putus', req.aksi, url); if (CADANGAN.length) loket.tandaiPenuh(url); break; }   // mungkin sudah dijalankan: jangan pindah di percobaan ini; percobaan berikutnya memakai loket lain
        if (Date.now() - mulai > 15000) PANTAU.catat('lambat', req.aksi, url);
        const j = h.j;
        if (j && (j.ok || !/sibuk/i.test(j.pesan || ''))) { PANTAU.kirim(); return j; }   // berhasil, atau ditolak dengan alasan jelas
        PANTAU.catat('sibuk', req.aksi, url); if (CADANGAN.length) loket.tandaiPenuh(url); break;
      }
    }
    return { ok: false, putus: true, pesan: 'Server sedang ramai atau koneksi terputus. Tunggu sebentar, lalu ketuk tombol di bawah untuk mencoba lagi.' };
  }

  function muatBank(id) {
    if (bank[id]) return Promise.resolve(bank[id]);
    const lokal = simpan.get('tka-bank-' + id);   // paket eksklusif yang pernah diterima saat ujian serentak
    if (lokal && lokal.soal) { bank[id] = lokal; return Promise.resolve(lokal); }
    if (!/^[a-z0-9-]+$/.test(id)) return Promise.reject(new Error('Paket tidak dikenal'));
    return new Promise((ok, gagal) => {
      const s = document.createElement('script');
      s.src = 'bank/' + id + '.js?v=13';
      s.onload = () => bank[id] ? ok(bank[id]) : gagal(new Error('Paket tidak dikenal'));
      s.onerror = () => gagal(new Error('Paket tidak dapat dimuat'));
      document.head.appendChild(s);
    });
  }

  const kode = {
    get: () => simpan.get('tka-kode'),
    set: v => simpan.set('tka-kode', v),
    hapus: () => simpan.hapus('tka-kode')
  };
  const peserta = { get: () => simpan.get('tka-peserta', {}), set: v => simpan.set('tka-peserta', v) };
  const riwayat = {
    semua: () => simpan.get('tka-riwayat', []),
    ambil: id => riwayat.semua().find(r => r.id === id),
    simpan: r => simpan.set('tka-riwayat', [r, ...riwayat.semua().filter(x => x.id !== r.id)].slice(0, 40))
  };

  /* ---------- Tampilan soal ---------- */

  /** Teks jawaban siswa untuk satu butir, dalam bentuk ringkas (mis. "B", "A, C", "B–S–B"). */
  function ringkasJawaban(q, j) {
    if (j === undefined || j === null) return '–';
    if (q.tipe === 'pg') return Array.isArray(j) ? j.join(' / ') : j;
    if (q.tipe === 'pgk') return j.length ? j.join(', ') : '–';
    return j.map(v => v === true ? q.kolom[0] : v === false ? q.kolom[1] : '–').join(' · ');
  }

  /** Bagian soal untuk mode tinjau/laporan: pilihan ditandai jawaban siswa (✎) dan kunci (✔). */
  function htmlTinjau(b, q, jawab, rinci) {
    let h = '';
    if (q.teks) h += '<div class="tj-teks">' + pecahan(q.teks) + '</div>';
    if (q.gambar) h += '<div class="tj-gbr">' + q.gambar + '</div>';
    if (q.tanya) h += '<div class="tj-teks">' + pecahan(q.tanya) + '</div>';
    const kunci = rinci && rinci.kunci;
    if (q.tipe === 'pg' || q.tipe === 'pgk') {
      const pilih = q.tipe === 'pg' ? (jawab ? [jawab] : []) : (jawab || []);
      const benar = kunci == null ? [] : (Array.isArray(kunci) ? kunci : [kunci]);
      h += '<ol class="tj-opsi">' + q.opsi.map((o, i) => {
        const L = HURUF[i], k = benar.includes(L), p = pilih.includes(L);
        return '<li class="' + (k ? 'kunci ' : '') + (p ? 'pilih' : '') + '"><b>' + L + '</b><div>' + pecahan(o) + '</div>' +
          (p ? '<em class="tanda-p">jawabanmu</em>' : '') + (k ? '<em class="tanda-k">kunci</em>' : '') + '</li>';
      }).join('') + '</ol>';
    } else {
      h += '<table class="tj-bs"><thead><tr><th>Pernyataan</th><th>Jawabanmu</th><th>Kunci</th></tr></thead><tbody>' +
        q.pernyataan.map((p, i) => {
          const j = jawab ? jawab[i] : null, k = kunci ? kunci[i] : null, bebas = !!kunci && kunci[i] === null;
          const t = v => v === true ? q.kolom[0] : v === false ? q.kolom[1] : '–';
          return '<tr><td>' + pecahan(p) + '</td><td class="' + (bebas || (k != null && j === k) ? 'ok' : 'x') + '">' + t(j) + '</td><td><b>' + (bebas ? 'Dibebaskan' : t(k)) + '</b></td></tr>';
        }).join('') + '</tbody></table>';
    }
    return h;
  }

  /** Grafik garis perkembangan nilai (SVG). titik: [{waktu, nilai, label, latihan}] urut waktu. */
  function grafikNilai(titik, opsi = {}) {
    if (!titik.length) return '';
    const W = Math.max(460, Math.min(760, 80 + titik.length * 56)), H = 210, x0 = 38, x1 = W - 16, y0 = 170, y1 = 16;
    const X = i => titik.length === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (titik.length - 1);
    const Y = v => y0 - (y0 - y1) * v / 100;
    let s = '';
    [0, 25, 50, 75, 100].forEach(v => { s += `<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="#e3e8ef"/><text x="${x0 - 6}" y="${Y(v) + 4}" font-size="10" text-anchor="end" fill="#5b6b7f">${v}</text>`; });
    s += `<line x1="${x0}" y1="${Y(70)}" x2="${x1}" y2="${Y(70)}" stroke="#1b7f3e" stroke-dasharray="4 4" opacity=".6"/><text x="${x1}" y="${Y(70) - 4}" font-size="9.5" text-anchor="end" fill="#1b7f3e">target 70</text>`;
    const tryout = titik.map((t, i) => [t, i]).filter(([t]) => !t.latihan);
    if (tryout.length > 1) s += `<polyline points="${tryout.map(([t, i]) => X(i).toFixed(1) + ',' + Y(t.nilai).toFixed(1)).join(' ')}" fill="none" stroke="#1f6fb2" stroke-width="2.5"/>`;
    const langkah = Math.ceil(titik.length / 10);
    titik.forEach((t, i) => {
      const w = t.latihan ? '#d97706' : '#1f6fb2', tgl = new Date(t.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      s += `<g><title>${esc(tgl + ' · ' + t.label + ' · nilai ' + angka(t.nilai))}</title>` + (t.latihan
        ? `<rect x="${X(i) - 5}" y="${Y(t.nilai) - 5}" width="10" height="10" fill="${w}" stroke="#fff" stroke-width="1.5" transform="rotate(45 ${X(i)} ${Y(t.nilai)})"/>`
        : `<circle cx="${X(i)}" cy="${Y(t.nilai)}" r="5.5" fill="${w}" stroke="#fff" stroke-width="1.5"/>`) +
        `<text x="${X(i)}" y="${Y(t.nilai) - 9}" font-size="10" font-weight="700" text-anchor="middle" fill="${w}">${angka(Math.round(t.nilai))}</text></g>`;
      if (i % langkah === 0) s += `<text x="${X(i)}" y="${y0 + 16}" font-size="10" text-anchor="middle" fill="#5b6b7f">${tgl}</text>`;
    });
    s += `<circle cx="${x0 + 4}" cy="${H - 10}" r="5" fill="#1f6fb2"/><text x="${x0 + 14}" y="${H - 6}" font-size="11" fill="#16202a">Tryout (paket 30 soal)</text>` +
      `<rect x="${x0 + 168}" y="${H - 15}" width="9" height="9" fill="#d97706" transform="rotate(45 ${x0 + 172.5} ${H - 10.5})"/><text x="${x0 + 182}" y="${H - 6}" font-size="11" fill="#16202a">Latihan per indikator</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto;font-family:inherit" role="img" aria-label="${esc(opsi.judul || 'Grafik perkembangan nilai')}">${s}</svg>`;
  }

  function statusSkor(s) { return s >= 0.999 ? ['benar', 'Benar'] : s > 0 ? ['sebagian', 'Benar sebagian'] : ['salah', 'Salah']; }

  /** Rekap per elemen dan subelemen (mirip laporan hasil TKA), dari skor per butir. */
  function analisis(b, rinci) {
    const el = new Map();
    b.soal.forEach(q => {
      const s = rinci[q.no] ? rinci[q.no].skor : 0;
      if (!el.has(q.elemen)) el.set(q.elemen, { skor: 0, n: 0, sub: new Map() });
      const e = el.get(q.elemen); e.skor += s; e.n++;
      if (!e.sub.has(q.subelemen)) e.sub.set(q.subelemen, { skor: 0, n: 0, butir: [] });
      const u = e.sub.get(q.subelemen); u.skor += s; u.n++; u.butir.push(q.no);
    });
    return el;
  }
  const persen = (s, n) => Math.round(s / n * 10000) / 100;
  const angka = v => v.toLocaleString('id-ID', { maximumFractionDigits: 2 });

  function htmlAnalisis(b, rinci) {
    let h = '<table class="analisis"><thead><tr><th>Elemen / Subelemen</th><th>Nomor soal</th><th>Capaian</th></tr></thead><tbody>';
    analisis(b, rinci).forEach((e, nama) => {
      const pe = persen(e.skor, e.n);
      h += '<tr class="el"><td>' + esc(nama) + '</td><td></td><td>' + batang(pe) + '</td></tr>';
      e.sub.forEach((u, sn) => {
        h += '<tr><td class="sub">' + esc(sn) + '</td><td>' + u.butir.join(', ') + '</td><td>' + batang(persen(u.skor, u.n)) + '</td></tr>';
      });
    });
    return h + '</tbody></table>';
  }
  function batang(p) {
    const w = p >= 70 ? 'baik' : p >= 50 ? 'cukup' : 'kurang';
    return '<div class="bt"><span class="bt-isi ' + w + '" style="width:' + Math.max(2, p) + '%"></span></div><b class="bt-n">' + angka(p) + '%</b>';
  }

  /** Dokumen pembahasan utuh (HTML mandiri) untuk diunduh atau dicetak menjadi PDF. */
  function dokumenPembahasan(b, r, hasil) {
    const ps = r.peserta || {};
    const judul = 'Pembahasan Try Out TKA ' + b.jenjang + ' ' + b.mapel + ' ' + b.paket;
    const tgl = new Date(r.waktu).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
    let stimTampil = {};
    let isi = b.soal.map(q => {
      const rc = hasil.rinci[q.no] || { skor: 0 };
      const [cls, lbl] = statusSkor(rc.skor);
      let stim = '';
      if (q.stimulus && !stimTampil[q.stimulus]) {
        stimTampil[q.stimulus] = true;
        const st = b.stimulus[q.stimulus];
        stim = '<section class="stim"><h3>' + esc(st.judul) + '</h3>' + pecahan(st.isi) + '</section>';
      }
      return stim + '<article class="butir"><header><span class="no">Soal ' + q.no + '</span><span class="st ' + cls + '">' + lbl + '</span>' +
        '<span class="ind">' + esc(q.indikator) + '</span></header>' + htmlTinjau(b, q, r.jawaban[q.no], rc) +
        '<div class="bahas"><b>Pembahasan</b><div>' + pecahan(rc.bahas || '') + '</div></div></article>';
    }).join('');
    // gambar berkas (bank/gambar/...) dijadikan alamat lengkap agar tetap tampil di berkas unduhan
    isi = gambarLengkap(isi);
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(judul) + '</title><style>' + CSS_LAPORAN + '</style></head><body>' +
      '<header class="kop"><div><small>TRY OUT TKA · BOLONULIS.GITHUB.IO/TKA</small><h1>' + esc(judul) + '</h1>' +
      '<p>' + esc(ps.nama || '-') + (ps.sekolah ? ' · ' + esc(ps.sekolah) : '') + (ps.kelas ? ' · ' + esc(ps.kelas) : '') + '<br>' + tgl + '</p></div>' +
      '<div class="nilai"><small>Nilai</small><b>' + angka(hasil.nilai) + '</b><small>' + hasil.terjawab + ' dari ' + hasil.jumlah + ' soal dijawab</small></div></header>' +
      '<h2>Analisis per elemen</h2>' + htmlAnalisis(b, hasil.rinci) +
      '<h2>Ringkasan jawaban</h2><table class="ringkas"><thead><tr><th>No</th><th>Jawabanmu</th><th>Kunci</th><th>Hasil</th></tr></thead><tbody>' +
      b.soal.map(q => { const rc = hasil.rinci[q.no] || {}; const [c, l] = statusSkor(rc.skor || 0); return '<tr><td>' + q.no + '</td><td>' + esc(ringkasJawaban(q, r.jawaban[q.no])) + '</td><td>' + esc(ringkasJawaban(q, rc.kunci)) + '</td><td class="' + c + '">' + l + '</td></tr>'; }).join('') +
      '</tbody></table><h2>Soal dan pembahasan</h2>' + isi +
      '<footer>Soal try out ini disusun mengikuti kisi-kisi dan indikator TKA, bukan soal resmi. © ' + new Date().getFullYear() + ' Karya untuk Guru SD · bolonulis.github.io</footer></body></html>';
  }

  /* Pecahan bersusun {{a//b}}, coretan, dan deretan gambar langkah pembahasan: dipakai semua halaman & dokumen cetak. */
  const CSS_PECAHAN = "@media screen{.tj-opsi li{position:relative}.tj-opsi li>div{min-width:0}.tj-opsi li>em.tanda-k,.tj-opsi li>em.tanda-p{position:absolute;top:-9px;right:8px;margin:0;font-size:11px;line-height:1.5}.tj-opsi li>em.tanda-p+em.tanda-k{right:92px}.bagan-pohon{box-sizing:border-box;max-width:100%!important}.tabel{display:block;width:max-content;max-width:100%;overflow-x:auto}}@media screen and (max-width:480px){.tabel th,.tabel td{padding:5px 6px!important}.tabel{font-size:.86em!important}}.pc{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.86em;line-height:1.1;margin:0 2px}.pc>span:first-child{border-bottom:1.5px solid currentColor;padding:0 2px}.pc-u{margin-right:1px}.pcb{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;line-height:1.15;text-align:center}.pcb-a{border-bottom:2px solid currentColor;padding:0 4px 1px}.pcb-b{padding:1px 4px 0}.pcb.ada-crt .pcb-a{padding-top:.8em}.pcb.ada-crt .pcb-b{padding-bottom:.8em}.crt{position:relative;display:inline-block}.crt s{text-decoration:none;position:relative}.crt s::after{content:'';position:absolute;left:-3px;right:-3px;top:52%;border-top:2px solid #dc2626;transform:rotate(-25deg)}.crt i{position:absolute;left:50%;transform:translateX(-50%);font-style:normal;font-size:.75em;font-weight:800;color:#dc2626;line-height:1}.crt-atas i{bottom:92%}.crt-bawah i{top:92%}.bahas-gbr{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px}.bahas-gbr>div{flex:1 1 160px;max-width:240px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:6px;text-align:center}.bahas-gbr svg{width:100%;height:auto}.bahas-gbr small{display:block;font-weight:800;color:#6d28d9;font-size:12px;margin-bottom:2px}@media screen and (max-width:560px){.bahas-gbr>div{flex-basis:100%;max-width:100%}}";
  if (typeof document !== 'undefined' && document.head && !document.getElementById('css-pecahan')) { const st = document.createElement('style'); st.id = 'css-pecahan'; st.textContent = CSS_PECAHAN; document.head.appendChild(st); }
  const CSS_LAPORAN = CSS_PECAHAN + 'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#16202a;max-width:860px;margin:auto;padding:24px 18px;line-height:1.55;background:#fff}' +
    'h1{margin:4px 0;font-size:22px;color:#12314f}h2{color:#12314f;font-size:18px;margin:28px 0 10px;border-bottom:2px solid #ffd21f;padding-bottom:4px}h3{margin:0 0 8px;color:#12314f}' +
    '.kop{display:flex;justify-content:space-between;gap:16px;align-items:center;border-bottom:4px solid #12314f;padding-bottom:12px}.kop small{color:#5b6b7f;font-weight:700;font-size:11px;letter-spacing:.06em}.kop p{margin:4px 0 0;color:#5b6b7f;font-size:14px}' +
    '.nilai{text-align:center;background:#12314f;color:#fff;border-radius:14px;padding:10px 18px;min-width:130px}.nilai b{display:block;font-size:34px;color:#ffd21f;line-height:1.1}.nilai small{color:#d6e2ee;font-size:11px}' +
    'table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid #dfe5ec;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9}' +
    '.analisis .el td{background:#eef4fb;font-weight:700}.analisis .sub{padding-left:22px}.bt{display:inline-block;width:110px;height:9px;background:#e6ebf1;border-radius:9px;vertical-align:middle;margin-right:6px;overflow:hidden}.bt-isi{display:block;height:100%}.baik{background:#1b7f3e}.cukup{background:#e0a400}.kurang{background:#c0392b}' +
    '.ringkas td.benar{color:#1b7f3e;font-weight:700}.ringkas td.sebagian{color:#b7791f;font-weight:700}.ringkas td.salah{color:#c0392b;font-weight:700}' +
    '.stim{background:#fffaf0;border:1px solid #eadfc7;border-radius:12px;padding:12px 16px;margin:18px 0 10px;break-inside:avoid}.stim p{margin:6px 0}' +
    '.butir{border:1px solid #dfe5ec;border-radius:12px;padding:12px 16px;margin:12px 0;break-inside:avoid}.butir header{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-bottom:8px}' +
    '.no{font-weight:800;color:#12314f}.st{font-size:12px;font-weight:800;padding:2px 9px;border-radius:99px}.st.benar{background:#e3f4e7;color:#1b7f3e}.st.sebagian{background:#fff3cd;color:#8a5a00}.st.salah{background:#fde2e1;color:#a61b1b}.ind{flex-basis:100%;font-size:12.5px;color:#5b6b7f}' +
    '.tj-opsi{list-style:none;padding:0;margin:8px 0}.tj-opsi li{display:flex;gap:10px;align-items:flex-start;border:1px solid #e6ebf1;border-radius:10px;padding:6px 10px;margin:5px 0}.tj-opsi li>b{flex:none;width:24px;height:24px;border-radius:50%;background:#eef2f6;display:grid;place-items:center;font-size:13px}.tj-opsi li>div{flex:1}' +
    '.tj-opsi li.kunci{border-color:#1b7f3e;background:#eefaf1}.tj-opsi li.kunci>b{background:#1b7f3e;color:#fff}.tj-opsi li.pilih:not(.kunci){border-color:#c0392b;background:#fdf0ef}.tj-opsi li.pilih:not(.kunci)>b{background:#c0392b;color:#fff}' +
    '.tj-opsi em{font-style:normal;font-size:11px;font-weight:800;padding:1px 7px;border-radius:99px;align-self:center}.tanda-k{background:#1b7f3e;color:#fff}.tanda-p{background:#12314f;color:#fff}' +
    '.tj-bs td.ok{color:#1b7f3e;font-weight:700}.tj-bs td.x{color:#c0392b}.tj-gbr{margin:8px 0;overflow-x:auto}.tj-gbr svg,.gbr{max-width:100%;height:auto;color:#16202a}.gbr2{display:flex;flex-wrap:wrap;gap:12px;margin:8px 0}' +
    '.ilus-kisi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:560px}.ilus{margin:0;border:1px solid #dfe5ec;border-radius:8px;overflow:hidden}.ilus svg{display:block;width:100%;height:auto}.ilus figcaption{text-align:center;font-weight:800;font-size:12px;padding:3px;background:#f1f5f9;color:#12314f}' +
    '.bagan{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}.bagan span{border:1.5px solid #7d93ab;background:#f4f8fc;border-radius:7px;padding:3px 8px;font-size:13px}.bagan i{font-style:normal;color:#7d93ab;font-weight:800}' +
    '.poster2{max-width:440px;margin:4px auto;border-radius:16px;overflow:hidden;background:#fffdf5;border:3px solid #ff7043;box-shadow:0 8px 20px rgba(0,0,0,.08);font-size:.9em;line-height:1.4}.p2-kepala{background:linear-gradient(135deg,#ff7043,#ffb300);color:#fff;text-align:center;padding:14px 12px 12px}.p2-pita{display:inline-block;background:#fff;color:#e65100;font-weight:800;font-size:.78em;border-radius:99px;padding:2px 12px;letter-spacing:.02em}.p2-kepala b{display:block;font-size:1.55em;line-height:1.1;margin:8px 0 6px;letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.15)}.p2-tema{font-style:italic;font-size:.85em}.p2-info{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px}.p2-info div{background:#fff3e0;border-radius:10px;padding:6px;text-align:center}.p2-info i{font-style:normal;display:block;font-size:1.2em}.p2-info span{display:block;font-size:.72em;color:#8d6e63}.p2-info b{font-size:.82em;color:#4e342e}.p2-kat{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 10px}.p2-kat div{border:2px dashed #42a5f5;border-radius:10px;padding:6px;text-align:center;background:#e3f2fd}.p2-kat b{display:block;color:#1565c0;font-size:.85em}.p2-kat span{font-size:.82em}.p2-ket{padding:8px 14px 4px}.p2-ket>b{color:#e65100}.p2-ket ul{margin:4px 0;padding-left:18px}.p2-ket li{margin:2px 0}.p2-kaki{background:#4e342e;color:#ffe0b2;text-align:center;font-size:.8em;font-weight:700;padding:7px 8px;margin-top:6px}@media(max-width:420px){.p2-info{grid-template-columns:1fr}}' +
    '.kartu-gbr{display:grid;grid-template-columns:repeat(var(--kolom,3),minmax(0,1fr));gap:10px;margin:10px 0;max-width:calc(var(--kolom,3) * 200px)}.kartu-gbr figure{margin:0;background:#f1f5f9;border:1px solid #dbe2ea;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.kartu-gbr figure>svg{margin:8px auto}.kartu-gbr figcaption{padding:6px 8px;text-align:center;font-size:.85em;line-height:1.35}.kartu-gbr figcaption:empty{display:none}.kartu-gbr[style*="--kolom:1"]{max-width:360px}.gbr-ai{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;background:#e2e8f0}.gbr-tunda{aspect-ratio:4/3;display:grid;place-content:center;text-align:center;font-size:.8em;color:#64748b;background:repeating-linear-gradient(45deg,#f1f5f9 0 10px,#e2e8f0 10px 20px);padding:8px}figure.tampak{margin:0;text-align:center}figure.tampak figcaption{font-size:.85em;font-weight:700}@media(max-width:560px){.kartu-gbr{grid-template-columns:repeat(min(var(--kolom,3),2),minmax(0,1fr))}}' +
    '.bagan-pohon{background:#dcefe0;border-radius:10px;padding:8px;font-size:.85em;max-width:420px}.bp-judul{text-align:center;font-weight:800;letter-spacing:.04em;border:2px solid #1f2937;background:#fff;border-radius:4px;padding:2px 6px;margin:0 auto 8px;width:max-content}.bp-kol{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.bp-kol div{display:flex;flex-direction:column;gap:4px;text-align:center}.bp-kol span{font-weight:800;border-radius:4px;padding:1px 4px}.bp-kol b{background:#fff;border-radius:8px;padding:10px 4px;font-weight:600;min-height:44px;display:grid;place-items:center}.ilus-teks{margin:0 0 10px;max-width:420px}.ilus-teks .gbr-ai,.ilus-teks .gbr-tunda{border-radius:10px}.sumber{font-size:.8em;color:#64748b;font-style:italic}' +
    'img{max-width:100%;height:auto}.tj-opsi img{max-height:140px;width:auto}.tj-opsi svg{max-height:120px;width:auto}.bahas{margin-top:10px;background:#f4f8fd;border-left:4px solid #1f6fb2;border-radius:6px;padding:8px 12px;font-size:14.5px}.bahas>b{color:#1f6fb2}' +
    '.pc{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.86em;line-height:1.1;margin:0 2px}.pc>span:first-child{border-bottom:1.5px solid currentColor;padding:0 2px}.pc-u{margin-right:1px}' +
    '.tabel{margin:6px 0}.tabel caption{font-weight:700;text-align:left;margin-bottom:4px}.poster{border:2px dashed #c0392b;border-radius:12px;padding:12px;text-align:center}.poster .besar{display:block;font-size:17px;color:#c0392b}' +
    'footer{margin-top:30px;color:#5b6b7f;font-size:12px;text-align:center}@media print{body{padding:0}h2{break-after:avoid}}';

  /** Dokumen soal (tanpa kunci) untuk dicetak/PDF: identitas, petunjuk, soal, dan lembar jawaban. */
  /** Dokumen soal siap cetak. Bila `rinci` ({no: {kunci, bahas}}) diberikan: versi guru berisi kunci dan pembahasan. */
  /** Gambar berkas (bank/...) dijadikan alamat lengkap dan dimuat langsung (bukan lazy) agar tampil di cetakan/PDF/unduhan. */
  function gambarLengkap(html) {
    const akar = new URL('bank/', location.href).href;
    return html.replace(/src="bank\//g, 'src="' + akar).replace(/ loading="lazy"/g, '');
  }

  /** Gambar berkas soal ditanam ke dalam dokumen (data URI) agar ikut tercetak, tersimpan sebagai PDF, dan terbawa
   *  di berkas unduhan meski dibuka tanpa internet. Juga memasang penjaga: tombol cetak baru aktif setelah semua gambar siap. */
  const petaGambar = {};
  function keDataUri(blob) { return new Promise((ok, gagal) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = gagal; f.readAsDataURL(blob); }); }
  async function tanamGambar(html) {
    const akar = new URL('bank/', location.href).href;
    html = gambarLengkap(html);
    const alamat = [...new Set([...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]).filter(u => u.startsWith(akar)))];
    await Promise.all(alamat.map(async u => {
      if (petaGambar[u]) return;
      for (let i = 0; i < 3 && !petaGambar[u]; i++) {
        try { const r = await fetch(u); if (r.ok) petaGambar[u] = await keDataUri(await r.blob()); } catch (e) { /* coba lagi */ }
      }
    }));
    html = html.replace(/src="([^"]+)"/g, (m, u) => petaGambar[u] ? 'src="' + petaGambar[u] + '"' : m);
    const jaga = '<script>(function(){var im=[].slice.call(document.images),b=[].slice.call(document.querySelectorAll(\'button[onclick="print()"]\')),asli=b.map(function(x){return x.textContent});' +
      'function cek(){var sisa=im.filter(function(i){return !i.complete}).length;b.forEach(function(x,k){x.disabled=sisa>0;x.textContent=sisa?"⏳ Memuat gambar… ("+sisa+")":asli[k]});return sisa}' +
      'im.forEach(function(i){i.addEventListener("load",cek);i.addEventListener("error",cek)});cek();window.siapCetak=function(){return cek()===0}})();<\/script>';
    return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, jaga + '</body>') : html + jaga;
  }

  /** opsi (Kelas Intensif): { judul, kop, petunjuk: tampilkan petunjuk V1, tanpaAjak: tanpa ajakan ke situs } */
  function dokumenSoal(b, rinci, ket, opsi = {}) {
    const judul = (rinci ? 'Kunci & Pembahasan · ' : '') + (opsi.judul || ('Try Out TKA ' + b.jenjang + ' ' + b.mapel + ' · ' + b.paket));
    const sudah = {};
    const butir = b.soal.map(q => {
      let h = '';
      if (q.stimulus && !sudah[q.stimulus]) {
        sudah[q.stimulus] = true;
        const st = b.stimulus[q.stimulus];
        const nomor = b.soal.filter(x => x.stimulus === q.stimulus).map(x => x.no);
        h += '<section class="stim"><div class="stim-ket">Bacalah teks berikut untuk menjawab soal nomor ' + nomor[0] + (nomor.length > 1 ? '–' + nomor[nomor.length - 1] : '') + '.</div><h3>' + esc(st.judul) + '</h3>' + pecahan(st.isi) + '</section>';
      }
      h += '<article class="butir"><div class="no">' + q.no + '.</div><div class="isi">';
      if (q.teks) h += '<div class="tj-teks">' + pecahan(q.teks) + '</div>';
      if (q.gambar) h += '<div class="tj-gbr">' + q.gambar + '</div>';
      if (q.tanya) h += '<div class="tj-teks">' + pecahan(q.tanya) + '</div>';
      if (opsi.petunjuk && q.petunjuk) h += '<div class="petunjuk-cetak">💡 <b>Petunjuk:</b> ' + pecahan(q.petunjuk) + '</div>';
      if (q.tipe === 'pgk') h += '<div class="ket-pgk">Jawaban benar lebih dari satu.</div>';
      if (q.tipe === 'pg' || q.tipe === 'pgk') {
        const gbr = q.opsi.every(o => o.includes('<svg'));
        h += '<ol class="opsi-cetak' + (gbr ? ' gambar' : '') + (q.tipe === 'pgk' ? ' kotak' : '') + '">' + q.opsi.map((o, i) => '<li><b>' + HURUF[i] + '</b><div>' + pecahan(o) + '</div></li>').join('') + '</ol>';
      } else {
        h += '<table class="bs-cetak"><thead><tr><th>Pernyataan</th>' + q.kolom.map(k => '<th>' + k + '</th>').join('') + '</tr></thead><tbody>' +
          q.pernyataan.map(p => '<tr><td>' + pecahan(p) + '</td><td class="kosong"></td><td class="kosong"></td></tr>').join('') + '</tbody></table>';
      }
      if (rinci && rinci[q.no]) h += '<div class="kunci-guru"><b>Kunci: ' + esc(ringkasJawaban(q, rinci[q.no].kunci)) + '</b><div>' + pecahan(rinci[q.no].bahas || '') + '</div></div>';
      return h + '</div></article>';
    }).join('');
    if (rinci) {
      const html = ('<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(judul) + '</title><style>' + CSS_LAPORAN + CSS_SOAL +
        '.kunci-guru{background:#eefaf2;border:1px solid #b9e3c6;border-radius:8px;padding:6px 10px;margin:6px 0 2px;font-size:12.5px}.kunci-guru b{color:#1b7f3e}</style></head><body>' +
        '<header class="kop"><div><small>KELAS INTENSIF TKA · UNTUK GURU</small><h1>' + esc(judul) + '</h1><p>' + esc(ket || '') + '</p></div></header>' + butir +
        '<footer>' + (opsi.kop ? 'Dokumen guru Kelas Intensif TKA.' : 'Dokumen guru Kelas Premium.') + ' Mohon tidak disebarkan kepada siswa sebelum mengerjakan. © ' + new Date().getFullYear() + ' Karya untuk Guru SD · bolonulis.github.io/tka</footer></body></html>');
      return gambarLengkap(html);
    }
    const lj = b.soal.map(q => {
      let pil;
      if (q.tipe === 'bs') pil = q.pernyataan.map((_, i) => '<span class="bs-lj">(' + (i + 1) + ') ' + (sk => new Set(sk).size === sk.length ? sk : q.kolom)(q.kolom.map(k => k.split(' ').map(w => w[0]).join(''))).map(k => '<i class="kt">' + k + '</i>').join('') + '</span>').join('');
      else pil = q.opsi.map((_, i) => '<i class="' + (q.tipe === 'pgk' ? 'kt' : 'bl') + '">' + HURUF[i] + '</i>').join('');
      return '<div class="lj-baris"><b>' + q.no + '</b>' + pil + '</div>';
    }).join('');
    return gambarLengkap('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>' + CSS_LAPORAN + CSS_SOAL + '</style></head><body>' +
      '<header class="kop"><div><small>' + esc(opsi.kop || 'TRY OUT TKA · BOLONULIS.GITHUB.IO/TKA') + '</small><h1>' + esc(judul) + '</h1><p>' + b.soal.length + ' soal · ' + b.durasi + ' menit · pilihan ganda, pilihan ganda kompleks, dan ' + 'benar/salah</p></div></header>' +
      '<table class="identitas"><tr><td>Nama</td><td></td><td>Kelas</td><td></td></tr><tr><td>Sekolah</td><td colspan="3"></td></tr></table>' +
      '<div class="petunjuk"><b>Petunjuk</b><ol><li><b>Pilihan ganda</b>: pilih satu jawaban yang paling tepat.</li><li><b>Pilihan ganda kompleks</b> (bertanda "Jawaban benar lebih dari satu"): pilih semua jawaban yang benar.</li><li><b>Benar/Salah</b> atau <b>Sesuai/Tidak Sesuai</b>: beri tanda centang pada kolom yang tepat untuk setiap pernyataan.</li><li>Tulis jawaban pada soal atau pada <b>Lembar Jawaban</b> di halaman terakhir.</li></ol></div>' +
      butir +
      '<section class="lj"><h2>Lembar Jawaban</h2><p class="lj-ket">Hitamkan lingkaran (pilihan ganda) atau centang kotak (pilihan ganda kompleks dan benar/salah). B = Benar, S = Salah, S/TS = Sesuai/Tidak Sesuai.</p>' +
      '<table class="identitas"><tr><td>Nama</td><td></td><td>Kelas</td><td></td></tr></table><div class="lj-isi">' + lj + '</div>' +
      (opsi.tanpaAjak ? '' : '<div class="ajak">🔑 <b>Ingin tahu nilai, kunci jawaban, dan pembahasannya?</b> Kerjakan versi komputer di <b>bolonulis.github.io/tka</b>: nilai langsung keluar, gratis.</div>') + '</section>' +
      '<footer>Soal try out ini disusun mengikuti kisi-kisi dan indikator TKA, bukan soal resmi. © ' + new Date().getFullYear() + ' Karya untuk Guru SD · bolonulis.github.io/tka</footer></body></html>');
  }
  const CSS_SOAL = '.petunjuk-cetak{background:#fffbeb;border:1px dashed #f5d58a;border-radius:8px;padding:4px 10px;margin:6px 0;font-size:12.5px}@page{size:A4;margin:14mm 13mm 16mm}body{max-width:none;padding:0;font-size:13px}h1{font-size:19px}' +
    '.identitas{margin:12px 0}.identitas td{height:26px}.identitas td:nth-child(odd){width:70px;font-weight:700;background:#f8fafc}' +
    '.petunjuk{border:1px solid #dfe5ec;border-radius:10px;padding:8px 14px;margin-bottom:12px;font-size:12.5px}.petunjuk ol{margin:4px 0;padding-left:18px}' +
    '.stim{margin:14px 0 8px}.stim-ket{font-size:12px;font-style:italic;color:#5b6b7f;margin-bottom:4px}' +
    '.butir{display:flex;gap:8px;border:0;border-bottom:1px dashed #dfe5ec;border-radius:0;padding:8px 2px 10px;margin:0}.butir .no{font-weight:800;min-width:22px;color:#12314f}.butir .isi{flex:1;min-width:0}' +
    '.ket-pgk{display:inline-block;background:#fff3cd;color:#7a5200;font-size:11.5px;font-weight:700;border-radius:6px;padding:1px 8px;margin:2px 0 4px}' +
    '.opsi-cetak{list-style:none;padding:0;margin:4px 0}.opsi-cetak li{display:flex;gap:8px;align-items:flex-start;margin:4px 0}.opsi-cetak li>b{flex:none;width:22px;height:22px;border:1.6px solid #12314f;border-radius:50%;display:grid;place-items:center;font-size:11.5px}.opsi-cetak.kotak li>b{border-radius:5px}.opsi-cetak li>div{flex:1}' +
    '.opsi-cetak.gambar{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.opsi-cetak.gambar li{flex-direction:column;align-items:center}.opsi-cetak.gambar li>div{width:100%;text-align:center}.opsi-cetak.gambar svg{width:100%;height:auto;max-height:120px}' +
    '.bs-cetak{border-collapse:collapse;width:100%;margin:6px 0}.bs-cetak th,.bs-cetak td{border:1px solid #9aa8b8;padding:5px 7px}.bs-cetak td.kosong{width:70px}.bs-cetak th{font-size:12px}' +
    '.tj-gbr svg,.tj-gbr .gbr{max-height:230px;width:auto}.ilus-kisi{grid-template-columns:repeat(4,1fr);max-width:none}' +
    '.lj{break-before:page}.lj h2{margin-top:0}.lj-ket{font-size:12px;color:#5b6b7f}.lj-isi{columns:2;column-gap:24px}' +
    '.lj-baris{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:5px 0;border-bottom:1px solid #eef1f5;break-inside:avoid;font-size:12px}.lj-baris>b{width:22px;text-align:right;margin-right:4px;color:#12314f}' +
    '.lj-baris i{font-style:normal;display:inline-grid;place-items:center;min-width:19px;height:19px;border:1.4px solid #12314f;font-size:9.5px;padding:0 2px}.lj-baris i.bl{border-radius:50%}.lj-baris i.kt{border-radius:3px}.bs-lj{display:inline-flex;gap:3px;align-items:center;margin-right:6px;font-size:10.5px}' +
    '.ajak{margin-top:18px;border:2px dashed #1f6fb2;border-radius:12px;padding:10px 14px;background:#f4f8fd;font-size:13px}';

  /** Statistik gabungan pemakai (jumlah pengerjaan, siswa, sekolah, wilayah). Gagal → null, bagian tampilan tetap tersembunyi. */
  function statistik() {
    if (!siapServer()) return Promise.resolve(null);
    // disimpan di perangkat 30 menit agar membuka halaman tidak selalu menjalankan proses di server
    const lama = simpan.get('tka-statistik');
    if (lama && lama.data && lama.data.kelas && Date.now() - lama.waktu < 30 * 60000) return Promise.resolve(lama.data);
    return fetch(TKA_API + '?aksi=statistik').then(r => r.json()).then(s => {
      const d = s && s.ok && s.pengerjaan ? s : null;   // termasuk s.kelas (pemakai Kelas Intensif)
      if (d) simpan.set('tka-statistik', { waktu: Date.now(), data: d });
      return d || (lama && lama.data) || null;
    }).catch(() => (lama && lama.data) || null);
  }
  function kalimatStatistik(s) {
    const f = n => n.toLocaleString('id-ID');
    const wil = [[s.sekolah, 'sekolah'], [s.kecamatan, 'kecamatan'], [s.kabupaten, 'kabupaten/kota'], [s.provinsi, 'provinsi']].filter(x => x[0]).map(x => f(x[0]) + ' ' + x[1]);
    return 'Sudah dikerjakan ' + f(s.pengerjaan) + ' kali oleh ' + f(s.siswa) + ' siswa' + (wil.length ? ' dari ' + wil.join(' · ') : '');
  }

  function kalimatKelas(s) {
    const k = s && s.kelas; if (!k || !k.kelas) return '';
    const f = x => x.toLocaleString('id-ID');
    return 'Dipakai ' + f(k.guru) + ' guru untuk ' + f(k.kelas) + ' kelas dari ' + f(k.sekolah) + ' sekolah' +
      (k.aktif ? ' · ' + f(k.aktif) + ' siswa aktif berlatih' : '') + (k.pengerjaan ? ' · ' + f(k.pengerjaan) + ' pengerjaan tercatat di dasbor guru' : '');
  }

  /* ---------- Jalur Belajar Bertahap (Kelas Intensif) ---------- */
  const VERSI = {
    1: { kode: 'V1', nama: 'Pemahaman', ikon: '🌱', warna: 'mint', ajak: 'Pahami dulu konsepnya pelan-pelan. Ada petunjuk di setiap soal, dan kamu boleh mengulang.' },
    2: { kode: 'V2', nama: 'Model TKA', ikon: '🧩', warna: 'langit', ajak: 'Sekarang coba bentuk soal seperti TKA. Kesempatannya sekali, kerjakan dengan teliti.' },
    3: { kode: 'V3', nama: 'Prediksi TKA', ikon: '🎯', warna: 'persik', ajak: 'Tantangan prediksi TKA! Baca soal dengan cermat. Kesempatannya sekali.' },
    4: { kode: 'V4', nama: 'Prediksi Lanjutan', ikon: '🚀', warna: 'ungu', ajak: 'Tantangan tingkat lanjut untuk juara. Kesempatannya sekali.', premium: true }
  };
  const jalur = {
    VERSI,
    id: (m, no, v) => 'jb-' + m + '-' + String(no).padStart(2, '0') + '-v' + v,
    /** Info item dari ID (sama dengan aturan server). */
    info(id) {
      let m = /^jb-(mat|bi)-(\d\d)-v([1-4])$/.exec(id || '');
      if (m) { const v = +m[3]; return { id, jenis: 'jb', m: m[1], no: +m[2], versi: v, sekali: v > 1, premium: v === 4 || +m[2] > 30, durasi: v === 4 ? 30 : v === 3 ? 20 : 15, soal: v === 4 ? 10 : 5 }; }
      m = /^kls-(mat|bi)-([12])$/.exec(id || '');
      if (m) return { id, jenis: 'kls', m: m[1], paket: +m[2], sekali: true, premium: false, durasi: 75, soal: 30 };
      return null;
    },
    hal(n) { return n + '.html'; }
  };
  simpan.hapus('tka-uji');   // sisa masa uji coba

  return {
    jalur,
    statistik, kalimatStatistik, kalimatKelas, dokumenSoal, tanamGambar,
    bank, simpan, esc, pecahan, api, siapServer, muatBank, kode, peserta, riwayat, idPerangkat, HURUF,
    ringkasJawaban, htmlTinjau, statusSkor, htmlAnalisis, dokumenPembahasan, angka, grafikNilai,
    daftarkan: b => { bank[b.id] = b; }
  };
})();
