import * as THREE from 'three';

const { hypot, atan2, min, max, sin, PI } = Math, jepit = (v, a = 0, b = 1) => max(a, min(b, v));
/** Bagian cerita yang dimainkan langsung di kota. Percakapannya menunggu sampai selesai, lihat `tantang` di main.js. Semua angkanya di sini. */
export const DI_KOTA = {
  banjir: {
    jam: 2, mulai: [.1, -1.4, PI], aman: [-.2, 2.3], lama: 82, air: [.14, .3], arus: { tenang: [7.5, 10.5], awas: 1.7, deras: 1.9, rugi: 7 },
    warga: { kakek: { nama: 'Kakek Darmo', di: [10.5, -17.1], laju: .5, kata: 'Pelan-pelan, Nak. Kakek tidak bisa cepat.' }, sum: { nama: 'Mbak Sum', di: [.95, -13.6], laju: .86, kata: 'Untung kamu datang! Airnya cepat sekali naik.' }, ucup: { nama: 'Ucup', di: [-.9, -24], laju: .9, kata: 'Ayo, Bang! Saya ikut di belakang!' } },
  },
  buntut: { jam: 23, hujan: true, mulai: [-4.5, 4.3, PI / 2], dari: [4.5, 4.3], sampai: [72, 4.3], laju: .43, dekat: 4.5, jauh: 21, lihat: 16, diam: 7, jeda: [5, 8.5], awas: .9, toleh: 2 },
  kejar: { mulai: [118.6, 60.5, 0], dari: [118.6, 65], jalur: [[118.6, 77], [111, 84.6], [62, 85.4], [60, 70], [60, 30]], lama: 60, jauh: 42, kena: 1.35, lepas: 4 },
};

export function buatMisiCerita({ kini, mulai, bubar, taruh, gerak, hadap, ikuti, rekam, lihat, gambarKipas, kipas, hero, warga, hari, celetuk, kabar, play, spanduk, arahKamera, naik, turun, pinjam, jamLihat, acak = Math.random }) {
  const H = hero.position, V = (x, z) => new THREE.Vector3(x, 0, z), jarak = (p) => hypot(p.x - H.x, p.z - H.z), antara = ([a, b]) => a + acak() * (b - a); let beres = null;
  const orang = { banjir: ['kakek', 'sum', 'ucup'], buntut: ['rompal'], kejar: ['dodi'] };
  function selesaikan(menang, nilai) { const f = beres; beres = null; const m = kini(); if (m?.id === 'cerita') bubar(); f?.({ menang, nilai: jepit(nilai) }); }

  const LANGKAH = {
    banjir(m, dt) {
      const D = DI_KOTA.banjir, A = D.arus, T = D.warga; rekam();
      if ((m.sisaArus -= dt) <= 0) { m.arus = { tenang: 'awas', awas: 'deras', deras: 'tenang' }[m.arus]; m.sisaArus = m.arus === 'tenang' ? antara(A.tenang) : A[m.arus]; m.terseret = false; if (m.arus === 'awas') { play.sirene?.(); celetuk('rt', 'Air deras datang! Berhenti, pegangan!'); } if (m.arus === 'deras') { play.siram(); m.beku = .3; } }
      if (m.arus === 'deras' && (m.beku -= dt) <= 0 && !m.terseret && hero.speed > .6) { m.terseret = true; m.hilang += A.rugi; play.bentur(); hero.express('surprised', 1.5); kabar(`Kamu terseret air. Waktumu berkurang ${A.rugi} detik`, 'buruk'); }
      for (const id of orang.banjir) {
        const p = warga[id], q = m.ikut[id]; if (m.aman.includes(id)) { const n = m.aman.indexOf(id), x = D.aman[0] - 2.4 + n * .9, z = D.aman[1] + .9; gerak(p, x, z, hypot(p.position.x - x, p.position.z - z) > .4 ? .45 : 0, dt); continue; }
        if (!q) { gerak(p, 0, 0, 0, dt); hadap(p, H.x, H.z, dt, 3); continue; } if (m.arus === 'deras') { gerak(p, 0, 0, 0, dt); continue; }
        ikuti(p, q, T[id].laju, dt, 1.1 + .5 * Object.keys(m.ikut).indexOf(id)); if (id === 'kakek' && jarak(p.position) > 7 && (m.panggil = (m.panggil ?? 0) - dt) < 0) { m.panggil = 5; celetuk('kakek', 'Tunggu, Nak!'); }
        if (hypot(p.position.x - D.aman[0], p.position.z - D.aman[1]) < 2.6) { m.aman.push(id); delete m.ikut[id]; play.masuk(); kabar(`${T[id].nama} sudah aman`, 'baik'); }
      }
      const pakai = m.t + m.hilang; if (m.aman.length === 3) selesaikan(true, .5 + .5 * (1 - pakai / D.lama)); else if (pakai >= D.lama) selesaikan(false, m.aman.length / 3 * .8);
    },
    buntut(m, dt) {
      const D = DI_KOTA.buntut, p = warga.rompal, d = jarak(p.position), diam = hero.speed < .3, tampak = lihat(p.position, D.lihat + 4); m.sisa -= dt;
      if (m.fase === 'jalan') { gerak(p, ...D.sampai, D.laju, dt); if (m.sisa <= 0) { m.fase = 'awas'; m.sisa = D.awas; play.langkah(); celetuk('rompal', ['Hm? Siapa di belakang?', 'Kayak ada yang mengikuti...', 'Suara apa itu?'][m.kali++ % 3]); } }
      else { gerak(p, 0, 0, 0, dt); if (m.fase === 'toleh') hadap(p, H.x, H.z, dt, 9); if (m.sisa <= 0) { m.fase = m.fase === 'awas' ? 'toleh' : 'jalan'; m.sisa = m.fase === 'toleh' ? D.toleh : antara(D.jeda); m.kebal = .35; } }
      m.kebal = max(0, m.kebal - dt); const kelihatan = m.fase === 'toleh' && m.kebal <= 0 && tampak && d < D.lihat && !(diam && d > D.diam); m.puncak = kelihatan ? 1 : 0;
      m.curiga = jepit(m.curiga + dt * (kelihatan ? .75 : d < D.dekat ? .45 : -.05)); m.lepas = jepit(m.lepas + dt * (d > D.jauh ? .2 : -.4)); m.terlihat = kelihatan; if (m.fase === 'toleh') gambarKipas(kipas[0], p, D.lihat, m.curiga); else kipas[0].visible = false;
      if (m.curiga >= 1) { celetuk('rompal', 'Heh! Ngapain kamu di situ?'); selesaikan(false, .3); } else if (m.lepas >= 1) selesaikan(false, .2); else if (hypot(p.position.x - D.sampai[0], p.position.z - D.sampai[1]) < 1.2) selesaikan(true, 1 - m.curiga);
    },
    kejar(m, dt) {
      const D = DI_KOTA.kejar, p = warga.dodi, d = jarak(p.position); m.gesit -= dt; if (d < 2.4 && m.gesit < -2.6 && m.lari < D.lepas) { m.gesit = 2.2; if (m.lari) play.bentur(); celetuk('dodi', ['Jangan kejar gue!', 'Pulang aja sana! Gue malu!', 'Gue belum bisa bayar utang!', 'Tinggalin gue sendiri!'][m.lari++]); }
      const lelah = max(0, m.t - 26) * .012, k = (m.t < 1 ? .3 : m.gesit > 0 ? 1.45 : m.gesit > -2.6 && m.lari ? .72 : d > 20 ? .5 : .9) - lelah, [x, z] = D.jalur[m.i], a = p.position.x, b = p.position.z, sisa = gerak(p, x, z, max(.4, k), dt);
      if (sisa < 1.1 && m.i < D.jalur.length - 1) m.i++; m.macet = hypot(p.position.x - a, p.position.z - b) < .3 * dt ? (m.macet ?? 0) + dt : 0; if (m.macet > .7) { m.macet = 0; const n = min(1, 1.2 / max(1.2, sisa)); p.position.x += (x - p.position.x) * n; p.position.z += (z - p.position.z) * n; }
      if (d < D.kena && m.t > 1 && m.lari >= D.lepas && m.gesit < 0) { play.bentur(); celetuk('dodi', 'Oke, oke... gue capek. Gue ikut pulang.'); selesaikan(true, 1 - m.t / D.lama * .6); } else if (d > D.jauh || m.t > D.lama) selesaikan(false, .3);
    },
  };

  function isiLayar(m) {
      if (m.jenis === 'banjir') { const D = DI_KOTA.banjir, n = Object.keys(m.ikut).length, k = 1 - (m.t + m.hilang) / D.lama; return { tugas: m.arus === 'awas' ? 'Air deras datang. Berhenti bergerak!' : m.arus === 'deras' ? 'Jangan bergerak dulu!' : n ? 'Bawa mereka ke jalan. Bisa sekalian ajak yang lain' : `Jemput tetanggamu, ${3 - m.aman.length} orang lagi`, bar: ['Waktu', jepit(k), k < .3] }; }
      if (m.jenis === 'kejar') { const D = DI_KOTA.kejar; return { tugas: m.lari >= D.lepas && m.gesit < 0 ? 'Dodi sudah capek. Tangkap dia!' : m.gesit > 0 ? 'Dodi lari kencang. Jangan sampai hilang' : m.lari ? 'Dodi melambat. Dekati dia lagi!' : 'Kejar Dodi', bar: ['Jarak', jepit(1 - jarak(warga.dodi.position) / DI_KOTA.kejar.jauh), jarak(warga.dodi.position) > 25] }; }
      const D = DI_KOTA.buntut, d = jarak(warga.rompal.position); return { tugas: m.fase === 'toleh' ? 'Dia menoleh! Berhenti bergerak' : m.fase === 'awas' ? 'Dia mau menoleh. Berhenti!' : d < D.dekat + 1.5 ? 'Terlalu dekat. Mundur sedikit' : d > D.jauh - 5 ? 'Terlalu jauh. Kejar pelan-pelan' : 'Ikuti dari belakang', bar: m.lepas > .1 ? ['Jejaknya hilang', m.lepas, true] : ['Dia curiga', m.curiga, m.curiga > .5] };
  }

  return {
    /** Mulai, dan selesai dengan { menang, nilai }, atau null kalau misinya dibubarkan dari luar. */
    main(jenis) {
      const D = DI_KOTA[jenis], g = hari(); if (kini() || orang[jenis].some((id) => !warga[id])) return Promise.resolve({ menang: true, nilai: .5 }); if (naik()) turun();
      const m = { id: 'cerita', jenis, tahap: 'main', t: 0, orang: orang[jenis], jejak: [], puncak: 0, terlihat: false }; mulai(m); for (const id of m.orang) pinjam(id, true); g.s.tenaga = max(g.s.tenaga, 50); if (D.jam !== undefined) jamLihat(D.jam * 60); if (D.mulai) { H.set(D.mulai[0], 0, D.mulai[1]); hero.heading = D.mulai[2]; hero.speed = 0; arahKamera(D.mulai[2] + PI); } m.jejak.push([H.x, H.z]);
      if (jenis === 'banjir') { Object.assign(m, { arus: 'tenang', sisaArus: 7, ikut: {}, aman: [], hilang: 0, beku: 0 }); for (const [id, o] of Object.entries(D.warga)) taruh(id, ...o.di, 0); }
      if (jenis === 'buntut') { Object.assign(m, { fase: 'jalan', sisa: 4.5, kali: 0, curiga: 0, lepas: 0, kebal: 0 }); taruh('rompal', ...D.dari, PI / 2); }
      if (jenis === 'kejar') { Object.assign(m, { i: 0, gesit: -4, lari: 0 }); taruh('dodi', ...D.dari, 0); celetuk('dodi', 'Jangan dekat-dekat! Gue enggak mau pulang!'); }
      spanduk(...{ banjir: ['Selamatkan tetangga', 'Ajak tiga orang ke jalan yang lebih tinggi'], buntut: ['Ikuti Bang Rompal', 'Jangan sampai dia melihatmu'], kejar: ['Kejar Dodi', 'Jangan sampai dia hilang'] }[jenis], true); play.masuk(); return new Promise((r) => { beres = r; });
    },
    update(m, dt) { LANGKAH[m.jenis](m, dt); },
    selesai(m) { jamLihat(null); for (const id of m.orang) pinjam(id, false); const f = beres; beres = null; f?.(null); },
    pilihan(m) {
      if (m.jenis !== 'banjir') return null; let d = 2.2, dekat = null; for (const id of m.orang) if (!m.ikut[id] && !m.aman.includes(id)) { const n = jarak(warga[id].position); if (n < d) { d = n; dekat = id; } }
      const o = DI_KOTA.banjir.warga[dekat]; return o ? { aksi: `Ajak ${o.nama}`, langsung: () => { m.ikut[dekat] = { i: m.jejak.length - 1 }; celetuk(dekat, o.kata); } } : null;
    },
    sasaran(m) {
      const D = DI_KOTA.banjir; if (m.jenis === 'buntut') return [['Bang Rompal', warga.rompal.position, 2.1]]; if (m.jenis === 'kejar') return [['Dodi', warga.dodi.position, 2]];
      const l = m.orang.filter((id) => !m.ikut[id] && !m.aman.includes(id)).map((id) => [D.warga[id].nama, warga[id].position, 2]); return Object.keys(m.ikut).length ? [['Bawa ke sini', V(...D.aman), 1.8], ...l].slice(0, 3) : l;
    },
    layar(m) { const jam = DI_KOTA[m.jenis].jam; return { ...isiLayar(m), jam: jam === undefined ? null : `${String(jam).padStart(2, '0')}.00` }; },
    /** Tinggi air di gang selama misinya, atau null. */
    get air() { const m = kini(); if (m?.id !== 'cerita' || m.jenis !== 'banjir') return null; const [a, b] = DI_KOTA.banjir.air; return a + (b - a) * jepit((m.t + m.hilang) / DI_KOTA.banjir.lama) + (m.arus === 'deras' ? .05 + .02 * sin(m.t * 9) : 0); },
    get hujan() { const m = kini(); return m?.id === 'cerita' && (m.jenis === 'buntut' || m.jenis === 'banjir'); },
    tegang: (m) => (m.jenis === 'kejar' || m.terlihat || m.arus === 'deras' ? 2 : 1), selesaikan,
  };
}
