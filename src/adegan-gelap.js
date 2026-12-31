import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bentukSelimut } from './adegan-pindah.js';
import { bahanFoto, FONT, makeCanvas, texture } from './bahan.js';
import { menelpon } from './adegan-tangan.js';
import { condongkan, genggam, pegangPipih, pose, raih } from './people.js';
import { bentukSenjata, genggamSenjata } from './senjata.js';
import { isiKamar, rantang } from './kamar-kos.js';
import { bersikap, SIKAP } from './salat.js';
import { GAMBAR, gantung, isiKantor, isiKos, lemari, ranjang } from './isi-ruang.js';

// Adegan jalan gelap (gelap.js) dan beban jalan baik (beban.js). Tidak ada pukulan yang mengenai orang, tidak ada darah,
// dan yang menimpa keluarga tidak pernah diperlihatkan: cuma sandal, tas, dan ranjang rumah sakit.
const { sin, cos, PI, max, min, floor, abs } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), halus = (a, b, t) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Satu kalimat untuk tiap potongan. */
export const KATA_ADEGAN_GELAP = {
  'gelap-ajak': ['Bang Rompal menghitung uang di depanmu, pelan-pelan.', 'Satu hari bersamanya sama dengan seminggu kerjamu.'],
  'gelap-balok': ['Bang Rompal menyerahkan sebatang balok kayu.', 'Beratnya pas di tanganmu. Itu yang membuatmu takut.'],
  'gelap-pistol': ['Bang Rompal menyerahkan bungkusan kain yang berat.', 'Kamu membukanya sedikit, lalu cepat-cepat menutupnya lagi.'],
  'gelap-buang': ['Malam itu kamu berdiri di tepi kali.', 'Bungkusan itu tenggelam. Tidak ada yang melihat.'],
  'gelap-pulang': ['Kamu mengembalikan semuanya.', 'Kamu berjalan pergi, dan tidak menoleh lagi.'],
  'gelap-tagih': ['Dia mengeluarkan semua uang yang dia punya.', 'Kamu menerimanya. Dia tidak berani melihat matamu.'],
  'gelap-ancam': ['Kamu mengangkat tanganmu.', 'Kamu belum menyentuhnya, tapi dia sudah melindungi kepalanya.'],
  'gelap-setoran': ['Tasnya sampai di terminal, dan masih utuh.', 'Dia membuka bungkusan koran. Isinya celurit, untukmu.'],
  'gelap-wilayah': ['Tempat ini sekarang milikmu.', 'Seorang pedagang menyodorkan uang, tanpa diminta.', 'Dulu kamu yang berdiri di sebelah sana.'],
  'gelap-anak': ['Dia butuh kerja, dan tidak banyak bertanya.', 'Uang mukanya kamu bayar. Sekarang dia anak buahmu.'],
  'gelap-khianat': ['Kamu mengumpulkan semua anak buahmu.', 'Salah satu dari mereka menjual namamu.'],
  'gelap-pasar': ['Di tepi kali ada pasar yang baru buka waktu semua orang tidur.', 'Barangnya bagus dan murah. Tidak ada yang bertanya itu punya siapa.'],
  'gelap-dalam': ['Loketnya sudah tutup, tapi dia masih menunggumu.', 'Berkas laporan tentangmu masuk ke lacinya.'],
  'gelap-atas': ['Lantai paling atas ruko itu ternyata kantor.', 'Ketuanya duduk membelakangimu. Dia tidak menoleh.', 'Di meja ada gambar gangmu. Rumah-rumahnya sudah dicoret.'],
  'gelap-jual': ['Kamu menandatangani kertasnya.', 'Rumah Bu Tini, rumah Kakek Darmo, dan kamarmu sendiri ada di daftar itu.'],
  'gelap-korban': ['Kamu mengenali wajahnya. Dulu kamu pernah menagihnya.', 'Kali ini dia yang mencari kamu.'],
  'gelap-rebut': ['Anak buahmu berdiri di belakangmu.', 'Bang Rompal melihat mereka satu per satu, lalu melangkah mundur.', 'Kamu duduk di kursinya. Tidak ada yang bertepuk tangan.'],
  'gelap-sandal': ['Di rumah, lampu depan menyala sejak sore.', 'Sandal dan tas sekolah Sari ada di depan pintu. Sari tidak ada.'],
  'gelap-saripulang': ['Malam itu Sari pulang.', 'Ibu memeluknya lama sekali. Sari tidak berkata apa-apa.'],
  'gelap-rumahsakit': ['Ibu terbaring di rumah sakit. Badannya kelihatan kecil sekali.', 'Kamu memegang tangannya. Ibu membuka mata.'],
  'gelap-pusara': ['Kamu datang terlambat.', 'Kamu duduk di sana sampai matahari turun.', 'Ponselmu tidak berbunyi. Biasanya jam segini Ibu menelepon.'],
  'beban-kabar': ['Teleponnya dari kampung. Bukan suara Ibu.', 'Kamu menghitung uangmu. Lalu kamu menghitung lagi.'],
  'beban-jenguk': ['Lima jam naik bus, dan kamu sampai di samping Ibu.', 'Tangan Ibu dingin, tapi Ibu tersenyum.'],
  'beban-tawaran': ['Bang Rompal menunggumu di mulut gang.', 'Dia membuka tasnya. Isinya cukup untuk semua tagihan Ibu.'],
  'beban-warga': ['Warga sudah berkumpul waktu kamu datang.', 'Bu Tini menyodorkan kaleng beras. Isinya uang dari semua rumah.', 'Kamu tidak kuat lagi menahannya.'],
  'beban-datang': ['Ada yang mengetuk pintu kamarmu.', 'Ibu sudah sembuh. Ibu datang sendiri ke kotamu.', 'Kamarmu sempit, dan malam itu penuh.'],
};

/** Adegan di depan rumah Ibu; modelnya diunduh dulu di kegiatan.js. */
export const RUMAH_IBU = new Set(['kisah-gelap-sandal', 'kisah-gelap-saripulang']);
export function buatGelap({ L, T, salin, letak, duduk, ruang, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, orang, jalanan, tamu, geng, keluarga, lawan, senjataku, gedung }) {
  const kayu = (w = '#8f6840') => bahanFoto('wood', w), rasa = (...l) => () => l.filter(([o]) => o), diam = (l, dt) => { for (const o of l) if (o) { o.move(0, 0); o.update(dt); } };
  const benda = (o, b) => { o?.object.add(b); return b; };
  const lembar = (n = 3) => { const g = new THREE.Group(); ['#6fa3c8', '#c98a8a', '#7fb08a', '#c98a8a', '#6fa3c8'].slice(0, n).forEach((w, i) => { taruh(g, new THREE.PlaneGeometry(.075, .16), cat(w, { side: THREE.DoubleSide }), i * .014 - .02, 0, i * .002).rotation.z = (1 - i) * .12; }); return g; };
  const map = (w = '#d8b46a') => { const g = new THREE.Group(); taruh(g, new THREE.BoxGeometry(.22, .3, .014), cat(w), 0, 0, 0); taruh(g, new THREE.PlaneGeometry(.18, .26), cat('#fbfaf4'), 0, 0, .009); return g; };
  const bungkusan = (w = '#4a4038') => { const g = new THREE.Group(), k = cat(w, { roughness: 1 }), a = taruh(g, new THREE.SphereGeometry(.09, 20, 14), k); a.scale.set(1.35, .62, .75); const b = taruh(g, new THREE.SphereGeometry(.06, 16, 12), k, .05, -.05, 0); b.scale.set(.8, 1, .7); taruh(g, new THREE.TorusGeometry(.055, .008, 8, 20).rotateY(PI / 2), cat('#8a7a62'), -.02, 0, 0); return g; };
  const tasUang = (g, x, y, z) => { const t = new THREE.Group(), k = cat('#23262b', { roughness: .8 }); kotak(t, .46, .03, .3, k, 0, .015, 0); for (const [a, c, w, d] of [[0, .145, .46, .02], [0, -.145, .46, .02], [.22, 0, .02, .3], [-.22, 0, .02, .3]]) kotak(t, w, .2, d, k, a, .11, c); for (let i = 0; i < 8; i++) kotak(t, .15, .05, .075, cat(['#c98a8a', '#6fa3c8', '#7fb08a'][i % 3]), -.13 + (i % 3) * .13, .1 + floor(i / 6) * .05, -.07 + (floor(i / 3) % 2) * .12); t.position.set(x, y, z); g.add(t); return t; };
  const meja = (g, x, z, l = 1.2, d = .6, w = '#8f6840') => { kotak(g, l, .05, d, kayu(w), x, .74, z); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(g, .05, .72, .05, kayu(w), x + a * (l / 2 - .06), .36, z + b * (d / 2 - .06)); };
  const tulisan = (g, l, isi, warna, x, y, z, ukuran = 96) => { const [c, q] = makeCanvas(880, 220); q.fillStyle = warna; q.fillRect(0, 0, 880, 220); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = `${ukuran}px ${FONT}`; q.fillText(isi, 440, 145, 820); const m = texture(c); m.needsUpdate = true; const p = new THREE.Mesh(new THREE.PlaneGeometry(l, l / 4), new THREE.MeshStandardMaterial({ map: m, roughness: .5 })); p.position.set(x, y, z); g.add(p); return p; };
  /** Tangan kanan mengulurkan benda, sejauh u. */
  function sodor(o, b, u, y = 1.08) { if (b.parent !== o.object) o.object.add(b); raih(o, 'Right', [-.06, y, .2 + .2 * u], [-.8, -.8, -.2]); genggam(o, 'Right', [.1, .1, 1], [.9, -.2, 0], [.5, .7, .5, .1]); pegangPipih(o, 'Right', b, .02, .1); }
  function terima(o, u, y = 1.03) { if (u <= 0) return; raih(o, 'Right', [-.04, y, .12 + .22 * u], [-.8, -.8, -.2]); genggam(o, 'Right', [.3, .05, 1], [.2, 1, 0], [.25, .3, .2, .2]); }
  /** Senjata dipegang di depan badan. naik: 0 di samping paha, 1 terangkat di atas bahu. */
  function pegang(o, b, naik = 0) { raih(o, 'Right', [-.3 + .06 * naik, .78 + .78 * naik, .1 + .18 * naik], [-.9, -.5, -.3]); genggam(o, 'Right', [0, -.5 + .9 * naik, 1], [1, 0, 0], [1.25, 1.45, .9, .6]); genggamSenjata(o, b); }
  const berdua = (a, b, d = .45, z = 0) => { if (a) letak(a, -d, z, PI / 2); if (b) letak(b, d, z, -PI / 2); };
  /** Serah terima: `dari` memberi `b` ke `ke_`, pindah tangan di detik `kapan`. */
  function serah(dari, tuju, b, kapan = 2.8) { let t = 0; const l = [dari, tuju]; L().gerak = (dt) => { t += dt; diam(l, dt); if (t > .4 && t - dt <= .4) dari?.talk(1.6); }; L().pasca = () => { if (t < kapan) { if (dari) { sodor(dari, b, halus(kapan - 1.9, kapan - .8, t)); if (tuju) terima(tuju, halus(kapan - 1.4, kapan - .3, t)); } } else if (tuju) sodor(tuju, b, 1 - .8 * halus(kapan, kapan + 1, t), 1.05); }; return () => t; }
  const samping = (teks, lain) => ({ lama: 3.6, teks, hitam: .5, dari: [.3, 1.62, 2.0], ke: [.18, 1.56, 1.7], lihat: [0, 1.28, 0], fov: [50, 45], ulang: true, ...lain });
  const muka = (o, teks, r, lain) => ({ lama: 3.4, teks, wajah: [o, [.36, .02, 1.1], [.24, .02, .88]], pudar: .7, rasa: rasa([o, r, 1, null]), ...lain });

  // ---- bersama Bang Rompal -----------------------------------------------------------------------------
  function ajak() {
    const [s] = jalanan(16.5, 'ruko'), p = salin(hero, s), r = orang('rompal', s), u = lembar(5); berdua(p, r); benda(r, u); let t = 0; L().gerak = (dt) => { t += dt; diam([p, r], dt); if (t > 1 && t - dt <= 1) r?.talk(2.4); };
    L().pasca = () => { if (!r) return; sodor(r, u, .25 + .3 * halus(4, 5, t), 1.12); raih(r, 'Left', [.08 + sin(t * 6) * .03, 1.16, .36], [.8, -.8, -.2]); genggam(r, 'Left', [-.4, .1, 1], [-.6, -.7, 0], [.4, .5, .3, .2]); };
    return [samping(T('gelap-ajak', 0), { rasa: rasa([r, 'jail', 1, p], [p, 'cemas', .6, r]) }), muka(p, T('gelap-ajak', 1), 'cemas', { rasa: rasa([p, 'cemas', .8, r]) })];
  }
  function balok() {
    const [s] = jalanan(17, 'ruko'), p = salin(hero, s), r = orang('rompal', s), b = bentukSenjata('balok'); berdua(p, r, .5); let t = 0; L().gerak = (dt) => { t += dt; diam([p, r], dt); if (t > .3 && t - dt <= .3) r?.talk(1.8); };
    L().pasca = () => { if (r && t < 2.6) { pegang(r, b, .28 * halus(.4, 1.6, t)); terima(p, halus(1.2, 2.4, t)); } else { pegang(p, b, .3 - .12 * halus(3, 4, t)); condongkan(p, .06); } };
    return [samping(T('gelap-balok', 0), { rasa: rasa([r, 'jail', 1, p], [p, 'kaget', .5, r]) }), { lama: 3.6, teks: T('gelap-balok', 1), dari: [-1.5, 1.5, 1.75], ke: [-1.35, 1.5, 1.55], lihat: [-.12, 1.28, .05], fov: [48, 44], pudar: .7, rasa: rasa([p, 'cemas', 1, V(-.2, .9, .4)]) }];
  }
  function pistol() {
    const [s] = jalanan(20.5, 'terminal'), p = salin(hero, s), r = orang('rompal', s), b = bungkusan(); berdua(p, r); serah(r ?? p, r ? p : null, b);
    return [samping(T('gelap-pistol', 0), { rasa: rasa([r, 'tahan', 1, p], [p, 'cemas', .7, r]) }), muka(p, T('gelap-pistol', 1), 'kaget', { rasa: rasa([p, 'cemas', 1, V(0, 1, .4)]) })];
  }
  function buang() {
    // pagar kalinya di z -2.06, airnya 1,7 meter di bawah jalan
    const [s, g] = jalanan(23, 'kali'), p = salin(hero, s), b = bungkusan(), cincin = Array.from({ length: 3 }, () => { const m = taruh(g, new THREE.RingGeometry(.9, 1, 40).rotateX(-PI / 2), cat('#cfe4ea', { transparent: true, opacity: .7 }), .3, -1.58, -6.6); m.visible = false; return m; }); letak(p, .3, -1.6, PI); benda(p, b); let t = 0, lempar = 0;
    L().gerak = (dt) => { t += dt; diam([p], dt); if (t > 4.2) { if (!lempar) { lempar = t; s.attach(b); } const u = min(1, (t - lempar) / 1); b.position.set(.3, 1.2 + 1.3 * u - 4.2 * u * u, -2.2 - 4.4 * u); b.visible = u < 1; cincin.forEach((m, i) => { const k = t - lempar - 1 - i * .35; m.visible = k > 0; m.scale.setScalar(.15 + max(0, k) * .55); m.material.opacity = max(0, .7 - k * .22); }); } };
    L().pasca = () => { if (t <= 4.2) sodor(p, b, .3 + .6 * halus(3.4, 4.2, t), 1.14); else pose(p, 'ulur', 1 - halus(4.6, 5.6, t)); };
    return [{ lama: 3.6, teks: T('gelap-buang', 0), hitam: .6, dari: [1.9, 1.6, -3.6], ke: [1.6, 1.55, -3.3], lihat: [.2, 1.2, -1.6], fov: [48, 42], rasa: rasa([p, 'cemas', 1, null]) }, { lama: 4.4, teks: T('gelap-buang', 1), dari: [-.9, 2.5, -.5], ke: [-.7, 2.45, -.8], lihat: [.5, -1.2, -6.4], fov: [54, 50], pudar: 1, ulang: true, rasa: rasa([p, 'tahan', 1, null]) }];
  }
  function pulang() {
    const [s] = jalanan(17.5, 'terminal'), p = salin(hero, s), r = orang('rompal', s), b = map('#7a4a2e'); berdua(p, r); let t = 0; L().gerak = (dt) => { t += dt; if (r) diam([r], dt); if (t > 3.8) ke(p, -5, 1.2, dt, .5); else p.move(0, 0); p.update(dt); };
    L().pasca = () => { if (t < 2.4 || !r) { if (t < 3.8) sodor(p, b, halus(.5, 1.6, t)); if (r) terima(r, halus(1, 2.1, t)); } else sodor(r, b, 1 - .8 * halus(2.4, 3.4, t), 1.05); };
    return [samping(T('gelap-pulang', 0), { rasa: rasa([r, 'kecut', 1, p], [p, 'tahan', 1, r]) }), { lama: 3.8, teks: T('gelap-pulang', 1), dari: () => [p.position.x - 1.9, 1.55, p.position.z + .7], lihat: () => [p.position.x + .4, 1.25, p.position.z - .2], fov: [46, 42], pudar: .9, rasa: rasa([p, 'haru', .7, null], [r, 'kecut', 1, p]) }];
  }

  // ---- menagih -------------------------------------------------------------------------------------------
  function tagih() {
    const [s] = jalanan(L().menit / 60, 'dekat'), p = salin(hero, s), o = lawan(s), u = lembar(3); if (!o) return []; berdua(p, o); serah(o, p, u);
    return [samping(T('gelap-tagih', 0), { rasa: rasa([o, 'sedih', 1, null], [p, 'biasa', 1, o]) }), { lama: 3.4, teks: T('gelap-tagih', 1), wajah: [o, [-.36, .02, 1.1], [-.26, .02, .9]], pudar: .7, rasa: rasa([o, 'sedih', 1, V(0, .4, 1)]) }];
  }
  function ancam() {
    const [s] = jalanan(L().menit / 60, 'dekat'), p = salin(hero, s), o = lawan(s), w = senjataku?.(), b = w && bentukSenjata(w); if (!o) return []; berdua(p, o, .62); let t = 0; L().gerak = (dt) => { t += dt; condongkan(o, 0); diam([p, o], dt); if (t > .4 && t - dt <= .4) p.talk(1.2); };
    L().pasca = () => { const k = halus(.6, 1.6, t); if (b) pegang(p, b, k * .92); else pose(p, 'rekam', k); if (t > 1.2) { pose(o, 'lindung', halus(1.2, 1.9, t)); condongkan(o, .2 * halus(1.2, 2, t)); } };
    return [{ lama: 3.2, teks: T('gelap-ancam', 0), hitam: .4, dari: [1.6, 1.5, 1.5], ke: [1.4, 1.45, 1.3], lihat: [-.35, 1.35, 0], fov: [48, 43], ulang: true, rasa: rasa([p, 'kecut', 1, o], [o, 'cemas', 1, p]) }, { lama: 3.4, teks: T('gelap-ancam', 1), dari: [-.95, 1.7, .95], ke: [-.75, 1.62, .8], lihat: [.6, 1.25, 0], fov: [46, 42], pudar: .8, rasa: rasa([o, 'cemas', 1, null], [p, 'tahan', 1, o]) }];
  }
  const korban = () => { const [s] = jalanan(L().menit / 60, 'dekat'), p = salin(hero, s), o = lawan(s); if (!o) return []; berdua(p, o, .7); let t = 0; L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); if (t > 1 && t < 3) ke(o, .38, 0, dt, .4); else { o.move(0, 0); belokKe(o, -PI / 2, dt); } o.update(dt); if (t > 3.6 && t - dt <= 3.6) o.talk(2); }; return [{ lama: 3.6, teks: T('gelap-korban', 0), hitam: .5, dari: [-1.35, 1.7, .9], ke: [-1.15, 1.65, .75], lihat: [.4, 1.3, 0], fov: [48, 44], ulang: true, rasa: rasa([p, 'kaget', .8, o], [o, 'tahan', 1, p]) }, { lama: 3.4, teks: T('gelap-korban', 1), wajah: [o, [-.36, .02, 1.1], [-.24, .02, .86]], pudar: .7, rasa: rasa([o, 'kecut', 1, p]) }]; };

  // ---- naik jenjang --------------------------------------------------------------------------------------
  function setoran() {
    const [s, g] = jalanan(18.6, 'terminal'), p = salin(hero, s), o = orang(['gondrong', 'codet'], s), c = bentukSenjata('celurit'); meja(g, 0, 0, 1.1, .6); tasUang(g, -.32, .765, 0).rotation.y = .3; const koran = taruh(g, new THREE.BoxGeometry(.4, .006, .34), cat('#d8d3c2'), .26, .77, .02); koran.rotation.y = .2; const lipat = taruh(g, new THREE.BoxGeometry(.4, .06, .2), cat('#cfc9b6'), .26, .8, .02); lipat.rotation.y = .2; c.position.set(.17, .785, .05); c.rotation.set(-PI / 2, 0, -.5); c.visible = false; g.add(c); letak(p, -.1, .72, PI); if (o) letak(o, .2, -.68, 0); let t = 0;
    L().gerak = (dt) => { t += dt; diam([p, o], dt); if (t > 4.4) { lipat.visible = false; c.visible = true; } if (t > .5 && t - dt <= .5) o?.talk(1.8); }; L().pasca = () => { if (o && t > 3.4) { raih(o, 'Right', [-.06, .9, .52], [-.8, -.6, -.2]); genggam(o, 'Right', [.1, -.4, 1], [0, -1, 0], [.4, .5, .3, .2]); } };
    return [{ lama: 3.6, teks: T('gelap-setoran', 0), hitam: .5, dari: [1.9, 1.75, 1.9], ke: [1.7, 1.7, 1.7], lihat: [0, 1.15, 0], fov: [52, 48], ulang: true, rasa: rasa([p, 'cemas', .5, o], [o, 'jail', 1, p]) }, { lama: 3.8, teks: T('gelap-setoran', 1), dari: [.95, 1.5, .62], ke: [.8, 1.4, .5], lihat: [.2, .8, -.02], fov: [42, 36], pudar: .7 }];
  }
  function wilayah() {
    const [s, g] = jalanan(L().menit / 60, 'dekat'), p = salin(hero, s), l = [orang(['tini', 'lastri'], s), ...tamu(3, s)].filter(Boolean), u = lembar(4), k = orang(['codet', 'gondrong'], s); for (const x of [-1.9, 0, 1.9]) { kotak(g, 1.3, .8, .6, kayu('#a87a4a'), x, .4, -2.1); for (let i = 0; i < 6; i++) taruh(g, new THREE.SphereGeometry(.07, 12, 10), cat(['#d8602a', '#7fb03a', '#e0b83a'][(i + x + 2) % 3 | 0]), x - .5 + i * .2, .86, -2.05); }
    letak(p, 0, .6, PI); if (k) letak(k, -.85, 1.1, PI); l.forEach((o, i) => letak(o, [.55, -1.5, 1.6, -.4][i], [-.25, -1.35, -1.35, -1.45][i], i ? 0 : -.6)); let t = 0; L().gerak = (dt) => { t += dt; diam([p, k, ...l], dt); belokKe(p, PI - .5 * halus(3, 4, t), dt); };
    L().pasca = () => { if (l[0]) { sodor(l[0], u, halus(3.6, 4.7, t)); condongkan(l[0], .12); } };
    return [{ lama: 3.6, teks: T('gelap-wilayah', 0), hitam: .5, dari: [.3, 1.9, 3.1], ke: [.2, 1.75, 2.6], lihat: [0, 1.15, -.8], fov: [56, 51], ulang: true, rasa: rasa([p, 'biasa', 1, null], ...l.map((o) => [o, 'cemas', .8, p])) }, { lama: 3.4, teks: T('gelap-wilayah', 1), dari: [-.75, 1.65, 1.1], ke: [-.6, 1.55, .9], lihat: [.4, 1.15, -.2], fov: [46, 42], rasa: rasa([l[0], 'sedih', .8, null], [p, 'tahan', .6, l[0]]) }, muka(p, T('gelap-wilayah', 2), 'tahan')];
  }
  function anak() { const [s] = jalanan(L().menit / 60, 'dekat'), p = salin(hero, s), o = lawan(s), u = lembar(3); if (!o) return []; berdua(p, o); serah(p, o, u, 4.4); return [samping(T('gelap-anak', 0), { rasa: rasa([o, 'biasa', 1, p], [p, 'biasa', 1, o]) }), { lama: 3.6, teks: T('gelap-anak', 1), dari: [-.95, 1.65, .9], ke: [-.8, 1.6, .75], lihat: [.45, 1.25, 0], fov: [46, 42], pudar: .7, rasa: rasa([o, 'jail', 1, p]) }]; }
  function khianat() {
    const [s] = jalanan(L().menit / 60, 'terminal'), p = salin(hero, s), l = geng(3, s), n = max(1, l.length); l.forEach((o, i) => letak(o, (i - (n - 1) / 2) * .95, -.9, 0)); letak(p, -2, .3, PI / 2); let t = 0; L().gerak = (dt) => { t += dt; if (ke(p, 1.2, .25, dt, .34) < .15) belokKe(p, PI, dt); p.update(dt); for (const o of l) { o.move(0, 0); belokKe(o, Math.atan2(p.position.x - o.position.x, p.position.z - o.position.z) * .5, dt); o.update(dt); } };
    return [{ lama: 4, teks: T('gelap-khianat', 0), hitam: .5, dari: [.5, 1.75, 2.7], ke: [.4, 1.65, 2.3], lihat: [0, 1.15, -.5], fov: [54, 50], ulang: true, rasa: rasa(...l.map((o, i) => [o, ['cemas', 'biasa', 'tahan'][i], 1, p])) }, { lama: 3.8, teks: T('gelap-khianat', 1), dari: [-1.3, 1.55, .25], ke: [1.0, 1.55, .25], lihat: [-1.0, 1.42, -.9], lihatKe: [1.0, 1.42, -.9], fov: [38, 38], pudar: .8, rasa: rasa(...l.map((o, i) => [o, ['cemas', 'biasa', 'tahan'][i], 1, V(0, .6, 1)])) }];
  }
  function pasar() {
    const [s, g] = jalanan(21, 'kali'), p = salin(hero, s), o = lawan(s) ?? orang('gino', s); kotak(g, 2.2, .06, .9, cat('#2f4f6b', { roughness: 1 }), 0, .45, -.7); for (const x of [-.8, .8]) kotak(g, .4, .42, .6, kayu('#7d6040'), x, .21, -.7); taruh(g, new THREE.CylinderGeometry(.05, .06, .16, 16), cat('#ffd9a0', { emissive: '#ffb45a', emissiveIntensity: 1.4 }), .1, .56, -.75);
    for (let i = 0; i < 7; i++) kotak(g, .075, .014, .15, cat(['#15171c', '#2a3f6b', '#7a1f2c'][i % 3], { roughness: .3 }), -.85 + (i % 4) * .13, .487, -.95 + floor(i / 4) * .25, i * .4); for (let i = 0; i < 4; i++) taruh(g, new THREE.TorusGeometry(.05, .008, 8, 24).rotateX(PI / 2), cat('#c9a23a', { metalness: .8, roughness: .3 }), .4 + i * .13, .49, -.6); const roda = taruh(g, new THREE.TorusGeometry(.24, .05, 12, 32), cat('#17181b'), 1.35, .29, -.5); roda.rotation.y = .5; letak(p, -.15, .3, PI); if (o) letak(o, .25, -1.55, 0); let t = 0; L().gerak = (dt) => { t += dt; diam([p, o], dt); };
    return [{ lama: 4, cahaya: 2.4, teks: T('gelap-pasar', 0), hitam: .7, dari: [1.9, 1.7, 1.9], ke: [1.55, 1.6, 1.6], lihat: [0, .85, -.7], fov: [54, 49], ulang: true, rasa: rasa([p, 'cemas', .6, null], [o, 'jail', 1, p]) }, { lama: 3.8, cahaya: 2.4, teks: T('gelap-pasar', 1), dari: [-.9, 1.05, .1], ke: [.35, 1.0, .1], lihat: [-.55, .48, -.8], lihatKe: [.5, .48, -.7], fov: [42, 42], pudar: .7 }];
  }
  function dalam() {
    const [s, g] = ruang(3.6, 3.4, '#e2e6df', '#b0ada4', 1, 'kantor'), p = salin(hero, s), o = orang(['petugas', 'kantoran', 'pelamar'], s), m = map(); L().jam = 17.6; isiKantor(g, 3.6, 3.4, { tanpa: 'jam', jam: 17.6 }); meja(g, 0, -.45, 1.5, .6, '#a87a4a'); kotak(g, .4, .015, .34, kayu('#8f6840'), -.18, .58, -.86); for (const [a, c, w, d] of [[0, .165, .4, .015], [0, -.165, .4, .015], [.195, 0, .015, .34], [-.195, 0, .015, .34]]) kotak(g, w, .12, d, kayu('#a87a4a'), -.18 + a, .64, -.86 + c); tulisan(g, 1.5, 'TUTUP', '#1762a8', -.75, 2.15, -1.68); for (let i = 0; i < 5; i++) kotak(g, .24, .035, .3, cat(['#d8b46a', '#c9a55a'][i % 2]), -.5, .785 + i * .036, -.5, i * .1); if (!o) return []; duduk(o, .1, -1.0, 0); kursi(g, ...bawah(o)); letak(p, .1, .45, PI); let t = 0; L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); o.update(dt); if (t > .8 && t - dt <= .8) o.talk(2); };
    L().pasca = () => { const k = halus(3.8, 5.6, t); if (m.parent !== o.object) o.object.add(m); raih(o, 'Right', [-.1 - .16 * k, .84 - .1 * k, .42 - .16 * k], [-.9, -.6, -.2]); genggam(o, 'Right', [0, -.1, 1], [0, -1, 0], [.3, .4, .3, .2]); pegangPipih(o, 'Right', m, .02, .1); };
    return [{ lama: 3.6, teks: T('gelap-dalam', 0), hitam: .5, dari: [1.45, 1.7, 1.2], ke: [1.25, 1.6, 1.05], lihat: [0, 1.0, -.5], fov: [55, 50], ulang: true, rasa: rasa([o, 'jail', .8, p], [p, 'cemas', .5, o]) }, { lama: 3.4, teks: T('gelap-dalam', 1), dari: [-1.15, 1.5, -1.35], ke: [-1.0, 1.42, -1.3], lihat: [.0, .82, -.82], fov: [50, 46], pudar: .7, rasa: rasa([o, 'biasa', 1, V(-.2, .6, -.7)]) }];
  }
  /** Kantor di lantai atas. Ketuanya cuma terlihat sebagai punggung kursi dan satu tangan: wajahnya baru untuk musim berikutnya. */
  function kantorAtas() {
    const [s, g] = ruang(5, 4.6, '#3a3230', '#2a2422', -9); L().jam = 22; L().gelapkan = true; L().redup = .55; const [c, q] = makeCanvas(1024, 512); q.fillStyle = '#0a1024'; q.fillRect(0, 0, 1024, 512); for (let i = 0; i < 26; i++) { const x = i * 41 % 1024, t = 90 + i * 53 % 220; q.fillStyle = '#131b33'; q.fillRect(x, 512 - t, 70, t); q.fillStyle = '#ffcf7a'; for (let k = 0; k < t / 18; k++) if ((i * 7 + k * 5) % 3) q.fillRect(x + 8 + (k * 17 % 48), 512 - t + 10 + k * 17, 7, 6); } const m = texture(c); m.needsUpdate = true; const kaca = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.9), new THREE.MeshBasicMaterial({ map: m })); kaca.position.set(0, 1.5, -2.28); g.add(kaca); for (const x of [-1.05, 0, 1.05]) kotak(g, .05, 1.95, .05, cat('#15171c'), x, 1.5, -2.25);
    kotak(g, 2.2, .07, .95, kayu('#4a2f1e'), 0, .75, -.6); kotak(g, 2.1, .7, .06, kayu('#3d2718'), 0, .36, -.18); const k = new THREE.Group(), kulit = cat('#17181b', { roughness: .45 }); kotak(k, .74, 1.0, .16, kulit, 0, .98, 0); kotak(k, .62, .24, .12, kulit, 0, 1.52, .01); kotak(k, .74, .12, .62, kulit, 0, .46, -.28); taruh(k, new THREE.CylinderGeometry(.04, .04, .4, 12), cat('#8b9197', { metalness: .8 }), 0, .2, -.2); k.position.set(0, 0, -1.25); g.add(k);
    const lengan = taruh(g, new THREE.CapsuleGeometry(.055, .3, 8, 16).rotateX(PI / 2), cat('#23324a', { roughness: .7 }), .43, .82, -1.5), jari = taruh(g, new THREE.SphereGeometry(.05, 16, 12), cat('#a9775a', { roughness: .6 }), .43, .84, -1.72); void lengan; void jari; const denah = new THREE.Group(); taruh(denah, new THREE.BoxGeometry(.7, .004, .46), cat('#f3efe2'), 0, 0, 0); for (let i = 0; i < 10; i++) { const x = -.27 + floor(i / 2) * .135, z = i % 2 ? .11 : -.11; taruh(denah, new THREE.BoxGeometry(.1, .002, .13), cat('#9fb3c4'), x, .004, z); for (const a of [.7, -.7]) taruh(denah, new THREE.BoxGeometry(.15, .002, .009), cat('#c8332b'), x, .007, z, a); } denah.position.set(0, .79, -.5); g.add(denah); const lampu = new THREE.PointLight('#ffd9a0', 2.4, 2.6, 1.5); lampu.position.set(.6, 1.25, -.5); s.add(lampu); return [s, g, k];
  }
  function atas() {
    const [s] = kantorAtas(), p = salin(hero, s), j = orang(['kantoran', 'pelamar'], s); letak(p, -.15, 1.7, PI); if (j) letak(j, 1.35, .25, -PI * .62); let t = 0; L().gerak = (dt) => { t += dt; if (t < 3) ke(p, -.15, .55, dt, .42); else p.move(0, 0); p.update(dt); if (j) diam([j], dt); };
    return [{ lama: 3.8, teks: T('gelap-atas', 0), hitam: .8, dari: [-1.8, 1.75, 1.9], ke: [-1.5, 1.7, 1.7], lihat: [.3, 1.1, -.8], fov: [60, 55], rasa: rasa([p, 'cemas', 1, null], [j, 'senyum', .5, p]) }, { lama: 4, teks: T('gelap-atas', 1), dari: [.55, 1.65, .75], ke: [.42, 1.6, .35], lihat: [0, 1.25, -1.4], fov: [48, 42], ulang: true }, { lama: 3.8, teks: T('gelap-atas', 2), dari: [-.3, 1.5, .15], ke: [-.15, 1.32, -.05], lihat: [0, .78, -.5], fov: [44, 38], pudar: .8 }];
  }
  function jualGang() {
    const [s, g] = kantorAtas(), p = salin(hero, s), j = orang(['kantoran', 'pelamar'], s); taruh(g, new THREE.BoxGeometry(.21, .004, .29), cat('#fbfaf4'), -.1, .802, -.3); const pena = taruh(new THREE.Group(), new THREE.CylinderGeometry(.005, .005, .15, 10), cat('#15171c')); letak(p, -.05, .1, PI); if (j) letak(j, .95, .15, -PI * .7); p.object.add(pena); let t = 0; L().gerak = (dt) => { t += dt; condongkan(p, 0); diam([p, j], dt); };
    L().pasca = () => { condongkan(p, .3); raih(p, 'Right', [-.02 + sin(t * 7) * .03, .86, .4], [-.9, -.5, -.2]); genggam(p, 'Right', [.2, -.5, 1], [.5, -.8, 0], [.7, .8, .5, .4]); pegangPipih(p, 'Right', pena, .02, .09, .6); };
    return [{ lama: 3.6, teks: T('gelap-jual', 0), hitam: .5, dari: [-1.15, 1.7, -1.15], ke: [-1.05, 1.65, -1.05], lihat: [.3, 1.2, .1], fov: [56, 52], ulang: true, rasa: rasa([p, 'tahan', 1, null], [j, 'senyum', 1, p]) }, { lama: 3.8, teks: T('gelap-jual', 1), dari: [.35, 1.3, .1], ke: [.2, 1.2, -.1], lihat: [0, .78, -.5], fov: [42, 38], pudar: 1 }];
  }
  function rebut() {
    const [s, g] = jalanan(20.5, 'terminal'), p = salin(hero, s), r = orang('rompal', s), l = geng(3, s), k = kursi(g, 1.05, -.3); void k; letak(p, -.7, 0, PI / 2); if (r) letak(r, .55, 0, -PI / 2); l.forEach((o, i) => letak(o, -1.45 - (i % 2) * .4, -.8 + i * .75, PI / 2)); let t = 0, d = false;
    L().gerak = (dt) => { t += dt; if (r) { if (t > 4.2) { ke(r, 3.4, .9, dt, .4); } else r.move(0, 0); r.update(dt); } diam(l, dt); if (t > 7 && !d) { d = true; duduk(p, 1.05, -.3 - .04, 0); if (r) r.object.visible = false; l.forEach((o, i) => letak(o, .1 + i * .95, -1.15, 0)); } if (!d) p.move(0, 0); p.update(dt); };
    return [{ lama: 3.6, teks: T('gelap-rebut', 0), hitam: .5, dari: [1.5, 1.65, 1.5], ke: [1.25, 1.6, 1.3], lihat: [-1, 1.2, -.1], fov: [52, 48], rasa: rasa([p, 'kecut', 1, r], [r, 'kaget', .7, p]) }, { lama: 3.4, teks: T('gelap-rebut', 1), dari: [-1.3, 1.75, 1.2], ke: [-1.15, 1.7, 1.05], lihat: [.8, 1.2, .1], fov: [50, 46], rasa: rasa([r, 'cemas', 1, l[0] ?? p]) }, { lama: 4, teks: T('gelap-rebut', 2), dari: [1.35, 1.25, 2.4], ke: [1.25, 1.2, 1.9], lihat: [1.05, 1.0, -.4], fov: [46, 40], pudar: 1, ulang: true, rasa: rasa([p, 'tahan', 1, null]) }];
  }

  // ---- keluarga ------------------------------------------------------------------------------------------
  /** Pintu depan rumah Ibu malam hari. */
  /** Teras rumah Ibu yang sebenarnya di malam hari, menghadap +z. Lantai terasnya y 0, dindingnya di z -2.25, halamannya TANAH di bawahnya. */
  const TANAH = -.32;
  function depanRumah() {
    const [s, g] = ruang(5, 4.6, '#cdbd94', '#8d8478', -9), G = gedung?.()?.isi; L().jam = 20; L().gelapkan = true; L().redup = .6; for (const o of [...g.children]) if (G || o.position.y > 2.8) o.visible = false;
    if (G) { G.position.set(0, TANAH, -2.25); G.updateMatrixWorld(true); s.add(G); s.background = new THREE.Color('#0d1424'); taruh(g, new THREE.PlaneGeometry(40, 30).rotateX(-PI / 2), bahanFoto('ground', '#6d6252'), 0, TANAH - .01, 6); const dalam = bahanFoto('plaster', '#c9a26a').clone(); dalam.emissive = new THREE.Color('#c98a45'); dalam.emissiveIntensity = .16; kotak(g, 6.6, 3, .1, dalam, 0, 1.45, -4.9); for (const x of [-3.3, 3.3]) kotak(g, .1, 3, 2.4, dalam, x, 1.45, -3.7); kotak(g, 6.6, .06, 2.5, bahanFoto('tile', '#b59a7c'), 0, -.04, -3.65); kotak(g, 6.6, .06, 2.5, cat('#8a7350'), 0, 2.95, -3.65); lemari(g, .95, -4.6, 0, { l: .9, t: 1.7 }); gantung(g, 'foto', .62, .46, -.35, 1.65, -4.84, 0, GAMBAR.foto); }
    else { kotak(g, .95, 2.05, .05, kayu('#5e7a52'), 0, 1.02, -2.25); for (const x of [-.52, .52]) kotak(g, .08, 2.12, .1, cat('#efe6cc'), x, 1.05, -2.22); kotak(g, 1.12, .08, .1, cat('#efe6cc'), 0, 2.12, -2.22); kotak(g, 1.4, .1, .7, cat('#a39a88'), 0, .05, -1.95); }
    const l = new THREE.PointLight('#ffc37a', 5, 5, 1.4); l.position.set(.75, 2.05, -1.85); s.add(l); if (!G) taruh(g, new THREE.SphereGeometry(.07, 18, 14), cat('#ffe2ad', { emissive: '#ffc37a', emissiveIntensity: 1.6 }), .75, 2.1, -2.12); return [s, g, l];
  }
  function sandal() {
    const [, g, l] = depanRumah(), karet = cat('#d8608a'); for (const [x, z, h] of [[-.16, -1.62, .25], [.02, -1.5, -.6]]) { const a = new THREE.Group(), sol = taruh(a, new THREE.CapsuleGeometry(.042, .13, 6, 16).rotateX(PI / 2), karet); sol.scale.y = .22; for (const b of [-1, 1]) { const t = taruh(a, new THREE.CylinderGeometry(.006, .006, .085, 8), cat('#f3efe4'), b * .02, .028, .035); t.rotation.set(.9, 0, b * .5); } a.position.set(x, gedung?.() ? .03 : .112, z); a.rotation.y = h; g.add(a); }
    const tas = new THREE.Group(), kain = cat('#2f5fa8', { roughness: .95 }); taruh(tas, new THREE.CapsuleGeometry(.12, .16, 8, 20), kain, 0, .14, 0).scale.set(1, 1, .6); taruh(tas, new THREE.BoxGeometry(.17, .11, .03), cat('#e0a21c', { roughness: .9 }), 0, .11, .07); for (const x of [-.06, .06]) taruh(tas, new THREE.TorusGeometry(.06, .009, 8, 20, PI), kain, x, .25, -.05).rotation.y = PI / 2; tas.position.set(.33, gedung?.() ? .015 : .1, -1.72); tas.rotation.set(0, -.35, .5); g.add(tas); let t = 0; L().gerak = (dt) => { t += dt; l.intensity = 5 - (sin(t * 23) > .93 ? 2.5 : 0); };
    return [{ lama: 3.8, teks: T('gelap-sandal', 0), hitam: .8, dari: [.9, 1.6, 1.7], ke: [.7, 1.45, 1.3], lihat: [0, 1.0, -2], fov: [52, 48], cahaya: 1.3 }, { lama: 4.4, teks: T('gelap-sandal', 1), dari: [.55, .95, -.55], ke: [.3, .72, -.8], lihat: [.06, .14, -1.62], fov: [44, 36], cahaya: 1.4, pudar: 1, ulang: true }];
  }
  function sariPulang() {
    const K = keluarga?.(); if (!K) return []; const [s] = depanRumah(), i = salin(K.ibu, s), a = salin(K.sari, s); letak(i, 0, -1.2, 0); letak(a, .05, 1.2, PI); const naik = () => { a.position.y = gedung?.() ? TANAH + .15 * halus(.12, -.02, a.position.z) + .17 * halus(-.22, -.42, a.position.z) : 0; }; naik(); let t = 0; L().gerak = (dt) => { t += dt; condongkan(i, 0); if (t > .6) { if (ke(a, .02, -.42, dt, .5) < .16) belokKe(a, PI, dt); } a.update(dt); if (t > 2) ke(i, .02, -.78, dt, .4); else i.move(0, 0); belokKe(i, 0, dt); i.update(dt); naik(); };
    L().pasca = () => { const k = halus(3.4, 4.6, t); if (!k) return; condongkan(i, .1 * k); for (const [sisi, x] of [['Right', -1], ['Left', 1]]) { raih(i, sisi, [x * (.3 - .2 * k), 1.02, .22 + .22 * k], [x, -.7, -.2]); genggam(i, sisi, [-x * .7, 0, .7], [0, 0, -1], [.2, .2, .2, .1]); } };
    return [{ lama: 3.8, teks: T('gelap-saripulang', 0), hitam: .7, dari: [1.5, 1.5, 1.5], ke: [1.3, 1.45, 1.2], lihat: [0, 1.05, -.7], fov: [52, 48], cahaya: 1.4, rasa: rasa([i, 'haru', 1, a], [a, 'sedih', 1, null]) }, { lama: 4, teks: T('gelap-saripulang', 1), dari: [1.2, 1.4, .1], ke: [1.0, 1.36, 0], lihat: [.02, 1.2, -.62], fov: [44, 39], cahaya: 1.5, pudar: 1, ulang: true, rasa: rasa([i, 'haru', 1, null], [a, 'sedih', 1, null]) }];
  }
  /** Ibu di ranjang rumah sakit, berselimut sampai dada. Tangan kirinya di atas selimut, digenggam pemain yang duduk di sampingnya. */
  function rumahSakit(nama, r) {
    const K = keluarga?.(); if (!K) return []; const [s, g] = ruang(4, 3.6, '#eef2ee', '#c5cecb', .95, 'rs'); L().jam = 15;
    const besi = cat('#e6ebec', { metalness: .4, roughness: .35 }), putih = cat('#f6f8f7', { roughness: .9 }), X = -.55, KASUR = .7, bulat = (l, t, p, m, x, y, z, r = .03) => taruh(g, new RoundedBoxGeometry(l, t, p, 4, r), m, x, y, z), pipa = (a, b, r = .012, m = besi) => { const d = V(...b).sub(V(...a)), q = taruh(g, new THREE.CylinderGeometry(r, r, d.length(), 12), m, ...V(...a).addScaledVector(d, .5).toArray()); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return q; };
    // dinding bawah hijau muda, dan tirai penyekat di kiri
    kotak(g, 4, 1.05, .012, cat('#a9c9bd', { roughness: .7 }), 0, .525, -1.794); kotak(g, .012, 1.05, 3.6, cat('#a9c9bd', { roughness: .7 }), -1.994, .525, 0); kotak(g, 4, .05, .02, cat('#8fb3a6'), 0, 1.07, -1.79); kotak(g, .02, .05, 3.6, cat('#8fb3a6'), -1.99, 1.07, 0);
    const tirai = new THREE.PlaneGeometry(2.7, 1.95, 220, 1), at = tirai.attributes.position; for (let k = 0; k < at.count; k++) at.setZ(k, sin(at.getX(k) * 34) * .035 + sin(at.getX(k) * 13) * .015); tirai.computeVertexNormals(); taruh(g, tirai.rotateY(PI / 2), cat('#8fc0cf', { roughness: 1, side: THREE.DoubleSide }), -1.55, 1.27, -.4); pipa([-1.55, 2.27, -1.8], [-1.55, 2.27, 1], .014);
    // ranjang: rangka, roda, papan kepala dan kaki, kasur, bantal, pagar sisi dinding
    bulat(.96, .08, 2.08, besi, X, .5, -.58, .02); for (const x of [-.42, .42]) for (const z of [-1.52, .36]) { pipa([X + x, .1, z], [X + x, .5, z], .02); taruh(g, new THREE.CylinderGeometry(.05, .05, .03, 20).rotateZ(PI / 2), cat('#30363a'), X + x, .05, z); }
    bulat(.96, .5, .045, cat('#cfe0e6', { roughness: .4 }), X, .84, -1.65, .02); bulat(.96, .36, .045, cat('#cfe0e6', { roughness: .4 }), X, .72, .49, .02); bulat(.92, .15, 2.02, putih, X, .625, -.58, .05); const bantal = bulat(.62, .13, .4, cat('#ffffff', { roughness: 1 }), X, .745, -1.36, .064); bantal.rotation.x = .12;
    for (const y of [.82, .98]) pipa([X - .5, y, -1.1], [X - .5, y, -.05]); for (const z of [-1.1, -.75, -.4, -.05]) pipa([X - .5, .52, z], [X - .5, .98, z]);
    const i = salin(K.ibu, s), di = (n) => i.object.getObjectByName(n).getWorldPosition(V(0, 0, 0)); letak(i, X, .3, 0); i.fall(); for (let k = 0; k < 80; k++) i.update(.05); i.position.y = KASUR - .035; i.object.updateMatrixWorld(true); const q = di('Head'); i.position.z += -1.24 - q.z; i.position.x += X - q.x; i.object.updateMatrixWorld(true);
    // selimutnya mulai dari dada, sepanjang badan Ibu
    const dada = -.7, k = (di('LeftFoot').z - dada) / 1.0, kain = cat('#7fb0a8', { roughness: 1 }), selimut = taruh(g, bentukSelimut(.98, k), kain, X, KASUR - .01, dada + 1.47 * k / 2), TEBAL = .84; selimut.receiveShadow = selimut.castShadow = false; const lipat = selimut.geometry.clone(), al = lipat.attributes.position, baris = lipat.index.array; lipat.setIndex([...baris.slice(0, 48 * 6 * 7)]); for (let n = 0; n < al.count; n++) al.setY(n, al.getY(n) + .012); selimut.add(new THREE.Mesh(lipat, cat('#f4f7f5', { roughness: 1, side: THREE.DoubleSide })));
    // infus: tiang, kantong, dan selang sampai ke punggung tangan kiri
    const TX = X - .42, TZ = -1.55; pipa([TX, .5, TZ], [TX, 2.02, TZ]); pipa([TX - .1, 2.0, TZ], [TX + .1, 2.0, TZ], .008); bulat(.12, .2, .035, cat('#e9f6f8', { transparent: true, opacity: .75, roughness: .15 }), TX + .09, 1.86, TZ, .016); kotak(g, .075, .07, .038, cat('#4b8fb5'), TX + .09, 1.87, TZ); pipa([TX + .09, 1.76, TZ], [TX + .09, 1.68, TZ], .011, cat('#e9f6f8', { transparent: true, opacity: .8 }));
    // lemari kecil: laci, gelas, botol minum, dan rantang
    const LX = X + .95, LZ = -1.5; bulat(.44, .72, .42, cat('#dfe6e2', { roughness: .5 }), LX, .38, LZ, .015); for (const y of [.58, .34]) { kotak(g, .38, .2, .01, cat('#eef2f0'), LX, y, LZ + .212); kotak(g, .12, .014, .02, besi, LX, y + .03, LZ + .222); } taruh(g, new THREE.CylinderGeometry(.034, .028, .1, 24), cat('#d8e6ea', { transparent: true, opacity: .55, roughness: .1 }), LX - .12, .79, LZ + .08); for (const y of [0, .075, .15]) taruh(g, new THREE.CylinderGeometry(.07, .07, .07, 28), cat(y === .075 ? '#d9dfe0' : '#c8d0d2', { metalness: .6, roughness: .3 }), LX + .08, .775 + y, LZ - .04);
    const p = salin(hero, s), P = V(0, 0, 0); duduk(p, X + .76, -.55, -PI / 2); kursi(g, ...bawah(p)); let t = 0, selang = null;
    L().gerak = (dt) => { t += dt; condongkan(p, 0); i.update(dt); p.update(dt); selimut.scale.y = TEBAL + sin(t * 1.6) * .01; };
    L().pasca = () => {
      pose(i, 'baringSempit'); raih(i, 'Left', [.29, KASUR + .27 - i.position.y, -.88 - i.position.z], [1, -.2, 0]); genggam(i, 'Left', [.1, -.05, 1], [-.1, -1, 0], [.18, .25, .15, .1]); i.object.updateMatrixWorld(true);
      if (!selang) { const w = di('LeftHand'); selang = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(TX + .09, 1.68, TZ), V(TX + .1, 1.2, TZ + .06), V(X - .3, 1.0, -1.2), V(X - .05, 1.03, -.8), V(X + .2, 1.02, -.9), w.clone().add(V(0, .035, -.02))]), 60, .0035, 8), cat('#eef8fa', { roughness: .2 })); g.add(selang); taruh(g, new RoundedBoxGeometry(.05, .01, .035, 3, .004), cat('#ffffff'), w.x, w.y + .03, w.z); }
      condongkan(p, .24); p.object.updateMatrixWorld(true); P.copy(di('LeftHandMiddle1')); p.object.worldToLocal(P); for (const [sisi, x, y] of [['Right', -1, .045], ['Left', 1, -.0]]) { raih(p, sisi, [P.x + x * .05, P.y + y, P.z - .09], [x, -.7, -.2]); genggam(p, sisi, [-x * .45, -.12, 1], [-x * .5, -.85, 0], [.4, .5, .3, .2]); }
    };
    return [{ lama: 4, teks: T(nama, 0), hitam: .7, dari: [1.45, 1.75, 1.2], ke: [1.25, 1.65, .95], lihat: [-.4, .8, -.8], fov: [54, 49], rasa: rasa([i, 'tidur', 1, null], [p, 'tahan', 1, null]) }, { lama: 4.2, teks: T(nama, 1), dari: [-1.36, 1.86, -.12], ke: [-1.28, 1.78, -.22], lihat: [-.28, .98, -.84], fov: [54, 48], pudar: 1, ulang: true, rasa: rasa([i, r, 1, null], [p, 'haru', 1, null]) }];
  }
  function pusara() {
    const [s, g] = jalanan(17.2, 'makam'), batu = cat('#77736a', { roughness: 1 }), kayuTua = kayu('#7a5234'), gunduk = (x, z) => .25 * max(0, 1 - (abs(x) / .5) ** 2.6) ** .8 * max(0, 1 - (abs(z) / 1.02) ** 5) ** .8 + (sin(x * 23 + z * 9) + sin(z * 17 - x * 11)) * .007, bentuk = new THREE.PlaneGeometry(1.04, 2.1, 26, 48).rotateX(-PI / 2);
    { const q = bentuk.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, gunduk(q.getX(i), q.getZ(i)) - .015); bentuk.computeVertexNormals(); taruh(g, bentuk, cat('#4d3a2a', { roughness: 1 }), 0, 0, -.5); }
    for (const [z, t] of [[-1.42, .62], [.42, .4]]) { taruh(g, new RoundedBoxGeometry(.2, t, .05, 4, .02), kayuTua, 0, .1 + t / 2, z); taruh(g, new THREE.CylinderGeometry(.1, .1, .05, 28).rotateX(PI / 2), kayuTua, 0, .1 + t, z); }
    for (let i = 0; i < 70; i++) { const x = (i * 37 % 60) / 100 - .3, k = taruh(g, new THREE.CircleGeometry(.02 + i % 3 * .006, 7).rotateX(-PI / 2), cat(['#d8506a', '#f3efe4', '#e0899c'][i % 3], { side: THREE.DoubleSide }), x, gunduk(x, -.7 + (i * 53 % 140) / 100) - .006 + (i % 5) * .002, -1.2 + (i * 53 % 140) / 100, i); k.rotation.z = (i % 7 - 3) * .06; }
    const p = salin(hero, s), hp = new THREE.Group(); kotak(hp, .072, .15, .009, cat('#15171c', { roughness: .3 }), 0, 0, 0); p.object.add(hp); hp.visible = false; letak(p, .95, 1.7, PI); let t = 0, d = false; L().gerak = (dt) => { t += dt; if (t < 4 && !d) { if (ke(p, .85, -.1, dt, .4) < .15) belokKe(p, -PI * .55, dt); } else if (!d) { d = true; duduk(p, .8, -.35, -PI * .55); kotak(g, .38, .4, .36, batu, ...(([x, z]) => [x, .2, z])(bawah(p))); } p.update(dt); hp.visible = t > 8; }; L().pasca = () => { if (t > 8) { pose(p, 'ponsel'); pegangPipih(p, 'Right', hp, .02, .06); } };
    return [{ lama: 4, teks: T('gelap-pusara', 0), hitam: 1, dari: [1.7, 1.55, 2.6], ke: [1.5, 1.5, 2.2], lihat: [.2, .7, -.8], fov: [50, 46], cahaya: 1.1, rasa: rasa([p, 'tahan', 1, null]) }, { lama: 4, teks: T('gelap-pusara', 1), dari: [-1.5, 1.2, 1.5], ke: [-1.3, 1.15, 1.2], lihat: [.4, .65, -.6], fov: [48, 44], cahaya: 1.1, ulang: true, rasa: rasa([p, 'sedih', 1, V(0, .3, -1.4)]) }, { lama: 4.4, teks: T('gelap-pusara', 2), wajah: [p, [.34, .03, 1.1], [.26, .02, .92]], cahaya: 1.1, pudar: 1.2, rasa: rasa([p, 'sedih', 1, V(0, .7, .5)]) }];
  }

  // ---- beban jalan baik ------------------------------------------------------------------------------------
  function kabar() {
    const [s, g] = ruang(3.2, 3.2, '#e0d7c0', '#c9b9a4', .7, 'kos'), p = salin(hero, s), hp = new THREE.Group(), u = lembar(3); L().jam = 6.5; ranjang(g, -1.05, -.5); isiKos(g, 3.2, 3.2); duduk(p, -.45, -.4, PI / 2); kotak(hp, .072, .15, .009, cat('#15171c', { roughness: .3 }), 0, 0, 0); p.object.add(hp, u); u.visible = false; let t = 0; L().gerak = (dt) => { t += dt; p.update(dt); hp.visible = t < 3.8; u.visible = !hp.visible; };
    L().pasca = () => { if (hp.visible) menelpon(p, hp); else { pose(p, 'ponsel'); pegangPipih(p, 'Right', u, .02, .08);  } };
    return [{ lama: 3.8, teks: T('beban-kabar', 0), hitam: .7, dari: [1.2, 1.45, .7], ke: [1.0, 1.4, .5], lihat: [-.4, .95, -.4], fov: [48, 43], rasa: rasa([p, 'kaget', 1, null]) }, { lama: 3.8, teks: T('beban-kabar', 1), dari: [.65, 1.4, .35], ke: [.5, 1.36, .2], lihat: [-.35, 1.0, -.38], fov: [42, 37], pudar: .8, ulang: true, rasa: rasa([p, 'cemas', 1, V(0, 1, -.4)]) }];
  }
  function tawaran() {
    const [s, g] = jalanan(18.4, 'mulut'), p = salin(hero, s), r = orang('rompal', s), t0 = tasUang(g, 0, 0, 0); if (!r) return []; berdua(p, r, .5); r.object.add(t0); t0.position.set(0, .88, .36); t0.rotation.y = PI; let t = 0; L().gerak = (dt) => { t += dt; diam([p, r], dt); if (t > 1 && t - dt <= 1) r.talk(2.4); }; L().pasca = () => { for (const [sisi, x] of [['Right', -1], ['Left', 1]]) { raih(r, sisi, [x * .24, .97, .34], [x, -.7, -.3]); genggam(r, sisi, [0, -.2, 1], [-x, .1, 0], [.3, .4, .3, .2]); } };
    return [samping(T('beban-tawaran', 0), { rasa: rasa([r, 'senyum', 1, p], [p, 'cemas', .8, r]) }), { lama: 4, teks: T('beban-tawaran', 1), dari: [-.55, 1.72, .55], ke: [-.38, 1.62, .42], lihat: [.18, 1.0, 0], fov: [46, 40], pudar: .8, rasa: rasa([r, 'jail', 1, p], [p, 'tahan', 1, null]) }];
  }
  function patungan() {
    const [s, g] = jalanan(L().menit / 60, 'mulut'), p = salin(hero, s), t1 = orang('tini', s), l = [orang('sum', s), orang('kakek', s), orang('dodi', s), orang('yanto', s)].filter(Boolean), kaleng = new THREE.Group(); if (!t1) return []; taruh(kaleng, new THREE.CylinderGeometry(.11, .11, .24, 28, 1, true), cat('#c3c8ca', { metalness: .85, roughness: .32, side: THREE.DoubleSide }), 0, 0, 0); for (const y of [-.118, -.04, .04, .118]) taruh(kaleng, new THREE.TorusGeometry(.111, .004, 8, 32).rotateX(PI / 2), cat('#aeb4b6', { metalness: .85, roughness: .3 }), 0, y, 0); taruh(kaleng, new THREE.CylinderGeometry(.1115, .1115, .07, 28, 1, true), cat('#2f7d4a', { roughness: .5 }), 0, 0, 0); taruh(kaleng, new THREE.CylinderGeometry(.105, .105, .02, 24), cat('#e9e2cf'), 0, -.03, 0); for (let i = 0; i < 7; i++) { const u = taruh(kaleng, new THREE.PlaneGeometry(.075, .15), cat(['#c98a8a', '#6fa3c8', '#7fb08a', '#d8c08a'][i % 4], { side: THREE.DoubleSide }), sin(i * 2) * .05, .1, cos(i * 2) * .05); u.rotation.set((i % 3 - 1) * .3, i, (i % 2 - .5) * .5); } berdua(p, t1, .5); l.forEach((o, i) => letak(o, .95 + (i % 2) * .45, -.95 + i * .62, -PI / 2)); void g; let t = 0; L().gerak = (dt) => { t += dt; condongkan(p, 0); diam([p, t1, ...l], dt); if (t > 3.8 && t - dt <= 3.8) t1.talk(1.6); };
    L().pasca = () => { const k = halus(3.2, 4.4, t); if (kaleng.parent !== t1.object) t1.object.add(kaleng); kaleng.position.set(0, 1.02, .3 + .14 * k); for (const [sisi, x] of [['Right', -1], ['Left', 1]]) { raih(t1, sisi, [x * .13, 1.0, .26 + .14 * k], [x, -.7, -.3]); genggam(t1, sisi, [0, .1, 1], [-x, 0, 0], [.3, .35, .3, .2]); } if (t > 8) { pose(p, 'usap', halus(8, 8.8, t)); condongkan(p, .1); } };
    return [{ lama: 3.6, teks: T('beban-warga', 0), hitam: .5, dari: [-1.5, 1.8, 1.6], ke: [-1.25, 1.7, 1.35], lihat: [.7, 1.1, 0], fov: [54, 50], rasa: rasa([p, 'kaget', .7, t1], [t1, 'senyum', 1, p], ...l.map((o) => [o, 'senyum', .8, p])) }, { lama: 4, teks: T('beban-warga', 1), dari: [-.5, 1.6, .85], ke: [-.4, 1.52, .7], lihat: [.18, 1.06, 0], fov: [44, 39], ulang: true, rasa: rasa([t1, 'haru', 1, p]) }, muka(p, T('beban-warga', 2), 'haru', { lama: 4, wajah: [p, [-.36, .02, 1.1], [-.24, .02, .88]] })];
  }
  /** Ibu dan Sari datang ke kamar kos. Pemain membuka pintu lalu mundur ke kiri, supaya Ibu yang masuk tidak tertutup badannya. */
  function datang() {
    const K = keluarga?.(); if (!K) return []; const l = 3.6, d = 3.4, z = -d / 2, [s, g] = ruang(l, d, '#d9d2c0', '#c9b9a4', -9), i = salin(K.ibu, s), a = salin(K.sari, s), p = salin(hero, s), daun = isiKamar(g, l, d, 31), r = rantang(); L().jam = 18.6; L().gelapkan = false; s.traverse((o) => { if (o.isPointLight) o.decay = 1.1; });
    letak(p, .35, .75, PI); letak(i, .0, z - .55, 0); letak(a, .14, z - 1.05, 0); i.object.add(r); let t = 0, makan = false;
    const TIKAR = [.35, .5], DUDUK = [[p, .35, 1.12, PI], [i, -.2, .12, .75], [a, .92, .12, -.75]], jajar = { ...SIKAP.duduk, punggung: [.08, .1, .08, .05, .1, .12] }, dekat = { ...jajar, kiri: [.1, .09, .2], kanan: [-.1, .09, .2] };
    L().gerak = (dt) => {
      t += dt; if (makan) { for (const o of [p, i, a]) { o.move(0, 0); o.update(dt); } return; }
      if (t < 1.9) { if (ke(p, .3, -1.08, dt, .55) < .1) { p.move(0, 0); belokKe(p, PI, dt); } } else if (t < 3.9) { if (t < 2.3) { p.move(0, 0); belokKe(p, PI, dt); } else if (ke(p, -.72, -.3, dt, .5) < .1) { p.move(0, 0); belokKe(p, PI * .8, dt * 1.5); } } else { p.move(0, 0); belokKe(p, Math.atan2(i.position.x - p.position.x, i.position.z - p.position.z), dt); }
      daun.rotation.y = -1.62 * halus(2.2, 3.1, t); if (t > 3.2) { if (ke(i, -.02, -.72, dt, .45) < .08) { i.move(0, 0); belokKe(i, -.55, dt); } } else i.move(0, 0); if (t > 4.1) { if (a.position.z < -1.42) ke(a, .16, -1.2, dt, .5); else if (ke(a, .52, -1.02, dt, .42) < .1) { a.move(0, 0); belokKe(a, -.6, dt); } } else a.move(0, 0); for (const o of [p, i, a]) o.update(dt);
    };
    L().pasca = () => {
      if (makan) { for (const [o, x, y, h] of DUDUK) bersikap(o, o === p ? jajar : dekat, jajar, 0, [x, .01, y], h); return; }
      r.position.set(0, .8, .27); for (const [sisi, x] of [['Right', -1], ['Left', 1]]) { raih(i, sisi, [x * .115, .9, .25], [x, -.8, -.4]); genggam(i, sisi, [-x * .15, -.1, 1], [-x, .15, 0], [.35, .45, .4, .2]); } if (t > 1.9 && t < 2.9) pose(p, 'ulur', .8 * halus(1.9, 2.2, t) * (1 - halus(2.6, 2.9, t)));
    };
    const hidang = () => {
      makan = true; daun.rotation.y = 0; const [x, y] = TIKAR; taruh(g, new RoundedBoxGeometry(1.5, .012, 1.25, 2, .005), cat('#a8463a', { roughness: 1 }), x, .008, y); taruh(g, new RoundedBoxGeometry(1.36, .012, 1.11, 2, .005), cat('#d9c08a', { roughness: 1 }), x, .011, y); s.add(r); r.position.set(x + .02, .018, y + .02); r.scale.setScalar(.95);
      const putih = cat('#f3f1ea', { roughness: .25 }), nasi = cat('#fdfbf3', { roughness: 1 }), lauk = cat('#8a4a22', { roughness: .6 }), sayur = cat('#4f7f36', { roughness: .8 });
      for (const [a, b] of [[x, y + .3], [x - .27, y - .1], [x + .29, y - .1]]) { taruh(g, new THREE.CylinderGeometry(.115, .075, .02, 32), putih, a, .028, b); const n = taruh(g, new THREE.SphereGeometry(.055, 20, 10, 0, PI * 2, 0, PI / 2), nasi, a - .02, .036, b); n.scale.y = .65; const k = taruh(g, new RoundedBoxGeometry(.055, .022, .035, 3, .01), lauk, a + .05, .046, b + .015); k.rotation.y = .5; for (let q = 0; q < 5; q++) taruh(g, new THREE.SphereGeometry(.014, 8, 6), sayur, a + .03 + sin(q * 2.3) * .025, .042, b - .045 + cos(q * 3.1) * .014).scale.y = .6; }
      for (const [a, b] of [[x + .2, y + .27], [x - .33, y + .1], [x + .4, y + .1]]) taruh(g, new THREE.CylinderGeometry(.032, .027, .09, 20), cat('#cfe3e8', { transparent: true, opacity: .55, roughness: .1 }), a, .062, b);
    };
    return [{ lama: 3.0, teks: T('beban-datang', 0), hitam: .5, dari: [1.35, 1.6, 1.35], ke: [1.2, 1.55, 1.15], lihat: [-.05, 1.05, -.9], fov: [58, 54], rasa: rasa([p, 'cemas', .7, null]) }, { lama: 4.6, teks: T('beban-datang', 1), dari: [1.3, 1.5, .55], ke: [1.1, 1.45, .35], lihat: [-.1, 1.12, -.9], fov: [56, 50], ulang: true, rasa: rasa([i, 'haru', 1, p], [a, 'senang', 1, p], [p, 'haru', 1, i]) }, { lama: 4.4, teks: T('beban-datang', 2), dari: [.05, 1.5, -1.5], ke: [.12, 1.35, -1.3], lihat: [.33, .5, .5], fov: [58, 53], pudar: 1, mulai: hidang, rasa: rasa([i, 'senyum', 1, p], [a, 'senang', 1, p], [p, 'haru', 1, i]) }];
  }
  return { ajak, balok, pistol, buang, pulang, tagih, ancam, korban, setoran, wilayah, anak, khianat, pasar, dalam, atas, jualGang, rebut, sandal, sariPulang, pusara, kabar, tawaran, patungan, datang, rumahSakit: () => rumahSakit('gelap-rumahsakit', 'haru'), jenguk: () => rumahSakit('beban-jenguk', 'senyum') };
}
