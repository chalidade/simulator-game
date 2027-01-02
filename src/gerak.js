// Gerak alami di atas klip (vendor/character-3d/motion.js): kaki menapak, badan condong, tangan dan kepala menyusul, mendarat dengan lutut, jatuh seperti sungguhan.
// Pemain selalu memakainya selagi dimainkan, orang lain hanya di dekat pemain. Adegan, percakapan, dan kendaraan mengatur pose sendiri, jadi di sana klipnya dibiarkan polos.
import * as THREE from 'three';
import { Motion } from '../vendor/character-3d/motion.js';
import { rinci } from './mutu.js';
import { lantai } from './panjat.js';

const { hypot, min, max, sin, cos, atan2 } = Math, KEPALAN = { pukul: .82, tendang: 1 }, LANGKAH = .6, TEPI = new THREE.Vector3(), ATAS = new THREE.Vector3(0, 1, 0);
/** Jarak orang yang ikut bergerak alami; di tingkat Rendah lebih dekat. */
export const jarakGerak = () => (rinci.orang <= 3 ? 5 : 9);
/** Lantai di bawah orang lain: tanah, trotoar, atau teras. Kalau dia berdiri di tempat lain, setinggi kakinya sendiri. */
const tanah = (x, z, y) => { const t = lantai([], x, z, y); return Math.abs(t - y) > .2 ? y : t; };

const hidup = { pusat: null };
/** Titik yang dikelilingi orang-orang yang bergerak alami: pemain. */
export const pusatGerak = (p) => { hidup.pusat = p; };
/** Pengganti `p.update(dt)` untuk orang lain: bergerak alami kalau dekat, klip polos kalau jauh atau sedang duduk. */
export function gerakkan(p, dt) {
  const c = hidup.pusat, q = p.position, dekat = c && p.actions?.Walk && p.state !== 'sitting' && p.state !== 'riding' && hypot(q.x - c.x, q.z - c.z) < jarakGerak();
  if (!dekat) { if (p.motion) p.motion.paused = true; p.update(dt); return; }
  const m = p.motion ?? new Motion(p, { ground: tanah }); m.detail = rinci.orang <= 3 ? 1 : 2; m.paused = false; p.update(dt); m.paused = true;
}

/** Titik di tepi benda tempat telapak bertumpu waktu naik, kiri dan kanan. */
export function tumpuan({ kotak: b, dari, x, z, y, tepi, arah }) {
  if (tepi) { const [a, c, e] = tepi, s = sin(arah), k = cos(arah); return { Left: [a + s * .06 + k * .2, c, e + k * .06 - s * .2], Right: [a + s * .06 - k * .2, c, e + k * .06 + s * .2] }; }
  const jepit = THREE.MathUtils.clamp, ex = jepit(dari.x, b.x0, b.x1), ez = jepit(dari.z, b.z0, b.z1), d = hypot(x - dari.x, z - dari.z) || 1, mx = (x - dari.x) / d, mz = (z - dari.z) / d;
  return { Left: [ex + mx * .07 + mz * .19, y, ez + mz * .07 - mx * .19], Right: [ex + mx * .07 - mz * .19, y, ez + mz * .07 + mx * .19] };
}

/**
 * Gerak alami pemain.
 * @param alat { hero, pijakan(x, z), panjat, pandang(dari, arah, jauh): jarak bebas }
 */
export function buatGerakPemain({ hero, pijakan, panjat, pandang }) {
  const m = new Motion(hero, { ground: (x, z, y) => lantai(pijakan(x, z), x, z, y) }); m.paused = true; m.enabled = false; pusatGerak(hero.position); let memegang = false;
  const bebas = (arah) => { const p = hero.position, d = pandang({ x: p.x, y: p.y + 1.3, z: p.z }, arah, 1); return d < 1 ? d + .12 : null; };      // pandang berhenti 12 cm di depan tembok
  function pegang() {      // naik ke atas benda: telapaknya bertumpu di tepinya sampai badannya lewat
    const g = panjat.gantung, n = g ?? panjat.naik, t = n ? n.t / (n.lama ?? 1) : 1, naik = n && (g ? g.t > .08 : n.y - n.dari.y > .55 && t > .04 && t < (n.tarikan ? .74 : .62));
    if (naik) { const k = tumpuan(n); for (const s in k) m.hand(s, TEPI.set(...k[s]), ATAS); } else if (memegang) { m.hand('Left', null); m.hand('Right', null); } memegang = !!naik;
  }
  return {
    /** Di puncak lompatan: badannya belum turun, jadi celah di bawahnya terlewati. */
    get melayang() { const t = hero.state === 'action' && hero.current === 'Jump' ? hero.actions.Jump.time : 0; return t > .34 && t < .88; },
    /** Pengganti `hero.update(dt)` di loop utama. main: pemain sedang bebas bergerak. */
    update(dt, main) { m.enabled = main; m.airborne = panjat.sibuk; pegang(); m.paused = false; hero.update(dt); m.paused = true; },
    /** Sesudah tabrakan: berapa dia didorong tembok. Kalau terus menabrak, dia berhenti dan menaruh tangannya di tembok. */
    tembok(x, z, dt) { if (memegang) return; m.paused = false; m.blocked(x, z, dt, bebas); m.paused = true; },
    /** Lompat; ditekan sekali lagi di udara: lompat kedua. Selagi naik ke atas benda tidak ada lompat kedua. */
    lompat() { if (panjat.sibuk) return false; m.paused = false; const ya = hero.jump(); m.paused = true; return ya; },
    /** Memukul atau menendang: maju sampai sejauh tangan atau kakinya, menghadap lawan, tepat waktu pukulannya sampai. Mengembalikan false kalau tidak bisa. */
    terjang(ke, jenis, lama) {
      if (!m.ok || !m.enabled) return false; const p = hero.position, dx = ke.x - p.x, dz = ke.z - p.z, d = hypot(dx, dz) || .01, maju = max(0, min(LANGKAH, d - KEPALAN[jenis])), arah = atan2(dx, dz);
      const kosong = maju > .02 ? pandang({ x: p.x, y: p.y + 1, z: p.z }, { x: dx / d, y: 0, z: dz / d }, maju + .3) - .3 : 0, l = max(0, min(maju, kosong));
      m.warp({ position: TEPI.set(p.x + sin(arah) * l, p.y, p.z + cos(arah) * l), heading: arah, seconds: lama }); return true;
    },
    motion: m,
  };
}
