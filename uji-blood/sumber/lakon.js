// Jalannya adegan: di mana kamera, kendaraan, dan orang pada detik t. Versi Blood-nya di blood/main.blood harus sama persis.
export const KAMERA = [13, 8, 3, -2, -7], ARAH = [-0.0529833, 0.7051190, 0.0529833, 0.7051190];
export const BANYAK = [{ mobil: 5, motor: 4, balik: 5, jauh: 12, dekat: 4 }, { mobil: 14, motor: 14, balik: 14, jauh: 60, dekat: 24 }];
const lingkar = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
export const kameraX = (t) => 3 + 10 * Math.cos(t * Math.PI / 10), arahPemain = (t) => (Math.sin(t * Math.PI / 10) > 0 ? -1 : 1);
export const petak = (x) => KAMERA.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(KAMERA[b] - x) ? i : b), 0);
/** jenis: [{ motor, pelan }]. Mengembalikan [{ rupa, x(t), z, h }]. */
export function kendaraan(jenis, q) {
  const mobil = jenis.flatMap((j, i) => (j.motor ? [] : [i])), motor = jenis.flatMap((j, i) => (j.motor ? [i] : [])), l = [];
  for (let i = 0; i < q.mobil; i++) l.push({ rupa: mobil[i % mobil.length], x0: -95 + 140 * i / q.mobil, v: -7, z: 10.9 });
  for (let i = 0; i < q.motor; i++) l.push({ rupa: motor[i % motor.length], x0: -90 + 140 * i / q.motor, v: -8, z: 8.9 });
  for (let i = 0; i < q.balik; i++) l.push({ rupa: i % 2 ? motor[(i * 3 + 1) % motor.length] : mobil[(i * 3 + 2) % mobil.length], x0: -80 + 140 * i / q.balik, v: 6.5, z: 4.7 });
  return l;
}
export const letak = (k, t) => lingkar(k.x0 + k.v * t, -95, 45);
export const pejalan = (i, n, t) => { const a = i % 2 ? 1 : -1; return { x: lingkar(-70 + 100 * i / n + a * 1.25 * t, -70, 30), z: (i % 4 < 2 ? 2.1 : 14.1) + (i % 3) * .35, a, pose: Math.floor(t * 1.25 / 1.413 / 1.1 * 8 + i * 1.7) % 8 }; };
export const dekat = (i, n, t) => { const a = i % 2 ? 1 : -1; return { x: lingkar(-22 + 38 * i / n + a * 1.4 * t, -22, 16), z: (i % 4 < 2 ? 1.8 : 13.6) + (i % 3) * .5, a }; };
