/** HP dan tablet: memori dan tenaganya jauh lebih kecil, jadi gambarnya lebih kecil dan orang di jalan lebih sedikit. */
export const HP = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
/** Pengali jarak orang dan kendaraan yang digambar. Turun sendiri di perangkat yang tidak kuat, lihat irama.js. */
export const jangkau = { kali: HP ? .6 : 1 };
/** Alamat aset. Hasil build punya salinan kecil untuk HP di folder hp/, dan sidik isi tiap berkas di window.ASET (dibuat tools/build.mjs). Berkas yang alamatnya bersidik disimpan di perangkat oleh sw.js. */
export const alamat = (berkas) => { const s = globalThis.ASET, v = s?.[HP ? 'hp' : 'penuh'][berkas]; return `./${HP && s ? 'hp/' : ''}${berkas}${v ? `?v=${v}` : ''}`; };
