/* ↶ Urungkan / ↷ Ulangi untuk semua layar isian Daftar Nilai Digital (22 Des 2026, pemilik:
   "Tambahkan tombol Undo dan kebalikannya di semua halaman", "segera saja semua yang ada kolom isiannya").
   - Mencatat setiap isian yang diubah guru (ketik, pilih, centang) di layar isian, satu langkah per kolom.
   - Layar boleh mencatat perubahan besar sekaligus (mis. tempel dari Excel, Kosongkan nilai) lewat URUNGKAN.catatBlok.
   - Urungkan hanya mengubah isian DI LAYAR (seperti diketik ulang oleh guru); agar tersimpan tetap klik Simpan.
   - Riwayat dikosongkan saat pindah layar, rombel, mapel, atau semester. */
(function () {
  'use strict';
  const LAYAR = ['v-nilai', 'v-kok', 'v-prog', 'v-wk', 'v-lulus', 'v-tp', 'v-data', 'v-siswa'];
  const BATAS = 200;
  let mundur = [], maju = [], memulihkan = false;
  const $ = (s, a) => (a || document).querySelector(s);

  const layarDari = (el) => { const s = el && el.closest && el.closest('section[id]'); return s && LAYAR.includes(s.id) ? s : null; };
  const layarTampil = () => LAYAR.map((id) => document.getElementById(id)).filter((s) => s && !s.classList.contains('hidden'));
  // Kolom isian yang dicatat. Pilihan rombel/mapel/semester (select ber-id) dan kotak pencarian tidak dicatat.
  function layak(el) {
    if (!el || !el.matches || !el.matches('input, textarea, select') || !layarDari(el)) return false;
    if (el.closest('.urungkan-bar')) return false;
    if (el.closest('[data-tanpa-urung]')) return false;   // sakelar yang langsung tersimpan (mis. PIN Guru) bukan isian
    const t = (el.type || '').toLowerCase();
    if (['password', 'file', 'search', 'button', 'submit', 'hidden'].includes(t)) return false;
    if (el.tagName === 'SELECT' && el.id) return false;
    if (/cari/i.test(el.id || '') || /cari/i.test(el.placeholder || '')) return false;
    return true;
  }
  const nilai = (el) => (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value;
  function kunci(el) {
    if (el.id) return { sel: '#' + CSS.escape(el.id) };
    const anc = el.parentElement && el.parentElement.closest('[id]');
    const data = [...el.attributes].filter((a) => a.name.startsWith('data-') && a.name !== 'data-dikunci').map((a) => '[' + a.name + '="' + CSS.escape(a.value) + '"]').join('');
    const nama = el.getAttribute('name') ? '[name="' + CSS.escape(el.getAttribute('name')) + '"]' : '';
    if (anc && (data || nama)) return { sel: '#' + CSS.escape(anc.id) + ' ' + el.tagName.toLowerCase() + data + nama };
    const daftar = anc ? [...anc.querySelectorAll(el.tagName)] : [];
    return { anc: anc && anc.id, tag: el.tagName, idx: daftar.indexOf(el) };
  }
  function cari(k) {
    if (k.sel) return document.querySelector(k.sel);
    const anc = k.anc && document.getElementById(k.anc);
    return anc ? anc.querySelectorAll(k.tag)[k.idx] || null : null;
  }

  /* ---------- tombol ---------- */
  function gaya() {
    if ($('#urungkan-gaya')) return;
    const g = document.createElement('style'); g.id = 'urungkan-gaya';
    g.textContent = '.urungkan-bar{position:sticky;top:6px;z-index:40;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin:0 0 6px;pointer-events:none}' +
      /* 76.04 (pemilik 23 Des 2026: "warnanya tolong dibuat PELANGI"): latar pelangi, huruf putih bergaris gelap agar tetap terbaca */
      '.urungkan-bar button{pointer-events:auto;width:auto;margin:0;padding:6px 14px;border-radius:999px;border:2px solid #fff;' +
        'background:linear-gradient(90deg,#e53935,#fb8c00,#fdd835,#43a047,#1e88e5,#3949ab,#8e24aa);color:#fff;font-weight:800;font-size:13px;' +
        'text-shadow:0 0 2px #000,0 1px 2px #000;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer}' +
      '.urungkan-bar button:hover:not(:disabled){filter:brightness(1.08);box-shadow:0 3px 10px rgba(0,0,0,.25)}' +
      '.urungkan-bar button:disabled{opacity:.45;filter:saturate(.55);cursor:not-allowed;box-shadow:none}' +
      /* HP: menu sekolah ada di atas, jadi tombol pindah ke pojok kiri bawah */
      '@media (max-width:760px){.urungkan-bar{position:fixed;top:auto;bottom:10px;left:10px;right:auto;margin:0;max-width:calc(100% - 20px);justify-content:flex-start}.urungkan-bar .urungkan-pesan{order:-1;text-align:left}}' +
      '.urungkan-bar .urungkan-pesan{pointer-events:none;order:3;flex-basis:100%;text-align:right;font-size:12.5px;color:#5c4400;display:none}' +
      '.urungkan-bar .urungkan-pesan span{display:inline-block;background:#fff3c0;border:1px solid #f0d77a;border-radius:8px;padding:3px 8px;box-shadow:0 2px 6px rgba(0,0,0,.08)}' +
      '.urungkan-bar .urungkan-pesan.on{display:inline-block}' +
      '@media print{.urungkan-bar{display:none!important}}';
    document.head.appendChild(g);
  }
  function pasangBar() {
    gaya();
    LAYAR.forEach((id) => {
      const s = document.getElementById(id);
      if (!s || s.querySelector(':scope > .urungkan-bar')) return;
      const bar = document.createElement('div'); bar.className = 'urungkan-bar';
      bar.innerHTML = '<span class="urungkan-pesan" aria-live="polite"></span>' +
        '<button type="button" data-urungkan="mundur" title="Batalkan perubahan isian terakhir di layar ini">↶ Urungkan</button>' +
        '<button type="button" data-urungkan="maju" title="Kembalikan perubahan yang baru diurungkan">↷ Ulangi</button>';
      s.prepend(bar);
    });
    segarkan();
  }
  function segarkan() {
    document.querySelectorAll('.urungkan-bar').forEach((bar) => {
      const id = bar.parentElement.id;
      bar.querySelector('[data-urungkan="mundur"]').disabled = !mundur.some((e) => e.layar === id);
      bar.querySelector('[data-urungkan="maju"]').disabled = !maju.some((e) => e.layar === id);
    });
  }
  function kabar(layar, teks) {
    const p = document.querySelector('#' + layar + ' > .urungkan-bar .urungkan-pesan'); if (!p) return;
    p.innerHTML = '<span></span>'; p.firstChild.textContent = teks; p.classList.add('on'); clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('on'), 2500);
  }

  /* ---------- catat ---------- */
  function catat(e) { mundur.push(e); if (mundur.length > BATAS) mundur.shift(); maju = []; segarkan(); }
  document.addEventListener('focusin', (ev) => { const el = ev.target; if (layak(el) && el._urungAwal === undefined) el._urungAwal = nilai(el); }, true);
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (memulihkan) return;
    // pindah rombel/mapel/semester: isi layar berganti, riwayat lama tidak berlaku lagi
    if (el && el.tagName === 'SELECT' && el.id && layarDari(el)) { if (/rombel|semester|kelas|varian|fase|sem$/.test(el.id)) kosongkan(layarDari(el).id); return; }
    if (!layak(el)) return;
    const awal = el._urungAwal === undefined ? (el.type === 'checkbox' || el.type === 'radio' ? !el.checked : '') : el._urungAwal;
    const kini = nilai(el);
    if (awal === kini) return;
    el._urungAwal = kini;
    const layar = layarDari(el).id;
    catat({ jenis: 'kolom', layar, kunci: kunci(el), lama: awal, baru: kini });
    if (typeof window.sesudahUrungkan === 'function') window.sesudahUrungkan(layar);
  }, true);

  function terapkan(e, arah) {
    const v = arah === 'mundur' ? e.lama : e.baru;
    if (e.jenis === 'blok') { e.pulihkan(v); return true; }
    const el = cari(e.kunci);
    if (!el) return false;
    if (el.disabled) return 'terkunci';
    memulihkan = true;
    try {
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = v; else el.value = v;
      el._urungAwal = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } finally { memulihkan = false; }
    try { el.focus({ preventScroll: false }); el.scrollIntoView({ block: 'nearest' }); } catch (x) {}
    if (typeof window.sesudahUrungkan === 'function') window.sesudahUrungkan(e.layar);
    return true;
  }
  function langkah(arah, layar) {
    const dari = arah === 'mundur' ? mundur : maju, ke = arah === 'mundur' ? maju : mundur;
    let i = dari.length - 1; while (i >= 0 && dari[i].layar !== layar) i--;
    if (i < 0) return;
    const e = dari[i];
    const h = terapkan(e, arah);
    if (h === 'terkunci') { kabar(layar, 'Isian ini terkunci, tidak bisa diubah.'); return; }
    dari.splice(i, 1);
    if (!h) { kabar(layar, 'Isian itu sudah tidak tampil di layar.'); segarkan(); return; }
    ke.push(e); segarkan();
    kabar(layar, (arah === 'mundur' ? '↶ Diurungkan' : '↷ Diulangi') + (e.label ? ': ' + e.label : '') + '. Klik Simpan agar tersimpan.');
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('.urungkan-bar button[data-urungkan]');
    if (!b || b.disabled) return;
    langkah(b.dataset.urungkan, b.closest('section[id]').id);
  });

  function kosongkan(layar) { mundur = mundur.filter((e) => layar && e.layar !== layar); maju = maju.filter((e) => layar && e.layar !== layar); segarkan(); }
  // pindah layar: riwayat layar yang ditinggalkan dibuang
  let tampilLalu = '';
  const amati = new MutationObserver(() => {
    const kini = layarTampil().map((s) => s.id).join(',');
    if (kini === tampilLalu) return;
    const lalu = tampilLalu.split(',').filter(Boolean); tampilLalu = kini;
    lalu.forEach((id) => { if (!kini.split(',').includes(id)) kosongkan(id); });
  });
  function mulai() {
    pasangBar();
    LAYAR.forEach((id) => { const s = document.getElementById(id); if (s) amati.observe(s, { attributes: true, attributeFilter: ['class'] }); });
    tampilLalu = layarTampil().map((s) => s.id).join(',');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();

  /* ---------- perubahan sekaligus lewat tombol (76.02) ----------
     index.html mengisi window.URUNGKAN_SUMBER = { 'v-siswa': { ambil(), pasang(keadaan) }, ... }:
     ambil() = data isian layar itu (bisa diubah jadi teks), pasang() = menampilkannya lagi.
     Setiap tombol di layar itu (Isi sama, Terapkan, Centang semua, Tambah baris, hapus, Urutkan, …) diperiksa:
     bila datanya berubah, dicatat sebagai satu langkah yang bisa diurungkan sekali klik. */
  const BUKAN_UBAH = /simpan|salin|unduh|cetak|tampilkan|lihat|beranda|kembali|masuk|periksa|aktifkan|kode|kunci ai/i;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('button');
    if (!b || b.closest('.urungkan-bar')) return;
    const label = (b.textContent || '').replace(/\s+/g, ' ').trim();
    if (!BUKAN_UBAH.test(label)) pantau(b, label);
  }, true);
  // tempel banyak baris (mis. daftar siswa dari Excel) juga satu langkah
  document.addEventListener('paste', (ev) => { if (ev.target && ev.target.matches && ev.target.matches('input, textarea')) pantau(ev.target, 'tempel'); }, true);
  function pantau(el, label) {
    const layar = layarDari(el); if (!layar) return;
    const sumber = (window.URUNGKAN_SUMBER || {})[layar.id]; if (!sumber) return;
    const ambil = () => { const k = sumber.ambil(); return k === undefined ? undefined : { utuh: JSON.stringify(k), data: JSON.stringify(k.d) }; };
    let lama; try { lama = ambil(); } catch (x) { return; }
    if (!lama) return;
    const awal = mundur.length;
    setTimeout(() => {
      if (layar.classList.contains('hidden')) return;
      let baru; try { baru = ambil(); } catch (x) { return; }
      if (!baru || baru.data === lama.data) return;
      const tambahan = mundur.slice(awal);
      if (tambahan.some((e) => e.jenis === 'blok')) return;   // layar sudah mencatatnya sendiri
      mundur.length = Math.min(mundur.length, awal);           // ketikan yang terpicu tombol ini ikut satu langkah
      const nama = label.replace(/^[^\p{L}\p{N}]+/u, '').slice(0, 40) || 'perubahan sekaligus';
      catat({ jenis: 'blok', layar: layar.id, label: '"' + nama + '"', lama: lama.utuh, baru: baru.utuh, pulihkan: (v) => {
        memulihkan = true;
        try { sumber.pasang(JSON.parse(v)); } finally { memulihkan = false; }
      } });
      if (el.isConnected && el.matches('input, textarea, select')) el._urungAwal = nilai(el);   // tidak dicatat dua kali saat kolom ditinggalkan
    }, 0);
  }

  window.URUNGKAN = {
    /** Perubahan besar sekaligus (tempel, kosongkan): lama/baru = keadaan utuh, pulihkan(keadaan) menampilkannya. */
    catatBlok(layar, label, lama, baru, pulihkan) { if (lama === baru) return; catat({ jenis: 'blok', layar, label, lama, baru, pulihkan }); },
    kosongkan,
    jumlah: (layar) => ({ mundur: mundur.filter((e) => e.layar === layar).length, maju: maju.filter((e) => e.layar === layar).length })
  };
})();
