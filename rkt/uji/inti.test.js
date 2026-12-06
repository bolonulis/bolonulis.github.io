const test = require('node:test');
const assert = require('node:assert/strict');
const { muatGas } = require('./muat-gas');

const g = muatGas(['rkt/server/Inti.gs'], {});
const peran = (lama, baru, p) => g.periksaSimpanPeran(lama, baru, p);

test('npsnSah', () => {
  assert.equal(g.npsnSah('12345678'), true);
  assert.equal(g.npsnSah('2032165'), false);
  assert.equal(g.npsnSah('2032165a'), false);
  assert.equal(g.npsnSah(''), false);
});

test('taSah', () => {
  assert.equal(g.taSah('2026/2027'), true);
  assert.equal(g.taSah('2026/2028'), false);
});

test('normalEmail & adalahBelajarId', () => {
  assert.equal(g.normalEmail('  Budi@Guru.ID '), 'budi@guru.id');
  assert.equal(g.adalahBelajarId('a@guru.sd.belajar.id'), true);
  assert.equal(g.adalahBelajarId('a@contoh.id'), false);
});

test('samarkanEmail', () => {
  assert.equal(g.samarkanEmail('budi.s@guru.sd.belajar.id'), 'bu***@…belajar.id');
  assert.equal(g.samarkanEmail('ab@x.id'), 'a***@x.id');
});

test('buatKode', () => {
  assert.equal(g.buatKode(() => 0), 'AAAAAAAA');
  assert.match(g.buatKode(Math.random), /^[A-HJ-NP-Z2-9]{8}$/);
});

test('periksaIsi', () => {
  assert.equal(g.periksaIsi({ demo: true }).kode, 'DATA_CONTOH');
  assert.equal(g.periksaIsi({ x: 'a'.repeat(2097152) }).kode, 'TERLALU_BESAR');
  assert.equal(g.periksaIsi([]).kode, 'TIDAK_VALID');
  assert.equal(g.periksaIsi(null).kode, 'TIDAK_VALID');
  assert.equal(g.periksaIsi({ a: 1 }).ok, true);
});

test('PERAN', () => {
  assert.deepEqual(Array.from(g.PERAN), ['pemilik', 'penyusun', 'pembaca']);
});

test('periksaSimpanPeran: pemilik dan penyusun boleh, pembaca tidak (putusan 6 Des 2026)', () => {
  assert.equal(peran(null, { kandidat: [{ id: 'a', acc: true }] }, 'pemilik').ok, true);
  assert.equal(peran({}, {}, 'pembaca').ok, false);
  assert.equal(peran({}, {}, 'lain').ok, false);
  assert.equal(peran({}, {}, undefined).ok, false);
});

test('penyusun boleh ACC, mengubah urutan, dan mengosongkan urutPrioritas', () => {
  const l = { kandidat: [{ id: 'a', acc: false }], rencana: { r1: { acc: false } }, urutPrioritas: ['a', 'b'] };
  assert.equal(peran(l, { kandidat: [{ id: 'a', acc: true }], rencana: { r1: { acc: true } }, urutPrioritas: ['b', 'a'] }, 'penyusun').ok, true);
  assert.equal(peran(l, { kandidat: [{ id: 'a', acc: 1 }], urutPrioritas: [] }, 'penyusun').ok, true);
  assert.equal(peran(null, { kandidat: [{ id: 'a' }], rencana: {}, urutPrioritas: [] }, 'penyusun').ok, true);
});

test('samarkanEmail: hanya dua label terakhir domain, diawali elipsis', () => {
  assert.equal(g.samarkanEmail('budi@guru.sd.belajar.id'), 'bu***@…belajar.id');
  assert.equal(g.samarkanEmail('budi@sd.belajar.id'), 'bu***@…belajar.id');
  assert.equal(g.samarkanEmail('ab@x.id'), 'a***@x.id');
  assert.equal(g.samarkanEmail('Budi@Example.com'), 'bu***@example.com');
});
