// Gambar kecil tiap barang di tas, 24 x 24, satu warna. Baju memakai gambar yang sama; yang membedakan namanya.
const KERTAS = 'M5 2h10l4 4v16H5zm3 7v1.600h8V9zm0 3.700v1.600h8v-1.600zm0 3.700V18h5v-1.600z', BAJU = 'M8.5 2 2 5.5 4 11l3-1v12h10V10l3 1 2-5.500L15.5 2a3.6 3.6 0 0 1-7 0z';
const KOTAK = 'M3 7l9-4.500L21 7v10l-9 4.500L3 17zm9 2 5.5-2.700L12 3.9 6.5 6.300zM11 19V10.800L4.8 7.900V16z';
export const IKON = {
  ricecooker: 'M10 2h4v2.500h-4zM5 6h14v3H5zM3.5 10.500h17V18a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3zm6.5 3v4h4v-4z', legalisir: 'M5 2h14v11.500a5 5 0 0 0-5 8.500H5zm3 4v1.600h8V6zm0 3.700v1.600h8V9.700zM17 14.500a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',
  bekal: 'M7 3h10v3H7zM3 7.500h18v4H3zM4 13h16v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', ktp: 'M2 5h20v14H2zm3 3v6h5V8zm7 .5V10h7V8.500zm0 3V13h7v-1.500zm-7 4V17h14v-1.500z', ijazah: 'M2 4h20v12h-5v5l-2.5-1.800L12 21v-5H2zm4 3.500V9h12V7.500zm0 3.500v1.500h7V11z',
  kuitansi: 'M5 2l2 1.500L9.3 2l2.7 1.500L14.7 2 17 3.5 19 2v20l-2-1.5-2.3 1.5-2.7-1.500L9.3 22 7 20.5 5 22zm3 5v1.600h8V7zm0 4v1.600h8V11zm0 4v1.600h5V15z', kipas: 'M12 2a7.5 7.5 0 0 1 1.5 14.900V19H17v3H7v-3h3.500v-2.100A7.5 7.5 0 0 1 12 2zm0 6V4.200A2.2 2.2 0 0 1 12 8zm1.3 2.2 3.3 1.900a2.2 2.2 0 0 1-3.3-1.900zm-2.6 0a2.2 2.2 0 0 1-3.3 1.900z',
  jashujan: 'M12 1.500a5 5 0 0 0-5 5L2.5 14l3 1.500L7 13v9h10v-9l1.5 2.5 3-1.500L17 6.500a5 5 0 0 0-5-5zm0 2.500a2.5 2.5 0 0 1 2.5 3h-5A2.5 2.5 0 0 1 12 4z', foto: 'M2 3h20v18H2zm3 3v12h14V6zm1.5 10.5 3.5-5 2.5 3 2-2 3 4zM15.5 7.500a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
  nasi: 'M12 3 21.5 19.500h-19zm0 5.500L7.5 17h9z', roti: 'M7 5h10a5 5 0 0 1 3 9v6H4v-6a5 5 0 0 1 3-9zm.5 4L6 11l1.2 1L9 10zm4.5 0-1.5 2 1.2 1 1.8-2zm4.5 0L15 11l1.2 1L18 10z',
  gorengan: 'M7 5h10a5 5 0 0 1 3 9v6H4v-6a5 5 0 0 1 3-9z', botol: 'M9.5 1.500h5V6l3 4v11.500h-11V10l3-4zM8.500 13v4h7v-4z',
  galon: 'M9.5 1.500h5V5l3.5 3v3l-1 1 1 1v3l-1 1 1 1v4H6v-4l1-1-1-1v-3l1-1-1-1V8l3.5-3z', paket: KOTAK, domisili: KERTAS, sukuan: KERTAS, baju: BAJU,
};
export const ikonBarang = (id, jenis) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('fill-rule', 'evenodd'); p.setAttribute('d', IKON[id] ?? (jenis === 'Baju' ? BAJU : jenis === 'Surat' ? KERTAS : KOTAK)); s.append(p); return s; };
