import * as THREE from 'three';
import { ORANG } from './data.js';
import { kepala, lupakan, mainkan, pulihkan, rasakan, suarakan, tatap } from './peran.js';
import { alunan, petik } from './sound.js';
import { ucapkan, diamkan, siapkan } from './suara.js';

// Adegan pendek di tengah permainan: kamera film, wajah yang berakting, latar yang kabur, musik, dan satu kalimat tiap potongan. Selalu bisa dilewati.
const $ = (q) => document.querySelector(q), halus = (k) => k * k * (3 - 2 * k);

/**
 * Satu potongan:
 * { lama, dari, ke, lihat, lihatKe, teks: [siapa, kalimat], mulai(), tiap(t, dt), terlihat() sesudah kameranya di tempat, akhir(), pusat }  dari, ke, lihat, lihatKe: [x, y, z] atau fungsi yang mengembalikannya
 * wajah: [orang, [samping, atas, jauh], [samping, atas, jauh] di akhir]   kamera dekat dari depan wajahnya, pengganti dari/ke/lihat
 * rasa(): [[orang, perasaan, kuat, tatap]]   perasaan dari peran.js; tatap: titik, orang lain, atau null
 * saat: [[detik, fungsi]]   terjadi sekali
 * sesudah(t, dt): sesudah wajahnya diatur, tempat memasang `pose`
 * fov: [awal, akhir], buka: kuatnya latar kabur, fokus: orang atau titik yang tajam
 * cahaya: terangnya gambar, untuk kamar yang lampunya terlalu dekat dengan wajah
 * hitam, pudar: lamanya muncul dari hitam dan tenggelam ke hitam
 * lagu: kerasnya musik pelan; tanpa ini yang terdengar musik tegang
 * latar: panggung lain yang digambar menggantikan kotanya, { scene, orang, update(dt), sesudah(dt), malam }
 * tunggu(): potongannya ditahan sampai ini benar, paling lama 7 detik
 * sampai(): potongannya ditahan sampai ini benar, berapa pun lamanya. Dipakai di belakang tantangan.js
 * @param orang(id) pemeran di kota untuk penutur di `teks`, atau null
 */
export function buatAdegan({ camera, pandang, orang = () => null }) {
  const kotak = $('#adegan'), tulisan = kotak.querySelector('p'), tirai = kotak.querySelector('i'), titik = (p) => (typeof p === 'function' ? p() : p), V = () => new THREE.Vector3(), A = V(), B = V(), arah = V(), W = V(), pemeran = new Set();
  let kini = null, dilewati = false, fokus = 3, langkah = 0, goyang = 0;      // kini: { daftar, n, t, lama, selesai, fov }
  const main = (p) => { if (p?.faces && !pemeran.has(p)) pemeran.add(p); return p; };
  function potong() {
    const p = kini.daftar[kini.n]; kini.t = 0; kini.baru = true; kini.saat = 0; p.mulai?.(); const [penutur0, kalimat] = p.teks ?? [], siapa = penutur0 === 'layar' ? null : penutur0;      // 'layar': narasi tanpa nama
    for (const [o, rasa, kuat, ke] of p.rasa?.() ?? []) if (main(o)) { rasakan(o, rasa, kuat ?? 1); if (ke !== undefined) tatap(o, ke); }
    tulisan.hidden = !kalimat; if (kalimat) { const b = document.createElement('b'); if (siapa) { b.textContent = ORANG[siapa].nama; b.style.color = '#ffd23f'; } tulisan.replaceChildren(...siapa ? [b] : [], kalimat); }
    const suara = siapa ? ucapkan(siapa, kalimat) : (diamkan(), 0), penutur = siapa && (p.latar?.orang[siapa] ?? orang(siapa)); if (penutur?.object.visible) { main(penutur); penutur.talk(suara || 2); }
    suarakan(penutur, pemeran); kini.lama = Math.max(p.lama, suara ? suara + (p.hening ?? .5) : (kalimat?.length ?? 0) * .05 + .8);
    siapkan(kini.daftar.slice(kini.n + 1, kini.n + 4).map((q) => q.teks).filter((q) => q?.[0] && q[0] !== 'layar'));
    if (p.wajah) kepala(p.wajah[0], W);
  }
  function bersih() { for (const p of pemeran) { lupakan(p); p.talk(0); } pemeran.clear(); }
  function tamat() { const { selesai, daftar, n, fov } = kini; for (const p of daftar.slice(n)) p.akhir?.(); kini = null; bersih(); camera.fov = fov; camera.updateProjectionMatrix(); tirai.style.opacity = 0; kotak.hidden = true; document.body.classList.remove('beradegan'); diamkan(); selesai(); }
  const lewati = () => { if (!kini) return; dilewati = true; tamat(); }; kotak.querySelector('button').onclick = lewati;
  /** Kamera di depan wajah p, sejauh j[2] menurut arah hadapnya. */
  function depan(p, j) { const s = Math.sin(p.heading), c = Math.cos(p.heading); A.set(W.x + s * j[2] + c * j[0], W.y + j[1], W.z + c * j[2] - s * j[0]); arah.set(W.x - c * j[0] * .12, W.y - .035, W.z + s * j[0] * .12); }
  function kamera(p, k) {
    if (p.wajah) { const [o, a, b = a] = p.wajah; if (kini.t < 1.2) { if (kepala(o, B).distanceTo(W) > .12) { W.copy(B); kini.baru = true; } else W.lerp(B, .06); } depan(o, a.map((v, i) => v + (b[i] - v) * k)); }      // kepalanya bisa baru saja pindah
    else { A.set(...titik(p.dari)); if (p.ke) A.lerp(B.set(...titik(p.ke)), k); arah.set(...titik(p.lihat)); if (p.lihatKe) arah.lerp(B.set(...titik(p.lihatKe)), k); }
    if (!p.latar) { B.copy(A).sub(arah); const d = B.length(); B.normalize(); A.copy(arah).addScaledVector(B, Math.max(Math.min(.7, d), Math.min(d, pandang(arah, B, d) - .12))); }
    camera.position.copy(A); camera.position.x += Math.sin(goyang * .9) * .003; camera.position.y += Math.sin(goyang * 1.3 + 1) * .003;      // dipegang tangan, bukan tiang
    const [f, f2 = f] = p.fov ?? (p.wajah ? [32, 30] : [45]); camera.fov = (f + (f2 - f) * k) * (camera.aspect < .8 ? p.wajah ? 1.2 : 1.35 : 1); camera.updateProjectionMatrix(); camera.lookAt(arah);
    const t = titik(p.fokus), mau = A.distanceTo(t?.object ? kepala(t, B) : Array.isArray(t) ? B.set(...t) : arah); fokus = kini.baru ? mau : fokus + (mau - fokus) * .08; kini.baru = false;
  }
  return {
    get di() { return !!kini; },
    /** Tempat yang harus terang, kalau adegannya jauh dari pemain. */
    get pusat() { return kini?.daftar[kini.n]?.pusat ?? null; },
    /** Panggung yang digambar menggantikan kotanya. */
    get latar() { return kini?.daftar[kini.n]?.latar ?? null; },
    /** Titik yang sedang dilihat kameranya. */
    lihat: arah,
    /** Adegan yang diiringi musik pelan tidak memakai musik tegang. */
    get tegang() { return !!kini && !kini.daftar[kini.n].lagu; },
    get cahaya() { return kini?.daftar[kini.n].cahaya ?? null; },
    get lensa() { const p = kini?.daftar[kini.n]; return p ? { fokus, buka: p.buka ?? (p.wajah ? .012 : .004), ...p.latar && { malam: p.latar.malam, basah: 0, hujan: 0 } } : null; },
    /** Mainkan, lalu selesai waktu potongan terakhir habis atau pemain melewatinya. */
    putar: (daftar) => new Promise((selesai) => { if (kini) tamat(); if (!daftar.length) return void selesai(); dilewati = false; kini = { daftar, n: 0, t: 0, lama: 0, selesai, fov: camera.fov }; kotak.hidden = false; document.body.classList.add('beradegan'); potong(); }),
    lewati,
    /** Adegan terakhir dilewati pemain, bukan habis sendiri. */
    get dilewati() { return dilewati; },
    /** [potongan ke berapa, detiknya, lamanya], untuk uji. */
    get shot() { return kini && [kini.n, kini.t, kini.lama]; },
    /** Dipanggil di awal tiap gambar, sebelum ada orang yang digerakkan. */
    sebelum() { for (const p of pemeran) pulihkan(p); },
    /** Dipanggil tiap gambar sesudah kamera biasa. */
    update(dt) {
      if (!kini) return false; let p = kini.daftar[kini.n]; kini.t += dt; goyang += dt;
      if (p.sampai ? p.sampai() : kini.t >= kini.lama && !(p.tunggu && !p.tunggu() && kini.t < kini.lama + 7)) { p.akhir?.(); if (++kini.n >= kini.daftar.length) { tamat(); return false; } potong(); p = kini.daftar[kini.n]; }
      const { t, lama } = kini; while (p.saat?.[kini.saat] && t >= p.saat[kini.saat][0]) p.saat[kini.saat++][1]();
      p.tiap?.(t, dt); p.latar?.update(dt); for (const o of pemeran) if (o.object.visible) mainkan(o, dt); p.latar?.sesudah(dt); p.sesudah?.(t, dt);
      tirai.style.opacity = Math.max(p.hitam ? 1 - t / p.hitam : 0, p.pudar ? 1 - (lama - t) / p.pudar : 0, 0);
      if (p.lagu && dt) { langkah += dt; const n = Math.floor(langkah / .5); if (Math.floor((langkah - dt) / .5) !== n) { petik(n, p.lagu); if (n % 8 === 0) alunan(n / 8, p.lagu); } }
      kamera(p, halus(Math.min(1, t / lama))); p.terlihat?.(); return true;
    },
  };
}
