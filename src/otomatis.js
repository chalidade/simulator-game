// Quest sampingan mulai sendiri begitu pemain sampai di tempatnya, tanpa menekan tombol. Di sini hanya aturannya: kapan boleh mulai, dan kapan harus menunggu.
// Yang ditolak tidak langsung bertanya lagi: pemain harus pergi dulu, dan waktunya harus lewat.

export const OTOMATIS = { jauh: 18, menit: 45, napas: 2.5 };

export function buatOtomatis() {
  const ingat = new Map(); let napas = OTOMATIS.napas;      // ingat: id ke { hari, menit, x, z, pergi }
  return {
    /** Dipanggil tiap gambar. bebas: pemain sedang memegang kendali. */
    update(dt, bebas, [x, z]) { napas = bebas ? Math.max(0, napas - dt) : OTOMATIS.napas; for (const e of ingat.values()) if (!e.pergi && Math.hypot(e.x - x, e.z - z) > OTOMATIS.jauh) e.pergi = true; },
    /** sekali: paling banyak sekali sehari. Yang sudah selesai tidak ditawarkan lagi oleh pemanggilnya. */
    boleh(id, { hari, menit }, sekali = false) { if (napas > 0 || !id) return false; const e = ingat.get(id); return !e || e.hari !== hari || !sekali && e.pergi && menit - e.menit >= OTOMATIS.menit; },
    mulai(id, { hari, menit }, [x, z]) { ingat.set(id, { hari, menit, x, z, pergi: false }); },
    lupakan() { ingat.clear(); napas = OTOMATIS.napas; },
  };
}
const KELUAR = /nanti|belum|lain kali|tidak jadi|lewat saja|biarkan saja/i;
/** Yang mulai sendiri selalu bisa ditunda: kalau percakapannya tidak punya jalan keluar, ditambahkan. */
export const denganNanti = (node) => { const l = (node?.pilihan ?? []).filter(Boolean); return !l.length || l.some((p) => KELUAR.test(p.t)) ? node : { ...node, pilihan: [...l, { t: 'Nanti saja' }] }; };
