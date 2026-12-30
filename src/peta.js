// Bentuk kampung kota di sekitar gang: jalan, tempat, dan rute. Tidak tahu apa-apa soal tampilan.
// Satuan meter. +x timur, -z utara. Gang Sempit ada di x -1.7 sampai 1.7, z -36 sampai 0.
// Kampungnya karangan. Ceritanya memuat penagih, calo, dan pejabat nakal, jadi jangan meniru tempat asli.

/** Garis tengah jalan. Semua jalan lurus dan saling bertemu, jadi tidak ada jalan buntu. */
export const TEGAK = [
  { nama: 'Jalan Kapuk', p: -140, l: 6 }, { nama: 'Jalan Melati', p: -60, l: 6 },
  { nama: 'Jalan Kenanga', p: 60, l: 6 }, { nama: 'Jalan Kamboja', p: 140, l: 6 },
];
export const DATAR = [
  { nama: 'Jalan Inspeksi Kali', p: -110, l: 6 }, { nama: 'Jalan Tikus', p: -56, l: 4 },
  { nama: 'Jalan Raya', p: 8.1, l: 9.8 }, { nama: 'Jalan Pasar Lama', p: 85, l: 6 },
];
export const TEPI = { x0: -143, x1: 143, z0: -117, z1: 88 };     // batas yang bisa dijelajahi

const dalam = (p, r, d = 0) => p[0] > r[0] - d && p[0] < r[1] + d && p[1] > r[2] - d && p[1] < r[3] + d;
/** Jalan yang memuat titik ini, atau undefined. */
export function jalanDi(x, z, lebih = 0) {
  if (x < TEPI.x0 - lebih || x > TEPI.x1 + lebih || z < DATAR[0].p - 3 - lebih || z > TEPI.z1 + lebih) return undefined;
  return DATAR.find((j) => Math.abs(z - j.p) <= j.l / 2 + lebih) ?? TEGAK.find((j) => Math.abs(x - j.p) <= j.l / 2 + lebih);
}
/** Tinggi tanah: jalan sedikit lebih rendah daripada trotoar. */
export const tinggi = (x, z) => (jalanDi(x, z) ? -.12 - dalamDi(x, z) : 0);

/**
 * Tempat bernama. `di` titik berhenti di tepi jalan, `lahan` [x0, x1, z0, z1] tanah yang dipakai bangunannya.
 */
export const TEMPAT = {
  gang: { nama: 'Gang Sempit', di: [0, 4.4], ikon: '⌂', lahan: null },
  pasar: { nama: 'Pasar', di: [-38, 12.2], ikon: 'P', lahan: [-57, -19, 13, 47], tahu: 'Pasar. Ayamnya masih hidup, harganya sudah mati-matian.' },
  halte: { nama: 'Halte', di: [36, 4.2], ikon: 'H', lahan: [31, 41, 0, 3.2], tahu: 'Jam di halte berhenti pukul 07.12. Busnya ikut.' },
  rental: { nama: 'Rental mobil', di: [50, 4.2], ikon: 'S', lahan: [43, 57, -13, 3.2] },
  becak: { nama: 'Pangkalan becak', di: [-58.4, 26.5], ikon: '3', lahan: null },
  toko: { nama: 'Minimarket', di: [-129.3, 3.8], ikon: '$', lahan: null },
  stand: { nama: 'Stand es teh', di: [-27, 12.4], ikon: 'E', lahan: null },
  ruko: { nama: 'Ruko Senyum Rakyat', di: [75, 4.2], ikon: 'R', lahan: [66, 84, -14, 3.2], tahu: 'Lantai tiga masih menyala. Lowongannya masih dibuka.' },
  spbu: { nama: 'SPBU', di: [-84, 2.4], ikon: 'B', lahan: [-101, -67, -20, 3.2] },
  layanan: { nama: 'Layanan warga', di: [-88, 12.2], ikon: 'L', lahan: [-104, -72, 13, 38], tahu: 'Papan antrean: nomor 9. Nomormu: 214. Kemarin juga nomor 9.' },
  puskesmas: { nama: 'Puskesmas', di: [62.2, -32], ikon: '+', lahan: [63, 86, -43, -21], tahu: 'Di pintu ada kertas: “Obat batuk kosong. Batuk harap ditunda.”' },
  masjid: { nama: 'Masjid dan lapangan', di: [-14, -57.4], ikon: 'M', lahan: [-36, 8, -104, -58], tahu: 'Anak-anak main bola. Gawangnya sandal, wasitnya tidak ada.' },
  terminal: { nama: 'Terminal', di: [112, 82.6], ikon: 'T', lahan: [92, 134, 46, 82], tahu: 'Di sini kamu turun dengan satu koper. Toiletnya masih dua ribu.' },
  kali: { nama: 'Tepi kali', di: [-98, -112.4], ikon: 'K', lahan: null, tahu: 'Airnya cokelat dan pelan. Garis banjir di tembok lebih tinggi dari kepalamu.' },
  makam: { nama: 'Pemakaman', di: [112, -107.6], ikon: '†', lahan: [94, 134, -107, -78], tahu: 'Pagarnya tidak dikunci. Kata penjaganya, yang di dalam tidak pernah kabur.' },
  warteg: { nama: 'Warteg Bahagia', di: [-22, 82.6], ikon: 'W', lahan: [-29, -15, 70, 82] },
  kafe: { nama: 'Kopi Mahal Dikit', di: [27, 12.3], ikon: 'C', lahan: [21, 33.6, 13, 24] },
  sekolah: { nama: 'SD Kampung Kapuk', di: [-106, -54.4], ikon: 'S', lahan: [-124, -88, -54, -33] },
};

/** Alamat rumah untuk antaran. */
export const ALAMAT = {
  rt: { nama: 'Rumah Bu RT, pagar hijau', di: [34, 82.6] },
  kos: { nama: 'Kos Putri Melati', di: [-62.2, 52] },
  kali: { nama: 'Rumah panggung tepi kali', di: [-24, -112.4] },
  kenanga: { nama: 'Jalan Kenanga nomor 7, bukan 7A', di: [57.8, 44] },
  kapuk: { nama: 'Bengkel Pak Tarno, Jalan Kapuk', di: [-138, 42] },
  kamboja: { nama: 'Kontrakan Haji Mamat', di: [138, -30] },
};
export const lokasi = (id) => TEMPAT[id] ?? ALAMAT[id];

/** Bis antarkota yang menunggu di terminal: [x, y, z, arah]. */
/** Toilet umum di dinding gedung terminal: tengah kedua pintunya, dan bangku tunggu di depannya (Dodi duduk di situ di hari 21). */
export const TOILET = { x: 116, bangku: [113.4, 53.5] };
/** Tepi Jalan Raya tempat motor Mas Yanto ditabrak (quest `saksi`, hari 22). */
export const TABRAKAN = [-52, 5.1];
export const BIS_TERMINAL = [[99, 0, 66, 0], [105, 0, 65, 0], [111, 0, 66.5, 0], [127, 0, 65.5, 0]];
// Rute bis kota. jalur: nomor lingkaran di ramai.js; di: tempat orang menunggu, di sisi kiri arah jalannya bis.
export const BIS = [
  { nama: 'A', lewat: 'Halte, Terminal, Warteg, SPBU', jalur: 1, halte: [['halte', [36, 3.6]], ['terminal', [108, 87.9]], ['warteg', [-20, 87.9]], ['spbu', [-104, 3.4]]] },
  { nama: 'B', lewat: 'Ruko, Pasar, Layanan, Tepi kali, Makam', jalur: 0, halte: [['ruko', [78, 12.9]], ['pasar', [-31, 12.9]], ['layanan', [-94, 12.9]], ['kali', [-90, -112.8]], ['makam', [104, -112.8]]] },
];
/** Lubang di jalan: [x, z, jari-jari]. Motor harus pelan di sini. */
export const LUBANG = [
  [2.2, 5.0, .55], [-1.4, 6.4, .45], [-47, 6.0, .5], [48, 10.4, .55], [88, 5.8, .5], [-112, 10.6, .5], [-61.2, -30, .5], [-58.6, 34, .55], [61.4, 28, .5], [58.8, -80, .5],
  [-20, -56.6, .45], [24, -55.2, .5], [-90, -56.5, .45], [98, -55.5, .5], [-70, -108.6, .55], [30, -111.4, .5], [84, -108.8, .5], [-100, 86.2, .5], [8, 83.8, .5], [76, 86.0, .55], [-141, -20, .5], [139, 50, .5],
  [-16.5, 5.5, .62], [20, 10.7, .58], [70, 5.3, .6], [-79, 11.2, .6], [-31, 10.3, .5], [112, 10.4, .6], [-97, 5.6, .55],
];
/** Jarak tepi lubang ke-k dari tengahnya, di arah a (radian). Memanjang searah jalannya dan bergerigi. */
export const tepiLubang = (k, a) => LUBANG[k][2] * 1.22 * (1 + .1 * Math.sin(a * 2 + k) + .08 * Math.sin(a * 3 + k * 2) + .04 * Math.sin(a * 7 + k * 5) + .035 * Math.sin(a * 13 + k * 3));
/** Pinggir jalan di sekeliling lubang ikut turun sampai sejauh ini, dalam kelipatan jari-jarinya. */
export const AMBLES = 1.4;
/** Dalamnya lubang di t: 0 di tengah, 1 di tepinya. Pinggirnya ambles sedikit, lapisan aspalnya patah tegak, lalu melandai ke dasarnya. */
export const dalamLubang = (k, t) => { if (t >= AMBLES) return 0; const w = Math.min(1, (AMBLES - t) / (AMBLES - 1)), u = Math.max(0, Math.min(1, (1 - t) / .6)); return .014 * w * w + .032 * Math.max(0, Math.min(1, (1 - t) / .04)) + (.055 + LUBANG[k][2] * .07) * u * u * (3 - 2 * u); };
const petakLubang = new Map(), kunciLubang = (i, j) => (i + 500) * 1000 + j + 500;
LUBANG.forEach(([x, z, r], k) => { const R = r * 2.2; for (let i = Math.floor((x - R) / 2); i <= Math.floor((x + R) / 2); i++) for (let j = Math.floor((z - R) / 2); j <= Math.floor((z + R) / 2); j++) { const n = kunciLubang(i, j); petakLubang.set(n, [...petakLubang.get(n) ?? [], k]); } });
/** Sedalam apa jalannya cekung di titik ini, dalam meter. */
export function dalamDi(x, z) { const l = petakLubang.get(kunciLubang(Math.floor(x / 2), Math.floor(z / 2))); if (!l) return 0; for (const k of l) { const dx = x - LUBANG[k][0], dz = z - LUBANG[k][1], t = Math.hypot(dx, dz) / tepiLubang(k, Math.atan2(dz, dx)); if (t < AMBLES) return dalamLubang(k, t); } return 0; }

// ---- rute ------------------------------------------------------------------------
const simpul = TEGAK.flatMap((t) => DATAR.map((d) => [t.p, d.p]));
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Titik di garis tengah jalan terdekat, dan jalan mana. */
export function keJalan([x, z]) {
  const jx = Math.min(TEGAK.at(-1).p, Math.max(TEGAK[0].p, x)), jz = Math.min(DATAR.at(-1).p, Math.max(DATAR[0].p, z));
  let best;
  TEGAK.forEach((t, i) => { const p = [t.p, jz], d = jarak([x, z], p); if (!best || d < best.d) best = { p, d, tegak: true, i }; });
  DATAR.forEach((t, i) => { const p = [jx, t.p], d = jarak([x, z], p); if (d < best.d) best = { p, d, tegak: false, i }; });
  return best;
}
export const diGang = ([x, z]) => x > INTI[1][0] && x < INTI[1][1] && z > INTI[1][2] && z < INTI[1][3];
/** Rute terpendek lewat jalan dari a ke b: { titik: [[x, z]...], panjang }. */
export function rute(a, b) {
  // Gang Sempit buntu di utara: dari dan ke dalamnya selalu lewat mulut gang.
  const da = diGang(a), db = diGang(b), mulut = TEMPAT.gang.di;
  if (da && db) return { titik: [], panjang: jarak(a, b) };
  if (da) { const r = rute(mulut, b); return { titik: [a, [0, a[1]], ...r.titik], panjang: r.panjang + jarak(a, mulut) }; }
  if (db) { const r = rute(a, mulut); return { titik: [...r.titik, [0, b[1]], b], panjang: r.panjang + jarak(mulut, b) }; }
  const A = keJalan(a), B = keJalan(b), n = simpul.length;
  if (A.tegak === B.tegak && A.i === B.i) return { titik: [a, A.p, B.p, b], panjang: A.d + jarak(A.p, B.p) + B.d };
  const dekat = (T) => simpul.map((s, k) => ({ k, d: jarak(s, T.p), ok: T.tegak ? Math.floor(k / 4) === T.i : k % 4 === T.i }));
  // di satu jalan, hanya simpang di kiri dan kanan titik yang bisa langsung dicapai; jarak lurusnya sama saja
  const jauh = Array(n).fill(Infinity), dari = Array(n).fill(-1), sudah = Array(n).fill(false);
  for (const s of dekat(A)) if (s.ok) jauh[s.k] = s.d;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!sudah[i] && (u < 0 || jauh[i] < jauh[u])) u = i;
    if (u < 0 || jauh[u] === Infinity) break;
    sudah[u] = true;
    const c = Math.floor(u / 4), r = u % 4;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dc, rr = r + dr; if (cc < 0 || cc > 3 || rr < 0 || rr > 3) continue;
      const v = cc * 4 + rr, d = jauh[u] + jarak(simpul[u], simpul[v]); if (d < jauh[v] - 1e-9) { jauh[v] = d; dari[v] = u; }
    }
  }
  let akhir = null; for (const s of dekat(B)) if (s.ok && (!akhir || jauh[s.k] + s.d < akhir.t)) akhir = { k: s.k, t: jauh[s.k] + s.d };
  const lewat = []; for (let k = akhir.k; k >= 0; k = dari[k]) lewat.unshift(simpul[k]);
  return { titik: [a, A.p, ...lewat, B.p, b], panjang: A.d + akhir.t + B.d };
}

// ---- petak rumah --------------------------------------------------------------------
export function acak(benih) { let s = benih; return (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); }; }
// tanah yang sudah dipakai gang asli
export const INTI = [[-27, 27, -7.2, 3.2], [-10, 15.5, -38, 0]];
const potong = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];

/** Blok di antara jalan: [x0, x1, z0, z1]. */
export const BLOK = TEGAK.slice(0, 3).flatMap((t, i) => DATAR.slice(0, 3).map((d, j) => [t.p + t.l / 2, TEGAK[i + 1].p - TEGAK[i + 1].l / 2, d.p + d.l / 2, DATAR[j + 1].p - DATAR[j + 1].l / 2]));

/**
 * Isi tiap blok dengan deret rumah yang saling membelakangi, dipisah gang selebar motor.
 * Rumah: { x0, x1, z0, z1, hadap (1 ke selatan, -1 ke utara), jalan (menghadap jalan besar), toko, tingkat, tepi }
 */
export function petak() {
  const rnd = acak(77), rumah = [], gang = [], pakai = [...INTI, ...Object.values(TEMPAT).map((t) => t.lahan).filter(Boolean)];
  const GANG = 2.8, TROTOAR = 1.5;
  for (const [bx0, bx1, bz0, bz1] of BLOK) {
    const x0 = bx0 + TROTOAR, x1 = bx1 - TROTOAR, z0 = bz0 + TROTOAR, z1 = bz1 - TROTOAR, D = z1 - z0, n = Math.max(1, Math.round((D + GANG) / (18 + GANG))), dalamnya = (D - GANG * (n - 1)) / (2 * n);
    const potongan = Math.round((x1 - x0) / 38), lebar = (x1 - x0 - GANG * (potongan - 1)) / potongan;
    for (let r = 0; r < n; r++) {
      const zz = z0 + r * (2 * dalamnya + GANG); if (r) gang.push([bx0, bx1, zz - GANG, zz]);
      for (let k = 0; k < potongan; k++) {
        const a = x0 + k * (lebar + GANG), b = a + lebar;
        if (k && !r) gang.push([a - GANG, a, bz0, bz1]);
        for (const hadap of [-1, 1]) for (let x = a; x < b - .1;) {
          let w = rnd(5, 8.2); if (b - x - w < 5) w = b - x;
          const jalan = hadap < 0 ? r === 0 : r === n - 1, mundur = jalan ? rnd(0, .5) : rnd(0, .25), q = zz + (hadap < 0 ? 0 : dalamnya);
          const h = { x0: x, x1: x + w, z0: hadap < 0 ? q + mundur : q, z1: hadap < 0 ? q + dalamnya : q + dalamnya - mundur, hadap, jalan, tingkat: rnd() < (jalan ? .6 : .35) ? 2 : 1, kiri: x === a, kanan: x + w > b - .1 };
          h.toko = jalan && (Math.abs((hadap < 0 ? bz0 : bz1) - 8) < 8 ? rnd() < .85 : rnd() < .3);
          x += w; const kotak = [h.x0, h.x1, h.z0, h.z1];
          if (!pakai.some((p) => potong(kotak, p))) rumah.push(h);
        }
      }
    }
  }
  return { rumah, gang };
}
export { dalam };
