import { TextureLoader } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** GLB loader that reads pictures through <img>, because some hosts block fetch() on blob: addresses. */
export const glbLoader = () => new GLTFLoader().register((parser) => { parser.textureLoader = new TextureLoader(parser.options.manager); return { name: 'pictures-through-img' }; });
