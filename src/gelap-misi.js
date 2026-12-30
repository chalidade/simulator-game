import * as THREE from 'three';
import { rp } from './data.js';
import { DI, GELAP, WILAYAH } from './gelap-data.js';
import { dataAnak, setoranHilang, setoranSampai, wilayahKalah, wilayahMenang } from './gelap.js';

const { hypot, atan2, sin, cos, min, PI } = Math;
const GENG = ['perampok-bandana', 'perampok-topeng', 'preman-penagih', 'preman-jalanan'];      // badan kelompok lawan; yang sama dengan anak buahmu tidak dipakai
const LAWAN = ['codet', 'gondrong'], KETUA = 'copet', TEMAN = 'raka';
const CEGAT = [42, 15], JAUH = 24;      // sisa jarak ke terminal waktu dihadang, dan sejauh apa pemain boleh menjauh dari wilayah yang direbut
export const KATA = {
  setoran: ['Hei! Tasnya taruh di situ, terus kamu boleh pulang.', 'Yang tadi cuma teman saya. Sekarang giliran saya.'],
  rebut: ['Ayo, kasih pelajaran!', 'Siapa yang bikin ribut di tempat saya?'], teman: ['Saya di sebelahmu, Bang!', 'Itu ketuanya, Bang. Hati-hati.'],
};

/** Dua misi jalan gelap: membawa setoran ke terminal, dan merebut wilayah. Dipanggil dari misi.js, dan memakai alat-alatnya. */
export function buatGelapMisi({ kini, mulai, bubar, taruh, sembunyikan, ajakMisi, hero, warga, laga, hari, pandang, celetuk, kabar, play, spanduk, naik, turun, bis, dandani, bubarPreman }) {
  const H = hero.position, V = (x, z) => new THREE.Vector3(x, 0, z), jarak = (di) => hypot(di[0] - H.x, di[1] - H.z); let menyiapkan = false;
  /** Tempat muncul yang tidak terhalang tembok, sejauh r, mulai dari arah a. */
  function tempat(n, r, a = hero.heading) {
    const l = []; for (let k = 0; k < 20 && l.length < n; k++) { const s = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * PI / 10, d = pandang({ x: H.x, y: 1.1, z: H.z }, { x: sin(s), y: 0, z: cos(s) }, r + .6); if (d > r) l.push([H.x + sin(s) * r, H.z + cos(s) * r]); }
    while (l.length < n) { const s = a + (l.length - .5) * .7; l.push([H.x + sin(s) * 3, H.z + cos(s) * 3]); } return l;
  }
  function datang(ids, r, arah) { const m = kini(), l = tempat(ids.length, r, arah); ids.forEach((id, i) => { const [x, z] = l[i]; taruh(id, x, z, atan2(H.x - x, H.z - z)); laga.tantang(id); }); m.lawan = ids; m.roboh = new Set(); m.tahap = 'lawan'; m.t = 0; play.masuk?.(); }
  async function siapkan(id) {
    if (menyiapkan) return; menyiapkan = true; bubarPreman?.(); const g = hari(), rebut = id.startsWith('rebut:') && id.slice(6), teman = rebut && dataAnak(g.s.gelap.anak[0]?.nama), badan = GENG.filter((b) => b !== teman?.badan).slice(0, 3);
    // kalau badannya gagal diunduh, orangnya memakai badan mereka sendiri
    const lepas = await Promise.resolve(dandani?.([...LAWAN, KETUA, ...teman ? [TEMAN] : []], [...badan, ...teman ? [teman.badan] : []])).catch(() => null); menyiapkan = false;
    if (kini() || hari() !== g || g.s.tamat) return void lepas?.(); if (naik() && rebut) turun();
    mulai({ id: 'gelap', jenis: rebut ? 'rebut' : 'setoran', wilayah: rebut || null, tahap: rebut ? 'lawan' : 'antar', t: 0, gelombang: 0, orang: [...LAWAN, KETUA, ...teman ? [TEMAN] : []], jejak: [], lawan: [], roboh: new Set(), lepas, teman }); g.s.tenaga = Math.max(g.s.tenaga, 55);
    if (!rebut) { spanduk('Bawa setoran', 'Antar tasnya ke terminal', true); kabar('Ada kelompok lain yang mengincar tas ini. Jangan melamun di jalan.', 'buruk'); return; }
    spanduk('Rebut wilayah', WILAYAH[rebut].nama, true); if (teman) { const s = hero.heading - PI / 2; taruh(TEMAN, H.x + sin(s) * 1.1, H.z + cos(s) * 1.1, hero.heading); laga.bantu(TEMAN, .7); celetuk('anakbuah', KATA.teman[0], teman.suara); }
    kini().gelombang = 1; datang(LAWAN, 4.5); const m = kini(); setTimeout(() => kini() === m && m.gelombang === 1 && celetuk('preman', KATA.rebut[0]), teman ? 1900 : 0);      // sesudah temanmu selesai bicara
  }
  const hadang = (m, ids) => { if (naik()) { turun(); kabar('Jalannya ditutup. Kamu harus turun', 'buruk'); } m.gelombang++; const [x, z] = DI.terminal; datang(ids, 7, atan2(x - H.x, z - H.z)); celetuk('preman', KATA.setoran[m.gelombang - 1]); };
  const tutup = (m, judul, isi) => () => { if (kini() !== m) return; bubar(); spanduk(judul, isi, true); play.masuk?.(); };
  function gagal(isi) { bubar(); spanduk('Kamu mundur', isi, false); }

  return {
    /** Percakapan sudah selesai dan misinya menunggu dimulai. */
    napas() { const k = hari()?.s.gelap; if (!k?.siap || menyiapkan || bis()) return; const id = k.siap; k.siap = null; siapkan(id); },
    update(m) {
      const g = hari(), rebut = m.jenis === 'rebut';
      if (m.tahap === 'lawan') {
        for (const id of m.lawan) if (warga[id].laga?.mode === 'jatuh') m.roboh.add(id); if (m.lawan.some((id) => warga[id].laga?.mode === 'lawan')) return;
        if (rebut && !m.roboh.size) return gagal(`${WILAYAH[m.wilayah].nama} masih milik mereka. Kamu boleh coba lagi`);
        m.t = 0; m.tahap = 'jeda'; if (!rebut) kabar(m.roboh.size ? 'Jalannya terbuka. Terus ke terminal!' : 'Mereka kehilangan jejakmu. Terus ke terminal!', 'baik'); return;
      }
      if (rebut) {
        if (jarak(WILAYAH[m.wilayah].di) > JAUH) return gagal('Kamu pergi terlalu jauh. Mereka kembali ke tempatnya');
        if (m.tahap !== 'jeda' || m.t < 1.8 || hero.state === 'down') return;
        if (m.gelombang === 1) { m.gelombang = 2; datang([KETUA], 7); celetuk('preman', KATA.rebut[1]); if (m.teman) setTimeout(() => kini() === m && celetuk('anakbuah', KATA.teman[1], m.teman.suara), 2600); return; }
        m.tahap = 'usai'; return void ajakMisi(wilayahMenang(g, m.wilayah), null, tutup(m, 'Wilayah baru', `${WILAYAH[m.wilayah].nama}, ${rp(WILAYAH[m.wilayah].hasil)} tiap malam`));
      }
      if (m.tahap === 'usai') return; const sisa = jarak(DI.terminal); m.awal ??= sisa; m.sisa = sisa; if (m.tahap === 'jeda' && m.t > 1.5) m.tahap = 'antar'; if (m.tahap !== 'antar' || bis()) return;
      if (m.gelombang < 2 && sisa < CEGAT[m.gelombang] && hero.state !== 'down') return hadang(m, m.gelombang ? [KETUA] : LAWAN);
      if (g.jam() >= 23.5) return gagal('Orang Om Gun sudah pulang. Bang Rompal menyimpan lagi tasnya, coba besok');
      if (sisa < 3.2) { if (naik()) turun(); m.tahap = 'usai'; ajakMisi(setoranSampai(g), null, tutup(m, 'Setoran sampai', `Bagianmu ${rp(GELAP.setoran.upah)}`)); }
    },
    diam() { /* laga.js yang menggambar semuanya */ },
    menang() { return true; }, kalah: (m) => (m.jenis === 'rebut' ? wilayahKalah(hari()) : setoranHilang(hari())),
    ulang(m) { bubar(); spanduk('Misi gagal', m.jenis === 'rebut' ? 'Datangi lagi kalau kamu sudah siap' : 'Temui Bang Rompal untuk mencoba lagi', false); return true; },
    selesai(m) { for (const id of m.orang) sembunyikan(id); m.lepas?.(); m.lepas = null; },
    siaga: (m) => m.tahap === 'lawan' && m.lawan.some((id) => warga[id].laga?.mode === 'lawan' && jarak([warga[id].position.x, warga[id].position.z]) < 3.4),
    /** Sedang berkelahi atau baru saja: senjata yang dibawa kelihatan di tangan. */
    panas: (m) => m.tahap === 'lawan' || m.tahap === 'jeda',
    sasaran(m) { if (m.tahap === 'lawan') return m.lawan.filter((id) => warga[id].laga?.mode === 'lawan').map((id) => [id === KETUA ? 'Ketua mereka' : 'Lawan', warga[id].position, 2]); return m.jenis === 'rebut' ? [[WILAYAH[m.wilayah].nama, V(...WILAYAH[m.wilayah].di), 2.2]] : [['Terminal', V(...DI.terminal), 2.4]]; },
    layar(m) {
      if (m.tahap === 'lawan') { const n = m.lawan.filter((id) => warga[id].laga?.mode === 'lawan').length; return { tugas: m.gelombang === 2 ? 'Kalahkan ketua mereka' : `Lawan mereka, ${n} orang lagi`, bar: null }; }
      return m.jenis === 'rebut' ? { tugas: m.gelombang === 1 ? 'Tunggu, ada yang datang' : 'Mereka pergi', bar: null } : { tugas: 'Bawa tas setoran ke terminal', bar: m.awal ? ['Jalan', min(1, Math.max(0, 1 - m.sisa / m.awal)), false] : null };
    },
    coba: siapkan,
  };
}
