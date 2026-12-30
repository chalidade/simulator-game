import { kotak, titik } from './layar.js';

// Gembok putar: putar angkanya pelan-pelan sampai bunyi klik, berhenti sebentar, lalu cari klik berikutnya.
// Aturannya di `buatPutaran`, tidak tahu apa-apa soal tampilan. Papannya dijalankan oleh tangkas.js.
export const ANGKA = 40, KLIK = 3;
export const ATUR_GEMBOK = { diam: .5, pas: 2.2, cepat: 16, bising: .011, lewat: .1, reda: .035, laju: 9 };      // cepat: angka per detik yang masih pelan; diam: detik berhenti di klik sampai kuncinya tersangkut
const A = ATUR_GEMBOK, selisih = (a, b) => { const d = (((a - b) % ANGKA) + ANGKA) % ANGKA; return d > ANGKA / 2 ? d - ANGKA : d; };

/** acak: () => 0..1. `putar(n)` menggeser n angka; `langkah(dt)` mengembalikan kejadiannya: detik, klik, lewat, kena, buka, ribut. */
export function buatPutaran(acak = Math.random) {
  const s = { letak: 0, sasaran: 0, kena: 0, bising: 0, klik: false, diam: 0, laju: 0, geser: 0, selesai: null }, cari = () => { s.sasaran = Math.round(s.letak + 10 + acak() * 20) % ANGKA; s.klik = false; s.diam = 0; }; cari();
  s.putar = (n) => { if (s.selesai === null) s.geser += n; };
  s.langkah = (dt) => {
    const l = []; if (s.selesai !== null || !dt) return l; const n = s.geser; s.geser = 0; s.laju += (Math.abs(n) / dt - s.laju) * Math.min(1, dt * 12); s.bising = Math.max(0, s.bising - A.reda * dt);
    const dulu = s.letak, banyak = Math.ceil(Math.abs(n) / .5) || 1; let detik = false;
    for (let i = 1; i <= banyak; i++) { // selangkah demi selangkah, supaya kliknya tidak terlompati waktu diputar cepat
      const p = dulu + n * i / banyak; if (Math.floor(p) !== Math.floor(s.letak)) { detik = true; s.bising += A.bising * Math.max(0, Math.abs(n) / dt / A.cepat - 1); } s.letak = p; const d = Math.abs(selisih(p, s.sasaran));
      if (!s.klik && d < .5) { s.klik = true; s.diam = 0; l.push('klik'); } else if (s.klik && d > A.pas) { s.klik = false; s.bising += A.lewat; l.push('lewat'); }
    }
    if (detik) l.push('detik'); s.diam = s.klik && Math.abs(n) / dt < 1.5 ? s.diam + dt : 0;
    if (s.diam >= A.diam) { s.kena++; if (s.kena >= KLIK) { s.selesai = true; l.push('buka'); } else { l.push('kena'); cari(); } } else if (s.bising >= 1) { s.bising = 1; s.selesai = false; l.push('ribut'); }
    return l;
  };
  return s;
}

const NS = 'http://www.w3.org/2000/svg';
function gambar(e) {
  const garis = Array.from({ length: ANGKA }, (_, i) => `<line x1="0" y1="-73" x2="0" y2="${i % 5 ? -66 : -61}" transform="rotate(${i * 360 / ANGKA})" stroke="#f3efe2" stroke-width="${i % 5 ? 1.4 : 2.6}"/>${i % 5 ? '' : `<text y="-46" transform="rotate(${i * 360 / ANGKA})">${i}</text>`}`).join('');
  e.innerHTML = `<svg xmlns="${NS}" viewBox="-120 -210 240 324" aria-hidden="true"><defs><linearGradient id="gb-besi" x1="0" x2="1"><stop offset="0" stop-color="#7d868e"/><stop offset=".35" stop-color="#e3e8ec"/><stop offset="1" stop-color="#727a82"/></linearGradient><linearGradient id="gb-badan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0cd72"/><stop offset=".5" stop-color="#c99a35"/><stop offset="1" stop-color="#8d6619"/></linearGradient><radialGradient id="gb-putar" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#454b52"/><stop offset="1" stop-color="#121418"/></radialGradient></defs>
<path class="lengkung" d="M-58 -60 V-112 A58 58 0 0 1 58 -112 V-60" fill="none" stroke="url(#gb-besi)" stroke-width="22"/><rect x="-104" y="-92" width="208" height="200" rx="34" fill="url(#gb-badan)" stroke="#5f430d" stroke-width="3"/><circle r="84" cy="8" fill="#5f430d"/><circle class="cincin" r="84" cy="8" fill="none" stroke="#43c47c" stroke-width="7"/>
<g transform="translate(0 8)"><g class="piring"><circle r="78" fill="url(#gb-putar)"/>${garis}<circle r="30" fill="url(#gb-besi)" stroke="#2a2e33" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<line y1="-29" y2="-23" transform="rotate(${i * 30})" stroke="#4a5158" stroke-width="3"/>`).join('')}</g></g><path d="M-9 -88 H9 L0 -68 Z" fill="#d7263d" stroke="#fff" stroke-width="2"/></svg><div class="bising"><span>Bunyi</span><i><b></b></i></div><p class="cara"></p>`;
}
/** @param bunyi { detik, klik, buka, ribut }  Papan untuk `tangkas.papan(...)`. */
export function buatGembok(wadah, bunyi) {
  gambar(wadah); wadah.lastElementChild.textContent = globalThis.document?.body.classList.contains('touch') || globalThis.matchMedia?.('(pointer: coarse)').matches ? 'Putar angkanya dengan jari' : 'Seret angkanya, atau tahan A atau D'; const $ = (q) => wadah.querySelector(q), svg = $('svg'), piring = $('.piring'), batang = $('.bising b'), cincin = $('.cincin'), lengkung = $('.lengkung'); let s = null, jari = null, sudut = 0, tekan = {}, guncang = 0, sisa = 0;
  const arah = (e) => { const [x, y] = titik(e), k = kotak(piring); return Math.atan2(y - (k.top + k.height / 2), x - (k.left + k.width / 2)); };
  wadah.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (jari !== null) return; jari = e.pointerId; sudut = arah(e); wadah.setPointerCapture?.(jari); });
  wadah.addEventListener('pointermove', (e) => { if (e.pointerId !== jari || !s) return; const a = arah(e), d = Math.atan2(Math.sin(a - sudut), Math.cos(a - sudut)); sudut = a; s.putar(-d / (Math.PI * 2) * ANGKA); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) wadah.addEventListener(n, (e) => { if (e.pointerId === jari) jari = null; });
  wadah.addEventListener('wheel', (e) => { e.preventDefault(); s?.putar(Math.sign(e.deltaY)); }, { passive: false });
  return {
    get s() { return s; },
    mulai(acak, sudah = 0) { s = buatPutaran(acak); s.kena = sudah; jari = null; tekan = {}; guncang = sisa = 0; wadah.hidden = false; wadah.classList.remove('terbuka'); lengkung.style.transform = ''; },
    tutup() { wadah.hidden = true; s = null; tekan = {}; },
    tombol(kode, ya) { const a = { KeyA: 1, ArrowLeft: 1, KeyD: -1, ArrowRight: -1 }[kode]; if (a) tekan[kode] = ya ? a : 0; return !!a; },
    /** Mengembalikan { hasil, judul, titik }: hasil true terbuka, false ketahuan, undefined belum selesai. */
    update(dt) {
      const o = {}, k = Math.sign(Object.values(tekan).reduce((a, b) => a + b, 0)); if (k) s.putar(k * A.laju * dt);
      for (const j of s.langkah(dt)) {
        if (j === 'detik') bunyi.detik(); if (j === 'klik') { bunyi.klik(); guncang = .22; o.judul = 'Klik! Berhenti dulu.'; } if (j === 'lewat') o.judul = 'Terlewat. Putar balik pelan-pelan.';
        if (j === 'kena') { o.judul = s.kena === 1 ? 'Satu terbuka. Putar lagi sampai bunyi klik.' : 'Tinggal satu lagi. Putar pelan-pelan.'; o.titik = s.kena; } if (j === 'buka') { bunyi.buka(); o.judul = 'Gemboknya terbuka.'; o.titik = KLIK; wadah.classList.add('terbuka'); lengkung.style.transform = 'translateY(-26px)'; } if (j === 'ribut') { bunyi.ribut(); o.judul = 'Bunyinya terlalu keras!'; }
      }
      guncang = Math.max(0, guncang - dt); svg.style.transform = guncang ? `translateX(${Math.sin(guncang * 90) * 4 * guncang / .22}px)` : ''; piring.setAttribute('transform', `rotate(${-s.letak * 360 / ANGKA})`); cincin.style.opacity = s.klik || s.selesai ? 1 : 0; batang.style.width = `${s.bising * 100}%`; batang.className = s.bising > .6 ? 'gawat' : '';
      if (s.selesai !== null && (sisa += dt) > .9) o.hasil = s.selesai; return o;
    },
  };
}
