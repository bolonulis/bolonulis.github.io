/* Piagam hasil Try Out bersama (ujian serentak) dan pengumumannya di dasbor guru.
 * Siswa hanya dapat membuka piagam setelah guru merilisnya (aksi server 'piagam' / 'rilisPiagam').
 * Animasi berkilau mati sendiri bila perangkat memakai pengaturan "kurangi gerakan". Butuh tka.js (TKA.api, TKA.esc, TKA.angka). */
(function () {
  'use strict';
  const CSS = `
.pgm-wadah{margin:14px 0}
.pgm{position:relative;overflow:hidden;max-width:620px;margin:0 auto;border-radius:18px;padding:26px 22px 20px;text-align:center;color:#3b2a06;
  background:radial-gradient(circle at 50% 0%,#fffdf3 0%,#fff6d8 55%,#fde9b0 100%);border:3px solid #d4a017;box-shadow:0 0 0 6px #fff8e1,0 0 0 8px #e9c46a,0 12px 30px rgba(146,104,0,.25)}
.pgm::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.75) 50%,transparent 58%);transform:translateX(-60%);animation:pgm-kilau 3.6s ease-in-out infinite;pointer-events:none}
.pgm .pita{display:inline-block;background:linear-gradient(90deg,#b45309,#d97706,#b45309);color:#fff;font-weight:900;letter-spacing:.12em;font-size:13px;border-radius:99px;padding:5px 16px;box-shadow:0 2px 0 #7c3a03}
.pgm .medali{font-size:64px;line-height:1;margin:14px 0 6px;display:inline-block;filter:drop-shadow(0 4px 6px rgba(146,104,0,.35));animation:pgm-lompat 2.2s ease-in-out infinite}
.pgm .predikat{font-weight:900;font-size:20px;color:#92400e;margin:0 0 4px}
.pgm .diberikan{font-size:13px;margin:8px 0 2px;color:#6b4e16}
.pgm .nama{font-family:Georgia,'Times New Roman',serif;font-size:clamp(24px,6vw,36px);font-weight:700;color:#1e3a5f;margin:2px 0 6px;word-break:break-word}
.pgm .ket{font-size:14px;line-height:1.55;margin:6px auto 0;max-width:480px}
.pgm .nilai{display:inline-block;margin-top:10px;font-weight:900;font-size:18px;background:#fff;border:2px solid #e9c46a;border-radius:12px;padding:4px 14px;color:#1e3a5f}
.pgm .kaki{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:16px;font-size:12px;color:#6b4e16;border-top:1px dashed #d4a017;padding-top:8px}
.pgm .bintang{position:absolute;color:#f5b301;font-size:16px;animation:pgm-kelip 2.4s ease-in-out infinite;pointer-events:none}
.pgm-aksi{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.pgm-aksi button{border:0;border-radius:12px;padding:10px 16px;font-weight:800;font-size:14px;cursor:pointer;background:#d97706;color:#fff}
.pgm-aksi button.ghost{background:#fff;color:#92400e;border:2px solid #e9c46a}
.pgm-tunggu{background:#fffbeb;border:2px dashed #e9c46a;border-radius:14px;padding:14px;font-size:14px;line-height:1.5;color:#6b4e16;text-align:center}
.pgm-tunggu button{margin-top:8px;border:2px solid #e9c46a;background:#fff;color:#92400e;border-radius:10px;padding:7px 14px;font-weight:800;cursor:pointer}
.pgm-umum{position:relative;border:2px solid #f6d77a;background:linear-gradient(135deg,#fffbeb,#fff7ed)}
.pgm-umum .tutup-k{position:absolute;top:10px;right:12px;border:0;background:transparent;font-size:18px;color:#94a3b8;cursor:pointer}
.pgm-umum h2 .kilap{display:inline-block;animation:pgm-lompat 2.2s ease-in-out infinite}
@keyframes pgm-kilau{0%,20%{transform:translateX(-60%)}60%,100%{transform:translateX(60%)}}
@keyframes pgm-lompat{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-6px) rotate(-6deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-3px) rotate(5deg)}}
@keyframes pgm-kelip{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}
@media (prefers-reduced-motion:reduce){.pgm::after,.pgm .medali,.pgm .bintang,.pgm-umum h2 .kilap{animation:none}.pgm::after{display:none}.pgm .bintang{opacity:.7}}
@media print{.pgm-aksi,.pgm-tunggu button{display:none}.pgm::after{display:none}}`;
  function pasangCss() {
    if (document.getElementById('pgm-css')) return;
    const s = document.createElement('style'); s.id = 'pgm-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const esc = s => (window.TKA && TKA.esc ? TKA.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]));
  const angka = n => (window.TKA && TKA.angka ? TKA.angka(n) : String(Math.round(n * 100) / 100).replace('.', ','));

  /** Predikat dibuat menyemangati: semua peserta mendapat piagam. */
  function predikat(nilai) {
    if (nilai >= 85) return { medali: '🥇', nama: 'Bintang Emas', warna: '#b7791f', kalimat: 'atas prestasi yang sangat membanggakan' };
    if (nilai >= 70) return { medali: '🥈', nama: 'Bintang Perak', warna: '#64748b', kalimat: 'atas hasil yang sangat baik' };
    if (nilai >= 55) return { medali: '🥉', nama: 'Bintang Perunggu', warna: '#a0522d', kalimat: 'atas hasil yang baik dan usaha yang sungguh-sungguh' };
    return { medali: '🎖️', nama: 'Pejuang Tangguh', warna: '#1e3a5f', kalimat: 'atas semangat dan keberaniannya berlatih' };
  }
  const tanggal = t => new Date(t || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const judulTO = d => d.judul || 'Try Out TKA';

  function htmlPiagam(d) {
    const p = predikat(d.nilai);
    const bintang = [[6, 8], [88, 10], [4, 62], [92, 58], [14, 88], [82, 86], [50, 4]].map(([x, y], i) =>
      '<span class="bintang" aria-hidden="true" style="left:' + x + '%;top:' + y + '%;animation-delay:' + (i * 0.35).toFixed(2) + 's">✦</span>').join('');
    return '<div class="pgm" role="img" aria-label="Piagam ' + esc(p.nama) + ' untuk ' + esc(d.nama) + '">' + bintang +
      '<span class="pita">PIAGAM PENGHARGAAN</span><br><span class="medali" aria-hidden="true">' + p.medali + '</span>' +
      '<p class="predikat" style="color:' + p.warna + '">' + esc(p.nama) + '</p>' +
      '<p class="diberikan">diberikan kepada</p><p class="nama">' + esc(d.nama) + '</p>' +
      '<p class="ket">' + esc(p.kalimat.charAt(0).toUpperCase() + p.kalimat.slice(1)) + ' dalam <b>Try Out Bersama TKA</b><br>' + esc(judulTO(d)) + '</p>' +
      '<span class="nilai">Nilai ' + esc(angka(d.nilai)) + '</span>' +
      '<div class="kaki"><span>' + esc([d.kelas, d.sekolah].filter(Boolean).join(' · ')) + '</span><span>' + esc(tanggal(d.tanggal)) + '</span><span>' + (d.guru ? 'Guru: ' + esc(d.guru) : '') + '</span></div></div>';
  }

  /** Gambar PNG piagam (tanpa animasi) untuk diunduh, dicetak, atau dikirim ke orang tua. */
  function gambarPng(d) {
    const W = 1600, H = 1130, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), p = predikat(d.nilai), tengah = W / 2;
    const lat = g.createRadialGradient(tengah, 0, 80, tengah, H * 0.4, W * 0.8);
    lat.addColorStop(0, '#fffdf3'); lat.addColorStop(0.55, '#fff6d8'); lat.addColorStop(1, '#fde9b0');
    g.fillStyle = lat; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d4a017'; g.lineWidth = 14; g.strokeRect(30, 30, W - 60, H - 60);
    g.strokeStyle = '#e9c46a'; g.lineWidth = 4; g.strokeRect(58, 58, W - 116, H - 116);
    g.fillStyle = '#f5b301'; g.font = '40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[96, 96], [W - 96, 96], [96, H - 96], [W - 96, H - 96]].forEach(([x, y]) => g.fillText('✦', x, y));
    // pita judul
    g.fillStyle = '#c2620a'; const pw = 620, ph = 70;
    g.beginPath(); g.roundRect ? g.roundRect(tengah - pw / 2, 110, pw, ph, 35) : g.rect(tengah - pw / 2, 110, pw, ph); g.fill();
    g.fillStyle = '#fff'; g.font = '900 38px Arial, sans-serif'; g.fillText('PIAGAM PENGHARGAAN', tengah, 147);
    g.font = '150px serif'; g.fillText(p.medali, tengah, 300);
    g.fillStyle = p.warna; g.font = '900 52px Arial, sans-serif'; g.fillText(p.nama, tengah, 420);
    g.fillStyle = '#6b4e16'; g.font = '32px Arial, sans-serif'; g.fillText('diberikan kepada', tengah, 490);
    g.fillStyle = '#1e3a5f'; let uk = 84; g.font = 'bold ' + uk + 'px Georgia, serif';
    while (g.measureText(d.nama).width > W - 260 && uk > 40) { uk -= 4; g.font = 'bold ' + uk + 'px Georgia, serif'; }
    g.fillText(d.nama, tengah, 575);
    g.strokeStyle = '#d4a017'; g.lineWidth = 3; g.beginPath(); g.moveTo(tengah - 420, 630); g.lineTo(tengah + 420, 630); g.stroke();
    g.fillStyle = '#3b2a06'; g.font = '34px Arial, sans-serif';
    g.fillText(p.kalimat.charAt(0).toUpperCase() + p.kalimat.slice(1) + ' dalam Try Out Bersama TKA', tengah, 690);
    g.font = 'bold 36px Arial, sans-serif'; g.fillText(judulTO(d), tengah, 742);
    g.fillStyle = '#fff'; g.strokeStyle = '#e9c46a'; g.lineWidth = 4; g.beginPath();
    g.roundRect ? g.roundRect(tengah - 170, 790, 340, 76, 18) : g.rect(tengah - 170, 790, 340, 76); g.fill(); g.stroke();
    g.fillStyle = '#1e3a5f'; g.font = '900 44px Arial, sans-serif'; g.fillText('Nilai ' + angka(d.nilai), tengah, 830);
    g.fillStyle = '#6b4e16'; g.font = '28px Arial, sans-serif';
    g.textAlign = 'left'; g.fillText([d.kelas, d.sekolah].filter(Boolean).join(' · '), 130, 945);
    g.textAlign = 'right'; g.fillText(tanggal(d.tanggal), W - 130, 945);
    if (d.guru) { g.textAlign = 'right'; g.fillText('Guru: ' + d.guru, W - 130, 990); }
    g.textAlign = 'left'; g.fillText('Try Out TKA · Bolo Nulis', 130, 990);
    return c;
  }
  function unduhPng(d) {
    const nama = 'Piagam-TryOut-' + String(d.nama || 'siswa').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
    gambarPng(d).toBlob(b => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }, 'image/png');
  }

  /** Kotak piagam di halaman siswa: menanyakan server, menampilkan piagam bila sudah dirilis guru. */
  async function cek(el, id, nama) {
    pasangCss();
    el.className = 'pgm-wadah'; el.hidden = false;
    el.innerHTML = '<div class="pgm-tunggu">🎖️ Memeriksa piagammu…</div>';
    let r;
    try { r = await TKA.api({ aksi: 'piagam', id, nama }); } catch (e) { r = { ok: false }; }
    if (r && r.ok && r.rilis) {
      el.innerHTML = htmlPiagam(r) + '<div class="pgm-aksi"><button type="button" data-unduh>⬇️ Unduh piagam (gambar)</button></div>' +
        '<p style="text-align:center;font-size:13px;color:#6b4e16;margin:8px 0 0">Selamat! Simpan piagam ini dan tunjukkan kepada orang tuamu. 🎉</p>';
      el.querySelector('[data-unduh]').onclick = () => unduhPng(r);
      return r;
    }
    el.innerHTML = '<div class="pgm-tunggu">🎖️ <b>Piagam Try Out</b><br>' +
      esc(r && r.ok === false && r.pesan ? r.pesan : 'Piagammu akan muncul di sini setelah gurumu merilisnya. Buka lagi tautan ujian ini nanti, ya.') +
      '<br><button type="button" data-ulang>🔄 Cek lagi</button></div>';
    el.querySelector('[data-ulang]').onclick = () => cek(el, id, nama);
    return r;
  }

  /** Pengumuman fitur di dasbor guru (boleh ditutup; tersimpan di perangkat). */
  function kartuUmum(el, kunciTutup, keUjian) {
    if (!el) return;
    pasangCss();
    let tutup = false; try { tutup = !!localStorage.getItem(kunciTutup); } catch (e) { tutup = false; }
    if (tutup) { el.hidden = true; return; }
    el.classList.add('pgm-umum'); el.hidden = false;
    el.innerHTML = '<button class="tutup-k" type="button" aria-label="Tutup" title="Tutup">✕</button>' +
      '<h2><span class="kilap">🎖️</span> Baru: Piagam Try Out untuk siswa, dirilis oleh Anda</h2>' +
      '<p class="sub" style="margin:0 0 8px">Setelah Try Out bersama (ujian serentak) selesai, ketuk <b>🎖️ Rilis piagam</b> di kartu Ujian Serentak. Sesudah itu setiap siswa dapat membuka dan mengunduh piagamnya sendiri dari tautan ujian yang sama. Paket baru <b>🏆 Try Out Bersama 1</b> (Matematika dan Bahasa Indonesia, 30 soal) kini tersedia untuk ujian serentak.</p>' +
      '<p style="margin:0 0 4px;font-weight:800">Mengapa piagam ini ada?</p><ul style="margin:0 0 10px;padding-left:20px;line-height:1.55">' +
      '<li><b>Menumbuhkan semangat anak.</b> Semua peserta mendapat piagam: 🥇 Bintang Emas (nilai ≥85), 🥈 Bintang Perak (≥70), 🥉 Bintang Perunggu (≥55), dan 🎖️ Pejuang Tangguh untuk yang sudah berani berusaha.</li>' +
      '<li><b>Kenang-kenangan untuk orang tua.</b> Piagam dapat diunduh sebagai gambar, dicetak, atau dikirim ke orang tua.</li>' +
      '<li><b>Anda yang menentukan waktunya.</b> Piagam baru terbuka setelah Anda merilisnya, sehingga Try Out bersama tetap jujur: tidak ada siswa yang tahu hasil temannya sebelum semua selesai.</li></ul>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-ke>🕘 Buka kartu Ujian Serentak</button></div>';
    el.querySelector('.tutup-k').onclick = () => { try { localStorage.setItem(kunciTutup, '1'); } catch (e) { /* abaikan */ } el.hidden = true; };
    el.querySelector('[data-ke]').onclick = keUjian;
  }

  window.TKA_PIAGAM = { predikat, htmlPiagam, gambarPng, unduhPng, cek, kartuUmum, pasangCss };
})();
