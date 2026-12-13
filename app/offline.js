/* Berkas Offline Daftar Nilai Digital (keputusan pemilik 4 Des 2026).
 * - Online (Meja Guru): "💾 Berkas Offline" → masukkan kode guru + kata sandi berkas → unduh satu berkas .html berisi data
 *   kelas/mapel guru itu saja (disaring server) dan mesin hitung yang sama dengan server, terkunci kata sandi berkas.
 * - Berkas dibuka tanpa internet: isian disimpan di perangkat (terenkripsi), rapor bisa dilihat/dicetak.
 * - Unggah: berkas membuka aplikasi online di jendela baru, lalu aplikasi online (dengan sesi sekolah yang sudah masuk)
 *   memutar ulang simpanan biasa satu per satu. Sebelumnya bagian yang sudah diubah orang lain di aplikasi online
 *   ditampilkan sebagai "bentrok" dan guru memilih. Tidak ada jalur tulis baru di server.
 * Dimuat SEBELUM skrip utama index.html (mulai() memanggil OFFLINE.mulai() bila ini berkas offline).
 */
(function () {
  'use strict';
  const ASAL = 'https://bolonulis.github.io';
  const APP = ASAL + '/app/';
  const AKSI_JURNAL = ['simpanNilai', 'simpanTp', 'simpanKok', 'simpanDimensiKok', 'simpanKegiatanKok', 'simpanEkskul', 'simpanPresensi'];
  const ITERASI = 250000;
  const MAKS_HARI = 90;
  const BERKAS = !!window.DND_OFFLINE_BERKAS;
  const $o = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lsO = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };

  /* ---------- sandi: PBKDF2 → AES-GCM, isi dipadatkan gzip bila peramban mendukung ---------- */
  const keB64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const dariB64 = (t) => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  const acak = (n) => crypto.getRandomValues(new Uint8Array(n));
  async function kunciDari(sandi, garam) {
    const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(sandi)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: garam, iterations: ITERASI, hash: 'SHA-256' }, dasar, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function alirkan(bytes, Kelas) {
    const s = new Blob([bytes]).stream().pipeThrough(new Kelas('gzip'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function kunciTeks(kunci, teks) {
    let bytes = new TextEncoder().encode(teks), gz = false;
    if (typeof CompressionStream !== 'undefined') { bytes = await alirkan(bytes, CompressionStream); gz = true; }
    const iv = acak(12);
    return { iv: keB64(iv), gz, isi: keB64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kunci, bytes)) };
  }
  async function bukaTeks(kunci, b) {
    let bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dariB64(b.iv) }, kunci, dariB64(b.isi)));
    if (b.gz) bytes = await alirkan(bytes, DecompressionStream);
    return new TextDecoder().decode(bytes);
  }

  /* ---------- lingkup simpanan: bacaan yang dipakai untuk memeriksa bentrok ---------- */
  function lingkup(req) {
    const s = req.semester;
    if (req.aksi === 'simpanNilai') return { kunci: ['nilai', req.rombel, s, req.mapel, req.varian || ''].join('|'), baca: { aksi: 'nilaiRombel', rombel: req.rombel, semester: s, mapel: req.mapel, varian: req.varian } };
    if (req.aksi === 'simpanEkskul' || req.aksi === 'simpanPresensi') return { kunci: ['wali', req.rombel, s].join('|'), baca: { aksi: 'waliRombel', rombel: req.rombel, semester: s } };
    if (req.aksi === 'simpanTp') return { kunci: ['tp', req.kelas, s, req.mapel, req.varian || ''].join('|'), baca: { aksi: 'tpKelas', kelas: req.kelas, semester: s }, mapel: req.mapel };
    return { kunci: ['kok', req.rombel, s].join('|'), baca: { aksi: 'kokRombel', rombel: req.rombel, semester: s } };
  }
  function sidik(l, res) {
    if (!res || !res.ok) return 'galat';
    if (l.baca.aksi === 'tpKelas') return JSON.stringify((res.mapel || []).find((m) => m.kode === l.mapel) || null);
    return JSON.stringify(res);
  }
  function labelLingkup(k, rombel) {
    const p = k.split('|'), nmR = (id) => (rombel[id] || id), sm = (x) => (x ? ' · Semester ' + x : '');
    if (p[0] === 'nilai') return 'Nilai ' + p[3] + (p[4] ? ' (' + p[4] + ')' : '') + ' · ' + nmR(p[1]) + sm(p[2]);
    if (p[0] === 'wali') return 'Ketidakhadiran, catatan & ekstrakurikuler · ' + nmR(p[1]) + sm(p[2]);
    if (p[0] === 'tp') return 'Tujuan Pembelajaran ' + p[3] + ' · Kelas ' + p[1] + sm(p[2]);
    return 'Kokurikuler · ' + nmR(p[1]) + sm(p[2]);
  }

  /* ---------- jendela sederhana ---------- */
  function gaya() {
    if ($o('#ofl-gaya')) return;
    const st = document.createElement('style'); st.id = 'ofl-gaya';
    st.textContent = '.ofl-lapis{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.ofl-kotak{background:#fff;color:#16202a;border-radius:16px;max-width:560px;width:100%;max-height:92vh;overflow:auto;padding:20px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
      '.ofl-kotak h3{margin:0 0 8px;color:#12314f}.ofl-kotak p,.ofl-kotak li{font-size:15px;line-height:1.5}.ofl-kotak label{display:block;font-weight:600;margin:10px 0 4px}' +
      '.ofl-kotak input{width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:1px solid #cbd5e1;border-radius:10px}' +
      '.ofl-tombol{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.ofl-tombol button,.ofl-tombol a{flex:1 1 auto}' +
      '.ofl-msg{margin-top:10px;font-weight:600}.ofl-msg.err{color:#b42318}.ofl-msg.ok{color:#1d7a37}' +
      '.ofl-harga{background:#fff7d6;border:1px solid #f3d36b;border-radius:12px;padding:10px 12px;margin:10px 0}' +
      '.ofl-kartu{background:linear-gradient(135deg,#eef6ff,#f3ecff);border:1px solid #c7d7f5;border-radius:14px;padding:12px 14px;margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
      '.ofl-kartu span{flex:1 1 220px}.ofl-pita{position:sticky;top:0;z-index:50;background:#12314f;color:#fff;padding:8px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}.ofl-pita.ofl-tuntas{background:#fff3c4;color:#4a3700;border-bottom:2px solid #f0c000}.ofl-pita.ofl-tuntas small{color:#4a3700}' +
      '.ofl-pita b{color:#ffd21f}.ofl-pita span{flex:1 1 200px}.ofl-pita button{background:#ffd21f;color:#12314f;border:0;border-radius:8px;padding:7px 10px;font-weight:700;cursor:pointer}' +
      '.ofl-pita button.ofl-ghost{background:transparent;color:#fff;border:1px solid #fff}' +
      '.ofl-pita button.ofl-darurat{background:#c62828;color:#fff;border:2px solid #fff;font-weight:700}' +
      '.ofl-daftar{list-style:none;padding:0;margin:8px 0}.ofl-daftar li{padding:6px 8px;border-radius:8px;margin:4px 0;background:#f1f5f9}.ofl-daftar li.bentrok{background:#fff1f0;border:1px solid #f5b5b0}' +
      '.ofl-nominal{background:#12314f;color:#fff;border-radius:12px;padding:10px;text-align:center;margin:8px 0}.ofl-nominal b{display:block;font-size:32px;color:#ffd21f;letter-spacing:.5px}.ofl-nominal small{display:block;font-size:12px;opacity:.9}' +
      '.ofl-langkah{padding-left:20px;margin:6px 0}.ofl-langkah li{font-size:14px}.ofl-qris{display:block;width:100%;max-width:320px;margin:8px auto;border-radius:10px}' +
      '.ofl-kunci-isi{max-width:420px}.ofl-kotak .hidden{display:none!important}' +
      '.ofl-pita small{display:block;color:#dbe7f5;font-size:12.5px;margin-top:2px}.ofl-pita small b{color:#fff}' +
      '.ofl-video{display:inline-flex;align-items:center;gap:6px;margin:4px 0 6px;background:#dc2626;color:#fff!important;font-weight:800;font-size:14.5px;text-decoration:none;border-radius:999px;padding:8px 16px}.ofl-video:hover{background:#b91c1c}' +
      '.ofl-bantu{background:#fff7ed;border:1px solid #fdba74;border-radius:12px;padding:8px 12px;margin-top:10px}.ofl-bantu summary{font-weight:700;cursor:pointer;color:#9a3412;font-size:14.5px}' +
      '.ofl-bantu p{font-size:14px;margin:8px 0}.ofl-wa-bantu{display:block;text-align:center;text-decoration:none;background:#1d7a37!important;color:#fff!important;margin:8px 0 4px;font-weight:700}' +
      '.ofl-info{background:#eef6ff;border:1px solid #c7d7f5;border-radius:10px;padding:8px 10px;font-size:14px;margin:8px 0}' +
      '.ofl-pilih{display:flex;gap:6px;align-items:flex-start;margin-top:6px;font-size:14px;font-weight:600;cursor:pointer}.ofl-pilih input{width:auto;margin-top:3px}' +
      '.ofl-kunci-online{opacity:.62;filter:grayscale(.5);position:relative}' +
      'button.ofl-kunci-online:not(.tile)::before{content:"🔒 "}' +
      '.tile .ofl-gembok,.ofl-gembok{display:block!important;margin-top:6px;font-size:12px!important;font-weight:800;color:#7a2e0e!important;background:#fff3e8;border:1px solid #f3c7a5;border-radius:999px;padding:2px 8px;width:max-content;max-width:100%}';
    document.head.appendChild(st);
  }
  function jendela(html) {
    gaya();
    const l = document.createElement('div'); l.className = 'ofl-lapis'; l.setAttribute('role', 'dialog'); l.setAttribute('aria-modal', 'true');
    l.innerHTML = '<div class="ofl-kotak">' + html + '</div>';
    document.body.appendChild(l);
    return { el: l, tutup: () => l.remove(), $: (s) => l.querySelector(s) };
  }
  const msg = (el, teks, ok) => { el.className = 'ofl-msg ' + (ok ? 'ok' : 'err'); el.textContent = teks; };
  const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

  /* =====================================================================
   * A. APLIKASI ONLINE: unduh berkas, terima unggahan
   * ===================================================================== */

  function kartuMeja() {
    if (BERKAS || $o('#ofl-kartu') || !$o('#saran-panduan')) return;
    gaya();
    const k = document.createElement('div');
    k.className = 'ofl-kartu hidden'; k.id = 'ofl-kartu';
    k.innerHTML = '<span>💾 <b>Berkas Offline</b>: isi nilai, ketidakhadiran, catatan, dan kokurikuler <b>tanpa internet</b>, lalu unggah saat tersambung.</span>' +
      '<button class="btn small" type="button" id="ofl-buka">💾 Berkas Offline</button>';
    $o('#saran-panduan').insertAdjacentElement('beforebegin', k);
    $o('#ofl-buka').addEventListener('click', bukaUnduh);
  }

  function bukaUnduh() {
    const kode = lsO.get('offline-kode');
    const j = jendela('<h3>💾 Berkas Offline</h3>' +
      '<p>Unduh <b>satu berkas</b> untuk mengisi nilai, ketidakhadiran, catatan wali kelas, ekstrakurikuler, dan kokurikuler <b>tanpa internet</b>. ' +
      'Rapor bisa dilihat dan dicetak dari berkas. Saat tersambung internet, tekan <b>Unggah ke aplikasi</b>.</p>' +
      '<p>Isi berkas <b>hanya kelas/mapel Anda</b> dan terkunci kata sandi berkas yang Anda buat sendiri.</p>' +
      '<a class="ofl-video" id="ofl-video" href="https://youtu.be/RobHvFiMPqo" target="_blank" rel="noopener">▶️ Tonton video panduan lengkap (8 menit)</a>' +
      '<div class="ofl-info">ℹ️ Berkas berisi data <b>saat diunduh</b>. Bila Anda mengubah isian di aplikasi online, <b>unggah dulu</b> isian offline yang belum diunggah, ' +
      'lalu <b>unduh berkas terbaru</b> sebelum bekerja offline lagi. Satu berkas yang dipakai = data tidak tertumpuk.</div>' +
      '<div class="ofl-harga">Berkas Offline memakai <b>kode guru</b>: <b>Rp15.000, sekali bayar, tanpa biaya tahunan</b>. Kode bisa dipakai mengunduh berkas terbaru kapan saja. ' +
      'Aplikasi online tetap <b>gratis</b> seperti biasa.' +
      '<div id="ofl-pesan-area"><p style="margin:8px 0 4px"><b>Belum punya kode?</b></p>' +
      '<div id="ofl-pesan-isi"><label for="ofl-wa" style="margin-top:4px">Nomor WhatsApp Anda</label><input id="ofl-wa" inputmode="tel" autocomplete="tel" placeholder="08xx-xxxx-xxxx">' +
      '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-pesan">📝 Pesan kode</button></div><div class="ofl-msg" id="ofl-pesan-msg" role="status"></div></div>' +
      '<div id="ofl-pesanan" class="hidden"></div></div></div>' +
      '<div class="ofl-msg ok hidden" id="ofl-terikat" role="status"></div>' +
      '<div id="ofl-kode-isi"><label for="ofl-kode">Sudah punya kode? Ketik di sini</label><input id="ofl-kode" autocomplete="off" placeholder="OFL-XXXX-XXXX" value="' + esc(kode) + '"></div>' +
      '<label for="ofl-s1">Buat kata sandi berkas (minimal 6 huruf/angka)</label><input id="ofl-s1" type="password" autocomplete="new-password">' +
      '<label for="ofl-s2">Ulangi kata sandi berkas</label><input id="ofl-s2" type="password" autocomplete="new-password">' +
      '<p class="hint" style="font-size:13px">Catat kata sandi ini. Tanpa kata sandi, berkas tidak bisa dibuka (Admin pun tidak bisa membukanya). ' +
      'Paling nyaman dibuka di <b>laptop/komputer</b> dengan Chrome atau Edge.</p>' +
      '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-unduh">⬇️ Unduh berkas offline</button><button class="btn ghost" type="button" id="ofl-tutup">Tutup</button></div>' +
      '<div class="ofl-msg" id="ofl-msg" role="status"></div>' +
      '<details class="ofl-bantu" id="ofl-bantu"><summary>❓ Berkas terbuka sebagai video/musik atau tidak mau terbuka?</summary>' +
      '<p>Berkasnya tidak rusak. Laptop hanya membukanya dengan aplikasi yang salah. Perbaiki sekali saja:</p>' +
      '<ol class="ofl-langkah"><li>Klik kanan berkas <b>DND-Offline-…</b> di folder Unduhan.</li>' +
      '<li>Pilih <b>Buka dengan</b> (<i>Open with</i>), lalu <b>Pilih aplikasi lain</b> (<i>Choose another app</i>).</li>' +
      '<li>Pilih <b>Google Chrome</b> atau <b>Microsoft Edge</b>.</li>' +
      '<li>Klik <b>Selalu</b> (<i>Always</i>). Setelah itu berkas cukup diklik dua kali.</li></ol>' +
      '<p>Atau seret berkas itu ke jendela Chrome yang sedang terbuka. Pakai berkas yang <b>paling baru</b>; berkas lama boleh dihapus.</p>' +
      '<a class="btn ofl-wa-bantu" target="_blank" rel="noopener" href="https://wa.me/6281196939694?text=' + encodeURIComponent('Halo Admin, berkas Daftar Nilai Offline saya tidak bisa dibuka (ikonnya bukan Chrome/Edge). Langkah Buka dengan sudah saya coba. Mohon bantuan.') + '">💬 Masih belum bisa? Hubungi Admin lewat WA</a></details>');
    j.$('#ofl-tutup').onclick = j.tutup;
    let terikat = false;
    const tampilPesanan = (ps, pesanWa) => {
      const box = j.$('#ofl-pesanan');
      box.innerHTML = '<div class="ofl-nominal">Bayar tepat<b>Rp' + ps.nominal.toLocaleString('id-ID') + '</b><small>3 angka terakhir = tanda pesanan Anda (' + esc(ps.id) + ')</small></div>' +
        '<ol class="ofl-langkah"><li>Bayar <b>tepat Rp' + ps.nominal.toLocaleString('id-ID') + '</b> lewat QRIS di bawah (semua e-wallet / m-banking).</li>' +
        '<li>Kirim pesanan + <b>bukti bayar</b> ke WA Admin: tekan tombol hijau, lalu lampirkan tangkapan layar bukti bayar.</li>' +
        '<li>Setelah Admin memeriksa, <b>kode tercantum otomatis</b> di sini. Tekan <b>🔄 Periksa lagi</b> atau buka lagi 💾 Berkas Offline.</li></ol>' +
        '<img class="ofl-qris" src="../dukung/qris-bolonulis-kode.png?v=3" alt="QRIS Bolo Nulis">' +
        '<div class="ofl-tombol"><a class="btn" style="background:#1d7a37;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/6281196939694?text=' + encodeURIComponent(pesanWa) + '">💬 Kirim pesanan & bukti ke WA Admin</a>' +
        '<button class="btn ghost" type="button" id="ofl-periksa">🔄 Periksa lagi</button></div>';
      box.classList.remove('hidden'); j.$('#ofl-pesan-isi').classList.add('hidden');
      box.querySelector('#ofl-periksa').onclick = () => periksa(true);
    };
    const periksa = (manual) => api({ aksi: 'unduhOffline', cekSaja: true }).then((r) => {
      if (!r || !document.body.contains(j.el)) return;
      if (r.ok && r.terikat) {
        terikat = true;
        const t = j.$('#ofl-terikat');
        t.textContent = '✅ Kode guru Anda sudah aktif (' + r.samaran + '). Cukup buat kata sandi berkas, lalu Unduh.';
        t.classList.remove('hidden');
        j.$('#ofl-kode-isi').classList.add('hidden');
        j.$('.ofl-harga').classList.add('hidden');
        setTimeout(() => j.$('#ofl-s1').focus(), 30);
        return;
      }
      if (r.pesanan) tampilPesanan(r.pesanan, r.pesanWa);
      if (manual) alert('Pembayaran belum dikonfirmasi Admin. Pastikan pesanan dan bukti bayar sudah dikirim lewat WA, lalu periksa lagi nanti.');
    }).catch(() => {});
    j.$('#ofl-pesan').onclick = async () => {
      const m = j.$('#ofl-pesan-msg'), b = j.$('#ofl-pesan');
      b.disabled = true;
      try {
        const r = await api({ aksi: 'pesanOffline', wa: j.$('#ofl-wa').value });
        if (r.sudahPunya) { msg(m, r.pesan, true); return periksa(false); }
        if (!r.ok) return msg(m, r.pesan, false);
        tampilPesanan(r.pesanan, r.pesanWa);
      } finally { b.disabled = false; }
    };
    // Kode yang sudah terikat ke nama guru ini di sekolah ini tercantum otomatis (tidak perlu diketik); pesanan yang menunggu ditampilkan.
    periksa(false);
    j.$('#ofl-unduh').onclick = async () => {
      const m = j.$('#ofl-msg'), kode = terikat ? '' : j.$('#ofl-kode').value.trim(), s1 = j.$('#ofl-s1').value, s2 = j.$('#ofl-s2').value;
      if (!kode && !terikat) return msg(m, 'Ketik kode guru Anda, atau tekan 📝 Pesan kode bila belum punya.', false);
      if (s1.length < 6) return msg(m, 'Kata sandi berkas minimal 6 huruf/angka.', false);
      if (s1 !== s2) return msg(m, 'Ulangan kata sandi tidak sama.', false);
      const tombol = j.$('#ofl-unduh'); tombol.disabled = true; tombol.textContent = 'Menyiapkan berkas…';
      try {
        const h = await unduhBerkas(kode, s1);
        if (!h.ok) return msg(m, h.pesan, false);
        msg(m, '✅ Berkas "' + h.nama + '" sudah diunduh. Buka berkas itu dari folder Unduhan. Bila nanti ada pembaruan aplikasi, unduh lagi berkas baru dengan kode yang sama.', true);
        const bantu = j.$('#ofl-bantu'); if (bantu) { bantu.open = true; bantu.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
      } catch (e) {
        msg(m, 'Berkas belum berhasil dibuat. Periksa internet lalu coba lagi.', false);
      } finally { tombol.disabled = false; tombol.textContent = '⬇️ Unduh berkas offline'; }
    };
  }

  async function teksDari(url) { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); return r.text(); }
  async function dataUri(url, jenis) { const r = await fetch(url); return 'data:' + jenis + ';base64,' + keB64(await r.arrayBuffer()); }

  async function unduhBerkas(kode, sandi) {
    const d = await api({ aksi: 'unduhOffline', kode });
    if (!d.ok) return d;
    if (kode) lsO.set('offline-kode', d.kode);
    let html = await teksDari('index.html');
    // Skrip tambahan dimasukkan ke dalam berkas (berkas berdiri sendiri).
    const skrip = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((x) => x[1]);
    const isiSkrip = await Promise.all(skrip.map((s) => teksDari(s)));
    skrip.forEach((s, i) => { html = html.replace('<script src="' + s + '"></script>', () => '<script>\n' + isiSkrip[i].replace(/<\/script/gi, '<\\/script') + '\n</script>'); });
    const logo = await dataUri('logo-tutwuri.png', 'image/png');
    html = html.split('"logo-tutwuri.png"').join('"' + logo + '"').split("'logo-tutwuri.png'").join("'" + logo + "'");
    const garam = acak(16), kunci = await kunciDari(sandi, garam);
    const bungkus = { versi: 1, garam: keB64(garam), info: { sekolah: d.sekolah.nama, guru: d.peran.n, dibuat: d.dibuat, kode: d.kode },
      isi: await kunciTeks(kunci, JSON.stringify(d)) };
    html = html.replace('<head>', () => '<head>\n<base href="' + APP + '">');
    const sisip = '<script>window.DND_OFFLINE_BERKAS = 1;</script>\n<script type="application/json" id="dnd-offline">' +
      JSON.stringify(bungkus).replace(/</g, '\\u003c') + '</script>\n';
    const pertama = html.indexOf('<script');
    html = html.slice(0, pertama) + sisip + html.slice(pertama);
    const tgl = new Date(d.dibuat + 7 * 3600000).toISOString().slice(0, 10);
    const nama = 'DND-Offline-' + String(d.peran.n || 'guru').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + tgl + '.html';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return { ok: true, nama };
  }

  /* --- terima unggahan dari berkas offline --- */
  const TANDA_UNGGAH = 'dnd-unggah-tunggu';
  if (!BERKAS && location.hash === '#unggah-offline') {
    try { sessionStorage.setItem(TANDA_UNGGAH, '1'); } catch (e) { /* abaikan */ }
    const cari = new URLSearchParams(location.search); cari.delete('u');
    history.replaceState(null, '', location.pathname + (String(cari) ? '?' + cari : ''));
  }
  const menungguUnggah = () => { try { return sessionStorage.getItem(TANDA_UNGGAH) === '1'; } catch (e) { return false; } };
  let SEKOLAH_ONLINE = null;

  function siapOnline(sekolah) {
    SEKOLAH_ONLINE = sekolah;
    kartuMeja();
    const k = $o('#ofl-kartu');
    if (k) k.classList.toggle('hidden', !(typeof PERAN !== 'undefined' && PERAN));
    if (!menungguUnggah() || !window.opener) return;
    if (typeof PERAN === 'undefined' || !PERAN) {
      const j = jendela('<h3>⬆️ Unggah dari Berkas Offline</h3><p>Untuk mengunggah, masuk <b>Meja Guru</b> dengan nama Anda dulu (kartu <b>🍎 Meja Guru</b>). Setelah itu unggahan berjalan otomatis.</p>' +
        '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-ok">Mengerti</button></div>');
      j.$('#ofl-ok').onclick = j.tutup;
      return;
    }
    window.opener.postMessage({ jenis: 'dnd-siap' }, '*');
  }

  window.addEventListener('message', (e) => {
    if (BERKAS || !e.data || e.data.jenis !== 'dnd-unggah' || e.source !== window.opener || !menungguUnggah()) return;
    try { sessionStorage.removeItem(TANDA_UNGGAH); } catch (er) { /* abaikan */ }
    prosesPaket(e.data, (h) => { try { window.opener.postMessage(h, '*'); } catch (er) { /* berkas sudah ditutup */ } });
  });

  /* ---------- pengaman nilai: gabung per angka ---------- */
  const KODE_SAS_OFL = ['TES', 'PRAKTIK'];
  const kosongN = (v) => v === undefined || v === null || String(v).trim() === '' || String(v).trim() === '-';
  const samaN = (a, b) => (kosongN(a) && kosongN(b)) || (!kosongN(a) && !kosongN(b) && Number(String(a).replace(',', '.')) === Number(String(b).replace(',', '.')));
  /** Bandingkan isian offline terakhir dengan data online satu bagian nilai. */
  function rincianNilai(k, p, on) {
    const isi = p.entri.filter((x) => lingkup(x.req).kunci === k).pop().req.nilai || {};
    let dasar = null; try { dasar = JSON.parse((p.dasar || {})[k]); } catch (e) { dasar = null; }
    const tpOn = (on.tp || []).map((t) => t.kode);
    const tahu = new Set(dasar && dasar.tp ? dasar.tp.map((t) => t.kode) : [].concat(...Object.values(isi).map((o) => Object.keys(o || {}))));
    const siswaOn = {}; (on.siswa || []).forEach((s) => { siswaOn[s.id] = s; });
    const urutTp = (on.mapel && (on.mapel.jenis === 'seni' || on.mapel.jenis === 'agama'));
    const label = (kode) => KODE_SAS_OFL.indexOf(kode) >= 0 ? 'Sumatif akhir ' + kode.toLowerCase() : urutTp ? 'TP' + (tpOn.indexOf(kode) + 1) : kode;
    const beda = [], tpBaru = tpOn.filter((c) => !tahu.has(c)), hilangTp = new Set(), keluar = [];
    Object.keys(isi).forEach((id) => {
      if (!siswaOn[id]) { if (Object.values(isi[id] || {}).some((v) => !kosongN(v))) keluar.push(id); return; }
      Object.keys(isi[id] || {}).forEach((c) => { if (KODE_SAS_OFL.indexOf(c) < 0 && tpOn.indexOf(c) < 0 && !kosongN(isi[id][c])) hilangTp.add(c); });
      tpOn.filter((c) => tahu.has(c)).concat(KODE_SAS_OFL).forEach((c) => {
        const vOff = (isi[id] || {})[c], vOn = ((on.nilai || {})[id] || {})[c];
        if (!samaN(vOff, vOn)) beda.push({ id, kode: c, off: vOff, on: vOn, nama: siswaOn[id].no + '. ' + siswaOn[id].nama, label: label(c) });
      });
    });
    return { on, tpOn, beda, tpBaru: tpBaru.map(label), hilangTp: [...hilangTp], keluar: keluar.length };
  }
  function htmlRincian(g, i) {
    const tampil = (v) => kosongN(v) ? '(kosong)' : esc(String(v));
    const catatan = [];
    if (g.tpBaru.length) catatan.push('🛡️ ' + g.tpBaru.join(', ') + ' baru ditambahkan di online: angkanya tetap aman, tidak terhapus.');
    if (g.hilangTp.length) catatan.push('ℹ️ Ada angka di berkas untuk TP yang sudah dihapus/diganti di online (' + esc(g.hilangTp.join(', ')) + '): tidak ikut diunggah. Periksa lagi di Input Nilai.');
    if (g.keluar) catatan.push('ℹ️ ' + g.keluar + ' siswa di berkas sudah tidak ada di rombel ini: angkanya tidak ikut diunggah.');
    const note = catatan.map((t) => '<br><small>' + t + '</small>').join('');
    if (!g.beda.length) return note + '<br><small>✅ Tidak ada angka yang berbeda. Angka online tetap, tidak ada yang perlu dipilih.</small>';
    return note + '<label class="ofl-pilih"><input type="checkbox" data-k="' + i + '"> Pakai semua angka offline yang berbeda (' + g.beda.length + ')</label>' +
      '<details class="ofl-beda"><summary>Lihat ' + g.beda.length + ' angka yang berbeda dan pilih satu per satu</summary>' +
      '<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px"><tr><th style="text-align:left">Siswa</th><th>Bagian</th><th>Offline</th><th>Online</th><th>Pakai offline?</th></tr>' +
      g.beda.map((d, b) => '<tr style="border-top:1px solid #e5e7eb"><td>' + esc(d.nama) + '</td><td style="text-align:center">' + esc(d.label) + '</td><td style="text-align:center">' + tampil(d.off) +
        '</td><td style="text-align:center">' + tampil(d.on) + '</td><td style="text-align:center"><input type="checkbox" data-sel="' + i + ':' + b + '" aria-label="Pakai angka offline ' + esc(d.nama + ' ' + d.label) + '"></td></tr>').join('') +
      '</table><small>Tidak dicentang = angka online tetap dipakai.</small></details>';
  }
  /** Isian satu layar untuk dikirim: angka online, lalu angka offline yang dipilih. Siswa & TP baru di online tetap utuh. */
  function isianGabung(g, dipilih) {
    const hasil = {};
    (g.on.siswa || []).forEach((s) => {
      const o = (g.on.nilai || {})[s.id] || {}, r = {};
      g.tpOn.concat(KODE_SAS_OFL).forEach((c) => { if (!kosongN(o[c])) r[c] = o[c]; });
      hasil[s.id] = r;
    });
    dipilih.forEach((d) => { if (kosongN(d.off)) delete hasil[d.id][d.kode]; else hasil[d.id][d.kode] = d.off; });
    return hasil;
  }

  async function prosesPaket(p, balas) {
    const tolak = (t) => {
      const j = jendela('<h3>⬆️ Unggah dari Berkas Offline</h3><p>' + t + '</p><div class="ofl-tombol"><button class="btn" type="button" id="ofl-ok">Tutup</button></div>');
      j.$('#ofl-ok').onclick = j.tutup;
      balas({ jenis: 'dnd-hasil', ok: false, terproses: 0, pesan: t.replace(/<[^>]+>/g, '') });
    };
    if (!p || !Array.isArray(p.entri) || !p.entri.length) return tolak('Tidak ada isian untuk diunggah.');
    if (!SEKOLAH_ONLINE || String(SEKOLAH_ONLINE.npsn) !== String(p.npsn)) return tolak('Berkas ini milik sekolah lain (NPSN ' + esc(p.npsn) + '). Unggah ke aplikasi sekolah yang sama dengan berkasnya.');
    const nama = (PERAN && PERAN.n) || '';
    if (nama.toLowerCase() !== String(p.guru || '').toLowerCase()) return tolak('Berkas ini milik <b>' + esc(p.guru) + '</b>. Di aplikasi ini Anda masuk Meja Guru sebagai <b>' + esc(nama) + '</b>. Kembali ke Beranda Sekolah, lalu masuk Meja Guru sebagai <b>' + esc(p.guru) + '</b>.');
    if (Date.now() - Number(p.dibuat) > MAKS_HARI * 86400000) return tolak('Berkas ini diunduh lebih dari ' + MAKS_HARI + ' hari yang lalu, jadi terlalu lama untuk diunggah. Isian di berkas tetap aman: salin ke aplikasi secara manual, lalu unduh berkas baru.');
    // 70.19: keterangan ekskul berisi email/nomor HP (mis. terisi otomatis peramban) dikosongkan sebelum diunggah → rapor memakai kalimat bawaan.
    let ketDisaring = 0;
    const terlarang = typeof ketTerlarang === 'function' ? ketTerlarang : () => '';
    p.entri.forEach((x) => {
      if (!x.req || x.req.aksi !== 'simpanEkskul' || !x.req.ekskul) return;
      Object.values(x.req.ekskul).forEach((daftar) => (daftar || []).forEach((e) => { if (e && terlarang(e.keterangan)) { e.keterangan = ''; ketDisaring++; } }));
    });
    const urut = [], per = {};
    p.entri.forEach((x) => { const l = lingkup(x.req); if (!per[l.kunci]) { per[l.kunci] = l; urut.push(l.kunci); } });
    const rombel = {};
    ((typeof PERAN_INFO !== 'undefined' && PERAN_INFO && PERAN_INFO.rombel) || []).forEach((r) => { rombel[r.id] = r.label; });
    const j = jendela('<h3>⬆️ Unggah dari Berkas Offline</h3><p>Berkas: <b>' + esc(p.guru) + '</b>, ' + p.entri.length + ' simpanan.</p>' +
      '<p id="ofl-status">Memeriksa data di aplikasi online…</p><ul class="ofl-daftar" id="ofl-daftar"></ul>' +
      '<div class="ofl-tombol" id="ofl-tombol"></div><div class="ofl-msg" id="ofl-msg" role="status"></div>');
    const bentrok = {}, online = {};
    for (const k of urut) {
      const res = await api(per[k].baca);
      online[k] = res;
      if (res.sesiHabis) { j.tutup(); return balas({ jenis: 'dnd-hasil', ok: false, terproses: 0, pesan: 'Sesi aplikasi berakhir. Masuk lagi lalu unggah ulang.' }); }
      if (!res.ok) { j.tutup(); return tolak('Data di aplikasi online belum bisa dibaca: ' + esc(res.pesan) + ' Coba lagi beberapa saat.'); }
      bentrok[k] = sidik(per[k], res) !== (p.dasar || {})[k];
    }
    const nBentrok = urut.filter((k) => bentrok[k]).length;
    // Pengaman nilai (7 Des 2026): bagian nilai yang bentrok digabung per angka. TP/siswa yang tidak dikenal berkas
    // (ditambah di online setelah unduh) tidak pernah terhapus; guru memilih per angka mana yang dipakai.
    const gabung = {};
    urut.forEach((k) => { if (bentrok[k] && per[k].baca.aksi === 'nilaiRombel') gabung[k] = rincianNilai(k, p, online[k]); });
    // Bagian bentrok dipilih satu per satu (centang = pakai isian offline). Bawaan TIDAK dicentang: isian online tetap.
    j.$('#ofl-daftar').innerHTML = urut.map((k, i) => '<li class="' + (bentrok[k] ? 'bentrok' : '') + '">' + (bentrok[k] ? '⚠️ ' : '✅ ') + esc(labelLingkup(k, rombel)) +
      (bentrok[k] ? '<br><small>Sudah diubah di aplikasi online setelah berkas diunduh.</small>' +
        (gabung[k] ? htmlRincian(gabung[k], i)
          : '<label class="ofl-pilih"><input type="checkbox" data-k="' + i + '"> Pakai isian offline untuk bagian ini (isian online bagian ini diganti)</label>') : '') + '</li>').join('');
    j.$('#ofl-daftar').addEventListener('change', (e) => {
      const c = e.target; if (!c.matches('input[data-k]')) return;
      j.el.querySelectorAll('input[data-sel^="' + c.dataset.k + ':"]').forEach((x) => { x.checked = c.checked; });
    });
    j.$('#ofl-status').innerHTML = nBentrok
      ? '<b>' + nBentrok + ' bagian</b> sudah diubah di aplikasi online (oleh Anda atau orang lain) setelah berkas diunduh. ' +
        '<b>Centang</b> bagian yang ingin memakai isian offline. Bagian yang <b>tidak dicentang</b> dilewati, isian online-nya tetap. Bagian ✅ selalu diunggah.'
      : 'Semua aman. Tekan <b>Unggah</b> untuk memasukkan isian offline ke aplikasi.';
    if (ketDisaring) j.$('#ofl-status').insertAdjacentHTML('beforeend', '<p class="ofl-saring" style="margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#fff8e1;border:1px solid #ffe082">🛡️ ' + ketDisaring +
      ' keterangan ekstrakurikuler berisi email atau nomor HP. Isinya <b>dikosongkan</b> agar tidak tercetak di rapor; rapor memakai kalimat bawaan ("Baik dalam mengikuti kegiatan …").</p>');
    const pilih = await new Promise((r) => {
      j.$('#ofl-tombol').innerHTML = '<button class="btn" type="button" data-p="unggah">⬆️ Unggah</button>' +
        (nBentrok > 1 ? '<button class="btn ghost" type="button" data-p="centang">☑️ Centang semua</button>' : '') +
        '<button class="btn ghost" type="button" data-p="batal">Batal</button>';
      j.$('#ofl-tombol').onclick = (e) => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        if (b.dataset.p === 'centang') { j.el.querySelectorAll('#ofl-daftar input[data-k], #ofl-daftar input[data-sel]').forEach((c) => { c.checked = true; }); return; }
        r(b.dataset.p);
      };
    });
    if (pilih === 'batal') { j.tutup(); return balas({ jenis: 'dnd-hasil', ok: false, batal: true, terproses: 0, pesan: 'Unggahan dibatalkan.' }); }
    const pakai = {};
    j.el.querySelectorAll('#ofl-daftar input[data-k]').forEach((c) => { if (c.checked) pakai[urut[Number(c.dataset.k)]] = true; c.disabled = true; });
    // Nilai: pilihan per angka. Bagian dipakai bila ada angka yang dicentang; yang tidak dicentang = angka online tetap.
    const pilihSel = {};
    j.el.querySelectorAll('#ofl-daftar input[data-sel]').forEach((c) => { if (c.checked) pilihSel[c.dataset.sel] = true; c.disabled = true; });
    const terakhir = {};
    p.entri.forEach((x, i) => { terakhir[lingkup(x.req).kunci] = i; });
    j.$('#ofl-tombol').innerHTML = '';
    let n = 0, dilewati = 0;
    for (const [i, x] of p.entri.entries()) {
      const l = lingkup(x.req);
      let kirim = Object.assign({}, x.req);
      if (gabung[l.kunci]) {
        // Simpanan nilai satu layar selalu berisi seluruh layar: cukup kirim yang terakhir, sudah digabung.
        const g = gabung[l.kunci], idx = urut.indexOf(l.kunci);
        const dipilih = g.beda.filter((d, b) => pilihSel[idx + ':' + b]);
        if (i !== terakhir[l.kunci] || !dipilih.length) { n++; if (i === terakhir[l.kunci] && !dipilih.length) dilewati++; continue; }
        kirim.nilai = isianGabung(g, dipilih);
      } else if (bentrok[l.kunci] && !pakai[l.kunci]) { n++; dilewati++; continue; }
      j.$('#ofl-status').textContent = 'Mengunggah ' + (n + 1) + ' dari ' + p.entri.length + '…';
      const res = await api(kirim);
      if (!res.ok) {
        msg(j.$('#ofl-msg'), 'Berhenti di simpanan ke-' + (n + 1) + ' (' + labelLingkup(l.kunci, rombel) + '): ' + String(res.pesan || '').replace(/^⚠️ BELUM TERSIMPAN\. /, '') +
          ' Simpanan sebelumnya sudah masuk. Sisanya tetap aman di berkas; tekan Unggah lagi nanti.', false);
        j.$('#ofl-tombol').innerHTML = '<button class="btn" type="button" id="ofl-ok">Tutup</button>'; j.$('#ofl-ok').onclick = j.tutup;
        return balas({ jenis: 'dnd-hasil', ok: false, terproses: n, pesan: res.pesan });
      }
      n++;
    }
    j.$('#ofl-status').innerHTML = '✅ <b>' + (n - dilewati) + ' simpanan sudah masuk</b> ke aplikasi online' + (dilewati ? ' (' + dilewati + ' dilewati: bagian bentrok yang tidak dicentang, isian online tetap)' : '') + '. Silakan periksa di menu masing-masing.';
    // Berkas kedaluwarsa (versi.js VERSI_OFFLINE_MIN): isian tetap diterima di atas, lalu guru diminta unduh berkas terbaru.
    const usang = typeof window.VERSI_KEDALUWARSA === 'function' && window.VERSI_KEDALUWARSA(p.versiDnd);
    if (usang) j.$('#ofl-status').insertAdjacentHTML('beforeend', '<p class="ofl-usang" style="margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#ffebee;color:#b71c1c;border:1px solid #ef9a9a">' +
      '⚠️ <b>Berkas Offline ini sudah kedaluwarsa</b> (Versi ' + esc(p.versiDnd || 'lama') + '). Isian Anda sudah diunggah dengan aman. ' +
      'Sebelum bekerja offline lagi, unduh berkas terbaru di <b>Meja Guru → 💾 Berkas Offline</b> dengan kode yang sama. <b>Gratis, tanpa bayar lagi.</b></p>');
    // 70.19 (pemilik 13 Des): hanya setelah SEMUA isian berhasil masuk → hapus berkas lama, unduh berkas baru.
    j.$('#ofl-status').insertAdjacentHTML('beforeend', '<div class="ofl-sesudah" style="margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#e8f5e9;color:#1b5e20;border:1px solid #a5d6a7">' +
      '<b>' + (dilewati ? '✅ Unggahan selesai.' : '✅ Semua isian dari berkas sudah masuk.') + '</b> Langkah berikutnya:<ol style="margin:6px 0 0 18px;padding:0">' +
      '<li>Tutup Berkas Offline yang lama.</li>' +
      '<li><b>Hapus berkas lama</b> dari folder Unduhan/Download agar tidak terpakai lagi.</li>' +
      '<li><b>Unduh Berkas Offline terbaru</b> (kode sama, gratis) bila ingin bekerja offline lagi.</li></ol></div>');
    j.$('#ofl-tombol').innerHTML = '<button class="btn" type="button" id="ofl-baru">⬇️ Unduh berkas terbaru sekarang</button><button class="btn ghost" type="button" id="ofl-ok">Selesai</button>';
    j.$('#ofl-ok').onclick = () => { j.tutup(); };
    j.$('#ofl-baru').onclick = () => { j.tutup(); bukaUnduh(); };
    balas({ jenis: 'dnd-hasil', ok: true, terproses: n, dilewati, kedaluwarsa: usang });
  }

  /* =====================================================================
   * B. BERKAS OFFLINE (dibuka dari folder Unduhan)
   * ===================================================================== */
  const O = { data: null, mesin: null, kunci: null, jurnal: { entri: [], terunggah: 0 }, kunciLs: '' };

  function buatMesin(data, entri) {
    const m = new Function(data.mesin)();
    m.pasang(JSON.parse(JSON.stringify(data)));
    (entri || []).forEach((x) => m.layani(x.req));
    return m;
  }
  async function simpanJurnal() {
    const b = await kunciTeks(O.kunci, JSON.stringify(O.jurnal));
    catatMeta();
    // 70.10 (pemilik 11 Des 2026): tombol cadangan hanya muncul bila perangkat menolak menyimpan isian (dulu selalu tampil,
    // diklik berkali-kali → banyak berkas, guru bingung). Pesan hanya sekali per kejadian, bukan setiap simpan.
    const gagal = !lsO.set(O.kunciLs, JSON.stringify(b));
    if (gagal && !O.gagalSimpan) alert('Perangkat ini menolak menyimpan isian. Tekan tombol merah "💾 Simpan cadangan sekarang" di pita atas (cukup sekali) agar isian tidak hilang. Atau sambungkan internet lalu tekan Unggah.');
    O.gagalSimpan = gagal;
    pita();
  }
  /* Ringkasan TANPA isi (hanya jumlah belum diunggah) agar berkas lain dari guru yang sama bisa mengingatkan. */
  const META = 'dnd-offline-meta:';
  function catatMeta() {
    lsO.set(META + O.data.kode + ':' + O.data.dibuat, JSON.stringify({ belum: O.jurnal.entri.length - O.jurnal.terunggah, dibuat: O.data.dibuat }));
  }
  function berkasLain() {
    const hasil = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k.indexOf(META + O.data.kode + ':') !== 0 || k === META + O.data.kode + ':' + O.data.dibuat) continue;
        const m = JSON.parse(localStorage.getItem(k) || '{}');
        if (m && m.dibuat) hasil.push(m);
      }
    } catch (e) { /* abaikan */ }
    return hasil;
  }
  const tglPendek = (ms) => new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  function ingatkanBerkasLain() {
    const lain = berkasLain();
    const lamaBelum = lain.filter((m) => m.dibuat < O.data.dibuat && m.belum > 0);
    const lebihBaru = lain.filter((m) => m.dibuat > O.data.dibuat);
    if (!lamaBelum.length && !lebihBaru.length) return;
    const t = [];
    if (lamaBelum.length) t.push('<p>⚠️ <b>Berkas offline lama</b> (diunduh ' + lamaBelum.map((m) => esc(tglPendek(m.dibuat))).join(', ') + ') masih punya <b>' +
      lamaBelum.reduce((a, m) => a + m.belum, 0) + ' simpanan yang belum diunggah</b>.</p><p>Buka berkas lama itu, tekan <b>⬆️ Unggah ke aplikasi</b>, lalu kembali ke berkas ini. ' +
      'Isian di berkas lama tidak ikut pindah ke berkas ini.</p>');
    if (lebihBaru.length) t.push('<p>ℹ️ Ada <b>berkas yang lebih baru</b> (diunduh ' + lebihBaru.map((m) => esc(tglPendek(m.dibuat))).join(', ') + '). ' +
      'Sebaiknya bekerja di berkas terbaru. Bila berkas ini masih punya isian belum diunggah, unggah dulu.</p>');
    const j = jendela('<h3>Ada berkas offline lain</h3>' + t.join('') + '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-ok">Mengerti</button></div>');
    j.$('#ofl-ok').onclick = j.tutup;
  }

  async function muatJurnal() {
    const t = lsO.get(O.kunciLs);
    if (!t) return;
    try { O.jurnal = JSON.parse(await bukaTeks(O.kunci, JSON.parse(t))); } catch (e) { /* jurnal rusak: mulai kosong */ }
  }

  async function apiOffline(body) {
    const req = Object.assign({}, body); delete req.sesi;
    await tunggu(0);
    const res = O.mesin.layani(req);
    if (res.offlineTidak) res.pesan = PESAN_ONLINE; // jendela 🔒 hanya untuk tombol di KUNCI_ONLINE (bukan muatan otomatis halaman)
    if (res.ok && AKSI_JURNAL.includes(req.aksi)) {
      O.jurnal.entri.push({ req, t: Date.now() });
      await simpanJurnal();
      res.pesan = (res.pesan ? res.pesan + ' ' : '') + '(Tersimpan di perangkat ini. Unggah ke aplikasi saat ada internet.)';
    }
    return res;
  }

  function pita() {
    let p = $o('#ofl-pita');
    if (!p) {
      gaya();
      p = document.createElement('div'); p.id = 'ofl-pita'; p.className = 'ofl-pita';
      document.body.insertBefore(p, document.body.firstChild);
      p.addEventListener('click', (e) => {
        if (e.target.closest('#ofl-unggah')) unggah();
        if (e.target.closest('#ofl-cadangan')) cadangan();
      });
    }
    const belum = O.jurnal.entri.length - O.jurnal.terunggah;
    // 70.19: semua isian berkas ini sudah terunggah → sarankan unduh berkas terbaru (data berkas ini sudah lama).
    const tuntas = !belum && O.jurnal.entri.length > 0;
    p.classList.toggle('ofl-tuntas', tuntas);
    if (tuntas) {
      p.innerHTML = '<span>📴 <b>Berkas Offline</b> · ' + esc(O.data.peran.n) + ' · <b>Semua isian sudah diunggah.</b>' +
        '<small>Data di berkas ini sudah lama. Hapus berkas ini, lalu unduh Berkas Offline terbaru di aplikasi (Meja Guru → 💾 Berkas Offline, kode sama, gratis) agar datanya sama dengan aplikasi online.</small></span>' +
        '<button type="button" id="ofl-unggah">⬆️ Unggah ke aplikasi</button>';
      return;
    }
    p.innerHTML = '<span>📴 <b>Berkas Offline</b> · ' + esc(O.data.peran.n) + ' · ' +
      (belum ? '<b>' + belum + ' simpanan belum diunggah</b>' : 'semua isian sudah diunggah') +
      '<small>Data berkas: diunduh ' + esc(tglPendek(O.data.dibuat)) + '. Mengubah isian di aplikasi online? <b>Unggah dulu</b>, lalu unduh berkas terbaru.</small></span>' +
      '<button type="button" id="ofl-unggah">⬆️ Unggah ke aplikasi</button>' +
      (O.gagalSimpan ? (O.cadanganEntri === O.jurnal.entri.length
        ? '<button type="button" class="ofl-ghost" id="ofl-cadangan" disabled>✅ Cadangan tersimpan</button>'
        : '<button type="button" class="ofl-darurat" id="ofl-cadangan">💾 Simpan cadangan sekarang</button>') : '');
  }

  async function buatPaket() {
    const belum = O.jurnal.entri.slice(O.jurnal.terunggah);
    const dasarM = buatMesin(O.data, O.jurnal.entri.slice(0, O.jurnal.terunggah)), dasar = {};
    belum.forEach((x) => { const l = lingkup(x.req); if (!(l.kunci in dasar)) dasar[l.kunci] = sidik(l, dasarM.layani(l.baca)); });
    return { jenis: 'dnd-unggah', versi: 1, versiDnd: typeof VERSI_DND !== 'undefined' ? VERSI_DND : '', npsn: O.data.sekolah.npsn, guru: O.data.peran.n, kode: O.data.kode, dibuat: O.data.dibuat, entri: belum, dasar };
  }

  async function unggah() {
    if (O.jurnal.entri.length <= O.jurnal.terunggah) return alert('Belum ada isian baru untuk diunggah.');
    if (navigator.onLine === false) return alert('Perangkat belum tersambung internet. Sambungkan dulu, lalu tekan Unggah lagi.');
    // Jendela dibuka SEKETIKA saat tombol ditekan (sebelum menunggu apa pun) agar Safari/Firefox tidak menganggapnya pop-up.
    // Alamat selalu baru (?u=…) agar tab aplikasi yang masih terbuka dari unggahan sebelumnya benar-benar dimuat ulang.
    const w = window.open(APP + '?u=' + Date.now() + '#unggah-offline', 'dnd-unggah');
    if (!w) return alert('Jendela aplikasi tidak bisa dibuka (diblokir peramban). Izinkan "pop-up" untuk berkas ini, lalu tekan Unggah lagi.');
    const paketJanji = buatPaket();
    let paket = null;
    const j = jendela('<h3>⬆️ Unggah ke aplikasi</h3><p>Aplikasi Daftar Nilai Digital terbuka di tab baru.</p><ol><li>Bila diminta, <b>masuk</b> dengan akun sekolah.</li>' +
      '<li>Masuk <b>Meja Guru</b> sebagai <b>' + esc(O.data.peran.n) + '</b>.</li><li>Periksa daftar isian, lalu tekan <b>Unggah</b> di tab itu.</li></ol>' +
      '<p id="ofl-status">Menunggu aplikasi…</p><div class="ofl-tombol"><button class="btn ghost" type="button" id="ofl-tutup">Tutup</button></div>');
    const dengar = async (e) => {
      if (e.source !== w || !e.data) return;
      if (e.data.jenis === 'dnd-siap') { paket = await paketJanji; w.postMessage(paket, ASAL); j.$('#ofl-status').textContent = 'Isian sudah dikirim ke aplikasi. Lanjutkan di tab aplikasi.'; }
      if (e.data.jenis === 'dnd-hasil') {
        if (!paket) paket = await paketJanji;
        const n = Math.max(0, Math.min(Number(e.data.terproses) || 0, paket.entri.length));
        if (n) { O.jurnal.terunggah += n; await simpanJurnal(); }
        const sisa = O.jurnal.entri.length - O.jurnal.terunggah;
        const namaBerkas = (() => { try { return decodeURIComponent(location.pathname.split('/').pop() || ''); } catch (er) { return ''; } })();
        // 70.19: "hapus berkas lama" hanya bila SEMUA isian sudah masuk; bila belum, justru dilarang menghapus.
        j.$('#ofl-status').innerHTML = !e.data.ok ? esc(e.data.pesan || 'Belum selesai.') + (sisa ? '<p class="ofl-jangan" style="margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#ffebee;color:#b71c1c;border:1px solid #ef9a9a"><b>⚠️ Jangan hapus berkas ini.</b> Masih ada ' + sisa + ' simpanan yang belum terunggah dan hanya tersimpan di berkas ini.</p>' : '')
          : sisa ? '✅ ' + n + ' simpanan diproses.<p class="ofl-jangan" style="margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#ffebee;color:#b71c1c;border:1px solid #ef9a9a"><b>⚠️ Jangan hapus berkas ini dulu.</b> Masih ada ' + sisa + ' simpanan yang belum terunggah. Tekan Unggah lagi.</p>'
          : '<div class="ofl-sesudah" style="padding:10px 12px;border-radius:10px;background:#e8f5e9;color:#1b5e20;border:1px solid #a5d6a7"><b>✅ Semua isian sudah masuk ke aplikasi online.</b>' +
            (e.data.kedaluwarsa ? '<br>⚠️ Berkas ini sudah kedaluwarsa.' : '') + '<ol style="margin:6px 0 0 18px;padding:0"><li>Tutup berkas ini.</li>' +
            '<li><b>Hapus berkas ini</b> dari folder Unduhan/Download' + (namaBerkas ? ' (nama berkas: <b>' + esc(namaBerkas) + '</b>)' : '') + ', juga berkas cadangan .dndc yang lama bila ada.</li>' +
            '<li><b>Unduh Berkas Offline terbaru</b> di aplikasi: Meja Guru → 💾 Berkas Offline. Kode sama, gratis, tanpa bayar lagi.</li></ol></div>';
        pita();
        if (e.data.ok) window.removeEventListener('message', dengar);
      }
    };
    window.addEventListener('message', dengar);
    j.$('#ofl-tutup').onclick = () => { window.removeEventListener('message', dengar); j.tutup(); };
  }

  async function cadangan() {
    // Salinan isian (terkunci kata sandi berkas). Bila perangkat ini rusak/terhapus: buka berkas offline yang sama, lalu "Pulihkan cadangan".
    const b = await kunciTeks(O.kunci, JSON.stringify(O.jurnal));
    const isi = JSON.stringify({ jenis: 'dnd-cadangan', versi: 1, kode: O.data.kode, dibuat: O.data.dibuat, isi: b });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
    a.download = 'Cadangan-' + String(O.data.peran.n || 'guru').replace(/[^A-Za-z0-9]+/g, '-') + '-' + new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-') + '.dndc';
    document.body.appendChild(a); a.click(); a.remove();
    O.cadanganEntri = O.jurnal.entri.length; pita();   // satu kali cukup; tombol muncul lagi hanya bila ada isian baru
  }

  async function pulihkan(berkas, j) {
    try {
      const c = JSON.parse(await berkas.text());
      if (c.jenis !== 'dnd-cadangan' || c.kode !== O.data.kode || c.dibuat !== O.data.dibuat) return msg(j.$('#ofl-msg'), 'Cadangan ini bukan untuk berkas ini.', false);
      const jurnal = JSON.parse(await bukaTeks(O.kunci, c.isi));
      if (jurnal.entri.length < O.jurnal.entri.length && !confirm('Cadangan berisi lebih sedikit isian daripada yang ada sekarang. Tetap pulihkan?')) return;
      O.jurnal = jurnal; await simpanJurnal();
      location.reload();
    } catch (e) { msg(j.$('#ofl-msg'), 'Cadangan tidak bisa dibuka (berkas rusak atau kata sandi berbeda).', false); }
  }

  function layarKunci() {
    const b = JSON.parse($o('#dnd-offline').textContent);
    document.title = 'Berkas Offline · ' + b.info.guru;
    const tgl = new Date(b.info.dibuat).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
    const j = jendela('<div class="ofl-kunci-isi"><h3>🔒 Berkas Offline Daftar Nilai Digital</h3><p><b>' + esc(b.info.guru) + '</b><br>' + esc(b.info.sekolah) +
      '<br><small>Diunduh ' + esc(tgl) + '</small></p>' +
      '<label for="ofl-sandi">Kata sandi berkas</label><input id="ofl-sandi" type="password" autocomplete="current-password">' +
      '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-masuk">Buka berkas</button></div><div class="ofl-msg" id="ofl-msg" role="status"></div>' +
      '<p class="hint" style="font-size:13px">Lupa kata sandi berkas? Unduh berkas baru dari aplikasi (Meja Guru → 💾 Berkas Offline) dengan kode yang sama.</p>' +
      '<details style="margin-top:8px"><summary>Pulihkan cadangan isian</summary><p style="font-size:13px">Pilih berkas cadangan (.dndc) setelah kata sandi diisi.</p>' +
      '<input type="file" id="ofl-pulih" accept=".dndc,application/json"></details></div>');
    const masuk = async () => {
      const m = j.$('#ofl-msg'), t = j.$('#ofl-masuk');
      t.disabled = true; t.textContent = 'Membuka…';
      try {
        const kunci = await kunciDari(j.$('#ofl-sandi').value, dariB64(b.garam));
        const data = JSON.parse(await bukaTeks(kunci, b.isi));
        O.kunci = kunci; O.data = data; O.kunciLs = 'dnd-offline:' + data.kode + ':' + data.dibuat;
        await muatJurnal();
        const f = j.$('#ofl-pulih').files[0];
        if (f) return pulihkan(f, j);
        O.mesin = buatMesin(data, O.jurnal.entri);
        j.tutup();
        await jalankan();
      } catch (e) {
        msg(m, 'Kata sandi berkas salah.', false);
      } finally { t.disabled = false; t.textContent = 'Buka berkas'; }
    };
    j.$('#ofl-masuk').onclick = masuk;
    j.$('#ofl-sandi').addEventListener('keydown', (e) => { if (e.key === 'Enter') masuk(); });
    setTimeout(() => j.$('#ofl-sandi').focus(), 50);
  }

  /* Bagian yang hanya bisa dikerjakan online: [pemilih, nama bagian]. Klik ditahan (fase tangkap) sebelum sampai ke aplikasi. */
  const KUNCI_ONLINE = [
    ['#t-prog', 'Program Kokurikuler (AI)'], ['#t-lulus', 'Transkrip & SKL'], ['#t-ai', 'Kunci AI Gemini'],
    ['#ct-rapor-word', 'Unduh rapor (Word)'], ['#ct-sampul-word', 'Unduh sampul (Word)'], ['#ct-excel-btn', 'Unduh Excel'],
    ['#kk-er-excel', 'Unduh Excel kokurikuler'], ['#ls-excel', 'Unduh Excel kelulusan'],
    ['#nl-erapor-berkas', 'Baca berkas format e-Rapor'], ['#s-dapodik', 'Ambil data siswa dari berkas Dapodik'], ['#wk-eks-berkas', 'Baca berkas format e-Rapor'], ['#ej-berkas', 'Baca berkas format e-Rapor'],
    ['#ct-kunci-btn', 'Kunci / buka kunci rapor'], ['#wk-naik-simpan', 'Simpan kenaikan kelas'], ['#kk-narasi-simpan', 'Simpan narasi kokurikuler']];
  const PESAN_ONLINE = '🔒 Bagian ini hanya bisa dikerjakan di aplikasi online (tersambung internet). Isian offline Anda tetap aman.';
  function kunciOnline(nama) {
    if ($o('#ofl-kunci-jendela')) return;
    const j = jendela('<div id="ofl-kunci-jendela"><h3>🔒 Hanya di aplikasi online</h3><p>' + (nama ? '<b>' + esc(nama) + '</b>' : 'Bagian ini') +
      ' hanya bisa dikerjakan di <b>aplikasi online</b> (tersambung internet), tidak di Berkas Offline.</p>' +
      '<p>Isian offline Anda tetap aman. Untuk mengerjakannya: sambungkan internet, tekan <b>⬆️ Unggah ke aplikasi</b> di pita atas, lalu kerjakan di aplikasi online.</p>' +
      '<div class="ofl-tombol"><button class="btn" type="button" id="ofl-ok">Mengerti</button></div></div>');
    j.$('#ofl-ok').onclick = j.tutup;
  }
  function pasangKunciOnline() {
    document.addEventListener('click', (e) => {
      for (const [sel, nama] of KUNCI_ONLINE) {
        if (e.target.closest && e.target.closest(sel)) { e.preventDefault(); e.stopImmediatePropagation(); kunciOnline(nama); return; }
      }
    }, true);
    // Cadangan: pustaka dari internet (Excel/Word) tidak dimuat di berkas.
    if (typeof window.muatPustaka === 'function') window.muatPustaka = () => { kunciOnline(); return Promise.reject(new Error(PESAN_ONLINE)); };
  }
  function tandaiKunciOnline() {
    KUNCI_ONLINE.forEach(([sel, nama]) => document.querySelectorAll(sel).forEach((el) => {
      el.classList.add('ofl-kunci-online'); el.title = '🔒 ' + nama + ': hanya di aplikasi online';
      if (el.classList.contains('tile') && !el.querySelector('.ofl-gembok')) {
        const g = document.createElement('span'); g.className = 'ofl-gembok'; g.textContent = '🔒 Hanya di aplikasi online';
        (el.querySelector('.t-ai-isi') || el).appendChild(g);
      }
    }));
  }

  async function jalankan() {
    window.OFFLINE_API = apiOffline;
    pita();
    const css = document.createElement('style');
    // Tombol keluar/kembali tidak berarti di berkas: disembunyikan. Bagian yang butuh internet tetap tampil, tetapi TERKUNCI.
    css.textContent = '#b-ke-beranda,#b-keluar,#saran-panduan,#ofl-kartu,#panduan-awal,#buka-panduan-awal{display:none!important}';
    document.head.appendChild(css);
    pasangKunciOnline();
    await masukBeranda(O.data.sekolah);
    tandaiKunciOnline();
    catatMeta();
    ingatkanBerkasLain();
    window.addEventListener('beforeunload', (e) => { if (O.jurnal.entri.length > O.jurnal.terunggah && typeof adaKetikanBelumSimpan === 'function' && adaKetikanBelumSimpan()) { e.preventDefault(); e.returnValue = ''; } });
  }

  window.OFFLINE = {
    berkas: BERKAS,
    mulai() { layarKunci(); },
    siapOnline,
    bukaUnduh,
    _uji: { lingkup, sidik, kunciDari, kunciTeks, bukaTeks, O, buatPaket, prosesPaket }
  };
})();
