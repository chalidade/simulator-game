import { HP } from './perangkat.js';
import { teras, titikGedung, kursiGedung } from './gedung-data.js';
import { tinggi } from './peta.js';

// Karakter yang hanya terlihat di satu tempat atau satu kejadian. Mereka baru diunduh waktu dibutuhkan dan dibuang lagi
// sesudahnya, supaya game tetap ringan di HP. Yang muncul di mana-mana ada di karakter-baru.js.

/** Berkas di karakter/ ke warga yang menggantikannya kalau unduhannya gagal. Tidak pernah tokoh bernama yang punya cerita sendiri, kecuali untuk peran yang memang miliknya. */
export const MENYUSUL = {
  'spg-stand': 'rini', 'spb-stand': 'raka', 'penjaga-kopi': 'lastri', 'penjaga-pesanan': 'lastri', 'kru-dapur-marun': 'raka', 'kru-dapur-merah': 'raka', 'pegawai-hijab': 'sinta', 'pegawai-berkas': 'heru', 'anak-matematika': 'raka', 'streamer-game': 'raka',
  'preman-jalanan': 'codet', 'preman-penagih': 'gondrong', 'bandar-togel': 'udin', 'bandar-judi': 'cepat', 'bos-mafia': 'cepat', 'tangan-kanan-mafia': 'gondrong', 'perampok-topeng': 'codet', 'perampok-bandana': 'gondrong',
  'copet-pria': 'copet', 'copet-wanita': 'rani', maling: 'codet', 'maling-malam': 'gondrong', 'maling-panjat': 'codet',
};

/** Tempat bicara dengan dua anak muda pembuat video. */
export const TEMPAT_PINTAR = [-109.2, -53.3, Math.PI], TEMPAT_STREAMER = [23.4, 14.1, Math.PI];
/**
 * Yang bekerja atau menunggu di satu tempat. di: [x, z, arah]; jam: kapan terlihat; duduk: di kursi; gerak: klip yang sesekali dimainkan.
 * Orang lewat yang tadinya dicetak persis di titik itu digantikan; tempat duduk dan jamnya tetap ikut orang itu.
 */
export const PENJAGA_TEMPAT = [
  { nama: 'spg-stand', di: [-27, 15.35, Math.PI], jam: [8, 21], gerak: 'Peace' },
  { nama: 'spb-stand', ganti: 'risol' },
  { nama: 'kru-dapur-merah', ganti: 'lele' },
  { nama: 'penjaga-pesanan', ganti: 'kios' },
  { nama: 'penjaga-kopi', di: [...titikGedung('kedai-kopi', 2.3, -1.6), Math.PI / 2], ganti: 'sini', jam: [8, 23] },
  { nama: 'kru-dapur-marun', di: [...titikGedung('warteg', .9, -3.6), 0], ganti: 'sini', jam: [6, 22] },
  { nama: 'pegawai-hijab', di: kursiGedung('kantor-lurah')[8], ganti: 'sini', jam: [8, 15], duduk: true },
  { nama: 'pegawai-berkas', di: kursiGedung('kantor-lurah')[22], ganti: 'sini', jam: [8, 15], duduk: true },
  { nama: 'anak-matematika', di: TEMPAT_PINTAR, jam: [12, 17.5], gerak: 'Greet' },
  { nama: 'streamer-game', di: TEMPAT_STREAMER, jam: [10, 22], gerak: 'Selfie' },
];

/** Tiap tubuh diunduh sekali untuk semua yang meminjam, dan dibuang sebentar sesudah yang terakhir mengembalikannya. */
export function buatPustaka({ muat, tahan = 25000 }) {
  const ada = new Map();      // nama ke { janji, p, n: peminjamnya, waktu }
  function buang(nama) {
    const a = ada.get(nama); if (!a || a.n) return; ada.delete(nama); const p = a.p; if (!p) return; p.mixer.stopAllAction(); p.object.removeFromParent();
    p.object.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); o.skeleton?.dispose(); for (const m of [o.material].flat()) { for (const v of Object.values(m)) if (v?.isTexture && !v.isDataTexture) v.dispose(); m.dispose(); } });
  }
  return {
    /** Tubuhnya, atau null kalau tidak bisa diunduh. Tiap pinjam harus dibalas satu kembali. */
    pinjam(nama) {
      let a = ada.get(nama); if (!a) { a = { n: 0, p: null }; a.janji = muat(nama).then((p) => (a.p = p), (e) => { console.warn('karakter tidak ada:', nama, e); if (!a.n) ada.delete(nama); return null; }); ada.set(nama, a); }
      a.n++; clearTimeout(a.waktu); return a.janji;
    },
    kembali(nama) { const a = ada.get(nama); if (!a || --a.n > 0) return; a.n = 0; a.waktu = setTimeout(() => a.janji.then(() => buang(nama)), tahan); },
    dapat: (nama) => ada.get(nama)?.p ?? null,
    get nama() { return [...ada.keys()]; },
  };
}

const MUAT = HP ? 34 : 48, LEPAS = HP ? 55 : 80, TAMPAK = HP ? 28 : 42;
/**
 * @param alat { pustaka, scene, hero, camera, orang: daftar orang di ramai.js, penjual: PENJUAL, bayangan() bulatan di kaki, siap() boleh mengunduh, tampak(p) }
 */
export function buatPenjaga({ pustaka, scene, hero, camera, orang, penjual, bayangan, tampak }) {
  const JENIS = { risol: (p) => p.jenis === 'risol' && p.nama.startsWith('Risol'), lele: (p) => p.jenis === 'lele', kios: (p) => p.jenis === 'warkop' && p.di[1] > 70 };
  const semua = PENJAGA_TEMPAT.map((t) => {
    const j = JENIS[t.ganti] && penjual.find(JENIS[t.ganti]), di = j ? j.penjual : t.di, o = t.ganti ? orang.find((q) => q.tetap && Math.hypot(q.x - di[0], q.z - di[1]) < .12) : null;
    return { ...t, di, jam: j ? j.jam : t.jam, o, p: null, minta: false, gagal: false, t: 3 };
  });
  let siap = false, cek = 0;
  async function ambil(h) {
    h.minta = true; if (h.o) h.o.peran = {}; const p = await pustaka.pinjam(h.nama); if (!p) { h.gagal = true; if (h.o) delete h.o.peran; return; }      // gagal: yang lama tetap di sana
    const [x, z, a] = h.di, y = h.o?.lantai ?? (teras(x, z, 1) || tinggi(x, z)); p.object.visible = false; p.object.rotation.set(0, 0, 0); if (!p.bulat) p.object.add(p.bulat = bayangan()); scene.add(p.object); h.p = p;
    if (h.duduk) { p.sit({ position: p.position.clone().set(x, y, z), heading: a }); p.position.set(x, y, z); p.heading = a; for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); p.position.y = y; } else { p.position.set(x, y, z); p.heading = a; }
    if (h.o) h.o.peran = p;
  }
  function lepas(h) { h.p.object.visible = false; h.p.object.removeFromParent(); if (h.duduk) { h.p.leave(); h.p.state = 'free'; } h.p = null; h.minta = false; pustaka.kembali(h.nama); }
  return {
    semua, mulai() { siap = true; },
    cari: (nama) => { const h = semua.find((q) => q.nama === nama); return h?.p?.object.visible ? h.p : null; },
    update(dt, jam) {
      if (!siap) return; const { x, z } = hero.position;
      if ((cek -= dt) < 0) { cek = .5; for (const h of semua) if (h.p && Math.hypot(h.di[0] - x, h.di[1] - z) > LEPAS) lepas(h); const h = !semua.some((q) => q.minta && !q.p && !q.gagal) && semua.find((q) => !q.minta && Math.hypot(q.di[0] - x, q.di[1] - z) < MUAT); if (h) ambil(h); }
      for (const h of semua) {
        const p = h.p; if (!p) continue; const c = camera.position, buka = h.o?.jam ? h.o.jam.some(([a, b]) => jam >= a && jam < b) : jam >= h.jam[0] && jam < h.jam[1];
        if (!(p.object.visible = buka && !h.o?.ambil && Math.hypot(p.position.x - c.x, p.position.z - c.z) < TAMPAK && tampak(p.position)) || !dt) continue;
        if (!h.duduk) {      // menoleh ke pemain yang mendekat, lalu kembali menghadap ke depan
          const a = x - h.di[0], b = z - h.di[1], dekat = Math.hypot(a, b) < 3.2, ke = dekat ? Math.atan2(a, b) : h.di[2], beda = Math.atan2(Math.sin(ke - h.di[2]), Math.cos(ke - h.di[2])), mau = h.di[2] + Math.max(-.8, Math.min(.8, beda)); p.heading += Math.atan2(Math.sin(mau - p.heading), Math.cos(mau - p.heading)) * Math.min(1, dt * 4);
          if (h.gerak && (h.t -= dt) < 0) { h.t = 9; if (p.state === 'free') p.act(h.gerak); }
        }
        p.update(dt); if (!h.duduk) { p.position.x = h.di[0]; p.position.z = h.di[1]; }
      }
    },
  };
}

/** Kunci milik satu tubuh; sisanya, misalnya sedang berkelahi atau tidak, tetap milik warganya. */
const TUBUH = ['object', 'props', 'bags', 'faces', 'face', 'clips', 'hips', 'mixer', 'actions', 'info', 'pace', 'height', 'weights', 'striking', 'look', 'bones', 'wish'];
/** Warga ini memakai tubuh lain untuk sementara. Mengembalikan fungsi untuk melepasnya. */
export function pinjamkanTubuh(p, baru) {
  const lama = Object.fromEntries(TUBUH.map((k) => [k, p[k]])), pakai = (isi) => {
    const a = p.object, b = isi.object; b.position.copy(a.position); b.rotation.order = a.rotation.order; b.rotation.y = a.rotation.y; b.visible = a.visible; a.parent?.add(b); a.removeFromParent();
    Object.assign(p, isi, { state: 'free', current: null, seat: null, speed: 0, bayang: undefined, halusnya: undefined });
  };
  pakai(Object.fromEntries(TUBUH.map((k) => [k, baru[k]]))); return () => pakai(lama);
}

// ---- percakapan dua anak muda di pinggir jalan ----
const layar = (t) => ['layar', t];
/** [soal, jawaban yang ditawarkan, nomor yang benar, penjelasan] */
export const SOAL = [
  ['Es teh lima ribu. Beli tiga, bayar dua puluh ribu. Kembalinya berapa?', ['Lima ribu', 'Sepuluh ribu', 'Lima belas ribu'], 0, 'Tiga gelas lima belas ribu. Jadi kembalinya lima ribu.'],
  ['Pinjam seratus ribu, bunganya sepuluh persen tiap minggu. Empat minggu lagi bunganya jadi berapa?', ['Sepuluh ribu', 'Empat puluh ribu', 'Seratus ribu'], 1, 'Sepuluh ribu dikali empat minggu. Kelihatannya kecil, padahal hampir separuh pinjamannya.'],
  ['Baju dua ratus ribu, diskon lima puluh persen. Bayarnya berapa?', ['Lima puluh ribu', 'Seratus lima puluh ribu', 'Seratus ribu'], 2, 'Separuh dari dua ratus ribu itu seratus ribu.'],
  ['Kamu dapat enam puluh ribu sehari dan makan dua puluh lima ribu. Tujuh hari, sisanya berapa?', ['Dua ratus empat puluh lima ribu', 'Tiga ratus lima puluh ribu', 'Empat ratus dua puluh ribu'], 0, 'Sisa sehari tiga puluh lima ribu. Dikali tujuh, dua ratus empat puluh lima ribu.'],
  ['Angkot sepuluh kursi, isinya empat belas orang. Berapa yang tidak kebagian kursi?', ['Dua orang', 'Empat orang', 'Enam orang'], 1, 'Empat orang. Yang satu biasanya bergelantungan di pintu.'],
];
export function pintar(g) {
  const T = g.s.tanda; if (T.soal) return { baris: [['pintar', 'Soal hari ini sudah habis. Besok saya bawa soal baru, ya.']] };
  const [tanya, pilihan, benar, sebab] = SOAL[g.s.hari % SOAL.length];
  return { baris: [['pintar', 'Mas, bantu saya bikin video hitung-hitungan, ya. Kalau jawabannya benar, saya traktir es teh.'], ['pintar', tanya]], pilihan: [
    ...pilihan.map((t, i) => ({ t, aksi: () => { T.soal = true; g.lewat(5); if (i !== benar) return { baris: [['pintar', `Belum tepat. ${sebab}`], ['pintar', 'Tidak apa-apa, Mas. Yang menonton jadi ikut belajar.']] }; g.makan(8); return { baris: [['pintar', `Betul! ${sebab}`], layar('Kamu ditraktir es teh. Badanmu terasa lebih segar.')] }; } })),
    { t: 'Lain kali saja' }] };
}
export function streamer(g) {
  const T = g.s.tanda; if (T.siaran) return { baris: [['streamer', 'Makasih tadi sudah mampir ke siaran saya, Bang. Penontonnya minta Abang datang lagi besok.']] };
  return { baris: [['streamer', 'Halo, Bang! Saya lagi siaran langsung. Yang menonton sudah dua belas orang. Mau ikut menyapa?']], pilihan: [
    { t: 'Sapa penontonnya (10 menit)', aksi: () => { T.siaran = true; g.lewat(10); const n = 5 + g.s.hari % 4 * 5; g.dapat(n, 'Hadiah penonton siaran'); return { baris: [['streamer', 'Teman-teman, ini abang ojek yang tahan banting! Wah, langsung ada yang kirim hadiah.'], layar('Dia membagi hadiah penontonnya denganmu.')] }; } },
    { t: 'Tanya game apa yang dimainkan', aksi: () => ({ baris: [['streamer', 'Game tentang anak rantau yang uangnya selalu habis sebelum tanggal muda, Bang.'], ['kamu', 'Itu game atau hidup saya?']] }) },
    { t: 'Lewat saja' }] };
}
