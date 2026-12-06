/* Tiruan https://accounts.google.com/gsi/client untuk uji Playwright (tidak pernah dimuat di situs sungguhan).
   Tombol yang digambar renderButton memanggil callback dengan {credential:'palsu:<email>'};
   email diambil dari window.__GSI_EMAIL (diatur oleh uji). */
(function () {
  var cb = null;
  window.__gsi = { dimuat: true, init: 0, tombol: 0, prompt: 0, token: 0 };
  window.google = window.google || {};
  window.google.accounts = {
    id: {
      initialize: function (o) { cb = o && o.callback; window.__gsi.init++; window.__gsi.opsi = o; },
      renderButton: function (el) {
        window.__gsi.tombol++; el.innerHTML = '';
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'gsi-palsu'; b.textContent = 'Masuk dengan Google (tiruan)';
        b.onclick = function () { if (cb) cb({ credential: 'palsu:' + window.__GSI_EMAIL }); };
        el.appendChild(b);
      },
      prompt: function (n) { window.__gsi.prompt++; if (typeof n === 'function') n({ isNotDisplayed: function () { return false; }, isSkippedMoment: function () { return false; } }); },
      cancel: function () {}, disableAutoSelect: function () {}
    },
    oauth2: {
      // Task 9 melengkapi: token akses Drive tiruan.
      initTokenClient: function (o) {
        return { requestAccessToken: function () { window.__gsi.token++; if (o && o.callback) o.callback({ access_token: 'palsu-akses' }); } };
      }
    }
  };
})();
