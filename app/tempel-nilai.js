/* 📋 Tempel dari Excel + 🧹 Kosongkan nilai di Input Nilai (70.41, permintaan pemilik 15 Des 2026). Halaman saja.
 * - Tempel: guru menyalin blok nilai dari Excel (semua TP, Tes, Praktik; boleh beserta kolom nama), menempel di kotak,
 *   melihat pratinjau, lalu "Masukkan ke tabel". Baris dicocokkan lewat NAMA bila kolom pertama berisi nama siswa,
 *   selain itu lewat URUTAN (No. Absen di layar). Angka hanya masuk ke layar; tersimpan setelah guru menekan Simpan nilai.
 * - Kosongkan: mengosongkan kotak di layar (semua kolom atau satu kolom). Nilai tersimpan baru terhapus bila guru menekan
 *   Simpan nilai, dan pengaman Simpan (70.30) menanyakan dulu berapa angka yang akan terhapus. Muat ulang = batal.
 * Tombol mengikuti kunci rapor/hanya lihat (kunciLayar mematikan semua tombol di #nl-editor). */
(function () {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normNama = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const angka = v => { const t = String(v ?? '').trim().replace(',', '.'); return t !== '' && !isNaN(Number(t)); };

  function kolomLayar() {
    return NL.tp.map((t, i) => ({ k: t.kode, judul: labelTp(NL, t, i) })).concat(KOLOM_SAS.map(c => ({ k: c.k, judul: c.judul })));
  }
  function gaya() {
    if (document.getElementById('tn-gaya')) return;
    const st = document.createElement('style'); st.id = 'tn-gaya';
    st.textContent = '#tn-jendela{max-width:760px;width:calc(100% - 24px);border:0;border-radius:18px;padding:0;box-shadow:0 20px 60px #0004}' +
      '#tn-jendela::backdrop{background:#0006}#tn-jendela .isi{padding:18px 20px;max-height:84vh;overflow:auto}#tn-jendela h3{margin:0 0 6px}' +
      '#tn-jendela textarea{width:100%;min-height:120px;font:13px/1.4 monospace;border:1px solid #d9cfb8;border-radius:10px;padding:8px;box-sizing:border-box}' +
      '#tn-jendela select{font:inherit;padding:6px 8px;border:1px solid #d9cfb8;border-radius:10px;max-width:100%}' +
      '#tn-jendela .tombol{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#tn-jendela .aman{font-size:13px;color:#5b5446}' +
      '#tn-jendela .tbl{overflow:auto;max-height:44vh;margin-top:10px;border:1px solid #eee3cc;border-radius:10px}' +
      '#tn-jendela table{border-collapse:collapse;font-size:13px;width:100%}#tn-jendela th,#tn-jendela td{border-bottom:1px solid #f0e8d6;padding:4px 6px;text-align:center;white-space:nowrap}' +
      '#tn-jendela th{background:#faf5ea;position:sticky;top:0}#tn-jendela td.nm{text-align:left}#tn-jendela td.salah{background:#fde2e2;color:#8a1c1c;font-weight:700}' +
      '#tn-jendela td.baru{background:#e9f6ec}#tn-jendela .kotak{border:1px solid #f0c98a;background:#fff8ec;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13.5px}' +
      '#tn-jendela label.pil{display:flex;gap:6px;align-items:center;margin:6px 0;font-size:14px}';
    document.head.appendChild(st);
  }
  function jendela() {
    let d = document.getElementById('tn-jendela');
    if (!d) { gaya(); d = document.createElement('dialog'); d.id = 'tn-jendela'; document.body.appendChild(d); }
    return d;
  }

  /* Membaca teks tempelan → { baris: [{nama, nilai: [...] }], pakaiNama } */
  function bacaTempel(teks) {
    const baris = String(teks || '').replace(/\r/g, '').split('\n').filter(r => r.trim() !== '').map(r => r.split('\t'));
    // kolom pertama dianggap nama bila sebagian besar baris berisi huruf di kolom itu
    const berHuruf = baris.filter(r => /[a-z]/i.test(r[0] || '')).length;
    const pakaiNama = baris.length > 0 && berHuruf >= Math.ceil(baris.length / 2);
    // baris judul (mis. "Nama | TP1 | TP2") dilewati: tidak ada angka sama sekali
    const isi = baris.filter(r => r.slice(pakaiNama ? 1 : 0).some(v => angka(v)) || r.slice(pakaiNama ? 1 : 0).every(v => String(v).trim() === ''))
      .filter(r => r.some(v => String(v).trim() !== ''));
    return { pakaiNama, baris: isi.map(r => ({ nama: pakaiNama ? String(r[0]).trim() : '', nilai: (pakaiNama ? r.slice(1) : r).map(v => String(v ?? '').trim()) })) };
  }
  /* Rencana penempatan: siswa layar ↔ baris tempelan, mulai kolom ke-mulai */
  function rencana(baca, mulai) {
    const kol = kolomLayar().slice(mulai), siswa = NL.siswa, pakai = new Set(), hasil = [], takCocok = [];
    baca.baris.forEach((b, i) => {
      let s;
      if (baca.pakaiNama) {
        const n = normNama(b.nama);
        const calon = siswa.filter(x => !pakai.has(x.id) && normNama(x.nama) === n);
        s = calon.length === 1 ? calon[0] : null;
        if (!s) { takCocok.push(b.nama || '(tanpa nama)'); return; }
      } else {
        s = siswa[i];
        if (!s) { takCocok.push('baris ' + (i + 1)); return; }
      }
      pakai.add(s.id);
      hasil.push({ s, isi: kol.map((c, j) => ({ k: c.k, v: b.nilai[j] ?? '' })).filter((x, j) => j < b.nilai.length) });
    });
    return { kol, hasil, takCocok, lebihKolom: Math.max(0, ...baca.baris.map(b => b.nilai.length)) > kol.length };
  }

  function bukaTempel() {
    if (!NL || !NL.siswa) return;
    const d = jendela(), kol = kolomLayar();
    d.innerHTML = '<div class="isi"><h3>📋 Tempel nilai dari Excel</h3>' +
      '<p class="aman">1. Di Excel, blok nilai <b>semua TP sampai Tes/Praktik</b> untuk semua siswa (boleh beserta kolom <b>nama</b> di paling kiri), lalu salin (Ctrl+C).<br>' +
      '2. Tempel di kotak bawah (Ctrl+V, atau di HP tekan lama → Tempel).<br>3. Periksa pratinjau, lalu tekan <b>Masukkan ke tabel</b>, lalu <b>Simpan nilai</b>.</p>' +
      '<textarea id="tn-teks" placeholder="Tempel di sini…"></textarea>' +
      '<label class="pil">Kolom pertama hasil tempelan diisikan ke: <select id="tn-mulai">' + kol.map((c, i) => '<option value="' + i + '">' + e(c.judul) + '</option>').join('') + '</select></label>' +
      '<div id="tn-pratinjau"></div>' +
      '<div class="tombol"><button class="btn" type="button" id="tn-pakai" disabled>Masukkan ke tabel</button><button class="btn ghost" type="button" id="tn-batal">Batal</button></div>' +
      '<p class="aman">Belum tersimpan. Angka hanya masuk ke layar; tekan <b>Simpan nilai</b> sesudahnya.</p></div>';
    const perbarui = () => {
      const baca = bacaTempel(d.querySelector('#tn-teks').value), mulai = Number(d.querySelector('#tn-mulai').value) || 0;
      const w = d.querySelector('#tn-pratinjau'), tombol = d.querySelector('#tn-pakai');
      if (!baca.baris.length) { w.innerHTML = ''; tombol.disabled = true; return; }
      const r = rencana(baca, mulai);
      const salah = r.hasil.reduce((n, h) => n + h.isi.filter(x => x.v !== '' && (!angka(x.v) || Number(String(x.v).replace(',', '.')) < 0 || Number(String(x.v).replace(',', '.')) > 100)).length, 0);
      w.innerHTML = '<div class="aman" style="margin-top:8px">' + (baca.pakaiNama ? 'Dicocokkan lewat <b>nama siswa</b>.' : 'Dicocokkan lewat <b>urutan</b> (baris 1 = No. Absen 1 di layar).') +
        ' <b>' + r.hasil.length + '</b> dari ' + NL.siswa.length + ' siswa akan diisi.</div>' +
        (r.takCocok.length ? '<div class="kotak">⚠️ ' + r.takCocok.length + (baca.pakaiNama ? ' nama tidak ditemukan atau ganda di layar, dilewati: ' : ' baris melebihi jumlah siswa, dilewati: ') + e(r.takCocok.join(', ')) + '</div>' : '') +
        (r.lebihKolom ? '<div class="kotak">⚠️ Ada kolom lebih banyak daripada kolom di layar. Kolom yang berlebih diabaikan. Periksa pilihan "Kolom pertama".</div>' : '') +
        (salah ? '<div class="kotak">⚠️ ' + salah + ' isian bukan angka 0–100 (ditandai merah). Tetap dimasukkan agar bisa Anda betulkan di tabel.</div>' : '') +
        '<div class="tbl"><table><thead><tr><th>No</th><th>Nama di layar</th>' + r.kol.map(c => '<th>' + e(c.judul) + '</th>').join('') + '</tr></thead><tbody>' +
        r.hasil.map(h => '<tr><td>' + (NL.siswa.indexOf(h.s) + 1) + '</td><td class="nm">' + e(h.s.nama) + '</td>' +
          r.kol.map(c => { const x = h.isi.find(y => y.k === c.k); if (!x) return '<td></td>';
            const buruk = x.v !== '' && (!angka(x.v) || Number(x.v.replace(',', '.')) < 0 || Number(x.v.replace(',', '.')) > 100);
            return '<td class="' + (buruk ? 'salah' : 'baru') + '">' + e(x.v) + '</td>'; }).join('') + '</tr>').join('') + '</tbody></table></div>';
      tombol.disabled = !r.hasil.length;
      tombol.onclick = () => {
        let n = 0;
        r.hasil.forEach(h => { h.isi.forEach(x => { NL_ISI[h.s.id][x.k] = x.v; n++; }); NL_BASI[h.s.id] = true; });
        NL_UBAH = true; simpanDrafNilai(); renderNilai(); d.close();
        pesan('#nl-msg', n + ' isian dari Excel masuk ke tabel (' + r.hasil.length + ' siswa)' + (r.takCocok.length ? ', ' + r.takCocok.length + ' baris dilewati' : '') +
          '. Periksa lalu klik Simpan nilai.', !r.takCocok.length);
      };
    };
    d.querySelector('#tn-teks').addEventListener('input', perbarui);
    d.querySelector('#tn-mulai').addEventListener('change', perbarui);
    d.querySelector('#tn-batal').onclick = () => d.close();
    if (!d.open) d.showModal();
    d.querySelector('#tn-teks').focus();
  }

  function bukaKosongkan() {
    if (!NL || !NL.siswa) return;
    const d = jendela(), kol = kolomLayar();
    const terisi = k => NL.siswa.filter(s => String((NL_ISI[s.id] || {})[k] ?? '').trim() !== '').length;
    d.innerHTML = '<div class="isi"><h3>🧹 Kosongkan nilai di layar</h3>' +
      '<p class="aman">Dipakai bila banyak nilai salah dan ingin diisi ulang. Yang dikosongkan hanya kotak di layar ini (' + e(NL.mapel ? NL.mapel.nama : '') +
      ', ' + NL.siswa.length + ' siswa). <b>Nilai tersimpan belum terhapus</b> sampai Anda menekan <b>Simpan nilai</b>, dan saat itu Anda akan ditanya lagi. ' +
      'Berubah pikiran? Muat ulang halaman sebelum menekan Simpan.</p>' +
      '<label class="pil"><input type="radio" name="tn-apa" value="semua" checked> Semua kolom (' + kol.map(c => e(c.judul)).join(', ') + ')</label>' +
      '<label class="pil"><input type="radio" name="tn-apa" value="satu"> Hanya kolom: <select id="tn-kolom">' + kol.map(c => '<option value="' + e(c.k) + '">' + e(c.judul) + ' (' + terisi(c.k) + ' terisi)</option>').join('') + '</select></label>' +
      '<div class="tombol"><button class="btn" type="button" id="tn-kosong">Kosongkan</button><button class="btn ghost" type="button" id="tn-batal">Batal</button></div></div>';
    d.querySelector('#tn-batal').onclick = () => d.close();
    d.querySelector('#tn-kolom').addEventListener('change', () => { d.querySelector('input[name="tn-apa"][value="satu"]').checked = true; });
    d.querySelector('#tn-kosong').onclick = () => {
      const satu = d.querySelector('input[name="tn-apa"]:checked').value === 'satu';
      const daftar = satu ? [d.querySelector('#tn-kolom').value] : kol.map(c => c.k);
      let n = 0;
      NL.siswa.forEach(s => { const isi = NL_ISI[s.id] = NL_ISI[s.id] || {}; daftar.forEach(k => { if (String(isi[k] ?? '').trim() !== '') { isi[k] = ''; n++; } }); NL_BASI[s.id] = true; });
      NL_UBAH = true; simpanDrafNilai(); renderNilai(); d.close();
      pesan('#nl-msg', n + ' kotak dikosongkan di layar. Isi ulang atau tempel dari Excel, lalu klik Simpan nilai. Nilai tersimpan baru terhapus setelah Simpan (Anda akan ditanya dulu).', true);
    };
    if (!d.open) d.showModal();
  }

  function pasang() {
    const simpan = document.getElementById('nl-simpan');
    if (!simpan || document.getElementById('nl-tempel')) return;
    const b1 = document.createElement('button'); b1.type = 'button'; b1.id = 'nl-tempel'; b1.className = 'btn ghost small'; b1.style.width = 'auto';
    b1.textContent = '📋 Tempel dari Excel'; b1.title = 'Tempel nilai semua TP, Tes, dan Praktik dari Excel sekaligus';
    const b2 = document.createElement('button'); b2.type = 'button'; b2.id = 'nl-kosongkan'; b2.className = 'btn ghost small'; b2.style.width = 'auto';
    b2.textContent = '🧹 Kosongkan nilai'; b2.title = 'Kosongkan kotak nilai di layar bila banyak yang salah (terhapus hanya setelah Simpan)';
    simpan.insertAdjacentElement('afterend', b2); simpan.insertAdjacentElement('afterend', b1);
    b1.addEventListener('click', bukaTempel); b2.addEventListener('click', bukaKosongkan);
  }
  if (typeof document !== 'undefined') pasang();
  window.TEMPEL_NILAI = { bacaTempel };
})();
