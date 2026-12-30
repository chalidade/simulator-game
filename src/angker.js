import * as THREE from 'three';
import { ADEGAN, ANGKER, TERIAK, angkerTerbuka, diRumah, diajakSri, ketemuBroto, papanRumah, ukurTakut } from './angker-data.js';
import { FONT, board } from './bahan.js';
import { teras } from './gedung-data.js';
import { ambilGlb } from './loader.js';
import { bungkuk, pose, raih } from './people.js';
import { rasakan, tatap } from './peran.js';

const { hypot, atan2, sin, cos, min, max, PI } = Math, belok = (a, b) => atan2(sin(b - a), cos(b - a));
const HANTU = ['suster', 'tuyul', 'genderuwo'], V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Misi "Surat di rumah kosong". Dipanggil dari misi.js, dan memakai alat-alatnya. siapkanPemeran(id): unduh pemerannya, sekali saja. */
export function buatAngker({ scene, adegan, sekitar, kini, mulai, bubar, usai, taruh, sembunyikan, gerak, hadap, ajakMisi, hero, warga, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, siapkanPemeran }) {
  const H = hero.position, D = ANGKER.lantai, jarak = (p) => hypot(p.x - H.x, p.z - H.z), ke = ([x, z]) => hypot(x - H.x, z - H.z), dekat = (r) => ke(ANGKER.di) < r;
  let siaga = false, papan = null, tulisan = '', koper = null, suara = null, tangis = 0, unduh = null;
  /** Lantai rumahnya lebih tinggi dari halaman. */
  const pijak = (p) => { p.position.y = teras(p.position.x, p.position.z, D); };
  const diam = (p, dt) => { p.move(0, 0); p.update(dt); pijak(p); };
  const letakkan = (id, [x, z], h) => { const p = taruh(id, x, z, h); p.position.set(x, 0, z); pijak(p); p.update(0); return p; };
  const siapkan = () => (unduh ??= Promise.all([siapkanPemeran('sri'), siapkanPemeran('broto'), ...hari().s.hantu ? HANTU.map(siapkanPemeran) : [], muatKoper()]).finally(() => { unduh = null; }));
  const adaHantu = () => hari().s.hantu && HANTU.every((id) => warga[id]);

  // ---- papan di depan, koper, dan pengeras suara ----------------------------------------------------------------
  function pasangPapan() {
    const [a, b, warna] = papanRumah(hari()); if (tulisan === a) return; tulisan = a; if (papan) { papan.removeFromParent(); papan.geometry.dispose(); papan.material.map.dispose(); papan.material.dispose(); }
    papan = board(1.9, .8, (g, w, h) => { g.fillStyle = '#efe9d8'; g.fillRect(0, 0, w, h); g.fillStyle = warna; g.fillRect(0, 0, w, h * .62); g.fillStyle = '#fff'; g.font = `${h * .36}px ${FONT}`; g.fillText(a, w / 2, h * .33, w * .92); g.fillStyle = '#33302a'; g.font = `700 ${h * .17}px sans-serif`; g.fillText(b, w / 2, h * .81, w * .92); }, 200);
    papan.position.set(ANGKER.gerbang[1] + 1.9, .95, ANGKER.lahan[3] + .03); scene.add(papan);
  }
  async function muatKoper() {
    if (koper) return; const { scene: isi } = await ambilGlb('tanaman/koper-lawas.glb').catch(() => ({ scene: new THREE.Mesh(new THREE.BoxGeometry(.7, .24, .45).translate(0, .12, 0), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: .8 })) }));
    if (koper) return; koper = new THREE.Group(); isi.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); koper.add(isi); koper.position.set(ANGKER.koper[0], D, ANGKER.koper[1]); koper.rotation.y = PI / 2; koper.visible = false; scene.add(koper);
    suara = new THREE.Group(); const badan = new THREE.Mesh(new THREE.BoxGeometry(.2, .28, .16), new THREE.MeshStandardMaterial({ color: '#17181a', roughness: .5 })), corong = new THREE.Mesh(new THREE.CylinderGeometry(.07, .05, .02, 20).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#4a4d52', roughness: .35, metalness: .5 })), nyala = new THREE.Mesh(new THREE.SphereGeometry(.01, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b30' }));
    badan.position.y = .14; badan.castShadow = true; corong.position.set(0, .12, .085); nyala.position.set(.06, .24, .083); suara.add(badan, corong, nyala); suara.nyala = nyala; suara.position.set(ANGKER.koper[0] - .55, D, ANGKER.koper[1] + .3); suara.rotation.y = PI / 2; suara.visible = false; scene.add(suara);
  }

  // ---- mulai, langkah, selesai -------------------------------------------------------------------------------------
  function siap() {
    if (naik()) turun(); const ada = adaHantu(), m = { id: 'angker', tahap: 'kunci', t: 0, n: 0, hantu: ada, orang: ['sri', 'broto', 'gondrong', ...ada ? HANTU : []], jejak: [], takut: 0, puncak: 0, tawa: 1, kena: 0 };
    for (const id of m.orang) if (id !== 'sri') sembunyikan(id); letakkan('sri', diRumah(1.2, 6.4), 0); koper.visible = suara.visible = true; suara.nyala.visible = true; mulai(m); if (ada) intip(m); spanduk(ANGKER.nama, ada ? 'Ikuti suara tawanya' : 'Cari kunci di halaman', true);
  }
  /** Tuyulnya mengintip dari tempat sembunyi berikutnya. */
  function intip(m) { const di = ANGKER.sembunyi[m.n]; letakkan('tuyul', di, atan2(H.x - di[0], H.z - di[1])); m.tawa = .4; }
  function dapatKunci(m) { m.jeda = true; adegan(m.hantu ? kunci() : kunciBiasa()).then(() => { if (kini() !== m) return; m.jeda = false; if (m.hantu) sembunyikan('tuyul'); m.tahap = 'pintu'; kabar('Kamu mendapat kunci koper. Masuk ke rumah lewat pintu depan', 'baik'); }); }
  /** Yang berjaga di dalam: suster ngesot, atau orang suruhan Broto kalau hantunya dimatikan. */
  const penjaga = (m) => warga[m.hantu ? 'suster' : 'gondrong'];
  function jaga(m) { letakkan(m.hantu ? 'suster' : 'gondrong', ANGKER.rute[0], 0); m.i = 1; m.mode = 'rayap'; m.ganti = 1.8; m.arah = null; m.takut = m.puncak = 0; }
  function masuk(m) { m.jeda = true; jaga(m); adegan(masuki(m)).then(() => { if (kini() !== m) return; m.jeda = false; m.tahap = 'dalam'; m.t = 0; spanduk('Jangan bersuara', 'Berhenti berjalan waktu dia mendengarkan', true); }); }
  function ketahuan(m) {
    m.jeda = true; m.kena++; m.puncak = 0; hero.move(0, 0); hari().lelah(6); play.geram();
    adegan(terkejut(m)).then(() => kini() === m && gelap('', 500, () => { H.set(ANGKER.teras[0], 0, ANGKER.teras[1]); hero.heading = PI; arahKamera(0); jaga(m); })).then(() => { if (kini() !== m) return; m.jeda = false; m.tahap = 'pintu'; m.pernah = true; kabar(m.hantu ? 'Kamu lari keluar karena takut. Kopernya masih di dalam' : 'Kamu didorong keluar. Kopernya masih di dalam', 'buruk'); });
  }
  function dalam(m, dt) {
    const p = penjaga(m), d = jarak(p.position); m.ganti -= dt;
    if (m.mode === 'rayap') {
      // sesudah mendengar sesuatu dia ke sana dulu, baru kembali berkeliling
      const [x, z] = m.arah ?? ANGKER.rute[m.i], jauh = hypot(x - p.position.x, z - p.position.z); gerak(p, x, z, m.hantu ? 1 : .3, dt); if (m.hantu) p.move((x - p.position.x) / (jauh || 1), (z - p.position.z) / (jauh || 1), true); pijak(p);
      if (jauh < .6) { if (m.arah) m.arah = null; else m.i = (m.i + 1) % ANGKER.rute.length; } if (m.ganti < 0) { m.mode = 'dengar'; m.ganti = max(1.6, ANGKER.dengar - m.kena * .3); play.bisik(); if (!m.hantu) celetuk('preman', TERIAK.jaga); }
    } else { diam(p, dt); if (m.arah) hadap(p, ...m.arah, dt, 4); if (m.ganti < 0) { m.mode = 'rayap'; m.ganti = ANGKER.merayap + m.kena; } }
    const mendengar = m.mode === 'dengar' && m.ganti < max(1.6, ANGKER.dengar - m.kena * .3) - ANGKER.sela, lama = m.takut; m.takut = ukurTakut(m.takut, dt, { mendengar, laju: hero.speed, jarak: d }); m.puncak = m.takut; if (m.takut > lama) m.arah = [H.x, H.z]; if (m.takut >= 1) ketahuan(m);
  }
  function bukaKoper(m) {
    m.jeda = true; m.puncak = 0; m.takut = 0; sembunyikan(m.hantu ? 'suster' : 'gondrong');
    adegan([...isiKoper(), ...m.hantu ? besar() : []]).then(() => { if (kini() !== m) return; m.jeda = false; m.tahap = 'keluar'; m.t = 0; if (m.hantu) sembunyikan('genderuwo'); kabar('Kamu mendapat surat tanahnya. Bawa ke Mbak Sri di gerbang', 'baik'); });
  }
  function cegat(m) {
    m.jeda = true; m.tahap = 'bicara'; const b = letakkan('broto', diRumah(-.5, 5), PI), k = letakkan('gondrong', diRumah(-1.25, 4.5), PI), s = letakkan('sri', diRumah(1.3, 5.6), PI); H.set(...[diRumah(0, 3.3)].flatMap(([x, z]) => [x, 0, z])); hero.heading = 0; arahKamera(PI); for (const p of [b, k, s]) p.update(0);
    adegan(datang()).then(() => { if (kini() === m) ajakMisi(ketemuBroto(hari(), (isi) => { m.isi = isi; }), 'broto', () => { if (kini() === m) akhiri(m); }); });
  }
  async function akhiri(m) { const hasil = hari().s.misi.angker; await gelap('', 500, () => tataAkhir(m, hasil)); if (kini() === m) await usai(`Misi selesai: ${ANGKER.nama}`, m.isi, penutup(m, hasil)); }
  function tataAkhir(m, hasil) {
    m.tahap = 'bicara'; koper.visible = suara.visible = false; pasangPapan(); letakkan('sri', diRumah(.55, 6.6), -PI / 2); H.set(...[diRumah(-.6, 6.6)].flatMap(([x, z]) => [x, 0, z])); hero.heading = PI / 2; arahKamera(PI); sembunyikan('gondrong');
    if (hasil === 'lapor') { if (!m.orang.includes('rt')) m.orang.push('rt'); letakkan('rt', diRumah(3.1, 6.5), .5); }
    if (hasil === 'serah') sembunyikan('broto'); else if (hasil === 'tipu') letakkan('broto', diRumah(5.6, 7.1), PI / 2); else letakkan('broto', diRumah(hasil === 'jual' ? 0 : 2.6, 7.7), PI);
  }

  // ---- adegan --------------------------------------------------------------------------------------------------------
  const wajah = (p, teks, lama, rasa, lain) => ({ cahaya: 2.2, lama, teks, lagu: .6, get wajah() { return [p(), [.34, .02, 1.05], [.25, .02, .82]]; }, rasa: () => rasa(p()), ...lain }), S = () => warga.sri, B = () => warga.broto;
  const titik = (a, v, y) => { const [x, z] = diRumah(a, v); return [x, y, z]; }, hidup = (...id) => (t, dt) => { for (const n of id) if (warga[n]?.object.visible) diam(warga[n], dt); };
  const buka = () => [
    { lama: 5, teks: ADEGAN.buka[0], cahaya: 2.3, lagu: .5, hitam: .6, dari: titik(4.4, 11, 3.6), ke: titik(3, 9.6, 3.2), lihat: titik(0, 3.2, 2.8), fokus: titik(0, 0, 2.6), buka: .001, fov: [62, 56], rasa: () => [[S(), 'sedih', .7, V(...titik(0, 0, 3))]], tiap: hidup('sri') },
    wajah(S, ADEGAN.buka[1], 5, (p) => [[p, 'cemas', .9, hero]], { hening: 1, tiap: hidup('sri'), saat: [[1.4, () => play.tangis()]] }),
  ];
  /** Tuyulnya meletakkan kunci lalu hilang. */
  function kunci() {
    const di = ANGKER.sembunyi[2], p = letakkan('tuyul', di, 0), benda = new THREE.Mesh(new THREE.TorusGeometry(.035, .008, 8, 20), new THREE.MeshStandardMaterial({ color: '#d8b04a', metalness: .8, roughness: .3 })); H.set(di[0] + .3, 0, di[1] + 2); hero.heading = atan2(di[0] - H.x, di[1] - H.z); p.heading = hero.heading + PI;
    const taruhKunci = () => { benda.position.set(di[0] + .16, .05, di[1] + .42); benda.rotation.x = PI / 2; scene.add(benda); }, buang = () => { benda.removeFromParent(); benda.geometry.dispose(); benda.material.dispose(); };
    return [
      { lama: 4, teks: ADEGAN.kunci[0], cahaya: 2.6, dari: () => sekitar(p, 1.7, .5, .75)(), ke: () => sekitar(p, 1.25, .35, .62)(), lihat: [di[0], .42, di[1]], fov: [42, 36], mulai: () => play.tawa(), saat: [[1.6, taruhKunci]], tiap: hidup('tuyul') },
      { lama: 3.6, teks: ADEGAN.kunci[1], cahaya: 2.4, dari: [H.x + .7, 1.6, H.z + 1], ke: [H.x + .85, 1.5, H.z + .9], lihat: [di[0], .5, di[1]], fov: [48, 44], mulai: () => p.wave(), tiap: hidup('tuyul'), saat: [[2.4, () => { p.object.visible = false; play.tawa(); }]], akhir: buang },
    ];
  }
  const kunciBiasa = () => [{ lama: 3, teks: ADEGAN.kunciBiasa[0], cahaya: 2.3, dari: () => sekitar(hero, 2, .9, 1.3)(), ke: () => sekitar(hero, 1.7, .7, 1.1)(), lihat: () => [H.x, .7, H.z], fov: [48, 42], tiap: () => bungkuk(hero, .8), akhir: () => bungkuk(hero, 0) }];
  function masuki(m) {
    const T = m.hantu ? ADEGAN.masuk : ADEGAN.masukBiasa, p = penjaga(m), rendah = m.hantu ? .5 : 1.4; H.set(...[diRumah(0, -.75)].flatMap(([x, z]) => [x, D, z])); hero.heading = PI; arahKamera(0); const lihat = () => [p.position.x, D + rendah, p.position.z];
    return [
      { lama: 3.6, teks: T[0], cahaya: 2.2, hitam: .5, dari: titik(-.8, -3.6, 1.75), ke: titik(-.55, -2.9, 1.8), lihat: titik(0, -.7, 1.95), fov: [46, 40], rasa: () => [[hero, 'cemas', .9, V(...titik(-1, -7, 1.2))]], saat: [[.5, () => play.tangis()]], tiap: hidup(m.hantu ? 'suster' : 'gondrong') },
      { lama: 4.6, teks: T[1], cahaya: 2.5, dari: titik(.5, -4.1, 1.3), ke: titik(.15, -4.9, 1.05), lihat, fov: [46, 38], buka: .003, tiap(t, dt) { const [x, z] = diRumah(-.3, -5.6); if (m.hantu) p.move((x - p.position.x) * .7, (z - p.position.z) * .7, true); else p.move(0, 0); p.update(dt); pijak(p); }, saat: [[.4, () => play.bisik()], [2.6, () => play.degup()]] },
      { lama: 4, teks: T[2], cahaya: 2.2, dari: titik(.95, -1.5, 2.1), ke: titik(.8, -1.8, 1.95), lihat, fov: [52, 46], tiap: hidup(m.hantu ? 'suster' : 'gondrong') },
    ];
  }
  function terkejut(m) {
    const p = penjaga(m), a = hero.heading; if (!m.hantu) return [{ lama: 2.4, teks: ADEGAN.kenaBiasa[0], cahaya: 2.3, dari: () => sekitar(hero, 2.1, 1.3, D + 1.5)(), lihat: () => [H.x, D + 1.35, H.z], fov: [50, 46], mulai() { p.position.set(H.x + sin(a) * .85, D, H.z + cos(a) * .85); p.heading = a + PI; play.bentur(); }, rasa: () => [[hero, 'kaget', 1, p]], tiap: hidup('gondrong') }];
    return [
      { lama: 1.6, teks: ADEGAN.kena[0], cahaya: 2.8, buka: .002, mulai() { p.position.set(H.x + sin(a) * .9, D, H.z + cos(a) * .9); p.heading = a + PI; play.jerit(); }, dari: () => sekitar(p, 1.3, .1, D + .75)(), ke: () => sekitar(p, .62, .03, D + .62)(), lihat: () => sekitar(p, .12, 0, D + .55)(), fov: [46, 34], tiap: hidup('suster') },
      { lama: 1.2, cahaya: 2.2, get wajah() { return [hero, [.2, .02, .95], [.16, .02, .8]]; }, rasa: () => [[hero, 'kaget', 1, null]], mulai: () => play.degup(), pudar: .4 },
    ];
  }
  function isiKoper() {
    const T = ADEGAN.koper, [x, z] = ANGKER.koper; H.set(x + .8, D, z + .1); hero.heading = -PI / 2; let k = 0; const surat = lembaran(.21, .3), lepas = () => surat.removeFromParent();
    return [
      { lama: 4.4, teks: T[0], cahaya: 1.5, dari: [x + .1, D + 1.35, z + 2.35], ke: [x + .15, D + 1.2, z + 2.1], lihat: [x + .4, D + .72, z], fov: [60, 54], tiap(t, dt) { k = min(1, k + dt * 1.2); bungkuk(hero, k * .85); if (k > .5) for (const [sisi, a] of [['Right', -.15], ['Left', .15]]) raih(hero, sisi, [a, .66, .62]); if (k > .9 && !surat.parent) { hero.object.add(surat); surat.position.set(0, .68, .66); surat.rotation.set(.8, PI, 0); } }, akhir: lepas },
      { lama: 4.4, teks: T[1], cahaya: 1.8, dari: [x + .9, D + .75, z + .75], ke: [x + .45, D + .5, z + .55], lihat: [suara.position.x, D + .15, suara.position.z], fov: [40, 32], saat: [[.3, () => play.tangis()], [3.8, () => { suara.nyala.visible = false; }]], tiap: () => bungkuk(hero, .85) },
      { lama: 4, teks: T[2], cahaya: 2.2, mulai: () => bungkuk(hero, 0), get wajah() { return [hero, [.32, .02, 1], [.24, .02, .8]]; }, rasa: () => [[hero, 'kecut', .8, V(x + .4, D + 1, z)]], akhir: () => bungkuk(hero, 0) },
    ];
  }
  /** Kertas dalam plastik, dipegang orang. gambar(c, l, t): isinya. */
  function lembaran(l, t, gambar = (c, w, h) => { c.fillStyle = '#efe6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4a34'; for (let i = 0; i < 11; i++) c.fillRect(w * .14, h * (.12 + i * .066), w * (i % 4 === 3 ? .4 : .7), h * .014); c.fillStyle = '#2f6b45'; c.fillRect(w * .1, h * .04, w * .8, h * .03); }) {
    const o = board(l, t, gambar, 1800); o.material.side = THREE.DoubleSide; o.material.color.set('#b8b0a2'); Object.assign(o.material, { emissive: new THREE.Color('#8a8070'), emissiveMap: o.material.map, emissiveIntensity: .7 });      // malamnya gelap, tulisannya tetap terbaca
    const plastik = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.12, t * 1.1), new THREE.MeshStandardMaterial({ color: '#dfeaf0', transparent: true, opacity: .28, roughness: .1, side: THREE.DoubleSide, depthWrite: false })); plastik.position.z = .004; o.add(plastik); return o;
  }
  /** Foto Nenek waktu muda, berbaju dan bertopi perawat seperti yang merayap di dalam rumah. */
  const fotoNenek = (c, w, h) => { const bulat = (x, y, a, b, warna) => { c.fillStyle = warna; c.beginPath(); c.ellipse(w * x, h * y, w * a, h * b, 0, 0, 7); c.fill(); }; c.fillStyle = '#f3ead2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b59b72'; c.fillRect(w * .07, h * .05, w * .86, h * .86); bulat(.5, .47, .2, .22, '#3b2a1c'); c.fillStyle = '#e9dfc8'; c.beginPath(); c.moveTo(w * .16, h * .91); c.quadraticCurveTo(w * .2, h * .68, w * .42, h * .66); c.lineTo(w * .58, h * .66); c.quadraticCurveTo(w * .8, h * .68, w * .84, h * .91); c.fill(); c.fillStyle = '#cfa67c'; c.fillRect(w * .44, h * .56, w * .12, h * .13); bulat(.5, .46, .14, .155, '#dcb58b'); for (const e of [-1, 1]) { bulat(.5 + e * .055, .45, .018, .01, '#2a1c12'); c.fillStyle = '#4a3524'; c.fillRect(w * (.5 + e * .055 - .03), h * .42, w * .06, h * .008); } c.strokeStyle = '#8d4a3a'; c.lineWidth = h * .009; c.beginPath(); c.arc(w * .5, h * .505, w * .045, .3, Math.PI - .3); c.stroke(); c.fillStyle = '#f6f0e0'; c.beginPath(); c.moveTo(w * .33, h * .345); c.lineTo(w * .29, h * .22); c.lineTo(w * .71, h * .22); c.lineTo(w * .67, h * .345); c.fill(); bulat(.5, .285, .03, .02, '#7d2f28'); };
  /** Genderuwo berdiri di antara pemain dan pintu, lalu menyingkir. */
  function besar() {
    const T = ADEGAN.besar, p = warga.genderuwo, [x, z] = diRumah(.1, -5.6), arah = V(x, D + 1.7, z), siapkanDia = () => { letakkan('genderuwo', [x, z], atan2(H.x - x, H.z - z)); };
    return [
      { lama: 3.4, teks: T[0], cahaya: 2.1, mulai: () => { play.geram(); }, get wajah() { return [hero, [-.3, .02, 1], [-.22, .02, .85]]; }, rasa: () => [[hero, 'cemas', 1, null]], saat: [[2, () => { siapkanDia(); play.degup(); }]] },
      { lama: 4.6, teks: T[1], cahaya: 2.4, buka: .003, mulai() { siapkanDia(); hero.heading = atan2(x - H.x, z - H.z); }, dari: () => sekitar(p, 3.4, -.7, D + .7)(), ke: () => sekitar(p, 2.5, -.5, D + 1)(), lihat: [x, D + 1.35, z], fov: [50, 42], tiap: hidup('genderuwo'), saat: [[.5, () => play.geram()]] },
      { lama: 3.4, teks: T[2], cahaya: 3, dari: () => sekitar(hero, -1.1, .5, D + 1.9)(), lihat: [x, D + 1.3, z], fov: [54, 50], rasa: () => [[hero, 'kaget', .6, arah]], pudar: .5, mulai() { siapkanDia(); if (warga.suster) warga.suster.object.visible = false; }, tiap(t, dt) { const [a, b] = diRumah(2, -6.6); p.move((a - p.position.x) * .5, (b - p.position.z) * .5); p.update(dt); pijak(p); } },
    ];
  }
  const datang = () => [
    { lama: 3.4, teks: ADEGAN.broto[0], cahaya: 2.2, hitam: .4, dari: titik(.7, 1.6, 2.5), ke: titik(.6, 2, 2.3), lihat: titik(-.6, 5.2, 1.2), fov: [52, 46], tiap: hidup('broto', 'gondrong', 'sri') },
    wajah(B, ADEGAN.broto[1], 4.6, (p) => [[p, 'senyum', .9, hero]], { tiap: hidup('broto', 'gondrong', 'sri') }),
  ];
  function penutup(m, hasil) {
    let foto = null;
    const semua = hidup('sri', 'broto', 'genderuwo'), sri = (teks, rasa, lain) => wajah(S, teks, 4.6, (p) => [[p, rasa, .9, hero]], { tiap: semua, ...lain }), rumah = (teks, lain) => ({ lama: 4.6, teks, cahaya: 2.3, lagu: .7, dari: titik(1.1, 6.2, 1.9), ke: titik(.7, 4.9, 1.75), lihat: titik(0, 1.4, 1.5), fov: [54, 48], tiap: semua, ...lain });
    if (hasil === 'serah') return [sri(ADEGAN.serah[0], 'haru', { hitam: .5 }), { lama: 4.6, teks: ADEGAN.serah[1], cahaya: 3, lagu: .7, mulai() { foto = lembaran(.17, .23, fotoNenek); S().object.add(foto); foto.position.set(0, 1.08, .36); foto.rotation.set(.75, PI, 0); }, dari: () => sekitar(S(), -.16, -.2, 1.62)(), ke: () => sekitar(S(), -.02, -.12, 1.52)(), lihat: () => sekitar(S(), .4, 0, 1.09)(), fov: [40, 34], tiap: semua, sesudah() { pose(S(), 'buku'); }, akhir: () => foto.removeFromParent() }, ...m.hantu ? [rumah(ADEGAN.sama, { pudar: 1, mulai() { letakkan('suster', diRumah(0, 1.1), 0); }, tiap: hidup('sri', 'suster'), saat: [[3.2, () => { warga.suster.object.visible = false; }]] })] : []];
    if (hasil === 'lapor') return [{ lama: 4.8, teks: ADEGAN.lapor[0], cahaya: 2.2, lagu: .6, hitam: .5, dari: titik(-1.6, 9.9, 1.7), ke: titik(-1, 9.4, 1.65), lihat: titik(1.9, 7, 1.2), fov: [56, 50], mulai() { hadap(warga.rt, ...diRumah(1.6, 9), 1, 99); suara.visible = suara.nyala.visible = true; }, akhir() { suara.visible = false; }, sesudah() { const h = warga.rt.heading; suara.position.set(warga.rt.position.x + sin(h) * .36, 1.0, warga.rt.position.z + cos(h) * .36); suara.rotation.y = h; }, saat: [[1.2, () => play.tangis()]], rasa: () => [[B(), 'cemas', 1, null], [S(), 'kecut', .8, B()]], tiap(t, dt) { semua(t, dt); diam(warga.rt, dt); pose(warga.rt, 'buku'); } }, sri(ADEGAN.lapor[1], 'tahan', { pudar: 1, saat: [[2.6, () => rasakan(S(), 'haru')]] })];
    if (hasil === 'jual') return [wajah(B, ADEGAN.jual[0], 4, (p) => [[p, 'senang', .9, hero]], { hitam: .5, tiap: semua }), sri(ADEGAN.jual[1], 'sedih', { pudar: 1.2, hening: 1.6, saat: [[2.4, () => { rasakan(S(), 'tahan'); tatap(S(), null); }]] })];
    // Broto membuka mapnya di jalan
    const map = new THREE.Mesh(new THREE.BoxGeometry(.32, .015, .24), new THREE.MeshStandardMaterial({ color: '#c79a4e', roughness: .8 })), b = B(), T = m.hantu ? ADEGAN.tipu : ADEGAN.tipuBiasa; let k = 0;
    return [
      { lama: 4, teks: T[0], cahaya: 2.2, hitam: .5, pusat: [b.position.x, 0, b.position.z], mulai() { map.position.set(b.position.x + .36, 1.12, b.position.z); map.rotation.z = -.12; const isi = lembaran(.29, .21, (c, w, h) => { c.fillStyle = '#d9d2bf'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2824'; c.fillRect(w * .06, h * .08, w * .88, h * .12); c.fillStyle = '#77716a'; c.fillRect(w * .06, h * .27, w * .4, h * .34); for (let i = 0; i < 9; i++) { c.fillRect(w * .52, h * (.27 + i * .075), w * .42, h * .025); if (i > 4) c.fillRect(w * .06, h * (.27 + i * .075), w * .4, h * .025); } }); isi.children[0].visible = false; isi.rotation.x = -PI / 2; isi.position.y = .01; map.add(isi); scene.add(map); }, dari: () => sekitar(b, 1.9, -.9, 2.15)(), ke: () => sekitar(b, 1.5, -.7, 2.0)(), lihat: () => [b.position.x + .12, 1.25, b.position.z], fov: [46, 40], rasa: () => [[b, 'kaget', .8, map.position]], tiap(t, dt) { semua(t, dt); pose(b, 'buku'); }, akhir: () => map.removeFromParent() },
      m.hantu ? { lama: 4.6, teks: T[1], cahaya: 3.6, buka: .003, pusat: [b.position.x, 0, b.position.z], mulai() { letakkan('genderuwo', [b.position.x - 1.7, b.position.z - .2], PI / 2); play.geram(); }, dari: () => [b.position.x + 1.3, 1.35, b.position.z + 3.3], lihat: () => [b.position.x - .8, 1.35, b.position.z], fov: [44, 38], rasa: () => [[b, 'kaget', 1, warga.genderuwo]], saat: [[1.8, () => { b.heading = -PI / 2; }], [2.5, () => play.jerit()]], tiap(t, dt) { if (t > 2.8) { k = 1; b.move(1, 0, true); b.update(dt); b.position.y = 0; } else diam(b, dt); diam(warga.genderuwo, dt); }, akhir() { b.move(0, 0); sembunyikan('broto'); sembunyikan('genderuwo'); } } : wajah(B, T[1], 3.4, (p) => [[p, 'kecut', 1, null]], { pusat: [b.position.x, 0, b.position.z], tiap: semua, akhir: () => sembunyikan('broto') }),
      sri(T[2], 'senyum', { pudar: 1 }),
    ];
  }

  return {
    /** Mbak Sri berdiri di gerbang selama masih menunggu teman. */
    napas(dt) {
      if (dekat(70)) pasangPapan(); if (papan) papan.visible = dekat(70); const mau = angkerTerbuka(hari()) && dekat(55); if (mau && (!warga.sri || !koper)) siapkan();
      if (mau && !siaga && warga.sri && koper && !naik()?.masuk) { siaga = true; letakkan('sri', diRumah(1.2, 6.4), 0); } else if (!mau && siaga) { siaga = false; sembunyikan('sri'); }
      if (siaga && dekat(30)) { diam(warga.sri, dt); if (dekat(6)) hadap(warga.sri, H.x, H.z, dt, 3); }
    },
    tawaran() { let hasil = null; return siaga && dekat(ANGKER.jauh) ? { aksi: 'Bicara dengan Mbak Sri', siapa: 'sri', adegan: async () => { const s = hari().s; if (s.misi.tonton.angker) return; s.misi.tonton.angker = true; await adegan(buka()); }, node: () => diajakSri(hari(), (c) => { hasil = c; }), beres: async () => { if (hasil === 'tolak') return pasangPapan(); if (hasil !== 'masuk') return; await Promise.race([siapkan(), new Promise((r) => setTimeout(r, 6000))]); siaga = false; siap(); } } : null; },
    mulai: async () => { await siapkan(); siap(); },
    coba: { tahap(n) { const m = kini(); m.jeda = false; if (n === 'dalam') { jaga(m); H.set(...[diRumah(0, -.8)].flatMap(([x, z]) => [x, D, z])); } m.tahap = n; m.t = 0; }, cegat: () => cegat(kini()), penutup(h) { const m = kini(); tataAkhir(m, h); return adegan(penutup(m, h)); }, adegan: (n) => adegan({ buka, kunci, masuki: () => (jaga(kini()), masuki(kini())), terkejut: () => (jaga(kini()), terkejut(kini())), isiKoper, besar, datang }[n]()) },
    update(m, dt) {
      if (warga.sri.object.visible && ke(ANGKER.di) < 40) { diam(warga.sri, dt); if (jarak(warga.sri.position) < 6) hadap(warga.sri, H.x, H.z, dt, 3); } if (m.jeda) { hero.move(0, 0); return; }
      if (ke(diRumah(0, 0)) > ANGKER.batas) { bubar(); hari().s.misi.angkerLagi = hari().s.hari + 1; kabar('Kamu pergi dari rumah kosong. Mbak Sri menunggu lagi lain malam', 'buruk'); return; }
      const [lx, lz] = [H.x - ANGKER.pintu[0], H.z - ANGKER.pintu[1]], didalam = lz < -.5 && lz > -8.5 && Math.abs(lx) < 5.5;
      if (['kunci', 'pintu', 'dalam'].includes(m.tahap) && (tangis -= dt) < 0) { tangis = 9 + Math.random() * 5; if (m.tahap !== 'kunci' || ke(diRumah(0, -4)) < 9) play.tangis(didalam ? 1 : .4); }
      if (m.tahap === 'kunci') {
        const di = ANGKER.sembunyi[m.n], d = ke(di); if (!m.hantu) return; diam(warga.tuyul, dt); hadap(warga.tuyul, H.x, H.z, dt, 5); if ((m.tawa -= dt) < 0) { m.tawa = 4 + Math.random() * 2; if (d < 30) { play.tawa(max(.25, 1 - d / 26)); if (d < 12) celetuk('tuyul', TERIAK.tawa[m.n]); } }
        if (d < 2.3) { if (m.n < 2) { play.tawa(); warga.tuyul.object.visible = false; m.n++; intip(m); kabar(m.n === 1 ? 'Dia hilang. Suara tawanya sekarang dari belakang rumah' : 'Dia hilang lagi. Suara tawanya sekarang dari sisi barat'); } else dapatKunci(m); } return;
      }
      if (m.tahap === 'pintu') { if (didalam) { if (m.pernah) { m.tahap = 'dalam'; m.t = 0; } else masuk(m); } else if (m.pernah) diam(penjaga(m), dt); return; }
      if (m.tahap === 'dalam') return dalam(m, dt); if (m.tahap === 'keluar' && lz > 2.2 && Math.abs(lx) < 9) cegat(m);
    },
    diam() {},
    pilihan(m) {
      if (m.jeda) return null; if (m.tahap === 'kunci' && !m.hantu && ke(ANGKER.sembunyi[m.n]) < 2) return { aksi: 'Cari di sini', langsung: () => { if (m.n < 2) { kabar(TERIAK.kosong[m.n]); m.n++; } else dapatKunci(m); } };
      return m.tahap === 'dalam' && ke(ANGKER.koper) < 1.5 ? { aksi: 'Buka koper Nenek', langsung: () => bukaKoper(m) } : null;
    },
    /** Senter ponsel pemain: { x, y, z, h }, atau null. */
    senter: () => (kini()?.id === 'angker' && kini().tahap !== 'bicara' ? { x: H.x, y: H.y, z: H.z, h: hero.heading, senter: true } : null),
    sasaran(m) { if (m.jeda) return []; const di = ([x, z], y) => V(x, y, z); return m.tahap === 'kunci' ? [[m.hantu ? 'Suara tawa' : 'Cari kunci', di(ANGKER.sembunyi[m.n], 0), 1.3]] : m.tahap === 'pintu' ? [['Pintu depan', di(ANGKER.pintu, D), 2.4]] : m.tahap === 'dalam' ? [['Koper Nenek', di(ANGKER.koper, D), 1]] : m.tahap === 'keluar' ? [['Mbak Sri', warga.sri.position, 1.95]] : []; },
    layar(m) {
      if (m.jeda || m.tahap === 'bicara') return { tugas: '', bar: null }; if (m.tahap === 'kunci') return { tugas: m.hantu ? 'Ikuti suara tawa di halaman' : 'Cari kunci koper di halaman', bar: null }; if (m.tahap === 'pintu') return { tugas: 'Masuk ke rumah lewat pintu depan', bar: null }; if (m.tahap === 'keluar') return { tugas: 'Bawa suratnya ke Mbak Sri di gerbang', bar: null };
      const dengar = m.mode === 'dengar'; return { tugas: dengar ? 'Berhenti! Dia sedang mendengarkan' : 'Jalan pelan ke koper di ruang belakang', bar: [m.hantu ? 'Takut' : 'Curiga', m.takut, dengar || m.takut > .5] };
    },
    selesai() { siaga = false; bungkuk(hero, 0); if (koper) koper.visible = suara.visible = false; pasangPapan(); },
  };
}
