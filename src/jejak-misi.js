import { FONT, board } from './bahan.js';
import { bekas } from './misi-suasana.js';

/** Bekas misi di dinding gang: selebaran soal dompet, dan tulisan di samping kamar Dodi. Dilukis ulang hanya kalau isinya berubah. */
export function buatJejakMisi(scene) {
  const TEMPAT = {
    selebaran: { w: .52, h: .7, di: [-1.685, 1.45, -2.9], lukis(g, w, h, [judul, ...baris]) { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3262c'; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#fff'; g.font = `${h * .13}px ${FONT}`; g.fillText(judul, w / 2, h * .13, w * .9); g.fillStyle = '#23262d'; g.font = `700 ${h * .068}px sans-serif`; baris.forEach((t, i) => g.fillText(t, w / 2, h * (.78 + i * .1), w * .9)); g.fillStyle = '#c9c2b0'; g.fillRect(w * .28, h * .3, w * .44, h * .38); g.fillStyle = '#6f675d'; g.beginPath(); g.arc(w / 2, h * .42, h * .07, 0, 7); g.fill(); g.fillRect(w * .36, h * .53, w * .28, h * .15); } },
    tembok: { w: 1.15, h: .62, di: [-1.68, 1.35, -28.0], lukis(g, w, h, baris) { g.clearRect(0, 0, w, h); g.fillStyle = '#1762a8'; g.font = `${h * .36}px ${FONT}`; baris.forEach((t, i) => g.fillText(t, w / 2, h * (.28 + i * .44), w * .96)); }, tembus: true },
  }, kini = {};
  return (g) => { const b = bekas(g); for (const [id, T] of Object.entries(TEMPAT)) {
    const isi = b[id], kunci = isi?.join() ?? ''; if (kini[id]?.kunci === kunci) continue; if (kini[id]?.papan) { scene.remove(kini[id].papan); kini[id].papan.material.map?.dispose(); kini[id].papan.geometry.dispose(); }
    let papan = null; if (isi) { papan = board(T.w, T.h, (g2, w, h) => T.lukis(g2, w, h, isi)); if (T.tembus) { papan.material.transparent = true; papan.material.alphaTest = .3; } papan.position.set(...T.di); papan.rotation.y = Math.PI / 2; scene.add(papan); } kini[id] = { kunci, papan };
  } };
}
