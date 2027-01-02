// Pembuka versi ThreeBlood: isi main.js bawaan ThreeBlood, tapi gambarnya dijalankan oleh pengukur yang sama dengan versi three.js.
import { FEATURES, featureBits, open } from './blood/app.js';
import { executor } from './blood/exec.js';
import { adapterRecord } from './blood/adapter.js';
import { assets } from './blood/assets/index.js';
import { ukur } from './ukur.js';

const U = new URLSearchParams(location.search), canvas = document.querySelector('canvas'), salah = document.querySelector('[role=alert]'), HP = matchMedia('(pointer: coarse)').matches; let device, adapter, berhenti = false;
const gagal = (e) => { berhenti = true; console.error(String(e), e?.stack); salah.textContent = e.message ?? String(e); parent !== window && parent.postMessage({ uji: 'blood', salah: salah.textContent }, '*'); };
async function buka() {
  adapter = U.get('webgl') === '1' ? null : await navigator.gpu?.requestAdapter().catch(() => null); device = await adapter?.requestDevice({ requiredFeatures: FEATURES.filter((n) => adapter.features.has(n)) }).catch(() => null);
  if (!device) { const { openWebGL2 } = await import('./blood/exec-webgl2.js'); ({ adapter, device } = await openWebGL2(canvas) ?? {}); } if (!device) throw new Error('Browser ini tidak punya WebGPU maupun WebGL 2.');
}
async function jalan() {
  await buka(); const pilihan = ((+U.get('ramai') || 0) + (HP ? 2 : 0)) * 100000;
  const app = await open(innerWidth + pilihan, innerHeight, 0, performance.now(), featureBits(device)); app.push(30, adapterRecord(adapter, device));
  const catat = (k, w, b) => { U.has('log') && console.log('masuk', k, w[0], w[1], w[2], w[3], k === 33 || k === 35 ? new TextDecoder().decode(new Uint8Array(w.buffer, 8)) : ''); app.push(k, w, b); }, muat = assets(catat, app.memory, device), exec = executor(device, canvas, app.memory, app.push, (t) => { console.warn(t); salah.textContent ||= t; }, undefined, muat.request); device.onuncapturederror = (e) => exec.fault(e.error); let ubah = false; addEventListener('resize', () => { ubah = true; }); addEventListener('pagehide', () => { berhenti = true; app.dispose(); exec.dispose(); device.destroy(); });
  const webgpu = !device.backend, gl = webgpu ? null : canvas.getContext('webgl2');
  const gambar = (t) => { if (berhenti) return; if (ubah) { app.resize(innerWidth, innerHeight); ubah = false; } try { exec.poll(); return exec.execute(app.frame(t * 1000)); } catch (e) { gagal(e); } };
  // muat dulu sampai kotanya tampak, supaya yang diukur bukan pemuatannya
  let n = 0; const perintah = GPURenderPassEncoderHitung(); for (let i = 0; i < 3000 && !berhenti; i++) { U.has('log') && (i < 12 || i % 20 === 0) && console.log('putaran', i, Math.round(performance.now()), perintah.n); perintah.n = 0; const w0 = performance.now(), w = gambar(-100 + i / 60); U.has('log') && i < 12 && console.log('kerja', performance.now() - w0, String(w)); if (w) await w; if (perintah.n > 20 && ++n > 3) break; await new Promise((r) => setTimeout(r, 16)); } perintah.lepas();
  ukur({ nama: 'blood', jalur: webgpu ? 'WebGPU' : 'WebGL 2', gambar, selesai: () => (webgpu ? device.queue.onSubmittedWorkDone() : gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))) });
}
function GPURenderPassEncoderHitung() { const h = { n: 0 }, l = []; for (const [P, k] of [[globalThis.GPURenderPassEncoder?.prototype, ['draw', 'drawIndexed', 'drawIndexedIndirect', 'drawIndirect']], [globalThis.GPURenderBundleEncoder?.prototype, ['draw', 'drawIndexed']], [globalThis.WebGL2RenderingContext?.prototype, ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']]]) for (const n of k) { const a = P?.[n]; if (!a) continue; P[n] = function (...v) { h.n++; return a.apply(this, v); }; l.push(() => { P[n] = a; }); } h.lepas = () => l.forEach((f) => f()); return h; }
jalan().catch(gagal);
