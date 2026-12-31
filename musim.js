/* Dandanan musim: Tahun Baru 2027 untuk beranda (menggantikan hiasan Natal).
   Aktif sampai 3 Januari 2027 (tanggal perangkat pengunjung); sesudah itu berkas ini tidak melakukan apa pun.
   Uji: ?musim=1 memaksa menyala, ?musim=0 memaksa mati. */
(() => {
  let paksa = null;
  try { paksa = new URLSearchParams(location.search).get('musim'); } catch (e) {}
  if (paksa === '0') return;
  const kini = new Date(), tgl = kini.getFullYear() * 10000 + (kini.getMonth() + 1) * 100 + kini.getDate();
  if (paksa !== '1' && tgl > 20270103) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const akar = document.documentElement, KUNCI = 'musim-ucapan-2027';
  const buat = (tag, kelas, isi) => { const el = document.createElement(tag); el.className = kelas; if (isi) el.innerHTML = isi; return el; };
  const hias = (el) => { el.setAttribute('aria-hidden', 'true'); return el; };
  akar.classList.add('musim');

  // susunan dari belakang: langit malam, kembang api, untaian lampu, angka 2027 (semuanya hiasan; tulisan dan tombol tetap paling depan)
  const kanvas = hias(buat('canvas', 'musim-api'));
  hero.prepend(hias(buat('div', 'musim-langit')), kanvas, hias(buat('div', 'musim-lampu', '<i></i><i></i><i></i>')),
    hias(buat('div', 'musim-angka', '<b>2027</b><i></i><i></i><i></i><i></i>')));

  const merek = document.querySelector('.brand');
  if (merek && merek.querySelector('img')) merek.appendChild(hias(buat('span', 'musim-bintang', '<i></i><i></i><i></i>')));

  try { kembangApi(kanvas, hero); } catch (e) { kanvas.remove(); }

  // kartu ucapan, bisa ditutup dan diingat di perangkat ini
  let tutup = false;
  try { tutup = localStorage.getItem(KUNCI) === '1'; } catch (e) {}
  if (tutup) return;
  const mekar = (x, y, r, w, n) => { let d = '', t = ''; for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a); d += `M${(x + c * r * .34).toFixed(1)} ${(y + s * r * .34).toFixed(1)}L${(x + c * r * .8).toFixed(1)} ${(y + s * r * .8).toFixed(1)}`; t += `<circle cx="${(x + c * r).toFixed(1)}" cy="${(y + s * r).toFixed(1)}" r="1.15"/>`; }
    return `<g stroke="${w}" fill="${w}"><path d="${d}" stroke-width="1.7" stroke-linecap="round"/><g stroke="none">${t}<circle cx="${x}" cy="${y}" r="1.7"/></g></g>`; };
  const kartu = buat('aside', 'musim-ucapan',
    '<span class="musim-gambar" aria-hidden="true"><svg viewBox="0 0 48 48" focusable="false"><rect width="48" height="48" rx="13" fill="#0c2556"/>' +
    mekar(19, 19, 12.5, '#ffd34d', 12) + mekar(36, 14, 6.8, '#ff7d9c', 8) + mekar(35.500, 33, 8, '#6fe0c4', 9) + '<path d="M19 33v8M35.500 42.500v2" stroke="#ffd34d" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/></svg></span>' +
    '<p class="musim-judul">Selamat Tahun Baru 2027</p>' +
    '<p class="musim-isi">Terima kasih sudah menemani Bolo Nulis sepanjang 2026. Selamat berlibur, Bapak/Ibu Guru. Sampai jumpa di semester baru.</p>' +
    '<button type="button" class="musim-tutup" aria-label="Tutup ucapan"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>');
  kartu.setAttribute('aria-label', 'Ucapan Tahun Baru');
  hero.parentNode.insertBefore(kartu, hero);
  akar.classList.add('musim-ucapan-ada');
  kartu.querySelector('.musim-tutup').addEventListener('click', () => {
    kartu.remove(); akar.classList.remove('musim-ucapan-ada');
    try { localStorage.setItem(KUNCI, '1'); } catch (e) {}
  });

  /* ---------- kembang api ----------
     Tiap percik punya ujung terang dan ekor cahaya yang menyusul pelan. Berhenti sendiri bila bagian biru tidak terlihat atau halaman disembunyikan.
     Letusan besar berjarak minimal 0,42 detik (di bawah 3 kali per detik, aman bagi mata peka cahaya) dan tidak ada kilatan satu layar. */
  function kembangApi(kanvas, hero) {
    const g = kanvas.getContext('2d');
    if (!g) return kanvas.remove();
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const acak = (a, b) => a + Math.random() * (b - a), pilih = (L) => L[Math.floor(Math.random() * L.length)];
    // pasangan warna: utama dan aksen
    const WARNA = [['#ffd34d', '#fff3c4'], ['#ff5d6c', '#ffe3b0'], ['#4fe08f', '#e8ffd0'], ['#5cb8ff', '#ffffff'], ['#b78bff', '#ff9ad5'], ['#ff7ab8', '#ffe3f2'], ['#4fe3dc', '#ffb3dc'], ['#ff8a3d', '#8fd3ff']];
    let L = 0, T = 0, kecil = false, mutu = 1, roket = [], percik = [], sinar = [], urut = 0, warnaKe = Math.floor(acak(0, 8));

    const bulat = {};   // cahaya lembut, digambar sekali per warna
    const cahaya = (w) => { if (!bulat[w]) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, w); r.addColorStop(.25, w + '88'); r.addColorStop(1, w + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); bulat[w] = c; } return bulat[w]; };
    const ukur = () => { const k = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, k.width < 700 ? 2 : 1.5); L = k.width; T = k.height; kecil = L < 700; kanvas.width = Math.round(L * d); kanvas.height = Math.round(T * d); g.setTransform(d, 0, 0, d, 0, 0); };

    const tambah = (x, y, vx, vy, w, umur, o) => { if (percik.length < 1300) percik.push(Object.assign({ x, y, ex: x, ey: y, vx, vy, w, umur, sisa: umur, tarik: 2.1, berat: 30, susul: 3.4, tebal: 1.8, kelip: 0, pecah: 0 }, o)); };
    function letus(x, y, jenis, besar) {
      const [w1, w2] = jenis === 'juntai' && Math.random() < .3 ? ['#ffc94a', '#fff0b8'] : WARNA[(warnaKe += 3) % WARNA.length], n = Math.round((jenis === 'cincin' ? 54 : jenis === 'juntai' ? 84 : 132) * mutu * (kecil ? .7 : 1));
      sinar.push({ x, y, r: besar * 1.9, w: w1, sisa: .8 });
      const miring = acak(-.6, .6), pipih = acak(.35, .6);
      for (let k = 0; k < n; k++) {
        const a = k * 2 * Math.PI / n + acak(-.05, .05);
        if (jenis === 'cincin') { // cincin miring dengan inti kecil
          const cx = Math.cos(a), cy = Math.sin(a) * pipih, v = besar * 2.5;
          tambah(x, y, (cx * Math.cos(miring) - cy * Math.sin(miring)) * v, (cx * Math.sin(miring) + cy * Math.cos(miring)) * v, w1, acak(1.2, 1.5), { kelip: 1 });
          if (k % 2) tambah(x, y, Math.cos(a) * besar * acak(.4, 1), Math.sin(a) * besar * acak(.4, 1), w2, acak(.8, 1.2), { tebal: 1.3 });
        } else if (jenis === 'juntai') { // menjuntai seperti daun kelapa
          const v = besar * acak(.9, 2);
          tambah(x, y, Math.cos(a) * v, Math.sin(a) * v - 14, k % 4 ? w1 : w2, acak(2.1, 3), { tarik: 1.5, berat: 40, susul: 1.5, tebal: 1.5, kelip: 1 });
        } else { // bola: kulit luar rapat, isi lebih jarang, ujungnya pecah menjadi bunga api kecil
          const luar = k % 3, v = besar * 2.5 * (luar ? acak(.72, 1.02) : acak(.2, .6));
          tambah(x, y, Math.cos(a) * v, Math.sin(a) * v, luar ? w1 : w2, acak(1.3, 1.9), { kelip: luar ? 0 : 1, pecah: luar && k % 4 === 0 ? w2 : 0 });
        }
      }
    }
    // tempat mekar: langit di sekitar angka 2027 lebih sering; di belakang tulisan lebih jarang dan sudah diredupkan lewat CSS
    function tempat() {
      if (L >= 1000) return urut % 4 === 3 ? [acak(.12, .55) * L, acak(.16, .5) * T] : [acak(.64, .97) * L, acak(.13, .4) * T];
      return urut % 2 ? [acak(.12, .88) * L, T - acak(130, 185)] : [acak(.3, .92) * L, acak(.1, .42) * T];
    }
    function luncur(jenis) {
      const [x, y] = tempat(), y0 = T - (kecil ? 62 : 78); urut++;
      const naik = Math.max(60, y0 - y), lama = .55 + naik / 620;
      roket.push({ x0: x + acak(-26, 26), y0, x, y, t: 0, lama, jenis: jenis || pilih(['bola', 'bola', 'juntai', 'cincin']), besar: (kecil ? acak(46, 68) : acak(70, 108)) });
    }

    function maju(dt) {
      for (let k = roket.length - 1; k >= 0; k--) { const r = roket[k]; r.t += dt; if (r.t >= r.lama) { roket.splice(k, 1); letus(r.x, r.y, r.jenis, r.besar); } else if (Math.random() < dt * 40 * mutu) { const [x, y] = letak(r); tambah(x, y, acak(-9, 9), acak(8, 30), '#ffd98a', acak(.25, .5), { tebal: 1, susul: 12 }); } }
      for (let k = sinar.length - 1; k >= 0; k--) if ((sinar[k].sisa -= dt) <= 0) sinar.splice(k, 1);
      for (let k = percik.length - 1; k >= 0; k--) {
        const p = percik[k], f = Math.exp(-p.tarik * dt); p.vx *= f; p.vy = p.vy * f + p.berat * dt; p.x += p.vx * dt; p.y += p.vy * dt; const e = 1 - Math.exp(-p.susul * dt); p.ex += (p.x - p.ex) * e; p.ey += (p.y - p.ey) * e;
        if ((p.sisa -= dt) <= 0) { percik[k] = percik[percik.length - 1]; percik.pop(); if (p.pecah) for (let m = 0; m < 4; m++) tambah(p.x, p.y, acak(-42, 42), acak(-42, 30), p.pecah, acak(.25, .55), { tebal: 1.2, susul: 9, kelip: 1 }); }
      }
    }
    const letak = (r) => { const u = r.t / r.lama, e = 1 - (1 - u) * (1 - u); return [r.x0 + (r.x - r.x0) * e, r.y0 + (r.y - r.y0) * e]; };
    function gambar() {
      g.clearRect(0, 0, L, T); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const s of sinar) { const u = s.sisa / .8; g.globalAlpha = .42 * u * u; g.drawImage(cahaya(s.w), s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); }
      for (const r of roket) { const [x, y] = letak(r), sisa = 1 - r.t / r.lama; g.globalAlpha = Math.min(1, r.t * 6) * (.35 + sisa * .65); g.drawImage(cahaya('#ffe2a0'), x - 6, y - 6, 12, 12); g.strokeStyle = '#ffe2a0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (r.x - r.x0) * .04, y + 8 + sisa * 18); g.stroke(); }
      for (const p of percik) {
        const u = p.sisa / p.umur; let a = u > .45 ? 1 : u / .45; if (p.kelip && u < .7) a *= Math.random() < .35 ? .25 : 1;
        const mx = p.x + (p.ex - p.x) * .4, my = p.y + (p.ey - p.y) * .4;
        g.strokeStyle = p.w; g.globalAlpha = a * .38; g.lineWidth = p.tebal * .7; g.beginPath(); g.moveTo(p.ex, p.ey); g.lineTo(mx, my); g.stroke();
        g.globalAlpha = a; g.lineWidth = p.tebal * (.7 + u * .5); g.beginPath(); g.moveTo(mx, my); g.lineTo(p.x, p.y); g.stroke();
        if (p.tebal > 1.2) { const b = 6.5 * (.5 + u) * Math.min(1, .3 + (p.umur - p.sisa) * 3); g.globalAlpha = a * .6; g.drawImage(cahaya(p.w), p.x - b, p.y - b, b * 2, b * 2); }
      }
      g.globalAlpha = 1;
    }

    ukur();
    if (diam) { // "kurangi gerakan": satu gambar kembang api yang diam
      const lukis = () => { roket = []; percik = []; sinar = []; const x = L >= 1000 ? [.7, .93, .84] : [.2, .82, .55], y = L >= 1000 ? [.22, .3, .55] : [T - 170, T - 160, 90].map((v) => v / T); ['bola', 'cincin', 'juntai'].forEach((j, k) => letus(x[k] * L, y[k] * T, j, kecil ? 46 : 72)); for (let k = 0; k < 40; k++) maju(1 / 60); sinar = []; gambar(); };
      lukis(); addEventListener('resize', () => { ukur(); lukis(); }); return;
    }
    let lalu = 0, jeda = .5, pembuka = 9, tampak = true, id = 0, hitung = 0, jumlah = 0;
    function bingkai(t) {
      id = 0; const asli = lalu ? (t - lalu) / 1000 : 1 / 60, dt = Math.min(.05, asli); lalu = t;
      if ((jeda -= dt) <= 0) { luncur(pembuka === 9 ? 'juntai' : ''); if (pembuka > 0) { pembuka--; jeda = acak(.42, .6); } else jeda = urut % 3 ? acak(.8, kecil ? 1.3 : 1.7) : .45; }
      maju(dt); gambar();
      jumlah += asli; if (++hitung === 50) { if (jumlah / 50 > .03 && mutu > .4) mutu *= .7; hitung = jumlah = 0; } // HP berat: percik dikurangi
      jalan();
    }
    const jalan = () => { if (!id && tampak && !document.hidden) id = requestAnimationFrame(bingkai); };
    const henti = () => { if (id) cancelAnimationFrame(id); id = 0; lalu = 0; hitung = jumlah = 0; };
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { tampak = e[e.length - 1].isIntersecting; tampak ? jalan() : henti(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { document.hidden ? henti() : jalan(); });
    if ('ResizeObserver' in window) new ResizeObserver(() => { const k = hero.getBoundingClientRect(); if (Math.abs(k.width - L) > 1 || Math.abs(k.height - T) > 1) ukur(); }).observe(hero); else addEventListener('resize', ukur);
    jalan();
  }
})();
