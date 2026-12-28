// Menu di layar judul. Satu tombol besar: lanjutkan, atau main untuk pemain baru. Cara memulai ulang baru muncul sesudah "Main baru" ditekan.
const $ = (q) => document.querySelector(q);

export function aturMenuAwal() {
  const pilih = (baru) => { $('#m-lanjut').hidden = baru; $('#m-baru').hidden = !baru; };
  return {
    /** Ada permainan yang bisa dilanjutkan. */
    punya(teks, ket, hari) {
      const l = $('#lanjutkan'); l.firstElementChild.textContent = teks; l.lastElementChild.textContent = ket; $('#judul').classList.add('kembali'); pilih(false);
      $('#baru b').textContent = 'Mulai dari kampung'; $('#baru small').textContent = 'Dengan video pembuka'; $('#langsung b').textContent = 'Langsung ke hari pertama';
      const g = $('#m-ganti'); g.hidden = false; g.textContent = `Permainanmu di hari ke-${hari} akan diganti. Yang sudah kamu simpan di slot tetap aman.`;
      const kembali = () => { pilih(false); $('#main-baru').focus({ preventScroll: true }); }; $('#m-kembali').hidden = false; $('#m-kembali').onclick = kembali;
      $('#main-baru').onclick = () => { pilih(true); $('#baru').focus({ preventScroll: true }); };
      $('#m-baru').onkeydown = (e) => { if (e.code === 'Escape') { e.stopPropagation(); kembali(); } };
    },
  };
}
