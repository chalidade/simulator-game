// Catatan jumlah pemain: berapa yang main, sampai hari ke berapa, dan dapat ending apa.
// Yang dikirim hanya nama tonggak seperti "hari-03", sekali untuk tiap browser. Tidak ada nama, nomor pemain, atau isi permainan.
// Daftar yang sudah terkirim tinggal di browser pemain. Penghitungnya GoatCounter, tanpa cookie; lihat README.

/** Kode akun GoatCounter: bagian depan dari KODE.goatcounter.com. Selama kosong, tidak ada yang dikirim. */
export const KODE = '';
const LAMAN = 'https://chalidade.github.io/simulator-game/', SIMPAN = 'gang-sempit-hitung';

/** Hanya game yang terbit yang dihitung: bukan komputer pembuatnya, dan bukan browser yang dijalankan mesin tes. */
export const dihitung = (alamat, robot, kode = KODE) => !!kode && !robot && alamat.startsWith(LAMAN);

/**
 * simpanan: localStorage atau yang serupa, boleh gagal. kirim(nama): mengirim satu tonggak, gagal kalau tidak sampai.
 * Yang belum sampai dicoba lagi pada tonggak berikutnya atau saat game dibuka lagi.
 */
export function buatHitung({ aktif, simpanan, kirim, tanggal = () => new Date().toLocaleDateString('sv') }) {
  let d = { boleh: true, sudah: [], tunda: [], harian: '' }, jalan = null;
  try { d = { ...d, ...JSON.parse(simpanan.getItem(SIMPAN)) }; } catch { /* private window */ }
  const simpan = () => { try { simpanan.setItem(SIMPAN, JSON.stringify(d)); } catch { /* private window */ } };
  async function antre() {
    while (d.boleh && d.tunda.length) { const nama = d.tunda[0]; try { await kirim(nama); } catch { return; } if (d.tunda[0] === nama) d.tunda.shift(); simpan(); }
  }
  const dorong = () => (jalan ??= antre().finally(() => { jalan = null; }));
  const catat = (nama) => { if (!aktif || !d.boleh) return; d.tunda.push(nama); simpan(); return dorong(); };
  const sekali = (nama) => { if (!aktif || !d.boleh || d.sudah.includes(nama)) return; d.sudah.push(nama); return catat(nama); };
  const no = (hari) => String(hari).padStart(2, '0');
  return {
    aktif,
    get boleh() { return d.boleh; },
    /** Pemain menolak dihitung: yang belum terkirim ikut dibuang. */
    atur(ya) { d.boleh = ya; if (!ya) d.tunda = []; simpan(); },
    buka: () => sekali('buka'),
    /** Tombol main ditekan, sebelum video pembuka. Sekali sehari dicatat juga sebagai pemain hari itu. */
    mulai() { if (aktif && d.boleh && d.harian !== tanggal()) { d.harian = tanggal(); catat('main-harian'); } return sekali('mulai'); },
    hari: (hari) => sekali(`hari-${no(hari)}`),
    selesai: (hari, ending) => { const p = sekali(`hari-${no(hari)}-selesai`); return ending ? sekali(`ending-${ending}`) : p; },
  };
}

export const hitungDiBrowser = () => buatHitung({
  aktif: dihitung(location.href, navigator.webdriver),
  simpanan: { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) },
  kirim: (nama) => fetch(`https://${KODE}.goatcounter.com/count?p=${encodeURIComponent(nama)}&e=true&rnd=${Math.random().toString(36).slice(2)}`, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }),
});
