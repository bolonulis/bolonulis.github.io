// Lokasi pustaka xlsx dan docx untuk uji Playwright: env XLSX_JS / DOCX_JS, lalu paket terpasang (npm), lalu cadangan lokal bila ada.
const fs = require('fs');
const CADANGAN = '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/';
function cari(env, paket, cadangan) {
  if (process.env[env]) return process.env[env];
  try { return require.resolve(paket, { paths: [process.cwd(), __dirname] }); } catch (e) { /* lanjut */ }
  if (fs.existsSync(CADANGAN + cadangan)) return CADANGAN + cadangan;
  console.log('GAGAL: pustaka tidak ditemukan; set XLSX_JS dan DOCX_JS (jalur ke xlsx.full.min.js dan index.iife.js)');
  process.exit(1);
}
module.exports = {
  XL: cari('XLSX_JS', 'xlsx/dist/xlsx.full.min.js', 'xlsx/dist/xlsx.full.min.js'),
  DX: cari('DOCX_JS', 'docx/dist/index.iife.js', 'docx/dist/index.iife.js'),
};
