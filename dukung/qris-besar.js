/* QRIS diperbesar: ketuk gambar QRIS (kartu qris-bolonulis-kode) → layar putih penuh,
   QR selebar layar, agar mudah dipindai dari HP lain. Ketuk lagi untuk menutup. (9 Des 2026) */
(function () {
  if (window.__qrisBesar) return; window.__qrisBesar = true;
  var gaya = document.createElement('style');
  gaya.textContent =
    'img[src*="qris-bolonulis-kode"]{cursor:zoom-in}' +
    '.qris-ketuk{display:block;text-align:center;font-size:13px;font-weight:700;color:#12314f;margin:2px 0 6px}' +
    '#qris-layar{position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;cursor:zoom-out}' +
    '#qris-layar img{width:min(96vw,74vh);height:auto;image-rendering:pixelated}' +
    '#qris-layar p{margin:10px 0 0;font:600 15px/1.4 system-ui,sans-serif;color:#333;text-align:center}';
  document.head.appendChild(gaya);
  function tandai() {
    var semua = document.querySelectorAll('img[src*="qris-bolonulis-kode"]');
    for (var i = 0; i < semua.length; i++) {
      var g = semua[i];
      if (g.getAttribute('data-qris-ketuk') || g.closest('#qris-layar')) continue;
      g.setAttribute('data-qris-ketuk', '1');
      var t = document.createElement('span'); t.className = 'qris-ketuk'; t.textContent = '🔍 Ketuk QRIS untuk memperbesar';
      g.insertAdjacentElement('afterend', t);
    }
  }
  function buka(src) {
    var lapis = document.createElement('div'); lapis.id = 'qris-layar';
    lapis.innerHTML = '<img alt="QRIS Bolo Nulis Digital"><p>Pindai dari HP lain. Terangkan layar bila perlu.<br><b>Ketuk di mana saja untuk menutup.</b></p>';
    lapis.querySelector('img').src = src;
    lapis.onclick = function () { lapis.remove(); };
    // di dalam <dialog> modal, lapisan harus menjadi anak dialog agar tampil di atasnya
    var dlg = document.querySelector('dialog[open]');
    (dlg || document.body).appendChild(lapis);
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('img[src*="qris-bolonulis-kode"]');
    if (!g || g.closest('#qris-layar')) return;
    e.preventDefault(); buka(g.currentSrc || g.src);
  }, true);
  tandai();
  new MutationObserver(tandai).observe(document.documentElement, { childList: true, subtree: true });
})();
