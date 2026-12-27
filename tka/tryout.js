/* Halaman pembuka Try Out TKA: pilihan mata pelajaran, contoh tiga bentuk soal, langkah di HP, bagian kode akses.
   Contoh soal dibuat khusus untuk halaman ini, tidak diambil dari paket soal. */
(() => {
  const $ = id => document.getElementById(id), gerak = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const n = typeof KAL_TKA !== 'undefined' ? KAL_TKA.hitungMundur(Date.now()) : 0;
  if (n > 0) { $('to-hitung').textContent = '🗓️ ' + n + ' hari menuju TKA SD 2027'; $('to-hitung').hidden = false; }

  /* ---------- mata pelajaran: satu pilihan untuk paket dan latihan, diingat di perangkat ---------- */
  const tbMapel = [...document.querySelectorAll('.to-mapel button')];
  const mapel = m => { document.body.dataset.mapel = m; TKA.simpan.set('tka-mapel', m); tbMapel.forEach(b => b.setAttribute('aria-pressed', b.dataset.mapel === m)); };
  tbMapel.forEach(b => b.onclick = () => mapel(b.dataset.mapel)); mapel(TKA.simpan.get('tka-mapel') === 'bi' ? 'bi' : 'mat');

  /* ---------- lipatan latihan yang terakhir dibuka tetap terbuka saat kembali ---------- */
  const lipat = [...document.querySelectorAll('.lt-lipat')]; let buka = ''; try { buka = sessionStorage.getItem('tka-lipat') || ''; } catch (e) { /* abaikan */ }
  lipat.forEach(d => { d.open = d.dataset.nama === buka; d.addEventListener('toggle', () => { if (!d.open) return; lipat.forEach(x => { if (x !== d && x.dataset.mpIsi === d.dataset.mpIsi) x.open = false; }); try { sessionStorage.setItem('tka-lipat', d.dataset.nama); } catch (e) { /* abaikan */ } }); });

  /* ---------- kode akses: cara mendapatkan kode terbuka bila dituju ---------- */
  const caraKode = () => { $('cara-kode').open = true; };
  document.querySelectorAll('a[href="#akses"]').forEach(a => a.addEventListener('click', caraKode));
  const dariTautan = () => { if (location.hash === '#akses') { caraKode(); $('akses').scrollIntoView(); } }; addEventListener('hashchange', dariTautan); dariTautan();

  /* ---------- riwayat: tiga teratas, sisanya bila diketuk ---------- */
  const rw = document.querySelector('.riwayat'), sm = $('riwayat-semua');
  if (rw.tBodies[0].rows.length > 3) { rw.classList.add('ringkas'); sm.hidden = false; sm.textContent = 'Lihat semua (' + rw.tBodies[0].rows.length + ')'; sm.onclick = () => { rw.classList.remove('ringkas'); sm.hidden = true; }; }

  /* ---------- contoh tiga bentuk soal ---------- */
  const DATA = [['Senin', 4, '#1f6fb2'], ['Selasa', 6, '#1b7f3e'], ['Rabu', 3, '#e08a00'], ['Kamis', 7, '#c0392b']];
  const y = v => 172 - v * 19;
  const grafik = '<svg viewBox="0 0 280 212" role="img" aria-label="Diagram batang buku yang dipinjam: Senin 4, Selasa 6, Rabu 3, Kamis 7"><text x="140" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#12314f">Buku yang dipinjam kelas 6</text>' +
    [0, 1, 2, 3, 4, 5, 6, 7].map(v => '<line x1="30" x2="272" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v ? '#e3e9f0' : '#12314f') + '"/><text x="22" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" fill="#46566a">' + v + '</text>').join('') +
    DATA.map(([h, v, w], i) => '<rect x="' + (42 + i * 58) + '" y="' + y(v) + '" width="40" height="' + v * 19 + '" rx="4" fill="' + w + '"/><text x="' + (62 + i * 58) + '" y="191" text-anchor="middle" font-size="13" font-weight="700" fill="#12314f">' + h + '</text>').join('') + '</svg>';
  const SOAL = [
    { cara: 'Pilih <b>satu</b> jawaban.', tanya: 'Berapa selisih banyak buku pada hari yang paling ramai dan hari yang paling sepi?', opsi: ['3 buku', '4 buku', '6 buku', '10 buku'], kunci: [1],
      bahas: 'Paling ramai hari Kamis, 7 buku. Paling sepi hari Rabu, 3 buku. Selisihnya 7 − 3 = 4 buku.' },
    { cara: 'Jawaban benar bisa <b>lebih dari satu</b>. Pilih semuanya.', tanya: 'Pilih semua pernyataan yang benar!', opsi: ['Buku paling banyak dipinjam pada hari Kamis.', 'Buku pada hari Selasa dua kali buku pada hari Rabu.', 'Buku pada hari Senin lebih banyak daripada hari Selasa.', 'Selama empat hari ada 18 buku yang dipinjam.'], kunci: [0, 1],
      bahas: 'Kamis 7 buku, paling banyak. Selasa 6 buku, dua kali Rabu yang 3 buku. Senin 4 buku, lebih sedikit daripada Selasa. Jumlah empat hari 4 + 6 + 3 + 7 = 20 buku.' },
    { cara: 'Tentukan Benar atau Salah untuk <b>setiap</b> pernyataan.', tanya: 'Tentukan Benar atau Salah!', bs: [['Buku paling sedikit dipinjam pada hari Rabu.', true], ['Jumlah buku hari Selasa dan Rabu adalah 10.', false], ['Separuh dari semua buku dipinjam pada hari Senin dan Selasa.', true]],
      bahas: 'Rabu 3 buku, paling sedikit. Selasa dan Rabu 6 + 3 = 9 buku. Senin dan Selasa 4 + 6 = 10 buku, separuh dari 20 buku.' }];
  const isi = $('to-soal'), tab = [...$('to-pilih').children]; let ke = 0;
  const jawabBs = () => [...isi.querySelectorAll('.to-bs>div')].map(d => { const b = d.querySelector('[aria-pressed=true]'); return b ? b.dataset.v === '1' : null; });
  function tampil(i) {
    ke = i; const s = SOAL[i]; tab.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    isi.innerHTML = '<div>' + grafik + '</div><div><p class="pb-petunjuk">💡 ' + s.cara + '</p><p class="pb-tanya">' + s.tanya + '</p>' +
      (s.bs ? '<div class="to-bs">' + s.bs.map(([t], j) => '<div><span>' + t + '</span><button type="button" data-v="1" aria-pressed="false" aria-label="Benar, pernyataan ' + (j + 1) + '">Benar</button><button type="button" data-v="0" aria-pressed="false" aria-label="Salah, pernyataan ' + (j + 1) + '">Salah</button></div>').join('') + '</div>'
        : '<div class="pb-opsi' + (s.kunci.length > 1 ? ' banyak' : '') + '">' + s.opsi.map((o, j) => '<button type="button" aria-pressed="false" data-o="' + j + '"><b>' + 'ABCD'[j] + '</b><span>' + o + '</span></button>').join('') + '</div>') +
      '<div class="pb-bawah"><button class="btn" type="button" data-periksa disabled>Periksa jawaban</button></div><div aria-live="polite" data-hasil></div></div>';
  }
  function periksa() {
    const s = SOAL[ke]; let benar;
    if (s.bs) {
      const j = jawabBs(); benar = s.bs.every(([, k], i) => j[i] === k);
      isi.querySelectorAll('.to-bs>div').forEach((d, i) => { d.classList.add(j[i] === s.bs[i][1] ? 'benar' : 'salah'); d.querySelectorAll('button').forEach(b => { b.disabled = true; }); });
    } else {
      const tb = [...isi.querySelectorAll('[data-o]')], pilih = tb.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => +b.dataset.o);
      benar = pilih.length === s.kunci.length && pilih.every(x => s.kunci.includes(x));
      tb.forEach((b, j) => { b.disabled = true; if (s.kunci.includes(j)) b.classList.add('benar'); else if (pilih.includes(j)) b.classList.add('salah'); });
    }
    const kunci = s.bs ? s.bs.map(x => x[1] ? 'Benar' : 'Salah').join(', ') : s.kunci.map(k => 'ABCD'[k]).join(' dan ');
    isi.querySelector('[data-hasil]').innerHTML = '<p class="pb-bahas"><b>' + (benar ? '✅ Benar.' : '❌ Belum tepat. Jawabannya ' + kunci + '.') + '</b> ' + s.bahas + '</p>';
    isi.querySelector('.pb-bawah').innerHTML = (ke < 2 ? '<button class="btn" type="button" data-lanjut>Bentuk soal berikutnya ›</button>' : '<a class="btn" href="#paket">Pilih paket soal ›</a>') + '<button class="btn ghost" type="button" data-ulang>Coba lagi</button>';
  }
  isi.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('lanjut' in b.dataset) return tampil(ke + 1);
    if ('ulang' in b.dataset) return tampil(ke);
    if ('periksa' in b.dataset) return periksa();
    const s = SOAL[ke], siap = isi.querySelector('[data-periksa]');
    if (s.bs || s.kunci.length === 1) [...b.parentElement.querySelectorAll('button')].forEach(x => x.setAttribute('aria-pressed', x === b));
    else b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    siap.disabled = s.bs ? jawabBs().includes(null) : !isi.querySelector('[data-o][aria-pressed=true]');
  });
  tab.forEach((b, i) => b.onclick = () => tampil(i)); tampil(0);

  /* ---------- HP: empat langkah satu per satu, berganti sendiri sampai diketuk ---------- */
  const ol = document.querySelector('.pb-langkah'), li = [...ol.children], nomor = [...$('to-nomor').children], hp = matchMedia('(max-width:620px)');
  let kini = 0, jam = 0;
  const langkah = i => { kini = i; li.forEach((x, j) => x.classList.toggle('kini', j === i)); nomor.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  const henti = () => { clearInterval(jam); jam = -1; };
  ol.classList.add('satu'); langkah(0);
  nomor.forEach((b, i) => b.onclick = () => { henti(); langkah(i); }); ol.addEventListener('pointerdown', henti);
  if ('IntersectionObserver' in window) new IntersectionObserver(a => { if (jam < 0) return; clearInterval(jam); jam = a[0].isIntersecting && hp.matches && gerak ? setInterval(() => langkah((kini + 1) % 4), 4500) : 0; }, { threshold: .5 }).observe(ol);
})();
