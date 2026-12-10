/* 🔄 Ambil ketidakhadiran dari Presensi Digital — KHUSUS SD N Bugangin (NPSN 20321653), 10 Des 2026.
   Di Catatan Wali Kelas → Ketidakhadiran: wali kelas memasukkan sandi guru Presensi, memilih rentang tanggal,
   lalu kolom Sakit / Izin / Tanpa Ket. terisi dari total Presensi Digital (aplikasi sekolah sendiri).
   Siswa dicocokkan lewat nama. Tidak ada yang tersimpan sampai wali kelas menekan tombol Simpan yang sudah ada.
   Sekolah lain dan Berkas Offline tidak melihat kotak ini. Server Daftar Nilai Digital tidak berubah. */
(function () {
  const NPSN = '20321653';
  const ALAMAT = 'https://script.google.com/macros/s/AKfycbwlW-dmXA93oPWO03GVUhirEt2Smu1dPzhRoST4xQwlpSiNKVZRamVwp1M5enwfXu1N/exec';
  const q = s => document.querySelector(s);
  const normNama = t => String(t ?? '').toUpperCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019`.]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim();
  const escH = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tglIndo = k => k ? Number(k.slice(8, 10)) + ' ' + BULAN[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4) : '';

  function bolehTampil() {
    return typeof NPSN_AKTIF !== 'undefined' && NPSN_AKTIF === NPSN && !window.OFFLINE_API && typeof WK !== 'undefined' && WK && WK.rombel;
  }
  function rentangBawaan() {
    const th = String(WK.tahunAjaran || '').match(/(\d{4})\D+(\d{4})/);
    const a = th ? th[1] : String(new Date().getFullYear()), b = th ? th[2] : String(Number(a) + 1);
    return Number(WK.semester) === 2 ? [b + '-01-01', b + '-06-30'] : [a + '-07-01', a + '-12-12'];
  }

  function pasangKotak() {
    if (q('#ph-box')) return;
    const box = document.createElement('details');
    box.id = 'ph-box'; box.className = 'ph-box hidden';
    box.innerHTML =
      '<summary><b>🔄 Ambil dari Presensi Digital</b> <span class="sub">(khusus SD N Bugangin)</span></summary>' +
      '<p class="hint">Jumlah Sakit, Izin, dan Tanpa Keterangan diambil dari Presensi Digital sekolah untuk rentang tanggal di bawah. ' +
      'Angka di tabel <b>belum tersimpan</b> sampai Bapak/Ibu memeriksa lalu menekan <b>Simpan ketidakhadiran &amp; catatan</b>. Catatan wali kelas tidak berubah.</p>' +
      '<div class="ph-isian">' +
      '<label>Sandi guru Presensi<input type="password" id="ph-sandi" autocomplete="off"></label>' +
      '<label>Dari tanggal<input type="date" id="ph-mulai"></label>' +
      '<label>Sampai tanggal<input type="date" id="ph-sampai"></label>' +
      '<label class="hidden" id="ph-kelas-wrap">Kelas di Presensi<select id="ph-kelas"></select></label>' +
      '</div>' +
      '<button class="btn btn-3d small" type="button" id="ph-ambil" style="width:auto">🔄 Ambil angka kehadiran</button>' +
      '<div class="msg" id="ph-msg"></div><div id="ph-hasil"></div>';
    const tabel = q('#wk-hadir .toolbar');
    tabel.parentNode.insertBefore(box, tabel);
    const gaya = document.createElement('style');
    gaya.textContent = '.ph-box{margin:10px 0;padding:10px 14px;border:2px solid #2e7d32;border-radius:12px;background:#f1f8f1}' +
      '.ph-box summary{cursor:pointer;font-size:16px}.ph-isian{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}' +
      '.ph-isian label{display:flex;flex-direction:column;font-weight:600;font-size:14px;gap:4px;min-width:150px}' +
      '.ph-isian input,.ph-isian select{padding:8px;font-size:15px;border:1px solid #9ab;border-radius:8px}' +
      '.ph-hasil-tbl td.beda{background:#fff3c4;font-weight:700}.ph-takcocok{background:#fff4f2}';
    document.head.appendChild(gaya);
    q('#ph-ambil').addEventListener('click', ambil);
  }

  function segarkan() {
    pasangKotak();
    const box = q('#ph-box'), tampil = bolehTampil();
    box.classList.toggle('hidden', !tampil);
    if (!tampil) return;
    const kunci = WK.rombel.id + '|' + WK.semester;
    if (box.dataset.kunci !== kunci) {
      box.dataset.kunci = kunci;
      const [m, s] = rentangBawaan();
      q('#ph-mulai').value = m; q('#ph-sampai').value = s;
      q('#ph-hasil').innerHTML = ''; q('#ph-msg').textContent = '';
      q('#ph-kelas-wrap').classList.add('hidden'); q('#ph-kelas').innerHTML = '';
    }
  }

  async function ambil() {
    const tombol = q('#ph-ambil'), msg = q('#ph-msg');
    const sandi = q('#ph-sandi').value, mulai = q('#ph-mulai').value, sampai = q('#ph-sampai').value;
    if (!sandi) return pesan('#ph-msg', 'Isi sandi guru Presensi Digital dulu.', false);
    if (!mulai || !sampai || mulai > sampai) return pesan('#ph-msg', 'Periksa tanggal: "Dari" harus sebelum "Sampai".', false);
    const kunciAwal = q('#ph-box').dataset.kunci;
    tombol.disabled = true; msg.className = 'msg'; msg.textContent = '⏳ Mengambil dari Presensi Digital…'; msg.style.display = 'block';
    let res;
    try {
      const r = await fetch(ALAMAT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ aksi: 'rekapRapor', sandi, kelas: WK.rombel.kelas, kelasPresensi: q('#ph-kelas').value || '', mulai, sampai }) });
      res = await r.json();
    } catch (e) {
      res = { ok: false, pesan: 'Presensi Digital belum dapat dihubungi. Periksa internet lalu coba lagi.' };
    } finally { tombol.disabled = false; }
    if (q('#ph-box').dataset.kunci !== kunciAwal) return;   // rombel/semester diganti saat menunggu
    if (!res.ok) {
      if (res.pilihan && res.pilihan.length) {
        q('#ph-kelas').innerHTML = res.pilihan.map(k => '<option>' + escH(k) + '</option>').join('');
        q('#ph-kelas-wrap').classList.remove('hidden');
      }
      if (res.sandiSalah) q('#ph-sandi').value = '';
      return pesan('#ph-msg', res.pesan || 'Belum berhasil mengambil data.', false);
    }
    terapkan(res);
  }

  function terapkan(res) {
    const perNama = {};
    res.siswa.forEach(p => { const n = normNama(p.nama); perNama[n] = perNama[n] ? 'ganda' : p; });
    const dipakai = new Set(), baris = [];
    let berubah = 0;
    WK.siswa.forEach(s => {
      const p = perNama[normNama(s.nama)];
      if (!p || p === 'ganda') { baris.push({ s, ket: p === 'ganda' ? 'nama ganda di Presensi, isi manual' : 'tidak ditemukan di Presensi, isi manual' }); return; }
      dipakai.add(p);
      const isi = WK_HADIR[s.id], baru = { sakit: String(p.sakit), izin: String(p.izin), alpa: String(p.alpa) };
      const beda = WK_HARI.filter(h => String(isi[h.k] ?? '') !== baru[h.k]).map(h => h.k);
      WK_HARI.forEach(h => { isi[h.k] = baru[h.k]; });
      if (beda.length) berubah++;
      baris.push({ s, p, beda, ket: p.lain ? p.lain + ' hari berstatus lain (tidak dihitung)' : '' });
    });
    const sisa = res.siswa.filter(p => !dipakai.has(p));
    const cocok = baris.filter(b => b.p).length;
    if (cocok) { WK_UBAH.hadir = true; simpanDrafHadir(); renderHadir(); }
    pesan('#ph-msg', cocok
      ? '✅ ' + cocok + ' dari ' + WK.siswa.length + ' siswa terisi (' + berubah + ' berubah). Periksa angka di tabel, lalu klik Simpan ketidakhadiran & catatan.'
      : 'Tidak ada nama yang cocok. Periksa ejaan nama siswa di Presensi Digital dan di aplikasi ini.', !!cocok);
    q('#ph-hasil').innerHTML =
      '<p class="sub" style="margin:8px 0">' + escH(res.kelas) + ' · ' + tglIndo(res.mulai) + ' sampai ' + tglIndo(res.sampai) + ' · <b>' + res.hariEfektif + ' hari sekolah</b>' +
      (res.dihitungSampai && res.dihitungSampai < res.sampai ? ' (dihitung sampai ' + tglIndo(res.dihitungSampai) + ')' : '') + '<br>Libur yang tercatat di Presensi: ' +
      (res.libur.length ? res.libur.map(l => tglIndo(l.tanggal) + ' (' + escH(l.keterangan) + ')').join(', ') : '<b>tidak ada</b>') +
      '. Libur yang belum tercatat di Presensi terhitung Tanpa Keterangan.</p>' +
      (sisa.length ? '<div class="msg err" style="display:block">Ada di Presensi tetapi tidak ada di rombel ini: ' + sisa.map(p => escH(p.nama)).join(', ') + '.</div>' : '') +
      '<details' + (baris.some(b => !b.p) ? ' open' : '') + '><summary>Lihat rincian per siswa</summary><div class="tbl"><table class="siswa ph-hasil-tbl"><thead><tr><th>No. Absen</th><th>Nama</th><th>Sakit</th><th>Izin</th><th>Tanpa Ket.</th><th>Keterangan</th></tr></thead><tbody>' +
      baris.map(b => '<tr' + (b.p ? '' : ' class="ph-takcocok"') + '><td>' + escH(b.s.no) + '</td><td>' + escH(b.s.nama) + '</td>' +
        (b.p ? WK_HARI.map(h => '<td' + (b.beda.includes(h.k) ? ' class="beda" title="berubah"' : '') + ' style="text-align:center">' + escH(b.p[h.k]) + '</td>').join('') : '<td colspan="3"></td>') +
        '<td class="sub">' + escH(b.ket || '✓') + '</td></tr>').join('') + '</tbody></table></div></details>';
  }

  // Kotak ikut tampil setiap kali tabel ketidakhadiran digambar ulang (ganti rombel/semester)
  const asli = window.renderHadir;
  if (typeof asli === 'function') {
    window.renderHadir = function () { const h = asli.apply(this, arguments); try { segarkan(); } catch (e) { /* jangan ganggu tabel */ } return h; };
  }
})();
