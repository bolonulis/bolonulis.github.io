/* Menu kiri RKT: tombol "Lainnya" di bawah 5 langkah (hanya tampil di laptop/komputer).
   Tombol yang menuju langkah memakai tombol langkah aslinya, sehingga syarat langkah tetap berlaku. */
(function () {
  const $ = (s) => document.querySelector(s);
  const wadah = $('#menu-lain'); if (!wadah) return;
  const LANGKAH = { rkjm: 'p2', penyerta: 'p5' };
  const atas = () => { const h = $('header.atas'); return h ? h.getBoundingClientRect().height : 0; };   // kepala halaman menempel di atas
  function gulir(el, pelan) { if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - atas() - 14), behavior: pelan === false ? 'auto' : 'smooth' }); }
  function keLangkah(id) {
    const b = $('#langkah [data-ke="' + id + '"]');
    if (!b || b.disabled) return false;
    if (!b.classList.contains('aktif')) b.click();
    return true;
  }
  function segarkan() {
    Object.keys(LANGKAH).forEach((k) => {
      const t = wadah.querySelector('[data-menu="' + k + '"]'); if (!t) return;
      const b = $('#langkah [data-ke="' + LANGKAH[k] + '"]');
      t.disabled = !b || b.disabled;
      t.title = b && b.disabled ? (b.title || '') : '';
    });
  }
  wadah.addEventListener('click', (e) => {
    const t = e.target.closest('[data-menu]'); if (!t || t.disabled) return;
    const m = t.dataset.menu;
    const B = document.body.classList;
    if (m === 'cara' || m === 'contoh') { const d = $('details.cara'); if (d) { B.add('lihat-cara'); d.open = true; gulir(m === 'contoh' ? ($('#contoh-hasil') || d) : $('.pembuka') || d); } }
    else if (m === 'rkjm' || m === 'penyerta') { if (keLangkah(LANGKAH[m])) setTimeout(() => gulir($('#' + m)), 0); }
    else if (m === 'acuan') { B.add('lihat-acuan'); gulir($('.panel.acuan')); }
  });
  // Di laptop langkah ada di kolom kiri yang menempel, jadi setelah pindah langkah halaman digulir ke panel langkah itu.
  const laptop = window.matchMedia ? window.matchMedia('(min-width:900px)') : { matches: false };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ke]'); if (!b || b.disabled) return;
    document.body.classList.remove('lihat-cara', 'lihat-acuan');   // kembali ke tampilan satu langkah
    if (!laptop.matches) return;
    setTimeout(() => { const p = document.querySelector('section.panel[id^="p"]:not([hidden])'); if (p && p.id === b.dataset.ke) gulir(p, false); }, 0);
  });
  const cara = $('details.cara');   // "Sembunyikan" pada cara memakai juga menutup tampilannya di laptop
  if (cara) cara.addEventListener('toggle', () => { if (!cara.open) document.body.classList.remove('lihat-cara'); });
  const nav = $('#langkah');
  if (nav && window.MutationObserver) new MutationObserver(segarkan).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] });
  segarkan();
})();
