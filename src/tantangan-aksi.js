import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bahanFoto } from './bahan.js';
import { condongkan, genggam, pose, raih } from './people.js';
import { rasakan } from './peran.js';
import { tinggi } from './peta.js';
import { bersikap, SIKAP } from './salat.js';
import { gerobakKosong } from './usaha.js';
import { gabungkan, halus, jepit, JONGKOK, lintasan, TIKUS } from './tantangan-luar.js';
import { kaleng as satuKaleng, pasangLapak, senapan as bentukSenapan } from './lapak-kaleng.js';

// Panggung mini game yang penuh gerak: kejar-kejaran naik motor atau lari, ketapel melawan begal, dan lapak tembak kaleng. Aturannya di tantangan-main.js.
const { sin, cos, PI, min, max, abs, floor, sign } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), campur = (a, b, k) => a + (b - a) * k;
const SIMPAN = new Map(), sekali = (k, f) => { if (!SIMPAN.has(k)) SIMPAN.set(k, f()); return SIMPAN.get(k); };

export function buatMainAksi(A) {
  const { L, salin, letak, isiGrup, taruh, kotak, cat, alat, hero, scene, props, naikkan, Motor, jalanKosong, lapakAsli } = A, { sepikan, M, S, orang, diam, awal, dus, muatan, mobil, karungBeras } = A.P;
  const SHOT = (o) => [{ lama: 3, luar: true, lagu: 0, ...o }], pusat = ([x, , z]) => { L().pusat = [x, 0, z]; };
  /** Orang yang jahat atau yang dikejar: rupanya dari tokoh yang ada, tanpa menyembunyikan yang asli kalau dia bukan tokohnya. */
  const tasnya = (warna = '#8a2f4a') => { const g = new THREE.Group(), m = cat(warna, { roughness: .6 }); taruh(g, new RoundedBoxGeometry(.3, .22, .12, 4, .035), m, 0, 0, 0); kotak(g, .305, .05, .125, cat('#5d1d31'), 0, .06, 0); taruh(g, new THREE.TorusGeometry(.1, .012, 8, 24, PI), m, 0, .1, 0); return g; };
  const kerucut = () => { const n = new THREE.Group(); for (const x of [-.32, .32]) { taruh(n, new THREE.ConeGeometry(.15, .55, 20, 1, true), cat('#e8622a', { roughness: .5 }), x, .3, 0); taruh(n, new THREE.CylinderGeometry(.1, .118, .1, 20, 1, true), cat('#f6f3ea'), x, .26, 0); kotak(n, .38, .035, .38, cat('#d4541f'), x, .018, 0); } return n; };
  const RUPA = {
    jalan: [kerucut, () => { const n = new THREE.Group(); [[-.28, 0, 0, .2], [.28, 0, .1, -.3], [.02, .33, .04, .7]].forEach(([x, y, z, h]) => { const d = dus('#b98a55', 1.1); d.position.set(x, y, z); d.rotation.y = h; n.add(d); }); return n; }, () => { const n = new THREE.Group(); [[0, 0], [.04, .24]].forEach(([x, y]) => { const d = karungBeras(1.15); d.position.set(x, y, 0); d.rotation.y = PI + x * 5; n.add(d); }); return n; }],
    gang: [() => { const n = new THREE.Group(), m = alat(props['motor-bebek-harian_parkir'] ? 'motor-bebek-harian_parkir' : 'motor-matic_parkir'); m.rotation.y = .5; n.add(m); return n; }, () => { const n = new THREE.Group(); [[-.22, 0, .4], [.22, .1, -.5]].forEach(([x, z, h]) => { const k = alat('plastic_chair'); k.position.set(x, 0, z); k.rotation.y = h; n.add(k); }); return n; }, () => { const n = new THREE.Group(); [[-.2, 0, 0, .2], [.24, 0, .1, -.3], [.02, .29, .04, .7]].forEach(([x, y, z, h]) => { const d = dus(); d.position.set(x, y, z); d.rotation.y = h; n.add(d); }); return n; }, () => { const n = new THREE.Group(); [[0, 0], [.03, .23]].forEach(([x, y]) => { const d = karungBeras(1.05); d.position.set(x, y, 0); d.rotation.y = PI + x * 8; n.add(d); }); return n; }, () => { const n = new THREE.Group(); [[-.28, 0], [0, .12], [.28, -.04]].forEach(([x, z], i) => { const d = alat('gas_cylinder', 1.25); d.position.set(x, 0, z); d.rotation.y = i; n.add(d); }); return n; }],
    jatuh: [() => { const n = new THREE.Group(), d = dus('#c99a63', 1.15); d.rotation.set(.3, .4, 0); d.position.y = .05; n.add(d); return n; }, () => { const n = new THREE.Group(), k = alat('water_gallon', 1.1); k.rotation.z = PI / 2; k.position.set(.2, .16, 0); n.add(k); return n; }, () => { const n = new THREE.Group(), k = alat('plastic_chair'); k.rotation.set(-PI / 2 + .2, 0, .4); k.position.set(0, .3, .2); n.add(k); return n; }],
  };
  const MOBIL = [['mobil-hatchback', '#c23b3b'], ['mobil-keluarga', '#d9dbdd'], ['angkot', null], ['pickup_truck', null], ['mobil-hatchback', '#3d78b8']];
  const mobilnya = (i) => { const [n, w] = MOBIL[i % MOBIL.length], nama = props[n]?.length ? n : 'mobil-hatchback', c = w || !props[n]?.length ? mobil(nama, w ?? '#3f8f6a') : alat(nama); return gabungkan(c); };

  // ---- kejar-kejaran ---------------------------------------------------------------------------------------
  function buru() {
    const { spek } = M(), kaki = !!spek.kaki, lari = !!spek.dikejar, T = kaki ? TIKUS() : lintasan(-130, 8.1, PI / 2), mulai = kaki ? 2 : 0, g = isiGrup(), p = salin(hero, scene), o = orang(spek.pemeran ?? ['copet', 'gondrong'], scene), lepas = jalanKosong?.(); pusat(T.at(mulai)); if (spek.malam) L().jam = 20.5; else if (spek.jam) L().jam = spek.jam; L().usai = () => lepas?.usai();
    const at = (m, x, y = 0) => T.at(mulai + m, x, y), motor = (w) => { const m = new Motor(props, w); scene.add(m.object); L().grup.push(m.object); m.object.visible = true; m.taruh(...[at(0, 0)].map(([x, , z]) => [x, z, T.h])[0]); m.pakai(true); return m; }, aku = kaki ? null : motor(['motor-matic', '#c8473a']), dia = kaki ? null : motor(['motor-bebek-harian', '#23262d']);
    if (aku) { naikkan(p, aku, scene); aku.dudukkan(p); if (o) { naikkan(o, dia, scene); dia.dudukkan(o); } } const tas = spek.rebut === false || lari ? null : tasnya(); if (tas && o) o.object.add(tas); const G = spek.gerobak ? gerobakKosong() : null; if (G) { G.visible = true; G.scale.setScalar(.66); g.add(G); } const bawa = spek.benda ? muatan(spek.benda) : null; if (bawa) p.object.add(bawa);
    let t = 0, jadi = new Map(), X = 0, OX = 0, dx = 0, odx = 0, tarik = 0, guncang = 0, seru = 0; const baru = awal(() => { for (const n of jadi.values()) n.removeFromParent(); jadi = new Map(); X = OX = 0; seru = 0; });
    /** Taruh orang atau motornya di jalan. */
    const pasang = (m, q, d, x, geser, v, dt, lariKah) => { const [a, y, c] = at(d, x); if (m) { m.x = a; m.z = c; m.h = T.h - geser * .035; m.v = v; m.belok = jepit(geser * .22, -1, 1); m.y = y; m.gambar(dt); if (q) { q.update(dt); m.dudukkan(q); m.tengok(q, dt); } } else if (q) { q.move(sin(T.h) * (lariKah ? 1.4 : 0), cos(T.h) * (lariKah ? 1.4 : 0), lariKah); q.update(dt); q.position.set(a, y, c); q.heading = T.h - geser * .1; } };
    M().tanda = () => { const s = S(); if (!s || !o) return []; const [x, y, z] = [o.position.x, o.position.y, o.position.z]; return lari ? s.jarak < 4.5 ? [{ t: `${max(1, Math.round(s.jarak))} m`, rupa: s.jarak < 2 ? 'merah' : 'kuning', di: [x, y + 1.95, z] }] : [] : [{ t: s.siap ? spek.tombol ?? 'Tarik!' : `${Math.round(s.jarak)} m`, rupa: s.siap ? 'hijau' : 'kuning', di: [x, y + (kaki ? 1.95 : 2.05), z] }]; };
    L().gerak = (dt) => {
      t += dt; const s = baru(), jalan = !!s && !s.usai; lepas?.tiap(); const d = s?.m ?? 0, x = s?.x ?? 0; dx += ((dt ? (x - X) / dt : 0) - dx) * min(1, dt * 9); X = x; const ox = s?.tx ?? 0; odx += ((dt ? (ox - OX) / dt : 0) - odx) * min(1, dt * 9); OX = ox; guncang = max(0, guncang - dt * 1.6); if (s?.goyang > .5) guncang = 1; tarik = s?.tarik ? sin(min(1, s.tarik / .55) * PI) : max(0, tarik - dt * 4); if (s?.usai) seru += dt;
      const v = jalan ? s.v : s ? max(0, s.v - seru * 11) : 0; pasang(aku, p, d + (s?.usai ? s.v * seru * .5 * max(0, 1 - seru * .5) : 0), x, dx, v, dt, jalan); const menang = s?.usai?.menang, od = s ? d + (lari ? -s.jarak : s.jarak) : lari ? -spekJarak : spekJarak;
      if (o) { pasang(dia, o, od + (s?.usai ? menang ? .6 : (lari ? .2 : 5) * seru : 0), ox, odx, jalan ? 10 : menang ? 0 : 6, dt, s && (jalan || !menang)); rasakan(o, lari ? 'marah' : s?.siap ? 'kaget' : 'cemas', 1); }
      rasakan(p, guncang ? 'kaget' : menang ? 'senang' : 'tahan', 1); L().pusat[0] = p.position.x + (kaki ? 5 : 16) * sin(T.h); L().pusat[2] = p.position.z; for (const k of [0, 4, 9]) { const [a, , c] = at(d + k, kaki ? 0 : x); sepikan(a, c, kaki ? 3 : 4.4); }
      if (tas && menang) { p.object.add(tas); }
      // yang ada di jalan
      const ada = new Set(); if (s) for (const b of s.benda) {
        if (b.m > d + s.K.pandang + 6 || b.m < d - 9) continue; ada.add(b.id); let n = jadi.get(b.id); if (!n) { const jenis = b.v ? null : b.rupa === 'jatuh' ? 'jatuh' : kaki ? 'gang' : 'jalan', l = jenis && RUPA[jenis], i = b.rupa === 'jatuh' ? b.id % l.length : jenis ? b.rupa % l.length : b.rupa; n = (jenis ? sekali(`${jenis}-${i}`, () => gabungkan(l[i]())) : sekali(`mobil-${i % MOBIL.length}`, () => mobilnya(i))).clone(); n.userData = { t: 0, r: jenis ? (b.id * 1.7) % 1 - .5 : 0 }; g.add(n); jadi.set(b.id, n); }
        const u = n.userData; u.t += dt; const [a, y, c] = at(b.m, b.x), k = b.kena && !b.v ? min(1, u.geser = (u.geser ?? 0) + dt * 2.6) : 0, w = k * (2 - k), e = u.arah ||= sign(b.x - x) || 1; n.position.set(a, y + (b.rupa === 'jatuh' ? max(0, sin(min(1, u.t / .5) * PI)) * .5 : 0), c); if (w) { const [q, , r] = T.at(mulai + b.m + w * .7, b.x + e * w * .6); n.position.x = q; n.position.z = r; n.rotation.z = w * e * .6; } n.rotation.y = T.h + (b.v < 0 ? PI : 0) + u.r + w * e; if (b.rupa === 'jatuh' && u.t < .5) n.rotation.x = u.t * 9; else n.rotation.x = 0;
      }
      for (const [id, n] of jadi) if (!ada.has(id)) { n.removeFromParent(); jadi.delete(id); }
      if (G) { const [a, y, c] = at(d + 1.42, x); G.position.set(a, y + abs(sin(d * 5)) * .006, c); G.rotation.set(0, T.h + PI - dx * .06, guncang * sin(t * 26) * .05); }
    };
    const spekJarak = lari ? 5 : kaki ? 7 : 12;
    L().pasca = () => {
      const s = S(), menang = s?.usai?.menang; if (tas) { if (menang) { tas.position.set(-.2, 1.42, .34); tas.rotation.set(0, 0, 0); } else { tas.position.set(.02, kaki ? 1.2 : 1.16, -.2); tas.rotation.set(0, PI, .25); } }
      if (kaki) { p.object.rotation.z = dx * .035; if (G) { condongkan(p, .2); A.P.duaTangan(p, [0, .98, .5], .3); } else { condongkan(p, .12 + guncang * .5); if (bawa) { bawa.position.set(0, .92, .36); A.P.duaTangan(p, [0, .96, .35], .135); } } if (o) condongkan(o, lari ? .18 : .1); }
      if (tarik > .05 || menang) { const k = menang ? 1 : tarik; raih(p, 'Right', menang ? [-.26, 1.5, .3] : [-.12, 1.15 + k * .2, .3 + k * .32], [-1, -.5, 0]); genggam(p, 'Right', [0, .3, 1], [0, -1, .2], [.3, .4, .3, .2]); }
      if (lari && o && s && s.jarak < 3) { raih(o, 'Right', [-.1, 1.3, .55], [-1, -.4, 0]); genggam(o, 'Right', [0, .3, 1], [0, -1, .2], [.1, .15, .1, .1]); }
    };
    // yang mengejar kelihatan di depan kamera waktu sudah dekat; selain itu kameranya di belakang pemain
    let mundur = kaki ? 3.4 : 5.4; const jauhnya = () => { const s = S(), mau = lari ? jepit((s?.jarak ?? 5) + 2.1, 3.6, 5.6) : (kaki ? 3.4 : 5.4) + (s?.usai ? -1 : 0); mundur += (mau - mundur) * .06; return mundur; }, d = () => S()?.m ?? 0;
    return SHOT({ dari: () => at(d() - jauhnya(), X * .72 + sin(t * 37) * .05 * guncang, (kaki ? lari ? 2.75 : 2.3 : 2.75) + sin(t * 41) * .05 * guncang), lihat: () => at(d() + (kaki ? 4.2 : 9), X * .6, kaki ? .75 : .7), fov: kaki ? [60, 60] : [62, 62], cahaya: spek.malam ? 1.7 : undefined, rasa: () => [[p, 'tahan', 1, null]] });
  }

  // ---- ketapel melawan begal, di pelataran terminal ---------------------------------------------------------
  function ketapel(g) {
    const n = new THREE.Group(), kayu = bahanFoto('wood', '#7d4f2a'), karet = cat('#c9482f', { roughness: .8 }); taruh(n, new THREE.CylinderGeometry(.013, .016, .15, 12), kayu, 0, -.02, 0); for (const e of [-1, 1]) { const c = taruh(n, new THREE.CylinderGeometry(.009, .012, .11, 10), kayu, e * .033, .1, 0); c.rotation.z = -e * .55; } const tali = [-1, 1].map((e) => { const c = taruh(n, new THREE.CylinderGeometry(.0035, .0035, 1, 6), karet, 0, 0, 0); c.userData.e = e; return c; }), kulit = taruh(n, new RoundedBoxGeometry(.035, .025, .012, 2, .005), cat('#3a2417'), 0, 0, 0); g.add(n);
    /** titik: letak kulitnya, di ruang ketapelnya. */
    n.tarik = (titik) => { kulit.position.copy(titik); for (const c of tali) { const a = V(c.userData.e * .062, .145, 0), d = titik.clone().sub(a), l = d.length(); c.position.copy(a).addScaledVector(d, .5); c.scale.set(1, l, 1); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } }; return n;
  }
  function tembak() {
    const { spek } = M(), T = lintasan(118.5, 58.5, 0), at = (a, b, c = 0) => T.at(a, b, c), g = isiGrup(), p = salin(hero, scene); pusat(at(4, 0)); L().jam = spek.jam ?? 20;
    // lima tempat sembunyi: motor, tumpukan kardus, drum, karung, dan gerobak. [maju, kanan]
    const TEMPAT = [[7.4, -3.4], [6.2, -1.75], [8.2, 0], [6.4, 1.8], [7.6, 3.5]], N = TEMPAT.length, tiang = (n, [a, b], putar = 0) => { n.position.set(...at(a - .55, b)); n.rotation.y = T.h + putar; g.add(n); };
    const tumpuk = (buat, l) => { const n = new THREE.Group(); for (const [x, y, z, h = 0] of l) { const d = buat(); d.position.set(x, y, z); d.rotation.y = h; n.add(d); } return n; }, drum = () => { const n = new THREE.Group(), m = cat('#2f6a86', { metalness: .4, roughness: .55 }); taruh(n, new THREE.CylinderGeometry(.29, .29, .88, 28), m, 0, .44, 0); for (const y of [.02, .3, .58, .87]) taruh(n, new THREE.TorusGeometry(.293, .013, 8, 30).rotateX(PI / 2), m, 0, y, 0); return n; };
    tiang(gabungkan(tumpuk(() => dus('#b98a55', 1.45), [[-.4, 0, 0, .1], [.3, 0, .05, -.1], [-.05, .44, 0, .2]])), TEMPAT[0]); tiang(gabungkan(tumpuk(drum, [[-.32, 0, 0], [.32, 0, .05]])), TEMPAT[1]); { const G = gerobakKosong(); G.visible = true; G.scale.setScalar(.8); tiang(G, TEMPAT[2], PI / 2); } tiang(gabungkan(tumpuk(() => karungBeras(1.25), [[-.42, 0, 0], [.45, 0, .03], [0, .27, 0], [-.3, .54, .02], [.35, .54, 0]])), TEMPAT[3], PI); { const n = new THREE.Group(), m = alat(props['motor-bebek-standar_parkir'] ? 'motor-bebek-standar_parkir' : 'motor-matic_parkir'); m.rotation.y = PI / 2; n.add(m); tiang(n, TEMPAT[4]); }
    const benteng = gabungkan(tumpuk(() => karungBeras(1.2), [[-.88, 0, 0, .05], [0, 0, .03, -.04], [.88, 0, 0, .03], [-.45, .27, 0], [.45, .27, .02], [0, .53, 0, .1], [-.8, .53, 0]])); benteng.position.set(...at(.72, .1)); benteng.rotation.y = T.h + PI; g.add(benteng);
    const jahat = [['codet'], ['gondrong'], ['copet']].map((i) => orang(i, scene)).filter(Boolean), baik = orang(['slamet', 'udin'], scene), punya = Array(N).fill(null); for (const o of [...jahat, baik]) if (o) { o.object.visible = false; o.di = -1; }
    letak(p, at(0, 0)[0], at(0, 0)[2], T.h, at(0, 0)[1]); const K = ketapel(p.object), batu = cat('#6d6a64', { roughness: 1 }), butir = () => { const m = taruh(g, new THREE.DodecahedronGeometry(.045, 0), batu, 0, 0, 0); m.visible = false; return m; }, BATU = [butir(), butir()], LEMPAR = [0, 1, 2, 3].map(() => { const m = taruh(g, new RoundedBoxGeometry(.16, .08, .09, 2, .015), cat('#a5492f', { roughness: 1 }), 0, 0, 0); m.visible = false; return m; });
    const bidik = new THREE.Mesh(new THREE.RingGeometry(.1, .125, 32), new THREE.MeshBasicMaterial({ color: '#ffe07a', transparent: true, opacity: .9, depthTest: false })); bidik.renderOrder = 9; g.add(bidik); const kepala = (i) => { const [a, b] = TEMPAT[i]; return at(a, b, 1.25); };
    // letak jari: tempat yang paling dekat dengan sinarnya. Selain itu dianggap meleset
    let sasar = V(...at(7, 0, 1.2)); M().peta = ({ o, d }) => { let n = -1, dekat = .62; for (let i = 0; i < N; i++) { const q = V(...kepala(i)).sub(o), l = q.dot(d), r = q.addScaledVector(d, -l).length(); if (r < dekat) { dekat = r; n = i; } } const l = (7 - 0) / max(.2, d.z); sasar = o.clone().addScaledVector(d, n < 0 ? l : V(...kepala(n)).sub(o).dot(d)); const s = S(), k = n >= 0 && s?.kotak[n]; return k ? [k[0] + k[2] / 2, k[1] + k[3] / 2] : [320, 292]; };
    M().tanda = () => { const s = S(); if (!s) return []; return s.muncul.flatMap((v, i) => { if (!v) return []; const [x, y, z] = kepala(i), l = s.lempar.some((q) => q.i === i); return [{ i, t: v.hasil ? v.hasil === 'kena' ? 'Kena!' : 'Warga!' : v.baik ? 'Warga' : l ? 'Awas, tiarap!' : 'Begal', rupa: v.hasil === 'kena' ? 'hijau' : v.hasil || l ? 'merah' : v.baik ? 'biru' : 'kuning', di: [x, y + .78, z] }]; }); };
    let t = 0, rendah = 0, tarik = 0, kena = 0, lalu = 0; const baru = awal(() => { punya.fill(null); for (const o of jahat) o.di = -1; });
    L().gerak = (dt) => {
      t += dt; const s = baru(); rendah += ((s?.tiarap ? 1 : 0) - rendah) * min(1, dt * 9); tarik = s?.jeda ? 0 : min(1, tarik + dt * 3.4); kena = max(0, kena - dt); if (s && s.salah !== lalu) { lalu = s.salah; if (s.luka) kena = .7; }
      for (const [m, k] of [[1, 1.5], [6, 0], [12, -3], [12, 3]]) { const [x, , z] = at(m, k); sepikan(x, z, 4.6); }
      for (let i = 0; i < N; i++) { const v = s?.muncul[i]; if (v && !punya[i]) { const o = v.baik ? baik : jahat.find((q, k) => q.di < 0 && (k === v.rupa % jahat.length)) ?? jahat.find((q) => q.di < 0); if (o) { o.di = i; punya[i] = o; const [a, b] = TEMPAT[i]; letak(o, at(a, b)[0], at(a, b)[2], T.h + PI, at(a, b)[1]); o.object.visible = true; } } else if (!v && punya[i]) { punya[i].di = -1; punya[i].object.visible = false; punya[i] = null; } const o = punya[i]; if (o) { diam(o, dt); rasakan(o, v?.hasil ? 'kaget' : v?.baik ? 'cemas' : 'marah', 1); } }
      diam(p, dt); rasakan(p, kena ? 'kaget' : s?.usai?.menang ? 'senang' : 'tahan', 1); const arah = sasar; if (s) p.heading = T.h + jepit(Math.atan2(arah.x - p.position.x, arah.z - p.position.z), -.5, .5) * .8; bidik.visible = !!s && !s.usai && !s.tiarap; bidik.position.copy(sasar);
      BATU.forEach((m, i) => { const b = s?.batuku[i]; m.visible = !!b; if (!b) return; const k = 1 - b.t / b.awal, dari = V(...at(.45, -.1, 1.42)), ke = b.i >= 0 ? V(...kepala(b.i)) : sasar; m.position.lerpVectors(dari, ke, k); m.position.y += sin(k * PI) * .25; });
      LEMPAR.forEach((m, i) => { const b = s?.lempar[i]; m.visible = !!b; if (!b) return; const k = 1 - b.t / b.awal; m.position.lerpVectors(V(...at(TEMPAT[b.i][0] - .3, TEMPAT[b.i][1] - .3, 1.7)), V(...at(.1, 0, s.tiarap ? 1.9 : 1.35)), k); m.position.y += sin(k * PI) * 1.1; m.rotation.set(t * 11, t * 7, 0); });
    };
    L().pasca = () => {
      const s = S(); if (rendah > .02) { const [x, y, z] = at(0, 0); bersikap(p, SIKAP.tegak, JONGKOK, rendah, [x, y, z], p.heading); } if (kena) condongkan(p, -.25 * kena);
      raih(p, 'Left', [.1, 1.36, .5], [1, -.5, 0], undefined); genggam(p, 'Left', [-.15, .5, 1], [-1, .1, 0], [1, 1.1, 1.1, .7]); const k = tarik * (s?.batu ? 1 : .2); raih(p, 'Right', [.02 - k * .06, 1.4, .42 - k * .3], [-1, .15, -.3]); genggam(p, 'Right', [.3, .1, 1], [.6, -.6, 0], [.9, 1, 1, .5]);
      p.object.updateMatrixWorld(true); const kiri = p.object.worldToLocal(p.bones.LeftHandMiddle1.getWorldPosition(V())), kanan = p.object.worldToLocal(p.bones.RightHandIndex1.getWorldPosition(V())); K.position.copy(kiri).add(V(-.015, .02, .02)); K.rotation.set(0, 0, 0); K.tarik(kanan.sub(K.position)); K.visible = rendah < .5;
      for (let i = 0; i < N; i++) { const o = punya[i], v = s?.muncul[i]; if (!o || !v) continue; const naik = v.hasil ? 1 - halus(.55, 0, v.sisa) : halus(0, .22, v.t) * (1 - halus(v.siap + .25, v.siap + .5, v.t)), [a, b] = TEMPAT[i], [x, y, z] = at(a, b); if (v.hasil) { condongkan(o, -.35 * sin(min(1, (.75 - v.sisa) * 5) * PI / 2)); pose(o, 'lindung', 1); o.object.position.y = y; if (v.sisa < .4) bersikap(o, SIKAP.tegak, JONGKOK, 1 - v.sisa / .4, [x, y, z], o.heading); continue; } if (naik < .98) bersikap(o, SIKAP.tegak, JONGKOK, 1 - naik, [x, y, z], o.heading); if (v.baik) pose(o, 'angkatTangan', naik); else { const l = jepit((v.t - v.siap + .55) / .55); raih(o, 'Right', l < 1 ? [-.3, campur(1.2, 1.72, l), campur(.25, -.2, l)] : [-.15, 1.35, .6], [-1, .2, 0]); genggam(o, 'Right', [0, .6, .6], [0, 0, 1], [.7, .8, .7, .5]); } }
    };
    return SHOT({ dari: () => at(-2.5, 1.2 - rendah * .2, 1.98 - rendah * .55 + sin(t * 40) * .03 * kena), lihat: () => at(7, .42, 1.05), fov: [47, 47], cahaya: 2.7, rasa: () => [[p, 'tahan', 1, null]] });
  }

  // ---- lapak tembak kaleng ----------------------------------------------------------------------------------
  function kaleng() {
    const g = isiGrup(), { T } = pasangLapak(g), p = salin(hero, scene), at = (a, b, c) => T.at(a, b, c); pusat(at(1, 0, 0)); L().jam = max(17.6, min(21.5, (L().menit ?? 1140) / 60)); L().sembunyi.push(...lapakAsli?.() ?? []);
    letak(p, at(0, 0, 0)[0], at(0, 0, 0)[2], T.h, at(0, 0, 0)[1]);
    // papan aturan 640 x 300 sama dengan rak di belakang lapaknya
    const RAK = 2.62, K = 2.9 / 640, ALAS = at(0)[1], dunia = (x, yy) => { const [a, , c] = at(RAK, (x - 320) * K); return [a, ALAS + 2.275 - yy * .0048, c]; }, KALENG = Array.from({ length: 15 }, (_, i) => { const n = satuKaleng(i); g.add(n); return n; }), senapan = bentukSenapan(); p.object.add(senapan);
    const bidik = new THREE.Mesh(new THREE.RingGeometry(.045, .06, 32), new THREE.MeshBasicMaterial({ color: '#fff2a8', depthTest: false, transparent: true })); bidik.renderOrder = 9; bidik.rotation.y = T.h + PI; g.add(bidik); const gabus = taruh(g, new THREE.CylinderGeometry(.016, .016, .04, 10), cat('#d8b07a'), 0, 0, 0);
    const n = V(-sin(T.h), 0, -cos(T.h)), P0 = V(...dunia(320, 0)); M().peta = ({ o, d }) => { const k = P0.clone().sub(o).dot(n) / d.dot(n); if (!(k > 0)) return [320, 295]; const q = o.clone().addScaledVector(d, k).sub(V(at(RAK)[0], ALAS, at(RAK)[2])), kanan = q.x * -cos(T.h) + q.z * sin(T.h); return [320 + kanan / K, (2.275 - q.y) / .0048]; };
    let t = 0, sx = 320, sy = 150, hentak = 0, ada = 0;
    L().gerak = (dt) => {
      t += dt; const s = S(); diam(p, dt); if (s) { sx += (s.x - sx) * min(1, dt * 16); sy += (s.y - sy) * min(1, dt * 16); } hentak = max(0, hentak - dt * 6); if (s && s.tembakan.length > ada) { hentak = 1; } ada = s?.tembakan.length ?? 0;
      KALENG.forEach((k, i) => { const q = s?.kaleng[i] ?? { x: 100 + 440 * (i % 5 + .3) / 5, y: [66, 150, 234][floor(i / 5)], jatuh: 0 }, j = q.jatuh, [a, b, c] = dunia(q.x, q.y + 24); k.visible = j < .7; k.position.set(a, b - j * j * 4.4 + (j ? sin(min(1, j * 4) * PI) * .16 : 0), c + (j ? j * .5 : 0)); k.rotation.set(-j * 9, T.h, j * 5); });
      const [a, b, c] = dunia(sx, sy); bidik.position.set(a, b, c); bidik.visible = !!s && !s.usai; const e = s?.tembakan.at(-1); gabus.visible = !!e; if (e) { const k = 1 - e.t / .14; gabus.position.lerpVectors(V(...at(.95, 0, 1.45)), V(...dunia(e.x, e.y)), k); }
      p.heading = T.h - jepit((sx - 320) / 320, -1, 1) * .5; rasakan(p, s?.usai ? s.usai.menang ? 'senang' : 'kecut' : 'tahan', 1);
    };
    L().pasca = () => {
      const q = p.object.worldToLocal(V(...dunia(sx, sy))), a = V(-.13, 1.41, .12 - hentak * .035), d = q.sub(a).normalize(); senapan.position.copy(a); senapan.quaternion.setFromUnitVectors(V(0, 0, 1), d); condongkan(p, .06); const di = (z, yy = 0, x = 0) => a.clone().addScaledVector(d, z).add(V(x, yy, 0)).toArray(); raih(p, 'Right', di(.06, -.07), [-1, -.7, -.2]); genggam(p, 'Right', [.1, .35, 1], [1, 0, .1], [.9, 1, 1, .5]); raih(p, 'Left', di(.27, -.075, .015), [.6, -1, 0]); genggam(p, 'Left', [-.75, .1, .8], [0, 1, 0], [1.05, 1.15, 1.15, .6]);
    };
    return SHOT({ dari: () => at(-1.15, .62, 1.95), lihat: () => at(RAK, .02, 1.5), fov: [45, 45], cahaya: 1.9, rasa: () => [[p, 'tahan', 1, null]] });
  }
  return { buru, tembak, kaleng };
}
