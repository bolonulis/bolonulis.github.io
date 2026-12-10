// Tiruan layanan Apps Script di memori, untuk menguji rkt/server/*.gs di Node.
const crypto = require('crypto');
const zlib = require('zlib');

function buatPalsu() {
  const waktu = { geser: 0, sekarang() { return Date.now() + waktu.geser; }, maju(ms) { waktu.geser += ms; } };

  // ---- Spreadsheet ----
  function buatLembar(nama) {
    const baris = [];
    let maxBaris = 1000;  // seperti Sheets sungguhan: menulis di luar getMaxRows() melempar galat
    const lembar = {
      nama, baris, formatBaris: {},
      getName: () => nama,
      getLastRow: () => baris.length,
      getLastColumn: () => baris.reduce((m, b) => Math.max(m, b.length), 0),
      appendRow(b) { baris.push(Array.from(b)); if (baris.length > maxBaris) maxBaris = baris.length; return lembar; },
      insertRowsAfter(pos, n) { if (pos > maxBaris) throw new Error('insertRowsAfter di luar lembar'); maxBaris += n; return lembar; },
      deleteRow(n) { baris.splice(n - 1, 1); return lembar; },
      setFrozenRows() { return lembar; },
      getDataRange() { return lembar.getRange(1, 1, Math.max(baris.length, 1), Math.max(lembar.getLastColumn(), 1)); },
      getRange(r, c, nr, nc) {
        nr = nr || 1; nc = nc || 1;
        if (r + nr - 1 > maxBaris) throw new Error('Rentang di luar lembar: baris ' + (r + nr - 1) + ' > ' + maxBaris);
        return {
          getValues() {
            const hasil = [];
            for (let i = 0; i < nr; i++) {
              const b = baris[r - 1 + i] || [], x = [];
              for (let j = 0; j < nc; j++) x.push(b[c - 1 + j] === undefined ? '' : b[c - 1 + j]);
              hasil.push(x);
            }
            return hasil;
          },
          setValues(m) {
            m.forEach((b, i) => {
              while (baris.length < r + i) baris.push([]);
              b.forEach((v, j) => { baris[r - 1 + i][c - 1 + j] = v; });
            });
            return this;
          },
          // seperti Sheets: isi dikosongkan; getLastRow() lalu menunjuk baris terakhir yang masih berisi
          clearContent() {
            for (let i = 0; i < nr; i++) { const b = baris[r - 1 + i]; if (b) for (let j = 0; j < nc; j++) b[c - 1 + j] = ''; }
            while (baris.length && baris[baris.length - 1].every((v) => v === '' || v === undefined)) baris.pop();
            return this;
          },
          setValue(v) { return this.setValues([[v]]); },
          getValue() { return this.getValues()[0][0]; },
          setNumberFormat(f) { for (let i = 0; i < nr; i++) lembar.formatBaris[r + i] = f; return this; },
        };
      },
      setNumberFormat() { return lembar; },
      getMaxColumns: () => 26,
      getMaxRows: () => maxBaris,
    };
    return lembar;
  }
  const lembarLembar = {};
  const ss = {
    getSheetByName: (n) => lembarLembar[n] || null,
    insertSheet(n) { lembarLembar[n] = buatLembar(n); return lembarLembar[n]; },
  };
  // Menu tiruan: SpreadsheetApp.getUi().createMenu(n).addItem(l, fn).addToUi() dicatat di menu.daftar.
  const menu = { daftar: [] };
  const ui = {
    createMenu(nama) {
      const m = { nama, item: [] };
      const b = { addItem(label, fn) { m.item.push({ label, fn }); return b; }, addSeparator() { return b; }, addToUi() { menu.daftar.push(m); return b; } };
      return b;
    },
  };
  const SpreadsheetApp = { getActive: () => ss, getActiveSpreadsheet: () => ss, getUi: () => ui };
  // Browser tiruan: jawaban inputBox diambil dari antrean browser.jawaban.
  const browser = { jawaban: [], pesan: [], prompt: [] };
  const Browser = {
    Buttons: { OK: 'OK' },
    inputBox(p) { browser.prompt.push(p); return browser.jawaban.length ? browser.jawaban.shift() : 'cancel'; },
    msgBox(t) { browser.pesan.push(t); return 'ok'; },
  };

  // ---- Drive ----
  let idBerikut = 1;
  const semuaFile = {}, semuaFolder = {};
  function iterator(daftar) { let i = 0; return { hasNext: () => i < daftar.length, next: () => daftar[i++] }; }
  function buatFile(nama, isi, induk) {
    const f = {
      id: 'file' + idBerikut++, nama, isi: String(isi), sampah: false, induk,
      getId: () => f.id, getName: () => f.nama,
      getBlob: () => ({ getDataAsString: () => f.isi }),
      setContent(s) { f.isi = String(s); return f; },
      setTrashed(t) { f.sampah = !!t; return f; },
    };
    semuaFile[f.id] = f;
    return f;
  }
  function buatFolder(nama) {
    const fo = {
      id: 'folder' + idBerikut++, nama, anak: [], berkas: [],
      getId: () => fo.id, getName: () => fo.nama,
      createFolder(n) { const x = buatFolder(n); fo.anak.push(x); return x; },
      getFoldersByName: (n) => iterator(fo.anak.filter((x) => x.nama === n)),
      getFolders: () => iterator(fo.anak.slice()),
      createFile(n, isi) { const f = buatFile(n, isi, fo); fo.berkas.push(f); return f; },
      getFiles: () => iterator(fo.berkas.filter((f) => !f.sampah)),
      getFilesByName: (n) => iterator(fo.berkas.filter((f) => !f.sampah && f.nama === n)),
    };
    semuaFolder[fo.id] = fo;
    return fo;
  }
  const akar = buatFolder('Drive saya');
  const DriveApp = {
    getRootFolder: () => akar,
    createFolder: (n) => akar.createFolder(n),
    getFoldersByName: (n) => akar.getFoldersByName(n),
    getFolderById(id) { if (!semuaFolder[id]) throw new Error('Folder tidak ada'); return semuaFolder[id]; },
    getFileById(id) { if (!semuaFile[id] || semuaFile[id].sampah) throw new Error('Berkas tidak ada'); return semuaFile[id]; },
  };

  // ---- UrlFetchApp: penangan(url, opsi) -> {code, body} diatur oleh tes ----
  const UrlFetchApp = {
    penangan: () => ({ code: 404, body: '{}' }),
    permintaan: [],
    fetch(url, opsi) {
      UrlFetchApp.permintaan.push({ url, opsi });
      const r = UrlFetchApp.penangan(url, opsi);
      return { getResponseCode: () => r.code, getContentText: () => (typeof r.body === 'string' ? r.body : JSON.stringify(r.body)) };
    },
  };

  function blobTiruan(buf, jenis) {
    return { _buf: buf, getContentType: () => jenis || 'application/octet-stream', getDataAsString: () => buf.toString('utf8'),
      getBytes: () => Array.from(buf).map((x) => (x > 127 ? x - 256 : x)) };
  }
  // ---- Utilities ----
  const Utilities = {
    DigestAlgorithm: { SHA_256: 'SHA_256' },
    getUuid: () => crypto.randomUUID(),
    computeDigest(alg, s) {
      if (alg !== 'SHA_256') throw new Error('algoritma tidak didukung');
      return Array.from(crypto.createHash('sha256').update(String(s), 'utf8').digest()).map((b) => (b > 127 ? b - 256 : b));
    },
    base64Encode(x) { return Buffer.from(typeof x === 'string' ? x : Uint8Array.from(x.map((b) => b & 255))).toString('base64'); },
    // Blob tiruan: byte bertanda (-128..127) seperti Apps Script.
    newBlob(data, jenis) { return blobTiruan(typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(Uint8Array.from(data.map((x) => x & 255))), jenis); },
    base64Decode(s) { return Array.from(Buffer.from(String(s), 'base64')).map((x) => (x > 127 ? x - 256 : x)); },
    gzip(blob) { return blobTiruan(zlib.gzipSync(blob._buf), 'application/x-gzip'); },
    ungzip(blob) { return blobTiruan(zlib.gunzipSync(blob._buf), 'application/octet-stream'); },
  };

  // ---- CacheService (TTL mengikuti jam tiruan) ----
  const isiCache = {};
  const cache = {
    putLog: [],
    get(k) { const e = isiCache[k]; if (!e) return null; if (e.sampai <= waktu.sekarang()) { delete isiCache[k]; return null; } return e.v; },
    put(k, v, detik) { cache.putLog.push({ k, detik }); isiCache[k] = { v: String(v), sampai: waktu.sekarang() + (detik || 600) * 1000 }; },
    remove(k) { delete isiCache[k]; },
  };
  const CacheService = { getScriptCache: () => cache };

  // ---- LockService ----
  const kunci = { dipegang: 0, jumlahWait: 0, waitLock() { kunci.dipegang++; kunci.jumlahWait++; }, releaseLock() { kunci.dipegang--; } };
  const LockService = { getScriptLock: () => kunci };

  // ---- PropertiesService ----
  const prop = {};
  const props = { getProperty: (k) => (k in prop ? prop[k] : null), setProperty(k, v) { prop[k] = String(v); return props; } };
  const PropertiesService = { getScriptProperties: () => props };

  // ---- ContentService ----
  const ContentService = {
    MimeType: { JSON: 'JSON', TEXT: 'TEXT' },
    createTextOutput(s) { const o = { isi: s, getContent: () => s, setMimeType() { return o; } }; return o; },
  };

  const konsol = { error() {}, log() {}, warn() {} };

  return {
    globals: { Browser, SpreadsheetApp, DriveApp, UrlFetchApp, Utilities, CacheService, LockService, PropertiesService, ContentService, console: konsol },
    waktu, menu, browser, ss, lembar: lembarLembar, akar, semuaFile, semuaFolder, props, kunci, cache, UrlFetchApp, DriveApp,
  };
}

module.exports = { buatPalsu };
