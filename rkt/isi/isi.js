/* Halaman isian survei warga sekolah: rkt/isi/?k=KODE&u=murid|ortu|guru[&kls=5][&di=sekolah]
   - Tanpa akun dan tanpa nama. Yang dikirim: kode survei, jenis pengisi, kelas (bila dipilih), pilihan jawaban,
     dan saran (orang tua/guru, boleh kosong). Tidak ada nama, NISN, nomor HP, atau email.
   - Satu perangkat satu isian (ditandai di perangkat), kecuali tautan murid "di sekolah" (&di=sekolah),
     karena satu HP/laptop sekolah dipakai bergantian.
   - Bila internet putus, isian disimpan di perangkat dan dikirim ulang otomatis. */
(function () {
'use strict';
const API = typeof RKT_API === 'string' ? RKT_API : '';
const SB = window.SURVEI_BUTIR;
const q = new URLSearchParams(location.search);
const KODE = String(q.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const PERAN = q.get('u');
const DI_SEKOLAH = q.get('di') === 'sekolah' && PERAN === 'murid';
const D = SB && SB.BUTIR[PERAN];
const KELAS_SAH = { murid: ['4', '5', '6'], ortu: ['1', '2', '3', '4', '5', '6'], guru: [] };
let kelas = KELAS_SAH[PERAN] && KELAS_SAH[PERAN].indexOf(q.get('kls')) >= 0 ? q.get('kls') : '';
const K_SUDAH = 'rkt-isi-sudah:' + KODE + ':' + PERAN;
const K_ANTRE = 'rkt-isi-antre';
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } } };
const tgl = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
const sapa = () => PERAN === 'murid' ? 'kamu' : 'Bapak/Ibu';

let info = null, jawab = {}, ke = 0, saran = '';

function layar(html) { $('#layar').innerHTML = html; window.scrollTo(0, 0); }
function idAcak() { const a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a); return Array.from(a, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('') + Date.now().toString(36); }

async function api(aksi, isi) {
  if (!API) return { ok: false, kode: 'JARINGAN', pesan: 'Server belum disiapkan.' };
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ aksi }, isi)) });
    const j = await r.json();
    return j && typeof j === 'object' ? j : { ok: false, kode: 'JARINGAN' };
  } catch (e) { return { ok: false, kode: 'JARINGAN' }; }
}

/* ---------- antrean kirim ulang ---------- */
function antre() { try { const a = JSON.parse(ls.get(K_ANTRE) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function simpanAntre(a) { if (a.length) ls.set(K_ANTRE, JSON.stringify(a.slice(-20))); else ls.del(K_ANTRE); }
let jalanAntre = false, jeda = 5000;
async function kirimAntre() {
  if (jalanAntre) return; jalanAntre = true;
  try {
    let a = antre();
    while (a.length) {
      const r = await api('surveiKirim', a[0]);
      if (!r.ok && r.kode === 'JARINGAN') break;
      if (!r.ok && /Terlalu sering/.test(r.pesan || '')) break;
      a = antre().filter((x) => x.id !== a[0].id); simpanAntre(a);   // terkirim, atau ditolak server (mis. survei ditutup): keluarkan
      document.dispatchEvent(new CustomEvent('isi-terkirim'));
    }
  } finally { jalanAntre = false; }
  if (antre().length) { setTimeout(kirimAntre, jeda); jeda = Math.min(jeda * 2, 60000); } else jeda = 5000;
}
window.addEventListener('online', () => { jeda = 5000; kirimAntre(); });

/* ---------- layar ---------- */
function galat(judul, isi) { layar(`<div class="kartu"><div class="ikon">🙏</div><h1>${esc(judul)}</h1><p>${isi}</p></div>`); }

function pembuka() {
  if (!DI_SEKOLAH && ls.get(K_SUDAH)) return sudahMengisi();
  const n = D.butir.length;
  layar(`<div class="kartu">
    <p class="sekolah">${esc(info.nama)}</p>
    <h1>Survei ${esc(D.judul.toLowerCase())}</h1>
    <p>${esc(D.ajakan)}</p>
    <p class="kecil">${n} pertanyaan · ±3 menit · cukup memilih jawaban${D.saran ? ', saran boleh dikosongkan' : ''}.</p>
    ${PERAN === 'murid' ? '<p class="kecil">Setiap pertanyaan ada <b>contohnya</b>. Bila ada kata yang belum dipahami, minta orang dewasa membacakan, atau tekan 🔊 <b>Bacakan</b>.</p>' : ''}
    <p class="kecil">📅 Batas pengisian: <b>${esc(tgl(info.sampai))}</b></p>
    <button type="button" class="btn" id="mulai">Mulai →</button>
  </div>`);
  $('#mulai').onclick = () => { jawab = {}; ke = 0; saran = ''; if (KELAS_SAH[PERAN].length && !kelas) pilihKelas(); else tanya(); };
}

function pilihKelas() {
  const daftar = KELAS_SAH[PERAN];
  layar(`<div class="kartu">
    <h2>${PERAN === 'murid' ? 'Kamu kelas berapa?' : 'Anak Bapak/Ibu kelas berapa?'}</h2>
    <div class="kelas">${daftar.map((k) => `<button type="button" data-kelas="${k}">${k}</button>`).join('')}</div>
    <button type="button" class="btn ghost" data-kelas="">${PERAN === 'murid' ? 'Tidak tahu' : 'Lebih dari satu anak / tidak ingin menyebut'}</button>
  </div>`);
  document.querySelectorAll('[data-kelas]').forEach((b) => { b.onclick = () => { kelas = b.dataset.kelas; tanya(); }; });
}

function bacakan(teks) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; u.rate = 0.9;
  speechSynthesis.speak(u);
}

// Butir dibalik (diejek, dihukum): "Sering" bermakna buruk, jadi wajahnya ikut dibalik.
function emoji(b, o) { if (!b.balik) return o.e; const p = D.pilihan; return p[p.length - 1 - p.indexOf(o)].e; }
function tanya() {
  const b = D.butir[ke], n = D.butir.length, dipilih = jawab[b.k];
  layar(`<div class="kartu">
    <p class="nomor">Pertanyaan ${ke + 1} dari ${n}</p>
    <div class="kemajuan"><i style="width:${Math.round(ke * 100 / n)}%"></i></div>
    <h2>${esc(b.t)}</h2>
    <div class="contoh"><b>Contohnya:</b> ${esc(b.c.replace(/^Misalnya:\s*/, ''))}</div>
    ${'speechSynthesis' in window ? '<p><button type="button" class="dengar" id="dengar">🔊 Bacakan</button></p>' : ''}
    <div class="pilih" role="group" aria-label="Pilihan jawaban">${D.pilihan.map((o) => `<button type="button" data-v="${o.v}" class="${dipilih === o.v ? 'dipilih' : ''}" aria-pressed="${dipilih === o.v}">${o.e ? `<span class="e" aria-hidden="true">${emoji(b, o)}</span>` : ''}<span>${esc(o.t)}</span></button>`).join('')}</div>
    <div class="bawah">${ke > 0 ? '<button type="button" class="btn ghost" id="mundur">← Sebelumnya</button>' : '<span></span>'}${dipilih ? '<button type="button" class="btn" id="maju">Berikutnya →</button>' : ''}</div>
  </div>`);
  const d = $('#dengar'); if (d) d.onclick = () => bacakan(b.t + '. Contohnya: ' + b.c.replace(/^Misalnya:\s*/, '') + ' Pilihan jawaban: ' + D.pilihan.map((o) => o.t).join(', ') + '.');
  document.querySelectorAll('.pilih button').forEach((x) => {
    x.onclick = () => {
      jawab[b.k] = Number(x.dataset.v);
      document.querySelectorAll('.pilih button').forEach((y) => { y.classList.toggle('dipilih', y === x); y.setAttribute('aria-pressed', y === x); });
      setTimeout(lanjut, 280);
    };
  });
  const m = $('#mundur'); if (m) m.onclick = () => { ke--; tanya(); };
  const j = $('#maju'); if (j) j.onclick = lanjut;
}
function lanjut() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (ke < D.butir.length - 1) { ke++; tanya(); return; }
  if (D.saran) isiSaran(); else kirim();
}

function isiSaran() {
  layar(`<div class="kartu">
    <p class="nomor">Langkah terakhir</p>
    <div class="kemajuan"><i style="width:100%"></i></div>
    <h2>${esc(D.saran)}</h2>
    <textarea id="saran" maxlength="300" placeholder="Tulis di sini, atau langsung klik Kirim.">${esc(saran)}</textarea>
    <p class="kecil">Paling banyak 300 huruf.</p>
    <div class="bawah"><button type="button" class="btn ghost" id="mundur">← Sebelumnya</button><button type="button" class="btn" id="kirim">Kirim jawaban ✓</button></div>
  </div>`);
  $('#saran').oninput = (e) => { saran = e.target.value; };
  $('#mundur').onclick = () => { ke = D.butir.length - 1; tanya(); };
  $('#kirim').onclick = kirim;
}

async function kirim() {
  const badan = { kode: KODE, peran: PERAN, kelas, jawab, id: idAcak() };
  if (D.saran && saran.trim()) badan.saran = saran.trim().slice(0, 300);
  layar('<div class="kartu"><div class="ikon">⏳</div><h2>Mengirim jawaban…</h2></div>');
  const r = await api('surveiKirim', badan);
  if (!r.ok && r.kode === 'JARINGAN') {
    simpanAntre(antre().concat([badan]));
    if (!DI_SEKOLAH) ls.set(K_SUDAH, '1');
    setTimeout(kirimAntre, jeda);
    return selesai(true);
  }
  if (!r.ok) {
    if (r.kode === 'DITUTUP') return galat('Survei sudah ditutup', 'Terima kasih atas kesediaan ' + sapa() + '. Masa pengisian survei ini sudah berakhir.');
    return galat('Jawaban belum terkirim', esc(r.pesan || 'Terjadi gangguan.') + '<br><br><button type="button" class="btn" onclick="location.reload()">Coba lagi</button>');
  }
  if (!DI_SEKOLAH) ls.set(K_SUDAH, '1');
  selesai(false);
}

function selesai(tertunda) {
  layar(`<div class="kartu">
    <div class="ikon">${tertunda ? '📶' : '🎉'}</div>
    <h1>Terima kasih${PERAN === 'murid' ? '!' : ', Bapak/Ibu.'}</h1>
    ${tertunda
      ? `<p class="awas" id="tunda">Internet sedang putus. Jawaban <b>tersimpan di perangkat ini</b> dan akan terkirim otomatis saat internet tersambung. Biarkan halaman ini terbuka sebentar, atau buka lagi tautannya nanti.</p>`
      : `<p>Jawaban ${sapa()} sudah diterima sekolah. ${PERAN === 'murid' ? 'Pendapatmu membantu sekolah menjadi lebih baik.' : 'Pendapat Bapak/Ibu membantu sekolah menyusun rencana tahun depan.'}</p>`}
    ${DI_SEKOLAH ? '<button type="button" class="btn" id="lagi">➡️ Giliran teman berikutnya</button><p class="kecil">Untuk guru: tombol ini membuka pertanyaan dari awal untuk murid berikutnya di perangkat yang sama.</p>' : ''}
  </div>`);
  const l = $('#lagi'); if (l) l.onclick = () => { kelas = KELAS_SAH[PERAN].indexOf(q.get('kls')) >= 0 ? q.get('kls') : ''; pembuka(); };
  if (tertunda) document.addEventListener('isi-terkirim', function f() { const t = $('#tunda'); if (t && !antre().length) { t.className = ''; t.innerHTML = 'Internet sudah tersambung. Jawaban <b>sudah terkirim</b> ke sekolah. ✅'; document.removeEventListener('isi-terkirim', f); } });
}

function sudahMengisi() {
  layar(`<div class="kartu">
    <div class="ikon">✅</div>
    <h1>${PERAN === 'murid' ? 'Kamu sudah mengisi survei ini' : 'Bapak/Ibu sudah mengisi survei ini'}</h1>
    <p>Terima kasih. Satu perangkat cukup mengisi satu kali.</p>
    <p class="kecil">${PERAN === 'ortu' ? 'Bila HP ini juga dipakai orang tua lain, atau Bapak/Ibu punya anak lain di sekolah ini,' : PERAN === 'murid' ? 'Bila HP ini dipakai kakak atau adik yang juga murid sekolah ini,' : 'Bila perangkat ini dipakai guru lain,'} boleh mengisi sekali lagi:</p>
    <button type="button" class="btn ghost" id="lagi">Isi untuk orang lain di perangkat ini</button>
  </div>`);
  $('#lagi').onclick = () => { ls.del(K_SUDAH); pembuka(); };
}

/* ---------- mulai ---------- */
async function mulai() {
  if (!SB || !D || !/^[A-Z2-9]{6}$/.test(KODE)) return galat('Tautan tidak lengkap', 'Mohon buka tautan persis seperti yang dikirim sekolah (biasanya lewat grup WhatsApp).');
  if (antre().length) kirimAntre();
  const r = await api('surveiInfo', { kode: KODE });
  if (!r.ok) {
    if (r.kode === 'JARINGAN') return galat('Belum tersambung ke internet', 'Periksa sambungan internet, lalu <a href="">muat ulang halaman ini</a>.');
    return galat('Tautan survei tidak dikenal', 'Mohon periksa kembali tautan dari sekolah. Bila tautan baru sudah dibagikan, pakai tautan yang terbaru.');
  }
  info = r;
  if (!r.buka) return galat('Survei sudah ditutup', `Terima kasih atas kesediaan ${sapa()}. Masa pengisian survei ${esc(r.nama)} sudah berakhir.`);
  document.title = 'Survei ' + D.judul + ' · ' + r.nama;
  pembuka();
}
mulai();
})();
