/* Dandanan musim: Natal 2026 & Tahun Baru 2027 untuk beranda.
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
  const akar = document.documentElement, KUNCI = 'musim-ucapan-2026';
  const buat = (tag, kelas, isi) => { const el = document.createElement(tag); el.className = kelas; if (isi) el.innerHTML = isi; return el; };
  akar.classList.add('musim');

  // untaian lampu di tepi atas bagian biru (hiasan saja)
  const lampu = buat('div', 'musim-lampu', '<i></i><i></i><i></i>'); lampu.setAttribute('aria-hidden', 'true');
  hero.prepend(lampu);

  // bintang besar: berbinar, lalu menembakkan kilatan dan butir cahaya ke segala arah
  const bintang = buat('div', 'musim-nova', '<i class="halo"></i><i class="sinar"></i><i class="sinar dua"></i><i class="kilat"></i><i class="kilat miring"></i><i class="cincin"></i>' +
    '<svg viewBox="-50 -50 100 100" focusable="false"><defs><linearGradient id="nv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd84a"/><stop offset="1" stop-color="#f4a51c"/></linearGradient></defs>' +
    '<path d="M0-46L11.500-15.800 43.700-14.200 18.600 6 27 37.200 0 19.600-27 37.200-18.600 6-43.700-14.200-11.500-15.800z" fill="url(#nv)" stroke="#fff3b0" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M0-46V0L-11.500-15.800zM43.700-14.200L0 0 11.500-15.800zM27 37.200L0 0 18.600 6zM-27 37.200L0 0V19.600zM-43.700-14.200L0 0-18.600 6z" fill="#e8920c" opacity=".38"/></svg>');
  bintang.setAttribute('aria-hidden', 'true');
  const JUMLAH = 22, acak = (a, b) => a + Math.random() * (b - a);
  const arahkan = (el, n) => {   // sudut dibagi rata supaya cahaya menyebar ke semua arah, lalu digeser sedikit agar tidak kaku
    el.style.setProperty('--a', (n * 360 / JUMLAH + acak(-7, 7)).toFixed(1) + 'deg');
    el.style.setProperty('--j', acak(.45, 1).toFixed(2));
    el.style.setProperty('--u', acak(.6, 1.25).toFixed(2));
  };
  for (let n = 0; n < JUMLAH; n++) {
    const b = buat('b', n % 3 ? 'butir' : 'butir ekor', '<i></i>'); arahkan(b, n);
    b.addEventListener('animationiteration', () => arahkan(b, n)); bintang.appendChild(b);
  }
  hero.prepend(bintang);

  // salju turun di seluruh layar (di depan isi halaman, tidak menghalangi tombol); tidak dipasang bila perangkat meminta "kurangi gerakan"
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const salju = buat('div', 'musim-salju'); salju.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 700 ? 34 : 70;
    for (let k = 0; k < n; k++) {
      const s = buat('b', k % 4 ? '' : 'kristal', '<i></i>'), besar = k % 4 ? acak(4, 9) : acak(12, 20), lama = acak(9, 13) * (k % 4 ? 14 / (besar + 7) : 1);
      s.style.cssText = `left:${((k + acak(0, 1)) * 100 / n).toFixed(1)}%;width:${besar.toFixed(1)}px;height:${besar.toFixed(1)}px;opacity:${acak(.6, .95).toFixed(2)};animation-duration:${lama.toFixed(1)}s;animation-delay:-${acak(0, lama).toFixed(1)}s`;
      s.firstChild.style.cssText = `--g:${acak(10, 34).toFixed(0)}px;animation-duration:${acak(2.6, 5).toFixed(1)}s;animation-delay:-${acak(0, 5).toFixed(1)}s`;
      salju.appendChild(s);
    }
    document.body.appendChild(salju);
  }

  // bintang kecil di dekat logo (berkas logo tidak diubah)
  const merek = document.querySelector('.brand');
  if (merek && merek.querySelector('img')) { const b = buat('span', 'musim-bintang', '<i></i><i></i><i></i>'); b.setAttribute('aria-hidden', 'true'); merek.appendChild(b); }

  // kartu ucapan, bisa ditutup dan diingat di perangkat ini
  let tutup = false;
  try { tutup = localStorage.getItem(KUNCI) === '1'; } catch (e) {}
  if (tutup) return;
  const kartu = buat('aside', 'musim-ucapan',
    '<span class="musim-gambar" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 52" focusable="false"><ellipse cx="25" cy="50" rx="19" ry="2" fill="#c9a546" opacity=".45"/><rect x="22" y="33" width="4" height="7" fill="#5a3a1c"/><path d="M17.6 41h12.8l-1.4 8.2q-.3 1.6-2 1.6h-6q-1.7 0-2-1.6z" fill="#c2622d"/><rect x="16" y="38.6" width="16" height="4" rx="1.5" fill="#d6763b"/><path d="M24 17C27 24.5 33 29.5 37.5 33.6Q24 38 10.5 33.600C15 29.5 21 24.5 24 17z" fill="#177a50"/><path d="M24 10.500C26.5 16.8 31 21 34.5 24.600Q24 28 13.5 24.600C17 21 21.5 16.8 24 10.500z" fill="#1e8f5e"/><path d="M24 5C25.8 10 28.8 13.3 31.5 16.300Q24 19 16.5 16.300C19.2 13.3 22.2 10 24 5z" fill="#27a56d"/><g fill="#ffd21f"><circle cx="24.5" cy="33" r="1.8"/><circle cx="20.5" cy="23.5" r="1.6"/><circle cx="26" cy="15" r="1.4"/></g><g fill="#e2382f"><circle cx="17" cy="31.5" r="1.8"/><circle cx="28" cy="23" r="1.6"/><circle cx="21.5" cy="14.5" r="1.3"/></g><circle cx="31.5" cy="31" r="1.8" fill="#fff6cc"/><path d="M24 0.8L25.1 3.4L28 3.7L25.8 5.6L26.5 8.4L24 6.9L21.5 8.4L22.2 5.6L20 3.7L22.9 3.4z" fill="#f4ac26" stroke="#f4ac26" stroke-width=".8" stroke-linejoin="round"/><rect x="34.5" y="42.5" width="9.5" height="8" rx="1" fill="#e2382f"/><rect x="33.8" y="41" width="10.9" height="2.8" rx="1" fill="#f0564b"/><rect x="38.4" y="41" width="1.8" height="9.5" fill="#ffd21f"/><path d="M39.3 41c-2.6-3.6-5.4-1.4 0 0 5.4-1.4 2.6-3.6 0 0z" fill="#ffd21f"/></svg></span>' +
    '<p class="musim-judul">Selamat Natal 2026 dan Tahun Baru 2027</p>' +
    '<p class="musim-isi">Untuk Bapak/Ibu Guru yang merayakan Natal, selamat berkumpul bersama keluarga. Untuk semua Bapak/Ibu Guru, selamat berlibur.</p>' +
    '<button type="button" class="musim-tutup" aria-label="Tutup ucapan"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>');
  kartu.setAttribute('aria-label', 'Ucapan Natal dan Tahun Baru');
  hero.parentNode.insertBefore(kartu, hero);
  akar.classList.add('musim-ucapan-ada');
  kartu.querySelector('.musim-tutup').addEventListener('click', () => {
    kartu.remove(); akar.classList.remove('musim-ucapan-ada');
    try { localStorage.setItem(KUNCI, '1'); } catch (e) {}
  });
})();
