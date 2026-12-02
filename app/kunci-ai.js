/* 🔑 Kunci AI Gemini: satu tempat untuk semua fitur AI (Program Kokurikuler, Bantu tulis).
   - Dua slot: Kunci 1 (wajib, nama simpanan lama 'gemini-kunci' agar kunci lama otomatis jadi Kunci 1) dan Kunci 2 (cadangan).
   - Kunci hanya disimpan di perangkat ini (localStorage) dan dikirim langsung ke Google, tidak ke server aplikasi.
   - KunciAI.kirim(): memakai Kunci 1; bila jatahnya habis (429) atau kunci ditolak (400 api key/401/403), otomatis Kunci 2.
   - Jatah harian paket gratis diperbarui tengah malam waktu Pasifik (Amerika) = 15.00 WIB (14.00 WIB saat musim panas di sana).
     Kunci yang jatah hariannya habis ditandai sampai reset, jadi tidak dicoba ulang sia-sia. */
(function(){
const SLOT = ['gemini-kunci', 'gemini-kunci-2'];
const HABIS = ['gemini-habis-1', 'gemini-habis-2'];
const URL = 'https://generativelanguage.googleapis.com/v1beta/models/';
const cocokBentuk = k => /^[\w.-]{20,}$/.test(k);

/* ---------- waktu reset jatah harian ---------- */
function hariPasifik(t){ return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t || new Date()); }
function jamReset(){
  const kini = new Date();
  const b = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(kini);
  const n = k => Number((b.find(x => x.type === k) || {}).value || 0);
  const reset = new Date(kini.getTime() + (86400 - (n('hour') * 3600 + n('minute') * 60 + n('second'))) * 1000);
  const jam = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(reset).replace(':', '.');
  return jam + ' WIB';
}

/* ---------- penyimpanan ---------- */
const kunci = i => ls.get(SLOT[i]);
const habisHariIni = i => ls.get(HABIS[i]) === hariPasifik();
function tandaiHabis(i){ ls.set(HABIS[i], hariPasifik()); }
const ada = () => !!(kunci(0) || kunci(1));
const samar = k => k ? '••••••' + k.slice(-4) : '';
function berubah(){ document.dispatchEvent(new CustomEvent('kunci-ai-berubah')); }

/* ---------- pemberitahuan kecil di bawah layar ---------- */
function kabar(teks, buruk){
  let el = document.getElementById('ai-kabar');
  if (!el) { el = document.createElement('div'); el.id = 'ai-kabar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = teks; el.className = 'tampil' + (buruk ? ' buruk' : '');
  clearTimeout(el._t); el._t = setTimeout(() => { el.className = ''; }, 9000);
}

/* ---------- jenis galat ---------- */
function jatahHarian(j){
  const e = (j && j.error) || {};
  const det = JSON.stringify(e.details || []);
  return /PerDay|per day|daily/i.test(det + ' ' + (e.message || ''));
}
const kunciDitolak = (status, j) => status === 401 || status === 403 || (status === 400 && /api key|API_KEY/i.test(JSON.stringify((j && j.error) || {})));

/** Pesan untuk guru bila semua kunci tidak bisa dipakai. */
function pesanHabis(harian){
  if (!ada()) return 'Kunci AI Gemini belum dipasang. Klik 🔑 Kunci AI untuk memasangnya.';
  return harian
    ? 'Jatah Gemini hari ini habis' + (kunci(1) ? ' untuk Kunci 1 dan Kunci 2' : '') + '. Pasang kunci dari email Gmail lain di 🔑 Kunci AI, atau tunggu jatah baru mulai pukul ' + jamReset() + '.'
    : 'Gemini sedang membatasi permintaan per menit. Tunggu sekitar 1 menit, lalu klik tombolnya lagi.';
}

/** Kirim satu permintaan generateContent. Mengembalikan { r, j } seperti fetch + json.
 *  r.status 429 dengan j.kunciAI.harian = true berarti jatah harian semua kunci habis. */
async function kirim(model, badan, opsi){
  const urut = [0, 1].filter(i => kunci(i));
  if (!urut.length) { const e = new Error(pesanHabis()); e.tanpaKunci = true; throw e; }
  const aktif = urut.filter(i => !habisHariIni(i));
  let akhir = null, harian = !aktif.length;
  for (const i of aktif) {
    const r = await fetch(URL + encodeURIComponent(model) + ':generateContent', Object.assign({}, opsi || {}, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci(i) }, body: JSON.stringify(badan) }));
    const j = await r.json().catch(() => ({}));
    if (r.ok) return { r, j, slot: i + 1 };
    akhir = { r, j, slot: i + 1 };
    const lain = aktif.find(x => x !== i);
    if (r.status === 429) {
      const h = jatahHarian(j);
      if (h) tandaiHabis(i);
      harian = h;
      if (lain !== undefined) { kabar((h ? 'Jatah Kunci ' + (i + 1) + ' hari ini habis' : 'Kunci ' + (i + 1) + ' sedang dibatasi') + ', sekarang memakai Kunci ' + (lain + 1) + '.'); continue; }
      kabar(pesanHabis(h), true); berubah();
      j.kunciAI = { harian: h, pesan: pesanHabis(h) };
      return akhir;
    }
    if (kunciDitolak(r.status, j) && lain !== undefined) { kabar('Kunci ' + (i + 1) + ' ditolak Google, sekarang memakai Kunci ' + (lain + 1) + '. Periksa kunci itu di 🔑 Kunci AI.'); continue; }
    return akhir;
  }
  if (!akhir) {   // semua kunci sudah ditandai habis hari ini: tidak perlu menghubungi Google
    const j = { error: { message: 'quota per day' }, kunciAI: { harian: true, pesan: pesanHabis(true) } };
    kabar(pesanHabis(true), true);
    return { r: { ok: false, status: 429 }, j, slot: 0 };
  }
  return akhir;
}

/** Uji satu kunci dengan permintaan sangat kecil. */
async function uji(k){
  const model = (window.MODEL_GEMINI_UJI || ['gemini-3.5-flash-lite', 'gemini-3.5-flash']);
  let pesanAkhir = 'Gemini tidak dapat dihubungi.';
  for (const m of model) {
    let r, j;
    try {
      r = await fetch(URL + encodeURIComponent(m) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Jawab satu kata: siap' }] }], generationConfig: { maxOutputTokens: 8 } }) });
      j = await r.json().catch(() => ({}));
    } catch (e) { return { ok: false, pesan: 'Tidak bisa menghubungi Google. Periksa internet lalu coba lagi.' }; }
    if (r.ok) return { ok: true };
    if (r.status === 404) { pesanAkhir = 'Model Gemini tidak tersedia untuk kunci ini.'; continue; }
    if (kunciDitolak(r.status, j)) return { ok: false, pesan: 'Kunci ditolak Google. Salin ulang seluruh kunci dari aistudio.google.com/apikey.' };
    if (r.status === 429) return { ok: true, habis: jatahHarian(j) };   // kunci sah, hanya jatahnya
    pesanAkhir = 'Gemini menjawab galat ' + r.status + '. Coba lagi sebentar lagi.';
  }
  return { ok: false, pesan: pesanAkhir };
}

/* ---------- jendela 🔑 Kunci AI ---------- */
function gaya(){
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#ai-dialog .isi{padding:16px 20px 4px;font-size:14.5px;line-height:1.55}' +
    '.ai-slot{border:2px solid #dfe6ee;border-radius:14px;padding:12px 14px;margin:0 0 12px;background:#fff}' +
    '.ai-slot.fokus{border-color:#12314f;box-shadow:0 0 0 4px rgba(255,210,31,.55)}' +
    '.ai-slot h4{margin:0 0 6px;font-size:15.5px;color:#12314f;display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.ai-lencana{font-size:12.5px;font-weight:800;border-radius:99px;padding:2px 10px}' +
    '.ai-lencana.aktif{background:#1d7a37;color:#fff}.ai-lencana.kosong{background:#eef3f8;color:#64748b}.ai-lencana.habis{background:#b42318;color:#fff}' +
    '.ai-slot .samar{font-family:ui-monospace,monospace;font-size:15px;color:#24384d;letter-spacing:.04em}' +
    '.ai-slot .baris{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}' +
    '.ai-slot input{flex:1 1 220px;min-width:0;padding:10px;border:1px solid #d9cfb8;border-radius:10px;font:inherit}' +
    '.ai-slot .btn{width:auto}' +
    '.ai-catat{font-size:13.5px;color:#5c4400;background:#fff8e1;border:1px solid #f0d77a;border-radius:10px;padding:8px 11px;margin-top:8px}' +
    '#ai-kabar{position:fixed;left:50%;bottom:18px;transform:translate(-50%,140%);max-width:min(560px,calc(100% - 32px));background:#12314f;color:#fff;font-weight:700;font-size:14.5px;line-height:1.45;' +
    'padding:12px 16px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:transform .25s;z-index:9999}' +
    '#ai-kabar.tampil{transform:translate(-50%,0)}#ai-kabar.buruk{background:#9e1117}' +
    '.ai-video{display:inline-flex;align-items:center;gap:6px;margin:6px 0 4px;background:#dc2626;color:#fff!important;font-weight:800;font-size:14.5px;text-decoration:none;border-radius:999px;padding:8px 16px}.ai-video:hover{background:#b91c1c}' +
    '.ai-cara{margin:0 0 12px;border:2px solid #f5c542;background:#fff8e1;border-radius:14px;padding:10px 14px}.ai-cara summary{cursor:pointer;font-weight:800;color:#12314f;font-size:15.5px}.ai-cara summary small{font-weight:600;color:#64748b}.ai-cara[open] summary{margin-bottom:6px}.ai-cara ol{margin:4px 0 2px;padding-left:22px;line-height:1.5}.ai-cara li{margin:3px 0}' +
    '.ai-tombol .ai-tanda{display:inline-block;margin-left:6px;font-size:12px;font-weight:800;border-radius:99px;padding:1px 8px;background:#eef3f8;color:#64748b}' +
    '.ai-tombol .ai-tanda.aktif{background:#1d7a37;color:#fff}' +
    '</style>');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="ai-dialog" class="profil" aria-labelledby="ai-judul" style="max-width:560px"><div class="kepala"><small>DIPAKAI SEMUA FITUR AI</small><h3 id="ai-judul">🔑 Kunci AI Gemini</h3>' +
    '<p>Pasang sekali, dipakai Program Kokurikuler dan Bantu tulis</p></div><div class="isi" id="ai-isi"></div>' +
    '<div class="tombol" style="padding:6px 20px 18px"><button class="btn ghost" type="button" id="ai-tutup">Tutup</button></div></dialog>');
  document.getElementById('ai-tutup').addEventListener('click', () => document.getElementById('ai-dialog').close());
  document.getElementById('ai-isi').addEventListener('click', klikIsi);
}
let GANTI = [false, false];
function slotHtml(i){
  const k = kunci(i), habis = k && habisHariIni(i), buka = !k || GANTI[i];
  const lencana = !k ? '<span class="ai-lencana kosong">Belum diisi</span>' : habis ? '<span class="ai-lencana habis">⛔ Jatah hari ini habis</span>' : '<span class="ai-lencana aktif">✅ Aktif</span>';
  const judul = i === 0 ? 'Kunci 1' : 'Kunci 2 <span style="font-weight:600;color:#64748b;font-size:13px">(cadangan)</span>';
  return '<div class="ai-slot" id="ai-slot-' + i + '"><h4>' + judul + ' ' + lencana + '</h4>' +
    (k && !buka ? '<div class="samar">' + samar(k) + '</div>' +
      (habis ? '<div class="ai-catat">Jatah baru mulai pukul <b>' + jamReset() + '</b>.</div>' : '') +
      '<div class="baris"><button class="btn ghost small" type="button" data-ai="ganti" data-i="' + i + '">Ganti</button>' +
      '<button class="btn ghost small" type="button" data-ai="hapus" data-i="' + i + '">Hapus dari perangkat ini</button></div>'
    : (i === 1 ? '<div class="ai-catat">⚠️ Buat Kunci 2 dari <b>email Gmail yang berbeda</b> dengan Kunci 1. Kunci dari email yang sama ikut habis bersamaan.</div>' : '') +
      '<div class="baris"><input id="ai-kunci-' + i + '" type="password" autocomplete="off" spellcheck="false" placeholder="Tempel kunci API Gemini (AQ.… atau AIza…)">' +
      '<button class="btn small" type="button" data-ai="simpan" data-i="' + i + '">Simpan &amp; uji</button>' +
      (GANTI[i] ? '<button class="btn ghost small" type="button" data-ai="batal" data-i="' + i + '">Batal</button>' : '') + '</div>') +
    '<div class="msg" id="ai-msg-' + i + '"></div></div>';
}
function render(){
  const isi = document.getElementById('ai-isi');
  if (!isi) return;
  const cara = document.getElementById('ai-cara'), bukaCara = cara ? cara.open : !ada();
  isi.innerHTML =
    '<details id="ai-cara" class="ai-cara"' + (bukaCara ? ' open' : '') + '><summary>📖 Bila belum punya kunci, klik dan ikuti panduannya <small>(gratis, ±2 menit)</small></summary>' +
    '<a class="ai-video" href="https://youtu.be/q50XPFJR72k" target="_blank" rel="noopener">▶️ Tonton video cara memasang (3 menit)</a><ol>' +
    '<li>Buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>aistudio.google.com/apikey</b></a>, masuk dengan akun Gmail.</li>' +
    '<li><b>Baru pertama kali?</b> Muncul halaman persetujuan: <b>centang kedua kotak</b>, klik <b>Continue</b>. Bila muncul tombol <b>Skip</b>, klik saja.</li>' +
    '<li>Klik <b>Create API key</b>, lalu <b>salin</b> kuncinya (diawali <b>AQ.</b> atau <b>AIza</b>).</li>' +
    '<li>Tempel di kotak <b>Kunci 1</b> di bawah, klik <b>Simpan &amp; uji</b> sampai muncul <b>✅ Aktif</b>.</li>' +
    '<li>Kunci 2 (cadangan): ulangi langkah 1–3 dengan <b>email Gmail yang berbeda</b>.</li></ol></details>' +
    slotHtml(0) + slotHtml(1) +
    '<p class="hint" style="margin:0 0 6px">Kunci hanya disimpan di perangkat ini dan dikirim langsung ke Google, tidak ke server aplikasi. Bila laptop dipakai bersama, klik <b>Hapus dari perangkat ini</b> setelah selesai. ' +
    'Jatah harian paket gratis diperbarui setiap hari pukul <b>' + jamReset() + '</b>. Nama siswa tidak dikirim ke Gemini.</p>';
  const sasaran = !kunci(0) || GANTI[0] ? 0 : (!kunci(1) || GANTI[1] ? 1 : -1);
  [0, 1].forEach(i => document.getElementById('ai-slot-' + i).classList.toggle('fokus', i === sasaran));
  if (sasaran >= 0) setTimeout(() => { const el = document.getElementById('ai-kunci-' + sasaran); if (el) el.focus(); }, 50);
}
async function klikIsi(e){
  const b = e.target.closest('[data-ai]');
  if (!b) return;
  const i = Number(b.dataset.i), aksi = b.dataset.ai;
  if (aksi === 'ganti') { GANTI[i] = true; return render(); }
  if (aksi === 'batal') { GANTI[i] = false; return render(); }
  if (aksi === 'hapus') {
    ls.del(SLOT[i]); ls.del(HABIS[i]); GANTI[i] = false;
    if (i === 0 && kunci(1)) { ls.set(SLOT[0], kunci(1)); ls.del(SLOT[1]); const h = ls.get(HABIS[1]); ls.del(HABIS[1]); if (h) ls.set(HABIS[0], h); }   // Kunci 2 naik jadi Kunci 1
    render(); berubah(); return pesan('#ai-msg-' + (i === 0 && kunci(0) ? 0 : i), 'Kunci dihapus dari perangkat ini.', true);
  }
  if (aksi === 'simpan') {
    const k = (document.getElementById('ai-kunci-' + i).value || '').trim();
    if (!cocokBentuk(k)) return pesan('#ai-msg-' + i, 'Kunci belum lengkap atau memuat spasi. Salin ulang seluruh kunci dari aistudio.google.com/apikey.', false);
    const lainnya = kunci(1 - i);
    if (lainnya && lainnya === k) return pesan('#ai-msg-' + i, 'Kunci ini sama dengan Kunci ' + (2 - i) + '. Buat kunci dari email Gmail yang berbeda.', false);
    await sibuk(b, async () => {
      const h = await uji(k);
      if (!h.ok) return pesan('#ai-msg-' + i, h.pesan, false);
      ls.set(SLOT[i], k); ls.del(HABIS[i]); if (h.habis) tandaiHabis(i);
      GANTI[i] = false; render(); berubah();
      pesan('#ai-msg-' + i, h.habis ? 'Kunci sah dan tersimpan, tetapi jatahnya hari ini sudah habis. Jatah baru mulai pukul ' + jamReset() + '.'
        : 'Kunci aktif dan tersimpan di perangkat ini.' + (i === 0 && !kunci(1) ? ' Sekarang isi Kunci 2 sebagai cadangan (dari email lain).' : ''), true);
    });
  }
}
function buka(){ GANTI = [false, false]; render(); document.getElementById('ai-dialog').showModal();
  const el = document.querySelector('#ai-isi .fokus input'); if (el) el.focus(); }

/** Tombol pembuka di Beranda/Meja Guru, dengan tanda Aktif bila kunci ada. */
function tandaTombol(){
  document.querySelectorAll('.ai-tombol .ai-tanda').forEach(t => {
    const n = [0, 1].filter(i => kunci(i) && !habisHariIni(i)).length;
    t.textContent = n ? '✅ Aktif' : ada() ? '⛔ Habis' : 'Belum';
    t.className = 'ai-tanda' + (n ? ' aktif' : '');
  });
  const ajak = document.querySelector('.t-ai .t-ai-aksi em');
  if (ajak) ajak.textContent = [0, 1].some(i => kunci(i) && !habisHariIni(i)) ? '⚙️ Atur kunci' : '🔑 Aktifkan';
}
document.addEventListener('kunci-ai-berubah', tandaTombol);
document.addEventListener('click', e => { if (e.target.closest('.ai-tombol')) { e.preventDefault(); buka(); } });

gaya();
tandaTombol();
window.KunciAI = { ada, kirim, buka, pesanHabis, jamReset, kunci, habisHariIni };
})();
