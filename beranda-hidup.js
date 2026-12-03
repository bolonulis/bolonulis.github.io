/* Beranda hidup: gumpalan cair, cahaya kursor, logo hidup, judul bergulir, lajur muncul, angka berhitung.
   Bila perangkat meminta "kurangi gerakan", hanya tampilan diam yang dipasang. */
(() => {
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sentuh = matchMedia('(hover: none)').matches;
  const hero = document.querySelector('.hero');

  // latar bercak warna (dasar efek kaca)
  const latar = document.createElement('div'); latar.className = 'latar-hidup'; latar.setAttribute('aria-hidden', 'true');
  latar.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.prepend(latar);

  // filter "cair": gumpalan saling melebur seperti cairan
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
  svg.innerHTML = '<defs><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="g"/><feBlend in="SourceGraphic" in2="g"/></filter></defs>';
  document.body.appendChild(svg);

  if (hero) {
    const g = document.createElement('div'); g.className = 'gumpal'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    const s = document.createElement('div'); s.className = 'sorot'; s.setAttribute('aria-hidden', 'true');
    hero.prepend(g, s);
    if (!diam) hero.classList.add('muncul-awal');
  }

  // logo hidup: empat kotak logo menyusun diri
  const img = document.querySelector('.brand img');
  if (img) {
    const w = document.createElement('span'); w.style.display = 'inline-flex';
    w.innerHTML = '<svg class="logo-hidup" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#12314f"/><rect class="k" x="12" y="12" width="18" height="18" rx="5" fill="#ffd21f"/><rect class="k" x="34" y="12" width="18" height="18" rx="5" fill="#fff"/><rect class="k" x="12" y="34" width="18" height="18" rx="5" fill="#fff"/><rect class="k" x="34" y="34" width="18" height="18" rx="5" fill="#d71920"/></svg>';
    img.replaceWith(w.firstChild);
  }

  // judul bergulir: "... untuk meringankan [kata]."
  const h1 = hero && hero.querySelector('h1');
  if (h1 && /pekerjaan guru\.$/.test(h1.textContent.trim())) {
    const KATA = ['pekerjaan guru', 'olah nilai & rapor', 'menyusun RPP', 'persiapan TKA', 'administrasi kelas'];
    h1.innerHTML = 'Dibuat oleh guru, untuk meringankan <span class="gulir">pekerjaan guru</span>.';
    const el = h1.querySelector('.gulir'); let i = 0;
    if (!diam) setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % KATA.length; el.textContent = KATA[i];
      el.classList.remove('ganti'); void el.offsetWidth; el.classList.add('ganti');
    }, 2600);
  }

  // cahaya sorot di bagian atas: mengikuti kursor/jari; bila diam, bergerak sendiri pelan
  if (hero && !diam) {
    let aktif = 0, t0 = performance.now();
    const pasang = (x, y) => { hero.style.setProperty('--mx', x + 'px'); hero.style.setProperty('--my', y + 'px'); };
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); aktif = performance.now(); pasang(e.clientX - r.left, e.clientY - r.top); });
    const jalan = now => {
      if (now - aktif > 2500 && !document.hidden) {
        const r = hero.getBoundingClientRect(), t = (now - t0) / 1000;
        pasang(r.width * (0.5 + 0.38 * Math.sin(t * 0.45)), r.height * (0.45 + 0.3 * Math.sin(t * 0.7 + 1)));
      }
      requestAnimationFrame(jalan);
    };
    requestAnimationFrame(jalan);
  }

  // lajur: tepi berpendar mengikuti kursor (laptop) atau jari (HP)
  const lajur = [...document.querySelectorAll('.app.baris')];
  if (!diam) {
    let rencana = 0, px = -1e4, py = -1e4;
    const perbarui = () => {
      rencana = 0;
      lajur.forEach(a => {
        const r = a.getBoundingClientRect();
        const dekat = px > r.left - 60 && px < r.right + 60 && py > r.top - 60 && py < r.bottom + 60;
        a.classList.toggle('dekat', dekat);
        if (dekat) { a.style.setProperty('--x', (px - r.left) + 'px'); a.style.setProperty('--y', (py - r.top) + 'px'); }
      });
    };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!rencana) rencana = requestAnimationFrame(perbarui); }, { passive: true });
    addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; perbarui(); }, { passive: true });
    if (sentuh) addEventListener('scroll', () => { if (!rencana) rencana = requestAnimationFrame(perbarui); }, { passive: true });
  }

  // lajur muncul bergantian saat digulir
  const muncul = [...lajur, ...document.querySelectorAll('.app.segera')];
  if (!diam && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('hidup-siap');
    const io = new IntersectionObserver(isi => {
      let urut = 0;
      isi.forEach(x => { if (!x.isIntersecting) return; const el = x.target; setTimeout(() => el.classList.add('muncul'), urut++ * 110); io.unobserve(el); });
    }, { rootMargin: '0px 0px -8% 0px' });
    muncul.forEach(el => io.observe(el));
    setTimeout(() => muncul.forEach(el => el.classList.add('muncul')), 6000);   // jaga-jaga
  }

  // angka pemakai berhitung naik saat pertama terlihat
  const hitung = el => {
    if (el.dataset.dihitung) return; el.dataset.dihitung = '1';
    const asli = el.textContent, m = asli.match(/\d[\d.]*/); if (!m) return;
    const tujuan = +m[0].replace(/\./g, ''); if (!(tujuan > 9)) return;
    const mulai = performance.now(), lama = 1400;
    const langkah = now => {
      const p = Math.min(1, (now - mulai) / lama), n = Math.round(tujuan * (1 - Math.pow(1 - p, 3)));
      el.textContent = asli.replace(m[0], n.toLocaleString('id-ID'));
      if (p < 1) requestAnimationFrame(langkah); else el.textContent = asli;
    };
    requestAnimationFrame(langkah);
  };
  if (!diam && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(isi => isi.forEach(x => { if (x.isIntersecting && !x.target.hidden && x.target.textContent.trim()) { hitung(x.target); io2.unobserve(x.target); } }), { threshold: .6 });
    document.querySelectorAll('.pemakai').forEach(el => {
      io2.observe(el);
      new MutationObserver(() => { if (!el.hidden) { io2.unobserve(el); io2.observe(el); } }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
})();
