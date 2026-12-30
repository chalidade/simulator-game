import { kotak, titik } from './layar.js';
import { FONT } from './bahan.js';
import { BIS, BLOK, DATAR, TEGAK, TEMPAT, TEPI, petak, rute } from './peta.js';
import { JENIS } from './quest.js';
import { PENJUAL_KENDARAAN } from './milik.js';

export const DEALER = Object.values(PENJUAL_KENDARAAN).filter((t) => t.ikon);

// Peta kecil di pojok dan peta besar (tombol M). Bangunan dan jalannya dilukis sekali; yang diulang hanya tanda di atasnya.
const SKALA = 4, X = TEPI.x0 - 12, Z = TEPI.z0 - 14, L = TEPI.x1 - TEPI.x0 + 24, T = TEPI.z1 - TEPI.z0 + 26, PUTAR = Math.PI * 2;
let dasar;
function buatDasar() {
  dasar = Object.assign(document.createElement('canvas'), { width: L * SKALA, height: T * SKALA }); const g = dasar.getContext('2d'), kotak = (w, x0, x1, z0, z1) => { g.fillStyle = w; g.fillRect((x0 - X) * SKALA, (z0 - Z) * SKALA, (x1 - x0) * SKALA, (z1 - z0) * SKALA); };
  g.fillStyle = '#262d40'; g.fillRect(0, 0, dasar.width, dasar.height); kotak('#1f4257', X, X + L, Z, -118);
  const j0 = TEGAK[0].p - 3, j1 = TEGAK[3].p + 3; for (const d of DATAR) kotak('#7d849b', j0, j1, d.p - d.l / 2, d.p + d.l / 2); for (const t of TEGAK) kotak('#7d849b', t.p - t.l / 2, t.p + t.l / 2, DATAR[0].p - 3, DATAR[3].p + 3);
  for (const [a, b, c, d] of BLOK) kotak('#2c3449', a, b, c, d); for (const r of petak().rumah) kotak(r.toko ? '#514a5c' : '#3a435b', r.x0 + .2, r.x1 - .2, r.z0 + .2, r.z1 - .2);
  for (const [a, b, c, d] of [[-6.7, -1.7, -36, 0], [1.7, 6.7, -36, -18.4], [1.7, 6.7, -16, 0], [5.6, 26, -6.6, 0], [-26, -6.7, -5, 0]]) kotak('#b98222', a, b, c, d);
  for (const t of Object.values(TEMPAT)) if (t.lahan) kotak('#33594c', ...t.lahan);
}
const tengah = (t) => (t.lahan ? [(t.lahan[0] + t.lahan[1]) / 2, (t.lahan[2] + t.lahan[3]) / 2] : t === TEMPAT.gang ? [0, -16] : t.di);

/** Belah ketupat: hanya untuk quest utama, supaya beda bentuk dari yang lain. */
function belah(g, x, y, r, warna) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fillStyle = warna; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#ffc914'; g.stroke(); }

/** Lukis semuanya. lihat: { x, z, k } titik dunia di tengah layar dan piksel per meter. s: lihat keadaanPeta di main.js. */
function lukis(g, w, h, lihat, s, besar) {
  const { x: cx, z: cz, k } = lihat, ke = ([x, z]) => [(x - cx) * k + w / 2, (z - cz) * k + h / 2], u = besar ? h < 420 ? .8 : 1 : .78, dalam = ([x, y], b = 30) => x > -b && x < w + b && y > -b && y < h + b, bulat = (x, y, r, warna, garis = 0) => { g.beginPath(); g.arc(x, y, r, 0, PUTAR); g.fillStyle = warna; g.fill(); if (garis) { g.lineWidth = garis; g.strokeStyle = '#fff'; g.stroke(); } };
  g.fillStyle = '#262d40'; g.fillRect(0, 0, w, h); const [x0, y0] = ke([X, Z]); g.drawImage(dasar, x0, y0, L * k, T * k); g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (s.tujuan) { const r = rute([s.x, s.z], s.tujuan).titik.map(ke); for (const [warna, l] of [['#12141f', 9], ['#ffc914', 5.5]]) { g.strokeStyle = warna; g.lineWidth = l * u; g.beginPath(); r.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); } }
  const isi = [], muat = (x, y, l, t) => !isi.some((b) => Math.abs(b[0] - x) < b[2] + l && Math.abs(b[1] - y) < b[3] + t);
  if (besar && k > 4.6) { g.fillStyle = '#e4e7f0'; g.font = '600 12px Figtree, sans-serif'; DATAR.forEach((d, i) => { const [x, y] = ke([[30, 100, 106, 40][i], d.p]); g.fillText(d.nama, x, y); }); for (const t of TEGAK) { g.save(); g.translate(...ke([t.p, -84])); g.rotate(-Math.PI / 2); g.fillText(t.nama, 0, 0); g.restore(); } }
  if (besar && k > 4.6) for (const r of BIS) for (const [, p] of r.halte) { const [x, y] = ke(p); g.fillStyle = '#1762a8'; g.beginPath(); g.roundRect(x - 7, y - 7, 14, 14, 3); g.fill(); g.fillStyle = '#ffc914'; g.font = `10px ${FONT}`; g.fillText(r.nama, x, y + .5); }
  const tempat = !besar ? [] : [...Object.values(TEMPAT), ...DEALER].map((t) => [t, ke(tengah(t))]).filter(([, p]) => dalam(p));
  for (const [t, [x, y]] of tempat) { const r = 9.5 * u; bulat(x, y, r, t === TEMPAT.gang ? '#d9871a' : 'rgba(18,20,34,.8)'); g.fillStyle = '#fff'; g.font = `${12 * u}px ${FONT}`; g.fillText(t.ikon, x, y + .5); isi.push([x, y, r, r]); }
  const jual = []; for (const q of s.jual ?? []) { const [x, y] = ke(q.di), r = (besar ? 8.5 : 8) * u; if (!dalam([x, y])) continue; bulat(x, y, r, q.jenis === 'makan' ? '#b5541a' : '#1d7d4c', 1.5); g.fillStyle = '#fff'; g.font = `${11 * u}px ${FONT}`; g.fillText(q.jenis === 'makan' ? 'M' : 'B', x, y + .5); isi.push([x, y, r, r]); jual.push([x, y, { nama: q.nama, di: q.di }]); }
  // tanda quest: yang utama digambar terakhir supaya selalu di atas; yang menumpuk digeser ke samping
  const quest = [], urutan = { kerja: 0, sampingan: 1, misi: 2, utama: 3 }; for (const q of [...s.quest].filter((q) => q.di).sort((a, b) => urutan[a.jenis] - urutan[b.jenis])) { if (!besar && q.jenis === 'kerja') continue; let [x, y] = ke(q.di); if (!dalam([x, y])) continue; y -= 13 * u; while (quest.some((p) => Math.hypot(p[0] - x, p[1] - y) < 17 * u)) x += 18 * u; quest.push([x, y, q]); }
  for (const [x, y, q] of quest) { const J = JENIS[q.jenis], r = (q.jenis === 'utama' ? 13 : 10.5) * u; g.globalAlpha = q.nanti ? .6 : 1; g.fillStyle = J.warna; g.beginPath(); g.moveTo(x - 5 * u, y + r - 3); g.lineTo(x + 5 * u, y + r - 3); g.lineTo(x, y + r + 6 * u); g.fill(); if (q.jenis === 'utama') belah(g, x, y, r * 1.25, J.warna); else bulat(x, y, r, J.warna, 2); g.fillStyle = q.jenis === 'utama' ? '#ffc914' : '#fff'; g.font = `${(J.tanda.length > 1 ? 10 : q.jenis === 'utama' ? 18 : 14) * u}px ${FONT}`; g.fillText(J.tanda, x, y + 1); g.globalAlpha = 1; isi.push([x, y, r, r]); }
  if (besar) { // nama tempat ditaruh di sisi yang masih kosong; kalau tidak ada, tidak ditulis
    const nama = [...quest.filter(([, , q]) => q.jenis === 'utama' || q.nama === s.pilihan || q.nama === s.sorot).map(([x, y, q]) => [q.nama, x, y, '#ffd84a', 15]), ...tempat.filter(([t]) => s.nama || k > 4.6 || t.nama === s.pilihan || t.nama === s.sorot).map(([t, [x, y]]) => [t.nama, x, y, '#fff', 13])];
    for (const [teks, x, y, warna, z] of nama) { g.font = `${z}px ${FONT}`; const l = g.measureText(teks).width / 2; for (const [a, b] of [[0, 21], [l + 15, 0], [-l - 15, 0], [0, -27], [0, 34]]) { if (!muat(x + a, y + b, l + 2, 8) || !dalam([x + a, y + b], -6)) continue; g.lineWidth = 3.5; g.strokeStyle = 'rgba(14,16,30,.92)'; g.strokeText(teks, x + a, y + b); g.fillStyle = warna; g.fillText(teks, x + a, y + b); isi.push([x + a, y + b, l + 2, 8]); break; } }
  }
  for (const p of s.milik ?? []) { const [x, y] = ke(p); bulat(x, y, 6 * u, '#2f8fd8', 2.5); }
  if (s.motor) { const [x, y] = ke(s.motor); bulat(x, y, 6 * u, '#f07a13', 2.5); } if (s.tujuan) { const [x, y] = ke(s.tujuan); bulat(x, y, 7.5 * u, '#ffc914', 3); }
  const [x, y] = ke([s.x, s.z]); g.save(); g.translate(x, y); g.rotate(Math.PI - s.h); g.fillStyle = '#fff'; g.strokeStyle = '#12141f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -12 * u); g.lineTo(9 * u, 9 * u); g.lineTo(0, 4.5 * u); g.lineTo(-9 * u, 9 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); return [...tempat.map(([t, [x, y]]) => [x, y, { nama: t.nama, di: t.di }]), ...jual, ...quest];
}

let terakhir = '';
/** Peta kecil: potongan sekitar pemain. Tidak dilukis ulang selama tidak ada yang bergeser. */
export function petaKecil(c, s) {
  const kunci = `${s.x.toFixed(1)},${s.z.toFixed(1)},${s.h.toFixed(1)},${s.tujuan},${s.motor},${s.milik},${s.quest.length},${s.jual?.length}`; if (kunci === terakhir) return; terakhir = kunci;
  if (!dasar) buatDasar(); const w = c.width / 2, h = c.height / 2, g = c.getContext('2d'), k = 2; g.setTransform(2, 0, 0, 2, 0, 0); lukis(g, w, h, { x: s.x, z: s.z, k }, s, false);
  // tujuan di luar bingkai menempel di tepi, sebagai penunjuk arah
  const utama = s.tujuan ? null : s.quest.find((q) => q.jenis === 'utama' && q.di), t = s.tujuan ?? utama?.di; if (!t) return;
  const dx = (t[0] - s.x) * k, dy = (t[1] - s.z) * k, a = w / 2 - 12, b = h / 2 - 12, d = Math.max(Math.abs(dx) / a, Math.abs(dy) / b); if (d <= 1) return;
  g.fillStyle = utama ? JENIS.utama.warna : '#ffc914'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(w / 2 + dx / d, h / 2 + dy / d, 7, 0, PUTAR); g.fill(); g.stroke();
}

/** Peta besar yang bisa digeser dan diperbesar. pilih(q) dipanggil waktu tanda quest ditekan. */
export function buatPetaBesar(c, pilih) {
  const g = c.getContext('2d'), lihat = { x: 0, z: 0, k: 3 }, jari = new Map(), di = (e) => { const r = kotak(c), [x, y] = titik(e); return [x - r.left, y - r.top]; }; let s = null, w = 0, h = 0, tanda = [], minta = 0, geser = 0, cubit = 0;
  const batas = () => { const kecil = Math.min(w / L, h / T); lihat.k = Math.min(12, Math.max(kecil, lihat.k)); const a = Math.max(0, L / 2 - w / 2 / lihat.k), b = Math.max(0, T / 2 - h / 2 / lihat.k); lihat.x = Math.min(X + L / 2 + a, Math.max(X + L / 2 - a, lihat.x)); lihat.z = Math.min(Z + T / 2 + b, Math.max(Z + T / 2 - b, lihat.z)); };
  const gambar = () => { minta = 0; if (!s) return; batas(); tanda = lukis(g, w, h, lihat, s, true); }, ulang = () => { minta ||= requestAnimationFrame(gambar); };
  const besarkan = (f, px = w / 2, py = h / 2) => { const x = lihat.x + (px - w / 2) / lihat.k, z = lihat.z + (py - h / 2) / lihat.k; lihat.k *= f; batas(); lihat.x = x - (px - w / 2) / lihat.k; lihat.z = z - (py - h / 2) / lihat.k; ulang(); };
  c.onwheel = (e) => { e.preventDefault(); besarkan(Math.exp(-e.deltaY * .0015), ...di(e)); };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); jari.set(e.pointerId, di(e)); if (jari.size === 1) geser = 0; cubit = 0; };
  c.onpointermove = (e) => { const p = jari.get(e.pointerId), [ex, ey] = di(e); if (!p) { const q = s && tanda.findLast((t) => Math.hypot(t[0] - ex, t[1] - ey) < 16)?.[2].nama; if (s && q !== s.sorot) { s.sorot = q; ulang(); } return; } const dx = ex - p[0], dy = ey - p[1]; jari.set(e.pointerId, [ex, ey]); geser += Math.hypot(dx, dy); if (jari.size === 1) { lihat.x -= dx / lihat.k; lihat.z -= dy / lihat.k; ulang(); return; } const [a, b] = jari.values(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) besarkan(d / cubit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); cubit = d; };
  c.onpointerup = (e) => { if (jari.size === 1 && geser < 8) { const [ex, ey] = di(e), q = tanda.findLast((t) => Math.hypot(t[0] - ex, t[1] - ey) < 20); if (q) pilih(q[2]); } jari.delete(e.pointerId); }; c.onpointercancel = (e) => jari.delete(e.pointerId);
  return {
    besarkan, pusat(di, k = Math.max(lihat.k, 4)) { Object.assign(lihat, { x: di[0], z: di[1], k }); ulang(); },
    buka(keadaan) { if (!dasar) buatDasar(); s = keadaan; const r = kotak(c), d = Math.min(devicePixelRatio, 2); w = r.width; h = r.height; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); lihat.k = Math.max(w / L, h / T); lihat.x = s.x; lihat.z = s.z; gambar(); },
    segarkan(keadaan) { s = keadaan; ulang(); }, tutup() { s = null; jari.clear(); },
  };
}
