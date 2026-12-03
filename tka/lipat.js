/* Kelas Intensif TKA · bagian lipat "📖 KLIK LIHAT / ✖ SEMBUNYIKAN" (halaman guru dan siswa).
   Lipat.html(id, judul, ringkas, isi) menghasilkan <details class="lipat">. Keadaan terbuka diingat
   selama tab peramban terbuka, sehingga tetap terbuka saat halaman menggambar ulang. */
const Lipat = (() => {
  const KUNCI = 'tka-lipat-buka';
  let buka;
  try { buka = new Set(JSON.parse(sessionStorage.getItem(KUNCI) || '[]')); } catch (e) { buka = new Set(); }
  const simpan = () => { try { sessionStorage.setItem(KUNCI, JSON.stringify([...buka])); } catch (e) {} };
  const css = 'details.lipat{border:2px solid #12314f;border-radius:14px;margin:12px 0;background:#fff;overflow:hidden}' +
    'details.lipat>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px 12px;padding:11px 14px;background:#fff6cc}' +
    'details.lipat>summary::-webkit-details-marker{display:none}' +
    'details.lipat>summary:hover{background:#ffeea0}details.lipat>summary:focus-visible{outline:3px solid #1f6fb2;outline-offset:-3px}' +
    'details.lipat>summary .lp-judul{flex:1;min-width:0;font-weight:800;color:#12314f;font-size:15.5px;line-height:1.3}' +
    'details.lipat>summary .lp-ringkas{display:block;font-weight:500;font-size:13px;color:#4b5b6f;margin-top:2px}' +
    'details.lipat>summary .lp-tombol{flex:none;background:#12314f;color:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:12.5px;white-space:nowrap}' +
    'details.lipat>summary .lp-tombol::after{content:"📖 KLIK LIHAT"}' +
    'details.lipat[open]>summary{background:#12314f}details.lipat[open]>summary .lp-judul{color:#fff}details.lipat[open]>summary .lp-ringkas{color:#d6e4f2}' +
    'details.lipat[open]>summary .lp-tombol{background:#ffd21f;color:#12314f}details.lipat[open]>summary .lp-tombol::after{content:"✖ SEMBUNYIKAN"}' +
    'details.lipat>.lp-isi{padding:12px 14px}details.lipat>.lp-isi>.kartu{box-shadow:none;border:0;padding:0;margin:0}' +
    'details.lipat.dalam{border-width:1px;border-color:#c9d3df;margin:8px 0}details.lipat.dalam>summary{background:#f3f6fa;padding:9px 12px}details.lipat.dalam>summary .lp-judul{font-size:14.5px}' +
    '@media(max-width:560px){details.lipat>summary{flex-wrap:wrap}details.lipat>summary .lp-tombol{margin-left:auto}}';
  function pasangCss() {
    if (document.getElementById('lipat-css')) return;
    const s = document.createElement('style'); s.id = 'lipat-css'; s.textContent = css; document.head.appendChild(s);
  }
  if (document.head) pasangCss(); else document.addEventListener('DOMContentLoaded', pasangCss);
  // simpan buka/tutup (event toggle tidak menggelembung, jadi ditangkap di fase capture)
  document.addEventListener('toggle', e => {
    const d = e.target; if (!d.matches || !d.matches('details.lipat[data-lipat]')) return;
    if (d.dataset.cetak) return;   // dibuka/ditutup otomatis untuk cetak
    const id = d.dataset.lipat;
    if (d.open) { buka.add(id); buka.delete('-' + id); } else { buka.delete(id); buka.add('-' + id); }   // '-id' = sengaja ditutup
    simpan();
  }, true);
  // saat mencetak, buka semua lipatan agar isinya ikut tercetak
  let dibukaCetak = [];
  window.addEventListener('beforeprint', () => { dibukaCetak = [...document.querySelectorAll('details.lipat:not([open])')]; dibukaCetak.forEach(d => { d.dataset.cetak = '1'; d.open = true; }); });
  window.addEventListener('afterprint', () => { dibukaCetak.forEach(d => { d.open = false; delete d.dataset.cetak; }); dibukaCetak = []; });

  /** id: nama unik untuk diingat · judul: HTML · ringkas: HTML singkat (boleh kosong) · isi: HTML · o.kelas: kelas tambahan · o.buka: terbuka bila belum pernah diatur */
  function html(id, judul, ringkas, isi, o) {
    o = o || {};
    const terbuka = buka.has(id) || (o.buka && !buka.has('-' + id));
    return '<details class="lipat' + (o.kelas ? ' ' + o.kelas : '') + '" data-lipat="' + id + '"' + (o.domId ? ' id="' + o.domId + '"' : '') + (terbuka ? ' open' : '') + '>' +
      '<summary><span class="lp-judul">' + judul + (ringkas ? '<span class="lp-ringkas">' + ringkas + '</span>' : '') + '</span><span class="lp-tombol" aria-hidden="true"></span></summary>' +
      '<div class="lp-isi">' + isi + '</div></details>';
  }
  /** Buka lipatan berdasarkan id (misalnya sebelum menggulir ke isinya). */
  function bukaId(id) { const d = document.querySelector('details.lipat[data-lipat="' + id + '"]'); if (d) d.open = true; return d; }
  /** Ubah setiap <h3> (beserta isi di bawahnya sampai <h3> berikutnya) di dalam wadah menjadi lipatan kecil. id pada <h3> pindah ke lipatannya. */
  function susun(wadah, awalan) {
    if (!wadah || wadah.dataset.tersusun) return; wadah.dataset.tersusun = '1';
    [...wadah.querySelectorAll(':scope > h3')].forEach((h, i) => {
      const isi = []; let n = h.nextElementSibling;
      while (n && n.tagName !== 'H3') { isi.push(n); n = n.nextElementSibling; }
      const kunci = awalan + i, d = document.createElement('details');
      d.className = 'lipat dalam'; d.dataset.lipat = kunci; if (h.id) d.id = h.id;
      if (buka.has(kunci)) d.open = true;
      d.innerHTML = '<summary><span class="lp-judul"></span><span class="lp-tombol" aria-hidden="true"></span></summary><div class="lp-isi"></div>';
      d.querySelector('.lp-judul').innerHTML = h.innerHTML;
      const kotak = d.querySelector('.lp-isi'); isi.forEach(x => kotak.appendChild(x));
      h.replaceWith(d);
    });
  }
  /** Pulihkan keadaan terbuka untuk <details class="lipat" data-lipat> yang ditulis langsung di HTML. */
  function pulihkan(root) {
    (root || document).querySelectorAll('details.lipat[data-lipat]').forEach(d => { const id = d.dataset.lipat; if (buka.has(id)) d.open = true; else if (buka.has('-' + id)) d.open = false; });
  }
  return { html, buka: bukaId, susun, pulihkan };
})();
