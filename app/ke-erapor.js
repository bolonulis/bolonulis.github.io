/* 🔗 Cara memindahkan ke e-Rapor (76.03, pemilik 23 Des 2026: guru bertanya "cara menautkan bolo nulis dan e-raport";
   "beri petunjuk orang yang tidak mau baca petunjuk" → "Buat tombolnya").
   Satu tombol di Beranda Sekolah (di bawah kartu menu) dan di Meja Guru (sebaris dengan 🔠 Huruf besar / 🙋 Saya bingung).
   Isinya urutan keseluruhan: TP → Nilai → Ekskul → Kokurikuler → Ketidakhadiran & Catatan, masing-masing dengan tombol Buka.
   Langkah rinci tetap di setiap halaman (kotak 🧭). Halaman saja, server tidak berubah. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const LANGKAH = [
    { ke: 't-tp', ikon: '🎯', judul: 'Tujuan Pembelajaran (TP)', wali: false,
      isi: 'Klik <b>Salin TP ke template e-Rapor</b>, tempel di berkas TP dari e-Rapor (sel B4), lalu unggah. <b>Kerjakan paling awal</b>, karena berkas nilai e-Rapor memuat daftar TP.' },
    { ke: 't-nilai', ikon: '✏️', judul: 'Nilai mata pelajaran', wali: false,
      isi: 'Isi semua TP dan Tes, klik <b>Simpan nilai</b>, lalu <b>📋 Salin nilai untuk e-Rapor</b>. Tempel di berkas nilai dari e-Rapor (<i>f_nilai</i>, sel G7), lalu unggah.' },
    { ke: 't-wk', ikon: '⚽', judul: 'Ekstrakurikuler', wali: true,
      isi: 'Isi dan simpan predikat peserta, lalu salin <b>per ekskul</b>. Tempel di berkas nilai ekstrakurikuler dari e-Rapor, lalu unggah.' },
    { ke: 't-kok', ikon: '🌱', judul: 'Kokurikuler', wali: true,
      isi: 'Buka <b>📋 C. Salin ke e-Rapor</b>. Bagian ini ditempel langsung di formulir e-Rapor, tanpa unggah Excel.' },
    { ke: 't-hadir', ikon: '🗓️', judul: 'Ketidakhadiran &amp; Catatan Wali Kelas', wali: true,
      isi: 'Klik <b>📋 Lihat seperti e-Rapor</b>, salin per siswa, tempel di e-Rapor, lalu klik <b>Simpan</b> di e-Rapor.' }
  ];

  function gaya() {
    if ($('#ke-erapor-gaya')) return;
    const g = document.createElement('style'); g.id = 'ke-erapor-gaya';
    g.textContent =
      '#ke-erapor-baris{display:flex;justify-content:center;margin:10px 0 4px}' +
      '.ke-erapor-btn{flex:0 1 auto;background:#eef6ff;border:2px solid #9cc3ea;border-radius:12px;padding:7px 14px;font-size:14px;font-weight:800;color:#12314f;cursor:pointer;font-family:inherit}' +
      '.ke-erapor-btn:hover{background:#dcecfd}' +
      '#ke-erapor{max-width:620px;width:calc(100% - 24px);padding:0;border:0;border-radius:16px}' +
      '#ke-erapor .ke-isi{padding:16px 18px 18px}' +
      '#ke-erapor h3{margin:0 0 6px;font-size:19px}' +
      '#ke-erapor .ke-awal{margin:0 0 12px;font-size:15px;line-height:1.5}' +
      '#ke-erapor ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}' +
      '#ke-erapor li{display:flex;gap:10px;align-items:flex-start;border:1px solid #eadfc7;border-radius:12px;padding:10px 12px;background:#fffdf7}' +
      '#ke-erapor .ke-no{flex:0 0 28px;height:28px;border-radius:50%;background:#12314f;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}' +
      '#ke-erapor .ke-teks{flex:1;font-size:14.5px;line-height:1.5}' +
      '#ke-erapor .ke-teks b.j{display:block;font-size:15.5px}' +
      '#ke-erapor .ke-buka{flex:0 0 auto;width:auto;margin:0;padding:6px 12px;border-radius:10px;border:1px solid #12314f;background:#12314f;color:#fff;font-weight:700;cursor:pointer;font-family:inherit}' +
      '#ke-erapor .ke-oleh{flex:0 0 auto;font-size:12.5px;color:#6b5d3e;max-width:110px;text-align:right}' +
      '#ke-erapor .ke-catat{margin:12px 0 0;font-size:14px;line-height:1.5;background:#fff6d6;border:1px solid #efd98a;border-radius:10px;padding:8px 10px}' +
      '#ke-erapor .ke-tutup{margin-top:12px;width:100%}' +
      '@media (max-width:520px){#ke-erapor li{flex-wrap:wrap}#ke-erapor .ke-buka,#ke-erapor .ke-oleh{margin-left:38px}}';
    document.head.appendChild(g);
  }

  const tampak = (el) => !!el && !el.classList.contains('hidden') && el.getClientRects().length > 0;

  function isiPanel() {
    const meja = typeof PERAN !== 'undefined' && !!PERAN;   // PERAN = peran Meja Guru (index.html)
    return '<div class="ke-isi"><h3 id="ke-erapor-judul">🔗 Cara memindahkan ke e-Rapor</h3>' +
      '<p class="ke-awal">Daftar Nilai Digital <b>tidak tersambung otomatis</b> ke e-Rapor. Caranya: <b>salin di sini, lalu tempel</b> ke berkas atau formulir e-Rapor. Kerjakan berurutan:</p><ol>' +
      LANGKAH.map((l, i) => {
        const t = document.getElementById(l.ke);
        const kanan = tampak(t) ? '<button type="button" class="ke-buka" data-ke-buka="' + l.ke + '">Buka</button>'
          : '<span class="ke-oleh">' + (meja ? (l.wali ? 'oleh wali kelas' : 'di menu guru') : 'lewat 🍎 Meja Guru') + '</span>';
        return '<li><span class="ke-no">' + (i + 1) + '</span><span class="ke-teks"><b class="j">' + l.ikon + ' ' + l.judul + '</b>' + l.isi + '</span>' + kanan + '</li>';
      }).join('') + '</ol>' +
      '<p class="ke-catat">💻 Pakai laptop dengan Excel. Langkah lengkapnya tampil di setiap halaman itu. ' +
      'Bila macet, kirim foto layar ke <a href="https://wa.me/6281196939694?text=' + encodeURIComponent('Assalamualaikum Admin, saya ingin bertanya cara memindahkan nilai Daftar Nilai Digital ke e-Rapor.') + '" target="_blank" rel="noopener">💬 Admin</a>. ' +
      'Panduan bergambar: <a href="Panduan-Daftar-Nilai-Digital-8-Des-2026.pdf" target="_blank" rel="noopener">📘 Buku Panduan (PDF)</a>.</p>' +
      '<button type="button" class="btn ghost ke-tutup" data-ke-tutup="1">Tutup</button></div>';
  }

  function buka() {
    gaya();
    let d = $('#ke-erapor');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'ke-erapor'; d.className = 'profil'; d.setAttribute('aria-labelledby', 'ke-erapor-judul');
      document.body.appendChild(d);
      d.addEventListener('click', (ev) => {
        if (ev.target === d || (ev.target.closest && ev.target.closest('[data-ke-tutup]'))) { d.close(); return; }
        const b = ev.target.closest && ev.target.closest('[data-ke-buka]');
        if (b) { d.close(); const t = document.getElementById(b.dataset.keBuka); if (t) t.click(); }
      });
    }
    d.innerHTML = isiPanel();
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }

  function tombol() {
    let b = $('#ke-erapor-btn');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'ke-erapor-btn'; b.className = 'ke-erapor-btn';
      b.textContent = '🔗 Cara memindahkan ke e-Rapor';
      b.title = 'Urutan menyalin TP, nilai, ekskul, kokurikuler, dan ketidakhadiran ke e-Rapor';
      b.addEventListener('click', buka);
    }
    return b;
  }
  // Meja Guru: sebaris dengan tombol 🔠 / 🙋 (baris itu dibuat ulang oleh jalur-guru.js); Beranda Sekolah: baris sendiri di bawah kartu menu.
  function letakkan() {
    const menu = $('#v-beranda .menu'); if (!menu) return;
    gaya();
    const b = tombol(), jg = $('#jg-bawah');
    if (jg && !jg.classList.contains('hidden')) {
      if (b.parentElement !== jg) jg.appendChild(b);
      const lama = $('#ke-erapor-baris'); if (lama && !lama.classList.contains('hidden')) lama.classList.add('hidden');
      return;
    }
    let baris = $('#ke-erapor-baris');
    if (!baris) { baris = document.createElement('div'); baris.id = 'ke-erapor-baris'; menu.insertAdjacentElement('afterend', baris); }
    if (baris.classList.contains('hidden')) baris.classList.remove('hidden');
    if (b.parentElement !== baris) baris.appendChild(b);
  }
  let antre = 0;
  function mulai() {
    letakkan();
    const v = $('#v-beranda'); if (!v) return;
    new MutationObserver(() => { if (antre) return; antre = requestAnimationFrame(() => { antre = 0; letakkan(); }); })
      .observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  window.KE_ERAPOR = { buka };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
