import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG, penutup } from '../src/data.js';
import { BABAK, ENDING, JUDUL, QUEST, buktiku, hapusUtang, isiKoper, tentukan, titikBabak } from '../src/babak.js';
import { ingatCerita, judulHari, malam, pagi, titikCerita, tujuanCerita } from '../src/cerita.js';
import { nasib } from '../src/ponsel-data.js';
import { Hari } from '../src/state.js';

const jam = (g, j) => g.lewat(j * 60 - g.s.menit);
/** Ikuti percakapan; di tiap cabang ambil pilihan pertama yang cocok dengan daftar, atau yang pertama yang terbuka. */
function jalani(g, n, mau = []) {
  const baris = []; for (let i = 0; n && i < 12; i++) {
    for (const [id, t] of n.baris) { assert.ok(ORANG[id], id); assert.ok(t); baris.push(t); } if (!n.pilihan?.length) { n.selesai?.(); break; }
    const bisa = n.pilihan.filter(Boolean).filter((p) => !p.kunci && (!p.harga || g.mampu(p.harga, p.pokok ? 'pokok' : 'biasa'))); assert.ok(bisa.length, 'selalu ada pilihan'); n = (bisa.find((p) => mau.some((m) => p.t.includes(m))) ?? bisa[0]).aksi?.(g);
  } return baris;
}
/** Main dari hari ke-8 sampai tamat. gaji: uang bersih tiap hari. */
function main(mau, { gaji = 60, ubah = () => {}, datang = true } = {}) {
  const g = new Hari(); g.acak = () => .99; const s = g.s; Object.assign(s, { hari: 7, uang: 300, ibu: 'jujur', cerita: { surat: 'antre', kerja: 'pasar', upah: 'protes' } }); s.koper.push('domisili'); s.tanda.kenalIda = true; s.sewa.status = 'lunas'; g.tamat();
  for (let h = 8; h <= 31; h++) {
    assert.ok(g.besok(), `hari ${h}`); assert.equal(s.hari, h); jalani(g, pagi(g), mau); ubah(g, h); s.makan = 3; g.dapat(gaji, 'kerja');
    if (datang) for (const j of [9, 16, 19.2]) { jam(g, j); assert.ok(g.tujuan()); for (let k = 0; k < 2; k++) { const t = titikBabak(g)[0]; if (t && !s.tamat) { assert.ok(tujuanCerita(g)); jalani(g, t.node(g), mau); } } }
    if (s.tamat) break; if (s.sewa.status === 'jalan') { if (s.uang >= g.sisaSewa()) g.bayarSewa(g.sisaSewa()); else g.gagalSewa(); } jam(g, 22); s.tenaga = 60; jalani(g, malam(g), mau); assert.ok(s.tamat, `tidur hari ${h}`);
    for (const t of [...penutup(g), ...judulHari(g), nasib(g), ...ingatCerita(g)]) assert.ok(t && !/undefined|NaN/.test(t), `${h}: ${t}`);
  }
  return g;
}
const BAIK = ['Tolak', 'Bantu tetangga', 'Temani', 'separuh', 'Cari sampai', 'ajak pulang', 'Bantah', 'Uang sendiri', 'Bayar', 'Telusuri', 'Kumpulkan', 'Ajak semua', 'Bongkar', 'Pagi', 'Kemasi'];

test('jalur warga: semua bukti terkumpul, Rompal pergi, naik satu anak tangga', () => {
  const g = main(BAIK, { gaji: 110 }); assert.equal(g.s.cerita.q.penagihan, 'bongkar'); assert.equal(buktiku(g).length, 5); assert.equal(g.s.ending, 'naik'); assert.equal(g.bisaLanjut(), false); assert.equal(penutup(g)[0], ENDING.naik.judul);
  const k = isiKoper(g); assert.ok(k.rompalPergi && k.status.uang <= BABAK.koper.uang && k.barang.includes('domisili')); assert.deepEqual(JSON.parse(JSON.stringify(k)), k);
});
test('jalur Rompal berakhir jadi tangan kanan', () => { const g = main(['perantara', 'Sewakan', 'Ikut main', 'belum gajian', 'Biarkan', 'fitnah', 'SenyumCash', 'Tunda', 'Jadi pengumpul', 'Pura-pura', 'Jual kabar', 'Ikut Bang', 'Antar amplop', 'Borong', 'Sisihkan', 'Yakinkan', 'Tarik', 'Potong', 'Carikan', 'Pegang timbangan', 'Ambil amplop', 'Simpan, jangan']); assert.equal(g.s.ending, 'tangan'); assert.ok(g.s.uang >= 25000); assert.ok(g.s.nama <= 1); });
test('semua jalan pintas dan tanpa penghasilan: terusir atau berutang', () => { const g = main(['Bayar', 'sendiri', 'Ikut main', 'belum gajian', 'Biarkan', 'Diam', 'SenyumCash', 'Tunda', 'Pura-pura', 'Simpan rencana', 'Pergi', 'Dua-duanya', 'Pulang, makan', 'Ambil jatah', 'kurang paham', 'Isi punya', 'Beli sekilo', 'tidak lihat jelas', 'Tolak'], { gaji: 0 }); assert.ok(['terusir', 'berutang'].includes(g.s.ending), g.s.ending); });
test('tidak pernah datang ke mana-mana: hari tetap berjalan dan diam juga dijawab', () => { const g = main(['Diam', 'Pergi'], { datang: false }); for (const k of QUEST) assert.ok(g.s.cerita.q[k.id], k.id); assert.equal(g.s.cerita.q.dodi, 'biar'); assert.ok(ENDING[g.s.ending]); });
test('cari Dodi tapi tidak pernah sampai ke terminal sama dengan membiarkannya', () => { const g = main(BAIK, { gaji: 110 }); g.s.hari = 21; g.s.tamat = false; g.s.cerita.q.dodi = 'cari'; g.tamat(); assert.equal(g.s.cerita.q.dodi, 'biar'); });
test('syarat ending diperiksa berurutan', () => {
  const uji = (isi, mau) => { const g = new Hari(); Object.assign(g.s, { uang: 300, cerita: { q: {} } }, isi); assert.equal(tentukan(g), mau); };
  uji({}, 'pas'); uji({ uang: 900 }, 'pas'); uji({ uang: 900, koper: ['domisili'] }, 'naik'); uji({ uang: 900, koper: ['domisili'], sehat: 2 }, 'pas'); uji({ utang: [['x', 600]] }, 'berutang'); uji({ uang: 100, utang: [['x', 1300]] }, 'terusir'); uji({ uang: 900, utang: [['x', 1300]] }, 'berutang'); uji({ buron: { curiga: 0 } }, 'buronan'); uji({ buron: { curiga: 0 }, cerita: { q: { penagihan: 'ikut' } } }, 'tangan'); uji({ rumah: { id: 0 } }, 'terusir'); uji({ ditangkap: 3 }, 'terusir');
});
test('kabur sebelum hari ke-31 juga tamat', () => { const g = new Hari(); g.s.hari = 12; g.s.uang = 500; g.kabur(); assert.equal(g.s.ending, 'buronan'); assert.match(nasib(g), /hari ke-12/); });
test('bongkar terkunci tanpa bukti, tanpa nama, atau kalau warga sudah dijual', () => {
  const g = new Hari(); g.s.hari = 31; jam(g, 19.5); g.s.nama = 9; const kunci = () => titikBabak(g)[0].node(g).pilihan[0].kunci; assert.match(kunci(), /bukti/); g.s.cerita.bukti = ['buku', 'suara', 'warga']; assert.equal(kunci(), false); g.s.nama = 5; assert.match(kunci(), /nama baik/); g.s.nama = 9; g.s.cerita.q.rapat = 'jual'; assert.match(kunci(), /melaporkan/);
});
test('utang yang dihapus mulai dari utang Bang Rompal', () => { const g = new Hari(); g.s.utang = [['Kasbon warung', 400], ['Bang Rompal, minggu depan', 150]]; assert.equal(hapusUtang(g, 200), 200); assert.deepEqual(g.s.utang, [['Kasbon warung', 350]]); });
test('buronan tidak dikejar cerita, dan simpanan lama tetap terbaca', () => { const g = new Hari({ hari: 29, versi: 2 }); assert.ok(titikCerita(g).length); g.s.buron = { curiga: 0 }; assert.equal(titikCerita(g).length, 0); for (const h in JUDUL) assert.ok(QUEST.some((k) => (k.dulu ?? k.hari) === +h), h); });
