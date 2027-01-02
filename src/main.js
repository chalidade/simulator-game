import { ajakMisi } from './giring.js';
import { buatTanda, urutTanda } from './tanda.js';
import { aturMenuAwal } from './menu-awal.js';
import { buatPetunjuk } from './petunjuk.js';
import { teoriku, titikJejak } from './bapak.js';
import { titikBos } from './jalan.js';
import { lapakBuka } from './misi-mini.js';
import { buatLapakKaleng } from './lapak-kaleng.js';
import { buatMotorMurah } from './motor-murah.js';
import { buatMejaArsip } from './meja-arsip.js';
import * as THREE from 'three';
import { buatDinas } from './dinas.js';
import { buatGedung } from './gedung.js';
import { buatKanal } from './kanal.js';
import { buatDeret, unduhJauh } from './deret.js';
import { buatHewan } from './hewan.js';
import { muatRumahGang } from './rumah-gang.js';
import { muatTanaman } from './tanaman.js';
import { ambilGlb } from './loader.js';
import { HP, jangkau } from './perangkat.js';
import { refineMaterials } from '../vendor/character-3d/materials.js';
import { buatCahayaLangit, loadSky, softSpot } from './sky.js';
import { Character } from '../vendor/character-3d/character.js';
import { ATUR, DIALOG, rp, MOTOR_YANTO, ORANG, pernahAntar, daftarPesanan, parkiran } from './data.js';
import { Hari, VERSI } from './state.js';
import { KURSI, Panjat, cariPijakan, cariTepi, menghalangi, teguran } from './panjat.js';
import { Bidang, buatKap } from './kap.js';
import { Medan, muatMedan } from './medan.js';
import { BIS_TERMINAL, DATAR, LUBANG, TEGAK, TEMPAT, TEPI, TOILET, lokasi, rute, tinggi } from './peta.js';
import { DEALER, buatPetaBesar, petaKecil } from './peta-layar.js';
import { buatAdegan } from './adegan.js';
import { buatHadir, tempatBicara } from './hadir.js';
import { buatTeleponRumah } from './telepon-rumah.js';
import { buatMenelepon } from './menelepon.js';
import { buatMisi } from './misi.js';
import { buatMusikTegang } from './musik-tegang.js';
import { buatJejakMisi } from './jejak-misi.js';
import { kebakaranTerbuka, poskoTerbuka } from './kebakaran-data.js';
import { PENGARUH, tingkatMahir } from './mahir.js';
import { ARTI, ATAS_OTOMATIS, bacaMutu, isiMutu, isiOtomatis, NAMA, rinci } from './mutu.js';
import { bacaTangga, buatTangga } from './tangga-mutu.js';
import { MARKAS, diMarkas } from './markas-data.js';
import { kamarKosong, misiTerbuka } from './misi-data.js';
import { JENIS, daftarQuest, tempatRantai } from './quest.js';
import { agen, razia, stand, tawarkan, toko } from './shift.js';
import { buatJadwal } from './jadwal.js';
import { BANTU, KATA } from './jadwal-data.js';
import { buatKejadian } from './kejadian.js';
import { helm } from './helm.js';
import { buatPanggungKejadian } from './adegan-kejadian.js';
import { buatLaga } from './laga.js';
import { buatPreman } from './preman.js';
import { Motor, jariTajam, mundurKamera } from './motor.js';
import { gambarIklan, gambarPoster, gambarStiker } from './iklan.js';
import { STIKER, buatStiker, depanStiker, sobek } from './stiker.js';
import { HALUS, IKUT_LEWAT, ORANG_LEWAT, PENJAGA_JALAN, PENUNGGANG, RUPA_BARU, TEMAN_UCUP, RUPA_LAIN, gantiTubuh, muatIbu, muatKarakter, muatSeragam, patung, PEMERAN_ANGKER } from './karakter-baru.js';
import { isiSlot } from './sponsor.js';
import { bekukan, buatRamai, cetak, cetakSela } from './ramai.js';
import { isiSela, sela } from './sela.js';
import { unggah, unggahBenda } from './unggah.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pisahRoda } from './roda.js';
import { lampuJalan, loadProps, MOBIL_BARU, MOTOR_BARU, muatBis, muatMilik, muatMobil, muatMotor } from './props.js';
import { kaliPukul, sapaDingin } from './gelap.js';
import { bentukSenjata, genggamSenjata } from './senjata.js';
import { PENJUAL_KENDARAAN, kerjaMilik, tokoKendaraan } from './milik.js';
import { Hemat } from './pandangan.js';
import { buildWorld } from './world.js';
import { kayuhRapi, lepasKayuh } from './kayuh.js';
import { LOOKS, LOOKS_HANSIP, LOOKS_MISI, LOOKS_JADWAL, LOOKS_KOTA, atributOjol, bungkuk, makePerson, gerakLaga, pose, sikuTurun } from './people.js';
import { teras } from './gedung-data.js';
import { buatGerobak, gerobakKosong, gerobakku } from './usaha.js';
import { buatLapakPasar, lapakPasar } from './usaha-besar.js';
import { TINGKAT as TINGKAT_USAHA, gangguanKini, misiModal, modalTerbuka } from './usaha-tumbuh.js';
import { RUMAH, isiRumahku, pulang, rumahku, tanyaBeli, tanyaKamar } from './rumah.js';
import { RUANG, depanPintu, ruangDi, titikRuang } from './rumah-data.js';
import { buatMaling } from './maling.js';
import { RUMAH_ORANG } from './rumah-orang-data.js';
import { buatGembok } from './gembok.js';
import { punyaToko, tawarToko, tokoku } from './toko-sendiri.js';
import { catatanMaling, jualBarang, rumahKorban, sudahDimasuki } from './maling-data.js';
import { gantiBaju } from './baju.js';
import { buatLemari } from './baju.js';
import { berangkat } from './asal.js';
import { buatPembuka } from './pembuka.js';
import { muatRinci, muatTokoh, TOKOH_RINCI } from './rinci-pemain.js';
import { ECERAN, PENJUAL, eceran, jajan, kurir as temuKurir, tempatBensin, tempatMakan, terdekatDari } from './jajanan.js';
import { buatKurir } from './kurir.js';
import { buatMejaJalan } from './meja-jalan.js';
import { buatTitikAntar, titikHenti } from './titik-antar.js';
import { KEJAR, SESUDAH } from './pembuka-data.js';
import { buatKejarKoper } from './kejar-koper.js';
import { TEMPAT_PINTAR, TEMPAT_STREAMER, buatPenjaga, buatPustaka, pinjamkanTubuh, pintar, streamer } from './pemeran.js';
import { MEJA, RUPA_GEDUNG, kelurahan, puskesmas, sekolah } from './isi-gedung.js';
import { GEROBAK, KASIR, buatKeseharian, kafe, nasiGoreng, warteg } from './keseharian.js';
import { $, akhir, bicara, celetuk, dialog, diriku, gelap, hud, layarLaga, ingatkanTujuan, kabar, koper, spanduk, tawaran, tampilkanPoster, tombolDialog, uangBerubah } from './ui.js';
import { buatDalam } from './dalam.js';
import { buatSiaga } from './siaga.js';
import { pasangBayanganDiam } from './bayangan-diam.js';
import { FONT, andaiPermukaan, aturPermukaan, board, jalan, pasangFoto } from './bahan.js';
import { cuacaPada } from './cuaca.js';
import { buatPartikel } from './partikel.js';
import { aturVolume, diamkan, dodiDiLuar, kerasSuara, lamaKalimat, ngomong, volumeSuara } from './suara.js';
import { sesudahSiap, siapkanPasang } from './pasang.js';
import { ketuk, kotak, kunciMendatar, layar, titik } from './layar.js';
import { buatIrama } from './irama.js';
import { buatStik, langkah } from './stik.js';
import { LAMAN, bisaJemput, jemputSimpanan } from './laman.js';
import { gambarKartu, tampilkanKartu, tutupKartu } from './kartu.js';
import { pasangLayarMuat } from './layar-muat.js';
import { LEBAR, POSTER, TINGGI, angkaPoster, gambarPoster as gambarPosterEnding, gambarSendiri, idPoster, namaPoster, potretPemain } from './poster.js';
import { gantiKoper, koperBerdiri } from './panggung.js';
import { JUMLAH_MOMEN, TINGKAT, bawaan } from './momen.js';
import { nasib } from './ponsel-data.js';
import { album, buatPonsel } from './ponsel.js';
import { bukaNasib, denganNasib, terbuka, warungTutup } from './nasib-warga.js';
import { adeganAkhir } from './adegan-akhir.js';
import { atapDekat, buatAtap, burungKakek, questAtap } from './atap.js';
import { buatOtomatis, denganNanti } from './otomatis.js';
import { DEPAN_MASJID, buatSalat } from './salat.js';
import { TOKO } from './kota.js';
import { JENIS_TOKO, bukaToko, huni, ketukRumah, kosong, masukToko, rupaToko, tidurnya } from './tetangga-data.js';
import { buatTangkas } from './tangkas.js';
import { buatTantangan } from './tantangan.js';
import { tantanganUntuk } from './tantangan-data.js';
import { TEMPAT_MANCING, TEPI_LAPANGAN, buatBola, buatMancing } from './olahraga.js';
import { JAM_BOLA, ajakBola, bisaBola, catatanBola } from './bola-data.js';
import { ajakMancing, bisaMancing, catatanMancing } from './mancing-data.js';
import { buatRahasia } from './rahasia.js';
import { buatKenangan } from './kenangan.js';
import { rantaiTerbuka } from './rantai.js';
import { buatCegat } from './cegat.js';
import { buatPentas } from './pentas.js';
import { buatTumpangan } from './tumpangan.js';
import { DI_BIS } from './omelan-data.js';
import { buatOmelan, buatSeisi } from './omelan.js';
import { buatLompat } from './adegan-lompat.js';
import { PINDAH } from './hari-main.js';
import { akanMelompat, hariTuju, mulaiLompat } from './lompat.js';
import { buatKegiatan, jenisKegiatan, kegiatanPendek } from './kegiatan.js';
import { ENDING, isiKoper, malamPenagihan } from './babak.js';
import { pagi, titikCerita } from './cerita.js';
import { buatTruk } from './truk-bantuan.js';
import { buatRadio } from './radio.js';
import { buatLensa } from './lensa.js';
import { buatGerakPemain, gerakkan } from './gerak.js';
import { hitungDiBrowser } from './hitung.js';
import { buatSimpanan } from './simpanan.js';
import { isiSimpanan } from './layar-simpanan.js';
import { air, ambience, mesin, play, setSound, startSound, tetes } from './sound.js';

const SIMPAN = 'gang-sempit-hari-1', bolehKasar = () => { try { return localStorage.getItem('gang-sempit-kasar') !== '0'; } catch { return true; } };
const PENUMPANG = ['sinta', 'wati', 'slamet', 'raka'];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const nextFrame = () => new Promise((r) => setTimeout(r));

const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.debug.checkShaderErrors = false;      // memeriksanya memaksa kartu grafis berhenti menunggu
const bayangi = (p, ya) => p.object.traverse((q) => { if (q.isMesh) q.castShadow = ya && !/Teeth|Lash|Eye/.test(`${q.name} ${q.material?.name}`); });
const lensa = buatLensa(renderer);
const scene = new THREE.Scene(); /* tulang orang yang tidak tampak tidak perlu dihitung: lima ribu benda berkurang separuh */ scene.updateMatrixWorld = (paksa) => { for (const o of scene.children) if (paksa || o.visible || o.name !== 'Character') o.updateMatrixWorld(paksa); };
const camera = new THREE.PerspectiveCamera(45, 1, .1, 340);
let detail = Math.min(devicePixelRatio, 1.5), kameraFilm = null, tajamPanggung = false;
function resize() { tajamPanggung = false; renderer.setPixelRatio(detail); renderer.setSize(layar.w, layar.h, false); camera.aspect = layar.w / layar.h; camera.fov = camera.aspect < .8 ? (HP ? 66 : 60) : HP ? 52 : 45; camera.updateProjectionMatrix(); if (kameraFilm) kameraFilm.aspect = camera.aspect; }
addEventListener('resize', resize); resize();
// kualitas gambar: otomatis turun sendiri di perangkat yang berat
const SIMPAN_MUTU = 'gang-sempit-mutu', SIMPAN_TURUN = 'gang-sempit-turun-4', SIMPAN_TANGGA = 'gang-sempit-tangga', SIMPAN_HEMAT = 'gang-sempit-hemat'; let mutu = 'auto'; try { mutu = localStorage.getItem(SIMPAN_MUTU) ?? mutu; } catch { /* private window */ }
const saatNyata = [];      // dipanggil waktu tingkatnya berganti: yang hanya dimuat di Ultra
// Otomatis naik sendiri dari Low, lihat tangga-mutu.js. Yang sudah terbukti kuat di perangkat ini langsung dipakai lagi
const ATAS = ATAS_OTOMATIS; let awalTangga = bacaTangga(null, ATAS), mulaiTangga = null, tangga = null; try { awalTangga = bacaTangga(localStorage.getItem(SIMPAN_TANGGA), ATAS); } catch { /* private window */ }
let kelas = awalTangga.tingkat;      // tingkat yang sedang dipakai Otomatis
const tingkatKini = () => (mutu === 'auto' ? isiOtomatis(kelas) : isiMutu(mutu));
/** Salinan halus dan badan pemain yang rinci, sekitar 11 MB: di Otomatis hanya diunduh lewat wifi, supaya kuota pemain tidak terpakai tanpa diminta. */
const bolehHalus = () => mutu !== 'auto' || !HP || !navigator.connection?.saveData && ['wifi', 'ethernet'].includes(navigator.connection?.type);
/** Pasang satu tingkat dari mutu.js. Peta bayangan dibuat ulang oleh world.js begitu ukurannya berubah. */
/** Panggung adegan yang terpisah dari kota isinya sedikit dan dilihat dari dekat, jadi selalu digambar setajam layar walau kotanya di tingkat Low. */
function aturTajam(panggung) { if (panggung === tajamPanggung) return; tajamPanggung = panggung; const mau = panggung ? Math.max(detail, Math.min(devicePixelRatio, 1.5)) : detail; if (mau !== renderer.getPixelRatio()) { renderer.setPixelRatio(mau); renderer.setSize(layar.w, layar.h, false); } }
function terapkanMutu() { const T = tingkatKini(); detail = Math.min(devicePixelRatio, T.tajam); aturPermukaan(T.permukaan); lensa.tingkat = T.lensa; lensa.penuh = !!T.penuh; Object.assign(rinci, { jarak: T.jarak, orang: T.orang, ramai: T.ramai, bayangan: T.bayangan, nyata: !!T.nyata, dekat: !HP && mutu !== 'low' && !navigator.connection?.saveData }); jangkau.kali = T.jangkau; resize(); for (const f of saatNyata) f(); }
function aturMutu(m) { mutu = m; awalTangga = bacaTangga(null, ATAS); kelas = 0; mulaiTangga?.(); terapkanMutu(); try { localStorage.setItem(SIMPAN_MUTU, m); localStorage.removeItem(SIMPAN_TURUN); localStorage.removeItem(SIMPAN_TANGGA); localStorage.removeItem(SIMPAN_HEMAT); } catch { /* private window */ } }
mutu = bacaMutu(mutu); terapkanMutu();
let gantiMutu = aturMutu, mutuDitunggu = null;      // sesudah gamenya siap, tingkat baru disiapkan dulu baru dipasang
let lajuAwal = 60; const catatTurun = () => { if (mutu === 'auto' && !HP && !kelas) try { localStorage.setItem(SIMPAN_TURUN, JSON.stringify([detail, lensa.tingkat, jangkau.kali, rinci.orang, irama?.hz ?? lajuAwal, rinci.ramai])); } catch { /* private window */ } };
/** Tingkat yang dipilih sendiri tetap dipakai, tapi di perangkat yang tidak kuat efeknya dihitung setengah ukuran dan titik gambarnya tidak lebih dari titik layar. */
function hematkan(ingat = true) {
  if (!lensa.penuh && rinci.bayangan <= 2048 && detail <= 1) return; lensa.penuh = false; rinci.bayangan = Math.min(rinci.bayangan, 2048); detail = Math.min(detail, 1); resize();
  if (ingat) try { localStorage.setItem(SIMPAN_HEMAT, mutu); } catch { /* private window */ }
}
/** Turunkan satu tingkat: ketajaman ke 1, pantulan dan teduh celah, bekas cuaca di dinding, pendar, baru ketajaman lagi. */
function ringankan(sebab) {
  if (mutu !== 'auto' && mutu !== 'low') { hematkan(); return; }      // tingkat yang dipilih sendiri tidak diturunkan, hanya yang tidak kelihatan
  tangga?.berhenti();
  if (sebab === 'kode') {      // prosesornya yang kewalahan: kurangi orang, kendaraan, dan benda kecil. Mengecilkan gambar tidak menolong, hanya membuatnya buram
    if (jangkau.kali > .36) { jangkau.kali *= .8; rinci.ramai *= .8; } else if (rinci.orang > 3) { rinci.orang = Math.max(3, rinci.orang - 2); rinci.jarak = Math.max(.7, rinci.jarak * .9); } else if (HP) sebab = 'gambar'; if (sebab === 'kode') { catatTurun(); return; }
  }
  if (detail > 1) { detail = Math.max(1, detail * .75); resize(); } else if (lensa.tingkat === 2) { lensa.tingkat = 1; aturPermukaan(1); } else if (!aturPermukaan(0)) { if (lensa.tingkat) lensa.tingkat = 0; else { detail = Math.max(.7, detail * .88); resize(); } }
  catatTurun();
}
// yang sudah pernah diturunkan di perangkat ini langsung dipakai lagi, supaya awal permainan tidak tersendat; memilih kualitas menghapusnya
if (mutu === 'auto' && !HP && !kelas) try { const [d, t, k, o, hz, r] = JSON.parse(localStorage.getItem(SIMPAN_TURUN)); if (k >= .28 && k < 1) jangkau.kali = k; if (o >= 3 && o < rinci.orang) rinci.orang = o; if (hz === 30) lajuAwal = 30; if (r > .1 && r < rinci.ramai) rinci.ramai = r; if (d >= .7 && d <= 2) detail = Math.min(detail, d); if (t === 0 || t === 1) { lensa.tingkat = t; aturPermukaan(t); } resize(); } catch { /* belum pernah turun */ }

try { if (mutu !== 'auto' && localStorage.getItem(SIMPAN_HEMAT) === mutu) hematkan(false); } catch { /* private window */ }

const penghitung = hitungDiBrowser();      // jumlah pemain, lihat hitung.js
const arsip = buatSimpanan({ getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) }, VERSI);      // slot dan pagi tiap hari, lihat simpanan.js
function bukaSimpanan() { try { return JSON.parse(localStorage.getItem(SIMPAN)); } catch { return null; } }

let siaga = null, irama = null; const hangatkan = async (benda, giliran) => siaga?.hangatkan(benda, 1, giliran);      // lihat siaga.js

async function start(panas) {
  siapkanPasang(); for (const q of ['#lanjutkan', '#baru', '#langsung', '#tonton', '#menu-tutup']) $(q).addEventListener('click', kunciMendatar);
  const tunggu = pasangLayarMuat(); tunggu.unduh(0);
  const tubuh = ambilGlb('vendor/character-3d/character.glb'), barang = loadProps((b) => tunggu.unduh(b * .99)), langitnya = loadSky(), deretJauh = unduhJauh(); for (const p of [barang, langitnya]) p.catch(() => {});      // semuanya diunduh bersamaan
  const gltf = await tubuh;
  gltf.scene.traverse((o) => { if (o.name === 'Body') gltf.skinImage = o.material.map.image; });
  await Promise.race([Promise.all(['40px "Lilita One"', '16px Figtree'].map((f) => document.fonts?.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  refineMaterials(gltf.scene);       // once, before the neighbours copy these materials
  const [props, sky] = await Promise.all([barang, langitnya]), jauhnya = await Promise.race([deretJauh, new Promise((r) => { setTimeout(r, 4000, null); })]); tunggu.bangun(0); await nextFrame();
  const cahayaLangit = buatCahayaLangit(scene, sky.light, renderer), P2 = new THREE.Color();
  const world = buildWorld(scene, props, sky.photo, !!jauhnya), hemat = new Hemat(scene, world.dekat, [world.cat, world.ghost, world.front]), gedung = buatGedung(scene, renderer, world.cadangan, hangatkan, hemat), kanal = buatKanal(scene, renderer, hangatkan), dinas = buatDinas(scene, hangatkan), deret = buatDeret(scene, renderer, world.deret.letak, world.deret.lama, jauhnya, hangatkan);
  let hijau = null, rumahGang = null; const tanaman = muatTanaman(scene, world.tanaman, hemat, renderer, hangatkan).then((t) => hijau = t); tanaman.catch((e) => console.warn('tanaman lama dipakai:', e));
  tunggu.bangun(.5); await nextFrame();
  const warga = {};
  const RUPA = { ...LOOKS, ...LOOKS_KOTA, ...LOOKS_JADWAL, ...LOOKS_HANSIP, ...LOOKS_MISI }, BERJADWAL = Object.keys(LOOKS_JADWAL);
  for (const id of Object.keys(RUPA)) { const p = warga[id] = makePerson(gltf, RUPA[id]); p.object.visible = false; p.object.add(softSpot(.62, .5, .75)); scene.add(p.object); tunggu.bangun(.5 + .5 * Object.keys(warga).length / Object.keys(RUPA).length); await nextFrame(); }
  const hero = new Character(gltf); hero.object.add(softSpot(.62, .5, .75)); scene.add(hero.object); hero.object.visible = false;
  let kulit = null; hero.object.traverse((o) => { if (o.material?.name === 'Skin') kulit = o.material; }); kulit.emissiveMap = kulit.map; kulit.emissive.set('#ffd6b4'); kulit.emissiveIntensity = 0; kulit.needsUpdate = true; const kulitPemain = [kulit];      // malam hari wajahnya sedikit diterangi, supaya tidak jadi hitam di depan tembok yang terang
  const rompi = atributOjol(hero, isiSlot('jaket-ojol')), lemari = buatLemari(hero); let jaketOjol = null;      // rompi: sampai seragam lengkapnya datang
  // badan pemain yang rinci: terus di Ultra, selama adegan di tingkat lain (di HP hanya di Ultra). disorot: berapa adegan yang sedang jalan
  let badanRinci = null, videonya = null, disorot = 0, janjiRinci = null; const aturRinci = () => { if (badanRinci?.pakai(rinci.nyata || !HP && (disorot > 0 || !!videonya?.di || !!videonya?.menyiapkan)) && HP && !badanRinci.kini) badanRinci.lepas();
    for (const id in tokohRinci) { const t = tokohRinci[id], p = warga[id], bicaranya = bicara.aktif && bicara.siapa === id; t.pakai(rinci.dekat && (disorot > 0 || bicaranya || rinci.nyata && p.position.distanceToSquared(camera.position) < (t.kini ? 100 : 64))); } };
  /** Bu Tini dan Bang Rompal dari dekat, di laptop saja: selama adegan dan obrolan, dan di Ultra kapan pun mereka dekat kamera. */
  const tokohRinci = {}, dimintaTokoh = new Set(); async function siapkanTokoh() {
    if (!rinci.dekat || !location.protocol.startsWith('http')) return;
    for (const id in TOKOH_RINCI) if (!dimintaTokoh.has(id) && warga[id].clips) { dimintaTokoh.add(id); try { const t = await muatTokoh(warga[id], id); await unggahBenda(renderer, t.scene); await hangatkan([t.scene]); tokohRinci[id] = t; } catch (e) { console.warn('badan biasa dipakai:', id, e); } }
  }
  const bolehRinci = () => (HP ? rinci.nyata && bolehHalus() : mutu !== 'low') && location.protocol.startsWith('http') && !navigator.connection?.saveData;
  const siapkanRinci = () => !janjiRinci && !bolehRinci() ? Promise.resolve() : (janjiRinci ??= muatRinci(hero).then(async (r) => {
    const { Skin, Clothes, Cuffs, Kancing } = r.bahan; Skin.emissiveMap = Skin.map; Skin.emissive.copy(kulit.emissive); Skin.emissiveIntensity = kulit.emissiveIntensity; kulitPemain.push(Skin); lemari.tambah(Clothes, [Cuffs], Kancing);
    await unggahBenda(renderer, r.scene); await hangatkan([r.scene]); badanRinci = r; window.game && ((window.game.badanRinci = r)); aturRinci();
  }).catch((e) => console.warn('badan biasa dipakai:', e)));
  const sorot = async (kerja) => { disorot++; aturRinci(); try { return await kerja(); } finally { disorot--; aturRinci(); } };
  const seragam = (ya) => { if (jaketOjol) { rompi(false); jaketOjol.pakai(ya); } else rompi(ya); }; seragam(false);
  // orang lewat dan pengendara lain dicetak dari warga yang sama, dengan segitiga jauh lebih sedikit
  // motor pinjaman, kendaraan curian, dan kendaraan sewaan; `motor` adalah yang sedang atau terakhir dipakai
  const SEWAAN = { mobil: ['mobil-hatchback', '#e8e8e6'], becak: ['becak', '#ffffff'] };
  const motorYanto = new Motor(props, MOTOR_YANTO), motorCuri = new Motor(props, parkiran(0).rupa), motorSewa = new Motor(props, SEWAAN.mobil), semuaMotor = [motorYanto, motorCuri, motorSewa]; let motor = motorYanto; scene.add(...semuaMotor.map((m) => m.object));
  // kendaraan milik pemain, dibuat waktu dimiliki. siap: modelnya sudah terunduh, jadi boleh terlihat dan dinaiki
  const milikKu = {}, jenisMilik = (m) => Object.keys(milikKu).find((j) => milikKu[j] === m) ?? null, milikSiap = () => Object.values(milikKu).filter((m) => m.siap); let lanjutNaik = null;
  function aturMilik() {
    for (const [j, d] of Object.entries(g.s.milik)) {
      let m = milikKu[j]; if (!d) { if (m) { if (naik && motor === m) turun(); m.siap = m.object.visible = false; m.data = null; } continue; }
      if (!m) { m = milikKu[j] = new Motor(props, [d.model, d.warna]); semuaMotor.push(m); scene.add(m.object); m.object.visible = false; }
      if (m.data === d) continue; if (naik && motor === m) turun(); m.data = d; m.siap = m.object.visible = false; m.taruh(d.x, d.z, d.h);
      muatMilik(props, d.model).then(async () => { if (m.data !== d) return; m.rupa([d.model, d.warna]); await hangatkan([m.object]); if (m.data !== d) return; m.siap = m.object.visible = true; m.taruh(d.x, d.z, d.h); if (lanjutNaik === j && !naik) naikMotor(m); if (lanjutNaik === j) lanjutNaik = null; }).catch((e) => { console.warn('kendaraan belum bisa dimuat:', d.model, e); setTimeout(() => { if (m.data === d) { m.data = null; aturMilik(); } }, 8000); });
    }
  }
  bayangi(hero, true);
  const kardus = new THREE.Mesh(new THREE.BoxGeometry(.38, .32, .36), gambarIklan(isiSlot('paket-antaran'), 256, 216)); kardus.position.set(0, 1.09, -.6); kardus.castShadow = true; kardus.visible = false; motorYanto.badan.add(kardus); const muatan = new THREE.Mesh(new THREE.BoxGeometry(.62, .5, .5), kardus.material); muatan.position.set(0, .66, .24); muatan.castShadow = true; muatan.visible = false;
  // orang di kendaraan memutar klip; tempatnya diatur dari luar, jadi mereka tetap anak dari benda diam ini
  const diam = new THREE.Group(), pelana = new THREE.Group(); diam.visible = false; scene.add(diam, pelana);      // diam: tempat mencetak pose, tidak ikut tampil. pelana: induk orang yang benar-benar naik kendaraan
  const naikkan = (p, naik, induk = pelana) => { const motor = naik.model && naik, klip = motor ? motor.model.klip : naik;      // naik: nama klip, atau Motor; tangan dan kaki lalu menempel di setang dan pijakannya
    if (!p.berkendaraRapi) { p.berkendaraRapi = true; const lama = p.update; p.update = function (dt) { if (this.kayuhan && (this.state !== 'riding' || !this.sepedanya)) lepasKayuh(this); const r = lama.call(this, dt); if (this.state === 'riding') { if (/^Ride[ST]/.test(this.current)) sikuTurun(this); else if (this.sepedanya) kayuhRapi(this, this.sepedanya); } return r; }; } p.sepedanya = motor?.model.jenis === 'sepeda' && klip === 'Pedal' ? motor : null;
    if (p.state === 'riding') { if (p.current === klip) return; p.leave(); } p.state = 'free'; p.ride(motor?.badan ?? induk, klip); if (motor) { induk.add(p.object); motor.dudukkan(p, motor.dipakai && p !== hero); } for (let i = 0; i < 6; i++) p.update(.05); };
  const berjalan = (p, lagi) => [...Array.from({ length: 8 }, (_, i) => () => { for (let k = 0; !i && k < 30; k++) { p.move(0, 1); p.update(.05); p.position.set(0, 0, 0); } p.phase = i / 8; p.update(0); p.position.set(0, 0, 0); }), () => { p.move(0, 0); for (let k = 0; k < 40; k++) p.update(.05); p.position.set(0, 0, 0); }, ...(lagi ? [() => pose(p, lagi), () => { pose(p, null); p.sit({ position: V(0, 0, 0), heading: 0 }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); }] : [])];
  const berkendara = (p, ...klip) => cetak(p, tumpangi(p, klip)), tumpangi = (p, klip) => klip.map((k) => () => { naikkan(p, k, diam); const s = p.info[k].seat, b = 1 - p.look.height; p.actions[k].time = 0; p.update(0); p.position.set(s[0] * b, s[1] * b, s[2] * b); });
  const orangLain = {};      // orang lewat tanpa nama yang tubuhnya sudah diunduh, untuk ditiru di adegan
  const cetakan = { jalan: [], umum: PENUMPANG.length }; const URUT = [...PENUMPANG, ...BERJADWAL, 'gun', 'hansip', 'polisi']; const digantiNanti = HP && location.protocol.startsWith('http') && !navigator.connection?.saveData;      // di HP warga yang belum digambar sampai tubuh barunya datang tidak perlu dicetak dulu
  for (const id of URUT.slice(0, -1)) { if (digantiNanti && RUPA_BARU[id] && BERJADWAL.includes(id) && id !== 'ucup') { cetakan.jalan.push(cetakan.jalan[0].slice(0, 9).map((b) => b.clone())); continue; } cetakan.jalan.push(cetak(warga[id], berjalan(warga[id], PENUMPANG.includes(id) && 'ponsel'))); if (warga[id].state === 'sitting') { warga[id].leave(); warga[id].state = 'free'; } if (id === 'ucup') cetakan.ucup = cetakan.jalan.length - 1; await nextFrame(); } cetakan.jalan.push(cetakan.jalan.at(-1).map((b) => b.clone()));      // polisi meminjam rupa hansip sampai rupanya sendiri datang
  for (const [apa, id, ...klip] of [['ojol', 'yanto', 'RideScooter', 'RideTrail'], ['sopir', 'slamet', 'Pedal', 'Drive', 'RideScooter'], ['warga', 'pengendara', 'RideScooter', 'RideTrail']]) { cetakan[apa] = berkendara(warga[id], ...klip); warga[id].leave(); } scene.remove(warga.pengendara.object); delete warga.pengendara;
  const ramai = buatRamai(scene, props, cetakan, world); for (const [n, id] of PENUMPANG.entries()) ramai.dekat.tambah(n, warga[id]);      // sampai rupa barunya datang, yang dekat memakai tubuh lamanya, bukan cetakan kasarnya
  const gerobak = buatGerobak({ scene, props, ramai, solid: world.solid, hangatkan, konter: { sembunyi: (ya) => { world.konter.papan.visible = !ya; deret.sembunyi(world.konter.rumah, ya); } } }), lapak = buatLapakPasar({ scene, props, ramai }); let naik = false; buatMejaJalan(scene); const titikAntar = buatTitikAntar(scene);
  const jadwal = buatJadwal({ bebas: (x, z) => !world.dekat(x, z).some((b) => x > b.x0 - .32 && x < b.x1 + .32 && z > b.z0 - .32 && z < b.z1 + .32), lapang: (x, z, o) => ramai.kerumunan.lapang(x, z, o) && !ramai.adaKendaraan(x, z, .35), kosong: (x, z) => !ramai.orang.some((o) => o.diam && Math.abs(o.x - x) < .8 && Math.abs(o.z - z) < .8) }); let menitJadwal = 0;
  for (const o of jadwal.orang) ramai.orang.push(Object.assign(o, { nama: o.id, rupa: PENUMPANG.length + BERJADWAL.indexOf(o.id), fase: 0, skala: LOOKS_JADWAL[o.id].height, aman: o.id === 'ucup' }));

  // ---- day state ---------------------------------------------------------------------------
  let g, main = false, jeda = false, sibuk = false;
  const dengar = (h) => {
    h.addEventListener('kabar', (e) => kabar(e.teks, e.nada));
    h.addEventListener('uang', (e) => uangBerubah(e.jumlah));
    h.addEventListener('tagihan', () => kabar(`Tagihan: ${h.kataSewa()} ${rp(h.hargaSewa())}, jam ${ATUR.jamTagih}.00`, 'buruk'));
    h.addEventListener('antar', () => h.s.antar && play.bunyi());
    h.addEventListener('tagih', () => { kabar(h.s.rumah.id === 1 ? 'Bu Ida sudah berdiri di depan kamarmu' : `Hari bayar ${h.kataSewa()}. Bayar di rumah atau lewat Dompet`, 'buruk'); play.ketuk(); });
    h.addEventListener('mahir', (e) => { play.masuk(); spanduk(`${e.nama} tingkat ${e.tingkat}`, e.isi, true); });
    h.addEventListener('jenjang', (e) => { play.masuk(); spanduk(e.nama, e.isi, true); });
    h.addEventListener('larut', () => { larut = true; }); h.addEventListener('masuk', () => masukRumah()); h.addEventListener('rumah', () => { world.rumah.papan(h.s.rumah.id === 4); world.rumah.atur(h.s.rumah.id, h.s.rumah.milik?.perabot); });
    h.adeganUsaha = adeganUsaha; aturToko(h); h.addEventListener('tokoku', () => aturToko(h)); gerobak.atur(h.s.usaha); lapak.atur(h.s.lapak); h.addEventListener('gerobak', (e) => { gerobak.atur(h.s.usaha); lapak.atur(h.s.lapak); if (e.pindah) { const p = gerobak.di(); hero.position.set(p.x, 0, p.z + Math.sign(p.z - gerobak.grup.position.z) * .5); } });
    lemari(h.s.baju); h.addEventListener('baju', () => lemari(h.s.baju)); h.addEventListener('motor', () => { if (h.s.motor.ada) motorYanto.taruh(h.s.motor.x, h.s.motor.z, h.s.motor.h); else if (naik && motor === motorYanto) turun(); motorYanto.object.visible = h.s.motor.ada; });
    h.addEventListener('pesan', (e) => { play.bunyi(); kabar(`${e.pesan.suara ? 'Pesan suara' : 'Pesan'} dari ${ORANG[e.pesan.dari].nama}`); ponsel.lencana(); });
    h.addEventListener('milik', () => { if (h === g) aturMilik(); });
    h.addEventListener('sewa', () => { aturSewa(); if (!h.s.sewaan && naik && motor === motorSewa) turun(); });
    h.addEventListener('curian', (e) => { if (!h.s.curian && naik && motor === motorCuri) turun(); aturParkir(); if (h.s.curian) motorCuri.taruh(h.s.curian.x, h.s.curian.z, h.s.curian.h); else kejar = null; if (e.baru) { jejak.length = 0; kabar('Jual di bengkel tanpa papan, Tepi kali. Tandanya K di peta', 'biasa'); if (!h.mobilCurian() && !h.s.curian.rampas) motorCuri.taruh(motorCuri.x, motorCuri.z, motorCuri.h + Math.PI);      // motor parkir menghadap tembok, jadi diputar dulu ke jalan
      naikMotor(motorCuri); if (h.s.curian.dicari) mulaiKejar(); } });
    h.addEventListener('buron', () => play.peluit()); h.addEventListener('dikejar', () => { jejak.length = 0; mulaiKejar(); });
    h.addEventListener('ojek', () => { const o = h.s.ojek; tawaran(o?.tahap === 'tawar' ? h : null); if (o?.tahap === 'tawar') play.bunyi(); cerita = { n: 0, t: 5 }; });
    h.addEventListener('tamat', () => { if (h.melompat) return; simpan(); penghitung.selesai(h.s.hari, h.s.ending && idPoster(h.s)); if (h.s.ending) arsip.temukan(idPoster(h.s)); const tutup = adeganAkhir(h.s); (tutup ? kegiatan.putar(`akhir-${tutup}`, { dari: 0, ke: 0 }) : Promise.resolve()).then(() => gelap('', 500, () => { if (!h.s.tamat) return; main = false; if (h.s.ending) try { localStorage.setItem('koper-season-1', JSON.stringify(isiKoper(h))); } catch { /* private window */ } radio.henti(); $('#hud').hidden = true; layarAkhir(); })); });
  };
  let kejar = null, dekatOrangLain = 0; const jejak = [];   // jejak: titik yang dilewati motor curian, dipakai para pengejar
  let larut = false, cerita = { n: 0, t: 5 }, lawan = 0;
  /** Letak pemain di kota. Di lantai 3 ruko: depan rukonya. */
  const letak = () => { const { x, z } = hero.position, r = ruangDi(x, z); return r ? maling.pintu() ?? RUMAH[r]?.di ?? [x, z] : diMarkas(x) ? MARKAS.keluar : [x, z]; };
  // ---- di dalam tempat tinggal selain kos yang lama ----
  let dalam = null, diDalam = false;      // lihat dalam.js
  const siapkanRumah = (id = g.s.rumah.id) => world.rumah.siapkan(id, g.s.rumah.milik?.perabot ?? [], hangatkan, renderer).catch(console.warn);
  async function masukRumah() { const id = g.s.rumah.id; if (!RUANG[id]) return; sibuk = true; keys.clear(); hero.move(0, 0); await siapkanRumah(id); await gelap('', 260, () => { const [x, z] = depanPintu(id); hero.position.set(x, 0, z); hero.heading = Math.PI; hero.speed = 0; cam.pos.set(x, 2.3, z + 2.4); cam.look.set(x, 1, z - 1); world.rumah.tampil(id); dalam.masuk(); }); sibuk = false; }
  async function keluarRumah() { const [x, z] = RUMAH[ruangDi(hero.position.x, hero.position.z)].di, s = rumahku(g).hadap ?? 1; sibuk = true; await gelap('', 260, () => { hero.position.set(x, 0, z); hero.heading = s > 0 ? 0 : Math.PI; hero.speed = 0; cam.yaw = hero.heading + Math.PI; cam.now = 2; cam.pos.set(x, 2, z - s * 2); }, () => dalam.keluar()); sibuk = false; simpan(); }
  const data = () => { for (const [c, m] of [[g.s.motor.ada && g.s.motor, motorYanto], [g.s.curian, motorCuri], [g.s.sewaan, motorSewa], ...Object.entries(milikKu).map(([j, m]) => [m.data && m.data === g.s.milik[j] && g.s.milik[j], m])]) if (c) Object.assign(c, { x: m.x, z: m.z, h: m.h }); const [x, z] = letak(); return { s: g.s, x, z, h: hero.heading, naik }; };
  const simpan = () => { if (g && !tiba && !g.melompat) try { localStorage.setItem(SIMPAN, JSON.stringify(data())); } catch { /* private window */ } };
  const bangun = V(-3.0, 0, -25.35);
  // ---- video pembuka, dan mengejar koper di terminal ----
  let tiba = false;       // pemain baru turun dari bis: hari pertama belum mulai, dan tidak ada yang disimpan
  const kejarKoper = buatKejarKoper({ scene, gltf, props, hero, ramai, celetuk });
  const petunjuk = buatPetunjuk({ hp: () => document.body.classList.contains('touch') });
  function keTerminal() {
    petunjuk.hari(1);
    g = new Hari(); g.s.menit = 5 * 60 + 50; g.tujuan = () => KEJAR.tujuan; tiba = sibuk = true; lemari(g.s.baju); seragam(false); motorYanto.object.visible = false; aturParkir(); aturSewa(); tawaran(null); jadwal.reset(); menitJadwal = g.s.menit; for (const p of Object.values(warga)) p.object.visible = false;
    scene.add(hero.object); kejarKoper.masuk(); warga.jek = kejarKoper.jek; diJadwal.add('jek'); $('#judul').hidden = true; $('#hud').hidden = true; document.body.classList.add('tiba'); main = true; jeda = false; keys.clear();
  }
  const film = buatPembuka({ gltf, hero, props, cahayaLangit: sky.light, renderer, selesai: () => { $('#judul').hidden = false; }, kota: { mulaiSiap: aturRinci, kanvas: () => { if (lensa.tingkat) { lensa.siap(); return [lensa.target, () => {}]; } const t = new THREE.WebGLRenderTarget(64, 64); t.isXRRenderTarget = true; t.texture.colorSpace = renderer.outputColorSpace; return [t, () => t.dispose()]; }, jek: kejarKoper.jek, koper: kejarKoper.koper, masuk: keTerminal, sutradara: kejarKoper.sutradara, kejar: () => { kejarKoper.kejar(); if (camera.position.distanceTo(hero.position) < 6) cam.pos.copy(camera.position); else cam.pos.set(hero.position.x, 2, hero.position.z - 3); cam.look.set(hero.position.x, 1.42, hero.position.z); cam.yaw = PI_TIBA; cam.pitch = .2; $('#hud').hidden = $('#sudahi').hidden = false; sibuk = false; } } });
  videonya = film; kameraFilm = film.camera; resize(); const PI_TIBA = KEJAR.turun[2] + Math.PI;
  /** Kopernya terkejar: bayar atau tolak, lalu sehari yang diringkas dalam dua kalimat. */
  async function koperKembali() {
    kejarKoper.jek.move(0, 0); $('#sudahi').hidden = true; await ajak(kejarKoper.dialog((cara) => { film.asal.jek = cara; }), 'jek'); await hariPertama();
  }
  async function hariPertama() { if (!tiba) return; sibuk = true; keys.clear(); $('#sudahi').hidden = true; await gelap(SESUDAH[0], 2900); await gelap(SESUDAH[1], 2700, () => mulai(null, film.asal)); }

  /** d: simpanan, atau null untuk hari pertama yang baru dengan bawaan dari kampung. */
  function mulai(d, asal, lewatSaja = false) {
    kejarKoper.bubar(); delete warga.jek; diJadwal.delete('jek'); tiba = sibuk = false; document.body.classList.remove('tiba'); $('#sudahi').hidden = true;
    g = new Hari(d?.s); if (!d) berangkat(g, asal); dengar(g); larut = false;
    const p = d ? V(d.x, 0, d.z) : bangun; hero.position.copy(p); hero.heading = d ? d.h : Math.PI / 2; hero.state = 'free'; hero.speed = 0;
    naik = false; seragam(false); kejar = null; korban = null; lepasBis(); cegat.bubar(); laga.bubar(); preman.bubar(); misi.bubar(); kejadian.bubar(); jejak.length = 0; motor = motorYanto; motorYanto.object.visible = g.s.motor.ada; aturParkir(); aturSewa(); lanjutNaik = d?.naik && !g.s.pakaiCuri ? g.s.pakaiMilik : null; g.s.pakaiMilik = null; aturMilik(); if (g.s.tabrak.tunda) g.tabrakLari(g.s.tabrak.tunda.saksi, g.s.tabrak.tunda.id);
    if (g.s.motor.ada) motorYanto.taruh(g.s.motor.x, g.s.motor.z, g.s.motor.h); if (g.s.curian) motorCuri.taruh(g.s.curian.x, g.s.curian.z, g.s.curian.h); if (d?.naik && !lanjutNaik) { const m = g.s.pakaiCuri && g.s.curian ? motorCuri : g.s.sewaan ? motorSewa : g.s.motor.ada && motorYanto; if (m) naikMotor(m); } tawaran(g.s.ojek?.tahap === 'tawar' ? g : null);
    cam.yaw = hero.heading + Math.PI; $('#judul').hidden = true; $('#akhir').hidden = true; $('#hud').hidden = false; $('#hantu').checked = g.s.hantu; main = true; jeda = false;
    world.rumah.papan(g.s.rumah.id === 4); if (RUANG[g.s.rumah.id]) siapkanRumah().then(() => { if (main && ruangDi(hero.position.x, hero.position.z)) dalam.masuk(); }); world.hariKe(g.s.hari); for (const id in jalur) jalur[id].i = 0; jadwal.reset(); menitJadwal = g.s.menit;
    aturWarga(true); if (g.s.tamat) { main = false; $('#hud').hidden = true; layarAkhir(); }
    else if (!lewatSaja) { penghitung.hari(g.s.hari); petunjuk.hari(g.s.hari); if (!d) { arsip.catatAwal(data()); ajak(DIALOG.pembuka(g)); } }
  }

  const tempatTidur = () => (g.s.rumah.id === 1 ? [bangun.x, bangun.z] : RUANG[g.s.rumah.id] ? titikRuang(g.s.rumah.id, RUANG[g.s.rumah.id].kasur) : rumahku(g).di);
  /** Bangun di hari berikutnya: di kamar, atau di depan kantor polisi kalau semalam ditahan. Hari di antara dua hari main dilewati sebagai adegan pendek, lihat adegan-lompat.js. */
  async function hariBerikut() {
    const c = akanMelompat(g) ? mulaiLompat(g) : null; if (!c && !g.besok()) return; larut = false; $('#akhir').hidden = true; if (RUANG[g.s.rumah.id]) await siapkanRumah();
    if (!g.s.kemarin.sel && !g.s.tamat) { const n = (g.s.tonton ??= {}).malam ?? 0; g.s.tonton.malam = n + 1; await kegiatan.putar(RUANG[g.s.rumah.id] ? `tidur-${g.s.rumah.id}` : g.s.rumah.id ? 'tidur' : 'emper', { dari: 22.5 * 60, ke: 24 * 60 + g.s.menit, kali: n }); }
    const bangunkan = (ganti) => { const [x, z] = g.s.kemarin.sel ? TEMPAT.layanan.di : tempatTidur(), m = g.melompat; mulai({ s: g.s, x, z, h: g.s.kemarin.sel ? 0 : Math.PI / 2 }, null, ganti); g.melompat = m; };
    if (c) { await gelap(`Hari ke-${g.s.hari}`, 900, () => { bangunkan(true); sibuk = true; }); await lewat.main(); if (!c.selesai) return void g.dispatchEvent(new Event('tamat')); }
    await gelap(`Hari ke-${g.s.hari}`, 900, () => { bangunkan(); sibuk = true; simpan(); arsip.catatAwal(data()); }, pulihKota); sibuk = false; ajak(pagi(g));      // sibuk: belum ada kejadian jalanan selagi layarnya gelap
  }

  // ---- where everybody is ------------------------------------------------------------------------
  const jalur = {
    kantoran: { i: 0, v: 1.5, titik: [[.55, -34], [.6, -20], [.7, -8], [.2, 1.6], [16, 2.2]] },
    pelamar: { i: 0, v: 1.2, titik: [[-9, 1.0], [-1.0, 1.4], [.3, -1.5], [.5, -7.4]], pergi: [[.3, -1.2], [1.2, 1.6], [18, 2.0]] },
    rompal: { i: 0, v: .8, titik: [[-.4, 1.2], [-.7, -1.6, 4], [-.7, -9.7, 4], [.7, -10.1, 3], [-.7, -12.6, 4], [.75, -14.0, 3], [-.7, -21.9, 4], [.7, -20.2, 3], [.7, -24.8, 7], [-.6, -29.6, 5], [.6, -31.4, 3], [-.5, -34.6, 5], [.6, -24, 4], [.6, -13, 3], [0, 1.4]] },
  };
  const taruh = (id, x, z, h) => { const p = warga[id]; p.position.set(x, 0, z); p.heading = h; };
  const duduk = (id, x, z, h) => { const p = warga[id]; taruh(id, x, z, h); p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); };
  const BANGKU_YANTO = [-4.75, .75, 0], BANGKU_KAKEK = [12.4, -16.6, Math.PI], belumRupa = new Set(); taruh('tini', 3.75, -5, -Math.PI / 2); duduk('yanto', ...BANGKU_YANTO); duduk('kakek', ...BANGKU_KAKEK);
  /** Arah menjauhi jalan di titik berhenti. */
  const jalanRaya = (x, z) => { const y = [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([a, b]) => tinggi(x + a * 2.6, z + b * 2.6) === 0 && !world.dekat(x + a * 2.6, z + b * 2.6).some((o) => x + a * 2.6 > o.x0 - .3 && x + a * 2.6 < o.x1 + .3 && z + b * 2.6 > o.z0 - .3 && z + b * 2.6 < o.z1 + .3)); return y ?? [0, 1]; };
  const gerobakTagih = gerobakKosong(); scene.add(gerobakTagih);
  const POS_HANSIP = [-1.75, 2.75, .5]; let idaDi = '';
  const stiker = buatStiker(scene, gambarStiker());
  // poster tingkat lima: di mulut gang dan di halte
  const poster = new THREE.Group(); poster.visible = false; scene.add(poster); { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .7), gambarPoster()); for (const [x, y, z, h] of [[-2.35, 1.55, .03, 0], [37.6, 2.2, -.15, 0]]) { const p = m.clone(); p.position.set(x, y, z); p.rotation.y = h; poster.add(p); } }
  /** Orang yang menunggu di titik cerita. Mereka menghadap ke tempat pemain akan berdiri. */
  const tamu = []; let tamuKini = '', menitTamu = -1;
  const truk = buatTruk({ scene, props, halang: world.halang, hangatkan }), motorMurah = buatMotorMurah({ scene, props, hero, halang: world.halang, hangatkan }), mejaArsip = buatMejaArsip({ scene, halang: world.halang, hangatkan }), lapakKaleng = buatLapakKaleng({ scene, hero, halang: world.halang, hangatkan }); let titikBuka = [];      // titik cerita yang sedang terbuka: kejadian di jalan tidak boleh muncul di atasnya
  function aturTamu() {
    const buka = titikBuka = titikCerita(g), tunggu = {}; for (const t of buka) for (const id in t.hadir ?? {}) { const a = hadir.ada.get(id), di = t.hadir[id] ?? (a?.tunggu ? [warga[id].position.x, warga[id].position.z] : tempatBicara({ x: t.di[0], z: t.di[1], h: 0 }, lapang, Object.values(tunggu).map(([x, z]) => ({ x, z })))); if (di) tunggu[id] = di.length > 2 ? [...di, 'duduk'] : [...di, Math.atan2(t.di[0] - di[0], t.di[1] - di[1])]; } hadir.tunggu(tunggu);
    truk.tampil(buka.some((t) => t.nama === 'Truk bantuan') || truk.ada && (g.s.hari === 11 || g.s.hari === PINDAH.bansos) && g.jam() < 18 && truk.jarak(hero.position.x, hero.position.z) < 16);      // truknya baru pergi sesudah pemain menjauh
    lapakKaleng.tampil(lapakBuka(g)); motorMurah.tampil(buka.some((t) => t.nama === 'Motor tanpa pelat') || motorMurah.ada && motorMurah.jarak(hero.position.x, hero.position.z) < 16);
    mejaArsip.tampil(buka.some((t) => t.nama === 'Arsip kamar nomor tiga') || mejaArsip.ada && mejaArsip.jarak(hero.position.x, hero.position.z) < 16);
    const l = buka.filter((t) => t.orang?.length), kunci = l.map((t) => t.nama).join(); if (kunci === tamuKini) return; tamuKini = kunci;
    for (const o of tamu.splice(0)) { const i = ramai.orang.indexOf(o); if (i >= 0) ramai.orang.splice(i, 1); }
    for (const t of l) for (const [r, dx, dz, putar] of t.orang) { const x = t.di[0] + dx, z = t.di[1] + dz; if (!tempatKosong(x, z)) continue; tamu.push({ diam: true, tetap: true, gaya: 8, x, z, h: Math.atan2(-dx, -dz || .3) + putar * .3, rupa: /^[lp]\d$/.test(r) ? rupaPintu(+r[1], r[0]) : typeof r === 'string' ? Math.max(0, URUT.indexOf(r)) : r, skala: 1, fase: 0 }); }
    ramai.orang.push(...tamu);
  }
  const lapang = (x, z, r) => !world.dekat(x, z).some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r);
  const hadir = buatHadir({ warga, hero, bebas: lapang, duduk, dodiDiLuar, dalamKamar: () => { const p = hero.position, r = world.room; return p.x < r.x1 + .12 && p.x > r.x0 && p.z > r.z0 && p.z < r.z1; }, boleh: (id) => { const p = warga[id]; return !p.laga && !p.misi && p.state !== 'riding' && !misi.pakai(id) && !preman.pakai(id) && !belumRupa.has(id) && !(id === 'rompal' && malamPenagihan(g)); } });
  const tempatKosong = (x, z) => !world.dekat(x, z).some((b) => x > b.x0 - .35 && x < b.x1 + .35 && z > b.z0 - .35 && z < b.z1 + .35);
  function aturWarga(paksa) {
    const j = g.jam(), s = g.s, T = s.tanda, tampak = (id, v) => { if (diJadwal.has(id) || warga[id].tamu || warga[id].misi) return; if (warga[id].object.visible !== v) { warga[id].object.visible = v; return v; } };
    tampak('tini', !warungTutup(g)); tampak('yanto', j >= 6.4 && (j < 18 || !!s.antar || s.motor.ada)); tampak('kakek', j < 18 || T.galon === 'bawa');
    const di = !T.kenalIda ? 'pintu' : s.sewa.status === 'jalan' && s.rumah.id === 1 && j >= 19.8 ? 'pintu' : j < 21 ? 'sapu' : 'pulang';
    if (!diJadwal.has('ida') && (di !== idaDi || paksa)) { if (di === 'pintu') taruh('ida', -.7, -25.0, -Math.PI / 2); else if (paksa) taruh('ida', -1.0, -23.75, Math.PI / 2); idaDi = di; }
    tampak('ida', di !== 'pulang');
    if (tampak('kantoran', (j > 7.2 && j < 8.1) || (j > 17.6 && j < 18.4))) { jalur.kantoran.i = 0; taruh('kantoran', .55, -35, 0); }
    const pg = T.pelamar && !bicara.aktif; if (tampak('pelamar', s.hari === 1 && j > 8.3 && j < 10.6 && !(pg && jalur.pelamar.usai))) { jalur.pelamar.i = 0; jalur.pelamar.usai = false; taruh('pelamar', -9, 1, Math.PI / 2); }
    if (tampak('rompal', j > 18.5 && (j < 21.8 || malamPenagihan(g)))) { jalur.rompal.i = 0; jalur.rompal.tunggu = 0; taruh('rompal', -.4, 2.4, Math.PI); }
    for (const id of PENUMPANG) { if (warga[id].laga || warga[id].misi || preman.pakai(id)) continue; const o = s.ojek, p = g.pesananOjek(); if (p?.siapa === id && o.tahap === 'antar') { warga[id].object.visible = true; continue; } if (warga[id].state === 'riding') { warga[id].leave(); warga[id].object.rotation.z = 0; }
      if (tampak(id, p?.siapa === id && o.tahap === 'jemput')) { const [x, z] = lokasi(p.dari).di, y = jalanRaya(x, z); taruh(id, x + y[0] * 2.6, z + y[1] * 2.6, Math.atan2(-y[0], -y[1])); warga[id].position.y = tinggi(warga[id].position.x, warga[id].position.z); } }
    { const kepung = malamPenagihan(g); world.suasana.padam = s.hari === 31 && j >= 19 || misi.padam; world.suasana.air = misi.air ?? (s.hari === 13 ? Math.max(0, .16 * Math.min(1, (12 - j) / 4)) : 0);
      if (kepung !== gerobakTagih.visible) { gerobakTagih.visible = kepung; if (kepung) { warga.rompal.object.visible = true; taruh('rompal', 0, -4.1, 0); jalur.rompal.i = 99; } for (const [id, x] of [['codet', -.95], ['gondrong', .95]]) if (!preman.pakai(id)) { warga[id].object.visible = kepung; if (kepung) taruh(id, x, -4.7, 0); } } }
    if (paksa || Math.floor(s.menit) !== menitTamu) { menitTamu = Math.floor(s.menit); aturTamu(); }
    if (tampak('hansip', s.lirik.n === 3 && !kejar)) taruh('hansip', ...POS_HANSIP); poster.visible = !!s.buron?.foto; stiker(g);
    world.ghost.visible = j >= 22.5 && s.hantu;
  }
  // ---- warga berjadwal: jauh digambar dari cetakan, dekat jadi tokoh utuh -----------------------------------
  const diJadwal = new Set(BERJADWAL), KELUARNYA = { ida: () => g.s.tanda.kenalIda && g.s.sewa.status !== 'belum', kakek: () => g.s.tanda.galon !== 'bawa', rompal: () => true };
  function gerakJadwal(dt) {
    const detik = Math.max(dt, (g.s.menit - menitJadwal) * ATUR.detikPerJam / 60), bicaranya = (id) => bicara.aktif && bicara.siapa === id; menitJadwal = g.s.menit; if (!g) return;
    jadwal.update(detik, g.jam(), [hero.position.x, hero.position.z], { diam: (id) => bicaranya(id) || !!warga[id].laga || (() => { const o = jadwal.cari(id), dx = hero.position.x - o.x, dz = hero.position.z - o.z; return Math.hypot(dx, dz) < .85 && dx * Math.sin(o.h) + dz * Math.cos(o.h) > .2; })(), boleh: (id) => !bicaranya(id) && KELUARNYA[id]() });
    for (const o of [...jadwal.orang, ...jadwal.tokoh]) {
      const p = warga[o.id]; if (o.ambil || p.laga || p.tamu || p.misi) continue;
      if (o.cerita) { if (o.hadir !== diJadwal.has(o.id)) { if (o.hadir) { diJadwal.add(o.id); if (p.state === 'sitting') p.leave(); p.state = 'free'; } else { diJadwal.delete(o.id); if (o.id === 'kakek') duduk('kakek', ...BANGKU_KAKEK); idaDi = ''; aturWarga(true); } } if (!o.hadir) continue; }
      const d = Math.hypot(o.x - hero.position.x, o.z - hero.position.z), utuh = o.hadir && d < (o.cerita ? 75 : o.utuh ? 17 : 15); if (!o.cerita) o.utuh = utuh; p.object.visible = utuh && !o.sisih && !belumRupa.has(o.id); if (!utuh) continue; if (o.cerita) { const lihat = bicaranya(o.id) || adegan.di || ramai.tampak(p.position); for (const c of p.object.children) c.visible = lihat; }      // di balik rumah atau di belakang kamera: tidak usah digambar
      const mau = bicaranya(o.id) ? Math.atan2(hero.position.x - o.x, hero.position.z - o.z) : o.h, x = o.x + (o.sx || 0), z = o.z + (o.sz || 0), k = o.v / 1.45; p.position.set(x, p.position.y, z); if (o.v) p.move(Math.sin(o.h) * k, Math.cos(o.h) * k); else { p.move(0, 0); p.heading += Math.atan2(Math.sin(mau - p.heading), Math.cos(mau - p.heading)) * Math.min(1, dt * 6); }
      gerakkan(p, dt); p.position.set(x, o.y + (p.position.y - o.y) * Math.exp(-14 * dt), z); pose(p, o.v ? null : { rt: 'buku', cepat: 'ponsel', wulan: 'buku', rani: 'buku', rini: 'ponsel', heru: 'ponsel' }[o.id]);
      rincian(p); const bayang = d < 7; if (p.bayang !== bayang) { p.bayang = bayang; bayangi(p, bayang); }
    }
  }
  /** Rincian yang tidak terbaca dari jauh, seperti gigi dan bulu mata, hanya digambar di dekat kamera. */
  function rincian(p) {
    p.halusnya ??= (() => { const l = []; p.object.traverse((q) => { if (q.isMesh && /Teeth|Lash/.test(`${q.name} ${q.material?.name}`)) l.push(q); }); return l; })();
    const dekat = p.position.distanceToSquared(camera.position) < 36; for (const q of p.halusnya) q.visible = dekat;
  }
  function gerakWarga(dt) {
    const T = g.s.tanda;
    for (const [id, p] of Object.entries(warga)) {
      if (!p.object.visible) continue;
      if (p.tamu) { rincian(p); if (!p.bayang) { p.bayang = true; bayangi(p, true); } continue; } if (p.laga || p.misi || diJadwal.has(id)) { if (belumRupa.has(id) && !diJadwal.has(id)) for (const c of p.object.children) c.visible = true; continue; }       // digerakkan laga.js, misi.js, atau jadwal. Yang sedang berperan tetap terlihat walaupun tubuh barunya belum sampai
      if (p.state === 'riding' && PENUMPANG.includes(id)) continue;       // sedang dibonceng
      const bicaraDengan = bicara.siapa === id && bicara.aktif, jauh = !bicaraDengan && (p.position.distanceToSquared(camera.position) > 900 || !ramai.tampak(p.position));
      for (const c of p.object.children) c.visible = !jauh && !(belumRupa.has(id) && !bicaraDengan);       // too far to make out: skip drawing
      const bayang = p.position.distanceToSquared(hero.position) < 45; if (p.bayang !== bayang) { p.bayang = bayang; bayangi(p, bayang); }   // farther away the soft spot is enough
      let r = jalur[id], tuju = null;
      if (id === 'ida' && idaDi === 'sapu' && !bicaraDengan) { const dx = -1.0 - p.position.x, dz = -23.75 - p.position.z; if (Math.hypot(dx, dz) > .12) tuju = [dx, dz, 1]; else if (Math.abs(p.heading - Math.PI / 2) > .1) p.heading = damp(p.heading, Math.PI / 2, 4, dt); }
      if (r && !bicaraDengan) {
        const titik = id === 'pelamar' && T.pelamar ? r.pergi : r.titik;
        if (id === 'pelamar' && T.pelamar && !r.balik) { r.balik = true; r.i = 0; } if (!T.pelamar) r.balik = false;
        const t = titik[r.i];
        if (r.tunggu > 0) { r.tunggu -= dt; }
        else if (t) { const dx = t[0] - p.position.x, dz = t[1] - p.position.z; if (Math.hypot(dx, dz) < .25) { r.i++; r.tunggu = t[2] ?? 0; } else tuju = [dx, dz, r.v]; }
        else if (id === 'pelamar' && r.balik) r.usai = true;
      }
      if (tuju && hero.position.distanceTo(p.position) > .62) { const l = Math.hypot(tuju[0], tuju[1]), k = Math.min(1, tuju[2] / 1.45); p.move(tuju[0] / l * k, tuju[1] / l * k); } else p.move(0, 0);
      if (bicaraDengan && p.state === 'free') { const a = Math.atan2(hero.position.x - p.position.x, hero.position.z - p.position.z); const d = Math.atan2(Math.sin(a - p.heading), Math.cos(a - p.heading)); p.heading += d * Math.min(1, dt * 6); }
      if (!jauh) { rincian(p); gerakkan(p, dt); pose(p, p.state === 'action' ? null : id === 'kantoran' ? 'ponsel' : id === 'rompal' || id === 'pelamar' ? 'buku' : null); if (p.kenaPukul > 0 && p.state === 'sitting') { p.kenaPukul -= dt; gerakLaga(p, 'kena', Math.max(0, Math.sin(p.kenaPukul / .4 * Math.PI))); } }
      else if (tuju) p.update(dt);
    }
  }

  // ---- karakter baru: datang satu per satu selagi game berjalan, lihat karakter-baru.js -------------------------
  let kucing = null, hantu = null, hantuPergi = 0, hantuDi = null, bangunnya = 0; const penjaga = [], hewan = buatHewan({ scene, hero, camera, tembok, muat: async (n) => { const p = await muatKarakter(n, hero); await unggahBenda(renderer, p.object); await hangatkan([p.object]); return p; } });
  // yang hanya terlihat di satu tempat atau satu kejadian, lihat pemeran.js. Di game tanpa server atau dengan hemat data, warga lama yang bermain
  const adaServer = location.protocol.startsWith('http') && !navigator.connection?.saveData, pustaka = adaServer ? buatPustaka({ muat: async (n) => { const p = await muatKarakter(n, hero); await unggahBenda(renderer, p.object); await hangatkan([p.object]); return p; } }) : null;
  const penjagaTempat = pustaka && buatPenjaga({ pustaka, scene, hero, camera, orang: ramai.orang, penjual: PENJUAL, bayangan: () => softSpot(.62, .5, .75), tampak: (p) => ramai.tampak(p) });
  /** Dua preman jalanan memakai tubuh kelompok lain. Mengembalikan janji berisi fungsi pelepasnya, atau null kalau tidak bisa. */
  const dandani = (ids, nama) => pustaka && Promise.all(nama.map((n) => pustaka.pinjam(n))).then((l) => {
    const kembali = () => { for (const n of nama) pustaka.kembali(n); }; if (l.some((p) => !p) || ids.some((id) => belumRupa.has(id) || warga[id].laga || warga[id].misi || !warga[id].clips)) { kembali(); return null; }
    const lepas = l.map((p, i) => { if (!p.bulat) p.object.add(p.bulat = softSpot(.62, .5, .75)); return pinjamkanTubuh(warga[ids[i]], p); }); return () => { for (const f of lepas) f(); kembali(); };
  });
  function gerakHewan(dt) {
    hewan.update(dt, g ? g.jam() : 6.6); penjagaTempat?.update(dt, g ? g.jam() : 6.6); if (g && !adegan.di) atap.update(jeda ? 0 : dt);
    for (const j of penjaga) { const jam = g ? g.jam() : 6.6; if (!(j.p.object.visible = jam >= j.jam[0] && jam < j.jam[1] && j.p.position.distanceToSquared(camera.position) < 3600)) continue; j.t -= dt; if (j.t < 0) { j.p.act(j.gerak[j.n++ % j.gerak.length]); j.t = 7; } j.p.update(dt); }
    if (kucing && kucing.position.distanceToSquared(camera.position) < 900) { bangunnya -= dt; if (kucing.state === 'free') { if (bangunnya > 5 && bangunnya < 8) kucing.stretch(); else if (bangunnya < 0) kucing.fall(); } kucing.update(dt); if (kucing.state === 'down') for (const m of kucing.faces) m.morphTargetInfluences[m.morphTargetDictionary.blink] = 1; }
    if (hantu && hantuDi) { const [x, z, h] = hantuDi; hantu.position.set(x, 0, z); hantu.heading = h; hantu.object.visible = true; hantu.update(dt); }
    else if (hantu && (hantu.object.visible = world.ghost.visible && hantuPergi !== g.s.hari)) { if (!naik && !bis && !sibuk && !bicara.aktif && !kejar && !g.s.tonton?.['kisah-kunti'] && hantu.position.distanceTo(hero.position) < 5) { kisah('kisah-kunti').then((v) => { if (v) hantuPergi = g.s.hari; }); return; } const a = Math.atan2(hero.position.x - hantu.position.x, hero.position.z - hantu.position.z) - hantu.heading; hantu.heading += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * .8); hantu.update(dt); }
  }
  /** Bis buatan sendiri menggantikan yang lama, lengkap dengan sopir dan penumpangnya. */
  async function bisBaru(duduknya, sopir) {
    const [kota, antar] = [await muatBis('bus-putih'), await muatBis('bus-kuning')], { Drive, SitIdle } = hero.info, taruh = (g, [x, y, z], [a, b, c]) => g.clone().translate(x - a, y - b, z - c);
    props.rakitan['bus-putih'] = pisahRoda(kota.dekat, kota.info); motorCuri.segarkan();
    const kursi = kota.info.passengers.filter((_, i) => [0, 3, 5, 6, 9, 12, 15, 17, 22, 25].includes(i));
    const isi = mergeGeometries([taruh(sopir, kota.info.seat, Drive.seat), ...kursi.map((k, i) => taruh(duduknya[i % duduknya.length], k, [0, SitIdle.seat, -.02]))]);
    await unggah(renderer, [...kota.dekat, ...antar.dekat].map((b) => b.material.map).filter(Boolean));
    const lama = []; scene.traverse((o) => { if (o.isInstancedMesh && o.geometry.name === 'city_bus') lama.push(o); }); ramai.gantiBis(kota, isi, antar, BIS_TERMINAL); for (const o of lama) o.removeFromParent();
  }
  /** Angkot dan pikap dari aset menggantikan yang lama. Sopirnya selalu ada, penumpang angkot berganti-ganti. */
  async function mobilBaru(duduknya, sopir) {
    const { Drive, SitIdle } = hero.info, taruh = (g, [x, y, z], [a, b, c], putar = 0) => g.clone().translate(-a, -b, -c).rotateY(putar).translate(x, y, z);
    for (const [jenis, nama] of [['angkot', ['angkot-biru', 'angkot-merah']], ['pickup', ['pikap-bak', 'pikap-terpal', 'pikap-warung']]]) {
      const daftar = [];
      for (const [i, n] of nama.entries()) {
        const m = await muatBis(n), isi = jenis === 'angkot' ? m.info.passengers.filter((_, k) => k !== 1 + i) : i === 1 ? m.info.passengers : [];
        props.rakitan[n] = pisahRoda(m.dekat, m.info); daftar.push({ ...m, kosong: 1 + i, isi: mergeGeometries([taruh(sopir, m.info.seat, Drive.seat), ...isi.map((k, j) => taruh(duduknya[(i * 3 + j + 1) % duduknya.length], k, [0, SitIdle.seat, -.02], k[2] < 0 ? -Math.sign(k[0]) * Math.PI / 2 : 0))]) });
        await unggah(renderer, m.dekat.map((b) => b.material.map).filter(Boolean)); await sela();
      }
      ramai.gantiMobil(jenis, daftar);
      motorCuri.segarkan();      // simpanan lama bisa berisi angkot atau pikap rampasan
    }
  }
  /** Model motor yang menyusul: untuk lalu lintas, parkiran, kurir, dan motor yang sedang dipegang pemain. */
  async function motorMenyusul() {
    if (!location.protocol.startsWith('http') || navigator.connection?.saveData) return;
    const ada = []; for (const n of MOTOR_BARU) { try { await muatMotor(props, n); ramai.tambahMotor(n); ada.push(n); } catch (e) { console.warn('motor lama dipakai:', n, e); } await sela(); }
    ramai.bagiMotor(HP ? ada.slice(0, 3) : ada); ramai.motorSiap = true; for (const m of [...semuaMotor, kurir.motor]) m.segarkan();
    const mobil = []; for (const n of HP ? MOBIL_BARU.slice(0, 2) : MOBIL_BARU) { try { await muatMobil(props, n); ramai.tambahMobil(n); mobil.push(n); } catch (e) { console.warn('mobil lama dipakai:', n, e); } await sela(); } if (mobil.length) ramai.bagiMobil(mobil);
    try { await muatMotor(props, 'motor-patroli'); ramai.tambahMotor('motor-patroli'); } catch (e) { console.warn('motor patroli tidak ada:', e); }
  }
  /** Tingkat Ultra: wajah, rambut, dan baju orang lewat diganti salinan yang lebih halus. Diunduh satu per satu, dan tidak pernah kalau tingkatnya bukan Ultra. */
  const menungguHalus = []; let halusSiap = false, menghaluskan = false;
  async function wajahHalus() {
    if (!halusSiap || menghaluskan) return; menghaluskan = true;
    while (rinci.nyata && bolehHalus() && menungguHalus.length) { const [n, nama] = menungguHalus.shift(); try { const p = await muatKarakter(nama, hero, 'karakter-halus'); await unggahBenda(renderer, p.object); await sela(); await hangatkan([ramai.dekat.haluskan(n, p)]); } catch (e) { console.warn('wajah halus tidak ada:', nama, e); } }
    menghaluskan = false;
  }
  saatNyata.push(() => { if (halusSiap) siapkanRinci().then(siapkanTokoh); aturRinci(); }, wajahHalus, () => world.nyatakan(rinci.nyata, hangatkan).catch((e) => console.warn('gedung rinci tidak jadi:', e)));
  /** Warga yang tubuh barunya masih diunduh. Mereka belum digambar, supaya tidak berganti wajah di depan pemain. */
  async function rupaBaru() {
    if (!location.protocol.startsWith('http') || navigator.connection?.saveData) return;
    for (const id of Object.keys(RUPA_BARU)) belumRupa.add(id); setTimeout(() => belumRupa.clear(), 90000);      // jaringan terlalu lambat: pakai rupa lama saja
    const tunggu = (ms) => new Promise((r) => setTimeout(r, ms)), siapGambar = async (o) => { await unggahBenda(renderer, o); await hangatkan([o]); await sela(); };
    const bebasGanti = (id) => { const p = warga[id]; return !p.laga && !p.misi && !preman.pakai(id) && p.state !== 'riding' && !(bicara.aktif && bicara.siapa === id); };
    try { const j = await muatSeragam('pemain-ojol', hero); await siapGambar(j.mesh); jaketOjol = j; } catch (e) { console.warn('rompi lama dipakai:', e); }
    const duduknya = []; let sopir = cetakan.sopir[1];      // untuk isi bis
    const cetakJalan = async (id, p) => { const n = URUT.indexOf(id); if (n < 0) return; const b = await cetakSela(p, berjalan(p, PENUMPANG.includes(id) && 'ponsel')); if (b[10]) { duduknya.push(b[10]); await sela(); ramai.tambahDuduk(n, bekukan(p)); } ramai.gantiRupa(n, b); if (p.state === 'sitting') p.state = 'free'; };
    const utuhkan = async (n, p, nama) => { if (HALUS.includes(nama)) menungguHalus.push([n, nama]); while (ramai.dekat.tambah(n, p)) await sela(); };
    for (const [id, nama] of [...Object.entries(RUPA_BARU), ...Object.entries(RUPA_LAIN)]) try {
      const p = await muatKarakter(nama, hero); await siapGambar(p.object);
      if (id === 'kucing') { p.object.position.copy(world.cat.position); p.heading = world.cat.rotation.y; scene.add(p.object); world.cat.visible = false; kucing = p; const duduk = await muatKarakter(nama, hero); duduk.sit(); for (let i = 0; i < 60; i++) duduk.update(.05); cetakan.kucing = () => patung(duduk); continue; }
      if (id === 'pocong') { for (let i = 0; i < 10; i++) p.update(.05); cetakan.pocong = () => patung(p); continue; }
      if (id === 'kuntilanak') { p.float(); world.ghost.material.visible = false;      // kain kedelapan itu ternyata dia
        scene.add(p.object); p.ride(diam, 'RidePillion'); for (let i = 0; i < 6; i++) p.update(.05); const penumpang = patung(p); cetakan.kunti = () => patung({ object: penumpang }); p.leave(); p.float();
        p.object.position.set(12.25, 0, -19.4); p.heading = 0; p.object.visible = false; hantu = p; continue; }
      await cetakJalan(id, p); await sela(); if (PENUMPANG.includes(id) || id === 'gun') await utuhkan(URUT.indexOf(id), p, nama); if (IKUT_LEWAT.includes(id)) { const n = ramai.tambahRupa(await cetakSela(p, berjalan(p, 'ponsel'))); await sela(); ramai.tambahDuduk(n, bekukan(p)); if (id !== 'cepat') ramai.perempuan.add(n); p.state = 'free'; await sela(); await utuhkan(n, p, nama); }
      if (PENUNGGANG[id]) { const [apa, warnaHelm] = PENUNGGANG[id], lepas = warnaHelm && helm(p, warnaHelm), kasar = [], halus = []; diam.add(p.object); for (const k of ['RideScooter', 'RideTrail']) { kasar.push((await cetakSela(p, tumpangi(p, [k])))[0]); await sela(); halus.push(bekukan(p)); await sela(); } ramai.tambahPenunggang(apa, kasar, halus, id); lepas?.(); p.leave(); p.object.removeFromParent(); }
      if (id === 'slamet') { diam.add(p.object); for (const [jenis, k] of [['becak', 'Pedal'], ['keluarga', 'Drive']]) { sopir = (await cetakSela(p, tumpangi(p, [k])))[0]; ramai.gantiSopir(jenis, sopir.clone(), bekukan(p)); await sela(); } p.leave(); p.object.removeFromParent(); }
      if (!warga[id]) { orangLain[id] = p; continue; }
      if (id === 'ucup') await utuhkan(ramai.ucup, p);
      (async () => { while (!bebasGanti(id)) await tunggu(700);      // yang sedang dekat menunggu giliran tanpa menahan yang lain
      const w = warga[id], duduknya = w.state === 'sitting' && !diJadwal.has(id); gantiTubuh(w, p); if (duduknya) duduk(id, ...(id === 'kakek' ? BANGKU_KAKEK : BANGKU_YANTO)); belumRupa.delete(id); })();
    } catch (e) { belumRupa.delete(id); console.warn('rupa lama dipakai:', id, e); }
    for (const { nama, perempuan, ...syarat } of ORANG_LEWAT) try { const p = orangLain[nama] = await muatKarakter(nama, hero); await siapGambar(p.object); const n = ramai.tambahRupa(await cetakSela(p, berjalan(p, 'ponsel')), syarat); await sela(); ramai.tambahDuduk(n, bekukan(p)); if (perempuan) ramai.perempuan.add(n); p.state = 'free'; await sela(); await utuhkan(n, p, nama); } catch (e) { console.warn('orang lewat tidak ada:', nama, e); }
    for (const nama of TEMAN_UCUP) try { const p = orangLain[nama] = await muatKarakter(nama, hero); await siapGambar(p.object); const n = ramai.tambahAnak(await cetakSela(p, berjalan(p, 'ponsel'))); await sela(); ramai.tambahDuduk(n, bekukan(p)); p.state = 'free'; await sela(); await utuhkan(n, p); } catch (e) { console.warn('rupa lama dipakai:', nama, e); }
    for (const nama of RUPA_GEDUNG) try { const p = await muatKarakter(nama, hero); await siapGambar(p.object); const n = ramai.tambahKhusus(nama, await cetakSela(p, berjalan(p, 'ponsel'))); await sela(); ramai.tambahDuduk(n, bekukan(p)); p.state = 'free'; await sela(); await utuhkan(n, p, nama); } catch (e) { console.warn('petugas tidak ada:', nama, e); }
    for (const j of PENJAGA_JALAN) try { const p = await muatKarakter(j.nama, hero); await siapGambar(p.object); p.object.add(softSpot(.62, .5, .75)); p.position.set(j.di[0], tinggi(...j.di), j.di[1]); p.heading = j.di[2]; p.object.visible = false; scene.add(p.object); penjaga.push({ ...j, p, t: 2, n: 0 }); if (j.nama === 'tukang-parkir') { p.act('Direct'); for (let i = 0; i < 9; i++) p.update(.08); const diam = patung(p); diam.visible = true; diam.position.set(0, 0, 0); diam.rotation.set(0, 0, 0); cetakan.parkir = () => patung({ object: diam }); } await sela(); } catch (e) { console.warn(j.nama, 'tidak ada:', e); }
    await bisBaru(duduknya, sopir).catch((e) => console.warn('bis lama dipakai:', e));
    await mobilBaru(duduknya, sopir).catch((e) => console.warn('angkot atau pikap lama dipakai:', e));
    muatMedan(medan, `./medan/kota.bin${window.ASET?.medan ? `?v=${window.ASET.medan}` : ''}`).catch((e) => console.warn('peta atap tidak datang, atap memakai lantai sederhana:', e)); halusSiap = true; siapkanRinci().then(wajahHalus).then(siapkanTokoh); window.game.rupaSelesai = true; window.game.hewan = { kucing, hantu }; hewan.mulai(); penjagaTempat?.mulai();
  }

  // ---- things to do nearby ------------------------------------------------------------------------------
  /** Tokoh cerita yang ditemui di luar gang bilang dulu dia sedang apa. */
  const luar = (id, n) => (diJadwal.has(id) && jadwal.cari(id).kini.kata ? { ...n, baris: [[id, jadwal.cari(id).kini.kata], ...n.baris] } : n);
  const dekatOrang = (id) => (warga[id].object.visible ? warga[id].position : null);
  const benda = [
    { r: 1.5, di: () => (warga.tini.object.visible ? V(2.3, 0, -4.1) : null), kata: 'Bu Tini', siapa: 'tini', quest: () => butuh('tini'), node: () => denganNasib(g, 'tini', DIALOG.tini(g)) },
    { r: 1.6, di: () => dekatOrang('yanto'), kata: 'Mas Yanto', siapa: 'yanto', quest: () => butuh('yanto'), node: () => denganNasib(g, 'yanto', DIALOG.yanto(g)) },
    { r: 1.5, di: () => dekatOrang('ida'), kata: 'Bu Ida', siapa: 'ida', quest: () => butuh('ida'), berat: () => (g.s.sewa.status === 'jalan' && g.s.rumah.id === 1 && g.jam() >= ATUR.jamTagih ? -1 : 0), node: () => luar('ida', denganNasib(g, 'ida', DIALOG.ida(g))) },
    { r: 1.6, di: () => dekatOrang('kakek'), kata: 'Kakek Darmo', siapa: 'kakek', lebih: .5, quest: () => butuh('kakek'), node: () => luar('kakek', burungKakek(g) ?? DIALOG.kakek(g)) },
    { r: 1.6, di: () => dekatOrang('rompal'), kata: 'Bang Rompal', siapa: 'rompal', node: () => (diJadwal.has('rompal') ? { baris: [['rompal', KATA.rompal[g.s.menit % 2 < 1 ? 0 : 1]]] } : DIALOG.rompal(g)) },
    { r: 1.5, di: () => (g.s.tanda.pelamar ? null : dekatOrang('pelamar')), kata: 'Pelamar kerja', siapa: 'pelamar', node: () => DIALOG.pelamar(g) },
    { r: 1.3, di: () => dekatOrang('kantoran'), kata: 'Orang lewat', siapa: 'kantoran', berat: .5, node: () => DIALOG.kantoran(g) },
    ...hewan.jinak.map((h) => ({ r: 1.2, berat: .3, di: () => (h.p?.object.visible ? V(h.p.position.x, 0, h.p.position.z) : null), aksi: 'Elus anjing', node: () => { hewan.elus(h); return { baris: [['layar', h.kata]] }; } })),
    { r: 1.0, di: () => V(world.spots.kucing.x, 0, world.spots.kucing.z), aksi: 'Elus kucing', node: () => { if (kucing?.getUp()) bangunnya = 9; return DIALOG.kucing(g); } },
    { r: .75, di: () => V(world.spots.radio.x, 0, world.spots.radio.z), aksi: 'Dengarkan radio', node: () => DIALOG.radio(g), berat: .4 },
    { r: 1.1, di: () => V(world.spots.spanduk.x, 0, world.spots.spanduk.z), aksi: 'Baca spanduk', node: () => DIALOG.spanduk(g), berat: .6 },
    { r: 1.4, di: () => V(world.spots.jemuran.x, 0, world.spots.jemuran.z), aksi: 'Lihat jemuran', node: () => DIALOG.jemuran(g) },
    { r: 1.25, di: () => V(-3.6, 0, -25.6), aksi: () => (g.s.rumah.id === 1 ? 'Kasur' : 'Kamar lamamu'), node: () => (g.s.rumah.id === 1 ? DIALOG.kasur(g) : { baris: [['layar', 'Kamar ini sudah disewa orang lain. Kamu tidak bisa tidur di sini lagi.']] }) },
    ...world.doors.map((d) => ({ r: .95, berat: () => (g.s.antar ? -1 : .2), di: () => V(d.x, 0, d.z), aksi: () => `Ketuk pintu No. ${d.no}`, ketuk: true, siapa: d.no === '9' ? 'dodi' : 'pintu', node: () => (d.no === '9' && !g.s.antar ? misi.pakai('dodi') || warga.dodi.tamu || misiTerbuka(g) === 'dodi' ? kamarKosong : DIALOG.dodi(g) : DIALOG.pintu(g, d.no)) })),
    ...world.seats.map((s) => ({ r: 1.0, berat: .5, kursi: s, di: () => (warga.yanto.object.visible && s.position.x === -4.75 ? null : s.position.x > 12 ? null : s.position), aksi: 'Duduk', node: () => DIALOG.bangku(g) })),
  ];
  const adaOrang = (x, z) => ramai.orang.some((o) => !o.jauh && Math.hypot(o.x - x, o.z - z) < .5) || Object.values(warga).some((w) => w.object.visible && Math.hypot(w.position.x - x, w.position.z - z) < .5);
  for (const [x, z, h] of KURSI) { const s = { position: V(x, 0, z), heading: h }; benda.push({ r: 1.1, berat: () => (Math.hypot(x - hero.position.x, z - hero.position.z) < .62 ? -.9 : .5), kursi: s, di: () => (Math.abs(x - hero.position.x) > 1.1 || adaOrang(x, z) ? null : s.position), aksi: 'Duduk', node: () => DIALOG.bangku(g) }); }
  benda.push({ r: 2.6, berat: -.5, di: () => V(46.1, 0, -4), aksi: 'Bicara dengan orang rental', siapa: 'rental', node: () => DIALOG.rental(g) }, { r: 2.4, berat: -.5, di: () => V(-56.2, 0, 23.9), aksi: 'Bicara dengan juragan becak', siapa: 'juragan', node: () => DIALOG.juragan(g) });
  { const w = () => salat.pilihan(g), depan = V(...DEPAN_MASJID); benda.push({ r: 3.4, berat: -.7, di: () => (!naik && !kejar && w() ? depan : null), aksi: () => w().aksi, siapa: 'warga', node: () => w().node() }); }
  // ---- rumah dan toko di pinggir jalan: yang membuka pintu muncul di depannya, lalu masuk lagi waktu pemain pergi
  const PINTU_JALAN = world.pintuJalan, tuan = { diam: true, tetap: true, peran: true, jam: [[0, 24]], x: 0, z: 0, h: 0, rupa: 2, gaya: 8, skala: 1, fase: 0 }; ramai.orang.push(tuan); let pintuKini = null, pintuTerbuka = null;
  function cariPintu() { const { x, z } = hero.position; let d = 1.6; pintuKini = null; for (const p of PINTU_JALAN) { const j = Math.abs(p.x - x) < 2 ? Math.hypot(p.x - x, p.z - z) : 9; if (j < d && Math.cos(hero.heading - p.hadap) < .2) { d = j; pintuKini = p; } } return pintuKini; }      // yang menghadap jalan ingin naik angkot, bukan mengetuk
  const namaToko = (p) => TOKO[p.toko][0].split(' ').map((k) => k[0] + (/^(RM|88)$/.test(k) ? k.slice(1) : k.slice(1).toLowerCase())).join(' ');
  /** Wajah penghuninya tetap untuk satu pintu. */
  function rupaPintu(i, sisi) { const l = [...new Set(ramai.orang.filter((o) => !o.diam && !o.nama && !o.aman && !o.bola && !o.khusus && !o.untuk && !o.dalam).map((o) => o.rupa))].filter((r) => !sisi || ramai.perempuan.has(r) === (sisi === 'p')).sort((a, b) => a - b); return l[Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1 * l.length)] ?? 2; }
  function bukakan(p, rupa) { pintuTerbuka = p; Object.assign(tuan, { x: p.x - Math.sin(p.hadap) * .55, z: p.z - Math.cos(p.hadap) * .55, h: p.hadap, rupa, peran: undefined }); }
  /** Spanduk di atas pintu toko yang dibeli pemain. */
  const spandukToko = {}; function aturToko(h) {
    for (const [i, p] of PINTU_JALAN.entries()) { if (p.toko === null) continue; const ada = !!h.s.tokoku?.[i]; if (ada && !spandukToko[i]) { const b = spandukToko[i] = board(2.3, .5, (c, w, t) => { c.fillStyle = '#ffc917'; c.fillRect(0, 0, w, t); c.strokeStyle = '#23262b'; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, t - 14); c.fillStyle = '#23262b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${t * .48}px ${FONT}`; c.fillText('PEMILIK BARU: KAMU', w / 2, t * .53, w * .9); }); b.position.set(p.x + Math.sin(p.hadap) * .12, 2.42, p.z + Math.cos(p.hadap) * .12); b.rotation.y = p.hadap; scene.add(b); } if (spandukToko[i]) spandukToko[i].visible = ada; }
  }
  function tutupPintu() { if (pintuTerbuka && Math.hypot(pintuTerbuka.x - hero.position.x, pintuTerbuka.z - hero.position.z) > 5) { pintuTerbuka = null; tuan.peran = true; } }
  benda.push({ r: 1.6, berat: .3, di: () => { const p = !naik && !kejar && !g.s.antar && cariPintu(); return p ? V(p.x, 0, p.z) : null; }, get ketuk() { return pintuKini?.toko === null; }, get siapa() { return pintuKini?.toko === null ? 'pintu' : 'penjagatoko'; }, aksi: () => (pintuKini.toko === null ? 'Ketuk pintu rumah ini' : punyaToko(g, PINTU_JALAN.indexOf(pintuKini)) ? `Masuk ke tokomu, ${namaToko(pintuKini)}` : `${bukaToko(g, pintuKini.toko) ? 'Mampir ke' : 'Lihat'} ${namaToko(pintuKini)}`),
    node: () => { const p = pintuKini, i = PINTU_JALAN.indexOf(p), sepi = p.toko === null && (kosong(g, i) || tidurnya(g)), n = p.toko === null ? !sepi && rumahKorban(g, i) || ketukRumah(g, i, sepi ? maling.pilihan(p, i, huni(i).rupa, !kosong(g, i), sudahDimasuki(g, i) ? 'Kuncinya sudah diganti sejak kemalingan' : g.s.buron ? 'Polisi sedang mencarimu. Jangan sekarang' : saksiDi(p.x, p.z) > 3 && 'Terlalu banyak orang yang melihat') : null) : punyaToko(g, i) ? tokoku(g, i) : masukToko(g, i, p.toko, namaToko(p), { milik: JENIS_TOKO[p.toko].gadai && catatanMaling(g).barang.length ? { t: 'Jual barang dari tasmu', jalur: 'gelap', aksi: () => jualBarang(g, 'gadai') } : tawarToko(g, i, p.toko, namaToko(p)) }); if (!n.kosong && !(punyaToko(g, i) && !punyaToko(g, i).jaga)) bukakan(p, rupaPintu(i, p.toko === null ? huni(i).rupa : rupaToko(p.toko))); return n; } });
  { const [bx, bz] = TEPI_LAPANGAN, [mx, mz] = TEMPAT_MANCING, senggang = () => !naik && !kejar && !g.s.buron && !misi.kini, bola = V(bx, 0, bz), kali = V(mx, 0, mz);      // main bola dan memancing: yang pertama kali diajak langsung
    benda.push({ r: 9, berat: -7.6, di: () => (senggang() && bisaBola(g) ? bola : null), aksi: 'Main bola bersama Ucup', siapa: 'ucup', quest: () => !catatanBola(g).main && { quest: 'main-bola', sekali: true }, node: () => ajakBola(g, mainBola) });
    benda.push({ r: 3.4, berat: -1.8, di: () => (senggang() && bisaMancing(g) ? kali : null), aksi: 'Memancing bersama Pak Karyo', siapa: 'pemancing', quest: () => !catatanMancing(g).kali && { quest: 'memancing', sekali: true }, node: () => ajakMancing(g, memancing) }); }
  benda.push({ r: 4, berat: -.8, di: () => (g.jam() >= 16.5 && g.jam() < 19 && !g.s.tanda.masjid ? V(TEMPAT.masjid.di[0], 0, TEMPAT.masjid.di[1]) : null), aksi: 'Nasi kotak di teras masjid', siapa: 'warga', quest: () => !g.s.tonton?.masjid && { quest: 'masjid', sekali: true }, node: () => DIALOG.masjid(g) });
  benda.push({ r: 1.9, berat: -.5, di: () => V(KASIR.toko[0], 0, KASIR.toko[1]), aksi: 'Ke kasir', siapa: 'bos', node: () => toko(g) }, { r: 2.3, berat: -.6, di: () => V(-27, 0, 13.4), aksi: 'Lihat stand es teh', siapa: 'bos', node: () => stand(g) }, { r: 2.3, berat: -.6, di: () => V(-52, 0, 15.6), aksi: 'Bicara dengan agen grosir', siapa: 'agen', node: () => agen(g) });
  STIKER.forEach((_, i) => { const [x, z] = depanStiker(i), p = V(x, 0, z); benda.push({ r: 1.1, berat: .3, di: () => (g.s.stiker?.sobek.includes(i) ? null : p), aksi: 'Sobek stiker', node: () => { const n = sobek(g, i); stiker(g); return n; } }); });
  for (const id of BERJADWAL) benda.push({ r: 1.6, di: () => (warga[id].object.visible && !warga[id].laga && !jadwal.cari(id).ambil ? warga[id].position : null), kata: ORANG[id].nama, siapa: id, lebih: .6, quest: () => butuh(id), node: () => { const n = denganNasib(g, id, DIALOG.warga(g, id, jadwal.cari(id).kini.kerja)), dingin = sapaDingin(g, id); return dingin ? { ...n, baris: [dingin, ...n.baris ?? []] } : n; } });
  benda.push({ r: 1.8, berat: -.3, di: () => dekatOrang('hansip'), kata: 'Hansip', siapa: 'hansip', node: () => DIALOG.hansip(g) });
  for (const id of ['babak', 'kenalan', 'jejak', 'mini-jambret', 'mini-begal', 'mini-kaleng', 'bos', 'bos2', 'bos3', 'wawancara', 'kantor', 'loket', 'kerja', 'upah', 'giliran', 'karier', 'beban', 'beban-tawaran', 'gelap', 'gelap-tagih', 'gelap-anak', 'gelap-khianat', 'gelap-rebut', 'gelap-pasar', 'gelap-dalam', 'gelap-atas', 'gelap-korban', 'gelap-sari', 'gelap-ibu']) { const kini = () => titikCerita(g).find((t) => t.id === id); benda.push({ get r() { return kini()?.r ?? 0; }, berat: -1.2, di: () => { const t = kini(); if (t && (id === 'wawancara' || id === 'kantor') && hero.position.distanceToSquared(look.set(t.di[0], 0, t.di[1])) < 2500) kegiatan.siapkanRuangan(); return t && V(t.di[0], 0, t.di[1]); }, aksi: () => kini()?.nama ?? '', get siapa() { return kini()?.siapa; }, node: () => { const t = kini(), n = t.node(g); return t.id === 'babak' && t.nama === 'Dodi' ? { ...n, adegan: async () => { await kisah(n.adegan); if (naik) return; const [x, z] = TOILET.bangku; hero.position.set(x + 1.2, 0, z + 1.1); hero.heading = Math.atan2(-1.2, -1.1); cam.yaw = 0; cam.bebas = 0; } } : t.nama === 'Motor tanpa pelat' && motorMurah.ada ? { ...n, adegan: async () => { await mainkan(motorMurah.adegan()); if (naik) return; hero.position.set(-97.3, 0, -113.15); hero.heading = Math.atan2(-98 - hero.position.x, -114.45 - hero.position.z); cam.yaw = hero.heading + Math.PI; cam.bebas = 0; } } : t.nama === 'Arsip kamar nomor tiga' && mejaArsip.ada ? mejaArsip.hias(n, mainkan, () => { for (const [id, w] of Object.entries(warga)) if (id !== 'heru' && w.object.visible && mejaArsip.jarak(w.position.x, w.position.z) < 2.6) w.object.visible = false; }) : n; }, quest: () => { const t = kini(); return { quest: `cerita-${id}-${t.nama}`, nama: t.nama, tunda: true }; } }); }
  for (const [jenis, aksi] of [['sepeda', 'Bicara dengan penjual sepeda'], ['motor', 'Bicara dengan penjual motor']]) benda.push({ r: 1.8, berat: -.3, di: () => V(MEJA[jenis][0], 0, MEJA[jenis][1]), aksi, siapa: PENJUAL_KENDARAAN[jenis].siapa, node: () => tokoKendaraan(g, jenis) });
  for (const [id, aksi, siapa, node] of [['kelurahan', 'Bicara dengan petugas kelurahan', 'petugas', kelurahan], ['puskesmas', 'Bicara dengan perawat', 'perawat', puskesmas], ['sekolah', 'Bicara dengan guru', 'guru', sekolah], ['rental', 'Bicara dengan orang rental', 'rental', DIALOG.rental]]) { const di = V(MEJA[id][0], 0, MEJA[id][1]); benda.push({ r: 1.6, berat: -.4, di: () => di, aksi, siapa, node: () => node(g) }); }
  for (const [nama, [x, , z], aksi, siapa, node] of [['anak-matematika', [TEMPAT_PINTAR[0], 0, TEMPAT_PINTAR[1]], 'Sapa anak pintar matematika', 'pintar', pintar], ['streamer-game', [TEMPAT_STREAMER[0], 0, TEMPAT_STREAMER[1]], 'Sapa streamer game', 'streamer', streamer]]) { const di = V(x, 0, z); benda.push({ r: 2, berat: -.4, di: () => (penjagaTempat?.cari(nama) ? di : null), aksi, siapa, node: () => node(g) }); }
  benda.push({ r: 1.7, berat: -.4, di: () => V(KASIR.kafe[0], 0, KASIR.kafe[1]), aksi: 'Pesan di Kopi Mahal Dikit', siapa: 'barista', node: () => kafe(g) }, { r: 1.7, berat: -.4, di: () => V(KASIR.warteg[0], 0, KASIR.warteg[1]), aksi: 'Pesan makan', siapa: 'warteg', node: () => warteg(g) }, { r: 2, berat: -.4, di: () => (g.jam() >= GEROBAK.jam[0] ? V(GEROBAK.di[0], 0, GEROBAK.di[2] - .9) : null), aksi: 'Nasi goreng', siapa: 'nasgor', node: () => nasiGoreng(g) });
  for (const p of PENJUAL) { const v = V(p.di[0], 0, p.di[1]); benda.push({ r: 2, berat: -.4, di: () => v, aksi: () => (g.jam() >= p.jam[0] && g.jam() < p.jam[1] ? `Beli ${p.nama.toLowerCase()}` : `Lihat ${p.nama.toLowerCase()}`), siapa: p.siapa, node: () => jajan(g, p) }); }
  for (const p of ECERAN) { const v = V(p.di[0], 0, p.di[1]); benda.push({ r: 2, berat: -.4, di: () => v, aksi: 'Beli bensin eceran', siapa: 'eceran', node: () => eceran(g, dekatKendaraan(9)) }); }
  benda.push({ r: 2.2, berat: -1, di: () => { const d = kurir.di(g); return d && V(d[0], 0, d[1]); }, aksi: 'Ambil titipanmu', siapa: 'kurir', node: () => temuKurir(g, dekatKendaraan(14)) });
  RUMAH.forEach((R, id) => id !== 1 && benda.push({ r: 2, berat: -.5, di: () => (id || !g.s.rumah.id ? V(R.di[0], 0, R.di[1]) : null), aksi: () => (g.s.rumah.id === id ? id ? `Masuk, ${R.nama}` : R.nama : id === 4 ? 'Rumah dijual' : `Tanya kamar, ${R.nama}`), get langsung() { return g.s.rumah.id === id && id && !naik ? kejar ? () => kabar('Kamu sedang dikejar. Lari dulu, baru pulang.', 'buruk') : masukRumah : undefined; }, node: () => { if (g.s.rumah.id === id) return pulang(g); if (id) siapkanRumah(id); return id === 4 ? tanyaBeli(g) : tanyaKamar(g, id); } }));
  benda.push({ r: 1.2, berat: -.2, di: () => { const id = maling.kini?.id; if (!id) return null; const [x, z] = titikRuang(id, [RUANG[id].pintu, RUANG[id].d - .35]); return V(x, 0, z); }, aksi: 'Keluar dari rumah ini', get langsung() { return maling.keluar; } });
  { let kini = null; benda.push({ r: 1.05, di: () => { let d = 1.05; kini = null; for (const t of maling.titik) { const j = jarakKe(...t[0]); if (j < d) { d = j; kini = t; } } return kini && V(kini[0][0], 0, kini[0][1]); }, aksi: () => kini?.[1] ?? '', get langsung() { return kini?.[2] ?? undefined; }, node: () => kini[3]() }); }
  { const v = V(TEMPAT.kali.di[0], 0, TEMPAT.kali.di[1]); benda.push({ r: 3.2, berat: -1.4, di: () => (!naik && !kejar && catatanMaling(g).barang.length ? v : null), aksi: 'Jual barang curian', siapa: 'penadah', node: () => jualBarang(g, 'penadah') }); }
  for (const id of Object.keys(RUANG).map(Number).filter((k) => !RUANG[k].orang)) { const R = RUANG[id], di = (q) => { const [x, z] = titikRuang(id, q), v = V(x, 0, z); return () => (world.rumah.kini === id && g.s.rumah.id === id ? v : null); };
    benda.push({ r: 1.2, di: di([R.pintu, R.d - .35]), aksi: 'Keluar', get langsung() { return keluarRumah; } }, { r: 1.1, di: di(R.kasur), aksi: 'Kasur', node: () => pulang(g) }, { r: .95, berat: .2, di: di(R.lemari), aksi: 'Lemari baju', node: () => gantiBaju(g) });
    if (R.kardus) benda.push({ r: 1.2, berat: .1, di: di(R.kardus), aksi: () => (g.s.rumah.milik?.perabot.length < 6 ? 'Beli perabot' : 'Lihat kardus'), node: () => isiRumahku(g) }); }
  benda.push({ r: 2, berat: -.4, di: () => gerobak.di(), aksi: () => g.s.usaha.merek ?? `${TINGKAT_USAHA[g.s.usaha.tingkat].nama}mu`, quest: () => { const q = gangguanKini(g); return q && { quest: `usaha-${q.id}`, nama: q.nama }; }, get siapa() { return gangguanKini(g)?.siapa; }, node: () => gerobakku(g) }, { r: 1.7, berat: -.4, di: () => lapak.di(), aksi: () => (g.s.lapak.jenis ? 'Lapakmu' : 'Lihat lapak kosong'), node: () => lapakPasar(g) });
  // ---- jualan keliling: menawarkan ke orang yang lewat ----
  function pembeli() {
    if (!g.s.jualan || kejar || laga.panas || g.penuh() || hero.state !== 'free') return null; let o = null, d = 2.1; for (const p of ramai.orang) { if (p.jauh || p.ambil || g.s.menit - (p.ditawari ?? -999) < 90) continue; const j = jarakKe(p.x, p.z); if (j < d) { d = j; o = p; } } if (!o) return null;
    return { aksi: `Tawarkan dagangan, ${g.s.jualan.sisa} lagi`, langsung: () => { const j = g.s.jualan; o.ditawari = g.s.menit; hero.heading = Math.atan2(o.x - hero.position.x, o.z - hero.position.z); celetuk('pembeli', tawarkan(g, o.x, o.z)); if (g.s.jualan && !j.razia && j.laku > 2 && g.acak() < ATUR.jualan.tertib) { j.razia = true; play.peluit(); ajak(razia(g), 'satpol'); } } };
  }
  // ---- naik motor ---------------------------------------------------------------------------------
  const kiri = () => [Math.cos(motor.h), -Math.sin(motor.h)];
  function naikMotor(m = motor) { motor = m; g.s.pakaiCuri = m === motorCuri; g.s.pakaiSewa = m === motorSewa; g.s.pakaiMilik = jenisMilik(m); naik = true; motor.pakai(true); naikkan(hero, motor); hero.speed = 0; cam.yaw = motor.h + Math.PI; bonceng(); }
  /** Kendaraan yang dipakai bekerja: motor Mas Yanto atau yang disewa. */
  /** Seragam ojol dipakai selama narik: di atas motornya, dan waktu turun sebentar menjemput atau mengantar. */
  const sedangNgojek = () => g.kerja() === 'ojek' && !g.s.pakaiCuri && !g.s.pakaiSewa && (naik ? motor === motorKerja() : ['jemput', 'antar'].includes(g.s.ojek?.tahap));
  const motorKerja = () => (g.s.motor.ada ? motorYanto : g.s.sewaan ? motorSewa : kerjaMilik(g.s) ? milikKu[g.s.narikSendiri] ?? null : null);
  /** Kendaraan sendiri yang bisa dinaiki dari sini. */
  const milikDekat = () => milikSiap().map((m) => [m, jarakKe(m.x, m.z)]).filter(([m, d]) => d < m.model.dekat).sort((a, b) => a[1] - b[1])[0] ?? null;
  function bonceng() { const o = g.s.ojek, id = misi.membonceng ? 'dodi' : o?.tahap === 'antar' && g.pesananOjek().siapa; if (!id || id !== 'dodi' && motor !== motorKerja()) return null; if (naik) naikkan(warga[id], motor.model.tamu[0]); return id; }
  function aturSewa() { const k = g.s.sewaan; motorSewa.object.visible = !!k; if (!k) return; motorSewa.rupa(SEWAAN[k.jenis]); if (k.jenis === 'becak') motorSewa.setang[0].add(muatan); else muatan.removeFromParent(); motorSewa.taruh(k.x, k.z, k.h); }
  function turun() {
    naik = false; g.s.pakaiCuri = g.s.pakaiSewa = false; g.s.pakaiMilik = null; motor.v = 0; hero.leave(); hero.object.rotation.set(0, motor.h, 0); const [a, b] = kiri();
    for (const e of [motor.model.samping, -motor.model.samping]) { const m = motor.model.maju ?? 0; hero.position.set(motor.x + a * e + Math.sin(motor.h) * m, 0, motor.z + b * e + Math.cos(motor.h) * m); const x = hero.position.x, z = hero.position.z; tabrak(hero.position); if (Math.hypot(hero.position.x - x, hero.position.z - z) < .3) break; }
    hero.position.y = tinggi(hero.position.x, hero.position.z); mesin(null); simpan();
  }
  // ---- jatuh dari motor: pengendaranya terlempar ke depan, motornya rebah ----
  let terjatuh = 0;
  const bisaJatuh = () => motor.model.jenis === 'motor' && !misi.kini && !tiba && !bonceng() && !korban;      // yang membawa penumpang hanya oleng
  function jatuhMotor() {
    const m = motor, [a, b] = kiri(); turun(); m.jatuh = true; const s = Math.sin(m.h), c = Math.cos(m.h);
    // dia jatuh telentang sepanjang 1,8 m di belakang arah hadapnya, jadi dicari tempat rebah yang tidak menembus tembok
    let tempat = null; for (const [maju, sisi, arah] of [[.9, .5, Math.PI], [.2, .95, Math.PI], [.6, .95, 0], [.2, -.95, Math.PI], [.6, -.95, 0], [0, .8, -Math.PI / 2], [0, -.8, Math.PI / 2]]) {
      const x = m.x + a * sisi + s * maju, z = m.z + b * sisi + c * maju, h = m.h + arah; if ([0, .9, 1.7].every((e) => bebas(x - Math.sin(h) * e, z - Math.cos(h) * e, .26))) { tempat = [x, z, h]; break; }
    }
    if (tempat) hero.position.set(tempat[0], 0, tempat[1]); hero.position.y = tinggi(hero.position.x, hero.position.z); hero.heading = tempat?.[2] ?? m.h; hero.object.rotation.set(0, hero.heading, 0); keys.clear(); hero.move(0, 0); hero.fall(); terjatuh = ATUR.jatuh.lama; kejut = .7; play.bentur(); g.jatuhMotor(m === motorYanto && g.s.motor.ada);
    if (saksiDi(m.x, m.z)) celetuk('warga', ['Astaga! Mas, kamu tidak apa-apa?', 'Waduh, jatuh! Pelan-pelan, Mas!', 'Sini saya bantu berdiri, Mas.'][Math.floor(Math.random() * 3)]); simpan();
  }
  const jarakKe = (x, z) => Math.hypot(x - hero.position.x, z - hero.position.z);
  const diSpbu = () => { const [x0, x1, z0] = TEMPAT.spbu.lahan; return hero.position.x > x0 - 2 && hero.position.x < x1 + 2 && hero.position.z > z0 && hero.position.z < 9; };
  // ---- bensin botolan, titipan kurir, dan yang terdekat ----
  /** Kendaraan yang tangkinya diisi g.tangkiKu(). */
  const kendaraanKu = () => { const t = g.tangkiKu(); return !t ? null : t === g.s ? motorYanto : t === g.s.sewaan ? motorSewa : t === g.s.curian ? motorCuri : milikKu[t.jenis]; };
  const dekatKendaraan = (r) => { const m = kendaraanKu(); return !!m && (naik ? motor === m : jarakKe(m.x, m.z) < r); };
  const bebas = (x, z, r) => { P.set(x, 0, z); tembok(P, r, 0); return Math.hypot(P.x - x, P.z - z) < .01 && !adaOrang(x, z); };
  const kurir = buatKurir({ scene, props, kabar, play, bebas, belakang: (x, z) => { P.set(x, 1, z).project(camera); return P.z > 1 || Math.abs(P.x) > 1; }, muat: async () => { const p = await muatKarakter('pengemudi-ojol', hero); await unggahBenda(renderer, p.object); await hangatkan([p.object]); return p; } });
  /** Penjual makanan dan bensin terdekat lewat jalan. Dihitung lagi sesudah bergeser atau waktunya lewat. */
  let dekatku = { makan: null, bensin: null, x: 1e9, z: 0, menit: 0 }, sudahLapar = false, sudahTipis = false;
  function carikan() { const [x, z] = letak(), m = g.s.menit; if (Math.hypot(x - dekatku.x, z - dekatku.z) > 5 || Math.abs(m - dekatku.menit) > 10) dekatku = { makan: terdekatDari([x, z], tempatMakan(g)), bensin: terdekatDari([x, z], tempatBensin()), x, z, menit: m }; return dekatku; }
  const sasaranBensin = () => { const b = carikan().bensin; return [b.nama, V(b.di[0], 0, b.di[1]), 2.4]; };
  /** Sekali memberi tahu waktu tenaga atau bensin menipis, lengkap dengan tempat terdekatnya. */
  function ingatkanHabis() {
    const s = g.s, t = naik && !g.dikayuh() ? g.tangki() : null, ke = (p) => `${p.nama}, ${Math.round(p.jauh / 10) * 10} m`;
    if (s.tenaga > 35) sudahLapar = false; else if (s.tenaga < 20 && !sudahLapar) { sudahLapar = true; const m = carikan().makan; kabar(m ? `Perutmu mulai protes. Terdekat: ${ke(m)}` : 'Perutmu mulai protes. Titip makanan lewat ponsel bisa', 'buruk'); }
    if (s.sehat < 4 && s.tanda.ingatSehat !== s.hari) { s.tanda.ingatSehat = s.hari; kabar(`Sehatmu tinggal sedikit. ${g.jam() >= 8 && g.jam() < 13.5 ? 'Periksa di puskesmas, atau m' : 'M'}akan dua kali sehari`, 'buruk'); }
    if (t?.bensin > 30) sudahTipis = false; else if (t && t.bensin < 20 && t.bensin > 0 && !sudahTipis) { sudahTipis = true; kabar(`Bensinnya tinggal sedikit. Terdekat: ${ke(carikan().bensin)}`, 'buruk'); }
  }
  // ---- motor orang ----------------------------------------------------------------------------------
  /** Motor yang dicuri hilang dari tempat parkirnya, termasuk kotak tabrakannya. */
  function aturParkir() { for (const m of world.parkir) { const b = m.kotak; b.asli ??= [b.x0, b.x1]; m.hilang = g.s.hilang.includes(m.i); [b.x0, b.x1] = m.hilang ? [1e5, 1e5] : b.asli; } motorCuri.object.visible = !!g.s.curian; if (g.s.curian) motorCuri.rupa(parkiran(g.s.curian.i).rupa); jauhCuri = 0; }
  let jauhCuri = 0;
  const saksiDi = (x, z, r = 11) => ramai.saksi(x, z, r) + Object.values(warga).filter((w) => w.object.visible && Math.hypot(w.position.x - x, w.position.z - z) < r).length;
  const parkirDekat = () => { if (g.s.curian || naik) return null; let best = null, d = 9; for (const m of world.parkir) if (!m.hilang) { const j = jarakKe(m.x, m.z); if (j < d && j < (m.i >= 100 ? 2.6 : 1.7)) { d = j; best = m; } } return best; };
  /** Bangun lagi di depan pos polisi, menghadap gedungnya: di sini tidak ada papan sponsor. */
  const keluarKantor = () => { const [x, z] = TEMPAT.layanan.di; hero.position.set(x, 0, z); hero.heading = 0; cam.yaw = Math.PI; };
  /** Catatan kecurigaan yang berlaku: polisi, pemilik kendaraan, atau hansip. */
  const dicatat = () => { const { buron: b, curian: c, lirik: l } = g.s; return b ?? (c && (c.dicari && naik && motor === motorCuri || l.n < 2) ? c : l.n > 1 ? l : null); };
  function mulaiKejar() { const K = ATUR.kejar, L = jejak.at(-1)?.[2] ?? 0; kejar = { t: 0, tunda: L < K.jarak ? K.tunda : 0, dekat: 0, p: [0, 1.7].map((a) => ({ d: Math.max(0, L - K.jarak) - a, v: 3, x: 0, z: 0, h: 0 })) }; kejar.catat = dicatat(); for (const p of kejar.p) p.polisi = kejar.catat !== g.s.lirik; play.peluit(); if (g.s.buron) celetuk('polisi', 'Itu orangnya! Berhenti!'); else if (dicatat() === g.s.lirik) celetuk('hansip', 'Nah, itu dia! Mas! Berhenti dulu, Mas!'); else celetuk('warga', `Maling! Maling ${g.kataCurian()}!`); }
  /** Pengejar mengikuti jejak pemain, jadi mereka selalu lewat jalan yang memang bisa dilalui. */
  function gerakKejar(dt) {
    const c = g.s.curian, b = g.s.buron, l = g.s.lirik, catat = kejar?.catat ?? dicatat(), hansip = catat === l, K = ATUR.kejar, diatas = naik && motor === motorCuri, x = diatas ? motor.x : hero.position.x, z = diatas ? motor.z : hero.position.z; ramai.pemburu.length = 0;
    g.lajuReda = kejar ? 0 : diDalam ? 2 : (catat?.curiga ?? 0) > .6 ? .5 : 1;      // tidak mereda selagi dikejar, lebih cepat di dalam rumah
    if (!catat) return; if (c) jauhCuri = Math.max(jauhCuri, Math.hypot(motorCuri.x - c.asal[0], motorCuri.z - c.asal[1]));
    if (diatas || kejar || b || hansip) { const a = jejak.at(-1), l = a ? Math.hypot(x - a[0], z - a[1]) : 1; if (l > .5) { jejak.push([x, z, (a?.[2] ?? 0) + (a ? l : 0), !naik && (teras(x, z, 9) > .18 || partikel.beratap(x, z))]); if (jejak.length > 900) jejak.shift(); } }
    if (!kejar) { // setelah dilaporkan, lewat di dekat orang menambah curiga
      if (b || l.n > 2 || diatas && c.dicari) { if ((dekatOrangLain -= dt) < 0) { dekatOrangLain = .5; catat.curiga = Math.min(1, Math.max(0, catat.curiga + (saksiDi(x, z, naik ? 11 : 7) ? (naik ? .02 : .03) * (b || hansip ? ATUR.dicari.laju[g.tingkat()] ?? 1 : 1) + (hansip && !bis && warga.hansip.object.visible && warga.hansip.position.distanceTo(hero.position) < 6 ? .09 : 0) : -.03))); if (catat.curiga >= 1) mulaiKejar(); } } return; }
    const L = jejak.at(-1)[2]; kejar.t += dt; if ((kejar.tunda -= dt) > 0 && L < K.jarak) return; kejar.tunda = 0;
    for (const p of kejar.p) {
      p.v = Math.min(naik ? diatas && g.mobilCurian() ? ATUR.curiMobil.laju : K.laju : K.lajuLari, p.v + K.gas * dt); p.d = Math.min(p.d + p.v * dt, L); let i = jejak.length - 1; while (i > 0 && jejak[i][2] > p.d) i--; const a = jejak[i], b = jejak[Math.min(i + 1, jejak.length - 1)], t = b[2] > a[2] ? THREE.MathUtils.clamp((p.d - a[2]) / (b[2] - a[2]), 0, 1) : 0;
      p.x = a[0] + (b[0] - a[0]) * t; p.z = a[1] + (b[1] - a[1]) * t; if (b !== a) { const h = Math.atan2(b[0] - a[0], b[1] - a[1]); p.h += Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)) * Math.min(1, dt * 7); } if (p.d >= 0) ramai.pemburu.push(p);
      // motornya tidak ikut masuk bangunan: berhenti di depan pintu, yang kedua sedikit di belakangnya
      if (jejak[i][3]) { let k = i; while (k > 0 && jejak[k][3]) k--; k = Math.max(0, k - 2 - kejar.p.indexOf(p) * 4); const q = jejak[k], r = jejak[k + 1] ?? q; p.x = q[0]; p.z = q[1]; if (r !== q) p.h = Math.atan2(r[0] - q[0], r[1] - q[1]); }
    }
    const sela = L - kejar.p[0].d; kejar.dekat = sela < K.tangkap ? kejar.dekat + dt : 0;
    if (sela > K.lolos || kejar.t > K.lama) { kejar = null; ramai.pemburu.length = 0; catat.curiga = 0; if (b || hansip) g.s.reda = Math.max(g.s.reda, (ATUR.dicari.reda[g.tingkatCatatan()] ?? 0) / 2); kabar(b || hansip ? 'Kamu lolos. Jauhi orang dulu, nanti pencariannya mereda.' : `Mereka kehilangan jejakmu. ${g.mobilCurian() ? 'Mobilnya' : 'Motornya'} masih dicari.`, 'baik'); }
    else if (kejar.dekat > .6) { motor.v = 0; kejar = null; jejak.length = 0; if (naik) turun(); ajak(b ? DIALOG.ditangkap(g) : hansip ? DIALOG.hansip(g, true) : DIALOG.tertangkap(g), b ? 'polisi' : hansip ? 'hansip' : 'warga').then(() => { if (g.s.tamat || hansip) return; return gelap(g.jamTeks(), 900, () => { keluarKantor(); aturWarga(true); }); }); }
  }
  /** Yang bisa dilakukan dengan motor atau pesanan ojol di tempat ini. */
  function pilihanMotor() {
    const s = g.s, o = s.ojek, diCuri = naik && motor === motorCuri, t = g.tangki(), pelan = Math.abs(motor.v) <= 1.2, turunDari = `Turun dari ${motor.model.jenis}`;
    if (korban && korban.jarak < 9 && (pelan || !naik)) return { aksi: 'Lihat keadaan korbannya', siapa: korban.f.id, node: () => DIALOG.tabrak(g, korban.f.id, korban.saksi, (h) => { urusKorban(h); if (h === 'tolong') kePuskesmas(); }) };
    // bensin didahulukan kalau hampir habis, supaya tidak tertutup pesanan di tempat yang sama
    const isi = naik && pelan && t.jenis !== 'becak' && t.bensin < 95 && !kejar && diSpbu() ? { aksi: 'Isi bensin', node: () => DIALOG.spbu(g) } : null; if (isi && t.bensin < 12) return isi;
    const botol = g.punya('botol') && kendaraanKu()?.model.jenis !== 'becak' && dekatKendaraan(3) && g.tangkiKu().bensin < 95 && (naik ? pelan && t.bensin < 60 : hero.state === 'free') ? { aksi: 'Tuang bensin', langsung: () => { g.tuangBotol(); play.kata(); simpan(); } } : null; if (botol) return botol;
    const titipan = naik && pelan && kurir.di(g) && jarakKe(...kurir.di(g)) < 6 ? { aksi: 'Ambil titipanmu', siapa: 'kurir', node: () => temuKurir(g, dekatKendaraan(14)) } : null; if (titipan) return titipan;
    const literan = naik && pelan && t.jenis !== 'becak' && t.bensin < 50 && !kejar && ECERAN.some((p) => jarakKe(...p.di) < 4.8) ? { aksi: 'Beli bensin eceran', siapa: 'eceran', node: () => eceran(g, true) } : null; if (literan && t.bensin < 12) return literan;
    if (s.curian && !kejar && (diCuri ? pelan : jarakKe(motorCuri.x, motorCuri.z) < motorCuri.model.dekat && !naik)) {
      const [ax, az] = s.curian.asal;
      if (Math.hypot(motorCuri.x - ax, motorCuri.z - az) < 5 && jauhCuri > 12) return { aksi: `Kembalikan ${g.kataCurian()}`, siapa: 'warga', node: () => DIALOG.pulangkan(g) };
      if (Math.hypot(motorCuri.x - TEMPAT.kali.di[0], motorCuri.z - TEMPAT.kali.di[1]) < 7) return { aksi: 'Masuk bengkel tanpa papan', siapa: 'penadah', node: () => DIALOG.penadah(g) };
    }
    if (diCuri) return isi ?? literan ?? (pelan ? { aksi: turunDari, langsung: turun } : null);
    if (s.curian && !naik && hero.state === 'free' && !g.penuh() && jarakKe(motorCuri.x, motorCuri.z) < motorCuri.model.dekat) return { aksi: `Naik ${g.kataCurian()} curian`, langsung: () => naikMotor(motorCuri) };
    const mk = motorKerja(), mm = !naik && milikDekat(); if (!mk && !s.pakaiMilik && !mm) return null; if (naik && motor === motorSewa && s.sewaan?.jenis === 'mobil' && pelan && !kejar && Math.hypot(motor.x - TEMPAT.kali.di[0], motor.z - TEMPAT.kali.di[1]) < 7) return { aksi: 'Masuk bengkel tanpa papan', siapa: 'penadah', node: () => DIALOG.jualSewaan(g) };
    if (o && o.tahap !== 'tawar' && !(naik && motor !== mk)) { const p = g.pesananOjek(), t = lokasi(o.tahap === 'jemput' ? p.dari : p.ke), dekat = jarakKe(...t.di) < 5.5;
      if (dekat && (!naik || Math.abs(motor.v) < 2)) { if (p.siapa && o.tahap === 'antar' && !naik) return null; const siapa = p.siapa ?? 'pintu'; return o.tahap === 'jemput' ? { aksi: p.siapa ? `Jemput ${ORANG[p.siapa].nama}` : 'Ambil pesanan', siapa, node: () => DIALOG.jemput(g), beres: bonceng } : { aksi: p.siapa ? `Turunkan ${ORANG[p.siapa].nama}` : 'Serahkan pesanan', siapa, node: () => DIALOG.sampai(g) }; } }
    if (naik) { if (Math.abs(motor.v) > 1.2) return null; if (isi ?? literan) return isi ?? literan; return { aksi: turunDari, langsung: turun }; }
    if (mm && !g.penuh() && hero.state === 'free') { const [m, jarak] = mm; return { aksi: `Naik ${m.model.jenis}mu`, langsung: () => naikMotor(m), jarak: m === mk && o ? undefined : jarak }; }
    if (mk && !milikSiap().includes(mk) && mk.object.visible && jarakKe(mk.x, mk.z) < mk.model.dekat && !g.penuh() && hero.state === 'free') return { aksi: `Naik ${mk.model.jenis}`, langsung: () => naikMotor(mk) };
    return null;
  }
  for (const t of Object.values(TEMPAT)) if (t.tahu) benda.push({ r: 3.2, berat: 1.2, di: () => V(t.di[0], 0, t.di[1]), aksi: () => (g.s.buron && t === TEMPAT.terminal ? 'Naik bus malam' : g.s.buron && t === TEMPAT.layanan ? 'Datangi pos polisi' : `Lihat ${t.nama}`), node: () => (g.s.buron && t === TEMPAT.terminal ? DIALOG.kabur(g) : g.s.buron && t === TEMPAT.layanan ? DIALOG.serah(g) : DIALOG.tempat(g, t.tahu)) });
  /** Pemain menghadap orangnya. Yang tidak punya badan di kota dianggap berdiri di titiknya. */
  const menghadap = (b, p) => { const q = warga[b.siapa]?.object.visible ? warga[b.siapa].position : p, x = q.x - hero.position.x, z = q.z - hero.position.z, d = Math.hypot(x, z); return d < .5 || (x * Math.sin(hero.heading) + z * Math.cos(hero.heading)) / d > .1; };
  function terdekat() {
    if (bis) return bis.tumpangan ? tumpangan.pilihan() : pilihanBis(); if (tumpangan.menunggu) return null; const cb = misi.kini?.id !== 'dodi' && bisDekat();
    if (cb) return { aksi: `Naik bis rute ${cb.rute.nama}`, siapa: 'kernet', node: () => { cb.henti = Math.max(cb.henti, 4); return DIALOG.bis(g, cb.rute, lokasi(cb.berikut.id).nama, (x) => naikBis(cb, x)); } };
    if (!naik && hero.position.y > 2.4 && !diMarkas(hero.position.x)) return pilihanAtap();
    const m = pilihanMotor(); if (naik || m && m.jarak === undefined) return m;      // kendaraan sendiri bisa diparkir di mana saja, jadi mengalah kepada orang atau pintu yang lebih dekat
    const pm = misi.pilihan(); if (pm || misi.tegang) return pm; const pr = rahasia.pilihan(); if (pr) return pr;
    const pk = parkirDekat(); let best = null, skor = 1e9, orang = null, skorOrang = 1.9; if (pk && hero.state === 'free') { best = { aksi: pk.i >= 100 ? 'Lihat mobil ini' : 'Lihat motor ini', node: () => DIALOG.parkir(g, pk, () => saksiDi(pk.x, pk.z)) }; skor = jarakKe(pk.x, pk.z) + .1; }
    for (const b of benda) { const p = b.di(); if (!p) continue; const d = Math.hypot(p.x - hero.position.x, p.z - hero.position.z); if (d > b.r) continue;
      const a = Math.atan2(p.x - hero.position.x, p.z - hero.position.z) - hero.heading, n = d + (1 - Math.cos(a)) * .35 + (typeof b.berat === 'function' ? b.berat() : b.berat ?? 0); if (b.siapa && !b.kursi && n < skorOrang && menghadap(b, p)) { skorOrang = n; orang = b; } if (n < skor) { skor = n; best = b; } }
    if (m && !(best && skor < m.jarak)) return m;
    if (best?.kursi && orang) return orang;      // ada orang yang sedang dihadapi: bicara dulu, duduknya kalau membelakangi dia
    if (best && skor < 1.6) return best; const ct = tumpangan.dekat(), diJalan = tinggi(hero.position.x, hero.position.z) < -.05; if (ct && !diJalan) return tumpangan.aksi(ct); const cm = hero.state === 'free' && !g.penuh() && !g.s.ojek && cegat.dekat(); if (cm) return cegat.pilihan(cm); if (ct) return tumpangan.aksi(ct);
    return pembeli() ?? best ?? pilihanLaga();
  }
  let pilihan = null;
  const pilihanAtap = () => { const a = atap.pilihan(); return a?.barang ? { ...a, adegan: () => rahasia.adeganAtap(a.barang) } : a ?? rahasia.pilihan(); };
  const pakai = () => jalankan(pilihan);
  /** sendiri: mulai tanpa tombol, karena pemain sampai di tempat quest sampingan. */
  /** Memutar adegan sambil menahan kendali. Hanya yang mulai menahan yang melepasnya: menyimpan nilai lama lalu mengembalikannya membuat pemain terkunci kalau dua hal mulai bersamaan. */
  async function selagiSibuk(daftar) { const saya = !sibuk; sibuk = true; try { await adegan.putar(daftar); } finally { if (saya) sibuk = false; } }
  async function jalankan(b, sendiri = false) {
    if (!b || sibuk || jeda || bicara.aktif || !main) return; if (!sendiri) petunjuk.sudah(b.langsung === turun ? 'turun' : 'bicara');
    startSound(); if (b.langsung) return void b.langsung(); sibuk = true; if (!naik) hero.move(0, 0);
    if (b.ketuk) { play.ketuk(); await new Promise((r) => setTimeout(r, 420)); }
    if (b.kursi) { hero.sit(b.kursi); const t = performance.now(); while (hero.state !== 'sitting' && hero.state !== 'free' && performance.now() - t < 5000) await new Promise((r) => setTimeout(r, 60)); }
    if (b.adegan) await b.adegan();
    { let n = b.node(); if (sendiri) { if (b.tunda) n = denganNanti(n); if (n && !n.adegan && !b.adegan) { const T = (g.s.tonton ??= {}), k = `temu-${b.quest}`; if (!T[k] && !(b.quest === 'galon-antar' && pernahAntar(g))) { T[k] = 1; await temui(b); } } } sibuk = false; await ajak(n, b.siapa); } b.beres?.();
    if (hero.state === 'sitting' && !naik) hero.stand();
  }
  /** Usaha pemain naik tingkat: layar gelap sebentar selagi bentuk barunya dipasang, lalu kamera berjalan melewatinya. */
  async function adeganUsaha(tingkat) {
    const p = () => gerobak.grup.position; await gelap(tingkat === 1 ? 'Hari pertama usahamu' : tingkat === 2 ? 'Tiga jam memasang papan' : 'Pindah ke ruko', 900, () => { gerobak.atur({ ...g.s.usaha, buka: 'titip' }); const q = gerobak.di(); if (tingkat > 1) { hero.position.set(q.x + 2.1, 0, q.z); hero.heading = Math.PI; } }, () => gerobak.siap());
    const jauh = [0, 3.6, 5.2, 8.6][tingkat], naik = [0, 1.9, 2, 3][tingkat], di = (x, y, z) => () => [p().x + x, y, p().z + z], u = g.s.usaha;
    await mainkan([{ lama: 2.6, dari: di(-jauh * .7, naik * .7, jauh * .75 + 1), ke: di(-jauh * .3, naik, jauh + .6), lihat: di(0, naik * .75, 0), fov: [46, 42], teks: ['layar', u.merek ?? 'Usahamu'] }, { lama: 2.4, dari: di(jauh * .55, naik * .9, jauh * .8 + .6), ke: di(jauh * .35, naik * .85, jauh * .7 + .6), lihat: di(0, naik * .8, 0), fov: [40, 36], teks: ['layar', ['', 'Kecil, tapi punyamu sendiri.', 'Kemarin cuma gerobak.', 'Kemarin cuma kios.'][tingkat]] }]);
    gerobak.atur(u); if (tingkat > 1) { play.masuk(); spanduk(TINGKAT_USAHA[tingkat].nama, u.merek ?? 'Usahamu membesar', true); }
  }
  // ---- quest sampingan mulai sendiri, lihat otomatis.js -----------------------------------------------------
  const otomatis = buatOtomatis(); let selaBantu = 45;      // selaBantu: detik sampai warga berikutnya boleh minta tolong, supaya tidak berebut
  /** Yang dibutuhkan warga itu dari pemain sekarang: { quest, nama, node } atau null. */
  function butuh(id) {
    const s = g.s; if (s.musuh[id] || warga[id].laga || warga[id].misi || misi.pakai(id) || preman.pakai(id)) return null; const bawa = s.tanda.galon === 'bawa';
    if (id === 'kakek') { if (bawa) return { quest: 'galon-antar', nama: 'Galon untuk Kakek Darmo', node: () => DIALOG.kakek(g) }; if (burungKakek(g)) return { quest: `burung-${s.burung}`, nama: 'Burung Kakek Darmo', node: () => burungKakek(g) }; }
    if (bawa) return null; if (terbuka(g, id)) return { quest: `nasib-${id}`, nama: `Masalah ${ORANG[id].nama}`, node: () => bukaNasib(g, id) };
    if (id === 'tini' && modalTerbuka(g)) return { quest: 'modal', nama: 'Modal pertama', node: () => misiModal(g) };
    if (id === 'tini' && s.tanda.kenalTini && !s.tanda.galon && !pernahAntar(g) && g.jam() < 17.5) return { quest: 'galon', nama: 'Galon untuk Kakek Darmo', node: () => DIALOG.galon(g) };
    return BANTU[id] && s.dibantu[id] === undefined && s.tenaga >= 15 && selaBantu <= 0 ? { quest: `bantu-${id}`, harian: true, nama: `Bantu ${ORANG[id].nama}`, node: () => DIALOG.minta(g, id) } : null;
  }
  /** Quest sampingan yang tempatnya sedang dipijak pemain, atau null. */
  function questDiSini() {
    if (!naik && hero.position.y > 2.4) { const a = pilihanAtap(); return a?.quest ? { ...a, sekali: false } : null; }
    const penuh = g.penuh(), m = !penuh && misi.pilihan(); if (m) return { ...m, quest: `misi-${m.siapa}-${m.aksi}` }; const r = !penuh && !naik && rahasia.pilihan(); if (r) return r;
    let best = null, skor = 9; for (const b of benda) {
      const p = b.quest && b.di(); if (!p) continue; const d = jarakKe(p.x, p.z), q = d < b.r + (b.lebih ?? 0) && b.quest(); if (!q || penuh && q.quest !== 'galon-antar') continue;
      const n = d + (q.tunda ? -4 : 0); if (n < skor) { skor = n; best = { siapa: b.siapa, node: b.node, adegan: b.adegan, ...q }; } }
    return best;
  }
  /** Sampai di tempatnya, langsung mulai. Yang datang naik kendaraan turun dulu. */
  function mulaiSendiri(dt, waktu) {
    const s = g.s, bebas = waktu && !tiba && terjatuh <= 0 && !ruangDi(hero.position.x, hero.position.z), di = [hero.position.x, hero.position.z]; otomatis.update(dt, bebas, di); if (bebas) selaBantu -= dt;
    if (!bebas || bis || kejar || korban || s.buron || s.sewa.status === 'belum' || misi.kini || laga.panas || laga.sedang || preman.siaga() || panjat.naik || tumpangan.menunggu || s.antar || s.jualan || s.ojek && s.ojek.tahap !== 'tawar' || diMarkas(hero.position.x) || !naik && hero.state !== 'free') return;
    if (s.sewa.status === 'jalan' && g.jam() > ATUR.jamTagih - .5 && g.jam() < ATUR.jamTagih + 1 || naik && Math.abs(motor.v) > 1) return;
    const b = questDiSini(); if (!b || !otomatis.boleh(b.quest, s, b.sekali || b.harian)) return; if (naik) { if (!s.ojek && !b.sekali) turun(); return; }
    otomatis.mulai(b.quest, s, di); if (b.quest.startsWith('bantu-')) selaBantu = 80; jalankan(b, true);
  }
  /** Pembuka pendek untuk quest yang tidak punya adegan sendiri: pemain mendatangi orangnya. */
  function temui({ siapa, nama }) {
    const q = warga[siapa], h = hero; if (naik || !q?.object.visible) return null; const dx = q.position.x - h.position.x, dz = q.position.z - h.position.z, d = Math.hypot(dx, dz); if (d < .3 || d > 5) return null;
    h.heading = Math.atan2(dx, dz); const s = dx / d, c = dz / d, mx = h.position.x + dx / 2, mz = h.position.z + dz / 2, y = h.position.y, A = new THREE.Vector3(mx, y + 1.3, mz), sisi = [1, -1].map((e) => [e, pandang(A, new THREE.Vector3(c * e, .1, -s * e).normalize(), 3)]).sort((a, b) => b[1] - a[1])[0][0], di = (jauh, naikan, maju) => [mx + c * sisi * jauh + s * maju, y + naikan, mz - s * sisi * jauh + c * maju];
    return mainkan([{ lama: 1.7, teks: nama ? ['layar', nama] : null, dari: di(2.7, 1.55, -.7), ke: di(2.2, 1.5, -.35), lihat: di(0, 1.2, 0), fov: [46, 42] }, { lama: 1.3, wajah: [q, [.22, .02, 1.05], [.16, .02, .9]], rasa: () => [[q, 'senyum', .5, h]] }]);
  }
  async function ajak(node, siapa = null) {
    if (!node || bicara.aktif) return;
    bicara.siapa = bicara.sorot = siapa; $('#ajak').hidden = true;
    await dialog(g, node, { tempat: aturRuangan, ucap: (id, lama, teks) => { if (ruangan) return ruangan.bicara(id, lama); menelepon.baris(id, lama, teks); if (panggung.bicara(id, lama)) { hero.talk(0); for (const p of Object.values(warga)) p.talk(0); return; } if (id !== 'kamu' && id !== 'layar' && !bis) { const t = hadir.bicara(id, teks); if (t) { bicara.sorot = t; id = t; } } hero.talk(0); for (const p of Object.values(warga)) p.talk(0); if (id === 'kamu') hero.talk(lama); else if (warga[id]?.object.visible) { warga[id].talk(lama); warga[id].express(id === 'ida' ? 'neutral' : id === 'rompal' || id === 'yanto' || id === 'tini' || id === 'kakek' ? 'happy' : 'neutral', lama + 1); } }, adegan: (nama) => (nama.startsWith('kisah-') ? kisah(nama) : nama === 'atap-tangkap' ? adeganTangkap() : /^(gun|misi)-/.test(nama) ? misi.adeganGun(nama) : teleponRumah.putar(nama)), tantang: (nama) => tantang(nama), lompat: (o, dari, ke, pendek) => lompatWaktu(o.t, dari, ke, { ada: o.kegiatan, siapa, pendek }) });
    bicara.siapa = bicara.sorot = null; hadir.selesai(); panggung.selesai(); menelepon.selesai(); simpan();
    if (larut && !maling.jalan) await tengahMalam();
  }
  /** Jam 24.00: hari ditutup di tempat tidur, sekali saja walaupun jamnya lewat lagi selagi layarnya gelap. */
  async function tengahMalam() {
    larut = false; if (sibuk || g.s.tamat) return; const h = g; sibuk = true; if (naik) turun(); lepasBis(); await gelap('24.00', 700, () => { hero.position.copy(bangun); }); sibuk = false; larut = false; if (g === h && !g.s.tamat) await ajak(DIALOG.telepon(g));
  }

  // ---- carried load ------------------------------------------------------------------------------------
  const galon = world.gallon(), paket = world.bag(); paket.scale.setScalar(.72);
  for (const m of [galon, paket]) { m.visible = false; m.position.set(0, .98, .37); hero.object.add(m); } galon.position.set(0, .93, .36);

  // ---- input -------------------------------------------------------------------------------------------
  const stick = buatStik($('#stick'), $('#cincin'), $('#knob')), keys = new Set(), cam = { yaw: Math.PI, pitch: .2, dist: HP ? 4.9 : 3.1, now: 3.1, look: V(0, 1.4, 0), pos: V(0, 2, 0), dari: V(0, 0, 0), bebas: 0, kamar: 0 };
  // menu jeda: satu layar, lima tab. Ponsel layarnya sendiri.
  const TAB = { peta: 'Peta', koper: 'Tas', diri: 'Diriku', simpanan: 'Simpan', setelan: 'Setelan' }; let tabMenu = 'peta';
  function bukaTab(id) {
    tabMenu = id; petaBesar.tutup(); petunjuk.sudah({ koper: 'tas', diri: 'tas' }[id] ?? id); for (const k in TAB) $(`#${k}`).hidden = k !== id;
    $('#menu-tab').replaceChildren(...Object.entries(TAB).map(([k, nama]) => { const b = document.createElement('button'); b.textContent = nama; b.setAttribute('aria-pressed', k === id); b.onclick = () => bukaTab(k); return b; }));
    if (id === 'peta') bukaPeta(); if (id === 'koper') koper(g); if (id === 'diri') diriku(g); if (id === 'simpanan') isiArsip($('#simpanan')); $('#menu').focus({ preventScroll: true });
  }
  const buka = (id) => {
    if (!main || bicara.aktif || tiba) return; jeda = true; keys.clear(); if (id === 'ponsel') { petunjuk.sudah('ponsel'); ponsel.buka(); $('#ponsel').hidden = false; $('#ponsel [data-tutup]').focus(); return; }
    $('#menu').hidden = false; $('#menu-ringkas').replaceChildren(Object.assign(document.createElement('b'), { textContent: rp(g.s.uang) }), `Hari ${g.s.hari}, jam ${g.jamTeks()}`); bukaTab(id);
  };
  const tutup = () => { ponsel.hentikan(); $('#menu').hidden = $('#ponsel').hidden = true; petaBesar.tutup(); jeda = false; document.activeElement?.blur?.(); };
  /** Tombol selama menu terbuka: huruf yang sama membuka tabnya, atau menutup kalau tabnya sudah terbuka. */
  function tombolMenu(e) {
    const c = e.code, diMenu = !$('#menu').hidden, ke = { KeyM: 'peta', KeyI: 'koper' }[c], geser = { KeyQ: -1, KeyE: 1 }[c];
    if (c === 'Escape' || !diMenu && c === 'KeyP' || diMenu && ke === tabMenu) { e.preventDefault(); tutup(); } else if (diMenu && ke) bukaTab(ke); else if (diMenu && geser) { const l = Object.keys(TAB); bukaTab(l[(l.indexOf(tabMenu) + geser + l.length) % l.length]); }
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (adegan.di) { e.preventDefault(); if (['Escape', 'Enter', 'Space', 'KeyE'].includes(e.code) && !e.repeat) adegan.lewati(); return; }
    const f = film.tombol(e); if (f) { if (f !== 'biarkan') e.preventDefault(); return; }
    if (main && tombolDialog(e)) return;
    if (!$('#arsip').hidden) { if (e.code === 'Escape') { e.preventDefault(); $('#arsip').hidden = true; } return; }
    if (!$('#kartu-bagi').hidden) { if (e.code === 'Escape') { e.preventDefault(); tutupKartu(); } return; }
    if (jeda) return tombolMenu(e);
    if (!main) return;
    if (/^Arrow|^Space$|^Tab$/.test(e.code)) e.preventDefault(); if (e.code === 'Tab') ingatkanTujuan();
    if (!e.repeat && !tiba) { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); pakai(); } if (e.code === 'KeyI') buka('koper'); if (e.code === 'KeyM') buka('peta'); if (e.code === 'KeyR') gantiRadio(); if (e.code === 'KeyP') buka('ponsel'); if (e.code === 'KeyC') memotret(); if (e.code === 'KeyT') jawab(true); if (e.code === 'KeyX') jawab(false); if (e.code === 'KeyF' || e.code === 'KeyJ') serang('pukul'); if (e.code === 'KeyG' || e.code === 'KeyK') serang('tendang'); if (e.code === 'KeyQ') hindar(); if (e.code === 'Escape') buka('peta'); if (e.code === 'Space') lompat(); }
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  ketuk($('#ajak'), pakai); $('#mini').onclick = $('#buka-menu').onclick = () => buka('peta'); $('#menu-tutup').onclick = tutup; $('#jam').onclick = () => { ingatkanTujuan(); $('#jam').blur(); };
  /** Pemain sedang boleh memanjat? */
  const bolehPanjat = () => !kejar && misi.kini?.id !== 'bukan' && !diMarkas(hero.position.x) && !g.punya('galon'), bendaPanjat = () => (medan.siap ? [medan, ...kap.dekat] : kap.dekat);
  /** Tepi yang bisa dicapai dari sini. Mobil yang melaju tidak bisa dinaiki dari bawah, tapi bisa dijatuhi dari atas. */
  const tepiDepan = (jauh, gapai) => { const ke = cariTepi(bendaPanjat(), hero.position, hero.heading, jauh, gapai); return ke && !(ke.kotak.laju > 3.2) ? ke : null; };
  function naiki(ke) {
    const p = hero.position; panjat.raih(p, ke);
    const t = teguran(ke.kotak, ke.x, ke.z, ke.y); if (t && ke.kotak.mobil && semuaMotor.includes(ke.kotak.mobil) && ke.kotak.mobil !== motorCuri) return; if (t && !g.s.tanda[t.id] && (t.selalu || saksiDi(ke.x, ke.z))) { g.s.tanda[t.id] = true; kabar(t.teks, 'buruk'); g.namaBaik(-1); }      // mobil sendiri bebas diinjak
  }
  const lompat = () => { if (!main || jeda || bicara.aktif || terjatuh > 0) return; if (!naik) petunjuk.sudah('lompat'); if (naik) play.klakson(); else if (panjat.gantung) { petunjuk.sudah('gantung'); panjat.tarik(hero.position); } else if (!bis && !laga.sedang && !laga.jatuh && !panjat.naik && (hero.state === 'free' || hero.state === 'action')) { // di depan benda yang bisa diraih, lompat berarti naik
    const p = hero.position, lari = hero.speed > 2, ke = hero.state === 'free' && bolehPanjat() ? tepiDepan(lari ? 1.15 : .85) ?? cariPijakan(pijakan(p.x, p.z), p, hero.heading, ukurAtap, medan.siap ? 2.6 : 0) : null; if (gerakPemain.lompat() && ke) naiki(ke);
  } };
  ketuk($('#lompat'), lompat);
  const panjat = new Panjat(), medan = new Medan(), sinar = new THREE.Raycaster(), TURUN = V(0, -1, 0), NAIK = V(0, 1, 0);
  const ukurAtap = (x, z, y) => { // yang tertinggi dari lima titik, supaya celah di antara papan atau tepi kaca tidak terhitung lubang
    const isi = scene.children.filter((o) => o !== hero.object && o.visible); for (const o of isi) if (o.isInstancedMesh && !o.frustumCulled) o.boundingSphere = null;      // salinannya berpindah tiap gambar, jadi batas lamanya sudah salah
    const kena = (dari, arah, jauh) => { sinar.set(dari, arah); sinar.far = jauh; return sinar.intersectObjects(isi, true).find(({ object: o }) => o.visible && !o.isSkinnedMesh && !o.isSprite && !o.isPoints && !o.isLine && o.name !== 'bayangan'); };      // debu dan asap bukan pijakan
    let atas = -1; for (const [a, b] of [[0, 0], [.16, 0], [-.16, 0], [0, .16], [0, -.16]]) atas = Math.max(atas, kena(V(x + a, y, z + b), TURUN, 3)?.point.y ?? -1);
    return atas < 0 ? null : [atas, kena(V(x, atas + .05, z), NAIK, 2)?.distance ?? 9];
  };
  const batal = () => { if (main && !jeda && !sibuk && !bicara.aktif && g.s.ojek && g.s.ojek.tahap !== 'tawar' && !g.s.pakaiCuri) { keys.clear(); ajak(DIALOG.batal(g)); } }; $('#batal').onclick = batal;
  const jawab = (ya) => { if (!main) return; if (g.s.ojek && g.s.ojek.tahap !== 'tawar' && !ya) return batal(); if (g.s.ojek?.tahap !== 'tawar') return; if (ya) g.terimaOjek(); else if (!g.lewatiOjek()) kabar('Sudah dua kali lewat. Aplikasinya tersinggung.', 'buruk'); simpan(); };
  // ---- ponsel, kamera, dan kartu ----
  const ponsel = buatPonsel({ dikejar: () => !!kejar, hari: () => g, peta: () => { tutup(); buka('peta'); }, foto: (saya) => { tutup(); memotret(saya); }, simpan: () => simpan(), titip: (id) => g.titip(id, kurir.lama(letak())), lamaTitip: () => kurir.lama(letak()), luar: () => !misi.kini && !diMarkas(hero.position.x), tandai: (nama, di) => { g.s.tuju = { nama, di: [...di] }; tutup(); buka('peta'); petaBesar.pusat(di); simpan(); } }); $('#buka-hp').onclick = () => buka('ponsel'); $('#foto').onclick = () => memotret();
  // ---- peta besar: quest, pekerjaan, dan tempat ----
  let tabPeta = 'quest'; const petaBesar = buatPetaBesar($('#peta canvas'), (q) => tandai(q.nama, q.di, q.jenis)), kembar = new Set([...PENJUAL, ...ECERAN].map((p) => p.nama)), sama = (q) => !!g.s.tuju && g.s.tuju.nama === q.nama && (!kembar.has(q.nama) || Math.hypot(g.s.tuju.di[0] - q.di[0], g.s.tuju.di[1] - q.di[1]) < 1);      // kembar: nama yang dipakai beberapa penjual
  /** Tandai tujuan: garis biru di peta dan penunjuk di layar. Ditekan lagi: hapus. */
  function tandai(nama, di, jenis) { if (!di) return; const mati = sama({ nama, di }); g.s.tuju = mati ? null : { nama, di: [...di], jenis }; petunjuk.sudah('tandai'); petaBesar.segarkan(petaKini()); if (!mati) petaBesar.pusat(di); isiPeta(); simpan(); }
  function isiPeta() {
    $('#peta-bantu').hidden = petunjuk.aturan.mati || petunjuk.aturan.tahu('tandai'); const quest = questKini(true), buat = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks !== undefined) e.textContent = teks; return e; };
    const baris = (q, tanda, warna) => { const b = buat('button', [q.nanti && 'nanti', q.jenis === 'utama' && 'utama'].filter(Boolean).join(' ')), i = buat('i', '', tanda), t = buat('span'); i.style.background = warna; if (q.jenis === 'utama') i.className = 'belah'; t.append(buat('b', '', q.nama)); if (q.ket) t.append(buat('small', '', q.ket)); b.append(i, t); if (q.di) b.append(buat('em', '', `${Math.round(jarakKe(...q.di) / 5) * 5} m`)); b.setAttribute('aria-pressed', sama(q)); b.onclick = () => tandai(q.nama, q.di, q.jenis); return b; };
    const kelompok = (jenis) => { const l = quest.filter((q) => q.jenis === jenis); return l.map((q) => baris(q, JENIS[jenis].tanda, JENIS[jenis].warna)); }, judul = (teks, l) => (l.length ? [buat('h3', '', teks), ...l] : []);
    const isi = { quest: () => [...judul(JENIS.utama.nama, kelompok('utama')), ...judul(JENIS.sampingan.nama, [...kelompok('misi'), ...kelompok('sampingan')])], kerja: () => (quest.some((q) => q.jenis === 'kerja') ? kelompok('kerja') : [buat('p', '', 'Tidak ada pekerjaan yang buka sekarang.')]), tempat: () => { const urut = (l) => l.map((t) => [t, jarakKe(...t.di)]).sort((a, b) => a[1] - b[1]).map(([t]) => t); return [buat('h3', '', 'Makan terdekat'), ...urut(tempatMakan(g)).slice(0, 3).map((t) => baris(t, 'M', '#b5541a')), buat('h3', '', 'Bensin terdekat'), ...urut(tempatBensin()).slice(0, 3).map((t) => baris(t, 'B', '#1d7d4c')), buat('h3', '', 'Semua tempat'), ...urut([...Object.values(TEMPAT), ...DEALER]).map((t) => baris(t, t.ikon, '#5c5c6b'))]; } };
    $('#peta-tab').replaceChildren(...[['quest', 'Quest'], ['kerja', 'Cari uang'], ['tempat', 'Tempat']].map(([id, nama]) => { const b = buat('button', '', nama); b.setAttribute('aria-pressed', tabPeta === id); b.onclick = () => { tabPeta = id; petaBesar.segarkan(petaKini()); isiPeta(); $('#tempat').scrollTop = 0; }; return b; }));
    $('#tempat').replaceChildren(...isi[tabPeta]());
  }
  const petaKini = () => { const k = keadaanPeta(), kerja = tabPeta === 'kerja'; return { ...k, jual: tabPeta === 'tempat' ? [...tempatMakan(g).map((p) => ({ ...p, jenis: 'makan' })), ...tempatBensin().map((p) => ({ ...p, jenis: 'bensin' }))] : k.jual, quest: tabPeta === 'tempat' ? k.quest.filter((q) => q.jenis === 'utama') : k.quest.filter((q) => (q.jenis === 'kerja') === kerja || q.jenis === 'utama' || sama(q)), nama: tabPeta === 'tempat', pilihan: g.s.tuju?.nama }; };
  const bukaPeta = () => { questKini(true); petaBesar.buka(petaKini()); isiPeta(); };
  $('#zum-dekat').onclick = () => petaBesar.besarkan(1.5); $('#zum-jauh').onclick = () => petaBesar.besarkan(1 / 1.5); $('#zum-aku').onclick = () => petaBesar.pusat([hero.position.x, hero.position.z], 5);
  /** Gambar dunia dari satu titik ke canvas. pusat: { x, z, r } yang dibersihkan dari kendaraan dan orang lewat. */
  function potret(dari, ke, fov, l = 1080, t = 1330, pusat = null, jam = g.jam()) {
    const c = new THREE.PerspectiveCamera(fov, l / t, .05, 340), k = Object.assign(document.createElement('canvas'), { width: l, height: t }); c.position.copy(dari); c.lookAt(ke); c.updateMatrixWorld();
    ramai.update(0, jam, pusat ?? hero.position, c, { kosong: pusat }); const malam = world.light(jam, look.set(hero.position.x, 0, hero.position.z), null, true); renderer.setPixelRatio(1); renderer.setSize(l, t, false); renderer.shadowMap.needsUpdate = true; lensa.lompat(); lensa.gambar(scene, c, { malam, basah: jalan.basah.value, udara: world.langit.udara }); k.getContext('2d').drawImage(canvas, 0, 0); resize(); return k;
  }
  /** Momen viral punya sudut kameranya sendiri. Tanpa momen: pemandangan di depan pemain, atau wajah pemain. */
  async function memotret(saya = false) {
    if (!main || jeda || sibuk || bicara.aktif || kejar) return; const m = !saya && kejadian.momen(); keys.clear(); if (!naik) hero.move(0, 0); let kartu, teks, nama; const tampak = hero.object.visible, p0 = hero.position.clone(), h0 = hero.heading;
    if (m) {
      const { k, x, z, h, y } = m, s = Math.sin(h), c = Math.cos(h), ke = ([a, b, d]) => V(x + c * a + s * d, y + b, z - s * a + c * d), f = k.foto, benda = new THREE.Group(); const lain = Object.values(warga).filter((w) => w.object.visible && Math.hypot(w.position.x - x, w.position.z - z) < 7); for (const w of lain) w.object.visible = false;
      if (k.pahlawan) { const [a, d, b] = k.pahlawan.di, q = ke([a, 0, d]); hero.position.set(q.x, tinggi(q.x, q.z), q.z); hero.heading = h + b; for (let i = 0; i < 12; i++) hero.update(.05); hero.position.set(q.x, tinggi(q.x, q.z), q.z); hero.object.rotation.y = h + b; hero.object.visible = true; pose(hero, k.pahlawan.pose); bawaan(k.id, benda); hero.object.add(benda); } else hero.object.visible = false;
      const foto = potret(ke(f), ke(f.slice(3)), f[6], 1080, 1330, { x, z, r: 11 }); benda.removeFromParent(); hero.position.copy(p0); hero.heading = h0; hero.object.visible = tampak; for (const w of lain) w.object.visible = true; g.fotoMomen(k); teks = k.takarir; nama = `gang-sempit-${k.id}`;
      const nomor = album.banyak() + (album.isi[k.id] ? 0 : 1); kartu = gambarKartu({ foto, takarir: teks, label: [TINGKAT[k.langka][0], TINGKAT[k.langka][1]], nomor: `Album ${nomor} dari ${JUMLAH_MOMEN}` }); album.tambah(k.id, kartu);
    } else {
      const p = hero.position, d = saya ? hero.heading : cam.yaw + Math.PI, a = V(Math.sin(d), 0, Math.cos(d)); let foto; if (saya) { if (!naik) hero.express('happy', 2); const jarak = Math.max(.7, pandang(V(p.x, 1.5, p.z), a, 1.5) - .1); hero.object.visible = true; foto = potret(V(p.x + a.x * jarak + a.z * .25, p.y + 1.62, p.z + a.z * jarak - a.x * .25), V(p.x, p.y + 1.42, p.z), 46); } else { hero.object.visible = false; foto = potret(V(p.x, p.y + 1.6, p.z), V(p.x + a.x, p.y + 1.6 - Math.max(-.2, cam.pitch - .2), p.z + a.z), 58); } hero.object.visible = tampak;
      teks = saya ? nasib(g) : `Jam ${g.jamTeks()}, ${tempatTerdekat()}.`; nama = 'disuruh-sabar-foto'; kartu = gambarKartu({ foto, takarir: teks, label: [`Hari ke-${g.s.hari}`, '#1762a8'] });
    }
    play.jepret(); jeda = true; await tampilkanKartu(kartu, nama, teks); jeda = false; simpan();
  }
  // ---- layar akhir hari, dan poster di akhir season ----
  let posterAkhir = Promise.resolve(null), koperPoster = null;
  function layarAkhir() { akhir(g); if (g.s.ending) posterAkhir = cetakPoster(g).catch((e) => { console.warn('poster', e); return null; }); }
  /** Bangunan di sekitar tempat pemotretan dimuat dulu, paling lama beberapa detik. */
  async function tungguGedung(batal) { let n = -1, tenang = 0; for (let i = 0; i < 24 && tenang < 5 && !batal(); i++) { await new Promise((r) => setTimeout(r, 200)); const k = gedung.termuat.length; tenang = k === n ? tenang + 1 : 0; n = k; } }
  async function cetakPoster(h) {
    const id = idPoster(h.s), P = POSTER[id], batal = () => g !== h || main, gambar = await gambarSendiri(id); let foto, orang; if (batal()) return null;
    if (!gambar) {
      if (!koperPoster && location.protocol.startsWith('http')) try { const k = koperBerdiri(props); gantiKoper(k, (await ambilGlb('perabot/koper.glb')).scene); koperPoster = k; } catch (e) { console.warn('koper', e); }
      if (batal()) return null; const asal = hero.position.clone(), [x, z] = P.kota.di; hero.position.set(x, 0, z); await tungguGedung(batal); if (batal()) return null;
      const tampak = hero.object.visible, lain = Object.values(warga).filter((w) => w.object.visible), basah = jalan.basah.value; hero.object.visible = false; for (const w of lain) w.object.visible = false; if (id === 'terusir') jalan.basah.value = 1;
      try { foto = potret(V(...P.kota.dari), V(...P.kota.ke), P.kota.fov, LEBAR, TINGGI, { x, z, r: 9 }, P.kota.jam); } finally { jalan.basah.value = basah; for (const w of lain) w.object.visible = true; hero.object.visible = tampak; hero.position.copy(asal); }
      disorot++; aturRinci(); try { orang = potretPemain({ renderer, hero, lingkungan: sky.light, koper: koperPoster, props, id }); } finally { disorot--; aturRinci(); resize(); }
    }
    const s = h.s, dekat = Object.entries(s.dekat).filter(([k, n]) => n > 0 && ORANG[k]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => ORANG[k].nama), nama = ['kamu', ...dekat];
    const c = gambarPosterEnding({ id, foto, orang, gambar, teks: $('#a-teks').textContent, angka: angkaPoster(id, rp(s.uang), rp(h.totalUtang()), `${s.nama}`), pemeran: `Dibintangi ${nama.length > 2 ? `${nama.slice(0, -1).join(', ')}, dan ${nama.at(-1)}` : nama.join(' dan ')}`, teori: teoriku(h), laman: LAMAN });
    tampilkanPoster(c); return c;
  }
  const tempatTerdekat = () => { const [, t] = Object.entries(TEMPAT).map(([, t]) => [jarakKe(...t.di), t]).sort((a, b) => a[0] - b[0])[0]; return hero.position.x > -8 && hero.position.x < 14 && hero.position.z < 0 && hero.position.z > -36 ? 'Gang Sempit' : `dekat ${t.nama}`; };
  $('#a-kartu').onclick = async () => {
    if (g.s.ending) { const c = await posterAkhir; if (c) { await tampilkanKartu(c, `disuruh-sabar-${idPoster(g.s)}`, `${namaPoster(idPoster(g.s))}. ${nasib(g)}${teoriku(g) ? ` ${teoriku(g)}. Menurutmu?` : ''}`); return; } }
    const s = g.s, tahan = s.tanda.sel || s.tanda.serah || s.buron; hero.state = 'free'; hero.speed = 0; hero.object.rotation.set(0, 0, 0); hero.object.visible = true; if (tahan) hero.handsUp(true); else hero.express(s.sehat < 5 || g.totalUtang() > 100 ? 'sad' : 'happy', 5); hero.position.set(-.35, 0, 2.3); hero.heading = 0; for (let i = 0; i < 30; i++) hero.update(.05); hero.position.set(-.35, 0, 2.3); hero.object.position.copy(hero.position); hero.object.rotation.y = 0;
    const lain = Object.values(warga).filter((w) => w.object.visible && Math.hypot(w.position.x, w.position.z - 2) < 4); for (const w of lain) w.object.visible = false; const foto = potret(V(.25, 1.35, 5.7), V(.05, 1.75, 1), 48, 1080, 1220, { x: 0, z: 3, r: 7 }); for (const w of lain) w.object.visible = true; if (tahan) hero.handsUp(false);
    const teks = nasib(g); await tampilkanKartu(gambarKartu({ foto, takarir: teks, label: s.ending ? [`Ending: ${ENDING[s.ending].judul}`, '#a81d30'] : [`Hari ke-${s.hari}`, '#a81d30'], angka: [['Uang', rp(s.uang)], ['Utang', rp(g.totalUtang())], ['Nama baik', `${s.nama}`]] }), `disuruh-sabar-hari-${s.hari}`, teks);
  };
  // radio: di kendaraan bermesin, di bis, dan di dekat warung Bu Tini
  const radio = buatRadio({ hari: () => g, ada: () => main && (naik ? !['becak', 'sepeda'].includes(motor.model.jenis) : !!bis && bis.jenis !== 'becak' || jarakKe(2.6, -3.3) < 4.5 && warga.tini.object.visible), pelan: () => bicara.aktif || jeda || !!kejar || misi.tegang, sela: () => kerasSuara() !== null }); const gantiRadio = () => { petunjuk.sudah('radio'); radio.ganti(); }; $('#radio').onclick = () => { gantiRadio(); $('#radio').blur(); };
  $('#unduh-koper').onclick = () => { const url = URL.createObjectURL(new Blob([JSON.stringify(isiKoper(g), null, 1)], { type: 'application/json' })), a = Object.assign(document.createElement('a'), { href: url, download: 'koper-season-1.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000); $('#a-nanti').textContent = 'Kopermu diunduh: koper-season-1.json. Simpan baik-baik, ini yang dibuka di Season 2.'; };
  $('#terima').onclick = () => jawab(true); $('#lewati').onclick = () => jawab(false);
  for (const b of document.querySelectorAll('[data-tutup]')) b.onclick = tutup;
  $('#suara').onchange = (e) => { setSound(e.target.checked); if (!e.target.checked) diamkan(); }; $('#volume').value = volumeSuara() * 100; $('#volume').oninput = (e) => aturVolume(e.target.value / 100); $('#kualitas').value = mutu; const artiMutu = () => { $('#arti-kualitas').textContent = mutuDitunggu ? 'Sedang disiapkan. Kamu boleh lanjut bermain, gambarnya berganti sendiri sebentar lagi.' : ARTI[mutu] + (mutu === 'auto' ? ` Sekarang: ${$(`#kualitas option[value="${NAMA[kelas]}"]`).textContent}.` : ''); }; artiMutu(); saatNyata.push(artiMutu); $('#kualitas').onchange = (e) => { gantiMutu(e.target.value); artiMutu(); }; $('#hantu').onchange = (e) => { g.s.hantu = e.target.checked; };
  /** Menghapus kemajuan butuh dua kali tekan. */
  // ---- simpan dan muat: tab di menu, dan layar sendiri di layar awal dan akhir hari ----
  const larangSimpan = () => (misi.kini ? 'Selesaikan misinya dulu. Sesudah itu kamu bisa menyimpan.' : kejar || laga.panas ? 'Kamu belum aman. Kamu bisa menyimpan sesudah tidak dikejar.' : null);
  /** d: simpanan. pagiHari: mulai dari bangun tidur, jadi obrolan paginya diputar lagi. */
  async function muatArsip(d, pagiHari) {
    if (sibuk) return; sibuk = true; startSound(); penghitung.mulai(); await posterAkhir; tutup(); $('#arsip').hidden = true;
    await gelap(`Hari ke-${d.s.hari}`, 700, () => { mulai(d); simpan(); }); if (pagiHari) await ajak(d.s.hari === 1 ? DIALOG.pembuka(g) : pagi(g));
  }
  const isiArsip = (wadah) => isiSimpanan(wadah, { arsip, data: g && !tiba ? data : null, bermain: !!g || !!bukaSimpanan(), larang: main ? larangSimpan() : null, muat: (d) => muatArsip(d, false), ulangi: (d) => muatArsip(d, true) });
  const bukaArsip = () => { isiArsip($('#arsip-isi')); $('#arsip').hidden = false; $('#arsip-tutup').focus(); }; $('#a-arsip').onclick = $('#muat-arsip').onclick = bukaArsip; $('#arsip-tutup').onclick = () => { $('#arsip').hidden = true; };
  const yakin = (b, teks, lakukan) => { let siap = 0; b.textContent = teks; b.onclick = () => { if (performance.now() - siap < 4000) { siap = 0; b.textContent = teks; lakukan(); return; } siap = performance.now(); b.textContent = 'Yang tidak ada di slot akan hilang. Tekan lagi'; setTimeout(() => { b.textContent = teks; }, 4000); }; };
  yakin($('#ulang'), 'Mulai ulang dari hari pertama', () => { tutup(); mulai(null, g.s.asal); }); yakin($('#lagi'), 'Mulai ulang dari hari pertama', () => { startSound(); mulai(null, g.s.asal); }); $('#besok').onclick = () => { startSound(); hariBerikut(); }; $('#sudahi').onclick = () => { if (!sibuk && !bicara.aktif) hariPertama(); };
  document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
  if (document.body.classList.contains('touch')) $('#hud').append($('#ajak'), $('#laga'));
  let jari = null, geser = 0;
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); jari = { id: e.pointerId, di: titik(e) }; };
  canvas.onpointermove = (e) => { if (jari?.id !== e.pointerId) return; const di = titik(e), dx = di[0] - jari.di[0], dy = di[1] - jari.di[1]; jari.di = di; cam.yaw -= dx * .006; cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * .004, -.15, .9); cam.bebas = 2.2; if (main && (geser += Math.abs(dx) + Math.abs(dy)) > 60) petunjuk.sudah('kamera'); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { if (jari?.id === e.pointerId) jari = null; };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = THREE.MathUtils.clamp(cam.dist * Math.exp(e.deltaY * .001), 1.6, 6); }, { passive: false });

  // ---- collisions --------------------------------------------------------------------------------------
  const R = .24, pijakan = (x, z) => { const a = atapDekat(x, z), l = world.dekat(x, z); if (medan.siap) return [medan, ...kap.dekat, ...l, ...a.filter((b) => b.peti)]; return a.length || kap.dekat.length ? [...kap.dekat, ...l, ...a] : l; };
  // mobil pemain dan kendaraan dinas digambar utuh, jadi bentuk atasnya diukur dari bendanya
  const ukuranMobil = new Map(), ukurMobil = (nama, o) => { if (!ukuranMobil.has(nama)) { o.updateWorldMatrix(true, true); const balik = o.matrixWorld.clone().invert(), l = []; o.traverse((m) => { if (m.isMesh && !m.material.transparent) l.push({ p: m.geometry.attributes.position, i: m.geometry.index, m: m.matrixWorld.clone().premultiply(balik).elements }); }); ukuranMobil.set(nama, new Bidang(l)); } return ukuranMobil.get(nama); };
  const kap = buatKap((x, z, r) => { const dekat = (a, b) => Math.abs(a - x) < r && Math.abs(b - z) < r; return [...ramai.mobilDekat(x, z, r), ...semuaMotor.filter((m) => m.model.jenis === 'mobil' && m.object.visible && !(naik && motor === m) && dekat(m.x, m.z)).map((m) => ({ kunci: m, x: m.x, z: m.z, h: m.h, y: m.y, v: m.v, bidang: () => ukurMobil(m.nama, m.object) })), ...dinas.tampak.filter((d) => dekat(...d.di)).map((d) => ({ kunci: d, x: d.di[0], z: d.di[1], h: d.di[2], y: 0, bidang: () => ukurMobil(d.nama, d.g) }))]; });
  function tembok(p, R, y = -1) {
    for (let n = 0; n < 2; n++) for (const b of y > 1.2 ? pijakan(p.x, p.z) : world.dekat(p.x, p.z)) {
      if (!menghalangi(b, y)) continue;
      if (y > .5 && !b.apung && medan.siap && medan.lewat(THREE.MathUtils.clamp(p.x, Math.min(b.x0 + .1, b.x1), Math.max(b.x1 - .1, b.x0)), THREE.MathUtils.clamp(p.z, Math.min(b.z0 + .1, b.z1), Math.max(b.z1 - .1, b.z0)), y)) continue;      // puncaknya serendah kaki
      const x = THREE.MathUtils.clamp(p.x, b.x0, b.x1), z = THREE.MathUtils.clamp(p.z, b.z0, b.z1), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
      if (d >= R) continue;
      if (d > 1e-5) { p.x = x + dx / d * R; p.z = z + dz / d * R; }
      else { const o = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; p.x += o[1] * (o[0] + R); p.z += o[2] * (o[0] + R); }
    }
    if (diMarkas(p.x)) return;      // lantai 3 ruko ada di luar kota dan berdinding rapat
    p.x = THREE.MathUtils.clamp(p.x, TEPI.x0, TEPI.x1); p.z = THREE.MathUtils.clamp(p.z, TEPI.z0, TEPI.z1);
  }
  const gesek = new THREE.Vector2();      // berapa pemain didorong tembok di gambar ini
  /** Di atas benda: dinding, kaca depan, dan atap yang lebih tinggi menahan badan. dari: letaknya sebelum melangkah. */
  function tahanAtas(p, dari) {
    if (p.y < .5) return; const y = p.y, sekat = (x, z) => medan.siap && medan.buntu(x, z, y) || kap.dekat.some((b) => b.atDi(x, z) > y + .27), buntu = (x, z) => { const dx = x - dari.x, dz = z - dari.z, d = Math.hypot(dx, dz); return d > 1e-5 && sekat(x + dx / d * .2, z + dz / d * .2); };
    if (!buntu(p.x, p.z)) return; if (!buntu(p.x, dari.z)) p.z = dari.z; else if (!buntu(dari.x, p.z)) p.x = dari.x; else { p.x = dari.x; p.z = dari.z; }
  }
  const sebelumnya = { x: 0, z: 0 };
  function tabrak(p) {
    gesek.set(p.x, p.z); tahanAtas(p, sebelumnya); tembok(p, R, p.y); gesek.set(p.x - gesek.x, p.z - gesek.y); if (p.y > .3) return;      // di atas benda tidak ada yang mendorong
    const dorong = (o, jarak) => { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d < jarak && d > 1e-4) { p.x += dx / d * (jarak - d); p.z += dz / d * (jarak - d); } };
    for (const w of Object.values(warga)) if (w.object.visible && w.state !== 'sitting' && w.state !== 'riding') dorong(w.position, .5);
    dorong(world.spots.kucing, .42);      // round, so walking into the cat slides past it
    for (const [ada, m] of [[g.s.motor.ada, motorYanto], [g.s.curian, motorCuri], [g.s.sewaan, motorSewa], ...milikSiap().map((m) => [true, m])]) if (ada) for (const q of m.badanDi()) dorong(q, m.model.roda2 ? .5 : m.model.r + .2); const kena = ramai.senggol(p, R); if (kena?.fase !== undefined && !naik && hero.speed > 2) keseharian.teriak('senggol', kena);
  }
  // ---- berkelahi ---------------------------------------------------------------------------------------
  const dipesan = (id) => g.pesananOjek()?.siapa === id;
  const gerakPemain = buatGerakPemain({ hero, pijakan, panjat, pandang }), laga = buatLaga({ terjang: gerakPemain.terjang, pinjam: (o) => ramai.dekat.pinjam(o), kembalikan: (b) => ramai.dekat.kembalikan(b), hero, warga, preman: ['codet', 'gondrong', 'rompal'], kolam: [...PENUMPANG, ...BERJADWAL], ramai, tembok, pandang, peluang: Math.random, sibuk: (id) => dipesan(id) || preman.pakai(id) || misi.pakai(id),
    orangDekat: (x, z, r) => [...ramai.orang.filter((o) => !o.jauh && !o.ambil && Math.hypot(o.x - x, o.z - z) < r), ...Object.entries(warga).filter(([, p]) => p.object.visible && !p.laga && Math.hypot(p.position.x - x, p.position.z - z) < r).map(([id, p]) => ({ id, p, x: p.position.x, z: p.position.z }))],
    kabari: {
      kuat: () => kaliPukul(g), tahan: () => PENGARUH.luka(g.s), latih: () => g.latih('jaga', 1), bunyi: () => play.pukul(), lelah: (n) => g.lelah(n), memukul: (n, id) => g.memukul(n, id), keroyok: () => { celetuk('warga', 'Woi! Ada yang mukul orang! Pegangi!'); play.peluit(); },
      kenal: (id, l) => { if (id === 'kakek') return kabar('Tanganmu berhenti sendiri.'); if (g.pukulKenal(id)) celetuk(id, 'Aduh! Kamu kenapa?'); if (id === 'hansip') g.naikDicari(3); if (id !== 'hansip' && id !== 'yanto') laga.kerubung(l.filter((o) => o.id !== id)); },
      tangkis: () => play.langkah(true), yakin: (id) => kabar(`Yakin mau memukul ${ORANG[id].nama}? Tekan sekali lagi.`, 'buruk'), unggul: (f, kabur) => { if (f.duel) g.latih('jaga', 3); kabar(kabur ? 'Kamu menang. Lawanmu kabur.' : 'Kamu menang. Lawanmu jatuh.', 'baik'); },
      tantang: (id) => { if (misi.pakai(id)) misi.alarm(); else if (id !== 'rompal') preman.lawan(); else celetuk('rompal', 'Oh. Begitu caranya?'); }, menang: (id) => { if (misi.menang()) return; if (id !== 'rompal') preman.menang(); else if (g.lawanRompal()) kabar('Dari balik beberapa pintu terdengar tepuk tangan, pelan sekali.', 'baik'); },
      polisi: () => g.keributan(),
      kalah: (massa, lawannya) => { ajak(misi.kalah() ?? (massa ? DIALOG.dikeroyok(g) : lawannya ? lawannya === 'rompal' ? DIALOG.kalahPreman(g, null) : preman.kalah() : DIALOG.kalah(g))).then(async () => { if (g.s.tamat) return laga.bubar(); await gelap(g.jamTeks(), 900, () => { laga.bubar(); preman.bubar(); kejar = null; ramai.pemburu.length = 0; if (!misi.ulang() && massa) keluarKantor(); aturWarga(true); }); }); },
    } });
  const preman = buatPreman({ dandani, hero, warga, laga, hari: () => g, tembok, pandang, ajak, celetuk, kabar, bebas: (id) => !dipesan(id) && !warga[id].laga && !warga[id].misi && !belumRupa.has(id) && !(id === 'wati' && poskoTerbuka(g)),
    boleh: () => !preman.SEMUA.some((id) => belumRupa.has(id)) && !misi.kini && !naik && !bis && !kejar && !g.s.buron && hero.state === 'free' && !g.penuh() && !(hero.position.x < world.room.x1 && hero.position.x > world.room.x0 && hero.position.z > world.room.z0 && hero.position.z < world.room.z1) });
  const terangnya = renderer.toneMappingExposure, adegan = buatAdegan({ camera, pandang, orang: (id) => (id === 'kamu' ? hero : warga[id]) }), putarAdegan = adegan.putar, musikTegang = buatMusikTegang(), jejakMisi = buatJejakMisi(scene);
  adegan.putar = (daftar) => sorot(() => putarAdegan(daftar));      // di setiap adegan pemainnya memakai badan rinci
  let jamSemu = null; const jamTampak = () => (jamSemu === null ? g.jam() : jamSemu / 60);
  const jalanKosong = () => { const l = new Set(); return { tiap() { for (const c of ramai.kendaraan) if (Math.abs(c.z - 8.1) < 8 && !c.sembunyi && !c.tumpang) { c.sembunyi = true; l.add(c); } }, usai() { for (const c of l) c.sembunyi = false; } }; };      // Jalan Raya dipakai kejar-kejaran: kendaraan kotanya tidak digambar dulu
  const kegiatan = buatKegiatan({ jalanKosong, lapakAsli: () => lapakKaleng.grup.children, perabotku: () => g.s.rumah.milik?.perabot ?? [], diantar: (...a) => panggung.pindahDuduk(...a), keluarga: () => keluargaku, senjataku: () => g.s.gelap.bawa, lawanBicara: () => { const d = (o) => Math.hypot(o.x - hero.position.x, o.z - hero.position.z), o = tamu.filter((q) => d(q) < 5).sort((a, b) => d(a) - d(b))[0]; return o && URUT[o.rupa]; }, truk, milikKu, scene, props, hero, warga, pandang, naikkan, putar: selagiSibuk, jamLihat: (m) => { jamSemu = m; }, gemercik: tetes, lingkungan: () => scene.environment, bebas: (x, z, r) => bebas(x, z, r), sekitar: (x, z, r) => ramai.orang.filter((o) => o.tubuh && !o.tetap && Math.hypot(o.x - x, o.z - z) < r).map((o) => o.tubuh.object), adeganKe: () => adegan.shot?.[0] ?? 0, ambilHantu: () => hantu, jalurKosong: (z, a, b) => !ramai.kendaraan.some((c) => Math.abs(c.z - z) < 2.8 && c.x > a && c.x < b), motorKerja: () => (g.s.milik.motor && milikKu.motor?.data ? [milikKu.motor.data.model, milikKu.motor.data.warna] : MOTOR_YANTO), seragam: (p) => atributOjol(p, isiSlot('jaket-ojol'))(true) });
  const putarKegiatan = kegiatan.putar; kegiatan.putar = (...a) => sorot(() => putarKegiatan.apply(kegiatan, a));      // sebelum salinan pemainnya dibuat
  const pulihKota = () => (dalam.dilepas && !ruangDi(hero.position.x, hero.position.z) ? dalam.keluar() : null);
  const lewat = buatLompat({ hari: () => g, ajak, gelap, dalam: pulihKota, dilewati: () => adegan.dilewati, putar: (...a) => kegiatan.putar(...a), pindah: (t, jam) => {
    const [x, z, h = Math.PI / 2] = t ?? tempatTidur(); hero.position.set(x, 0, z); hero.heading = h; hero.state = 'free'; hero.speed = 0; cam.yaw = h + Math.PI; cam.now = 2; cam.pos.set(x - Math.sin(h) * 2, 2, z - Math.cos(h) * 2); if (jam) jamSemu = jam * 60; if (ruangDi(x, z)) dalam.masuk(); world.hariKe(g.s.hari); for (const id in jalur) jalur[id].i = 0; jadwal.reset(); menitJadwal = g.s.menit; aturWarga(true);
  } });
  /** Ibu dan Sari baru diunduh waktu adegannya dimulai, dan sekali saja. */
  let keluargaku = null, muatKeluarga = null; const siapkanKeluarga = () => (muatKeluarga ??= Promise.all([muatIbu(hero), muatKarakter('adik', hero)]).then(([ibu, sari]) => { keluargaku = { ibu, sari }; }).catch((e) => { muatKeluarga = null; console.warn('keluarga tidak ada:', e); }));
  /** Adegan di dalam cerita, lihat adegan-kisah.js. Yang sudah pernah ditonton tampil pendek. */
  async function kisah(nama) { if (naik && !/^kisah-(karier|gelap|beban)/.test(nama) || bis) return false; if (/sari|sakit|jenguk|datang/.test(nama) && /-(gelap|beban)-/.test(nama)) await siapkanKeluarga(); const T = (g.s.tonton ??= {}), n = T[nama] ?? 0, jadi = await kegiatan.putar(nama, { dari: g.s.menit, ke: g.s.menit, kali: n }); if (jadi) T[nama] = n + 1; return jadi; }
  /** Momen gaib: kameranya mendekat dari belakang pemain, lalu ke wajahnya. */
  async function adeganGaib({ k, x, z, h, grup }) {
    const saya = !sibuk; sibuk = true; const [a, b, c, d, e, f] = k.foto, y = grup.position.y, di = (u, v, w) => [x + Math.cos(h) * u + Math.sin(h) * w, y + v, z - Math.sin(h) * u + Math.cos(h) * w]; hero.move(0, 0); hero.heading = Math.atan2(x - hero.position.x, z - hero.position.z);
    const tampak = hero.object.visible; await adegan.putar([{ lama: 2.8, lagu: .45, cahaya: 1.25, tiap() { hero.object.visible = false; }, akhir() { hero.object.visible = tampak; }, dari: di(a + .5, b + .15, c + .9), ke: di(a, b, c), lihat: di(d, e, f), fov: [50, k.foto[6] ?? 44] }, { lama: 1.8, cahaya: 1.25, wajah: [hero, [.3, .02, 1], [.2, .02, .78]], rasa: () => [[hero, 'kaget', 1, null]] }]); if (saya) sibuk = false;
  }
  /** Jam dilompati: perlihatkan yang dikerjakan. Mengembalikan false kalau harus memakai layar gelap biasa. */
  let ruangan = null, fovKota = 45;      // ruangan percakapan yang sedang digambar menggantikan kotanya, lihat `buka` di kegiatan.js
  function aturRuangan(nama) { if (ruangan && ruangan.nama !== nama) { ruangan.tutup(); ruangan = null; camera.fov = fovKota; camera.updateProjectionMatrix(); } if (nama && !ruangan) { fovKota = camera.fov; ruangan = kegiatan.buka(nama, g.s.menit); } document.body.classList.toggle('dalam-ruangan', !!ruangan); }
  async function lompatWaktu(teks, dari, ke, lain) {
    if (lain?.ada !== null) aturRuangan(null); if (naik || bis || laga.panas || kejar || g.s.tamat) return false; const j = lain?.pendek ? lain.ada === undefined ? kegiatanPendek(teks) : lain.ada : jenisKegiatan(teks, lain); if (!j || j === 'duduk' && panggung.kini || j === 'galon' && g.s.tonton?.galon) return false; if (j.startsWith('pindah-')) await siapkanRumah(); const n = (g.s.tonton ??= {})[j] ?? 0; if (!await kegiatan.putar(j, { dari, ke, kali: n, teks })) return false; g.s.tonton[j] = n + 1; return true;
  }
  const mainkan = Object.assign((daftar) => { keys.clear(); hero.move(0, 0); return selagiSibuk(daftar); }, { di: () => adegan.di });
  const teleponRumah = buatTeleponRumah({ mainkan, hero, props, cahayaLangit: sky.light });
  const atap = buatAtap({ scene, hero, hari: () => g, muat: (n) => muatKarakter(n, hero), play }), rahasia = buatRahasia({ scene, hero, camera, pandang, hari: () => g, putar: (l) => mainkan(l), play, hangatkan });
  /** Pemain membungkuk pelan, lalu mengangkat burungnya dengan dua tangan. */
  function adeganTangkap() {
    const b = atap.burung; if (!b) return null; const p = hero, B = V(b.position.x, b.position.y, b.position.z); let k = 0, T = 0; p.heading = Math.atan2(B.x - p.position.x, B.z - p.position.z); const di = (maju, kiri, y) => () => [p.position.x + Math.sin(p.heading) * maju + Math.cos(p.heading) * kiri, p.position.y + y, p.position.z + Math.cos(p.heading) * maju - Math.sin(p.heading) * kiri];
    const kiri = V(0, 0, 0), kanan = V(0, 0, 0), telapak = () => { p.object.updateMatrixWorld(true); p.bones.RightHand.getWorldPosition(kiri); return p.bones.RightHandMiddle1.getWorldPosition(kanan).lerp(kiri, .35); };
    // jongkok mengambil, lalu berdiri dengan burung bertengger di tangan kanan
    const badan = (t, dt) => { T += dt; p.move(0, 0); p.update(dt); b.object.visible = true; k = T < 1.5 ? Math.min(1, T / 1.1) : Math.max(0, 1 - (T - 1.5) / 1.1); const s = k * k * (3 - 2 * k), angkat = Math.min(1, Math.max(0, (T - 1.45) / .7)); bungkuk(p, s); pose(p, 'bawa', T < 1.45 ? 0 : 1); if (T < 2.2) pose(p, 'ikatan', T < 1.45 ? s : 1 - angkat); b.move(0, 0); b.update(dt); b.heading = p.heading + Math.PI; if (T < 1.4) { const [x, , z] = di(.36, 0, 0)(); b.position.lerp(V(x, B.y, z), Math.min(1, dt * 5)); } else { const h = telapak(); b.position.lerp(V(h.x, h.y + .025, h.z), Math.min(1, dt * 14)); } };
    return mainkan([{ lama: 2.6, dari: di(2.3, 1.5, 1.1), ke: di(1.9, 1.2, 1.35), lihat: di(.25, 0, .8), fov: [48, 42], tiap: badan }, { lama: 2, dari: di(1.5, .7, 1.75), ke: di(1.35, .6, 1.65), lihat: di(.12, 0, 1.38), fov: [40, 36], rasa: () => [[p, 'senyum', 1, null]], tiap: badan }]).finally(() => bungkuk(p, 0));
  }
  const pentas = buatPentas({ scene, hero, warga, orangLain, hangatkan });
  const salat = buatSalat({ scene, hero, warga, orangLain, ramai, hangatkan, gemercik: tetes, putar: (l) => mainkan(l), salin: pentas.salin, buang: pentas.buang });
  const cegat = buatCegat({ ramai, laga, hero, g: () => g, putar: (l) => mainkan(l), saksiDi, pentas, props, kejar: () => !!kejar, bebas: (x, z, r) => { P.set(x, 0, z); tembok(P, r, 0); return Math.hypot(P.x - x, P.z - z) < .01; }, play, jatuh: (x, z, h) => { hero.position.set(x, tinggi(x, z), z); hero.heading = h; hero.object.rotation.set(0, h, 0); keys.clear(); hero.move(0, 0); hero.fall(); terjatuh = ATUR.jatuh.lama; kejut = .7; play.bentur(); } });
  /** Jumadi baru diunduh waktu misinya dekat, dan sekali saja. */
  let jumadi = null; const siapkanJumadi = () => (jumadi ??= muatKarakter('bapak-kuli', hero).then(async (p) => { await unggahBenda(renderer, p.object); await hangatkan([p.object]); p.object.add(softSpot(.62, .5, .75)); p.object.visible = false; p.misi = true; scene.add(p.object); warga.jumadi = p; }).catch((e) => { jumadi = null; console.warn('Jumadi tidak ada:', e); }));
  /** Pemeran rumah kosong, juga diunduh sekali saja. */
  const pemeranAngker = {}, siapkanPemeran = (id) => (pemeranAngker[id] ??= muatKarakter(PEMERAN_ANGKER[id], hero, 'angker').then(async (p) => { await unggahBenda(renderer, p.object); await hangatkan([p.object]); p.object.add(softSpot(id === 'genderuwo' ? 1.1 : .62, .5, .75)); p.object.visible = false; p.misi = true; scene.add(p.object); warga[id] = p; }).catch((e) => { delete pemeranAngker[id]; console.warn(id, 'tidak ada:', e); }));
  const misi = buatMisi({ jadwal: () => jadwal.orang, hangatkan, partikel: () => partikel, lampu: world.lampu, rumahGang: () => rumahGang?.hangus, tanaman: () => hijau, kamera: () => camera.position, semulaWarga: () => { for (const [id, t] of [['kakek', BANGKU_KAKEK], ['yanto', BANGKU_YANTO]]) if (!diJadwal.has(id)) duduk(id, ...t); if (!diJadwal.has('tini')) { taruh('tini', 3.75, -5, -Math.PI / 2); warga.tini.object.visible = !warungTutup(g); } aturWarga(true); }, adegan: mainkan, dodiDiLuar, scene, hero, warga, laga, ramai, hari: () => g, tembok, pandang, ajak, celetuk, kabar, play, spanduk, naik: () => naik, turun: () => turun(), bis: () => bis, ruangMarkas: world.markas, salin: patung, kemeja: (ya) => lemari(ya ? { ...g.s.baju, pakai: 'kemeja', kotor: [] } : g.s.baju), gelap, arahKamera: (yaw) => { cam.yaw = yaw; cam.bebas = 0; cam.now = 2; }, pinjam: (id, ya) => { const o = jadwal.cari(id); if (o) o.ambil = ya; }, motor: () => (naik ? motor : motorYanto), naikMotor, kuntilanak: (di) => { if (!di && hantuDi && hantu) { hantu.position.set(12.25, 0, -19.4); hantu.heading = 0; hantu.object.visible = false; } hantuDi = di; }, pocong: () => cetakan.pocong?.(), siapkanJumadi, siapkanPemeran, aturTamu: () => aturTamu(), dandani, bubarPreman: () => preman.bubar(), jamLihat: (m) => { jamSemu = m; }, motorBaru: (rupa) => { const m = new Motor(props, rupa); scene.add(m.object); return m; }, naikkan });
  /** Senjata yang dibawa cuma kelihatan waktu berkelahi. Dibuat sekali, waktu pertama kali dipakai. */
  const senjataku = {}; function peganganLaga() {
    const id = g?.s.gelap.bawa, tampak = !!id && !naik && !bis && !adegan.di && !bicara.aktif && (misi.pegang() || preman.kini?.fase === 'lawan') && ['free', 'action'].includes(hero.state);
    if (tampak) genggamSenjata(hero, senjataku[id] ??= bentukSenjata(id)); for (const [k, o] of Object.entries(senjataku)) o.visible = tampak && k === id;
  }
  /** Siapa saja bisa dilawan, kecuali selagi ada misi: waktu itu hanya lawan misinya. ATUR.laga.bebas false: hanya untuk membela diri. */
  const bolehLaga = () => (ATUR.laga.bebas && !misi.kini ? laga.panas || !!laga.sasaran(2.2) : preman.siaga() || misi.siaga()); let sisaTombolLaga = 0;
  const serang = (jenis) => { if (bolehLaga() && main && !jeda && !sibuk && !bicara.aktif && !naik && !bis && !g.penuh() && (hero.state === 'free' || hero.state === 'action')) laga.serang(jenis); };
  ketuk($('#pukul'), () => serang('pukul')); ketuk($('#tendang'), () => serang('tendang'));
  /** Arah yang sedang diminta pemain, di dunia. */
  const arahPemain = () => { const l = langkah(stick.x, stick.y), x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + stick.x * l, y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + stick.y * l, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); return [x * c + y * s, y * c - x * s]; };
  const hindar = () => { if (main && !jeda && !sibuk && !bicara.aktif && !naik && laga.hindar(...arahPemain())) play.langkah(true); }; ketuk($('#hindar'), hindar);
  let tahanTangkis = false; { const b = $('#tangkis'), mulai = (e) => { e.preventDefault(); tahanTangkis = true; b.classList.add('ditekan'); }, henti = () => { tahanTangkis = false; b.classList.remove('ditekan'); };
    b.addEventListener('touchstart', mulai, { passive: false }); b.addEventListener('mousedown', mulai); for (const n of ['touchend', 'touchcancel']) b.addEventListener(n, henti); for (const n of ['mouseup', 'blur']) addEventListener(n, henti); }
  /** Berdiri diam di dekat orang lewat, atau di dekat orang yang jatuh. */
  function pilihanLaga() {
    const pr = !naik && hero.state === 'free' && preman.pilihan(); if (pr) return pr;
    if (naik || g.penuh() || g.s.ojek && g.s.ojek.tahap === 'antar') return null; const j = laga.dompet(), lihat = (f) => laga.saksi(f.p.position.x, f.p.position.z).length;
    if (j) return { aksi: 'Lihat dompetnya', node: () => DIALOG.dompet(g, j.id, () => { const l = laga.saksi(j.p.position.x, j.p.position.z); if (l.length) laga.kerubung(l); return l.length; }, () => { j.dompet = null; }) };
    if (!ATUR.laga.bebas || misi.kini || kejar || laga.panas || hero.speed > .2 || hero.state !== 'free') return null; const t = laga.sasaran(1.6); if (!t?.o || t.o.nama) return null;
    return { aksi: 'Tantang orang ini', cegat: t.o, node() { const f = laga.cegat(t.o); if (!f) return null; this.siapa = f.id; hero.heading = Math.atan2(t.o.x - hero.position.x, t.o.z - hero.position.z); f.p.heading = hero.heading + Math.PI; const l = laga.saksi(f.p.position.x, f.p.position.z); if (!ATUR.laga.palak) return DIALOG.tantang(g, f.id, (h) => (h === 'lawan' ? laga.duel(f) : laga.lepas(f))); return DIALOG.palak(g, f.id, l.length, (h) => { laga.mode(f, h === 'lawan' ? 'lawan' : h === 'lepas' ? 'lepas' : 'lari'); f.dipukul = true; if (h === 'lepas') laga.lepas(f); if (h === 'teriak') laga.kerubung(l); }); } };
  }
  // ---- kejadian acak -----------------------------------------------------------------------------------
  const menelepon = buatMenelepon({ scene, hero, pandang, getar: () => play.ponsel?.() });
  // warga bernama yang persis di depan kamera adegan disembunyikan selama potongan itu
  const menepi = new Set(), tersisih = new Set(), minggir = (ya) => {
    for (const w of menepi) w.object.visible = true; menepi.clear(); if (!ya) { for (const o of tersisih) { delete o.sisih; if (o.peran === tersisih) delete o.peran; } tersisih.clear(); return; }
    // yang menembus pemeran atau berdiri di antara kamera dan pemerannya. Orang lewat tetap disembunyikan sampai adegannya selesai, supaya tidak berkedip
    const A = camera.position, B = adegan.lihat, ux = B.x - A.x, uz = B.z - A.z, n = ux * ux + uz * uz || 1, main = panggung.pemeran, ganggu = (x, z) => { const k = Math.max(0, Math.min(1, ((x - A.x) * ux + (z - A.z) * uz) / n)); return Math.hypot(x - A.x, z - A.z) < 1.5 || Math.hypot(x - A.x - ux * k, z - A.z - uz * k) < .55 || main.some((p) => Math.hypot(p.position.x - x, p.position.z - z) < 1.4); };
    for (const w of Object.values(warga)) if (w.object.visible && ganggu(w.position.x, w.position.z)) { w.object.visible = false; menepi.add(w); }
    for (const o of ramai.orang) if (!o.peran && !o.ambil && Math.abs(o.x - A.x) < 12 && Math.abs(o.z - A.z) < 12 && ganggu(o.x, o.z)) { if (o.nama) o.sisih = true; else o.peran = tersisih; tersisih.add(o); }
  };
  const panggung = buatPanggungKejadian({ pustaka, pandang, minggir, scene, hero, menyetir: () => naik, bebas: tempatKosong, putar: selagiSibuk, arahkan: (h) => { cam.yaw = h + Math.PI; cam.bebas = 0; },
    sumber: (id) => { const p = orangLain[id] ?? warga[id]; return p?.clips ? p : warga[{ 'ibu-belanja': 'wati', 'bapak-kuli': 'udin', pemulung: 'udin', 'anak-sd-bob': 'ucup' }[id]] ?? null; } });
  const kenangan = buatKenangan({ scene, hero, V: THREE.Vector3, pandang, putar: (l) => mainkan(l), jam: (m) => { jamSemu = m; }, sumber: (id) => { const p = orangLain[id] ?? warga[id]; return p?.clips ? p : warga[{ 'ibu-belanja': 'wati', 'bapak-kuli': 'udin' }[id]] ?? null; }, sepi: (ya) => { minggir(ya); for (const o of panggung.orang) o.object.visible = !ya; } });
  const kejadian = buatKejadian({ rumah: world.deret.letak, hangatkan, siapkan: () => kegiatan.siapkanDapur(), kenangan, panggung, lalu: (j) => (naik ? null : kegiatan.putar(j, { dari: g.s.menit, ke: g.s.menit })), siapTampil: () => !naik && hero.state === 'free' && !g.punya('galon') && !g.punya('paket') && g.s.ojek?.tahap !== 'tawar' && terjatuh <= 0 && !panjat.naik && !laga.sedang, adeganGaib, scene, props, ramai, hero, hari: () => g, ajak, kabar, cetakan, rupa: (id) => URUT.indexOf(id), menyetir: () => naik, berhenti: () => { motor.v = 0; keys.clear(); play.peluit(); }, kejar: () => { jejak.length = 0; mulaiKejar(); },
    bebas: (x, z) => tempatKosong(x, z) && teras(x, z, 1) < (x > 31 && x < 41 && z > 0 && z < 3.2 ? .2 : .1) &&      // lantai halte boleh, undakan toko tidak
      !titikBuka.some((t) => Math.hypot(t.di[0] - x, t.di[1] - z) < 5.5),
    boleh: () => { const s = g.s; return !misi.kini && s.sewa.status !== 'belum' && !s.antar && (naik || !s.ojek || s.ojek.tahap === 'tawar') && !s.buron && s.lirik.n < 2 && !kejar && !korban && !bis && !laga.panas && !preman.siaga() && !g.penuh() && !s.jualan && !(s.sewa.status === 'jalan' && g.jam() > ATUR.jamTagih - .7 && g.jam() < ATUR.jamTagih + 1); } });
  benda.push(kejadian.pilihan); const keseharian = buatKeseharian({ scene, props, ramai, hero, camera, hari: () => g, wadah: $('#marks'), cadangan: world.cadangan, klakson: () => play.klakson(), ngomong, kasar: bolehKasar() }); $('#kasar').checked = bolehKasar(); $('#kasar').onchange = (e) => { try { localStorage.setItem('gang-sempit-kasar', e.target.checked ? 1 : 0); } catch { /* private window */ } keseharian.aturKasar(e.target.checked); };
  let disisihkan = [];      // orang yang disembunyikan selama adu penalti: Ucup yang asli, dan yang berdiri di jalur tendangan
  const tangkas = buatTangkas({ kotak: $('#tangkas') }), tanpaUcup = (ya) => { for (const o of disisihkan) delete o.peran; disisihkan = ya ? ramai.orang.filter((q) => !q.peran && !q.bola && (q.nama === 'ucup' || Math.abs(q.x + 4) < 2.6 && q.z > -81 && q.z < -64)) : []; for (const o of disisihkan) o.peran = true; if (ya) warga.ucup.object.visible = false; };
  // tantangan di tengah misi: aturan permainannya di tantangan-main.js, dipakai di mana di tantangan-data.js
  const titikMata = new THREE.Vector3(), sinarMata = new THREE.Raycaster(), mataTantangan = {
    titik([x, y, z]) { titikMata.set(x, y, z).project(camera); return titikMata.z < 1 && Math.abs(titikMata.x) < 1.1 && Math.abs(titikMata.y) < 1.1 ? [titikMata.x / 2 + .5, .5 - titikMata.y / 2] : null; },
    sinar(x, y) { camera.updateMatrixWorld(); sinarMata.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera); return { o: sinarMata.ray.origin, d: sinarMata.ray.direction }; },
  };
  const tantangan = buatTantangan({ tangkas, wadah: $('#tantangan'), bunyi: { ...play, tetes }, mata: mataTantangan, panggung: (utama, selesai) => kegiatan.putar('main', { dari: g.s.menit, ke: g.s.menit, lama: 24, tahan: selesai, main: utama }) });
  async function tantang(nama) {
    const T = tantanganUntuk(g, nama); if (!T || bis) return null;      // di dalam bis tidak ada tempat untuk panggungnya
    const h = T.kota ? await diKota(T) : await tantangan.main(T); return h && { ...h, akhir: () => T.akibat?.(g, h) };
  }
  /** Bagian cerita yang dimainkan langsung di kota: kartu, misinya, kartu hasil. Selama misinya percakapan dianggap berhenti, supaya pemain bisa berjalan. */
  async function diKota(T) {
    const p = hero.position.clone(), arah = hero.heading, siapa = [bicara.siapa, bicara.sorot], saya = !sibuk; let h;
    for (let sisa = 1; ; sisa--) {
      await tantangan.kartu(T); sibuk = true; let janji; await gelap('', 300, () => { bicara.siapa = bicara.sorot = null; janji = misi.cerita.main(T.kota); aturWarga(true); }); if (saya) sibuk = false; bicara.aktif = false; keys.clear();
      h = await janji; keys.clear(); if (!h) return { menang: false, nilai: 0, batal: true }; bicara.aktif = true; hero.move(0, 0); if (await tantangan.kartu(T, h, sisa > 0) !== 'lagi') break;
    }
    [bicara.siapa, bicara.sorot] = siapa; if (T.pulang) await gelap('', 300, () => { hero.position.copy(p); hero.heading = arah; hero.speed = 0; cam.now = 2; }); aturWarga(true); return h;
  }
  const mainBola = buatBola({ scene, hero, tangkas, keseharian, play, hangatkan, salin: pentas.salin, buang: pentas.buang, putar: (l) => mainkan(l), kiper: () => (warga.ucup?.clips ? warga.ucup : null), sembunyikan: tanpaUcup }), memancing = buatMancing({ scene, hero, tangkas, play, hangatkan, putar: (l) => mainkan(l) });
  const gembok = buatGembok($('#gembok'), { detik: play.detik, klik: () => { play.klik(); navigator.vibrate?.(40); }, buka: () => { play.gembok(); navigator.vibrate?.([40, 60, 90]); }, ribut: play.bentur });
  const maling = buatMaling({ gembok, scene, hero, rumah: { siapkan: (id, punya) => world.rumah.siapkan(id, punya, hangatkan, renderer), tampil: (id) => world.rumah.tampil(id) }, tangkas, gelap, dalam: { masuk: () => dalam.masuk(), keluar: () => dalam.keluar() }, kabar, celetuk, play, ajak, salin: pentas.salin, buang: pentas.buang, sumber: (id) => { const p = orangLain[id] ?? warga[id]; return p?.clips ? p : warga[{ 'ibu-belanja': 'wati', 'bapak-kuli': 'udin' }[id]] ?? null; }, hari: () => g,
    pindah: (x, z, h, masuk) => { hero.position.set(x, 0, z); hero.heading = h; hero.speed = 0; jejak.length = 0; if (masuk) { cam.pos.set(x, 2.3, z + 2.4); cam.look.set(x, 1, z - 1); } else { cam.yaw = h + Math.PI; cam.now = 2; cam.pos.set(x + Math.sin(h) * 2, 2, z + Math.cos(h) * 2); } }, tembok: (p) => tembok(p, R, 0), sibukkan: (ya) => { sibuk = ya; if (ya) { keys.clear(); hero.move(0, 0); } }, kejar: () => { if (!kejar) { jejak.length = 0; mulaiKejar(); } }, penjara: () => gelap(g.jamTeks(), 900, () => { keluarKantor(); aturWarga(true); }) });
  let hariBola = 0; function kabarBola() { if (hariBola !== g.s.hari && g.jam() >= JAM_BOLA[0] && g.jam() < JAM_BOLA[0] + 1 && Math.hypot(hero.position.x - TEPI_LAPANGAN[0], hero.position.z - TEPI_LAPANGAN[1]) < 95) { hariBola = g.s.hari; kabar('Anak-anak mulai main bola di lapangan masjid'); } }
  $('#s-hitung').hidden = !penghitung.aktif; $('#ikut-hitung').checked = penghitung.boleh; $('#ikut-hitung').onchange = (e) => penghitung.atur(e.target.checked);
  // ---- naik bis ----------------------------------------------------------------------------------------
  let bis = null;       // bis: { c: kendaraan di ramai.js, gelap, bicara: detik sampai ada yang bicara lagi }. tumpangan: true untuk angkot dan becak, lihat tumpangan.js
  const tumpangan = buatTumpangan({ ramai, pentas, scene, hero, props, warga, g: () => g, putar: (l) => mainkan(l), ajak, kabar, celetuk, play, naikkan, hangatkan, gelap, boleh: () => !naik && !bis && !kejar && !g.penuh() && !korban && !g.s.antar && !misi.kini && !laga.panas && hero.state === 'free',
    dudukDi: (b) => { bis = b; keys.clear(); if (b) { cam.yaw = b.c.h + Math.PI + .5; cam.now = 4; } simpan(); }, tempatkan: (x, z, h) => { hero.position.set(x, 0, z); tembok(hero.position, .3); hero.position.y = tinggi(hero.position.x, hero.position.z); hero.object.rotation.set(0, h, 0); cam.yaw = h + Math.PI; } });
  /** Turun dari bis, angkot, atau becak saat itu juga, karena harinya habis atau pemain ditangkap. */
  function lepasBis() { tumpangan.lepas(); if (bis) bis.c.isi = false; bis = null; }
  const bisDekat = () => { if (naik || kejar || g.penuh() || korban || hero.state !== 'free' || g.jam() < ATUR.bis.buka || g.jam() >= ATUR.bis.tutup) return null; return ramai.kendaraan.find((c) => { if (!c.di || c.v > .3 || c.henti < 1) return false; const dx = hero.position.x - c.x, dz = hero.position.z - c.z, s = Math.sin(c.h), k = Math.cos(c.h); return Math.abs(dx * s + dz * k) < 7.5 && Math.abs(dx * k - dz * s) < 4.6; }); };
  function naikBis(c, gelapan) { bis = { c, gelap: gelapan, dari: c.di, seisi: buatSeisi(DI_BIS, { ucap: celetuk, lama: lamaKalimat, umum: () => ['kernet', `Depan ${lokasi(c.berikut.id).nama}! Yang turun siap-siap!`] }) }; c.isi = true; c.henti = Math.min(c.henti, 1.5); hero.move(0, 0); keys.clear(); cam.yaw = c.h + Math.PI - .3; cam.now = 8; if (gelapan && g.bisGelap()) bis.ketahuan = true; }
  function turunBis() { const c = bis.c, [x, z] = c.rute.halte.find(([id]) => id === c.di.id)[1]; bis = null; c.isi = false; hero.position.set(x, 0, z); tembok(hero.position, .3); hero.position.y = tinggi(hero.position.x, hero.position.z); hero.heading = c.h; cam.yaw = c.h + Math.PI; simpan(); }
  const pilihanBis = () => (bis.c.di && bis.c.di !== bis.dari && bis.c.henti > .3 ? { aksi: `Turun di ${lokasi(bis.c.di.id).nama}`, langsung: turunBis } : null);
  function jalanBis(dt, waktu) {
    if (bis.tumpangan) { hero.speed = 0; if (jari) cam.bebas = 2.2; return; } const c = bis.c; hero.position.set(c.x, 0, c.z); hero.heading = c.h; hero.speed = 0; if (!waktu) return; if (!c.di) bis.dari = null; if (jari) cam.bebas = 2.2;
    if (bis.ketahuan && c.di && !bis.dari) { ajak(DIALOG.ketahuanBis(g), 'kernet').then(turunBis); return; }
    if (g.jam() >= ATUR.bis.tutup + .3 && c.di && !bis.dari) { celetuk('kernet', 'Habis! Terakhir! Bisnya juga mau tidur!'); return turunBis(); }
    bis.seisi.update(dt, { v: c.v, halte: !!c.di });
  }
  // ---- menabrak orang -----------------------------------------------------------------------------------
  let korban = null;       // korban: { f, saksi, jarak } selama masih terbaring di jalan
  function urusKorban(hasil) { const f = korban.f; korban = null; if (hasil !== 'tolong') return void (f.luka = f.dompet = false); laga.lepas(f); }
  /** Setelah memilih menolong: pindah ke depan puskesmas bersama kendaraannya. */
  const kePuskesmas = () => { const [x, z] = TEMPAT.puskesmas.di; if (naik) { motor.taruh(x - 1.2, z + 1, 0); motor.v = 0; dudukkan(); } else hero.position.set(x + 2, 0, z); jejak.length = 0; };
  function tabrakOrang(laju) {
    const o = tersenggol; if (!o || o.jenis) return; if (o.aman) { if (jedaMarah <= 0 && laju > .8) { jedaMarah = 5; motor.v *= .2; if (o.nama === 'ucup') celetuk('ucup', 'Bang! Untung saya jago lompat!'); g.menyenggol(); } return; } const orangnya = typeof o === 'string' ? o : null;
    if (laju < ATUR.tabrak.pelan || korban) { if (jedaMarah <= 0 && laju > .8) { jedaMarah = 5; celetuk(orangnya ?? 'warga', ['Heh! Jalan itu pakai mata!', 'Klakson kek, Mas!', 'Kaki saya itu, bukan polisi tidur!'][Math.floor(Math.random() * 3)]); g.menyenggol(); } return; }
    play.bentur(); kejut = .7; motor.v *= .45;
    if (orangnya) { const p = warga[orangnya]; if (p.laga || preman.pakai(orangnya) || jedaMarah > 0) return; jedaMarah = 5; p.hit(); celetuk(orangnya, 'Aduh! Kamu mau membunuh saya?'); if (g.s.dekat[orangnya]) g.dekat(orangnya, -1); g.namaBaik(-1); return; }
    const saksi = Math.max(0, saksiDi(o.x, o.z) - 1), f = laga.tertabrak(o); if (!f) return; korban = { f, saksi, jarak: 0 }; g.menabrak(saksi, f.id); celetuk(f.id, 'Aaah! Kaki saya!'); kabar('Kamu menabrak orang', 'buruk');
  }
  let jedaMarah = 0;
  function jagaKorban(dt) { jedaMarah -= dt; if (!korban) return; if (korban.f.p.laga !== korban.f) { korban = null; g.s.tabrak.tunda = null; return; } const q = korban.f.p.position; korban.jarak = Math.hypot(q.x - hero.position.x, q.z - hero.position.z); if (korban.jarak > 32) { const k = korban; urusKorban('lari'); g.tabrakLari(k.saksi, k.f.id); kabar(k.saksi ? 'Kamu kabur. Mereka mencatat pelatnya.' : 'Kamu kabur. Tidak ada yang melihat, kecuali kamu.', 'buruk'); } }
  let tersenggol = null;
  const tabrakMotor = (p, r) => { tembok(p, r); const J = r + .23, c = world.spots.kucing, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (d < J && d > 1e-4) { p.x += dx / d * (J - d); p.z += dz / d * (J - d); } for (const [id, w] of Object.entries(warga)) if (w.object.visible && w.state !== 'sitting' && w.state !== 'riding' && w.state !== 'down' && id !== 'kakek') { const a = p.x - w.position.x, b = p.z - w.position.z, e = Math.hypot(a, b); if (e < J && e > 1e-4) { p.x += a / e * (J - e); p.z += b / e * (J - e); if (Math.abs(motor.v) > .8) tersenggol = id; } } tersenggol = ramai.senggol(p, r) ?? tersenggol; };
  /** How far a line from a towards unit vector d can go before a wall, up to max. */
  function pandang(a, d, max) {
    let hit = max;
    for (const b of world.dekat(a.x + d.x * max / 2, a.z + d.z * max / 2)) {
      if (b.h < 1.2) continue;
      let t0 = 0, t1 = hit;
      for (const [o, v, lo, hi] of [[a.x, d.x, b.x0 - .12, b.x1 + .12], [a.y, d.y, -1, b.h + .1], [a.z, d.z, b.z0 - .12, b.z1 + .12]]) {
        if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; } continue; }
        const p = (lo - o) / v, q = (hi - o) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 <= t1 && t0 > .02) hit = Math.min(hit, t0);
    }
    return hit;
  }

  // ---- markers -------------------------------------------------------------------------------------------
  const tandaEl = [0, 1].map(() => buatTanda($('#marks')));
  /** Alamat pesanan ojek yang sedang dikerjakan, atau null. */
  const alamatOjek = () => { const o = g.s.ojek; if (!o || o.tahap === 'tawar' || !motorKerja()) return null; const p = g.pesananOjek(); return { o, p, t: lokasi(o.tahap === 'jemput' ? p.dari : p.ke) }; };
  /** Daftar [nama, titik, tinggi, jenis quest atau kosong]. */
  function sasaran() {
    const r = !tiba && !misi.kini && ruangDi(hero.position.x, hero.position.z); if (r && RUANG[r].orang) { const [x, z] = titikRuang(r, [RUANG[r].pintu, RUANG[r].d - .35]); return [['Keluar', V(x, 0, z), 1.6]]; } if (r) { const [x, z] = titikRuang(r, g.jam() >= 19 ? RUANG[r].kasur : [RUANG[r].pintu, RUANG[r].d - .35]); return [[g.jam() >= 19 ? 'Kasur' : 'Keluar', V(x, 0, z), 1.6]]; }
    const l = sasaranPokok(); if (tiba || misi.kini || kejar) return l; const s = g.s, d = kurir.di(g);
    if (d) l.unshift(['Kurirmu', V(d[0], 0, d[1]), 2.1]); else if (s.tenaga < 12 && l.length < 2 && !s.buron && !diMarkas(hero.position.x)) { const m = carikan().makan; if (m && m.jauh > 3) l.push([m.nama, V(m.di[0], 0, m.di[1]), 2.4]); }
    return urutTanda(l).slice(0, 2);
  }
  function sasaranPokok() {
    if (tiba) return [[...kejarKoper.sasaran, 'utama']]; const tm = misi.sasaran(); if (tm) return tm.map((t) => (t[0] === 'Polisi' ? t : [...t, misi.kini.id === 'cerita' ? 'utama' : 'misi']));
    const s = g.s, T = s.tanda, k = g.sisaSewa(), ida = ['Bu Ida', warga.ida.position, 1.95, 'utama'];
    if (s.sewa.status === 'belum') return [ida];
    if (kebakaranTerbuka(g) && !korban && !(s.ojek && s.ojek.tahap !== 'tawar') && !s.antar) return [['Kebakaran di gang', V(0, 0, -1), 2.4, 'misi']];
    if (s.tuju && !korban) { const t = typeof s.tuju === 'string' ? lokasi(s.tuju) : s.tuju; if (jarakKe(...t.di) < 3.5) s.tuju = null; else return [[t.nama, V(t.di[0], 0, t.di[1]), 2.4, t.jenis]]; }
    if (korban) return [['Korban', korban.f.p.position, 1.2]];
    if (s.curian && s.pakaiCuri) { const [ax, az] = s.curian.asal; if (kejar) return []; if (s.curian.bensin <= 0) return [sasaranBensin()]; return [['Jual di bengkel', V(TEMPAT.kali.di[0], 0, TEMPAT.kali.di[1]), 2.4, 'sampingan'], ['Tempat asal', V(ax, 0, az), 1.7, 'sampingan']]; }
    if (s.buron) return kejar ? [] : [TEMPAT.terminal, TEMPAT.layanan].map((t) => [t.nama, V(t.di[0], 0, t.di[1]), 2.4, 'utama']);
    if (motorKerja()) {
      const o = s.ojek, mk = motorKerja(), becak = mk.model.jenis === 'becak', bensin = g.wadahKerja().bensin, m = !naik && [{ motor: 'Motor', mobil: 'Mobil', becak: 'Becak' }[mk.model.jenis], V(mk.x, 0, mk.z), 1.9], pulang = !s.motor.ada && !s.sewaan ? null : s.motor.ada ? ['Pangkalan ojol', V(-4.7, 0, 1.2), 2.2] : becak ? ['Pangkalan becak', V(-56.2, 0, 23.9), 2.2] : ['Rental mobil', V(50, 0, -5.4), 2.6];
      if (o && !becak && bensin <= 0) return [!g.punya('botol') && sasaranBensin(), m].filter(Boolean);
      if (o && o.tahap !== 'tawar') { const p = g.pesananOjek(), t = lokasi(o.tahap === 'jemput' ? p.dari : p.ke); const [x, z] = titikHenti(t.di), sisa = Math.ceil(g.sisaOjek()), kerja = o.tahap === 'jemput' ? p.siapa ? `Jemput ${ORANG[p.siapa].nama}` : `Ambil pesanan, ${t.nama}` : `${p.siapa ? 'Turunkan di' : 'Antar ke'} ${t.nama}`; return [[o.tahap === 'antar' && sisa <= 10 ? `${kerja}, ${sisa > 0 ? `sisa ${sisa} menit` : 'sudah telat'},` : kerja, V(x, 0, z), 3.9, 'kerja'], m].filter(Boolean); }
      if (!becak && bensin < 12) return [!g.punya('botol') && sasaranBensin(), m].filter(Boolean);
      if (g.kerja() && !g.adaPesanan() || s.sewa.status === 'jalan' && g.jam() >= ATUR.jamTagih - .4) return [pulang, m].filter(Boolean);
      return [m].filter(Boolean);
    }
    if (s.antar) return [];
    { const acara = kejadian.tanda(); if (acara && g.jam() < ATUR.jamTagih - .4 && T.galon !== 'bawa') return [[...acara.slice(0, 3), 'sampingan']]; }
    { const t = T.galon !== 'bawa' && !(s.sewa.status === 'jalan' && g.jam() >= 18) && titikCerita(g).find((q) => q.wajib), m = ajakMisi(g), l = [t && [t.nama, V(t.di[0], 0, t.di[1]), 2.2, 'utama'], T.galon !== 'bawa' && m && [m.nama, V(m.di[0], 0, m.di[1]), 2.4, 'misi'], ...(T.galon === 'bawa' ? [] : titikJejak(g)).map((q) => [q.nama, V(q.di[0], 0, q.di[1]), 2.2, 'sampingan']), ...(T.galon === 'bawa' ? [] : rantaiTerbuka(g).filter((k) => g.jam() >= k.jam[0] && g.jam() < k.jam[1] && !(k.id in s.acak.hasil))).map((k) => { const [x, z] = tempatRantai(k); return [k.nama, V(x, 0, z), 2.2, 'sampingan']; })].filter(Boolean).slice(0, 2); if (l.length) return l; }
    if (T.galon === 'bawa') return [['Kakek Darmo', warga.kakek.position, 1.75, 'sampingan']];
    if (s.sewa.status === 'jalan' && s.rumah.id === 1) { if (g.jam() >= ATUR.jamTagih || s.uang >= k) return [ida]; return [!T.kenalTini && ['Warung Bu Tini', V(2.6, 0, -3.3), 2.2], !T.kenalYanto && warga.yanto.object.visible && ['Pangkalan ojol', V(-4.7, 0, 1.2), 2.2]].filter(Boolean); }
    return g.jam() >= 19 ? [s.rumah.id === 1 ? ['Kamarmu', V(-2.2, 0, -25), 1.9] : [rumahku(g).nama, V(rumahku(g).di[0], 0, rumahku(g).di[1]), 1.9]] : titikBos(g).slice(0, 1).map((t) => [t.nama, V(t.di[0], 0, t.di[1]), 2.2, 'sampingan']);
  }
  const P = V(0, 0, 0);
  /** Quest yang terbuka, dihitung ulang tiap dua detik game atau waktu petanya dibuka. */
  let questSimpan = [], questKapan = -9;
  function questKini(paksa) {
    if (!paksa && Math.abs(g.s.menit - questKapan) < 1.6) return questSimpan; questKapan = g.s.menit; const acara = kejadian.tanda();
    const letak = (id) => { const p = warga[id], o = jadwal.orang.find((q) => q.id === id); return o ? o.hadir && !o.ambil ? [o.x, o.z] : null : p?.object.visible ? [p.position.x, p.position.z] : null; };
    return (questSimpan = daftarQuest(g, { letak, pemain: [hero.position.x, hero.position.z], acara: acara && { nama: acara[0], di: [acara[1].x, acara[1].z] } }));
  }
  const keadaanPeta = () => { const t = sasaran()[0]; return { quest: tiba ? [] : questKini(), x: letak()[0], z: letak()[1], h: naik ? motor.h : hero.heading, tujuan: t && !diMarkas(t[1].x) ? [t[1].x, t[1].z] : null, motor: motorKerja() && !(naik && motor === motorKerja()) ? [motorKerja().x, motorKerja().z] : g.s.curian && !naik ? [motorCuri.x, motorCuri.z] : null, milik: tiba ? [] : milikSiap().filter((m) => m !== motorKerja() && !(naik && motor === m)).map((m) => [m.x, m.z]), jual: tiba ? [] : [...g.s.tenaga < 35 ? tempatMakan(g).map((p) => ({ ...p, jenis: 'makan' })) : [], ...(kendaraanKu() && g.tangkiKu().bensin < 30) ? tempatBensin().map((p) => ({ ...p, jenis: 'bensin' })) : []] }; };
  // tanda tujuan tidak boleh menutupi tulisan di layar, juga tidak saling menutupi
  let kotakLayar = [], tikKotak = 0;
  const hindari = () => ['#kanan', '#kabar', '#radar', '#siaran', '#petunjuk', '#ajak', '#tombol', '#gerak', '#laga', '#cincin', '#tujuan.on'].map((q) => ($(q) ? kotak($(q)) : {})).filter((r) => r.width && r.height).map((r) => [r.left - 5, r.top - 5, r.right + 5, r.bottom + 5]);
  function gambarTanda(tampil) {
    const d = tampil ? sasaran() : [], isi = []; if (d.length && tikKotak++ % 12 === 0) kotakLayar = hindari();
    tandaEl.forEach((tanda, i) => { const { e } = tanda;
      const t = d[i]; if (!t) { e.hidden = true; return; }
      P.copy(t[1]); P.y = t[2]; const m = hero.position.distanceTo(t[1]); P.project(camera);
      const { w, h } = layar, belakang = P.z > 1; let x = (P.x * .5 + .5) * w, y = (-P.y * .5 + .5) * h; if (belakang) { x = w - x; y = h * .8; }
      e.hidden = m < 2; tanda.isi(t[0], Math.round(m), t[3]); const tepi = Math.min(w / 2, e.offsetWidth / 2 + 14); x = Math.min(w - tepi, Math.max(tepi, x)); y = Math.min(h - 150, Math.max(50, y));
      if (!e.hidden) { const l = e.offsetWidth / 2, t = e.offsetHeight + 7; for (let k = 0; k < 7; k++) { const b = [...kotakLayar, ...isi].find((b) => x + l > b[0] && x - l < b[2] && y > b[1] && y - t < b[3]); if (!b) break; y = (b[1] + b[3]) / 2 < h * .55 ? b[3] + t + 1 : b[1] - 1; } isi.push([x - l - 4, y - t - 4, x + l + 4, y + 4]); }
      e.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  }

  /** Lingkaran tempat berhenti: titik jemput, titik turun, atau tempat mengembalikan motor pinjaman sesudah pesanan habis. */
  function gambarTitik(dt) {
    if (tiba || misi.kini || adegan.di || g.s.buron) return titikAntar.update(dt, null); const a = alamatOjek(), pulang = !a && g.s.motor.ada && g.kerja() && !g.adaPesanan(); if (!a && !pulang) return titikAntar.update(dt, null);
    const di = a ? a.t.di : [-6.3, 4.6], jauh = jarakKe(...di); titikAntar.update(dt, { di, jenis: a ? a.o.tahap === 'jemput' ? 'jemput' : 'turun' : 'pulang', siap: jauh < (a ? 5.5 : 8) && (!naik || Math.abs(motor.v) < 2) }, jauh);
  }

  // ---- loop ------------------------------------------------------------------------------------------------
  const down = (...c) => (c.some((k) => keys.has(k)) ? 1 : 0), look = V(0, 0, 0), want = V(0, 0, 0), dir = V(0, 0, 0);
  let tikMini = 0, tikJejak = 0, kaki = 0, simpanLagi = 4, tur = 0;
  /** Yang harus ditunggu lalu lintas: pemain, kendaraan miliknya, dan warga yang sedang menyeberang. */
  const rintangan = () => [...(bis || naik || kap.diinjak ? [] : [{ x: hero.position.x, z: hero.position.z, l: .6, w: .6 }]), ...semuaMotor.filter((m) => m.object.visible).map((m) => ({ x: m.x, z: m.z, h: m.h, v: m.v, l: m.model.panjang, w: m.model.r * 2 + .1 })), ...[...jadwal.orang, ...jadwal.tokoh].filter((o) => o.hadir && o.jalan && o.y < -.05), ...misi.kendaraan(), ...(kegiatan.motor ? [{ x: kegiatan.motor.x, z: kegiatan.motor.z, h: kegiatan.motor.h, v: kegiatan.motor.v, l: 2, w: .8 }] : []), ...(cegat.orang ?? []).map((q) => ({ x: q.x, z: q.z, l: .6, w: .6 })), ...misi.orangnya().filter((q) => q.y < -.05).map((q) => ({ x: q.x, z: q.z, l: .6, w: .6 }))];
  /** Orang utuh yang harus dihindari orang lewat. Warga berjadwal sudah dikenal lewat daftar orangnya. */
  const tokohTampak = () => [...(bis ? [] : [hero.position]), ...Object.entries(warga).filter(([id, p]) => p.object.visible && p.state !== 'riding' && !jadwal.orang.some((o) => o.id === id)).map(([, p]) => p.position)];
  function step(dt) {
    aturRinci(); if (film.di && film.update(dt)) return; adegan.sebelum();
    const waktu = main && !jeda && !bicara.aktif && !sibuk;
    if (main) {
      let x = 0, y = 0;
      if (waktu) { const l = naik ? 1 : langkah(stick.x, stick.y); x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + stick.x * l; y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + stick.y * l; }
      if (naik && !jeda) kendarai(dt, waktu, x, y); if (bis && !jeda) jalanBis(dt, waktu);
      const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), berat = g.punya('galon') || misi.bawa;
      const lari = (stick.lari || down('ShiftLeft', 'ShiftRight') === 1) && g.s.tenaga > 0 && !berat, k = berat ? .82 : g.s.tenaga <= 0 ? .75 : 1;
      if (terjatuh > 0) { hero.move(0, 0); if (!jeda && (terjatuh -= dt) <= 0) { terjatuh = hero.state === 'down' && !hero.getUp() ? .1 : 0; } } else if (laga.jatuh || bis) hero.move(0, 0); else if (panjat.gantung) { hero.move(0, 0); const n = panjat.gantung, maju = x * (c * Math.sin(n.arah) - s * Math.cos(n.arah)) + y * (s * Math.sin(n.arah) + c * Math.cos(n.arah)); if (waktu && n.t > .5) { if (maju > .4) { petunjuk.sudah('gantung'); panjat.tarik(hero.position); } else if (maju < -.5) { petunjuk.sudah('gantung'); panjat.lepas(); } } } else if (tangkas.arah) hero.move(...tangkas.arah, true); else if (!naik && (waktu || hero.state === 'free')) { const ke = [(x * c + y * s) * k, (y * c - x * s) * k]; if (!waktu || !laga.langkah(...ke, lari, tahanTangkis || down('KeyV', 'KeyL'), dt)) hero.move(...ke, lari && !laga.sedang); }
      if (!jeda) {
        for (const m of semuaMotor) { m.pakai(naik && motor === m); m.diamkan(dt); } if (naik) dudukkan(); menelepon.sebelum(); sebelumnya.x = hero.position.x; sebelumnya.z = hero.position.z; if (panjat.pegangan?.semu) hero.heading += Math.atan2(Math.sin((panjat.gantung ?? panjat.naik).arah - hero.heading), Math.cos((panjat.gantung ?? panjat.naik).arah - hero.heading)) * Math.min(1, dt * 14); gerakPemain.update(dt, waktu && !naik && !bis && !adegan.di && !menelepon.kini); if (naik && hero.state === 'riding') motor.tengok(hero, dt); seragam(sedangNgojek()); const memanjat = !naik && !bis && panjat.update(hero.position, dt, pijakan(hero.position.x, hero.position.z), gerakPemain.melayang); if (panjat.sikap) for (const [n, k] of panjat.sikap) pose(hero, n, k); else if (waktu && !naik && !bis && !panjat.naik && (gerakPemain.melayang || panjat.vy > .5) && hero.speed > .3 && bolehPanjat()) { const ke = tepiDepan(.5, panjat.vy ? 2.3 : undefined); if (ke) naiki(ke); } if (panjat.jatuh) { const t = panjat.jatuh; panjat.jatuh = 0; if (t > 3.1 && hero.state !== 'down') { hero.fall(); terjatuh = ATUR.jatuh.lama; kejut = .8; play.bentur(); g.jatuhAtap(t); } } if (naik || bis) panjat.batal(); if (!memanjat && !bis && (hero.state === 'free' || hero.state === 'action')) tabrak(hero.position); else gesek.set(0, 0); gerakPemain.tembok(gesek.x, gesek.y, dt);
        galon.visible = g.punya('galon'); paket.visible = g.punya('paket') || !!g.s.jualan; if (berat || paket.visible) pose(hero, 'bawa');
        if (waktu && !tiba) { laga.update(dt); if (!misi.kini) preman.update(dt); jagaKorban(dt); kejadian.update(dt); cegat.update(dt); tumpangan.update(dt); } else laga.diam(dt); salat.update(g, kabar); kabarBola(); tutupPintu(); rahasia.update(dt, waktu && !tiba && !naik && !bis); if (!waktu) misi.diam(dt); laga.poseHero(); peganganLaga(); tumpangan.lambai(); panggung.update(dt); gerakWarga(dt); gerakJadwal(dt); tangkas.update(dt); maling.update(dt, waktu && !tiba); hadir.update(dt, bicara.aktif, ramai.tampak); sisaTombolLaga = naik || bis ? 0 : bolehLaga() ? 1.2 : sisaTombolLaga - dt; $('#laga').hidden = sisaTombolLaga <= 0; $('#laga').classList.toggle('kunci', !!laga.kunci); layarLaga(waktu && !naik && laga.kunci, laga.darah, laga.napas);
      }
      if (!jeda) kurir.update(dt, tiba ? null : g, hero, naik ? Math.abs(motor.v) : hero.speed, waktu && !bis && !misi.kini && !kejar && !laga.panas);
      gambarTitik(jeda ? 0 : dt);
      if (waktu && tiba && kejarKoper.update(dt)) koperKembali();
      if (waktu && !tiba) { g.milikDekat = naik ? null : jenisMilik(milikDekat()?.[0]); g.motorDekat = Math.hypot(motorYanto.x + 5, motorYanto.z - 3) < 9; g.sewaDekat = g.s.sewaan?.jenis === 'becak' ? Math.hypot(motorSewa.x + 56, motorSewa.z - 26) < 9 : Math.hypot(motorSewa.x - 50, motorSewa.z + 1) < 10; g.jalan(misi.kini?.id === 'cerita' ? 0 : misi.tegang ? dt * .3 : dt, !naik && lari && hero.speed > 2); if (!naik && !bis && lari && hero.speed > 2) g.latih('napas', hero.speed * dt); aturWarga(); ingatkanHabis(); gerakKejar(dt); misi.update(dt); simpanLagi -= dt; if (simpanLagi < 0) { simpanLagi = 4; simpan(); } }
      if (larut && waktu && !maling.jalan) tengahMalam();
      keseharian.update(jeda ? 0 : dt, waktu && !tiba && (!naik || Math.abs(motor.v) < 4) && !bis && !kejar && !misi.tegang && !laga.panas); const fase = Math.floor(hero.phase * 2); if (hero.speed > .5 && fase !== kaki) play.langkah(hero.speed > 2.4); kaki = fase; ramai.kamera = adegan.di && !adegan.latar ? camera.position : null; ramai.update(jeda ? 0 : dt, g.jam(), hero.position, camera, { kosong: bis?.tumpangan && !adegan.di ? { x: camera.position.x, z: camera.position.z, r: 2.1, ke: hero.position } : null, rintangan: rintangan(), tokoh: tokohTampak(), sepi: !adegan.di && panggung.sudut() ? { x: hero.position.x, z: hero.position.z, r: 9, dari: camera.position, ke: cam.look, rupa: [] } : adegan.di ? { x: kegiatan.motor?.x ?? adegan.pusat?.[0] ?? hero.position.x, z: kegiatan.motor?.z ?? adegan.pusat?.[2] ?? hero.position.z, r: kegiatan.motor ? 9 : 17, dari: camera.position, ke: adegan.lihat, rupa: URUT.flatMap((id, i) => (warga[id].misi && warga[id].object.visible ? i : [])) } : null }); if (!jeda) { const a = kap.segar(hero.position, panjat, !naik && !bis && !adegan.di && !diMarkas(hero.position.x)); if (a) { hero.heading += a; cam.yaw += a; } } tumpangan.tempel(jeda ? 0 : dt); if ((tikMini = (tikMini + 1) % 4) === 0) petaKecil($('#mini'), keadaanPeta());
      pilihan = waktu && !tiba && terjatuh <= 0 ? terdekat() : null; const b = $('#ajak'); b.hidden = !pilihan; if (pilihan) { const t = typeof pilihan.aksi === 'function' ? pilihan.aksi() : pilihan.aksi ?? `Bicara dengan ${pilihan.kata}`; if (b.lastElementChild.textContent !== t) b.lastElementChild.textContent = t; }
      mulaiSendiri(jeda ? 0 : dt, waktu && !sibuk && !bicara.aktif);      // kejadian di jalan bisa baru saja mulai di gambar yang sama
      // petunjuk tombol: hanya selagi pemain bebas bergerak, dan tidak selagi tegang
      if (waktu && !film.di) petunjuk.update(dt, { gerak: naik ? Math.abs(motor.v) > 1 : hero.speed > .4, lari, naik, gantung: !!panjat.gantung, tiba, dicari: tiba ? 0 : g.tingkat(), pilihan: !!pilihan, pesan: tiba ? 0 : g.belumDibaca(), radio: !$('#radio').hidden, isi: g.s.koper.length, laga: !!laga.kunci, sibuk: !!bis || !!kejar || misi.tegang || laga.panas && !laga.kunci || !!adegan.di || g.s.ojek?.tahap === 'tawar' && document.body.classList.contains('touch'), tulisan: $('#tujuan').classList.contains('on') || !$('#celetuk').hidden }); else petunjuk.sembunyi();
      kardus.visible = g.s.ojek?.tahap === 'antar' && !g.pesananOjek().siapa; muatan.visible = kardus.visible && g.kerja() === 'becak';
      radio.update(jeda ? 0 : dt); $('#gerak').classList.toggle('naik', !!naik); $('#lompat').hidden = !!bis; $('#foto').hidden = !waktu || !kejadian.momen();
      hud(g, naik ? motor.v : null, laga.darah, tiba ? null : maling.layar() ?? misi.layar());
    } else titikAntar.update(0, null), ramai.update(dt, 6.6, { x: 0, z: 5 }, camera, { rintangan: [{ x: 0, z: 5, h: 0, l: 1, w: 1 }] });
    kamera(dt); if (film.di) { hero.object.visible = true; kejarKoper.sutradara(camera, film.adegan, film.t, dt); }
    if (ruangan && !adegan.di) ruangan.update(jeda ? 0 : dt, g.s.menit, camera); adegan.update(jeda ? 0 : dt); if (!jeda) menelepon.update(dt, !adegan.di); musikTegang(main && !jeda ? adegan.di ? +adegan.tegang : bicara.aktif ? Math.min(1, misi.musik) : misi.musik || maling.musik : 0); if (g && (tikJejak = (tikJejak + 1) % 60) === 0) jejakMisi(g);
    { const q = adegan.di ? adegan.pusat : hero.position.toArray(), r = main && q ? ruangDi(q[0], q[2]) : 0; world.rumah.tampil(r); diDalam = r > 0; if (main && dalam.dilepas && !ruangDi(hero.position.x, hero.position.z)) dalam.keluar(); if (r) world.rumah.update(camera.position, adegan.di ? adegan.lihat : hero.position, jamTampak()); }
    { const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; world.suasana.muka.x = -e[8] / l; world.suasana.muka.z = -e[10] / l; }      // arah kamera, untuk letak bayangan di Jalan Raya
    world.suasana.dalam = main && partikel.beratap(hero.position.x, hero.position.z); cuacaKini(jeda ? 0 : dt); const hour = g ? jamTampak() : 6.6, night = malamKini = world.light(hour, look.set(...adegan.pusat ?? [main ? hero.position.x : 0, 0, main ? hero.position.z : -8]), naik ? motor : main ? maling.senter() ?? misi.senter() : null, main);
    lampuJalan.value = 1 + night * 2; ramai.jarakBayang = 260 + world.suasana.raya * (HP ? 320 : 1700); cahayaLangit(dt, world.langit.atas, world.langit.bawah, world.langit.siang); butiran(jeda ? 0 : dt, hour, night);
    renderer.toneMappingExposure = terangnya * (ruangan && !adegan.di ? 1 : adegan.di && !adegan.latar ? adegan.cahaya ?? 1 + .9 * night : misi.kini?.id === 'makam' ? 1 + .55 * night : misi.kini?.id === 'angker' ? 1 + .4 * night : misi.kini?.id === 'kebakaran' ? 1 + .75 * night : 1);      // di antara makam tidak ada lampu
    hijau?.update(waktu); gedung.malam(night); gedung.update(dt, hero.position.x, hero.position.z); kanal.malam(night); kanal.update(dt, hero.position.x, hero.position.z); dinas.update(dt, hero.position.x, hero.position.z); deret.malam(night); rumahGang?.malam(night); deret.update(dt, hero.position.x, hero.position.z); gerakHewan(jeda ? 0 : dt); world.update(jeda ? 0 : dt); ambience(dt, Math.exp(-Math.min(...DATAR.map((d) => Math.abs(hero.position.z - d.p))) / 12), night);
    hemat.update(camera); camera.updateMatrixWorld(); gambarTanda(waktu);
  }

  /** Cuaca hari ini, ditambah hujan dari kejadian di jalan. Dipanggil sebelum pencahayaan. */
  function cuacaKini(dt) {
    const c = g && main ? cuacaPada(g.s.hari, g.jam()) : cuacaPada(0, 6), lokal = main && (kejadian.hujan || misi.hujan) ? 1 : 0; basahLokal = Math.min(1, Math.max(0, basahLokal + dt * (lokal ? .12 : -.007)));
    mendungLokal = damp(mendungLokal, lokal * .8, .5, dt); jalan.hujan.value = Math.max(c.hujan, mendungLokal); jalan.basah.value = Math.max(c.basah, basahLokal); jalan.waktu.value = (jalan.waktu.value + dt) % 600; world.suasana.mendung = Math.max(c.mendung, mendungLokal);
  }
  const terkurung = () => { const { x, z } = hero.position, r = world.room; return !!adegan.di || diMarkas(x) || (x < r.x1 && x > r.x0 && z > r.z0 && z < r.z1) || partikel.beratap(x, z); };
  const partikel = buatPartikel(scene, { terkurung }), udara = new THREE.Color(); let bunyiHujan = -1;
  function butiran(dt, jam, malam) {
    const { matahari, hemi } = world.langit, dalam = terkurung(); udara.copy(matahari.color).multiplyScalar(matahari.intensity * .16).add(P2.copy(hemi.color).multiplyScalar(hemi.intensity * .45)).multiplyScalar(1).add(P2.setRGB(.1, .09, .07).multiplyScalar(malam));
    const l = ramai.kendaraan.filter((c) => !c.diam && c.v !== undefined).map((c) => ({ x: c.x, z: c.z, h: c.h, v: c.v ?? 0, panjang: c.l ?? 2, asap: false })); if (naik) l.push({ x: motor.x, z: motor.z, h: motor.h, v: motor.v, panjang: motor.model.panjang, asap: !['becak', 'sepeda'].includes(motor.model.jenis) });
    if (main) misi.gambar(jeda ? 0 : dt); partikel.update(dt, { jam, malam, hujan: jalan.hujan.value, basah: jalan.basah.value, cahaya: udara, sinar: world.langit.udara.sinar, camera, pusat: hero.position, kaki: main && !naik && !bis ? { x: hero.position.x, z: hero.position.z, laju: hero.speed } : null, kendaraan: l, lampu: world.lampu, tinggiLayar: canvas.height / 2 });
    const b = main ? Math.round(jalan.hujan.value * (dalam ? .1 : .3) * 50) / 50 : -1; if (b !== bunyiHujan && !film.di) { if (b >= 0) air(b); bunyiHujan = b; }
  }

  function dudukkan() {
    motor.dudukkan(hero); const id = bonceng(); if (!id) return; const p = warga[id]; p.update(1 / 60); motor.dudukkan(p, true); motor.tengok(p, 1 / 60, true);
  }
  function kendarai(dt, waktu, x, y) {
    const lama = motor.v, b = motor.update(dt, waktu ? THREE.MathUtils.clamp(-y, -1, 1) : 0, waktu ? THREE.MathUtils.clamp(x, -1, 1) : 0, g.dikayuh() ? g.s.tenaga <= 0 : g.tangki().bensin <= 0, tabrakMotor, PENGARUH.belok(g.s)); tabrakOrang(Math.abs(lama)); if (!waktu) motor.v *= Math.exp(-4 * dt);
    hero.heading = motor.h; hero.speed = 0; g.jalanMotor(Math.abs(motor.v) * dt); const roda = motor.model.jenis; mesin(!g.dikayuh() && g.tangki().bensin > 0 ? Math.abs(motor.v) : null);
    const o = g.s.ojek, p = g.pesananOjek();
    if (b > ATUR.jatuh.keras && bisaJatuh()) { tersenggol = null; return jatuhMotor(); }
    if (b > 3.2 && jedaBentur <= 0) { jedaBentur = 2; play.bentur(); kejut = .5; g.lelah(2); if (motor === motorSewa && roda === 'mobil') g.penyok(); if (g.goyang() && p.siapa) omelan.guncang(p.siapa, 'tembok'); else if (tersenggol) kabar('Senggolan. Untung cuma spion yang kaget.', 'buruk'); }
    if (Math.abs(motor.v) > 1.5 && jedaBentur <= 0) for (const [lx, lz, r] of LUBANG) if (Math.hypot(motor.x - lx, motor.z - lz) < r + .35) { if (Math.abs(motor.v) <= 5) { jedaBentur = .8; kejut = Math.max(kejut, .3); motor.sentak(.5); break; } jedaBentur = 1.6; play.bentur(); kejut = .9; motor.sentak(1.6); motor.v *= tingkatMahir(g.s, 'setir') > 3 ? .85 : .6; if (g.goyang() && p.siapa) omelan.guncang(p.siapa, 'lubang'); else kabar('Kena lubang. Pelan-pelan di jalan jelek.', 'buruk'); break; }
    tersenggol = null; jedaBentur -= dt;
    if (roda === 'becak' && waktu) { // becak dilarang lewat Jalan Raya; menyeberang boleh
      raya = Math.abs(motor.z - DATAR[2].p) < 5.2 && !TEGAK.some((t) => Math.abs(motor.x - t.p) < 5) ? raya + dt : Math.max(0, raya - dt); if (raya > 1.5 && !diingatkan) { diingatkan = true; kabar('Becak dilarang di Jalan Raya. Masuk jalan samping!', 'buruk'); } if (raya <= 0) diingatkan = false;
      if (raya > ATUR.becak.waktuRaya && !g.s.tanda.razia) { raya = 0; motor.v = 0; play.peluit(); g.razia(); kabar(`Kena razia. Denda Rp${ATUR.becak.razia} ribu.`, 'buruk'); }
    }
    if (o?.tahap === 'antar' && p.cerita && waktu && Math.abs(motor.v) > 1) { cerita.t -= dt; if (cerita.t < 0 && omelan.sepi && cerita.n < p.cerita.length) { const k = p.cerita[cerita.n++]; celetuk(p.siapa, k); omelan.cerita(p.siapa, k); warga[p.siapa].talk(3); cerita.t = 9; } }
    // mendekati tujuan: penumpangnya menunjuk tempat turun, dan yang masih ngebut diingatkan
    { const a = waktu && alamatOjek(), kunci = a && `${a.o.i ?? ''}${a.o.tahap}`; if (a && kunci !== mendekat.kunci) mendekat = { kunci, kata: false, rem: false }; if (a) { const j = jarakKe(...a.t.di);
      if (a.o.tahap === 'antar' && p.siapa && j < 24 && !mendekat.kata) { mendekat.kata = true; omelan.omel(p.siapa, 'kiri', { paksa: true, jeda: 0 }); } if (j < 14 && Math.abs(motor.v) > 6 && !mendekat.rem) { mendekat.rem = true; kabar('Pelan-pelan, berhenti di lingkaran'); } } }
    // Jalan Raya dua arah: lajur kiri ke timur ada di sisi utara
    const salah = Math.abs(motor.z - DATAR[2].p) < 4.6 && Math.abs(Math.sin(motor.h)) > .8 && Math.abs(motor.v) > 3 && (Math.sin(motor.h) > 0) === (motor.z > DATAR[2].p + .8) && Math.abs(motor.z - DATAR[2].p) > .8;
    lawan = salah ? lawan + dt : Math.max(0, lawan - dt * .6);
    if (waktu && o?.tahap === 'antar' && p.siapa) { const T = motor.model, M = T.roda2 ? ATUR[roda] : ATUR.setir[T.setir ?? roda], v = Math.abs(motor.v); omelan.update(dt, { kunci: `${g.s.hari}${o.jenis}${o.i}`, id: p.siapa, v, cepat: roda === 'becak' ? 0 : v / (M.maks * (T.cepat ?? 1)), telat: g.sisaOjek() < 0, lawan: salah, tujuan: mendekat.kata }); }
    if (salah && lawan > 1.6 && !peringatan) { peringatan = true; kabar('Lawan arus! Pindah ke lajur kiri.', 'buruk'); } if (!salah && lawan <= 0) peringatan = false;
    if (lawan > 6 && !g.s.tanda.tilang && g.jam() < 19) { lawan = 0; motor.v = 0; play.peluit(); g.tilang(); kabar(`Priiit! Lawan arus. Ditilang Rp${ATUR.tilang} ribu.`, 'buruk'); }
  }
  const omelan = buatOmelan({ ucap: (id, k) => { celetuk(id, k); warga[id].talk(3); }, lama: lamaKalimat }); let mendekat = {};
  let malamKini = 0, basahLokal = 0, mendungLokal = 0, jedaBentur = 0, kejut = 0, peringatan = false, raya = 0, diingatkan = false;

  function kamera(dt) {
    const p = hero.position, r = world.room;
    if (!main) { tur += dt; world.front.visible = true; const t = Math.sin(tur * .07) * .5 + .5; camera.position.set(.15 + Math.sin(tur * .11) * .35, 1.75, 4.2 - t * 5); camera.lookAt(-.1, 1.75, -16); cam.pos.copy(camera.position); cam.look.set(-.1, 1.7, -8); return; }
    const dalam = p.x < r.x1 + .12 && p.x > r.x0 && p.z > r.z0 && p.z < r.z1; world.front.visible = !dalam;
    const lawan = bicara.aktif && !bis && bicara.sorot && warga[bicara.sorot]?.object.visible && warga[bicara.sorot].position.distanceTo(p) < 9 ? warga[bicara.sorot] : null;
    let cepat = 9;
    const pg = tangkas.sudut ?? panggung.sudut(); if (pg) { want.set(...pg.dari); look.set(...pg.lihat); cepat = 12; }
    else if (menelepon.kini) { menelepon.kamera(want, look, dt); cepat = 4; }
    else if (ruangDi(p.x, p.z)) { const R = RUANG[ruangDi(p.x, p.z)], [X] = R.di, sempit = camera.aspect < 1.2 ? 1.5 : 0; const zona = R.orang && RUMAH_ORANG[ruangDi(p.x, p.z)], batas = zona?.zona[zona.kamar(p.x - X, p.z - R.di[1])]; want.set(batas ? X + THREE.MathUtils.clamp(p.x - X, ...batas) : X + THREE.MathUtils.clamp(p.x - X, .9, R.l - .9) * .75 + R.l * .125, 2.35, p.z + 3.1 + sempit); look.set(p.x, .95, p.z - .5); cam.yaw = 0; cepat = 5; }
    else if (dalam && !lawan) { want.set(1.15, 2.5, -25.55); look.set(-3.1, .85, -25.6); cam.yaw = Math.PI / 2; cepat = 5; }
    else if (lawan) { // over the player's shoulder
      const q = lawan.position; dir.set(q.x - p.x, 0, q.z - p.z); const d = Math.max(.4, dir.length()); dir.normalize(); const duduk = lawan.state === 'sitting';
      const muka = (duduk ? 1.16 : 1.5) * (lawan.look.height ?? 1); look.set(q.x, muka - .1, q.z);
      let sisi = .62; for (const c of [.62, -.62]) { want.set(p.x - dir.x * .75 - dir.z * c, 1.62, p.z - dir.z * .75 + dir.x * c); P.copy(want).sub(look); const l = P.length(); if (pandang(look, P.normalize(), l) >= l - .05) { sisi = c; break; } }
      want.set(p.x - dir.x * .75 - dir.z * sisi, 1.62, p.z - dir.z * .75 + dir.x * sisi); P.copy(want).sub(look); const l = P.length(); P.normalize(); want.copy(look).addScaledVector(P, Math.max(.9, Math.min(l, pandang(look, P, l) - .08))); cepat = 5;
    } else if (bis) {
      cam.bebas -= dt; if (cam.bebas < 0 && !jari) { const a = bis.c.h + Math.PI + (bis.tumpangan ? .3 : -.3) - cam.yaw; cam.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 1.2); }
      const naikan = cam.pitch + (bis.tumpangan ? .04 : .16); const dekatnya = bis.jenis === 'becak' ? [1.3, 2.4] : bis.jenis === 'angkot' ? [1.9, 5] : [2.6, 11], T = dekatnya[0], min4 = Math.min(4, dekatnya[1]); look.set(bis.c.x, T, bis.c.z); dir.set(Math.sin(cam.yaw) * Math.cos(naikan), Math.sin(naikan), Math.cos(cam.yaw) * Math.cos(naikan)); let r = min4; while (r < dekatnya[1] + cam.dist && !world.dekat(p.x + dir.x * r, p.z + dir.z * r).some((b) => b.h > 1.5 && T + dir.y * r < b.h + 1.8 && p.x + dir.x * r > b.x0 - .4 && p.x + dir.x * r < b.x1 + .4 && p.z + dir.z * r > b.z0 - .4 && p.z + dir.z * r < b.z1 + .4)) r += .4; cam.now = r < cam.now ? r : damp(cam.now, r, 2, dt); want.copy(look).addScaledVector(dir, Math.max(min4, cam.now)); cepat = 8;
    } else if (naik) { // di belakang motor, lebih jauh saat ngebut
      const gx = p.x - cam.dari.x, gz = p.z - cam.dari.z; if (gx * gx + gz * gz < 4) for (const v of [cam.pos, cam.look]) { v.x += gx; v.z += gz; }      // dibawa serta dulu, supaya jaraknya tidak maju mundur saat gambarnya tersendat
      cam.bebas -= dt; if (cam.bebas < 0 && !jari) { const a = motor.h + Math.PI - cam.yaw; cam.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 3.6); }
      kejut = Math.max(0, kejut - dt); look.set(p.x, motor.y + 1.5 + (motor.model.atas ?? 0) + Math.sin(kejut * 40) * kejut * .16, p.z); const naikan = cam.pitch + .06 - (motor.model.rendah ?? 0); dir.set(Math.sin(cam.yaw) * Math.cos(naikan), Math.sin(naikan), Math.cos(cam.yaw) * Math.cos(naikan));
      const bebas = pandang(look, dir, cam.dist + mundurKamera(motor.model) + Math.abs(motor.v) * .11) - .05; cam.now = bebas < cam.now ? bebas : damp(cam.now, bebas, 3, dt); want.copy(look).addScaledVector(dir, Math.max(.6, cam.now)); cepat = 20;
    } else {
      cam.bebas -= dt; const musuh = laga.kunci?.p.position, hadapi = musuh && hero.speed < 2.2;
      if (hadapi) { if (cam.bebas < 0 && !jari) { const a = Math.atan2(p.x - musuh.x, p.z - musuh.z) + .6 - cam.yaw; cam.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 2.6); } }      // mode bertarung: dari belakang bahu, lawannya ikut kelihatan
      else if (cam.bebas < 0 && hero.speed > .4 && !jari) { const a = hero.heading + Math.PI - cam.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(d) < 2.5) cam.yaw += d * Math.min(1, dt * 1.5); }
      look.set(p.x, Math.max(0, p.y) + (hero.state === 'sitting' ? 1.0 : 1.42), p.z); if (hadapi) { look.x += (musuh.x - p.x) * .35; look.z += (musuh.z - p.z) * .35; look.y -= .12; } dir.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch));
      const bebas = pandang(look, dir, cam.dist) - .05; cam.now = bebas < cam.now ? bebas : damp(cam.now, bebas, 3, dt); want.copy(look).addScaledVector(dir, Math.max(.5, cam.now)); cepat = 14;
    }
    cam.dari.copy(p); cam.pos.lerp(want, 1 - Math.exp(-cepat * dt)); cam.look.lerp(look, 1 - Math.exp(-cepat * dt));
    if (!Number.isFinite(cam.pos.x + cam.pos.y + cam.pos.z)) { cam.now = 2; cam.pos.copy(look).addScaledVector(dir, 2); cam.look.copy(look); }      // sekali bukan angka, seterusnya layarnya gelap
    camera.position.copy(cam.pos); camera.lookAt(cam.look);
    hero.object.visible = (!bis || !!bis.tampak) && cam.pos.distanceTo(P.set(p.x, Math.max(0, p.y) + 1.4, p.z)) > .45;
  }

  // drop the resolution if the machine cannot keep up
  let giliran = 0, pasangNanti = null, susulanSiap = false; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  function gambar(c, dt = .016) {
    const ngebut = main && naik ? THREE.MathUtils.smoothstep(Math.abs(motor.v), 5, 13) : 0;
    for (const k of kulitPemain) k.emissiveIntensity = malamKini * .09;
    dalam.gambar(diDalam && c === camera, () => lensa.gambar(scene, c, { dt, malam: malamKini, basah: jalan.basah.value, hujan: jalan.hujan.value, udara: adegan.latar ? null : world.langit.udara, laju: ngebut, pusat: ngebut ? hero.position : null, jari: naik ? jariTajam(motor.model) : 1, ...c === camera && adegan.lensa }));
  }
  const frame = (now) => {
    if (film.menyiapkan) { last = now; return; }      // kanvasnya dibiarkan: gambar terakhir tetap di belakang layar judul
    const mulaiKerja = performance.now(), dt = Math.max(0, Math.min((now - last) / 1000, .1)); last = now; pasangNanti?.(); step(dt); aturTajam(film.di !== 'panggung' && !!(adegan.latar || ruangan && !adegan.di)); renderer.shadowMap.needsUpdate = lensa.penuh || giliran++ % (HP || !lensa.tingkat ? 3 : 2) === 0; if (film.di === 'panggung') lensa.gambar(film.scene, film.camera, { dt, ...film.lensa }); else if (adegan.latar) lensa.gambar(adegan.latar.scene, camera, { dt, ...adegan.lensa }); else if (ruangan && !adegan.di) lensa.gambar(ruangan.scene, camera, { dt, malam: ruangan.malam(), basah: 0, hujan: 0 }); else gambar(camera, dt);      // bayangan cukup diperbarui tiap dua gambar, di HP tiap tiga
    if ((main || film.di) && document.visibilityState === 'visible') irama.catat(dt, (performance.now() - mulaiKerja) / 1000, !!film.di || !HP && !susulanSiap && now < 18e4); else irama.ulang();      // di laptop baru dinilai sesudah semua unduhan awal selesai: sendatan waktu memuat bukan ukuran kekuatannya
  };
  /** Foto permukaan jalan dan tembok, dipakai mulai tingkat Medium. Diunduh satu kali. */
  let foto = null; const pastikanFoto = () => foto ??= !location.protocol.startsWith('http') || navigator.connection?.saveData ? Promise.resolve() : pasangFoto((t) => unggah(renderer, [t]), siaga.gantiIsi).catch(console.warn);
  // siang hari lampu-lampunya dimatikan penuh; siapkan juga versi malamnya supaya sore nanti tidak tersendat
  world.semuaLampu(true); if (lensa.tingkat) { lensa.siap(); renderer.setRenderTarget(lensa.target); } renderer.compileAsync(scene, camera).catch(() => {}); renderer.setRenderTarget(null); world.semuaLampu(false);
  const bayanganDiam = pasangBayanganDiam(renderer, scene, world.langit.matahari);
  siaga = buatSiaga({ tingkatnya: () => (mutu === 'auto' ? NAMA[kelas] : mutu), renderer, scene, camera, lampu: { get nyala() { return world.lampuNyala; }, atur: world.semuaLampu }, kanvas(kerja, tingkat = lensa.tingkat) { const lama = renderer.getRenderTarget(); if (tingkat) { if (lensa.tingkat) lensa.siap(); renderer.setRenderTarget(lensa.target); } try { kerja(); } finally { renderer.setRenderTarget(lama); } } });
  dalam = buatDalam({ renderer, scene, camera, pusat: () => (adegan.di && adegan.pusat ? { x: adegan.pusat[0], z: adegan.pusat[2] } : hero.position), sasaran(kerja) { const lama = renderer.getRenderTarget(); if (lensa.tingkat) { lensa.siap(); renderer.setRenderTarget(lensa.target); } try { kerja(); } finally { renderer.setRenderTarget(lama); } } });
  // Otomatis: naik waktu pemain bebas di luar. Tingkat barunya disiapkan dulu sambil bermain, lalu dipasang sekaligus di awal satu gambar
  const bolehNaik = () => susulanSiap && main && !jeda && !sibuk && !adegan.di && !adegan.latar && !ruangan && !diDalam && !film.di && !kejar && !misi.kini && !laga.panas && !bicara.aktif && (!naik || Math.abs(motor.v) < 1);
  mulaiTangga = () => {
    pasangNanti = null; if (mutu !== 'auto') { tangga = null; return; }
    const ini = tangga = buatTangga({ awal: awalTangga, atas: ATAS, boleh: bolehNaik,
      simpan(d) { try { localStorage.setItem(SIMPAN_TANGGA, JSON.stringify(d)); } catch { /* private window */ } if (d.tingkat) pastikanFoto(); },
      async pindah(n) {
        const T = isiOtomatis(n), turun = n < kelas; if (T.lensa > 1 && !turun) await pastikanFoto();
        if (!await siaga.siapkanTingkat({ nama: NAMA[n], lensa, tingkat: T.lensa, andai: (bahan, kerja) => andaiPermukaan(T.permukaan, bahan, kerja) }) && !turun || ini !== tangga) return false;
        return new Promise((r) => { pasangNanti = () => { if (!turun && !bolehNaik()) return; pasangNanti = null; kelas = n; terapkanMutu(); r(true); }; });
      } });
  };
  gantiMutu = async (m) => {
    const T = isiMutu(m), K = tingkatKini(); if (m === mutu) { mutuDitunggu = null; return; } const ini = mutuDitunggu = {};
    if (T.permukaan !== K.permukaan || !T.lensa !== !K.lensa || T.lensa > K.lensa) try {
      if (T.permukaan) await pastikanFoto(); await siaga.siapkanTingkat({ nama: m === 'auto' ? 'low' : m, lensa, tingkat: T.lensa, sekaligus: HP ? 1 : 4, andai: (bahan, kerja) => andaiPermukaan(T.permukaan, bahan, kerja), batas: 60000, batal: () => mutuDitunggu !== ini });
    } catch (e) { console.warn('tingkat baru tidak sempat disiapkan:', e); }
    if (mutuDitunggu === ini) pasangNanti = () => { pasangNanti = null; if (mutuDitunggu !== ini) return; mutuDitunggu = null; aturMutu(m); };
  };
  mulaiTangga(); navigator.connection?.addEventListener?.('change', () => { if (halusSiap) siapkanRinci(); wajahHalus(); });
  irama = buatIrama({ kunci: true, bebas: !HP, awal: HP ? 60 : lajuAwal, pindah: catatTurun, ringankan, tajam: () => detail > 1.2, nilai: (u) => !!tangga?.nilai(u) }); let last = performance.now();
  renderer.setAnimationLoop((now) => { let kerja = 0; if (irama.giliran(now - last)) { const t = performance.now(); frame(now); kerja = performance.now() - t; } isiSela(film.menyiapkan ? 2 : film.di ? Math.min(5, Math.max(1.5, 1000 / irama.hz - kerja - 8)) : !main ? 11 : kerja ? Math.min(9, Math.max(3, 1000 / irama.hz - kerja - 5)) : 9); });      // sisa waktunya dipakai untuk memasukkan isi kota, lihat sela.js

  let d = bukaSimpanan(); if (d?.s?.versi !== VERSI) d = null; /* simpanan versi lama tidak cocok lagi */ tunggu.selesai(); $('#mulai').hidden = false; $('#muat-arsip').hidden = !arsip.ada(); penghitung.buka();
  const menuAwal = aturMenuAwal();
  if (d?.s) { const h = new Hari(d.s), besok = h.bisaLanjut(); if (!d.s.tamat || besok) { menuAwal.punya(besok ? `Lanjut ke hari ke-${hariTuju(h)}` : 'Lanjutkan', `${besok ? '' : `Hari ke-${h.s.hari}, jam ${h.jamTeks()}. `}Uang ${rp(h.s.uang)}`, h.s.hari); $('#lanjutkan').onclick = () => { startSound(); penghitung.mulai(); if (besok) { g = h; hariBerikut(); } else mulai(d); }; } }
  const putarFilm = (b, lagi) => async () => { startSound(); if (!lagi) penghitung.mulai(); const tulisan = b.querySelector('b'), kata = tulisan.textContent; b.disabled = true; tulisan.textContent = 'Menyiapkan…'; await film.siapkan(15000, Promise.race([siapkanRinci(), new Promise((r) => { setTimeout(r, 12000); })])); b.disabled = false; tulisan.textContent = kata; if ($('#judul').hidden) return film.batal(); $('#judul').hidden = true; film.putar(lagi?.()); }; $('#baru').onclick = putarFilm($('#baru')); $('#langsung').onclick = () => { startSound(); penghitung.mulai(); mulai(null, film.ingat()); };
  if (!d && bisaJemput(location.href)) { const b = $('#jemput'); b.hidden = false; b.onclick = () => { b.disabled = true; b.textContent = 'Mengambil simpanan…'; jemputSimpanan().then((ada) => { if (ada) return location.reload(); b.textContent = 'Tidak ada simpanan di alamat lama'; }).catch(() => { b.disabled = false; b.textContent = 'Belum berhasil. Izinkan jendela baru, lalu coba lagi'; }); }; }
  $('#tonton').hidden = !film.ingat(); $('#tonton').onclick = putarFilm($('#tonton'), film.ingat);
  // a new published version reloads the page: go straight back to where the player was
  window.claude?.hot?.snapshot(() => (main && g && !tiba ? data() : null)); if (panas?.s) mulai(panas);
  if (tingkatKini().permukaan) pastikanFoto(); saatNyata.push(() => { if (tingkatKini().permukaan && mutu !== 'auto') pastikanFoto(); });
  const susulan = [foto, rupaBaru().catch(console.warn), rinci.nyata && world.nyatakan(true, hangatkan).catch((e) => console.warn('gedung rinci tidak jadi:', e))]; if (!navigator.connection?.saveData) susulan.push(muatRumahGang(scene, renderer, world.rumahLama, hangatkan).then((r) => { rumahGang = r; }).catch((e) => console.warn('rumah gang lama dipakai:', e))); susulan.push(tanaman.then((t) => navigator.connection?.saveData || t?.susul()).catch((e) => console.warn('perabot lama dipakai:', e)), motorMenyusul().catch(console.warn)); unggahBenda(renderer, hero.object).then(() => siaga.hangatkan([hero.object])).then(() => siaga.hangatkan([scene])).then(() => (HP ? null : unggahBenda(renderer, scene))).then(() => Promise.all(susulan)).then(() => siaga.hangatkan([scene])).catch(console.warn).then(() => { susulanSiap = true; irama.ulang(); });      // siang dan malam, sebelum dan sesudah semua susulan datang
  sesudahSiap();
  window.game = { kap, medan, isiSela, bayanganDiam, hemat, kisah, lapakKaleng, kanal, dinas, get rumahGang() { return rumahGang; }, get tangga() { return tangga; }, get kelas() { return NAMA[kelas]; }, get susulanSiap() { return susulanSiap; }, get pasangNanti() { return pasangNanti; }, gerobak, milikKu, pustaka, penjagaTempat, gembok, maling, tangkas, tantangan, tantang, pintuJalan: PINTU_JALAN, salat, dalam, masukRumah, keluarRumah, otomatis, rahasia, jarakLapang: lapang, menelepon, panggung, atap, lompat, lewat, panjat, kursi: KURSI, cegat, tumpangan, pentas, kegiatan, satwa: hewan, hadir, naikkan, pagi: () => ajak(pagi(g)), petunjuk, teleponRumah, gambar, lensa, jalan, partikel, gedung, deret, adegan, film, kejarKoper, get tiba() { return tiba; }, jadwal, lokasi, rute, daftarPesanan, get korban() { return korban; }, get bis() { return bis; }, motorYanto, motorCuri, motorSewa, get motor() { return motor; }, get kejar() { return kejar; }, batalKejar() { kejar = null; }, mulaiKejar, laga, preman, misi, kejadian, radio, serang, ramai, naikMotor, turun, get naik() { return naik; }, get g() { return g; }, hero, warga, cam, world, step, renderer, scene, camera, keys, bicara, mulai, frame, get pilihan() { return pilihan; }, pakai, benda };
}

const gagal = (e) => { console.error(e); $('#muat').hidden = false; $('#muat').classList.add('gagal'); $('#muat p').textContent = 'Gang gagal dimuat. Coba muat ulang halaman, atau pakai browser yang mendukung WebGL.'; };
const hot = window.claude?.hot;
if (hot?.ready) hot.ready((d) => start(d).catch(gagal)); else start(hot?.data).catch(gagal);
