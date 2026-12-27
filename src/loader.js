import { TextureLoader } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** GLB loader that reads pictures through <img>, because some hosts block fetch() on blob: addresses. */
export const glbLoader = () => new GLTFLoader().register((parser) => { parser.textureLoader = new TextureLoader(parser.options.manager); return { name: 'pictures-through-img' }; });

/** Isi berkas yang ditanam di halaman hasil build, atau null saat dijalankan dengan `npm run dev`. */
export async function tertanam(id) {
  const e = document.getElementById(id);
  if (!e) return null;
  const mampat = Uint8Array.from(atob(e.textContent.trim()), (c) => c.charCodeAt(0));
  return new Response(new Blob([mampat]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
