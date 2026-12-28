/** HP dan tablet: memori dan tenaganya jauh lebih kecil, jadi gambarnya lebih kecil dan orang di jalan lebih sedikit. */
export const HP = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
/** Alamat aset. Hasil build punya salinan kecil untuk HP di folder hp/ (dibuat tools/build.mjs). */
export const alamat = (berkas) => `./${HP && globalThis.ADA_HP ? 'hp/' : ''}${berkas}`;
