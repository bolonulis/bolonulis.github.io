/* 🔐 PIN Guru (pemilik 22–23 Des 2026, rencana/DND-KARTU-PIN.md §7). Pilihan per sekolah, bawaan mati.
   - Admin (Data Sekolah → 4 · Guru Mapel): sakelar PIN Guru, daftar ✅ sudah ganti / ⚠️ masih PIN awal, tombol Atur ulang PIN.
   - Guru di Meja Guru: pengingat kuning selama PIN masih sama dengan kata sandi sekolah (Ganti sekarang / Nanti saja),
     tombol 🔐 Ganti PIN sebaris dengan 🙋 Saya bingung.
   - PIN_GURU.minta(): kotak isian rahasia (dipakai juga untuk kata sandi sekolah saat ke Beranda Sekolah).
   PIN baru bebas, minimal 4 huruf atau angka, tidak boleh sama dengan kata sandi sekolah (diperiksa server). */
(function () {
  'use strict';
  const $1 = (s) => document.querySelector(s);
  const escH = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NANTI = 'pin-nanti';   // "Nanti saja": pengingat disembunyikan sampai tab/peramban ditutup

  function gaya() {
    if ($1('#pin-gaya')) return;
    const g = document.createElement('style'); g.id = 'pin-gaya';
    g.textContent =
      '.pr-pin{margin-top:14px;padding:12px 14px;border:2px solid #9cc3ea;border-radius:12px;background:#eef6ff}' +
      '.pr-pin label{display:block;font-weight:700;margin-bottom:6px}' +
      '.pr-pin input{width:100%;font-size:18px;padding:10px 12px;letter-spacing:2px}' +
      '.pr-pin .hint{margin-top:6px}' +
      '.pr-pin .pr-pin-ingat{display:flex;align-items:center;gap:8px;font-weight:600;margin:10px 0 0;cursor:pointer}.pr-pin .pr-pin-ingat input{width:20px;height:20px;margin:0}' +
      '#pin-ingat{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 10px;padding:10px 12px;border:1px solid #f0d77a;border-radius:12px;background:#fff3c0;color:#5c4400;font-size:14.5px}' +
      '#pin-ingat span{flex:1 1 260px}' +
      '#pin-ingat button{width:auto;margin:0;padding:6px 12px}' +
      '#pin-dlg{max-width:440px;width:calc(100% - 24px);border:0;border-radius:16px;padding:0}' +
      '#pin-dlg .isi{padding:16px 18px 18px}#pin-dlg h3{margin:0 0 6px}#pin-dlg label{display:block;font-weight:700;margin:10px 0 4px}' +
      '#pin-dlg input{width:100%;font-size:17px;padding:9px 11px}#pin-dlg .tombol{display:flex;gap:8px;margin-top:14px}#pin-dlg .tombol .btn{flex:1;margin:0}' +
      '#pin-admin .pin-baris{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #eadfc7}' +
      '#pin-admin .pin-baris b{flex:1 1 180px}#pin-admin .pin-baris .btn{width:auto;margin:0}' +
      '#pin-admin .pin-sakelar{display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;margin:8px 0}' +
      '#pin-admin .pin-sakelar input{width:22px;height:22px}';
    document.head.appendChild(g);
  }

  /* Kotak isian rahasia. kirim(nilai[s]) → jawaban server; kotak tetap terbuka (menampilkan pesan) sampai ok atau Batal. */
  function minta(o) {
    gaya();
    return new Promise((selesai) => {
      let d = $1('#pin-dlg');
      if (!d) { d = document.createElement('dialog'); d.id = 'pin-dlg'; d.className = 'profil'; document.body.appendChild(d); }
      const kolom = o.kolom || [{ id: 'a', label: o.label }];
      d.innerHTML = '<form class="isi" novalidate><h3>' + escH(o.judul) + '</h3><p class="sub" style="margin:0">' + (o.teks || '') + '</p>' +
        kolom.map((k) => '<label for="pin-k-' + k.id + '">' + escH(k.label) + '</label><input id="pin-k-' + k.id + '" type="password" autocomplete="off" maxlength="40">').join('') +
        '<div class="msg" id="pin-dlg-msg"></div><div class="tombol"><button class="btn" type="submit">' + escH(o.tombol || 'Lanjut') + '</button>' +
        '<button class="btn ghost" type="button" data-batal="1">Batal</button></div>' +
        (o.lain ? '<p class="sub" style="margin:12px 0 0;text-align:center">' + escH(o.lain.tanya) + ' <button type="button" class="link" data-lain="1" style="width:auto;font-weight:700">' + escH(o.lain.teks) + '</button></p>' : '') + '</form>';
      const tutup = (hasil) => { d.close(); selesai(hasil); };
      d.querySelector('[data-batal]').onclick = () => tutup(null);
      if (o.lain) d.querySelector('[data-lain]').onclick = () => tutup({ lain: true });
      d.oncancel = (e) => { e.preventDefault(); tutup(null); };
      d.querySelector('form').onsubmit = async (e) => {
        e.preventDefault();
        const nilai = kolom.map((k) => d.querySelector('#pin-k-' + k.id).value);
        const salah = o.periksa ? o.periksa(nilai) : (!nilai[0] ? 'Isi dulu kotaknya.' : '');
        const m = d.querySelector('#pin-dlg-msg');
        if (salah) { m.textContent = salah; m.className = 'msg err'; return; }
        const b = d.querySelector('button[type="submit"]'); b.disabled = true; const t = b.textContent; b.textContent = 'Memproses…';
        let res; try { res = await o.kirim(kolom.length > 1 ? nilai : nilai[0]); } finally { b.disabled = false; b.textContent = t; }
        if (res && res.ok) return tutup(res);
        if (res && res.sesiHabis) return tutup(res);
        m.textContent = (res && res.pesan) || 'Belum berhasil. Coba lagi.'; m.className = 'msg err';
        d.querySelector('#pin-k-' + kolom[0].id).select();
      };
      d.showModal();
      d.querySelector('input').focus();
    });
  }

  /* ---------- guru: ganti PIN ---------- */
  function kabarOk(pesan) {
    const t = $1('#pin-ingat') || document.createElement('div');
    if (!t.id) { t.id = 'pin-ingat'; const b = $1('#b-meja'); if (b) b.insertAdjacentElement('afterend', t); }
    t.style.background = '#e6f6ec'; t.style.borderColor = '#b2dcc0'; t.style.color = '#1b6b3a';
    t.innerHTML = '<span>✅ ' + escH(pesan) + '</span>'; t.classList.remove('hidden');
    setTimeout(() => { if (t.textContent.startsWith('✅')) t.remove(); }, 7000);
  }
  /* 25 Des 2026 (pemilik: "guru juga punya kewenangan … ada opsi tanpa pin"): guru memilih masuk Meja Guru tanpa PIN. */
  async function tanpaPin() {
    const res = await minta({
      judul: '🔓 Tanpa PIN', teks: 'Bapak/Ibu masuk Meja Guru <b>cukup dengan memilih nama</b>, tanpa PIN. Siapa pun yang memilih nama Bapak/Ibu bisa membuka kelas ini. Bisa pakai PIN lagi kapan saja lewat tombol 🔐 Pakai PIN.',
      kolom: [{ id: 'lama', label: 'Ketik PIN sekarang untuk memastikan' + (PERAN_INFO && PERAN_INFO.pinAwal ? ' (kata sandi sekolah)' : '') }],
      tombol: 'Ya, tanpa PIN',
      kirim: (lama) => api({ aksi: 'gantiPin', tanpa: true, pinLama: lama })
    });
    if (res && res.ok) {
      ls.del('pin-token');
      if (PERAN_INFO) { PERAN_INFO.tanpaPin = true; PERAN_INFO.pinAwal = false; }
      sessionStorage.removeItem(NANTI);
      aturMeja(); kabarOk(res.pesan);
    }
  }
  async function gantiPin() {
    const tanpa = !!(PERAN_INFO && PERAN_INFO.tanpaPin);
    const res = await minta(tanpa ? {
      judul: '🔐 Pakai PIN', teks: 'Buat PIN pribadi, <b>minimal 4 huruf atau angka</b>, tidak boleh sama dengan kata sandi sekolah. Setelah ini masuk Meja Guru memakai nama + PIN.',
      kolom: [{ id: 'baru', label: 'PIN baru' }, { id: 'ulang', label: 'Ulangi PIN baru' }],
      tombol: 'Simpan PIN',
      periksa: ([baru, ulang]) => String(baru).trim().length < 4 ? 'PIN baru minimal 4 huruf atau angka.' : baru !== ulang ? 'Ulangi PIN baru belum sama.' : '',
      kirim: ([baru]) => api({ aksi: 'gantiPin', pinBaru: baru, ingat: true })
    } : {
      judul: '🔐 Ganti PIN', teks: 'PIN baru <b>minimal 4 huruf atau angka</b>, dan tidak boleh sama dengan kata sandi sekolah. Simpan baik-baik; bila lupa, minta Admin sekolah mengatur ulang.',
      kolom: [{ id: 'lama', label: 'PIN sekarang' + (PERAN_INFO && PERAN_INFO.pinAwal ? ' (kata sandi sekolah)' : '') }, { id: 'baru', label: 'PIN baru' }, { id: 'ulang', label: 'Ulangi PIN baru' }],
      tombol: 'Simpan PIN baru',
      periksa: ([lama, baru, ulang]) => !lama ? 'Isi PIN sekarang.' : String(baru).trim().length < 4 ? 'PIN baru minimal 4 huruf atau angka.' : baru !== ulang ? 'Ulangi PIN baru belum sama.' : '',
      kirim: ([lama, baru]) => api({ aksi: 'gantiPin', pinLama: lama, pinBaru: baru, ingat: !!ls.get('pin-token') || undefined }),
      lain: { tanya: 'Tidak mau repot memakai PIN?', teks: '🔓 Tanpa PIN' }
    });
    if (res && res.lain) return tanpaPin();
    if (res && res.ok) {
      if (PERAN_INFO) PERAN_INFO.tanpaPin = false;
      if (res.tokenPerangkat) ls.set('pin-token', res.tokenPerangkat);   // perangkat ini tetap diingat dengan PIN baru
      if (PERAN_INFO) PERAN_INFO.pinAwal = false;
      sessionStorage.removeItem(NANTI);
      aturMeja(); kabarOk(res.pesan);
    }
  }

  /* Meja Guru: pengingat kuning + tombol 🔐 Ganti PIN */
  function aturMeja() {
    gaya();
    const meja = typeof PERAN !== 'undefined' && PERAN && typeof PERAN_INFO !== 'undefined' && PERAN_INFO && PERAN_INFO.pinAktif;
    const jg = $1('#jg-bawah');
    let b = $1('#pin-ganti-btn');
    if (meja && jg && !jg.classList.contains('hidden')) {
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'pin-ganti-btn'; b.className = 'jg-tombol'; b.textContent = '🔐 Ganti PIN'; b.addEventListener('click', gantiPin); }
      if (b.parentElement !== jg) jg.appendChild(b);
      const label = PERAN_INFO.tanpaPin ? '🔐 Pakai PIN' : '🔐 Ganti PIN';
      if (b.textContent !== label) b.textContent = label;
    } else if (b && b.parentElement) b.remove();
    const pintas = $1('#buka-pin-guru');
    if (pintas) { const tampil = typeof PERAN !== 'undefined' && !PERAN && typeof PERAN_INFO !== 'undefined' && !!PERAN_INFO; if (pintas.classList.contains('hidden') === tampil) pintas.classList.toggle('hidden', !tampil); }
    const perlu = meja && PERAN_INFO.pinAwal && !sessionStorage.getItem(NANTI);
    let t = $1('#pin-ingat');
    if (perlu && !t) {
      t = document.createElement('div'); t.id = 'pin-ingat'; t.setAttribute('role', 'status');
      t.innerHTML = '<span>⚠️ <b>PIN Anda masih sama dengan PIN sekolah.</b> Ganti dengan PIN pribadi agar kelas Anda tidak diisi orang lain.</span>' +
        '<button type="button" class="btn small" data-pin="ganti">Ganti sekarang</button><button type="button" class="btn ghost small" data-pin="tanpa">🔓 Tanpa PIN</button><button type="button" class="btn ghost small" data-pin="nanti">Nanti saja</button>';
      t.addEventListener('click', (e) => {
        const a = e.target.closest('[data-pin]'); if (!a) return;
        if (a.dataset.pin === 'ganti') gantiPin(); else if (a.dataset.pin === 'tanpa') tanpaPin(); else { sessionStorage.setItem(NANTI, '1'); t.remove(); }
      });
      const tempat = $1('#b-meja'); if (tempat) tempat.insertAdjacentElement('afterend', t);
    } else if (!perlu && t && !t.textContent.startsWith('✅')) t.remove();
  }

  /* ---------- Admin: Data Sekolah → 4 · Guru Mapel ---------- */
  function renderAdmin() {
    gaya();
    const box = $1('#pin-admin'); if (!box) return;
    const info = typeof PERAN_INFO !== 'undefined' && PERAN_INFO;
    if (!info || (typeof PERAN !== 'undefined' && PERAN)) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    const aktif = !!info.pinAktif, orang = info.orang || [];
    const sudah = orang.filter((o) => o.pinGanti).length, bebas = orang.filter((o) => o.tanpaPin).length;
    box.innerHTML = '<h3 style="margin-top:0">🔐 PIN Guru</h3>' +
      '<p class="hint">Bila dinyalakan, setiap guru masuk Meja Guru dengan <b>nama + PIN</b>. PIN awal semua guru = <b>kata sandi sekolah</b>; guru diajak mengganti PIN pribadinya (minimal 4 huruf atau angka). ' +
      'Guru yang tidak mau repot bisa <b>🔓 Tanpa PIN</b> (dipilih guru sendiri atau oleh Admin di bawah). Dari Meja Guru ke Beranda Sekolah perlu kata sandi sekolah. Bila dimatikan, guru cukup memilih nama seperti biasa.</p>' +
      '<label class="pin-sakelar"><input type="checkbox" id="pin-aktif"' + (aktif ? ' checked' : '') + '> Nyalakan PIN Guru di sekolah ini</label>' +
      (aktif ? '<div class="sub" style="margin:6px 0">' + sudah + ' dari ' + orang.length + ' guru sudah mengganti PIN' + (bebas ? ' · ' + bebas + ' guru tanpa PIN' : '') + '.</div>' +
        orang.map((o) => '<div class="pin-baris"><b>' + escH(o.nama) + '</b><span>' +
          (o.tanpaPin ? '🔓 Tanpa PIN (dipilih ' + (o.tanpaOleh === 'guru' ? 'guru sendiri' : 'Admin') + ')' : o.pinGanti ? '✅ Sudah mengganti PIN' : '⚠️ Masih PIN awal (kata sandi sekolah)') + '</span>' +
          (o.tanpaPin ? '<button type="button" class="btn ghost small" data-pin-ulang="' + escH(o.nama) + '" data-pin-pakai="1">Pakai PIN lagi</button>'
            : (o.pinGanti ? '<button type="button" class="btn ghost small" data-pin-ulang="' + escH(o.nama) + '">Atur ulang PIN</button>' : '') +
              '<button type="button" class="btn ghost small" data-pin-tanpa="' + escH(o.nama) + '">🔓 Tanpa PIN</button>') + '</div>').join('') : '') +
      '<div class="msg" id="pin-msg"></div>';
  }
  async function kirimAdmin(req, sukses) {
    const res = await api(Object.assign({ aksi: 'aturPinGuru' }, req));
    if (res.sesiHabis) return;
    if (res.ok) { await muatPeran(); renderAdmin(); }
    else renderAdmin();
    const m = $1('#pin-msg'); if (m) { m.textContent = res.ok ? (sukses || res.pesan) : res.pesan; m.className = 'msg ' + (res.ok ? 'ok' : 'err'); }
  }
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'pin-aktif') return;
    const nyala = e.target.checked;
    const tanya = nyala
      ? 'Nyalakan PIN Guru?\n\nSetelah ini setiap guru masuk Meja Guru dengan nama + PIN. PIN awal semua guru = kata sandi sekolah. Dari Meja Guru ke Beranda Sekolah perlu kata sandi sekolah.'
      : 'Matikan PIN Guru?\n\nGuru kembali masuk Meja Guru cukup dengan memilih nama. PIN yang sudah diganti guru tetap tersimpan bila nanti dinyalakan lagi.';
    if (!confirm(tanya)) { e.target.checked = !nyala; return; }
    e.target.disabled = true;
    kirimAdmin({ aktif: nyala });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-pin-ulang]'); if (!b) return;
    const nama = b.dataset.pinUlang;
    const tanya = b.dataset.pinPakai ? nama + ' kembali memakai PIN?\n\nPIN awalnya = kata sandi sekolah. Beri tahu ' + nama + ' agar mengganti PIN pribadi.'
      : 'Atur ulang PIN ' + nama + '?\n\nPIN-nya kembali ke kata sandi sekolah. Beri tahu ' + nama + ' agar masuk dengan kata sandi sekolah lalu mengganti PIN lagi.';
    if (!confirm(tanya)) return;
    b.disabled = true;
    kirimAdmin({ aturUlang: nama });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-pin-tanpa]'); if (!b) return;
    const nama = b.dataset.pinTanpa;
    if (!confirm(nama + ' masuk Meja Guru tanpa PIN?\n\nCukup memilih nama. Siapa pun yang memilih nama ini bisa membuka kelasnya. Bisa dikembalikan dengan Pakai PIN lagi.')) return;
    b.disabled = true;
    kirimAdmin({ tanpaPin: nama });
  });
  /* Pintasan di Beranda Sekolah: 🔐 PIN Guru → Data Sekolah, tab 4 · Guru Mapel, kartu PIN Guru (pemilik 25 Des 2026). */
  async function bukaAdmin() {
    if (typeof bukaData === 'function') await bukaData('gurumapel'); else { const t = $1('#t-data'); if (t) t.click(); }
    const tab = $1('[data-tab="gurumapel"]'); if (tab && !tab.classList.contains('on')) tab.click();
    await new Promise((r) => setTimeout(r, 300));
    const box = $1('#pin-admin'); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#buka-pin-guru')) bukaAdmin(); });

  let antre = 0;
  function mulai() {
    const v = $1('#v-beranda');
    if (v) new MutationObserver(() => { if (antre) return; antre = requestAnimationFrame(() => { antre = 0; aturMeja(); }); })
      .observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    aturMeja();
  }
  window.PIN_GURU = { minta, gantiPin, renderAdmin, aturMeja };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
