/* Halaman pembuka Kelas Intensif TKA: hitung mundur, contoh soal bertahap, urutan bagi guru yang sudah punya kelas.
   Contoh soal dibuat khusus untuk halaman ini, tidak diambil dari soal latihan kelas. */
(() => {
  const v = document.getElementById('v-masuk'), $ = id => document.getElementById(id); if (!v) return;
  const n = typeof KAL_TKA !== 'undefined' ? KAL_TKA.hitungMundur(Date.now()) : 0;
  if (n > 0) { $('pb-hitung').textContent = '🗓️ ' + n + ' hari menuju TKA SD 2027'; $('pb-hitung').hidden = false; }

  const simpan = $('kelas-tersimpan'), urut = () => v.classList.toggle('pb-kembali', !simpan.hidden);
  new MutationObserver(urut).observe(simpan, { attributes: true, attributeFilter: ['hidden'] }); urut();
  v.querySelectorAll('[data-ke]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const t = $(a.dataset.ke), halus = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    t.scrollIntoView({ behavior: halus ? 'smooth' : 'auto' });
    const isian = t.querySelector('input'); if (isian) isian.focus({ preventScroll: true });
  }));

  /* ---------- contoh soal ---------- */
  const loyang = (potong, isi) => {   // isi = daftar warna per potong
    const t = i => { const a = (i / potong) * 2 * Math.PI - Math.PI / 2; return (100 + 84 * Math.cos(a)).toFixed(1) + ' ' + (100 + 84 * Math.sin(a)).toFixed(1); };
    return '<circle cx="100" cy="100" r="95" fill="#8a5a2b"/>' + Array.from({ length: potong }, (_, i) => '<path d="M100 100L' + t(i) + 'A84 84 0 0 1 ' + t(i + 1) + 'Z" fill="' + (isi[i] || '#f6c667') + '" stroke="#8a5a2b" stroke-width="3"/>').join('');
  };
  const svg = (isi, ket) => '<svg viewBox="0 0 200 200" role="img" aria-label="' + ket + '">' + isi + '</svg>', D = '#fff3d6', R = '#cfe6ff';
  const SOAL = [
    { gambar: svg(loyang(8, [D, D, D]), 'Martabak dipotong 8 sama besar, 3 potong berwarna pucat'), petunjuk: 'Hitung dulu banyak semua potongan, lalu banyak potongan yang dimakan.',
      tanya: 'Martabak dipotong menjadi 8 bagian sama besar. Dita makan 3 potong (yang berwarna pucat). Berapa bagian martabak yang dimakan Dita?',
      opsi: ['3/5', '3/8', '5/8', '8/3'], kunci: [1], bahas: 'Semua ada 8 potong, jadi penyebutnya 8. Yang dimakan 3 potong, jadi pembilangnya 3. Dita makan 3/8 martabak.' },
    { gambar: svg(loyang(8, [D, D, R, R, R]), 'Martabak 8 potong, 2 potong dimakan Dita dan 3 potong dimakan Raka'),
      tanya: 'Dita makan 1/4 martabak. Raka makan 3/8 dari martabak yang sama. Berapa bagian martabak yang tersisa?',
      opsi: ['4/12', '1/2', '3/8', '5/8'], kunci: [2], bahas: '1/4 sama dengan 2/8. Yang dimakan 2/8 + 3/8 = 5/8. Sisanya 8/8 − 5/8 = 3/8.' },
    { gambar: svg('<g transform="translate(52 0) scale(.48)">' + loyang(4, [D, D, D]) + '</g><g transform="translate(2 102) scale(.48)">' + loyang(8, [R, R, R, R, R]) + '</g><g transform="translate(102 102) scale(.48)">' + loyang(10, Array(7).fill('#ffd9d2')) + '</g>', 'Tiga loyang martabak sama besar'),
      tanya: 'Tiga loyang martabak sama besar. Dita menghabiskan 3/4 loyang, Raka 5/8 loyang, dan Sari 0,7 loyang. Pilih semua pernyataan yang benar!',
      opsi: ['Dita makan paling banyak.', 'Raka makan lebih banyak daripada Sari.', 'Martabak Raka tersisa 3/8 loyang.', 'Dita dan Raka bersama-sama menghabiskan kurang dari 1 loyang.'], kunci: [0, 2],
      bahas: 'Ubah semuanya ke desimal: Dita 0,75; Raka 0,625; Sari 0,7. Dita paling banyak, dan Raka lebih sedikit daripada Sari. Sisa Raka 8/8 − 5/8 = 3/8. Dita dan Raka bersama 1,375 loyang, jadi lebih dari 1.' }];
  const isi = $('pb-soal'), tab = [...document.querySelectorAll('#pb-pilih button')]; let ke = 0;
  function tampil(i) {
    ke = i; const s = SOAL[i], banyak = s.kunci.length > 1; tab.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    isi.innerHTML = '<div>' + s.gambar + '</div><div>' + (s.petunjuk ? '<p class="pb-petunjuk">💡 <b>Petunjuk:</b> ' + s.petunjuk + '</p>' : '') + '<p class="pb-tanya">' + s.tanya + '</p>' +
      '<div class="pb-opsi' + (banyak ? ' banyak' : '') + '">' + s.opsi.map((o, j) => '<button type="button" aria-pressed="false" data-o="' + j + '"><b>' + 'ABCD'[j] + '</b><span>' + o + '</span></button>').join('') + '</div>' +
      '<div class="pb-bawah">' + (banyak ? '<button class="btn" type="button" data-periksa disabled>Periksa jawaban</button>' : '') + '</div><div aria-live="polite" data-hasil></div></div>';
  }
  function periksa() {
    const s = SOAL[ke], tb = [...isi.querySelectorAll('[data-o]')], pilih = tb.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => +b.dataset.o);
    const benar = pilih.length === s.kunci.length && pilih.every(x => s.kunci.includes(x));
    tb.forEach((b, j) => { b.disabled = true; if (s.kunci.includes(j)) b.classList.add('benar'); else if (pilih.includes(j)) b.classList.add('salah'); });
    isi.querySelector('[data-hasil]').innerHTML = '<p class="pb-bahas"><b>' + (benar ? '✅ Benar.' : '❌ Belum tepat. Jawabannya ' + s.kunci.map(k => 'ABCD'[k]).join(' dan ') + '.') + '</b> ' + s.bahas + '</p>';
    isi.querySelector('.pb-bawah').innerHTML = (ke < 2 ? '<button class="btn" type="button" data-lanjut>Lanjut ke V' + (ke + 2) + ' ›</button>' : '') + '<button class="btn ghost" type="button" data-ulang>Coba lagi</button>';
  }
  isi.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('lanjut' in b.dataset) return tampil(ke + 1);
    if ('ulang' in b.dataset) return tampil(ke);
    if ('periksa' in b.dataset) return periksa();
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    if (SOAL[ke].kunci.length === 1) periksa(); else isi.querySelector('[data-periksa]').disabled = !isi.querySelector('[data-o][aria-pressed=true]');
  });
  tab.forEach((b, i) => b.onclick = () => tampil(i)); tampil(0);

  /* ---------- HP: empat langkah tampil satu per satu, berganti sendiri sampai diketuk ---------- */
  const ol = v.querySelector('.pb-langkah'), li = [...ol.children], nomor = [...$('pb-nomor').children], hp = matchMedia('(max-width:620px)'), diam = matchMedia('(prefers-reduced-motion:reduce)');
  let kini = 0, jam = 0;
  const langkah = i => { kini = i; li.forEach((x, j) => x.classList.toggle('kini', j === i)); nomor.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  const henti = () => { clearInterval(jam); jam = -1; };
  ol.classList.add('satu'); langkah(0);
  nomor.forEach((b, i) => b.onclick = () => { henti(); langkah(i); }); ol.addEventListener('pointerdown', henti);
  if ('IntersectionObserver' in window) new IntersectionObserver(a => { if (jam < 0) return; clearInterval(jam); jam = a[0].isIntersecting && hp.matches && !diam.matches ? setInterval(() => langkah((kini + 1) % 4), 4500) : 0; }, { threshold: .5 }).observe(ol);

  /* ---------- muncul perlahan saat digulir ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const io = new IntersectionObserver(a => a.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
    v.querySelectorAll((hp.matches ? '' : '.pb-langkah li,') + '.pb-tahap>div,.pb-untung figure').forEach((el, i) => { el.classList.add('pb-muncul'); el.style.transitionDelay = i % 4 * 80 + 'ms'; io.observe(el); });
  }
})();
