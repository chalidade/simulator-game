import { kotak, titik } from './layar.js';

export const DIAM = .14, LARI = .9, BERHENTI_LARI = .78;      // bagian dari jari-jari lingkaran
/** Geseran jari (1 = tepi lingkaran) menjadi arah dan kuatnya. Sampai mentok berarti lari, dan baru berhenti lari sesudah ditarik cukup jauh supaya tidak bolak-balik. */
export function olahStik(x, y, sedangLari = false) {
  const l = Math.hypot(x, y); if (l < DIAM) return { x: 0, y: 0, lari: false };
  const k = (Math.min(1, l) - DIAM) / (1 - DIAM); return { x: x / l * k, y: y / l * k, lari: l >= (sedangLari ? BERHENTI_LARI : LARI) };
}
/** Pengali untuk berjalan kaki: geseran kecil sudah jalan pelan, dan jalan biasa tercapai sebelum mentok. */
export const langkah = (x, y) => { const l = Math.hypot(x, y); return l ? Math.min(1, .35 + l * .9) / l : 0; };

/** Lingkaran muncul di tempat ibu jari menyentuh sudut kiri bawah, dan kembali ke tempatnya waktu dilepas. */
export function buatStik(daerah, cincin, knob) {
  const s = { x: 0, y: 0, lari: false }; let jari = null, pusat = [0, 0], r = 1;
  const pasang = (x, y) => { Object.assign(s, olahStik(x, y, s.lari)); const l = Math.max(1, Math.hypot(x, y)); knob.style.transform = `translate(${x / l * r}px, ${y / l * r}px)`; cincin.classList.toggle('lari', s.lari); };
  const geser = (e) => { const [x, y] = titik(e); pasang((x - pusat[0]) / r, (y - pusat[1]) / r); };
  const lepas = (e) => { if (e.pointerId !== jari) return; jari = null; pasang(0, 0); knob.style.transform = cincin.style.transform = ''; cincin.classList.remove('dipegang'); };
  daerah.onpointerdown = (e) => {
    if (jari !== null) return; jari = e.pointerId; daerah.setPointerCapture(jari); cincin.style.transform = '';
    const c = kotak(cincin), d = kotak(daerah), [x, y] = titik(e), a = c.width / 2, jepit = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi)); r = a * .72;
    pusat = [jepit(x, d.left + a, d.right - a), jepit(y, d.top + a, d.bottom - a)]; cincin.style.transform = `translate(${pusat[0] - c.left - a}px, ${pusat[1] - c.top - a}px)`; cincin.classList.add('dipegang'); geser(e);
  };
  daerah.onpointermove = (e) => { if (e.pointerId === jari) geser(e); }; daerah.onpointerup = daerah.onpointercancel = daerah.onlostpointercapture = lepas; return s;
}
