import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { bungkuk, pose } from './people.js';
import { HARTA } from './atap.js';
import { RAHASIA, bukaRahasia, pungutReceh, rahasiaBuka, recehAda, TEMPAT_RECEH } from './rahasia-data.js';

// Benda rahasia di kota: bentuknya, kilaunya, dan adegan pendek waktu ditemukan. Isi ceritanya di rahasia-data.js.
const TAMPAK = 45, halus = (k) => k * k * (3 - 2 * k), jepit = (v) => Math.min(1, Math.max(0, v));
const lukisan = {
  tinggi(c, w, h) {
    c.strokeStyle = '#f3eee2'; c.fillStyle = '#f3eee2'; c.lineCap = 'round'; const x = w * .3; c.lineWidth = 3; c.beginPath(); c.moveTo(x, h * .98); c.lineTo(x + 2, h * .03); c.stroke();
    [[4, .56], [5, .5], [7, .42], [9, .34], [12, .24], [15, .15], [18, .08], [22, .045]].forEach(([u, y], i) => { c.lineWidth = 4; c.beginPath(); c.moveTo(x - 26, h * y + (i % 2)); c.lineTo(x + 28, h * y); c.stroke(); c.font = `italic ${h * .021}px ${FONT}`; c.textAlign = 'left'; c.fillText(`${u} tahun, kira-kira`, x + 36, h * y + 5); });
  },
  goresan(c, w, h) { c.strokeStyle = '#2c2622'; c.lineCap = 'round'; for (let i = 0; i < 31; i++) { const b = i / 10 | 0, x = w * .09 + (i % 10) * w * .088 + Math.sin(i * 3.1) * 3, y = h * (.16 + b * .22), t = h * .15; c.lineWidth = i === 30 ? 11 : 4 + (i % 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(i * 1.7) * 5, y + t); c.stroke(); } },
  koran(c, w, h) { c.fillStyle = '#e6dfca'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2622'; c.textAlign = 'center'; c.font = `bold ${h * .1}px ${FONT}`; c.fillText('SATU GANG', w / 2, h * .13); c.fillText('BEBAS UTANG', w / 2, h * .24); c.fillStyle = '#9c968a'; c.fillRect(w * .08, h * .3, w * .84, h * .34); for (let i = 0; i < 6; i++) { const x = w * (.17 + i * .132); c.fillStyle = '#5b554c'; c.fillRect(x - w * .045, h * .5, w * .09, h * .14); if (i < 5) { c.beginPath(); c.arc(x, h * .45, w * .04, 0, 7); c.fill(); } else { c.fillStyle = '#6b4a30'; c.fillRect(x - w * .05, h * .385, w * .1, h * .115); } } c.fillStyle = '#6f695e'; for (let i = 0; i < 9; i++) for (const e of [.08, .53]) c.fillRect(w * e, h * (.69 + i * .03), w * (i === 8 ? .2 : .39), h * .011); },
};

/**
 * @param alat { scene, hero, hari(), putar(daftar), play, hangatkan([benda]) }
 */
export function buatRahasia({ scene, hero, camera, hari, putar, play, hangatkan, pandang }) {
  const grup = new THREE.Group(); grup.name = 'rahasia'; scene.add(grup); const bahan = new Map(), cat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!bahan.has(k)) bahan.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o })); return bahan.get(k); };
  const taruh = (g, geo, m, x = 0, y = 0, z = 0, r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, K = (a, b, c) => new THREE.BoxGeometry(a, b, c), T = (a, b, n = 24) => new THREE.CylinderGeometry(a, a, b, n);
  const lembar = (nama, l, t, tembus = true) => { const [c, x] = makeCanvas(Math.round(l * 520), Math.round(t * 520)); lukisan[nama](x, c.width, c.height); const o = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshStandardMaterial({ map: texture(c), roughness: .95, transparent: tembus, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.receiveShadow = true; return o; };
  const emas = cat('#d9a531', { metalness: .85, roughness: .25 }), batu = cat('#8b8780', { roughness: 1 }), kertas = cat('#efe8d3'), uang = [cat('#c94f5a', { side: THREE.DoubleSide }), cat('#4f9a68', { side: THREE.DoubleSide }), cat('#8a6bb0', { side: THREE.DoubleSide })];
  const bentuk = {
    tinggi(g) { const p = lembar('tinggi', .62, 1.86); p.position.set(0, .94, .012); g.add(p); },
    goresan(g) { taruh(g, K(1.3, 1.95, .14), cat('#a39d8f', { roughness: 1 }), 0, .975, -.072); const p = lembar('goresan', 1, .8); p.position.set(0, 1.12, .012); g.add(p); taruh(g, K(.34, .3, .34), cat('#3a6ea5', { roughness: .5 }), .75, .15, .45); },
    jam(g) { for (const [x, z, r] of [[0, 0, .19], [.12, .05, .13], [-.12, -.05, .15], [.03, -.12, .13], [-.05, .13, .12], [.2, .1, .08], [-.2, .06, .08]]) { const l = taruh(g, new THREE.SphereGeometry(r, 14, 8), cat('#3a2d20', { roughness: .4 }), x, 0, z); l.scale.y = .06; } const j = new THREE.Group(); j.position.set(0, .05, 0); j.rotation.set(.5, .4, .1); g.add(j); taruh(j, T(.034, .014), emas); taruh(j, T(.028, .016), cat('#f4f1e6', { roughness: .3 })); taruh(j, K(.003, .002, .02), cat('#1b1b1d'), 0, .009, -.008); taruh(j, K(.014, .002, .003), cat('#1b1b1d'), -.006, .009, 0); for (const e of [-1, 1]) for (let i = 0; i < 5; i++) taruh(j, K(.026, .007, .015), emas, 0, -.002 - i * i * .0022, e * (.04 + i * .016), [e * i * .16, 0, 0]); },
    kunci(g) { const b = taruh(g, new THREE.DodecahedronGeometry(.17), batu, -.16, .1, -.1); b.scale.y = .7; taruh(g, new THREE.TorusGeometry(.022, .006, 8, 20), emas, .1, .012, .05, [-Math.PI / 2, 0, 0]); taruh(g, K(.075, .007, .01), emas, .16, .012, .05); taruh(g, K(.008, .007, .024), emas, .19, .012, .062); taruh(g, K(.03, .004, .17), cat('#c4232f'), .06, .012, .13, [0, .4, 0]); },
    // satu kotaknya, nomor 31, berongga dan pintunya bisa dibuka: g.pintu
    loker(g) {
      const b = cat('#5f7c86', { metalness: .35, roughness: .55 }), d = cat('#6f8f9a', { metalness: .35, roughness: .5 }), gagang = cat('#2a2d30'); taruh(g, K(1.05, 1.8, .22), b, 0, .9, .11);
      for (const x of [-.515, -.17, .17, .515]) taruh(g, K(.02, 1.8, .2), b, x, .9, .32); for (const y of [.01, .475, .905, 1.335, 1.79]) taruh(g, K(1.05, .02, .2), b, 0, y, .32); g.pintu = new THREE.Group(); g.pintu.position.set(-.16, 1.12, .428); g.add(g.pintu);
      for (let x = 0; x < 3; x++) for (let y = 0; y < 4; y++) { const ini = x === 1 && y === 2, di = ini ? g.pintu : g, u = ini ? .16 : -.34 + x * .34, v = ini ? 0 : .26 + y * .43, w = ini ? 0 : .428; taruh(di, K(.32, .41, .02), d, u, v, w); taruh(di, K(.02, .05, .02), gagang, u + .11, v, w + .015); }
      const [c, w] = makeCanvas(96, 64); w.fillStyle = '#f4efdc'; w.fillRect(0, 0, 96, 64); w.fillStyle = '#b3202c'; w.font = `bold 50px ${FONT}`; w.textAlign = 'center'; w.textBaseline = 'middle'; w.fillText('31', 48, 35); taruh(g.pintu, new THREE.PlaneGeometry(.13, .087), new THREE.MeshStandardMaterial({ map: texture(c), roughness: .8 }), .16, .12, .014);
      for (const e of [-1, 1]) { taruh(g, K(.055, .014, .13), cat('#e46a8a'), e * .036 - .03, .924, .335); taruh(g, K(.05, .004, .12), cat('#f7d9e2'), e * .036 - .03, .933, .335); for (const q of [-1, 1]) taruh(g, K(.006, .006, .06), cat('#fff3b0'), e * .036 - .03 + q * .012, .945, .355, [.25, q * .4, 0]); } taruh(g, K(.075, .1, .002), kertas, .1, .968, .27, [-.2, -.1, 0]);
    },
    radio(g) { taruh(g, K(.36, .2, .11), cat('#7a3b24', { roughness: .5 }), 0, .1, 0, [0, .3, 0]); taruh(g, T(.065, .01), cat('#22242a'), -.06, .1, .07, [Math.PI / 2, 0, -.3]); taruh(g, K(.11, .05, .01), cat('#ffd98a', { emissive: '#ffb347', emissiveIntensity: .9 }), .1, .14, .03, [0, .3, 0]); taruh(g, T(.003, .5, 8), cat('#c9ccce', { metalness: .8, roughness: .3 }), .14, .42, -.06, [.1, 0, -.35]); },
    amplop(g) { taruh(g, K(.24, .02, .15), cat('#b98a54'), 0, .012, 0, [0, .3, 0]); taruh(g, K(.15, .004, .066), uang[0], .07, .026, .03, [0, .5, 0]); taruh(g, K(.2, .065, .1), cat('#a4513a', { roughness: 1 }), -.04, .055, -.02, [0, -.4, 0]); },
    resep(g) { taruh(g, K(.15, .008, .11), kertas, 0, .012, 0, [0, .5, .04]); taruh(g, K(.14, .004, .064), uang[0], .03, .02, .02, [0, .8, .06]); },
    ponsel(g) { taruh(g, K(.076, .01, .155), cat('#17181b', { roughness: .3 }), 0, .012, 0, [0, .6, 0]); taruh(g, K(.068, .003, .14), cat('#9fd0f0', { emissive: '#6fb4e8', emissiveIntensity: 1 }), 0, .018, 0, [0, .6, 0]); },
    koran(g) { const p = lembar('koran', .42, .56, false); p.rotation.set(-Math.PI / 2, 0, .35); p.position.y = .014; g.add(p); const b = taruh(g, new THREE.DodecahedronGeometry(.06), batu, -.14, .04, .2); b.scale.y = .7; },
  };
  // kilau: bintang kecil yang selalu menghadap kamera, supaya bendanya bisa terlihat dari jauh tanpa penanda
  const [kc, kx] = makeCanvas(64); { const r = kx.createRadialGradient(32, 32, 0, 32, 32, 14); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,230,150,0)'); kx.fillStyle = r; kx.fillRect(0, 0, 64, 64); for (const e of [0, 1]) { kx.save(); kx.translate(32, 32); kx.rotate(e * Math.PI / 2); const s = kx.createLinearGradient(-31, 0, 31, 0); s.addColorStop(0, 'rgba(255,240,190,0)'); s.addColorStop(.5, 'rgba(255,255,255,1)'); s.addColorStop(1, 'rgba(255,240,190,0)'); kx.fillStyle = s; kx.beginPath(); kx.moveTo(-31, 0); kx.lineTo(0, -2.4); kx.lineTo(31, 0); kx.lineTo(0, 2.4); kx.fill(); kx.restore(); } }
  const kilauBahan = new THREE.MeshBasicMaterial({ map: texture(kc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), kilauBentuk = new THREE.PlaneGeometry(.6, .6), kilau = (y) => { const o = new THREE.Mesh(kilauBentuk, kilauBahan); o.position.y = y; o.renderOrder = 3; return o; };
  const benda = RAHASIA.map((r, i) => { const g = new THREE.Group(); bentuk[r.id](g); g.position.set(...r.di); g.rotation.y = r.h ?? 0; g.visible = false; const k = kilau(r.dinding ? 1.35 : .16); if (r.dinding) k.position.z = .5; k.visible = r.id !== 'loker'; g.add(k); grup.add(g); return { r, g, k, i }; });
  const receh = Array.from({ length: 4 }, (_, i) => { const g = new THREE.Group(), l = taruh(g, new THREE.PlaneGeometry(.15, .068, 4, 1), uang[i % 3], 0, .016, 0, [-Math.PI / 2, 0, i * 1.1]); { const p = l.geometry.attributes.position; for (let n = 0; n < p.count; n++) p.setZ(n, .012 * Math.sin(p.getX(n) * 30)); l.geometry.computeVertexNormals(); } l.castShadow = false; const k = kilau(.12); k.scale.setScalar(.6); g.add(k); g.visible = false; grup.add(g); return { g, k }; });
  hangatkan?.([grup]);
  const jauh = (x, z) => Math.hypot(hero.position.x - x, hero.position.z - z); const letak = new THREE.Vector3(); let t = 0, daftar = [], kunciHari = '';
  const segar = () => { const g = hari(), k = `${g.s.hari}|${(g.s.tanda.receh ?? []).length}`; if (k !== kunciHari) { kunciHari = k; daftar = recehAda(g); } return daftar; };

  /** Adegan pendek: pemain melihatnya, lalu bendanya dari dekat. */
  function temukan({ di: [x, y, z], h = 0, dinding, id }) {
    const p = hero, s = Math.sin(h), c = Math.cos(h); let T0 = 0;
    if (dinding) {
      const pintu = id === 'loker' && benda.find((q) => q.r.id === id)?.g.pintu; if (pintu) pintu.rotation.y = 0;
      const tinggi = id === 'loker' ? 1.24 : id === 'goresan' ? 1.12 : 1.5, di = (u, v, w) => [x + c * u + s * w, y + v, z - s * u + c * w];
      return putar([{ lama: 2, mulai() { p.position.set(...di(id === 'loker' ? 0 : -.3, 0, id === 'loker' ? 1.15 : .75)); p.heading = h + Math.PI; }, dari: di(1.35, 1.7, 2.3), ke: di(1.1, 1.6, 2), lihat: di(0, tinggi - .1, 0), fov: [50, 46] }, { lama: pintu ? 3.2 : 2.2, tiap(t) { p.object.visible = false; if (pintu) pintu.rotation.y = -2 * halus(jepit((t - .5) / 1)); }, akhir() { p.object.visible = true; }, dari: di(.35, tinggi, 1.5), ke: di(.12, tinggi, 1.05), lihat: di(0, pintu ? 1.06 : tinggi, 0), fov: [44, 38] }]);
    }
    const besar = id === 'amplop' ? 1.6 : 1.15; p.heading = Math.atan2(x - p.position.x, z - p.position.z); let sisi = 1; const a = p.heading, S = Math.sin(a), C = Math.cos(a), kaki = [x - S * .62, y, z - C * .62], di = (maju, kiri, v) => [x + S * maju + C * kiri * sisi, y + v, z + C * maju - S * kiri * sisi];
    const lapang = (s) => { sisi = s; const a = new THREE.Vector3(...di(-.3, 0, .68)), b = new THREE.Vector3(...di(1.9, 1.9, 1.35)).sub(a), d = b.length(); return pandang ? pandang(a, b.normalize(), d) : d; }; sisi = lapang(1) + .2 < lapang(-1) ? -1 : 1;      // kamera di sisi yang tidak terhalang
    const badan = (_, dt) => { T0 += dt; const k = halus(jepit(T0 / 1)); bungkuk(p, k * .92); pose(p, 'ikatan', k); };
    return putar([{ lama: 2, mulai() { p.position.x = kaki[0]; p.position.z = kaki[2]; }, dari: di(1.9, 1.9, 1.35), ke: di(1.6, 1.65, 1.2), lihat: di(-.3, 0, .68), fov: [50, 46], sesudah: badan, akhir() { bungkuk(p, 0); } }, { lama: 2.2, tiap() { p.object.visible = false; }, akhir() { p.object.visible = true; }, ...id === 'koran' ? { dari: [x + .12, y + 1.05, z + .5], ke: [x + .1, y + .95, z + .42], lihat: [x, y, z] } : id === 'radio' ? { dari: [x + .4, y + .5, z + 1.1], ke: [x + .25, y + .35, z + .8], lihat: [x, y + .14, z] } : { dari: di(.38 * besar, .3 * besar, .62 * besar), ke: di(.22 * besar, .18 * besar, .42 * besar), lihat: di(0, 0, .03) }, fov: [38, 32] }]).finally(() => bungkuk(p, 0));
  }
  const dekat = () => { const g = hari(), y = hero.position.y; return benda.find(({ r }) => rahasiaBuka(g, r) && Math.abs(r.di[1] - y) < .9 && jauh(r.di[0], r.di[2]) < r.r)?.r; };
  return {
    grup, TEMPAT_RECEH, temukan,
    /** Rahasia yang ada di dekat kaki pemain, atau null. Bentuknya sama dengan pilihan lain di main.js. */
    pilihan() { const r = dekat(); if (!r) return null; const terkunci = r.syarat && !r.syarat(hari()); return { quest: `rahasia-${r.id}`, sekali: terkunci, aksi: terkunci ? 'Buka loker nomor 31' : 'Lihat lebih dekat', siapa: null, adegan: terkunci ? null : () => temukan(r), node: () => bukaRahasia(hari(), r) }; },
    /** Barang di atap memakai adegan yang sama. */
    adeganAtap(di) { const h = HARTA.find((q) => q.di === di); return h && !h.tiapHari ? temukan({ di }) : null; },
    /** bebas: pemain sedang memegang kendali dan berjalan kaki. */
    update(dt, bebas) {
      const g = hari(); if (!g) return; t += dt; const denyut = .55 + .45 * Math.sin(t * 2.6), putar = t * .5;
      for (const { r, g: o, k } of benda) { const ada = rahasiaBuka(g, r) || !r.hilang && !r.jam; if (!(o.visible = ada && jauh(r.di[0], r.di[2]) < TAMPAK)) continue; k.visible = rahasiaBuka(g, r) && r.id !== 'loker'; if (k.visible) arahkan(k, denyut * (r.dinding ? .7 : 1), putar); }
      const l = segar(); receh.forEach(({ g: o, k }, i) => { const q = l[i]; if (!(o.visible = !!q && jauh(...q.di) < TAMPAK)) return; o.position.set(q.di[0], 0, q.di[1]); arahkan(k, .6 * denyut, putar); });
      if (bebas) { const q = l.find((e) => Math.abs(hero.position.y) < .5 && jauh(...e.di) < .75); if (q) { pungutReceh(g, q); play.koin?.(); } }
    },
  };
  function arahkan(k, besar, putar) { const d = camera.position.distanceTo(k.getWorldPosition(letak)); k.scale.setScalar(Math.max(.05, besar) * Math.min(1, .12 + d * .2)); k.quaternion.copy(k.parent.quaternion).invert().multiply(camera.quaternion); k.rotateZ(Math.sin(putar) * .3); }
}
