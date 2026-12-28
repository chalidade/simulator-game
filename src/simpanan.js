// Simpan dan muat: lima slot yang diisi pemain, dan awal tiap hari yang disimpan otomatis.
// Simpanan otomatis yang sedang dimainkan tetap punya kuncinya sendiri di main.js. Semuanya tinggal di browser pemain.
export const JUMLAH_SLOT = 5;
const SLOT = (i) => `gang-sempit-slot-${i}`, AWAL = 'gang-sempit-awal-', ENDINGKU = 'gang-sempit-ending';

/** gudang: localStorage atau yang serupa. versi: simpanan dari versi lain dianggap kosong. */
export function buatSimpanan(gudang, versi, kini = () => Date.now()) {
  const baca = (k) => { try { const d = JSON.parse(gudang.getItem(k)); return d?.s?.versi === versi && d.s.hari >= 1 ? d : null; } catch { return null; } };
  const tulis = (k, d) => { try { gudang.setItem(k, JSON.stringify({ ...d, pada: kini() })); return true; } catch { return false; } };
  const endingku = () => { try { const l = JSON.parse(gudang.getItem(ENDINGKU)); return Array.isArray(l) ? l : []; } catch { return []; } };
  return {
    slot: () => Array.from({ length: JUMLAH_SLOT }, (_, i) => baca(SLOT(i + 1))),
    /** Kembali: false kalau browsernya menolak menyimpan. */
    simpan: (i, d) => tulis(SLOT(i), d),
    hapus(i) { try { gudang.removeItem(SLOT(i)); } catch { /* jendela pribadi */ } },
    /** Pagi hari ini, sebelum ada pilihan apa pun. Hari yang sama dari permainan sebelumnya ditimpa. */
    catatAwal: (d) => tulis(AWAL + d.s.hari, d),
    awal: () => Array.from({ length: 31 }, (_, i) => baca(AWAL + (i + 1))).filter(Boolean),
    temukan(id) { const l = endingku(); if (!l.includes(id)) try { gudang.setItem(ENDINGKU, JSON.stringify([...l, id])); } catch { /* jendela pribadi */ } },
    endingku,
    ada() { return this.slot().some(Boolean) || this.awal().length > 0; },
  };
}
