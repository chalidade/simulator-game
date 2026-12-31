import * as THREE from 'three';

/** Warna langit di jendela menurut jam. */
const LANGIT = [[0, '#0c1330'], [4.6, '#141b3c'], [5.8, '#e79a6a'], [7.5, '#a9cfe8'], [16, '#b4d2e4'], [17.8, '#ef8d58'], [18.8, '#2a2b55'], [24, '#0c1330']].map(([j, w]) => [j, new THREE.Color(w)]);
export const langitJam = (j, c) => { j = ((j % 24) + 24) % 24; const i = LANGIT.findIndex(([a]) => a > j), [a, p] = LANGIT[i - 1], [b, q] = LANGIT[i]; return c.copy(p).lerp(q, (j - a) / (b - a)); };
