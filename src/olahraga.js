import * as THREE from 'three';
import { AIR_KALI } from './kanal.js';
import { raih, genggam } from './people.js';
import { TENDANGAN, KATA_BOLA, sisi, tebakan, tendang } from './bola-data.js';
import { LEMPARAN, TANGKAPAN, gigit } from './mancing-data.js';

// Yang tampak waktu main bola dan memancing. Aturannya di bola-data.js dan mancing-data.js, tombolnya di tangkas.js.
const { sin, cos, PI, max, min } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lunak = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }, antara = (a, b, k) => a + (b - a) * k;
const GAWANG = [-4, -66], TITIK = -73;
/** Tempat Ucup mengajak main, dan tempat Pak Karyo memancing. */
export const TEPI_LAPANGAN = [-4, -76], TEMPAT_MANCING = [-54, -115.9], PEMANCING = [-51.6, -116.2];

/** @param alat { scene, hero, tangkas, putar(adegan), salin(orang), buang(orang), hangatkan, play, kiper(), keseharian, sembunyikan(ya), acak } */
export function buatBola({ scene, hero, tangkas: T, putar, salin, buang, hangatkan, play, kiper, keseharian, sembunyikan, acak = Math.random }) {
  const PUTAR = new THREE.Quaternion(), HADAP = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), Z = V(0, 0, 1);
  return async function main() {
    const bola = keseharian.bola, asal = kiper(), p = asal && salin(asal), hasil = Array(TENDANGAN).fill(null), lalu = []; let gol = 0, lompat = null, terbang = null, baring = 0;      // lompat: { sisi, t }; terbang: { t, lama, x, y, hasil }
    const panah = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.05, 0], [.05, 0], [.05, 1.1], [.2, 1.1], [0, 1.6], [-.2, 1.1], [-.05, 1.1]].map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23f', side: THREE.DoubleSide })); panah.visible = false; scene.add(panah); if (p) scene.add(p.object);
    const siap = () => { hero.position.set(GAWANG[0] + .3, 0, TITIK - 2.6); hero.heading = 0; hero.object.rotation.set(0, 0, 0); hero.speed = 0; bola.position.set(GAWANG[0], .13, TITIK); terbang = lompat = null; T.arah = null; };
    const gerak = (dt) => {
      sembunyikan(true); if (T.di && T.letak !== null && panah.visible) { const a = (T.letak * 2 - 1) * 1.95, x = GAWANG[0] - a; panah.position.set(antara(GAWANG[0], x, .06), .03, antara(TITIK, GAWANG[1], .06)); panah.rotation.y = Math.atan2(x - GAWANG[0], GAWANG[1] - TITIK); }
      if (p) { // kiper bergoyang di garis, lalu melompat ke samping
        p.move(0, 0); p.update(dt); baring = lompat ? min(1, (lompat.t += dt) / .42) : 0; const s = lompat?.sisi ?? 0, k = lunak(baring), turun = lompat ? lunak((lompat.t - .42) / .3) : 0; p.object.visible = true;
        p.object.position.set(GAWANG[0] - s * 1.0 * k + (lompat ? 0 : sin(performance.now() / 420) * .14), s ? sin(baring * PI) * .35 + .16 * turun : lompat ? sin(baring * PI) * .3 : 0, GAWANG[1] - .15);
        p.object.quaternion.copy(PUTAR.setFromAxisAngle(Z, s * 1.35 * k)).multiply(HADAP); p.object.updateMatrixWorld(true); const a = lompat ? k : .25; for (const [n, e] of [['Left', 1], ['Right', -1]]) raih(p, n, [e * antara(.42, .16, a), antara(1.05, 2.0, a), antara(.3, .1, a)], [e, -.4, -.3]);
      }
      if (terbang) { terbang.t += dt; const k = terbang.t / terbang.lama, { x, y, hasil: h } = terbang; let q = min(k, h === 'tepis' ? .985 : 1.35); const cx = GAWANG[0] - x, lengkung = y > .3 ? sin(min(1, q) * PI) * .25 : 0;
        if (h === 'tepis' && k > .985) { const l = min(1.2, (k - .985) * terbang.lama); bola.position.set(antara(cx, GAWANG[0] - x * .8, l), max(.13, y * (1 - l * 1.4)), GAWANG[1] - .4 - l * 2.2); } else { const jatuh = q > 1 ? max(.13, y - (q - 1) * (q - 1) * 30) : max(.13, antara(.13, y, q) + lengkung); bola.position.set(antara(GAWANG[0], cx, q), jatuh, antara(TITIK, GAWANG[1], q)); } if (k < 1.35) bola.rotation.x += dt * 16; }
    };
    const kamera = { dari: [GAWANG[0] - 1.0, 2.0, TITIK - 4.7], lihat: [GAWANG[0] - .15, .7, GAWANG[1]] };
    keseharian.tonton = true; siap();
    try {
      await Promise.race([hangatkan([panah, ...p ? [p.object] : []]), new Promise((r) => { setTimeout(r, 900); })]);
      await putar([{ lama: 2.4, hitam: .25, lagu: .5, teks: ['layar', 'Ucup berdiri di gawang. Anak-anak lain memberi jalan.'], dari: [GAWANG[0] + 2.4, 1.1, GAWANG[1] - 4.2], ke: [GAWANG[0] + 1.6, 1.0, GAWANG[1] - 3.6], lihat: [GAWANG[0], .85, GAWANG[1]], fov: [44, 40], tiap: (t, dt) => gerak(dt) }]);
      T.buka(); T.tiap = gerak; T.sudut = kamera; T.hasil(hasil);
      for (let i = 0; i < TENDANGAN && !T.dihentikan; i++) {
        siap(); panah.visible = true; const a = await T.jarum({ judul: 'Pilih arah tendangan', tombol: 'Bidik', laju: .5 + i * .05, tengah: true }); panah.visible = false; if (a === null && T.dihentikan) break; const arah = (a ?? .5) * 2 - 1;
        const kuat = await T.jarum({ judul: 'Pilih kekuatan. Terlalu penuh, bolanya lewat di atas gawang.', tombol: 'Tendang', laju: .75 + i * .05, hijau: [.42, .84] }); if (kuat === null && T.dihentikan) break;
        const s = tebakan(lalu, acak), r = tendang(arah, kuat ?? .2, s); lalu.push(sisi(arah));
        T.arah = [-.08, 1]; for (let n = 0; n < 20 && hero.position.z < TITIK - .75; n++) await T.jeda(.05, ''); T.arah = null; hero.speed = 0; hero.position.set(GAWANG[0] + .12, 0, TITIK - .55); hero.heading = 0; hero.kick(); await T.jeda(.33);
        play.pukul(); terbang = { t: 0, lama: antara(1.15, .6, kuat ?? .2), ...r }; await T.jeda(.12); lompat = { sisi: s, t: 0 }; await T.jeda(terbang.lama - .1); if (T.dihentikan) break;
        hasil[i] = r.hasil === 'gol'; gol += +hasil[i]; T.hasil(hasil); if (hasil[i]) play.koin(); else play.bentur(); await T.jeda(1.35, KATA_BOLA[r.hasil]);
      }
    } finally { T.tutup(); keseharian.tonton = false; sembunyikan(false); if (p) { buang(p); p.object.removeFromParent(); } panah.removeFromParent(); panah.geometry.dispose(); panah.material.dispose(); hero.position.set(GAWANG[0] + .3, 0, TITIK - 1.2); hero.heading = 0; }
    return { gol };
  };
}

/** @param alat { scene, hero, tangkas, putar(adegan), hangatkan, play, acak } */
export function buatMancing({ scene, hero, tangkas: T, putar, hangatkan, play, acak = Math.random }) {
  const grup = new THREE.Group(), kayu = new THREE.MeshStandardMaterial({ color: '#7a5a34', roughness: .6 }), putih = new THREE.MeshStandardMaterial({ color: '#d8dde0', roughness: .5 }), merah = new THREE.MeshStandardMaterial({ color: '#d7263d', roughness: .4 });
  const buatJoran = () => { const j = new THREE.Mesh(new THREE.CylinderGeometry(.004, .013, 2.5, 8).translate(0, 1.05, 0), kayu); j.castShadow = true; return j; };
  // pancing dan ember Pak Karyo selalu di sana
  const milik = new THREE.Group(), jp = buatJoran(), ember = new THREE.Mesh(new THREE.CylinderGeometry(.17, .13, .3, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#2d62b8', roughness: .5, side: THREE.DoubleSide })); jp.position.set(PEMANCING[0] - .2, .72, PEMANCING[1] - .35); jp.rotation.x = -1.02; ember.position.set(PEMANCING[0] + .55, .15, PEMANCING[1] - .1); milik.add(jp, ember); scene.add(milik);
  const joran = buatJoran(), titik = new Float32Array(30), senar = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(titik, 3)), new THREE.LineBasicMaterial({ color: '#e8ecee', transparent: true, opacity: .75 })), pelampung = new THREE.Group(), riak = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#cfc7a8', transparent: true, opacity: 0, depthWrite: false })); senar.frustumCulled = false;
  { const a = new THREE.Mesh(new THREE.SphereGeometry(.075, 18, 12), merah), b = new THREE.Mesh(new THREE.SphereGeometry(.076, 18, 12, 0, PI * 2, PI / 2, PI / 2), putih); pelampung.add(a, b); pelampung.scale.setScalar(1.5); }
  const hasilnya = {}; for (const [id, t] of Object.entries(TANGKAPAN)) hasilnya[id] = bentuk(id, t); grup.add(joran, senar, pelampung, riak, ...Object.values(hasilnya)); grup.visible = false; scene.add(grup);
  const AIR = AIR_KALI + .02, X = TEMPAT_MANCING[0], Zh = TEMPAT_MANCING[1], tangan = V(), ujung = V(), arah = V(), ATAS = V(0, 1, 0), F = V();
  /** Bentuk sederhana tiap tangkapan, digantung dari mulutnya. */
  function bentuk(id, t) {
    const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: t.warna, roughness: id === 'botol' ? .15 : .45, transparent: id === 'botol', opacity: id === 'botol' ? .6 : 1 }), tambah = (geo, y, z = 0, x = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; o.add(q); return q; }; o.visible = false;
    if (id === 'sandal') { const s = new THREE.Shape(); s.absellipse(0, 0, .05, t.p / 2, 0, PI * 2); tambah(new THREE.ExtrudeGeometry(s, { depth: .016, bevelEnabled: false, curveSegments: 20 }), -t.p / 2); const q = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 8, 16, PI), putih); q.position.set(0, -t.p * .42, .02); q.rotation.x = -.7; o.add(q); return o; }
    if (id === 'botol') { tambah(new THREE.CylinderGeometry(.035, .035, t.p * .72, 18), -t.p * .6); tambah(new THREE.CylinderGeometry(.013, .035, t.p * .18, 18), -t.p * .15); const q = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .02, 14), merah); q.position.y = -.01; o.add(q); return o; }
    const lebar = id === 'nila' ? .34 : id === 'sapu' ? .24 : .2, badan = tambah(new THREE.SphereGeometry(.5, 24, 16), -t.p * .45); badan.scale.set(t.p * (id === 'sapu' ? .3 : .17), t.p * .9, t.p * lebar); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(t.p * .15, -t.p * .24); s.lineTo(0, -t.p * .17); s.lineTo(-t.p * .15, -t.p * .24); s.closePath();
    const ekor = tambah(new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false }), -t.p * .84); ekor.rotation.y = PI / 2; const sirip = tambah(new THREE.ConeGeometry(t.p * .1, t.p * (id === 'gabus' || id === 'lele' ? .5 : .28), 4), -t.p * .42, -t.p * lebar * .5); sirip.scale.x = .12; for (const e of [-1, 1]) { const mata = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), putih); mata.position.set(e * t.p * .07, -t.p * .12, 0); o.add(mata); }
    if (id === 'lele') for (const e of [-1, 1]) { const k = tambah(new THREE.CylinderGeometry(.002, .003, .09, 5), -.02, 0, e * .035); k.rotation.z = e * 1.1; } return o;
  }
  return async function main() {
    const dapat = [], S = { sudut: .75, mau: .75, apung: null, tarik: 0, ikan: null, t: 0, celup: 0, lempar: null };      // sudut: pancing dari tegak ke depan; apung: [z] tempat pelampung; lempar: { t, dari, ke }
    const gerak = (dt) => {
      S.t += dt; S.sudut += (S.mau - S.sudut) * min(1, dt * 9); hero.object.visible = true; hero.position.set(X, 0, Zh); hero.heading = PI; hero.object.rotation.set(0, PI, 0); hero.object.updateMatrixWorld(true);
      raih(hero, 'Right', [-.1, 1.02, .34], [-.8, -.8, -.4]); raih(hero, 'Left', [.06, 1.12, .52], [.7, -.9, -.1]); genggam(hero, 'Right', [.5, .35, .8], [.6, -.3, .6], [1.1, 1.2, .8, .5]); genggam(hero, 'Left', [-.6, .3, .6], [-.4, .5, -.7], [1.1, 1.2, .8, .5]);
      const b = hero.bones, a = b.RightHandMiddle1.getWorldPosition(tangan), a2 = b.LeftHandMiddle1.getWorldPosition(F); arah.set(0, cos(S.sudut), -sin(S.sudut)).normalize(); joran.position.copy(a).lerp(a2, .15); joran.quaternion.setFromUnitVectors(ATAS, arah); ujung.copy(joran.position).addScaledVector(arah, 2.28);
      if (S.lempar) { S.lempar.t += dt; const k = min(1, S.lempar.t / .85), l = S.lempar; pelampung.position.set(antara(l.dari.x, X - .25, k), antara(l.dari.y, AIR, k) + sin(k * PI) * 1.9, antara(l.dari.z, l.ke, k)); if (k === 1) { S.apung = l.ke; S.lempar = null; S.riak = 0; play.langkah(); } }
      else if (S.apung) pelampung.position.set(X - .25 + sin(S.t * .6) * .04, AIR + .03 + sin(S.t * 2.1) * .012 - S.celup, S.apung); else pelampung.position.copy(ujung).y -= .55;
      pelampung.scale.setScalar(S.ikan ? .45 : 1.5); if (S.ikan) { const o = hasilnya[S.ikan]; o.visible = true; o.position.copy(ujung).y -= .5; o.rotation.set(0, S.t * 1.6, sin(S.t * 13) * .16 * max(0, 1 - S.tarik)); pelampung.position.copy(ujung).y -= .32; S.tarik += dt * .6; }
      if (S.riak !== undefined && S.riak < 1) { S.riak += dt * .9; riak.position.set(X - .25, AIR + .02, S.apung ?? riak.position.z); riak.scale.setScalar(.1 + S.riak * .9); riak.material.opacity = .6 * (1 - S.riak); } else riak.material.opacity = 0;
      const kendur = S.ikan || !S.apung ? 0 : S.kencang ? .02 : .5; for (let i = 0; i < 10; i++) { const k = i / 9; F.copy(ujung).lerp(pelampung.position, k); titik.set([F.x, F.y - sin(k * PI) * kendur, F.z], i * 3); } senar.geometry.attributes.position.needsUpdate = true;
    };
    const luas = { dari: [X + 1.15, 2.45, Zh + 1.9], lihat: [X - .1, -.75, Zh - 6.5] }, dekat = { dari: [X + 2.5, 1.95, Zh - 2.1], lihat: [X - .1, 1.4, Zh - 1.45] }; grup.visible = true;
    const angkat = () => { S.apung = null; S.celup = 0; S.kencang = false; S.mau = .45; };
    try {
      await Promise.race([hangatkan([grup]), new Promise((r) => { setTimeout(r, 900); })]);
      await putar([{ lama: 2.6, hitam: .25, lagu: .5, teks: ['layar', 'Kamu berdiri di pagar kali. Airnya cokelat dan tenang.'], dari: [X + 2.7, 1.7, Zh - .2], ke: [X + 2.2, 1.65, Zh + .1], lihat: [X, 1.25, Zh - .5], fov: [44, 41], tiap: (t, dt) => gerak(dt) }]);
      T.buka(); T.tiap = gerak; T.sudut = luas;
      for (let i = 0; i < LEMPARAN && !T.dihentikan; i++) {
        T.sudut = luas; S.ikan = null; for (const o of Object.values(hasilnya)) o.visible = false; angkat(); T.hasil(Array.from({ length: LEMPARAN }, (_, n) => (n < i ? dapat[n] !== null : null)));
        S.mau = -.5; const kuat = await T.jarum({ judul: 'Lempar umpannya. Makin penuh, makin jauh.', tombol: 'Lempar', laju: .6 }); if (kuat === null && T.dihentikan) break; const jauh = kuat ?? .2;
        S.mau = 1.15; await T.jeda(.16, ''); S.lempar = { t: 0, dari: pelampung.position.clone(), ke: antara(-120.6, -129, jauh) }; play.langkah(true); await T.jeda(1.2); S.mau = .95;
        // menunggu: gigitan kecil dulu, yang sungguhan membuat pelampungnya tenggelam
        let kena = false, cepat = false; const kecil = Math.floor(acak() * 3); for (let n = 0; n <= kecil && !cepat && !T.dihentikan; n++) {
          cepat = await T.tunggu(1.4 + acak() * 2.4, 'Tunggu. Tarik waktu pelampungnya tenggelam.', 'Tarik') !== null; if (cepat || T.dihentikan) break;
          if (n < kecil) { S.celup = .05; S.riak = 0; cepat = await T.tunggu(.28) !== null; S.celup = 0; } else { S.celup = .24; S.riak = 0; play.kata(); kena = await T.tunggu(1.05, 'Sekarang!', 'Tarik') !== null; } }
        if (T.dihentikan) break;
        if (!kena) { angkat(); dapat.push(null); play.bentur(); await T.jeda(1.5, cepat ? 'Terlalu cepat. Ikannya belum menggigit.' : 'Terlambat. Umpannya sudah habis dimakan.'); continue; }
        const id = gigit(jauh, acak), K = TANGKAPAN[id]; S.kencang = true; let lolos = false; for (let n = 0; n < 2 && !lolos; n++) { S.mau = n ? .55 : .75; S.celup = .1; const c = .25 + acak() * .5, l = .15 - K.sulit * .04, v = await T.jarum({ judul: 'Tahan talinya. Tekan waktu jarumnya di bagian hijau.', tombol: 'Tahan', laju: K.sulit, hijau: [c - l, c + l] }); if (T.dihentikan) break; lolos = v === null || Math.abs(v - c) > l + .015; S.riak = 0; if (!lolos) play.kata(); if (S.apung) S.apung += 1.6; }
        if (T.dihentikan) break; if (lolos) { angkat(); dapat.push(null); play.bentur(); await T.jeda(1.4, 'Lepas! Talinya terlalu kendur.'); continue; }
        angkat(); S.mau = 1.2; S.ikan = id; S.tarik = 0; dapat.push(id); T.sudut = dekat; play.koin(); await T.jeda(2.4, `Dapat ${K.nama}!`);
      }
    } finally { T.tutup(); grup.visible = false; for (const o of Object.values(hasilnya)) o.visible = false; hero.position.set(X, 0, Zh + .3); hero.heading = PI; }
    return dapat.filter(Boolean);
  };
}
