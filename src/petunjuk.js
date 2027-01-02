// Petunjuk tombol untuk pemain baru: satu per satu, muncul waktu dibutuhkan, dan hilang begitu pemain melakukannya.
// Yang sudah bisa tidak pernah diajari lagi, dan yang diabaikan berhenti ditawarkan sesudah beberapa kali.
const SIMPAN = 'gang-sempit-petunjuk';
export const LAMA = 10, ULANG = 50, SELA = 5, KALI = 3, CENTANG = .9;      // detik; KALI = paling banyak ditampilkan

/**
 * siap(k): waktunya diajarkan. laptop dan hp: kalimatnya, [ ] menjadi gambar tombol. sorot: tombol yang berkedip.
 * k: keadaan dari main.js { tiba, naik, gantung, bis, jenis, lari, pilihan, pesan, radio, barang, jalan, main, tahu(id) }
 */
export const PETUNJUK = [
  { id: 'laga', segera: true, kali: 2, siap: (k) => k.laga, laptop: '[F] pukul, [G] tendang, tahan [V] menangkis, [Q] menghindar', hp: 'Lawan mengangkat tangan? Tahan Tangkis, atau sentuh Hindar', sorot: '#laga' },
  { id: 'gantung', segera: true, siap: (k) => k.gantung, laptop: 'Tekan [W] untuk naik, atau [S] untuk melepas pegangan', hp: 'Dorong lingkaran ke atas untuk naik, ke bawah untuk melepas pegangan', sorot: '#cincin' },
  { id: 'jalan', segera: true, siap: (k) => !k.naik && !k.gantung, laptop: 'Tekan [W] [A] [S] [D] untuk berjalan', hp: 'Geser lingkaran di kiri bawah untuk berjalan', sorot: '#cincin' },
  { id: 'gas', segera: true, siap: (k) => k.naik, laptop: 'Tekan [W] untuk jalan, [S] untuk mengerem, [A] [D] untuk belok', hp: 'Dorong lingkaran ke atas untuk jalan, ke bawah untuk mengerem', sorot: '#cincin' },
  { id: 'lari', segera: true, siap: (k) => !k.naik && !k.gantung && k.tahu('jalan') && (k.tiba || k.jalan > 14), laptop: 'Tahan [Shift] sambil berjalan untuk berlari', hp: 'Geser lingkaran sampai mentok untuk berlari', sorot: '#cincin' },
  { id: 'bicara', segera: true, siap: (k) => !k.tiba && !k.naik && k.pilihan, laptop: 'Tekan [E] untuk melakukan yang tertulis di bawah ini', hp: 'Sentuh tombol kuning untuk melakukan yang tertulis di situ', sorot: '#ajak' },
  { id: 'kamera', siap: (k) => !k.tiba && !k.naik && k.jalan > 4, laptop: 'Tahan klik kiri lalu geser mouse untuk melihat sekeliling', hp: 'Geser jari di layar untuk melihat sekeliling' },
  { id: 'dicari', segera: true, kali: 1, siap: (k) => !k.tiba && k.dicari > 0, laptop: 'Kamu dicari. Jauhi orang supaya mereda, atau buka ponsel, pilih Dicari', hp: 'Sirene menyala: kamu dicari. Jauhi orang supaya mereda, atau buka ponsel dan pilih Dicari', sorot: '#dicari' },
  { id: 'peta', siap: (k) => !k.tiba && k.jalan > 18, laptop: 'Tekan [M] untuk membuka peta', hp: 'Sentuh peta kecil di kiri atas untuk membuka peta', sorot: '#radar' },
  { id: 'ponsel', siap: (k) => !k.tiba && !k.naik && (k.pesan > 0 && k.jalan > 8 || k.main > 150), laptop: (k) => `${k.pesan ? 'Ada pesan baru. ' : ''}Tekan [P] untuk membuka ponsel`, hp: (k) => `${k.pesan ? 'Ada pesan baru. ' : ''}Sentuh gambar ponsel untuk membukanya`, sorot: '#buka-hp' },
  { id: 'turun', siap: (k) => k.naik && k.tahu('gas'), laptop: 'Berhenti dulu, lalu tekan [E] untuk turun', hp: 'Berhenti dulu, lalu sentuh tombol kuning untuk turun' },
  { id: 'radio', siap: (k) => k.naik && k.radio && k.tahu('turun'), laptop: 'Tekan [R] untuk mengganti siaran radio', hp: 'Sentuh gambar radio untuk mengganti siaran', sorot: '#radio' },
  { id: 'tas', siap: (k) => !k.tiba && !k.naik && k.barang, laptop: 'Barang baru masuk ke tasmu. Tekan [I] untuk melihatnya', hp: 'Barang baru masuk ke tasmu. Sentuh tombol garis tiga, lalu pilih Tas', sorot: '#buka-menu' },
  { id: 'lompat', siap: (k) => !k.tiba && !k.naik && k.main > 210, laptop: 'Tekan [Spasi] untuk melompat, atau naik ke mobil, peti, dan tepi atap', hp: 'Sentuh panah ke atas untuk melompat, atau naik ke mobil, peti, dan tepi atap', sorot: '#lompat' },
  { id: 'setelan', kali: 1, siap: (k) => !k.tiba && k.main > 300, laptop: 'Lupa tombolnya? Tekan [Esc], lalu pilih Setelan', hp: 'Lupa caranya? Sentuh tombol garis tiga, lalu pilih Setelan', sorot: '#buka-menu' },
];
const DASAR = ['jalan', 'lari', 'bicara', 'kamera'];      // pasti sudah bisa kalau sudah sampai hari kedua

/** Aturan kapan petunjuk muncul, tanpa tampilan. simpanan: localStorage atau yang serupa. */
export class Petunjuk {
  constructor(simpanan) {
    this.simpanan = simpanan; let d = {}; try { d = JSON.parse(simpanan?.getItem(SIMPAN)) ?? {}; } catch { /* rusak atau jendela pribadi */ }
    this.bisa = new Set(Array.isArray(d.bisa) ? d.bisa : []); this.mati = d.mati === true; this.bersih();
  }
  bersih() { this.kini = null; this.sisa = 0; this.selesai = 0; this.sela = 1; this.kali = {}; this.tunggu = {}; this.jalan = this.main = this.lari = this.gas = 0; this.banyak = null; this.barang = false; }
  simpan() { try { this.simpanan?.setItem(SIMPAN, JSON.stringify({ bisa: [...this.bisa], mati: this.mati })); } catch { /* jendela pribadi */ } }
  tahu(id) { return this.bisa.has(id); }
  /** Pemain melakukannya sendiri, dengan atau tanpa petunjuk. */
  sudah(...daftar) { const baru = daftar.filter((id) => !this.bisa.has(id)); if (!baru.length) return; for (const id of baru) this.bisa.add(id); if (this.kini && baru.includes(this.kini.id)) { this.selesai = CENTANG; this.sisa = 0; } this.simpan(); }
  aktif(ya) { this.mati = !ya; this.kini = null; this.simpan(); }
  ulang() { this.bisa.clear(); this.mati = false; this.bersih(); this.simpan(); }
  /** Dipanggil waktu masuk ke sebuah hari. Isi tas pagi itu tidak dianggap barang baru. */
  hari(n) { if (n > 1) this.sudah(...DASAR); this.banyak = null; this.barang = false; this.kini = null; }
  /** Satu langkah selagi pemain bebas bergerak. sibuk: sedang tegang atau layar dipakai hal lain. Mengembalikan petunjuk yang tampil, atau null. */
  update(dt, k) {
    if (k.gerak && !k.naik) { this.jalan += dt; if (this.jalan > 1.2) this.sudah('jalan'); } if (k.gerak && !k.naik && k.lari && (this.lari += dt) > .8) this.sudah('lari');
    if (k.naik && k.gerak && (this.gas += dt) > 2) this.sudah('gas');
    this.main += dt; if (this.banyak !== null && k.isi > this.banyak) this.barang = true; this.banyak = k.isi;
    if (this.mati) return this.kini = null;
    const lihat = { ...k, jalan: this.jalan, main: this.main, barang: this.barang, tahu: (id) => this.tahu(id) };
    if (this.selesai > 0) { if ((this.selesai -= dt) <= 0) { this.kini = null; this.sela = SELA; } return this.kini; }
    for (const id in this.tunggu) this.tunggu[id] -= dt;
    if (this.kini) {
      const p = this.kini; if (k.sibuk || !p.siap(lihat)) { this.kini = null; this.sela = 1; }      // keadaannya berubah: tidak dihitung diabaikan
      else if ((this.sisa -= dt) <= 0) { this.kini = null; this.sela = SELA; this.kali[p.id] = (this.kali[p.id] ?? 0) + 1; this.tunggu[p.id] = ULANG; }
      return this.kini;
    }
    if ((this.sela -= dt) > 0 || k.sibuk) return null;
    const p = PETUNJUK.find((p) => !this.bisa.has(p.id) && (this.kali[p.id] ?? 0) < (p.kali ?? KALI) && !(this.tunggu[p.id] > 0) && (p.segera || !k.tulisan) && p.siap(lihat));
    if (p) { this.kini = p; this.sisa = LAMA; } return this.kini;
  }
}

/** Kalimatnya untuk laptop atau HP. */
export const kalimat = (p, hp, k = {}) => { const t = hp ? p.hp : p.laptop; return typeof t === 'function' ? t(k) : t; };

/** Pasang di layar: kotak #petunjuk, tombol yang berkedip, dan dua pilihan di Setelan. */
export function buatPetunjuk({ hp }) {
  const $ = (q) => document.querySelector(q), kotak = $('#petunjuk'), saklar = $('#petunjuk-aktif'); let simpanan = null; try { simpanan = localStorage; } catch { /* diblokir */ }
  const p = new Petunjuk(simpanan); let tampil = '', sorot = null;
  const gambar = (k) => {
    const kini = p.kini, teks = kini ? kalimat(kini, hp(), k ?? {}) : '', kunci = `${teks}|${p.selesai > 0}`; if (kunci === tampil) return; tampil = kunci;
    sorot?.classList.remove('sorot'); sorot = kini?.sorot && !p.selesai ? $(kini.sorot) : null; sorot?.classList.add('sorot');
    kotak.hidden = !kini; if (!kini) return; kotak.classList.toggle('selesai', p.selesai > 0);
    kotak.replaceChildren(...teks.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => (t[0] === '[' ? Object.assign(document.createElement('kbd'), { textContent: t.slice(1, -1) }) : t)));
  };
  saklar.checked = !p.mati; saklar.onchange = () => { p.aktif(saklar.checked); gambar(); };
  $('#petunjuk-ulang').onclick = (e) => { p.ulang(); saklar.checked = true; gambar(); e.currentTarget.textContent = 'Siap. Petunjuknya muncul lagi waktu kamu main'; };
  return { aturan: p, sudah: (...id) => p.sudah(...id), hari: (n) => { p.hari(n); gambar(); }, update(dt, k) { p.update(dt, k); gambar(k); }, sembunyi() { if (p.kini && !p.selesai) p.kini = null; gambar(); } };
}
