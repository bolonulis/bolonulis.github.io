/* Suara kertas dibuat sendiri dengan hitungan, tanpa rekaman siapa pun. */
/** Gelombang suara satu lembar kertas dibalik. jenis 'balik' = lembar penuh, 'pegang' = gemerisik pelan saat kertas diangkat. */
function gelombangKertas(laju, jenis, acak) {
  acak = acak || Math.random;
  const pelan = jenis === 'pegang', lama = pelan ? 0.2 : 0.62, n = Math.floor(laju * lama), d = new Float32Array(n);
  const sudut = f => 1 - Math.exp(-2 * Math.PI * f / laju);
  let a = 0, b = 0, c = 0, retak = 0, luruh = 0.9;
  for (let i = 0; i < n; i++) {
    const t = i / laju, x = t / lama, w = acak() * 2 - 1;
    // Desir: kertas menyapu udara, makin nyaring lalu mereda.
    const desir = pelan ? Math.sin(Math.PI * x) * 0.25 : Math.pow(Math.sin(Math.PI * Math.min(1, x / 0.86)), 1.6);
    const f = 1400 + 3800 * Math.sin(Math.PI * Math.min(1, x * 1.1));
    a += sudut(f) * (w - a); b += sudut(650) * (a - b);
    // Gemerisik: letupan sangat pendek yang datang tidak teratur.
    if (acak() < (pelan ? 160 : 60 + 260 * desir) / laju) { retak = Math.pow(acak(), 2.5) * (pelan ? 0.55 : 0.9); luruh = Math.exp(-1 / (laju * (0.0006 + acak() * 0.0028))); }
    retak *= luruh;
    let s = (a - b) * desir * 0.75 + w * retak * 0.55;
    // Lembar mendarat di tumpukan kertas.
    if (!pelan && t > 0.47) { c += sudut(420) * (w - c); s += c * 2.2 * Math.exp(-(t - 0.47) * 38) * Math.min(1, (t - 0.47) * 400); }
    d[i] = s * Math.min(1, i / (laju * 0.004), (n - i) / (laju * 0.03));
  }
  let puncak = 0; for (const v of d) puncak = Math.max(puncak, Math.abs(v));
  const kali = (pelan ? 0.16 : 0.5) / (puncak || 1);
  for (let i = 0; i < n; i++) d[i] *= kali;
  return d;
}

const Suara = (() => {
  let ac = null, kaset = {}, nyala = true;
  try { nyala = localStorage.getItem('perpus-suara') !== 'mati'; } catch (e) { /* penyimpanan ditutup */ }
  /** Peramban baru mengizinkan suara sesudah layar disentuh, jadi panggil ini saat ada sentuhan. */
  function siap() {
    if (!nyala) return;
    if (!ac) {
      const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
      ac = new K();
      for (const [j, k] of [['balik', 4], ['pegang', 2]]) kaset[j] = Array.from({ length: k }, () => {
        const g = gelombangKertas(ac.sampleRate, j), buf = ac.createBuffer(1, g.length, ac.sampleRate); buf.getChannelData(0).set(g); return buf;
      });
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  return {
    siap,
    get nyala() { return nyala; },
    atur(v) { nyala = v; try { localStorage.setItem('perpus-suara', v ? 'nyala' : 'mati'); } catch (e) { /* abaikan */ } if (v) siap(); },
    mainkan(jenis) {
      if (!nyala) return; siap(); if (!ac) return;
      const s = ac.createBufferSource(), k = kaset[jenis]; s.buffer = k[Math.floor(Math.random() * k.length)];
      s.playbackRate.value = 0.92 + Math.random() * 0.18; s.connect(ac.destination); s.start();
      Suara.jumlah[jenis]++;
    },
    jumlah: { balik: 0, pegang: 0 }
  };
})();
if (typeof module !== 'undefined') module.exports = { gelombangKertas };
