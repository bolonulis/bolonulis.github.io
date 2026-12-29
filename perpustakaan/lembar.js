/* Pembalik halaman buatan sendiri: satu kanvas, menggambar hanya saat ada yang berubah (hemat baterai HP).
   Lipatan = garis tengah antara sudut kertas asal dan letak sudut itu sekarang; bagian yang terangkat dicerminkan terhadap garis itu.
   Titik pusat hitungan: x = 0 di jilidan, y = 0 di tepi atas kertas. */
class Lembar {
  /** opsi: jumlah, rasio (lebar/tinggi), gambar(i) -> <img> siap pakai atau null, saatPindah(i), saatBunyi(jenis) */
  constructor(kanvas, opsi) {
    this.k = kanvas; this.c = kanvas.getContext('2d'); this.o = opsi; this.kini = 0; this.balik = null; this.anim = null; this.jari = null; this.minta = 0;
    this.tenang = matchMedia('(prefers-reduced-motion: reduce)');
    this.pasang(); this.ukur();
  }

  // ---------- susunan halaman ----------
  /** Dua halaman yang tampak bersama: [kiri, kanan]; null = kosong. Satu halaman: [null, i]. */
  muka(i) {
    if (!this.dua) return [null, i];
    if (i === 0) return [null, 0];
    const l = i % 2 ? i : i - 1, r = l + 1;
    return [l, r < this.o.jumlah ? r : null];
  }
  awal(i) { const m = this.muka(i); return m[0] === null ? m[1] : m[0]; }
  tetangga(arah) {
    const m = this.muka(this.kini), i = arah > 0 ? (m[1] === null ? m[0] : m[1]) + 1 : (m[0] === null ? m[1] : m[0]) - 1;
    return i < 0 || i >= this.o.jumlah ? null : this.awal(i);
  }

  ukur() {
    const r = this.k.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (!r.width || !r.height) return;
    this.selesaikan(); this.jari = null;
    this.lw = r.width; this.lh = r.height; this.k.width = Math.round(r.width * dpr); this.k.height = Math.round(r.height * dpr); this.dpr = dpr;
    const tepi = r.width < 600 ? 12 : 34, atas = r.height < 420 ? 8 : 16, tw = r.width - 2 * tepi, th = r.height - 2 * atas;
    this.dua = r.width >= 680 && tw > th * 1.12;
    this.W = Math.min(tw / (this.dua ? 2 : 1), th * this.o.rasio); this.H = this.W / this.o.rasio;
    this.atas = (r.height - this.H) / 2; this.kini = this.awal(this.kini);
    this.lukis();
  }
  /** Letak jilidan di layar. Buku tertutup digeser supaya sampulnya di tengah. */
  jilid(i) {
    if (!this.dua) return (this.lw - this.W) / 2;
    const m = this.muka(i); return this.lw / 2 + (m[0] === null ? -this.W / 2 : m[1] === null ? this.W / 2 : 0);
  }

  // ---------- gerak ----------
  /** Menyiapkan lembar yang akan dibalik menuju halaman `ke`. */
  mulai(ke, bawah) {
    const arah = ke > this.kini ? 1 : -1, a = this.muka(this.kini), b = this.muka(ke), cy = bawah ? this.H : 0;
    const f = { ke, arah, cy };
    if (!this.dua) Object.assign(f, { d: 1, depan: arah > 0 ? this.kini : ke, bawah: arah > 0 ? ke : this.kini, belakang: undefined, diam: null, dari: arah > 0 ? 1 : -1 });
    else if (arah > 0) Object.assign(f, { d: 1, depan: a[1], belakang: b[0], bawah: b[1], diam: a[0], dari: 1 });
    else Object.assign(f, { d: -1, depan: a[0], belakang: b[1], bawah: b[0], diam: a[1], dari: 1 });
    f.P = { x: f.d * f.dari * this.W, y: cy }; this.balik = f; return f;
  }
  /** Kertas tidak boleh lepas dari jilidan. */
  batasi(P, cy) {
    const jepit = (y0, r) => { const dx = P.x, dy = P.y - y0, j = Math.hypot(dx, dy); if (j > r) { P.x = dx / j * r; P.y = y0 + dy / j * r; } };
    jepit(cy, this.W); jepit(this.H - cy, Math.hypot(this.W, this.H)); return P;
  }
  /** Sejauh mana lembar sudah berpindah menuju halaman tujuan, 0 sampai 1. */
  maju(f) { const t = (1 - f.d * f.P.x / this.W) / 2; return f.dari > 0 ? t : 1 - t; }

  jalankan(jadi, lama) {
    const f = this.balik, dari = { ...f.P }, xAkhir = f.d * f.dari * this.W * (jadi ? -1 : 1), usai = () => {
      this.anim = null; this.balik = null; if (jadi) { this.kini = f.ke; this.o.saatPindah(this.kini); } this.lukis();
    };
    if (this.tenang.matches) { usai(); return; }
    const jarak = Math.abs(xAkhir - dari.x) / (2 * this.W), ms = Math.max(160, lama * Math.sqrt(jarak)), t0 = performance.now(), naik = this.H * 0.16 * jarak * (f.cy ? -1 : 1);
    const langkah = t => {
      const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      f.P = this.batasi({ x: dari.x + (xAkhir - dari.x) * e, y: dari.y + (f.cy - dari.y) * e + naik * Math.sin(Math.PI * e) }, f.cy);
      this.gambarkan();
      if (u < 1) this.anim.id = requestAnimationFrame(langkah); else usai();
    };
    this.anim = { usai, id: requestAnimationFrame(langkah) };
  }
  selesaikan() { if (this.anim) { cancelAnimationFrame(this.anim.id); this.anim.usai(); } else if (this.balik) { this.balik = null; } }

  ke(i) {
    this.selesaikan(); const t = this.awal(Math.max(0, Math.min(this.o.jumlah - 1, i))); if (t === this.kini) return false;
    this.mulai(t, true); this.o.saatBunyi('balik'); this.jalankan(true, 760); return true;
  }
  geser(arah) { this.selesaikan(); const t = this.tetangga(arah); return t === null ? false : this.ke(t); }
  /** Tanpa gerakan, dipakai saat buku baru dibuka. */
  langsung(i) { this.selesaikan(); this.kini = this.awal(Math.max(0, Math.min(this.o.jumlah - 1, i))); this.o.saatPindah(this.kini); this.lukis(); }
  /** Sudut kertas terangkat sedikit sebagai petunjuk bahwa halaman bisa dibalik. */
  intip() {
    if (this.tenang.matches || this.balik || this.tetangga(1) === null) return;
    const f = this.mulai(this.tetangga(1), true), W = this.W; f.intip = true;
    f.P = this.batasi({ x: W * 0.72, y: this.H * 0.93 }, f.cy); this.jalankan(false, 1500);
  }

  // ---------- sentuhan ----------
  pasang() {
    const k = this.k, titik = e => { const r = k.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    k.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (this.jari) { this.batal(); this.o.saatCubit && this.o.saatCubit(); return; } // dua jari = perbesar
      const p = titik(e); this.jari = { id: e.pointerId, p0: p, p, t0: performance.now(), v: 0 };
      try { k.setPointerCapture(e.pointerId); } catch (x) { /* penunjuk sudah lepas */ }
    });
    k.addEventListener('pointermove', e => {
      const j = this.jari; if (!j && e.pointerType === 'mouse' && this.o.adaRambu) k.style.cursor = this.o.adaRambu(...this.letak(titik(e))) ? 'pointer' : '';
      if (!j || e.pointerId !== j.id) return;
      const p = titik(e), dx = p.x - j.p0.x, dy = p.y - j.p0.y, wkt = performance.now();
      const jeda = Math.max(1, wkt - (j.t || j.t0)), ingat = Math.exp(-jeda / 40); j.v = ingat * j.v + (1 - ingat) * (p.x - j.p.x) / jeda; j.t = wkt; j.p = p; // laju jari, yang lama cepat dilupakan
      if (!j.seret) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy) * 0.8) return;
        this.selesaikan(); const arah = dx < 0 ? 1 : -1, ke = this.tetangga(arah); if (ke === null) return;
        j.seret = this.mulai(ke, j.p0.y > this.atas + this.H / 2); j.arah = arah; this.o.saatBunyi('pegang');
        // Jarak jari sampai tepi seberang disamakan dengan satu lembar penuh.
        const xj = this.jilid(this.kini), ruang = this.dua ? (arah > 0 ? j.p0.x - (xj - this.W) : xj + this.W - j.p0.x) : (arah > 0 ? j.p0.x - xj : xj + this.W - j.p0.x);
        j.kali = 2 * this.W / Math.max(ruang, this.W * 0.55);
      }
      const f = j.seret; if (this.balik !== f) return;
      const jauh = Math.max(0, -dx * j.arah) * j.kali;
      f.P = this.batasi({ x: f.d * f.dari * (this.W - jauh), y: f.cy + Math.max(-this.H * 0.5, Math.min(this.H * 0.5, dy)) * (f.dari > 0 ? 1 : 0.4) }, f.cy); this.lukis();
    });
    const lepas = e => {
      const j = this.jari; if (!j || e.pointerId !== j.id) return; this.jari = null;
      if (j.seret) {
        if (this.balik !== j.seret) return;
        const searah = -j.v * j.arah * Math.exp(-(performance.now() - j.t) / 60), jadi = e.type !== 'pointercancel' && (searah > 0.35 || (this.maju(j.seret) > 0.4 && searah > -0.35));
        if (jadi) this.o.saatBunyi('balik'); this.jalankan(jadi, 700);
      } else if (e.type === 'pointerup' && performance.now() - j.t0 < 600 && Math.hypot(j.p.x - j.p0.x, j.p.y - j.p0.y) < 12) {
        const xj = this.jilid(this.kini), kiri = this.dua ? j.p0.x < this.lw / 2 : j.p0.x < xj + this.W * 0.3;
        if (this.o.saatKetuk && this.o.saatKetuk(...this.letak(j.p0))) return; // rambu di dalam halaman
        this.geser(kiri ? -1 : 1);
      }
    };
    k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
  }
  /** Titik di layar menjadi [halaman, x, y], dengan x dan y dalam perseribu ukuran halaman. */
  letak(p) {
    const xj = this.jilid(this.kini), m = this.muka(this.kini), kiri = this.dua && p.x < xj;
    return [kiri ? m[0] : m[1], (p.x - xj + (kiri ? this.W : 0)) / this.W * 1000, (p.y - this.atas) / this.H * 1000];
  }
  batal() { this.jari = null; if (!this.anim) { this.balik = null; this.lukis(); } }

  // ---------- menggambar ----------
  lukis() { if (!this.minta) this.minta = requestAnimationFrame(() => { this.minta = 0; this.gambarkan(); }); }

  kertas(i, x) {
    const c = this.c, W = this.W, H = this.H, im = this.o.gambar(i);
    c.fillStyle = '#fff'; c.fillRect(x, 0, W, H);
    if (im) c.drawImage(im, x, 0, W, H);
    else { c.fillStyle = '#7a6f62'; c.font = '600 ' + Math.max(12, W * 0.036) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Memuat halaman…', x + W / 2, H / 2); }
  }
  /** Bayangan lembut di dekat jilidan. sisi 1 = halaman kanan, -1 = kiri. */
  lekuk(sisi) {
    const c = this.c, W = this.W, g = c.createLinearGradient(0, 0, sisi * W * 0.16, 0);
    g.addColorStop(0, 'rgba(40,24,10,.30)'); g.addColorStop(0.25, 'rgba(40,24,10,.10)'); g.addColorStop(1, 'rgba(40,24,10,0)');
    c.fillStyle = g; c.fillRect(sisi > 0 ? 0 : -W * 0.16, 0, W * 0.16, this.H);
  }
  /** Potongan persegi kertas di satu sisi garis lipat (yang terangkat atau yang tinggal). */
  potong(d, M, n, terangkat) {
    const W = this.W, H = this.H, s = [[0, 0], [d * W, 0], [d * W, H], [0, H]], nilai = p => ((p[0] - M.x) * n.x + (p[1] - M.y) * n.y) * (terangkat ? 1 : -1), h = [];
    for (let i = 0; i < 4; i++) {
      const p = s[i], q = s[(i + 1) % 4], a = nilai(p), b = nilai(q);
      if (a >= 0) h.push(p);
      if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); h.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return h;
  }
  jejak(h) { const c = this.c; c.beginPath(); h.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }
  dalam(h, fn) { if (h.length < 3) return; const c = this.c; c.save(); this.jejak(h); c.clip(); fn(); c.restore(); }

  /** Tebal tumpukan kertas di kiri dan kanan buku. */
  tumpukan(i, m) {
    const c = this.c, W = this.W, H = this.H, n = this.o.jumlah, maks = Math.min(7, W * 0.018);
    const sisi = (s, bagian) => { const k = Math.round(maks * bagian); for (let j = k; j > 0; j--) { c.fillStyle = j % 2 ? '#e9e0d0' : '#cfc3ae'; c.fillRect(s > 0 ? W + j - 1 : -W - j, j * 0.7, 1.2, H - j * 1.4); } };
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 26 * this.dpr; c.shadowOffsetY = 10 * this.dpr; c.fillStyle = '#efe7d8';
    const kiri = m[0] !== null, kanan = m[1] !== null; if (kiri || kanan) c.fillRect(kiri ? -W : 0, 0, (kiri ? W : 0) + (kanan ? W : 0), H);
    c.restore(); if (kanan) sisi(1, 1 - i / (n - 1)); if (kiri) sisi(-1, i / (n - 1));
  }

  gambarkan() {
    const c = this.c, f = this.balik, W = this.W, H = this.H; if (!W) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.k.width, this.k.height);
    c.imageSmoothingQuality = 'high';
    const t = f ? this.maju(f) : 0, a = this.jilid(this.kini), xj = f ? a + (this.jilid(f.ke) - a) * t : a;
    c.setTransform(this.dpr, 0, 0, this.dpr, xj * this.dpr, this.atas * this.dpr);
    const m = this.muka(this.kini);
    if (!f) {
      this.tumpukan(this.kini, m);
      if (m[0] !== null) { this.kertas(m[0], -W); this.lekuk(-1); }
      if (m[1] !== null) { this.kertas(m[1], 0); if (m[1] > 0 || !this.dua) this.lekuk(1); }
      return;
    }
    const d = f.d, diamAda = f.diam !== null, bawahAda = f.bawah !== null && f.bawah !== undefined;
    this.tumpukan(this.kini, d > 0 ? [diamAda ? 0 : null, bawahAda ? 1 : null] : [bawahAda ? 0 : null, diamAda ? 1 : null]);
    if (diamAda) { this.kertas(f.diam, d > 0 ? -W : 0); this.lekuk(-d); }
    const C = { x: d * W, y: f.cy }, P = f.P, jarak = Math.hypot(C.x - P.x, C.y - P.y);
    if (jarak < 0.5) { this.kertas(f.depan, d > 0 ? 0 : -W); this.lekuk(d); return; }
    const M = { x: (C.x + P.x) / 2, y: (C.y + P.y) / 2 }, n = { x: (C.x - P.x) / jarak, y: (C.y - P.y) / jarak }, sudut = Math.atan2(n.y, n.x);
    const naik = this.potong(d, M, n, true), tinggal = this.potong(d, M, n, false);
    this.dalam(tinggal, () => { this.kertas(f.depan, d > 0 ? 0 : -W); this.lekuk(d); });
    const lipat = (lebar, warna) => { // gradasi tegak lurus garis lipat
      c.translate(M.x, M.y); c.rotate(sudut); const g = c.createLinearGradient(0, 0, lebar, 0); warna.forEach(([p, w]) => g.addColorStop(p, w));
      c.fillStyle = g; const j = 2 * (W + H); c.fillRect(lebar < 0 ? lebar : 0, -j, Math.abs(lebar), 2 * j);
    };
    if (bawahAda) this.dalam(naik, () => {
      this.kertas(f.bawah, d > 0 ? 0 : -W); this.lekuk(d);
      lipat(Math.max(10, Math.min(W * 0.3, jarak * 0.45)), [[0, 'rgba(30,16,4,.42)'], [0.35, 'rgba(30,16,4,.16)'], [1, 'rgba(30,16,4,0)']]);
    });
    // Balik kertas: bagian terangkat dicerminkan terhadap garis lipat.
    const cermin = p => { const s = 2 * ((p[0] - M.x) * n.x + (p[1] - M.y) * n.y); return [p[0] - s * n.x, p[1] - s * n.y]; }, sayap = naik.map(cermin);
    if (sayap.length < 3) return;
    const pudar = this.dua ? 1 : Math.max(0, Math.min(1, (1 - (1 - d * P.x / W) / 2) / 0.22)); // satu halaman: lembar menghilang di kiri layar
    c.save(); c.globalAlpha = pudar;
    c.save(); c.shadowColor = 'rgba(20,10,0,.5)'; c.shadowBlur = Math.min(30, jarak * 0.2) * this.dpr; c.fillStyle = '#fff'; this.jejak(sayap); c.fill(); c.restore();
    this.dalam(sayap, () => {
      c.save();
      const o = cermin([0, 0]), ex = cermin([1, 0]), ey = cermin([0, 1]);
      c.transform(ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]);
      if (f.belakang !== undefined && f.belakang !== null) { c.transform(-1, 0, 0, 1, 0, 0); this.kertas(f.belakang, d > 0 ? -W : 0); this.lekuk(-d); }
      else { c.fillStyle = '#fbf8f2'; c.fillRect(d > 0 ? 0 : -W, 0, W, H); const im = this.o.gambar(f.depan); if (im) { c.globalAlpha = pudar * 0.13; c.drawImage(im, d > 0 ? 0 : -W, 0, W, H); } }
      c.restore();
      lipat(-Math.max(14, Math.min(W * 0.5, jarak * 0.5)), [[0, 'rgba(40,24,8,.30)'], [0.07, 'rgba(255,255,255,.10)'], [0.2, 'rgba(255,255,255,.34)'], [0.5, 'rgba(60,40,20,.13)'], [1, 'rgba(60,40,20,0)']]);
    });
    c.restore();
  }
}
