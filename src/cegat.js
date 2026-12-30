import { ATUR, MOTOR_JALAN, PENGENDARA_JALAN, RAMPASAN, SOPIR_JALAN, mobilJalan, motorJalan } from './data.js';
import { Motor } from './motor.js';
import { condongkan, pose } from './people.js';
import { antara, antaraSudut, lunak } from './pentas.js';
import { rasakan } from './peran.js';
import { tinggi } from './peta.js';

const { sin, cos, atan2, hypot, max, abs, PI } = Math, layar = (t) => ['layar', t], KIRI = PI / 2;
/** Jarak titik (x, z) dari badan mobil c. */
export function jarakBadan(c, x, z) { const dx = x - c.x, dz = z - c.z, s = sin(c.h), k = cos(c.h); return hypot(max(0, abs(dx * s + dz * k) - c.l / 2), max(0, abs(dx * k - dz * s) - c.w / 2)); }
/** Titik (x, z) dilihat dari kendaraan c: [berapa meter ke kiri, berapa meter di depannya]. */
export const dariKendaraan = (c, x, z) => { const dx = x - c.x, dz = z - c.z; return [dx * cos(c.h) - dz * sin(c.h), dx * sin(c.h) + dz * cos(c.h)]; };
/** Kendaraan c bisa dihadang dari (x, z)? Yang berhenti dari sisi mana saja, yang jalan hanya oleh orang yang sudah berdiri di depan atau di sampingnya. */
export function bisaDihadang(c, x, z) { if (c.v < .5) return jarakBadan(c, x, z) < 1.15; const [kiri, maju] = dariKendaraan(c, x, z); return abs(kiri) < c.w / 2 + 1.5 && maju > -.4 && maju < c.l / 2 + 2 + c.v * .55; }

/**
 * Merampas motor atau mobil di jalan: menghadangnya, menarik orangnya keluar, lalu membawanya kabur.
 * @param alat { ramai, pentas, hero, props, g(), putar(adegan), saksiDi(x, z), bebas(x, z, r), jatuh(x, z, h), play, kejar(): sedang dikejar }
 */
export function buatCegat({ ramai, pentas, hero, props, g, putar, saksiDi, bebas, jatuh, play, kejar }) {
  let c = null, korban = null;      // korban: { p, t, lelah } orang yang baru ditarik turun dan lari mengejar kendaraannya
  const motor = (q) => q.jenis === 'motor', nomor = (q) => { const n = ramai.sumber(q)?.info?.name ?? `mobil-${q.jenis}`; return RAMPASAN.findIndex((r) => r.model === n); }, jenisnya = (q) => RAMPASAN[nomor(q)], sopirnya = (q) => { const l = jenisnya(q).sopir; return l[q.id % l.length]; };
  const kata = (q) => (motor(q) ? 'motor' : jenisnya(q).kata), Kata = (q) => kata(q)[0].toUpperCase() + kata(q).slice(1), nya = (q) => `${kata(q)}nya`, orangnya = (q) => (motor(q) ? PENGENDARA_JALAN[q.ojol ? q.id % 2 : 2 + q.id % 3] : SOPIR_JALAN[sopirnya(q)]);
  const samping = (sisi, maju) => [c.x - cos(c.h) * sisi + sin(c.h) * maju, c.z + sin(c.h) * sisi + cos(c.h) * maju];      // sisi: ke kanan kendaraan, tempat pintu sopir
  const pergi = () => { if (c) { c.cegat = false; c = null; } };

  function awal(n) {
    const m = motor(c), orang = m ? 'Pengendaranya' : 'Sopirnya';
    return { baris: [layar(n > 1 ? `${Kata(c)} itu mengerem di depanmu. Ada ${n} orang yang melihat. Kalau kamu merampasnya, kamu langsung dikejar.` : `${Kata(c)} itu mengerem di depanmu. Jalan sedang sepi, tapi ${orang.toLowerCase()} akan mengingat wajahmu.`)], pilihan: [
      { t: m ? 'Tarik pengendaranya turun, ambil motornya' : `Tarik sopirnya keluar, ambil ${nya(c)}`, kegiatan: null, aksi: () => {
        if (g().acak() < ATUR.rampas.melawan) return { baris: [['kamu', `Turun! ${Kata(c)}nya saya ambil!`], layar(m ? 'Pengendaranya memutar gas. Kamu tersenggol dan jatuh.' : 'Sopirnya mengunci pintu, lalu menginjak gas. Kamu terserempet dan jatuh.')], selesai: gagal };
        return { adegan: tarik, baris: [], selesai: rampas };
      } },
      { t: 'Minta maaf, lalu minggir', kegiatan: null, aksi: () => ({ baris: [['kamu', m ? 'Maaf, Mas. Silakan jalan.' : 'Maaf, Pak. Silakan jalan.']], selesai: pergi }) }] };
  }
  function rampas() {
    const m = c, di = { x: m.x, z: m.z, h: m.h }, n = motor(m) ? motorJalan(max(0, MOTOR_JALAN.indexOf(m.rupa.model)), m.rupa.k ?? 0, PENGENDARA_JALAN.indexOf(orangnya(m))) : mobilJalan(nomor(m), m.rupa.k ?? 0, sopirnya(m));
    ramai.singkirkan(m); pergi(); g().rampasJalan(n, di);
  }
  function gagal() { const [x, z] = samping(-(c.w / 2 + .9), .6), [a, b] = samping(c.w / 2 + .9, .6), ke = bebas(x, z, .3) ? [x, z] : [a, b]; g().gagalRampas(kata(c)); jatuh(ke[0], ke[1], c.h); pergi(); }

  /** Cutscene-nya. Sesudah pernah ditonton, yang diulang tinggal tarikannya dan naiknya. */
  async function tarik() {
    let S = null; if (korban) lepasKorban();
    try {
      const m = motor(c), J = m ? null : jenisnya(c), T = (g().s.tonton ??= {}), kunci = m ? 'rampasMotor' : J.kata === 'mobil' ? 'rampasMobil' : `rampas-${J.kata}`, lagi = (T[kunci] ?? 0) > 0; T[kunci] = (T[kunci] ?? 0) + 1; S = pentas.buka(c); const asli = !m && ramai.sumber(c)?.info, maju0 = asli ? asli.seat[2] : 0, di = (kiri, maju, y) => S.di(kiri, maju + maju0, y);      // semua letak diukur dari kursi sopirnya
      // motor didatangi dari trotoar kalau di sana lapang; mobil selalu dari pintu sopirnya di kanan
      const lapang = (k) => [.9, 1.8, 2.7].every((e) => { const [x, , z] = di(k * e, .2); return bebas(x, z, .3); }), sisi = m && lapang(1) ? 1 : -1, badan = m ? .45 : c.w / 2, hadap = c.h - sisi * KIRI;
      const aku = S.pemain(), dia = S.pemeran(m ? ramai.penunggangnya(c) : 'slamet'); let kendaraan, kursi = null; const besar = J?.kata === 'bis' ? 1.1 : 0;
      if (m) { kendaraan = new Motor(props, [c.rupa.model, '#' + c.rupa.warna.getHexString()]); kendaraan.object.visible = true; kendaraan.pakai(true); kendaraan.taruh(c.x, c.z, c.h); S.grup.add(kendaraan.object); }
      else if (asli) { kendaraan = S.benda(pentas.kendaraan(J.model, ramai.sumber(c).dekat, null, J.model.startsWith('pikap') ? 'pikap' : J.model)); kursi = asli.seat; }
      else { kendaraan = S.benda(pentas.kendaraan(c.jenis, props[`mobil-${c.jenis}`], '#' + c.rupa.warna.getHexString(), c.jenis)); if (c.jenis === 'keluarga') kursi = props.rakitan['mobil-keluarga'].getObjectByName('Vehicle').userData.seat; }
      const klip = m ? kendaraan.model.klip : 'Drive', naiki = (p) => { if (!m) return S.duduk(p, klip, kursi); if (p.state !== 'riding') { p.state = 'free'; p.ride(kendaraan.badan, klip); S.grup.add(p.object); } kendaraan.dudukkan(p); };
      const siaga = di(sisi * (badan + 1.15), -.55), pegang = di(sisi * (badan + .46), -.36), mundur = di(sisi * (badan + .95), -.74), keluar = di(sisi * (badan + .75), .12), dekatKursi = di(sisi * (badan + .5), -.1), lihatDia = [0, 1.15, 0]; naiki(dia); S.letak(aku, siaga, hadap); for (let i = 0; i < 6; i++) { aku.move(0, 0); aku.update(.05); dia.update(.05); } naiki(dia);
      // penumpangnya berhamburan dari pintu kiri. Kalau di sana sempit, bagian ini dilewati
      const diAsli = S.di, pintuKiri = J?.kata === 'bis' ? 3.4 : .1, luas = [3.4, 1.7, 0, -1.7, -3.4].every((e) => { const [x, , z] = diAsli(c.w / 2 + 1.1, pintuKiri + e); return bebas(x, z, .3); }), penumpang = J?.ikut && luas ? J.ikut.map((id) => { const p = S.pemeran(id); p.object.visible = false; return p; }) : [];
      let tahap = 0, asal = null, naik = null; const buka = (k) => kendaraan.buka?.(k), kamera = (k, j, y) => di(sisi * k, j, y);
      const gerak = (t, dt) => { hero.object.visible = false; if (m) kendaraan.gambar(dt); };
      // 1. menghadang dan membuka pintunya
      const datang = (t, dt) => { gerak(t, dt); const k = lunak(t, .1, 1); condongkan(aku, 0); aku.move(k > 0 && k < 1 ? sin(hadap) * .45 : 0, k > 0 && k < 1 ? cos(hadap) * .45 : 0); aku.update(dt); S.letak(aku, antara(siaga, pegang, k), hadap); pose(aku, 'ulur', lunak(t, .5, .9)); dia.update(dt); naiki(dia); buka(lunak(t, .85, 1.3)); };
      // 2. kerahnya dipegang, lalu dia ditarik turun sampai jatuh
      const cabut = (t, dt) => {
        gerak(t, dt); buka(1); const raih = lunak(t, 0, .4), k = lunak(t, .45, 1.05); condongkan(aku, 0); aku.move(0, 0); aku.update(dt); S.letak(aku, antara(pegang, mundur, lunak(t, .45, 1)), hadap + sisi * -.35 * k); condongkan(aku, .3 * raih * (1 - k)); pose(aku, 'kerah', raih * (1 - lunak(t, 1.05, 1.4)));
        if (t < .45) { dia.update(dt); naiki(dia); return; } if (tahap < 1) { tahap = 1; asal = [dia.position.x, dia.position.y - tinggi(dia.position.x, dia.position.z), dia.position.z, dia.heading]; S.lepas(dia); play.pukul(); }
        if (tahap < 2 && t > .8) { tahap = 2; dia.fall(); play.bentur(); } if (dia.state !== 'down') dia.move(0, 0); dia.update(dt); const h = antaraSudut(asal[3], hadap, k), [x, , z] = antara([asal[0], 0, asal[2]], [keluar[0], 0, keluar[2]], k); dia.position.set(x, tinggi(x, z) + asal[1] * (1 - k), z); dia.heading = h;
        if (t < .95) pose(dia, 'lindung', lunak(t, .45, .6) * (1 - lunak(t, .8, .95)));
      };
      const jatuhkan = () => { if (tahap < 1) { S.lepas(dia); } if (tahap < 2) dia.fall(); tahap = 2; S.letak(dia, keluar, hadap); for (let i = 0; i < 24; i++) dia.update(.05); S.letak(dia, keluar, hadap); };
      // 3. naik ke kursinya, pintunya ditutup
      const masuk = (t, dt) => {
        gerak(t, dt); condongkan(aku, 0); dia.update(dt); S.letak(dia, keluar, hadap); const k = lunak(t, .1, .55), n = lunak(t, .5, 1.05);
        if (!n) { aku.move(k < 1 ? .5 * sin(c.h) : 0, k < 1 ? .5 * cos(c.h) : 0); aku.update(dt); S.letak(aku, antara(mundur, dekatKursi, k), antaraSudut(hadap, c.h, k * .6)); } else { if (!naik) naik = [aku.position.x, aku.position.y, aku.position.z, aku.heading]; naiki(aku); aku.update(dt); naiki(aku); const [x, y, z] = aku.position, h = aku.heading; if (n < 1) { aku.position.set(...antara(naik, [x, y, z], n)); aku.position.y += sin(n * PI) * .12; aku.object.rotation.set(0, antaraSudut(naik[3], h, n), 0); } }
        buka(1 - lunak(t, 1.15, 1.45)); if (tahap < 3 && t > 1.42) { tahap = 3; if (!m) play.bentur(); }
      };
      // 4. orangnya, waktu sadar kendaraannya diambil
      const s = orangnya(c), bangun = () => { dia.state = 'free'; dia.object.visible = true; dia.move(0, 0); for (let i = 0; i < 12; i++) dia.update(.05); S.letak(dia, di(sisi * (badan + 1.5), -.3), hadap); };
      await S.siap();
      await putar([
        { lama: 1.55, hitam: .2, dari: kamera((m ? 2.7 : 3.1) + besar, 2.7 + besar, 1.7), ke: kamera((m ? 2.3 : 2.7) + besar, 2.35 + besar, 1.55), lihat: kamera(badan * .8, 0, 1.05 + besar * .25), fov: [50, 46], rasa: () => [[dia, 'kaget', 1, aku], [aku, 'tahan', 1, dia]], saat: [[.05, () => play.klakson()]], tiap: datang },
        { lama: 2.1, dari: kamera((m ? 3.3 : 3.6) + besar, 1.7, 1.35), ke: kamera((m ? 3.6 : 3.9) + besar, 1.35, 1.2), lihat: kamera(badan + .35, -.1, .95), lihatKe: kamera(badan + .8, -.1, .6), fov: [48, 46], rasa: () => [[dia, 'kaget', 1, null], [aku, 'tahan', 1, null]], tiap: cabut },
        { lama: 1.75, mulai: jatuhkan, dari: kamera((m ? 2.5 : 2.6) + besar, -2.9, 1.75), ke: kamera((m ? 2.3 : 2.4) + besar, -2.6, 1.6), lihat: kamera(badan * .7, .1, .85 + besar * .4), fov: [50, 47], tiap: masuk },
        ...penumpang.length ? [{ lama: 2.4, dari: diAsli(c.w / 2 + 1.35, pintuKiri + 3.6, 1.65), ke: diAsli(c.w / 2 + 1.25, pintuKiri + 3.1, 1.55), lihat: diAsli(c.w / 2 + .75, pintuKiri - 1, 1.05), fov: [56, 52], teks: ['warga', J.kata === 'bis' ? 'Turun, turun! Bisnya dirampas!' : 'Kiri, Bang! Kiri! Saya turun di sini saja!'], rasa: () => penumpang.map((p) => [p, 'kaget', 1, null]), tiap(t, dt) { gerak(t, dt); naiki(aku); buka(0); dia.update(dt); S.letak(dia, keluar, hadap); penumpang.forEach((p, i) => { const e = max(0, t - i * .45), k = lunak(e, 0, .55), lari = max(0, e - .4) * 3; p.object.visible = e > 0; const h = antaraSudut(c.h + KIRI, c.h + PI, k); p.move(e ? sin(h) : 0, e ? cos(h) : 0, e > 0); p.update(dt); S.letak(p, diAsli(c.w / 2 + .2 + k * .75 + i * .12, pintuKiri - lari, .3 * (1 - k)), h); }); } }] : [],
        ...lagi ? [] : [{ lama: 2.3, mulai: bangun, wajah: [dia, [.3, .02, 1], [.24, .02, .84]], teks: s.mohon[0], rasa: () => [[dia, 'cemas', 1, null]], saat: [[1.2, () => rasakan(dia, 'sedih', .9)]], tiap(t, dt) { gerak(t, dt); aku.update(dt); naiki(aku); buka(0); dia.move(0, 0); dia.update(dt); S.letak(dia, di(sisi * (badan + 1.5), -.3), hadap); } }],
      ]);
      if (dia.state === 'riding') S.lepas(dia); if (dia.state !== 'down') { dia.state = 'free'; dia.move(0, 0); S.letak(dia, di(sisi * (badan + 1.2), -.4), hadap); } S.titip(dia); korban = { p: dia, t: 0 };
    } catch (e) { console.warn('adegan rampas dilewati:', e); } finally { S?.selesai(); }
  }
  function lepasKorban() { if (korban) pentas.buang(korban.p); korban = null; }

  return {
    /** Motor atau mobil yang bisa dihadang dari tempat pemain, atau null. Yang masih jalan hanya bisa dihadang dari badan jalan. */
    dekat() {
      const { x, y, z } = hero.position; if (y > .4) return null; const diJalan = tinggi(x, z) < -.05;
      return ramai.kendaraan.find((q) => (motor(q) ? !!q.rupa.model : !q.tampil && nomor(q) >= 0) && !q.gaib && !q.sembunyi && abs(q.x - x) < 10 && abs(q.z - z) < 10 && (diJalan || q.v < .5) && bisaDihadang(q, x, z)) ?? null;
    },
    pilihan(q) { return { aksi: `Rampas ${kata(q)} ini`, siapa: motor(q) ? 'pengendara' : 'sopir', node: () => { c = q; c.cegat = true; play.klakson(); hero.heading = atan2(c.x - hero.position.x, c.z - hero.position.z); return kejar() ? { adegan: tarik, baris: [], selesai: rampas } : awal(saksiDi(c.x, c.z)); }, beres: pergi }; },
    /** Orang yang kendaraannya dirampas bangun, mengejar sebentar, lalu kehabisan napas. */
    update(dt) {
      if (!korban || !dt) return; const { p } = korban, dx = hero.position.x - p.position.x, dz = hero.position.z - p.position.z, d = hypot(dx, dz); korban.t += dt; if (d > 60 || korban.t > 50 && d > 25) return lepasKorban();
      if (p.state === 'down') p.getUp(); const lari = korban.t < 9 && d > 3 && p.state === 'free'; if (p.state === 'free') p.move(lari ? dx / d : 0, lari ? dz / d : 0, lari); p.update(dt);
      const x = p.position.x, z = p.position.z; if (lari && !bebas(x, z, .25)) korban.t = 9; p.position.y = tinggi(x, z); if (korban.t < 9 && p.state === 'free') pose(p, 'ulur', .8); else if (p.state === 'free') pose(p, 'tumpu', .9);
    },
    bubar() { pergi(); lepasKorban(); },
    /** Orangnya di jalan, supaya lalu lintas tidak menabraknya. */
    get orang() { return korban && [korban.p.position]; },
    /** Sedang menghadang kendaraan ini. */
    get kini() { return c; }, tarik,
  };
}
