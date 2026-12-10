/* Survei warga sekolah di langkah 2 (khusus akun; keputusan pemilik 10 Des 2026).
   Kepala sekolah membuat tautan, membagikannya lewat WA (murid, orang tua, guru), lalu rekap masuk sendiri:
   centang "Data lain" terisi, butir < 60% ditandai perlu perhatian, temuan bisa dipakai di langkah 4 dan masuk RKT (Word).
   Yang disimpan ke dokumen RKT hanya angka rekap (S.survei), tanpa saran tertulis. Saran hanya tampil di panel ini. */
(function () {
'use strict';
const SB = window.SURVEI_BUTIR, R = window.RKT;
if (!SB || !R) return;
const $ = (s, el) => (el || document).querySelector(s);
const esc = R.esc;
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const tgl = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
const PERAN = ['murid', 'ortu', 'guru'];
const SUMBER = { murid: 'murid', ortu: 'ortu', guru: 'refleksi' };   // kunci centang "Data lain" di langkah 2
const JAWAB_BAIK = { murid: '"Sering"', ortu: '"Setuju" atau "Sangat setuju"', guru: '"Sering / rutin"' };
const NAMA_KEL = { murid: 'murid', ortu: 'orang tua', guru: 'guru' };

let data = null, memuat = false, pesanPanel = '';
const pilih = { tempat: 'rumah', klsMurid: '', klsOrtu: '' };

const akun = () => window.RKT_AKUN && RKT_AKUN.aktif && RKT_AKUN.dok ? RKT_AKUN.dok : null;
const bolehAtur = () => { const d = akun(); return !!d && (d.peran === 'pemilik' || d.peran === 'penyusun'); };
const namaSekolah = () => { const d = akun(), S = R.S(); return (d && d.nama) || (S.identitas && S.identitas.sekolah) || 'sekolah kami'; };
const dasar = () => new URL('isi/', location.href.split('?')[0].split('#')[0]).href;

function tautan(peran) {
  const u = dasar() + '?k=' + data.survei.kode + '&u=' + peran;
  if (peran === 'murid') return u + (pilih.klsMurid ? '&kls=' + pilih.klsMurid : '') + (pilih.tempat === 'sekolah' ? '&di=sekolah' : '');
  if (peran === 'ortu') return u + (pilih.klsOrtu ? '&kls=' + pilih.klsOrtu : '');
  return u;
}

function pesanWa(peran) {
  const n = namaSekolah(), t = tautan(peran), batas = tgl(data.survei.sampai);
  if (peran === 'murid' && pilih.tempat === 'sekolah') return `Bapak/Ibu guru kelas ${pilih.klsMurid || '4–6'}, mohon bantu murid mengisi survei suasana belajar (±3 menit per murid) di sela pembelajaran, memakai HP atau laptop sekolah:
👉 ${t}

Satu perangkat bisa dipakai bergantian: setelah satu murid selesai, klik "Giliran teman berikutnya".
Mohon guru tidak ikut membaca jawaban murid, cukup membantu membuka tautan dan membacakan pertanyaan bila perlu. Tanpa nama.
📅 Batas: ${batas}. Terima kasih.`;
  if (peran === 'murid') return `Assalamualaikum, Bapak/Ibu orang tua murid kelas ${pilih.klsMurid || '4–6'} ${n} yang kami hormati.

Sekolah sedang menyusun Rencana Kerja Tahun depan. Kami ingin mendengar pendapat ananda tentang suasana belajar di sekolah.

Mohon ananda mengisi survei singkat ini (±3 menit, 11 pertanyaan dengan contoh) memakai HP Bapak/Ibu:
👉 ${t}

🙏 Biarkan ananda menjawab sendiri, sesuai yang ia rasakan. Bapak/Ibu boleh membacakan pertanyaannya.
🔒 Tanpa nama, jawaban tidak bisa dilacak ke anak.
📅 Batas pengisian: ${batas}.

Terima kasih atas bantuan Bapak/Ibu.
Kepala ${n}`;
  if (peran === 'ortu') return `Assalamualaikum, Bapak/Ibu orang tua murid ${pilih.klsOrtu ? 'kelas ' + pilih.klsOrtu + ' ' : ''}${n}.

Untuk menyusun Rencana Kerja Tahun depan, sekolah memohon pendapat Bapak/Ibu tentang layanan sekolah dan kerja sama sekolah dengan keluarga.

Isi di sini (±3 menit, cukup memilih jawaban):
👉 ${t}

🔒 Tanpa nama. Jawaban hanya dilihat dalam bentuk rekap.
📅 Batas pengisian: ${batas}.

Pendapat Bapak/Ibu sangat berarti bagi kemajuan anak-anak kita. Terima kasih.
Kepala ${n}`;
  return `Bapak/Ibu guru ${n} yang saya hormati,

Sebagai bahan refleksi dan penyusunan RKT, mohon kesediaannya mengisi refleksi pembelajaran (±3 menit, 10 pertanyaan pilihan):
👉 ${t}

🔒 Tanpa nama. Hasilnya dibahas bersama sebagai bahan perbaikan, bukan penilaian perorangan.
📅 Batas: ${batas}.

Terima kasih atas kerja samanya.`;
}

function pesanPengingat() {
  const r = data.rekap || {}, n = (p) => (r[p] ? r[p].n : 0);
  return `Pengingat 🙏 Survei ${namaSekolah()} ditutup ${tgl(data.survei.sampai)}. Sampai hari ini sudah ${n('murid')} murid, ${n('ortu')} orang tua, dan ${n('guru')} guru yang mengisi. Bagi yang belum, mohon luangkan 3 menit:
• Murid: ${tautan('murid')}
• Orang tua: ${tautan('ortu')}
• Guru: ${tautan('guru')}

Terima kasih.`;
}

/* ---------- rekap untuk dokumen ---------- */
function rekamRekap() {
  const S = R.S(); if (!data || !data.rekap || S.demo || !R.bolehAcc()) return;
  const ringkas = {};
  PERAN.forEach((p) => { const x = data.rekap[p] || { n: 0 }; ringkas[p] = { n: x.n, tampil: !!x.tampil, butir: {} }; if (x.tampil) Object.keys(x.butir).forEach((k) => { ringkas[p].butir[k] = x.butir[k].persen; }); });
  const lama = JSON.stringify(S.survei && S.survei.rekap), baru = JSON.stringify(ringkas);
  let ubah = lama !== baru;
  S.survei = { diambil: new Date().toISOString(), sampai: data.survei ? data.survei.sampai : '', rekap: ringkas };
  PERAN.forEach((p) => { if (ringkas[p].tampil && !S.identifikasi.sumber[SUMBER[p]]) { S.identifikasi.sumber[SUMBER[p]] = true; ubah = true; const c = document.querySelector(`[data-sumber="${SUMBER[p]}"]`); if (c) c.checked = true; } });
  if (ubah) R.simpan();
}

// Kalimat temuan siap pakai untuk butir < 60%. kode: kode indikator prioritas (mis. 'D.4' atau 'D.4.4') untuk mendahulukan yang sesuai.
function temuan(kode) {
  const S = R.S(), rk = S.survei && S.survei.rekap; if (!rk) return [];
  const semua = [];
  PERAN.forEach((p) => {
    const x = rk[p]; if (!x || !x.tampil) return;
    SB.BUTIR[p].butir.forEach((b) => {
      const v = x.butir[b.k]; if (v === null || v === undefined || v >= SB.PERHATIAN) return;
      const jb = b.balik ? '"Jarang / tidak pernah"' : JAWAB_BAIK[p];
      semua.push({ ind: b.ind, p, teks: `Umpan balik ${NAMA_KEL[p]} (${x.n} pengisi): pada butir "${b.t.replace(/\.$/, '')}"${b.ind ? ' (' + b.ind + ')' : ''}, baru ${v}% ${NAMA_KEL[p]} menjawab ${jb}.` });
    });
  });
  const kd = (kode || []).filter(Boolean);
  const cocok = semua.filter((t) => t.ind && kd.some((k) => t.ind.indexOf(k) === 0 || k.indexOf(t.ind) === 0));
  return (cocok.length ? cocok : semua).map((t) => t.teks);
}

// Baris tabel untuk RKT (Word): [kelompok, butir, indikator, % baik, keterangan]
function barisWord() {
  const S = R.S(), rk = S.survei && S.survei.rekap, hasil = []; if (!rk) return hasil;
  PERAN.forEach((p) => { const x = rk[p]; if (!x || !x.tampil) return;
    SB.BUTIR[p].butir.forEach((b) => { const v = x.butir[b.k]; if (v === null || v === undefined) return;
      hasil.push([SB.BUTIR[p].judul + ' (' + x.n + ')', b.t, b.ind || '–', v + '%', v < SB.PERHATIAN ? 'Perlu perhatian' : 'Baik']); }); });
  return hasil;
}
window.RKT_SURVEI = { temuan, barisWord, BUTIR: SB };

/* ---------- tampilan ---------- */
function rekapHtml() {
  const r = data && data.rekap; if (!r) return '';
  const n = PERAN.reduce((s, p) => s + (r[p] ? r[p].n : 0), 0);
  if (!n) return '<p class="kecil">Belum ada yang mengisi. Hasil akan muncul di sini.</p>';
  return '<h4>Hasil survei sekolah</h4>' + PERAN.map((p) => {
    const x = r[p] || { n: 0 }, D = SB.BUTIR[p];
    if (!x.tampil) return `<p><b>${D.judul}:</b> ${x.n} pengisi. <span class="kecil">Hasil tampil setelah minimal ${SB.AMBANG} pengisi, agar jawaban tidak bisa ditebak orangnya.</span></p>`;
    const baris = D.butir.map((b) => { const o = x.butir[b.k] || {}, v = o.persen; const kurang = v !== null && v !== undefined && v < SB.PERHATIAN;
      return `<tr class="${kurang ? 'sv-kurang' : ''}"><td>${esc(b.t)}${b.balik ? ' <small>(baik bila jarang)</small>' : ''}</td><td>${esc(b.ind || '–')}</td><td class="rp">${v === null || v === undefined ? '–' : v + '%'}</td><td>${kurang ? '⚠️ Perlu perhatian' : '✓'}</td></tr>`; }).join('');
    const kelas = Object.keys(x.kelas || {}).sort().map((k) => `kelas ${k}: ${x.kelas[k]}`).join(', ');
    return R.lipat(`<b>${D.judul}</b>: ${x.n} pengisi${kelas ? ' (' + esc(kelas) + ')' : ''} · ${D.butir.filter((b) => (x.butir[b.k] || {}).persen < SB.PERHATIAN).length} butir perlu perhatian`,
      `<p class="kecil">Persentase = pengisi yang menjawab ${JAWAB_BAIK[p]}${p === 'murid' ? ' (untuk butir diejek atau dihukum: yang menjawab "Jarang / tidak pernah")' : ''}. Di bawah ${SB.PERHATIAN}% ditandai perlu perhatian.</p>
      <div class="gulir"><table><tr><th>Butir</th><th>Indikator</th><th>Jawaban baik</th><th></th></tr>${baris}</table></div>
      ${x.saran && x.saran.length ? `<h4>${p === 'guru' ? 'Kebutuhan guru' : 'Saran orang tua'} (${x.saran.length})</h4><ul class="sv-saran">${x.saran.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="kecil">Saran tertulis hanya tampil di sini: tidak masuk dokumen dan tidak dikirim ke AI.</p>` : ''}`);
  }).join('') + (bolehAtur() ? '<p class="kecil">✓ Centang "Data lain" di atas terisi sendiri untuk kelompok yang pengisinya sudah cukup. Temuan yang perlu perhatian bisa dipakai di langkah 4 (tombol <b>📣 Pakai temuan survei</b> pada kotak bukti) dan masuk ke RKT (Word).</p>' : '');
}

function kartuHtml(p) {
  const D = SB.BUTIR[p], x = (data.rekap && data.rekap[p]) || { n: 0 };
  const kls = p === 'murid' ? `<label>Kelas <select data-sv-kls="murid"><option value="">4–6 (semua)</option>${['4', '5', '6'].map((k) => `<option ${pilih.klsMurid === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>`
    : p === 'ortu' ? `<label>Kelas <select data-sv-kls="ortu"><option value="">Semua kelas</option>${['1', '2', '3', '4', '5', '6'].map((k) => `<option ${pilih.klsOrtu === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : '';
  const tempat = p === 'murid' ? `<div class="sv-tempat" role="radiogroup" aria-label="Murid mengisi di mana">
      <label><input type="radio" name="sv-tempat" value="rumah" ${pilih.tempat === 'rumah' ? 'checked' : ''}> 🏠 Di rumah, HP orang tua <small>(kirim ke grup orang tua)</small></label>
      <label><input type="radio" name="sv-tempat" value="sekolah" ${pilih.tempat === 'sekolah' ? 'checked' : ''}> 🏫 Di sekolah, HP/laptop sekolah bergantian <small>(kirim ke grup guru)</small></label></div>` : '';
  return `<div class="sv-kartu" data-sv="${p}">
    <h5>${p === 'murid' ? '🧒' : p === 'ortu' ? '👪' : '👩‍🏫'} ${D.judul} <span class="sv-n">${x.n} sudah mengisi</span></h5>
    <p class="kecil">Untuk ${esc(D.untuk)} · ${D.butir.length} pertanyaan${D.saran ? ' + saran' : ''}</p>
    ${tempat}${kls ? `<div class="sv-kls">${kls}</div>` : ''}
    <label class="sv-label">Tautan</label><input type="text" readonly class="sv-tautan" value="${esc(tautan(p))}">
    <label class="sv-label">Pesan WA siap kirim <small>(boleh diubah)</small></label><textarea class="sv-pesan" rows="7">${esc(pesanWa(p))}</textarea>
    <div class="sv-tombol"><a class="btn kecil sv-wa" href="https://wa.me/?text=${encodeURIComponent(pesanWa(p))}" target="_blank" rel="noopener">💬 Kirim ke WA</a>
      <button type="button" class="btn ghost kecil" data-sv-salin="pesan">📋 Salin pesan</button>
      <button type="button" class="btn ghost kecil" data-sv-salin="tautan">🔗 Salin tautan</button>
      <button type="button" class="btn ghost kecil" data-sv-qr>▦ Kode QR</button></div>
    <div class="sv-qr" hidden></div>
  </div>`;
}

function gambar() {
  const el = $('#survei-panel'); if (!el) return;
  const S = R.S();
  if (!S.data) { el.innerHTML = ''; return; }
  const d = akun();
  if (!d || S.demo) {
    el.innerHTML = `<div class="sv-panel sv-ajak"><h4>📣 Survei warga sekolah: tinggal bagikan, hasil masuk sendiri</h4>
      <p>Murid, orang tua, dan guru mengisi lewat tautan WhatsApp (±3 menit, tanpa nama, tanpa mengetik). Hasilnya langsung masuk ke langkah ini: centang di atas terisi sendiri dan butir yang lemah ditandai.</p>
      <p class="kecil">${S.demo ? 'Tidak tersedia pada data contoh.' : 'Fitur ini memakai <b>akun</b> (gratis), karena hasil survei disimpan per sekolah.'}</p>
      ${!S.demo && window.RKT_AKUN && document.querySelector('[data-akun-pilih]') ? '<button type="button" class="btn ghost kecil" data-sv-akun>☁️ Masuk / buat akun untuk memakai survei</button>' : ''}</div>`;
    return;
  }
  if (!data) {
    el.innerHTML = `<div class="sv-panel"><h4>📣 Survei warga sekolah</h4><p class="kecil">${memuat ? 'Memuat hasil survei…' : esc(pesanPanel || '')}</p>${!memuat ? '<button type="button" class="btn ghost kecil" data-sv-segar>↻ Muat ulang</button>' : ''}</div>`;
    if (!memuat && !pesanPanel) segar();
    return;
  }
  const sv = data.survei, buka = sv && sv.status === 'buka';
  let isi;
  if (!sv) {
    isi = bolehAtur()
      ? `<p>Kumpulkan umpan balik <b>murid</b>, <b>orang tua</b>, dan <b>guru</b> tanpa mengetik: buat tautan, kirim lewat WA, dan hasilnya masuk ke sini sendiri.</p>
         <ul class="kecil"><li>Tanpa nama, NISN, atau nomor HP. Hasil tampil setelah minimal ${SB.AMBANG} pengisi per kelompok.</li><li>Masa pengisian 7 hari (bisa ditutup lebih awal atau dibuat tautan baru).</li></ul>
         <button type="button" class="btn" data-sv-buat>📣 Buat tautan survei</button>`
      : '<p class="kecil">Sekolah ini belum membuat survei. Pemilik atau penyusun sekolah bisa membuatnya.</p>';
  } else {
    isi = `<p class="sv-status ${buka ? 'buka' : 'tutup'}">${buka ? '🟢 Survei terbuka sampai <b>' + esc(tgl(sv.sampai)) + '</b>' : '⚪ Survei sudah ditutup'} · kode <b>${esc(sv.kode)}</b></p>
      ${buka && bolehAtur() ? `<div class="sv-kisi">${PERAN.map(kartuHtml).join('')}</div>
        <details class="lipat sv-ingat"><summary><span class="bk">▸ Lihat</span><span class="tt">▾ Sembunyikan</span> <b>🔔 Pesan pengingat</b> (kirim 2 hari sebelum batas)</summary><div class="lipat-isi">
          <textarea class="sv-pesan" rows="8">${esc(pesanPengingat())}</textarea>
          <div class="sv-tombol"><a class="btn kecil sv-wa" href="https://wa.me/?text=${encodeURIComponent(pesanPengingat())}" target="_blank" rel="noopener">💬 Kirim ke WA</a><button type="button" class="btn ghost kecil" data-sv-salin="pesan">📋 Salin pesan</button></div></div></details>` : ''}
      ${rekapHtml()}
      <div class="sv-tombol sv-aksi"><button type="button" class="btn ghost kecil" data-sv-segar>↻ Perbarui hasil</button>
        ${bolehAtur() ? (buka ? '<button type="button" class="btn ghost kecil" data-sv-tutup>Tutup survei</button>' : '') + '<button type="button" class="btn ghost kecil" data-sv-baru>Buat tautan baru (7 hari)</button>' : ''}</div>
      <p class="kecil">Hasil semua tautan pada tahun ajaran ini digabung. Tautan lama otomatis mati saat tautan baru dibuat.</p>`;
  }
  el.innerHTML = `<div class="sv-panel"><h4>📣 Survei warga sekolah</h4>${pesanPanel ? `<p class="pesan">${esc(pesanPanel)}</p>` : ''}${isi}</div>`;
}

async function segar() {
  const d = akun(); if (!d) return;
  memuat = true; pesanPanel = ''; gambar();
  const r = await RKT_AKUN.api('surveiRekap', { npsn: d.npsn, ta: d.ta });
  memuat = false;
  if (!r.ok) { pesanPanel = r.pesan || 'Hasil survei belum bisa dimuat.'; data = null; gambar(); return; }
  data = { survei: r.survei, rekap: r.rekap };
  rekamRekap(); gambar();
}

async function atur(aksi, isi, konfirmasi) {
  const d = akun(); if (!d) return;
  if (konfirmasi && !confirm(konfirmasi)) return;
  pesanPanel = 'Memproses…'; gambar();
  const r = await RKT_AKUN.api(aksi, Object.assign({ npsn: d.npsn, ta: d.ta }, isi || {}));
  pesanPanel = r.ok ? '' : (r.pesan || 'Belum berhasil. Coba lagi.');
  if (r.ok) await segar(); else gambar();
}

function perbaruiKartu(kartu) {
  const p = kartu.dataset.sv, teks = pesanWa(p);
  $('.sv-tautan', kartu).value = tautan(p);
  $('.sv-pesan', kartu).value = teks;
  $('.sv-wa', kartu).href = 'https://wa.me/?text=' + encodeURIComponent(teks);
  const qr = $('.sv-qr', kartu); if (!qr.hidden) buatQr(qr, tautan(p));
}

async function salin(teks, tombol) {
  let ok = false;
  try { await navigator.clipboard.writeText(teks); ok = true; } catch (e) {
    const t = document.createElement('textarea'); t.value = teks; document.body.appendChild(t); t.select();
    try { ok = document.execCommand('copy'); } catch (x) { ok = false; } t.remove();
  }
  const asli = tombol.dataset.asli || tombol.textContent; tombol.dataset.asli = asli;
  tombol.textContent = ok ? '✓ Tersalin' : 'Salin manual'; setTimeout(() => { tombol.textContent = asli; }, 1800);
}

let qrSiap = null;
function muatQr() {
  if (window.qrcode) return Promise.resolve();
  if (!qrSiap) qrSiap = new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = ok; s.onerror = gagal; document.head.appendChild(s); });
  return qrSiap;
}
async function buatQr(el, teks) {
  try { await muatQr(); } catch (e) { el.innerHTML = '<p class="kecil">Kode QR belum bisa dimuat. Periksa internet.</p>'; return; }
  const q = window.qrcode(0, 'M'); q.addData(teks); q.make();
  el.innerHTML = q.createImgTag(5, 8) + '<p class="kecil">Tayangkan atau cetak; pengisi cukup memindai dengan kamera HP. Klik kanan gambar untuk menyimpan.</p>';
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-sv-buat],[data-sv-segar],[data-sv-tutup],[data-sv-baru],[data-sv-salin],[data-sv-qr],[data-sv-akun]'); if (!t) return;
  if (t.hasAttribute('data-sv-akun')) { const b = document.querySelector('[data-akun-pilih]'); if (b) b.click(); return; }
  if (t.hasAttribute('data-sv-buat')) return atur('surveiBuat', { hari: 7 });
  if (t.hasAttribute('data-sv-segar')) return segar();
  if (t.hasAttribute('data-sv-tutup')) return atur('surveiTutup', {}, 'Tutup survei sekarang? Tautan tidak bisa diisi lagi. Hasil yang sudah masuk tetap tersimpan.');
  if (t.hasAttribute('data-sv-baru')) return atur('surveiBuat', { hari: 7, baru: true }, 'Buat tautan baru? Tautan lama langsung mati, jadi pesan WA perlu dikirim ulang. Hasil yang sudah masuk tetap dihitung.');
  const wadah = t.closest('.sv-kartu, .sv-ingat');
  if (t.dataset.svSalin === 'pesan') return salin($('.sv-pesan', wadah).value, t);
  if (t.dataset.svSalin === 'tautan') return salin($('.sv-tautan', wadah).value, t);
  if (t.hasAttribute('data-sv-qr')) { const q = $('.sv-qr', wadah); q.hidden = !q.hidden; if (!q.hidden) buatQr(q, $('.sv-tautan', wadah).value); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'sv-tempat') { pilih.tempat = t.value; perbaruiKartu(t.closest('.sv-kartu')); return; }
  if (t.dataset && t.dataset.svKls) { if (t.dataset.svKls === 'murid') pilih.klsMurid = t.value; else pilih.klsOrtu = t.value; perbaruiKartu(t.closest('.sv-kartu')); }
});
// Pesan yang diubah tangan tetap terkirim apa adanya lewat tombol WA
document.addEventListener('input', (e) => {
  if (!e.target.classList || !e.target.classList.contains('sv-pesan')) return;
  const w = e.target.closest('.sv-kartu, .sv-ingat'), a = w && $('.sv-wa', w); if (a) a.href = 'https://wa.me/?text=' + encodeURIComponent(e.target.value);
});
document.addEventListener('rkt-digambar', gambar);
gambar();
})();
