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
  assert.equal(g.adalahBelajarId('a@gmail.com'), false);
});

test('samarkanEmail', () => {
  assert.equal(g.samarkanEmail('budi.s@guru.sd.belajar.id'), 'bu***@guru.sd.belajar.id');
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

test('pemilik selalu ok, pembaca tidak', () => {
  assert.equal(peran(null, { kandidat: [{ id: 'a', acc: true }] }, 'pemilik').ok, true);
  assert.equal(peran({}, {}, 'pembaca').ok, false);
});

test('penyusun: acc kandidat', () => {
  const l = { kandidat: [{ id: 'a', acc: false }] };
  assert.equal(peran(l, { kandidat: [{ id: 'a', acc: true }] }, 'penyusun').ok, false);
  const l2 = { kandidat: [{ id: 'a', acc: true }] };
  assert.equal(peran(l2, { kandidat: [{ id: 'a', acc: false }] }, 'penyusun').ok, true);
  assert.equal(peran(l2, { kandidat: [{ id: 'a', acc: true }] }, 'penyusun').ok, true);
  assert.equal(peran(l, { kandidat: [{ id: 'a', acc: false }, { id: 'b', acc: true }] }, 'penyusun').ok, false);
});

test('penyusun: acc rencana', () => {
  const l = { rencana: { r1: { acc: false } } };
  assert.equal(peran(l, { rencana: { r1: { acc: true } } }, 'penyusun').ok, false);
  assert.equal(peran({}, { rencana: { r1: { acc: true } } }, 'penyusun').ok, false);
  assert.equal(peran({ rencana: { r1: { acc: true } } }, { rencana: { r1: { acc: true } } }, 'penyusun').ok, true);
});

test('penyusun: urutPrioritas', () => {
  const u = (a, b) => peran({ urutPrioritas: a }, { urutPrioritas: b }, 'penyusun').ok;
  assert.equal(u(['a', 'b', 'c'], ['a', 'c']), true);
  assert.equal(u(['a', 'b'], ['b', 'a']), false);
  assert.equal(u(['a', 'b'], []), true);
  assert.equal(u([], ['a']), false);
});

test('penyusun: lama null tanpa acc ok', () => {
  assert.equal(peran(null, { kandidat: [{ id: 'a' }], rencana: {}, urutPrioritas: [] }, 'penyusun').ok, true);
});

test('penyusun: id bernama properti Object tidak lolos', () => {
  for (const id of ['constructor', 'toString', '__proto__']) {
    assert.equal(peran({ kandidat: [] }, { kandidat: [{ id, acc: true }] }, 'penyusun').ok, false, id);
  }
  const lama = JSON.parse('{"rencana":{}}');
  for (const id of ['constructor', '__proto__']) {
    const baru = JSON.parse('{"rencana":{"' + id + '":{"acc":true}}}');
    assert.equal(peran(lama, baru, 'penyusun').ok, false, 'rencana ' + id);
  }
});
