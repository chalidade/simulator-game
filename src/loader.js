import { TextureLoader } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { alamat } from './perangkat.js';

/** GLB loader that reads pictures through <img>, because some hosts block fetch() on blob: addresses. */
export const glbLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register((parser) => { parser.textureLoader = new TextureLoader(parser.options.manager);
  const biasa = parser.loadImageSource; parser.loadImageSource = async function (i, loader) { const t = await biasa.call(this, i, loader), d = this.json.images[i]; if (t && d.bufferView !== undefined && typeof Blob === 'function') t.source.berkas ??= new Blob([await this.getDependency('bufferView', d.bufferView)], { type: d.mimeType }); return t; };      // isi aslinya disimpan (kecil, masih termampat), dibuka lagi oleh unggah.js tanpa menahan permainan
  // kaca dan stiker tembus pandang cukup digambar sekali; bawaannya dua kali, sisi belakang lalu depan. Badan tokoh (hantu) tetap dua kali
  return { name: 'pictures-through-img', async afterRoot({ scenes }) { for (const s of scenes) s.traverse((o) => { if (!o.isSkinnedMesh) for (const m of [o.material ?? []].flat()) if (m.transparent) m.forceSinglePass = true; }); } }; });

/** Isi satu berkas aset. Yang terbesar sudah mulai diunduh oleh index.html sebelum kode ini sampai. */
export async function ambil(berkas) {
  const awal = globalThis.UNDUH_AWAL?.[berkas]; if (awal) delete globalThis.UNDUH_AWAL[berkas];
  const r = await (awal ?? fetch(alamat(berkas))); if (!r.ok) throw new Error(`${berkas}: ${r.status}`); return r.arrayBuffer();
}
export const ambilGlb = async (berkas) => glbLoader().parseAsync(await ambil(berkas), '');
