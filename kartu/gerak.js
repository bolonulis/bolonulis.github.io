/* Animasi kartu beranda: lapisan SVG di atas ilustrasi (koordinat 1536x1024, terpotong sama seperti gambarnya).
   Hanya berjalan saat kartu terlihat; tidak dipasang bila perangkat meminta "kurangi gerakan". */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const B = 'M0-1Q.12-.12 1 0 .12.12 0 1-.12.12-1 0-.12-.12 0-1z';   // binar bersudut empat
  const an = (a, v, d, m = 0, l = '') => `<animate attributeName="${a}" values="${v}" dur="${d}s" begin="${m}s" repeatCount="indefinite" ${l}/>`;
  const tr = (t, v, d, m = 0, l = '') => `<animateTransform attributeName="transform" type="${t}" values="${v}" dur="${d}s" begin="${m}s" repeatCount="indefinite" ${l}/>`;
  // begin negatif: gerakan sudah berjalan sejak awal, tidak menumpuk di titik asal
  const uap = (x, y, k = 1) => [-26, 2, 28].map((g, i) => `<g transform="translate(${x + g * k} ${y}) scale(${k})"><path d="M0 0c-14-18 14-30 0-50s12-32 2-52" fill="none" stroke="#fff6e0" stroke-width="7" stroke-linecap="round" opacity="0">${an('opacity', '0;.75;.45;0', 3.2, -i * 1.05)}${tr('translate', '0 14;0 -46', 3.2, -i * 1.05)}</path></g>`).join('');
  const binar = (x, y, r, d, m, w = '#fff3b0') => `<g transform="translate(${x} ${y})"><path d="${B}" fill="${w}" transform="scale(0)">${tr('scale', `0;${r};0;0`, d, m, 'keyTimes="0;.22;.5;1"')}</path></g>`;
  const lintas = (jalur, isi, d, m, l = '') => `<g opacity="0">${isi}<animateMotion path="${jalur}" dur="${d}s" begin="${m}s" repeatCount="indefinite" ${l}/>${an('opacity', '0;1;1;0', d, m, 'keyTimes="0;.12;.78;1"')}</g>`;
  const bintang = (r, w = '#ffe27a') => `<path d="${B}" fill="${w}" transform="scale(${r})"/>`;
  const banyak = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const lembar = (w, r) => `<g transform="rotate(${r})"><rect x="-21" y="-27" width="42" height="54" rx="4" fill="#fffaf0" stroke="#e3cf9b" stroke-width="2"/><rect x="-14" y="-19" width="28" height="17" rx="2" fill="${w}"/><path d="M-14 6h28M-14 14h20" stroke="#b9ad93" stroke-width="3"/></g>`;

  const ADEGAN = {
    // buku rapor: cahaya mengalir dari laptop ke tumpukan, centang bermunculan
    nilai: () => banyak(7, i => lintas('M715 610C720 380 860 170 1010 165S1120 180 1130 215', bintang(i % 2 ? 15 : 24), 4.2, -i * .6)) +
      [[842, 632], [932, 627], [930, 673], [912, 731]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M-15 0l10 11 20-24" fill="none" stroke="#1fa34a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" transform="scale(1)">${tr('scale', '1;1;1.7;1;1', 4.2, -4.2 + i * .5, 'keyTimes="0;.1;.18;.3;1"')}</path></g>`).join('') +
      binar(1142, 300, 30, 2.6, 0) + binar(1345, 322, 30, 2.6, -1.3) + uap(1230, 285, .8),
    // kilat berdenyut lembut, lembar RPP beterbangan
    rpp: () => `<ellipse cx="850" cy="700" rx="250" ry="120" fill="url(#kg-emas)" opacity=".3">${an('opacity', '.2;.85;.3;.6;.2', 3.6)}</ellipse>` +
      ['#6aa9e0', '#f2a13b', '#58b368', '#e8655a', '#f5c842'].map((w, i) => lintas(['M850 700C780 520 640 420 600 250', 'M850 700C900 480 860 260 930 60', 'M850 700C1050 560 1200 560 1400 470', 'M850 700C800 460 720 300 790 90', 'M850 700C1100 640 1240 700 1430 640'][i], lembar(w, i * 17 - 34), 4.5, -i * .9)).join('') +
      banyak(6, i => lintas(`M${790 + i * 25} 700C${760 + i * 40} 560 ${840 + i * 30} 430 ${860 + i * 45} 300`, bintang(14 + i % 3 * 5, '#fff0a0'), 2.4, -i * .4)) + uap(1137, 105, .8),
    // tombol cetak menyala, lembar keluar dari printer menuju bundel
    cetak: () => `<circle cx="441" cy="478" r="26" fill="none" stroke="#7dff9b" stroke-width="7" opacity="0">${an('r', '24;70', 2.2)}${an('opacity', '.9;0', 2.2)}</circle>` +
      ['#6aa9e0', '#f2a13b', '#58b368', '#e8655a'].map((w, i) => lintas('M620 655C590 500 470 500 400 600S350 700 330 735', lembar(w, i * 14 - 20), 5.2, -i * 1.3)).join('') +
      binar(300, 730, 46, 2.8, 0) + binar(430, 850, 26, 2.8, -1.1) + binar(890, 830, 32, 3.2, -.6) + binar(700, 900, 26, 3.2, -2) + uap(258, 455, 1),
    // hujan turun, gunung api berpijar, daun melayang, planet mengitari matahari
    poster: () => banyak(9, i => `<path d="M0-13C7-2 9 3 9 7a9 9 0 0 1-18 0C-9 3-7-2 0-13z" fill="#4da3e6" opacity="0">${an('opacity', '0;1;1;0', 1.7, -i * .37)}${tr('translate', `${118 + i % 5 * 34} 190;${106 + i % 5 * 34} 330`, 1.7, -i * .37)}</path>`) +
      banyak(9, i => `<circle r="${5 + i % 3 * 2}" fill="${i % 2 ? '#ffd23f' : '#ff7a2f'}" opacity="0">${an('opacity', '0;1;0', 1.9, -i * .27)}<animateMotion path="M596 262Q${596 + (i - 4) * 16} ${110 + i % 3 * 24} ${596 + (i - 4) * 34} ${225 + i % 2 * 40}" dur="1.9s" begin="${-i * .27}s" repeatCount="indefinite"/></circle>`) +
      banyak(4, i => lintas(`M${860 + i * 12} ${330 + i * 24}C${960 + i * 10} 420 ${840 + i * 14} 510 ${930 + i * 12} 610S${860 + i * 22} 740 ${930 + i * 14} 830`, `<path d="M-20 0Q0-19 20 0 0 19-20 0z" fill="#5fbf4a" stroke="#2f7d2c" stroke-width="2">${tr('rotate', '-40;60;-40', 3, -i)}</path>`, 6, -i * 1.5)) +
      [[92, 34, 5, '#6fc3ff', 11], [140, 52, 8, '#ffb45c', 9]].map(([a, b, d, w, r]) => `<g transform="translate(1284 275) rotate(-14)"><circle r="${r}" fill="${w}" stroke="#fff" stroke-width="2"><animateMotion path="M${-a} 0A${a} ${b} 0 1 1 ${a} 0A${a} ${b} 0 1 1 ${-a} 0" dur="${d}s" repeatCount="indefinite"/></circle></g>`).join('') + uap(1203, 500, .85),
    // pijakan V1 sampai V4 menyala berurutan
    'tka-kelas': () => [[835, 873, 165, 55, '#d8ff8a'], [993, 645, 128, 40, '#a5dcff'], [1113, 453, 103, 31, '#ffd9a0'], [1158, 318, 90, 26, '#e6c6ff']].map(([x, y, a, b, w], i) => {
      const k = `keyTimes="0;${.06 + i * .2};${.13 + i * .2};${.36 + i * .2};1"`;
      return `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${w}" opacity="0">${an('opacity', '0;0;.7;0;0', 5, 0, k)}</ellipse>` + banyak(3, j => `<g transform="translate(${x + (j - 1) * a * .6} ${y})"><g opacity="0">${bintang(20 + j % 2 * 10, '#fff6c0')}${an('opacity', '0;0;1;0;0', 5, 0, k)}${tr('translate', `0 0;0 0;0 -20;0 ${-95 - j % 2 * 30};0 -120`, 5, 0, k)}</g></g>`);
    }).join('') + uap(1035, 105, 1),
    // jarum stopwatch berputar, pilihan jawaban disorot bergantian
    tryout: () => `<circle cx="1364" cy="549" r="66" fill="#f3e0b4"/>` + banyak(12, i => `<path d="M0-60V-50" transform="translate(1364 549) rotate(${i * 30})" stroke="#a77a2c" stroke-width="4"/>`) +
      `<g transform="translate(1364 549)"><path d="M-4 12L0-46 4 12z" fill="#7a4a12" stroke="#7a4a12" stroke-width="3" stroke-linejoin="round">${tr('rotate', '0;360', 6)}</path><circle r="8" fill="#c8922e"/></g>` +
      [[808, 533], [925, 540], [1043, 548], [1173, 554]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="49" fill="none" stroke="#fff2a8" stroke-width="9" opacity="0">${an('opacity', i < 3 ? '0;0;1;0;0' : '0;0;1;1;0', 4.8, 0, `keyTimes="0;${.02 + i * .16};${.08 + i * .16};${i < 3 ? .2 + i * .16 : .92};1"`)}</circle>`).join('') +
      `<path d="M-19 1l13 14 26-31" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" transform="translate(1173 554)" opacity="0">${an('opacity', '0;0;1;1;0', 4.8, 0, 'keyTimes="0;.58;.64;.92;1"')}</path>` + binar(1240, 470, 40, 4.8, -1.6) + uap(1222, 665, .8),
    // kunang-kunang naik dari buku cerita, bintang berkelip
    siraja: () => banyak(12, i => lintas(`M${640 + i * 45} ${800 - i % 3 * 30}q${i % 2 ? 40 : -40}-90 0-170t0-${150 + i % 4 * 40}`, `<circle r="15" fill="#ffd86b" opacity=".3"/><circle r="6" fill="#fff3b8"/>`, 5 + i % 3, -i * .8)) +
      [[406, 122], [585, 54], [829, 236], [1072, 101], [1202, 208], [700, 130], [960, 190]].map(([x, y], i) => binar(x, y, 20 + i % 3 * 7, 3.4, -i * .75, '#fff')).join('') + binar(995, 536, 70, 2.4, 0, '#ffe98a') + uap(1250, 520, .85),
    // batang grafik terisi, titik cahaya menuju bendera
    rkt: () => [[768, 421, 72], [864, 375, 72], [959, 323, 74], [1056, 250, 80]].map(([x, y, w], i) => `<rect x="${x}" width="${w}" y="494" height="0" fill="#fff" opacity=".0">${an('y', `494;494;${y};${y};${y}`, 5, 0, `keyTimes="0;${.04 + i * .12};${.16 + i * .12};.8;1"`)}${an('height', `0;0;${494 - y};${494 - y};${494 - y}`, 5, 0, `keyTimes="0;${.04 + i * .12};${.16 + i * .12};.8;1"`)}${an('opacity', '0;.5;.45;0;0', 5, 0, `keyTimes="0;${.05 + i * .12};${.16 + i * .12};${.34 + i * .12};1"`)}</rect>`).join('') +
      banyak(3, i => lintas('M780 400L845 388 885 348 934 344 975 291 1024 275 1048 218 1113 197', `<circle r="17" fill="#ffd23f" opacity=".45"/>${bintang(22, '#ffb703')}`, 5, -i * 1.66)) + binar(1165, 155, 62, 2.5, 0, '#fff3b0') + uap(747, 545, .8)
  };

  const pantau = new IntersectionObserver(isi => isi.forEach(x => { const s = x.target.querySelector('svg'); if (x.isIntersecting) s.unpauseAnimations(); else s.pauseAnimations(); }), { threshold: .15 });
  document.querySelectorAll('.kg-gambar').forEach(g => {
    const nama = (g.querySelector('img').getAttribute('src').match(/kartu\/([\w-]+)\.webp/) || [])[1];
    if (!ADEGAN[nama]) return;
    g.insertAdjacentHTML('beforeend', `<svg class="kg-gerak" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><radialGradient id="kg-emas"><stop offset="0" stop-color="#fff6b8"/><stop offset=".5" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>${ADEGAN[nama]()}</svg>`);
    pantau.observe(g);
  });
})();
