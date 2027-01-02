import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { HP } from './perangkat.js';

// Every NPC is the player's model with another face, build and outfit, so a new version of the
// character automatically improves everyone in the alley too. Lengths are metres in the rest pose.

const smooth = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });

function toTexture(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Cloth patterns, drawn on a 256 px tile. */
export const PATTERN = {
  bunga: (base, a, b) => tile((g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (const [x, y, r, c] of [[50, 60, 26, a], [180, 40, 20, b], [120, 150, 30, a], [220, 190, 24, b], [40, 210, 20, b]]) {
      g.fillStyle = c;
      for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 1.257) * r * .6, y + Math.sin(i * 1.257) * r * .6, r * .52, r * .36, i * 1.257, 0, 7); g.fill(); }
      g.fillStyle = '#f6d34c'; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill();
    }
  }),
  kotak: (base, a, b) => tile((g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = .6;
    for (const [p, w, c] of [[0, 60, a], [128, 60, a], [84, 10, b], [212, 10, b]]) { g.fillStyle = c; g.fillRect(p, 0, w, 256); g.fillRect(0, p, 256, w); }
  }),
};
function tile(draw) { const c = canvas(256); draw(c.getContext('2d')); return toTexture(c, true); }

/** Repaint the player's face: his brows go, new ones and age lines come in. */
function skinTexture(image, f) {
  const N = HP ? 512 : 1024, c = canvas(N), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, N, N);
  const k = N / 2048;
  const at = (x, y) => [Math.round((1960 - y / 2) * k), Math.round((760 + x / 2) * k)];
  const pick = (x, y) => { const [a, b] = at(x, y); const d = g.getImageData(a - 4, b - 4, 9, 9).data; let s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) s[j] += d[i + j]; return s.map((v) => Math.round(v / 81)); };
  const patches = [[430, 556, 105, 42, 480, 640], [770, 556, 105, 42, 720, 640], [600, 128, 60, 26, 600, 90]].map((p) => [...p, pick(p[4], p[5])]);
  // face coordinates: 1200 wide, y runs from the chin (0) up to the forehead (800)
  g.setTransform(0, .5 * k, -.5 * k, 0, 1960 * k, 760 * k);
  for (const [x, y, rx, ry, , , col] of patches) {
    g.save(); g.translate(x, y); g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, .55, 0, 0, 1.15);
    grad.addColorStop(0, `rgb(${col})`); grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad; g.fillRect(-1.3, -1.3, 2.6, 2.6); g.restore();
  }
  g.lineCap = 'round';
  const both = (draw) => { draw(); g.save(); g.translate(1200, 0); g.scale(-1, 1); draw(); g.restore(); };
  const line = (pts, w, col, a) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); g.globalAlpha = 1; };
  const [inner, mid, outer, w] = f.brow ?? [546, 566, 548, 9];
  both(() => { for (let i = 0; i < 16; i++) { const o = (i % 4) * w * .22 - w * .3; line([540 - i, inner + o, 450, mid + o, 375 + i * 1.5, outer + o * .5], w * .34, f.browColor ?? '#2a211c', .5); } });
  const ink = '#6b3f28';
  if (f.age) {
    both(() => {
      line([520, 325, 470, 260, 485, 175], 7, ink, .30 * f.age);
      line([415, 455, 455, 425, 510, 440], 5, ink, .28 * f.age);
      line([395, 480, 365, 482, 350, 470], 4, ink, .3 * f.age);
    });
    for (const y of [625, 655, 688]) line([470, y, 600, y + 14, 730, y], 4, ink, .24 * f.age);
  }
  if (f.lip) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; g.fillStyle = f.lip; g.beginPath(); g.ellipse(600, 200, 78, 58, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (f.stubble) for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 7, r = Math.sqrt(Math.random()), x = 600 + Math.cos(a) * r * 260, y = 165 + Math.sin(a) * r * 165;
    if (Math.hypot((x - 600) / 90, (y - 200) / 62) < 1) continue;
    g.globalAlpha = f.stubble * .5; g.fillStyle = '#2b2623'; g.fillRect(x, y, 2.6, 5);
  }
  g.globalAlpha = 1;
  return toTexture(c);
}

/** Weights of up to four bones for a point of loose clothing. */
const legs = (B) => (x, y) => {
  const down = smooth(1.0 - y, .04, .34) * .85, l = smooth(x, -.1, .1), knee = smooth(.62 - y, 0, .3) * .55 * Math.abs(2 * l - 1);
  return [[B.Hips, 1 - down], [B.LeftUpLeg, down * l * (1 - knee)], [B.RightUpLeg, down * (1 - l) * (1 - knee)], [l > .5 ? B.LeftLeg : B.RightLeg, down * knee * Math.max(l, 1 - l)]];
};
const headDrape = (B) => (x, y) => { const h = smooth(y, 1.47, 1.57), s = smooth(y, 1.36, 1.5) * (1 - h); return [[B.Head, h], [B.Neck, s * .5], [B.Spine2, 1 - h - s * .5]]; };
const onHead = (B) => () => [[B.Head, 1]];

/** A surface of rings around the body. rows: [y, radius x, radius z, centre z, half opening in front]. */
function shell(rows, columns, weigh, { folds = 0, foldCount = 14, uv = [6, 5], arc = 1, hem = 0 } = {}) {
  const pos = [], uvs = [], si = [], sw = [], idx = [];
  rows.forEach(([y, rx, rz, cz, open = 0], r) => {
    for (let c = 0; c <= columns; c++) {
      const u = c / columns, th = lerp(open, Math.PI * 2 - open, u) * arc + (arc < 1 ? -Math.PI * arc : 0);
      const wave = 1 + folds * (r / rows.length) * Math.sin(th * foldCount + r * .15);
      const x = Math.sin(th) * rx * wave, z = cz + Math.cos(th) * rz * wave, yy = y - hem * (r / rows.length) ** 4 * Math.cos(th) ** 2;
      pos.push(x, yy, z); uvs.push(u * uv[0], yy * uv[1]);
      const w = weigh(x, y); while (w.length < 4) w.push([0, 0]);
      const sum = w.reduce((s, q) => s + q[1], 0);
      for (const [b, v] of w) { si.push(b); sw.push(v / sum); }
      if (r && c) { const a = (r - 1) * (columns + 1) + c - 1, b2 = a + columns + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Give any plain geometry to one bone. */
function rigid(geo, bone) {
  const n = geo.attributes.position.count;
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4).map((_, i) => (i % 4 ? 0 : bone)), 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Float32Array(n * 4).map((_, i) => (i % 4 ? 0 : 1)), 4));
  return geo;
}

/**
 * Build an NPC from the player's loaded model.
 * @param gltf the parsed character.glb
 * @param look see LOOKS below
 */
/** Bentuk dan bahan asli pemain yang dipakai bersama semua warga buatan makePerson (mata, sepatu, bulu mata). Tidak boleh dibuang selama ada yang memakainya. */
export const milikBersama = new WeakSet();
export function makePerson(gltf, look) {
  if (!milikBersama.has(gltf.scene)) { milikBersama.add(gltf.scene); gltf.scene.traverse((o) => { if (o.isMesh) for (const q of [o.geometry, o.material].flat()) milikBersama.add(q); }); }
  const root = SkeletonUtils.clone(gltf.scene);
  const M = {}, sisa = { length: 0 };
  root.traverse((o) => { if (o.isMesh) (M[o.name] && !o.visible || !o.name ? sisa : M)[o.name || sisa.length++] = o; }); for (const o of Object.values(sisa)) o.isMesh && o.removeFromParent();      // helm dan rompi yang sudah dipasang di pemain tidak ikut disalin
  const skel = M.Body.skeleton;
  const B = Object.fromEntries(skel.bones.map((b, i) => [b.name, i]));
  const drop = (...n) => n.forEach((k) => { M[k]?.removeFromParent(); delete M[k]; });
  drop('Teeth', 'Tongue', 'Buckle');
  if (look.hair !== 'full') drop('Hair');
  if (look.hair === 'none') drop('HairCap');
  if (look.skirt) drop('Belt');

  const { wide = 0, belly = 0, face = {} } = look;
  const reshape = (m, body) => {
    const g = m.geometry = m.geometry.clone(), p = g.attributes.position = g.attributes.position.clone(), n = g.attributes.normal;
    const w = g.attributes.skinWeight, s = g.attributes.skinIndex;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y > 1.5 && Math.abs(x) < .16) {
        const cheek = smooth(y, 1.50, 1.56) * (1 - smooth(y, 1.62, 1.68)) * (face.cheek ?? 0);
        const jaw = (1 - smooth(y, 1.53, 1.59)) * smooth(y, 1.49, 1.52) * (face.jaw ?? 0);
        x *= 1 + cheek + jaw + (face.width ?? 0) * smooth(y, 1.5, 1.56);
        if (z > .1) z += (face.nose ?? 0) * smooth(z, .165, .19) * (Math.abs(x) < .03 ? 1 : 0);
        y += (face.chin ?? 0) * (1 - smooth(y, 1.51, 1.57)) * smooth(z, .06, .12);
      } else if (body) {
        let hand = 0;
        for (let k = 0; k < 4; k++) if (s.getComponent(i, k) >= B.LeftHand && !/Leg|Foot|Toe|Shoulder|Arm/.test(skel.bones[s.getComponent(i, k)].name)) hand += w.getComponent(i, k);
        const a = wide * (1 - hand) * (1 - smooth(y, 1.42, 1.5)) * smooth(y, .1, .3);
        x += n.getX(i) * a; z += n.getZ(i) * a;
        if (Math.abs(x) < .24 && z > 0) z += belly * smooth(y, .9, 1.04) * (1 - smooth(y, 1.12, 1.36)) * (1 - (x / .24) ** 2);
      }
      p.setXYZ(i, x, y, z);
    }
  };
  for (const n of ['Body', 'Eyes', 'Lashes', 'HairCap', 'Hair', 'Clothes', 'Cuffs', 'Cuff0', 'Cuff1', 'Belt']) if (M[n]) reshape(M[n], /Body|Clothes|Cuff|Belt/.test(n));

  // skin
  // Clones that keep the player's shader detail and share its textures. The new name tells the character code to leave them alone.
  const copy = (m) => Object.assign(m.clone(), { name: `${m.name} warga`, onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey });
  const skin = M.Body.material = copy(M.Body.material);
  skin.map = skinTexture(gltf.skinImage, face);
  skin.color.set(look.skin ?? '#ffffff');
  if (M.HairCap) { M.HairCap.material = copy(M.HairCap.material); if (look.hairColor) M.HairCap.material.color.setRGB(...look.hairColor); }

  // shirt and trousers share one mesh: split it so each gets its own colour
  const c = M.Clothes, g = c.geometry, p = g.attributes.position, ix = g.index.array, up = [], low = [];
  for (let i = 0; i < ix.length; i += 3) {
    const ys = [p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])];
    (Math.max(...ys) < .985 ? low : up).push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(look.skirt ? up : [...up, ...low]);
  g.clearGroups(); g.addGroup(0, up.length, 0); if (!look.skirt) g.addGroup(up.length, low.length, 1);
  const shirt = c.material.clone(); shirt.name = 'Baju warga';
  shirt.map = look.shirtMap ?? null; shirt.color.set(look.shirt ?? '#ffffff');
  if (shirt.map) { shirt.map = shirt.map.clone(); shirt.map.repeat.set(5, 5); }
  const pants = c.material.clone(); pants.name = 'Celana warga';
  pants.map = null; pants.color.set(look.pants ?? '#2b2d33');
  c.material = [shirt, pants];
  const cuff = new THREE.MeshStandardMaterial({ color: look.cuff ?? look.shirt ?? '#888', roughness: .9, side: THREE.DoubleSide });
  for (const n of ['Cuff0', 'Cuff1']) M[n].material = cuff;

  // long sleeves are painted on the forearms and slightly raised
  if (look.sleeve) {
    const bg = M.Body.geometry, bp = bg.attributes.position, bn = bg.attributes.normal, si = bg.attributes.skinIndex, sw = bg.attributes.skinWeight;
    const arm = new Set([B.LeftForeArm, B.RightForeArm, B.LeftArm, B.RightArm]);
    const on = new Uint8Array(bp.count);
    for (let i = 0; i < bp.count; i++) {
      let w = 0;
      for (let k = 0; k < 4; k++) if (arm.has(si.getComponent(i, k))) w += sw.getComponent(i, k);
      if (w > .55) { on[i] = 1; bp.setXYZ(i, bp.getX(i) + bn.getX(i) * .007, bp.getY(i) + bn.getY(i) * .007, bp.getZ(i) + bn.getZ(i) * .007); }
    }
    const a = [], b = [], bi = bg.index.array;
    for (let i = 0; i < bi.length; i += 3) (on[bi[i]] && on[bi[i + 1]] && on[bi[i + 2]] ? b : a).push(bi[i], bi[i + 1], bi[i + 2]);
    bg.setIndex([...a, ...b]); bg.clearGroups(); bg.addGroup(0, a.length, 0); bg.addGroup(a.length, b.length, 1);
    M.Body.material = [skin, new THREE.MeshStandardMaterial({ color: look.sleeve, roughness: .92 })];
    // glTF morphs still work: the index changed, the vertices did not
  }

  const wear = (geo, opt) => {
    const m = new THREE.SkinnedMesh(geo, opt.isMaterial ? opt : new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, ...opt }));
    m.bind(skel, M.Body.bindMatrix);
    M.Body.parent.add(m);
    return m;
  };

  if (look.skirt) {
    const s = look.skirt, L = s.bottom ?? .14, f = s.flare ?? .06, w = wide * .8, rows = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, y = lerp(1.03, L, t), hip = Math.sin(Math.min(1, t / .3) * Math.PI / 2);
      rows.push([y, .166 + w + hip * .034 + f * t, .128 + w + hip * .034 + (f + .03) * t + belly * .3, .008 + belly * .35 * (1 - t)]);
    }
    const map = s.map?.clone(); if (map) map.repeat.set(1, 1);
    wear(shell(rows, 56, legs(B), { folds: s.folds ?? .05, foldCount: 11 }), { color: s.color ?? '#fff', map: map ?? null });
  }
  if (look.apron) {
    const w = wide + .012, rows = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, y = lerp(1.24, .5, t); rows.push([y, .185 + w + .035 * smooth(t, .3, .8), .142 + w + belly * (1.15 - .6 * smooth(t, .3, 1)) + .05 * smooth(t, .3, .9), .012]); }
    const weigh = (x, y) => (y > 1.02 ? [[B.Spine1, smooth(y, 1.02, 1.2)], [B.Hips, 1 - smooth(y, 1.02, 1.2)]] : legs(B)(x, y));
    wear(shell(rows, 20, weigh, { arc: .34, uv: [1, 1] }), { color: look.apron });
  }
  if (look.hijab) {
    const h = look.hijab, w = face.width ?? 0, rows = [];
    // over the head: the opening follows an oval around the face
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, y = lerp(1.792, 1.27, t);
      const crown = Math.sqrt(Math.max(0, 1 - ((Math.max(y, 1.655) - 1.655) / .138) ** 2));
      const neck = smooth(y, 1.40, 1.60);
      let rx = (.108 + .02 * w) * crown, rz = .136 * crown, cz = .052;
      if (y < 1.62) {
        rx = lerp(.232 + wide, rx, neck); rz = lerp(.172 + wide, rz, neck); cz = lerp(.03, cz, neck);
      }
      const dy = (y - 1.622) / .098, open = Math.abs(dy) < 1 ? Math.asin(Math.min(1, .07 * (1 + w) * (1 - Math.abs(dy) ** 2.6) ** .5 / Math.max(rx, .01))) : 0;
      rows.push([y, Math.max(rx, .002), Math.max(rz, .002), cz, open]);
    }
    wear(shell(rows, 60, headDrape(B), { folds: .05, foldCount: 9, hem: .09 }), { color: h.color });
  }
  if (look.peci) {
    const rows = [[1.712, .104, .131, .047], [1.785, .099, .126, .042], [1.798, .094, .121, .042], [1.798, .004, .004, .042]];
    wear(shell(rows, 40, onHead(B)), { color: look.peci, roughness: .75 });
  }
  if (look.helmet) {
    const rows = [];
    for (let i = 0; i <= 18; i++) {
      const y = lerp(1.835, 1.555, i / 18), k = Math.sqrt(Math.max(0, 1 - (Math.abs(y - 1.68) / (y > 1.68 ? .156 : .27)) ** 2));
      rows.push([y, .134 * k + .001, .162 * k + .001, .046, y < 1.715 ? .78 : 0]);
    }
    wear(shell(rows, 48, onHead(B)), { color: look.helmet, roughness: .28 });
    wear(shell([[1.70, .137, .165, .046], [1.713, .137, .165, .046]].map((r) => r), 48, onHead(B)), { color: '#16181b', roughness: .4 });
    const visor = shell([[1.80, .125, .155, .056], [1.752, .143, .178, .056], [1.712, .146, .184, .056]], 26, onHead(B), { arc: .42 });
    wear(visor, { color: '#20262b', transparent: true, opacity: .55, roughness: .08 });
  }
  if (look.mask) {
    const rows = [[1.602, .062, .098, .085], [1.585, .073, .108, .083], [1.555, .071, .104, .082], [1.525, .058, .088, .08], [1.512, .045, .06, .08]];
    wear(shell(rows, 24, onHead(B), { arc: .5 }), { color: look.mask });
  }
  if (look.glasses) {
    const mat = new THREE.MeshStandardMaterial({ color: look.glasses.frame ?? '#1a1a1a', roughness: .35 });
    for (const s of [-1, 1]) {
      wear(rigid(new THREE.TorusGeometry(.0225, .0022, 8, 28).translate(s * .0335, 1.625, .181), B.Head), mat);
      wear(rigid(new THREE.BoxGeometry(.002, .004, .12).translate(s * .064, 1.63, .125), B.Head), mat);
      if (look.glasses.lens) wear(rigid(new THREE.CircleGeometry(.022, 24).translate(s * .0335, 1.625, .182), B.Head), { color: look.glasses.lens, roughness: .1, transparent: true, opacity: .88 });
    }
    wear(rigid(new THREE.BoxGeometry(.022, .003, .003).translate(0, 1.628, .182), B.Head), mat);
  }
  if (look.moustache) {
    for (const s of [-1, 1]) {
      const m = new THREE.SphereGeometry(1, 12, 8).scale(.021, .0075, .008).rotateZ(-s * .22).translate(s * .015, 1.5785, .1715);
      wear(rigid(m, B.Head), { color: look.moustache });
    }
  }
  if (look.lanyard) {
    wear(shell([[1.44, .075, .1, .03], [1.30, .05, .135, .03], [1.20, .012, .15, .02]], 24, () => [[B.Spine2, 1]], { arc: .5 }), { color: look.lanyard, transparent: true, opacity: .001 });
    wear(rigid(new THREE.BoxGeometry(.055, .08, .004).translate(0, 1.17, .163 + belly), B.Spine1), { color: '#f4f4f4' });
    for (const s of [-1, 1]) wear(rigid(new THREE.BoxGeometry(.007, .25, .003).rotateZ(-s * .28).rotateX(-.04).translate(s * .036, 1.32, .158 + belly), B.Spine1), { color: look.lanyard });
  }

  const person = new Character({ scene: root, animations: gltf.animations });
  const k = look.height ?? 1;
  root.scale.setScalar(k);
  person.look = look;
  return person;
}

/** Tempurung helm dan garis karetnya, dalam ukuran badan pemain. */
function bentukHelm(berat) {
  const helm = []; for (let i = 0; i <= 18; i++) { const y = lerp(1.845, 1.555, i / 18), k = Math.sqrt(Math.max(0, 1 - (Math.abs(y - 1.685) / (y > 1.685 ? .162 : .28)) ** 2)); helm.push([y, .142 * k + .001, .17 * k + .001, .04, y < 1.715 ? .8 : 0]); }
  return [shell(helm, 40, berat), shell([[1.70, .145, .173, .04], [1.713, .145, .173, .04]], 40, berat)];
}
/** Helm dan rompi ojol untuk pemain. isi: warna dan nama dari slot 'jaket-ojol' di sponsor.js. */
export function atributOjol(orang, isi) {
  let badan; orang.object.traverse((o) => { if (o.name === 'Body') badan = o; });
  const skel = badan.skeleton, B = Object.fromEntries(skel.bones.map((b, i) => [b.name, i])), grup = [];
  const pakai = (geo, opt) => { const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...opt })); m.bind(skel, badan.bindMatrix); m.frustumCulled = false; m.castShadow = true; badan.parent.add(m); grup.push(m); };
  bentukHelm(onHead(B)).forEach((g, i) => pakai(g, i ? { color: '#16181b', roughness: .4 } : { color: isi.warna, roughness: .28 }));
  const berat = (x, y) => { const a = smooth(y, 1.0, 1.12), b = smooth(y, 1.14, 1.28); return [[B.Hips, 1 - a], [B.Spine, a * (1 - b) * .5], [B.Spine1, a * (1 - b) * .5], [B.Spine2, a * b]]; };
  const rompi = []; for (let i = 0; i <= 14; i++) { const t = i / 14, y = lerp(1.47, .95, t), l = smooth(t, 0, .28); rompi.push([y, .105 + .09 * l, .1 + .052 * l, .01 + .012 * (1 - t), .12]); }
  const c = canvas(1024, 512), g = c.getContext('2d'); g.fillStyle = isi.warna; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#e9ecef'; g.fillRect(0, 392, 1024, 26); g.fillStyle = isi.tulisan; g.font = '700 74px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(isi.nama, 512, 250, 250);
  const geo = shell(rompi, 48, berat, { uv: [1, 1] }), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), (1.47 - uv.getY(i)) / .52); pakai(geo, { map: toTexture(c), roughness: .8 });
  return (tampak) => { for (const m of grup) m.visible = tampak; };
}

/** Pemakai kain tambahan di badan siapa saja yang bertulang sama. Mengembalikan [pakai, tulang, tampakkan]. */
function penjahit(orang) {
  let badan; orang.object.traverse((o) => { if (o.name === 'Body') badan = o; }); const skel = badan.skeleton, grup = [];
  const pakai = (geo, opt) => { const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85, ...opt })); m.bind(skel, badan.bindMatrix); m.frustumCulled = false; m.castShadow = true; badan.parent.add(m); grup.push(m); };
  return [pakai, Object.fromEntries(skel.bones.map((b, i) => [b.name, i])), (v) => { for (const m of grup) m.visible = v; }];
}
/** Toga wisuda: jubah, selempang, dan topi. selempang: warnanya. */
export function toga(orang, selempang = '#c8a02a') {
  const [pakai, B, tampak] = penjahit(orang), rows = [], K = '#1d1d24';
  const badan = (x, y) => { const a = smooth(y, .98, 1.12), b = smooth(y, 1.14, 1.3); return y < .98 ? legs(B)(x, y) : [[B.Hips, 1 - a], [B.Spine1, a * (1 - b)], [B.Spine2, a * b]]; };
  for (let i = 0; i <= 30; i++) { const t = i / 30, y = lerp(1.475, .3, t), l = smooth(t, 0, .13), k = smooth(t, .25, 1); rows.push([y, .1 + .1 * l + .06 * k, .098 + .062 * l + .06 * k, .012, .05 * (1 - l)]); }
  pakai(shell(rows, 52, badan, { folds: .05, foldCount: 12 }), { color: K });
  pakai(shell([[1.485, .085, .1, .02, .1], [1.43, .172, .142, .02, .16], [1.36, .206, .166, .02, .3]], 40, badan), { color: selempang });
  for (const s of [-1, 1]) pakai(rigid(new THREE.BoxGeometry(.055, .34, .006).rotateX(-.05).rotateZ(-s * .05).translate(s * .062, 1.2, .172), B.Spine1), { color: selempang });
  pakai(shell([[1.70, .112, .14, .045], [1.765, .105, .133, .04], [1.8, .09, .115, .04]], 32, onHead(B)), { color: K });
  pakai(rigid(new THREE.BoxGeometry(.29, .012, .29).rotateY(Math.PI / 4).translate(0, 1.808, .035), B.Head), { color: K });
  pakai(rigid(new THREE.CylinderGeometry(.004, .004, .13, 6).translate(.15, 1.745, .1), B.Head), { color: selempang });
  return tampak;
}
/** Rompi juru angkut dengan logo bibir tersenyum di punggung. */
export function rompiJuru(orang, warna, lukis) {
  const [pakai, B, tampak] = penjahit(orang), rows = [], c = canvas(1024, 512), g = c.getContext('2d');
  const berat = (x, y) => { const a = smooth(y, 1.0, 1.12), b = smooth(y, 1.14, 1.28); return [[B.Hips, 1 - a], [B.Spine1, a * (1 - b)], [B.Spine2, a * b]]; };
  for (let i = 0; i <= 14; i++) { const t = i / 14, l = smooth(t, 0, .28); rows.push([lerp(1.47, .93, t), .112 + .09 * l, .106 + .056 * l, .01 + .012 * (1 - t), .16]); }
  g.fillStyle = warna; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#e9ecef'; g.fillRect(0, 400, 1024, 24); lukis(g, 512, 210);
  const geo = shell(rows, 48, berat, { uv: [1, 1] }), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), (1.47 - uv.getY(i)) / .54); pakai(geo, { map: toTexture(c) });
  return tampak;
}

const Q = new THREE.Quaternion(), P = new THREE.Quaternion(), D = new THREE.Vector3(), R = new THREE.Vector3();

/** Turn a bone so that it points along `dir`, given in the character's own space (z forward). k: 0 leaves the clip alone, 1 follows the pose. */
function point(person, bone, child, dir, k = 1) {
  const b = person.bones[bone], lama = k < 1 ? b.quaternion.clone() : null;
  R.copy(person.bones[child].position).normalize();          // rest axes line up with the character's
  Q.setFromUnitVectors(R, D.set(...dir).normalize());
  P.identity();
  for (let o = b.parent; o && o !== person.object; o = o.parent) P.premultiply(o.quaternion);
  b.quaternion.copy(P.invert().multiply(Q)); if (lama) b.quaternion.copy(lama.slerp(b.quaternion, k));
  b.updateMatrixWorld(true);
}

export { point as arahkan };

const POSES = {
  // bergantung di tepi: kedua tangan lurus ke atas, kaki menjuntai
  gantung: [['Arm', 'ForeArm', [.14, 1, .2]], ['ForeArm', 'Hand', [-.04, 1, .16]], ['UpLeg', 'Leg', [.05, -1, .14]], ['Leg', 'Foot', [.02, -1, -.34]]],
  // menarik badan: satu lutut naik ke atas tepi, kaki lainnya masih di bawah
  naikLutut: [['UpLeg', 'Leg', [.16, -.3, .95], 'Left'], ['Leg', 'Foot', [-.02, -1, -.1], 'Left'], ['UpLeg', 'Leg', [.05, -1, .22], 'Right'], ['Leg', 'Foot', [.02, -.85, -.6], 'Right']],
  // hold a load in front of the chest with both hands
  bawa: [['Arm', 'ForeArm', [.34, -1, .16]], ['ForeArm', 'Hand', [-.32, .16, 1]]],
  // look at a phone in the right hand
  ponsel: [['Arm', 'ForeArm', [.16, -1, .22], 'Right'], ['ForeArm', 'Hand', [-.42, .62, 1], 'Right']],
  // mengangkat ponsel setinggi mata untuk merekam
  rekam: [['Arm', 'ForeArm', [.3, -.45, .85], 'Right'], ['ForeArm', 'Hand', [-.45, 1, .35], 'Right']],
  // satu tangan di depan mulut waktu batuk; karung di pundak kanan; lengan terulur ke meja
  batuk: [['Arm', 'ForeArm', [.1, -.75, .7], 'Right'], ['ForeArm', 'Hand', [-.42, 1, .22], 'Right']],
  panggul: [['Arm', 'ForeArm', [.75, .12, .75], 'Right'], ['ForeArm', 'Hand', [-.05, 1, -.25], 'Right']],
  ulur: [['Arm', 'ForeArm', [.05, -.75, .75], 'Right'], ['ForeArm', 'Hand', [-.15, -.12, 1], 'Right']],
  // dua tangan mendorong sesuatu di atas meja; tangan di dada; mengusap mata; merapikan kerah orang di depannya; tangan bertumpu di pinggir bak
  dorong: [['Arm', 'ForeArm', [.14, -.8, .72]], ['ForeArm', 'Hand', [-.26, -.02, 1]]],
  dada: [['Arm', 'ForeArm', [.28, -1, .42], 'Right'], ['ForeArm', 'Hand', [-.72, .52, .5], 'Right']],
  usap: [['Arm', 'ForeArm', [.22, -.5, .85], 'Right'], ['ForeArm', 'Hand', [-.32, 1, -.12], 'Right']],
  kerah: [['Arm', 'ForeArm', [.16, -.45, .9]], ['ForeArm', 'Hand', [-.14, .34, 1]]],
  tumpu: [['Arm', 'ForeArm', [.3, -1, .4], 'Left'], ['ForeArm', 'Hand', [-.05, -.85, 1], 'Left']],
  // dua tangan di mata kaki, dipakai bersama `bungkuk`
  ikatan: [['Arm', 'ForeArm', [.2, -.75, .75]], ['ForeArm', 'Hand', [-.42, -1, .22]]],
  tarik: [['Arm', 'ForeArm', [.22, -1, -.35], 'Right'], ['ForeArm', 'Hand', [.05, -1, -.3], 'Right']],
  // telentang di kasur: kaki lurus, tangan di samping badan (kepalanya di belakang arah hadap)
  baring: [['UpLeg', 'Leg', [.1, .02, 1]], ['Leg', 'Foot', [.04, -.03, 1]], ['Arm', 'ForeArm', [.42, .02, 1]], ['ForeArm', 'Hand', [-.1, .06, 1]]],
  // sama, di bangku yang sempit: lengannya rapat ke badan
  baringSempit: [['UpLeg', 'Leg', [.06, .02, 1]], ['Leg', 'Foot', [.04, -.03, 1]], ['Arm', 'ForeArm', [.2, -.04, 1]], ['ForeArm', 'Hand', [-.12, .07, 1]]],
  // ditangkap dan dikepung: dua tangan di belakang badan; dua tangan terangkat; dua lengan melindungi kepala
  borgol: [['Arm', 'ForeArm', [.16, -1, -.42]], ['ForeArm', 'Hand', [-.8, -.62, -.12]]],
  angkatTangan: [['Arm', 'ForeArm', [.8, .05, .2]], ['ForeArm', 'Hand', [-.05, 1, .12]]],
  lindung: [['Arm', 'ForeArm', [.3, -.05, 1]], ['ForeArm', 'Hand', [-.7, 1, -.25]]],
  // hold a note book against the body
  buku: [['Arm', 'ForeArm', [.2, -1, .1], 'Left'], ['ForeArm', 'Hand', [-.55, .28, .8], 'Left']],
};

const S0 = new THREE.Vector3(), E0 = new THREE.Vector3(), H0 = new THREE.Vector3(), A0 = new THREE.Vector3();
/** Tempatkan pergelangan tangan di satu titik di ruang orangnya. siku: arah siku menekuk. Yang terlalu jauh dijangkau sejauh lengannya. Untuk kaki: tulang paha, betis, dan tapaknya, dan arah lututnya. */
export function raih(person, sisi, titik, siku = [sisi === 'Right' ? -.5 : .5, -1, -.35], [pangkal, tengah, ujungnya] = ['Arm', 'ForeArm', 'Hand']) {
  siapkan(person); const B = person.bones; person.object.updateMatrixWorld(true); const di = (n, v) => person.object.worldToLocal(B[sisi + n].getWorldPosition(v));
  di(pangkal, S0); di(tengah, E0); di(ujungnya, H0); const a = E0.distanceTo(S0), b = H0.distanceTo(E0); A0.set(...titik).sub(S0); const d = Math.min(A0.length(), (a + b) * .985); A0.normalize();
  E0.set(...siku); E0.addScaledVector(A0, -E0.dot(A0)).normalize(); const m = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), n = Math.sqrt(1 - m * m), arah = [0, 1, 2].map((q) => A0.getComponent(q) * m + E0.getComponent(q) * n), ujung = [0, 1, 2].map((q) => A0.getComponent(q) * d - arah[q] * a);
  point(person, sisi + pangkal, sisi + tengah, arah); point(person, sisi + tengah, sisi + ujungnya, ujung);
}

const PAHA = new THREE.Vector3(), LUTUT = new THREE.Vector3();
/** Tangan orang yang duduk diletakkan di pahanya sendiri, diukur dari tulang kakinya, jadi pas untuk badan setinggi apa pun. rapat: 1 di atas paha masing-masing, 0 bertumpuk di tengah. */
export function pangku(person, sisi, rapat = .75, maju = .6, naik = .085) {
  siapkan(person); const B = person.bones, s = sisi === 'Right' ? -1 : 1; person.object.updateMatrixWorld(true); person.object.worldToLocal(B[`${sisi}UpLeg`].getWorldPosition(PAHA)); person.object.worldToLocal(B[`${sisi}Leg`].getWorldPosition(LUTUT)); PAHA.lerp(LUTUT, maju);
  raih(person, sisi, [PAHA.x * rapat, PAHA.y + naik + (rapat < .4 && s < 0 ? .03 : 0), PAHA.z - .05], [s * .7, -.6, -.5]); genggam(person, sisi, [-s * (rapat < .4 ? 1.1 : .3), -.12, 1], [0, -1, 0], [.14, .24, .2, .12]);
}

const SIKU = new THREE.Quaternion(), INDUK = new THREE.Quaternion(), H1 = new THREE.Vector3();
/** Pengendara motor: sikunya turun ke samping badan, bukan terbuka ke luar. Letak dan arah tangannya di setang tidak berubah. */
export function sikuTurun(person) {
  siapkan(person);
  for (const [sisi, a] of [['Left', 1], ['Right', -1]]) { const h = person.bones[`${sisi}Hand`]; person.object.updateMatrixWorld(true); h.getWorldQuaternion(SIKU); person.object.worldToLocal(h.getWorldPosition(H1)); raih(person, sisi, H1.toArray(), [a * .16, -1, -.3]); h.quaternion.copy(h.parent.getWorldQuaternion(INDUK).invert().multiply(SIKU)); h.updateMatrixWorld(true); }
}

const GA = new THREE.Matrix4(), GB = new THREE.Matrix4(), U0 = new THREE.Vector3(), N0 = new THREE.Vector3(), W0 = new THREE.Vector3();
/** Bagian putaran telapak yang diambil lengan bawah. Kalau semuanya di pergelangan, kulitnya terpilin dan tangannya tampak patah. */
const PILIN = .6, putaran = (q, v) => { const t = 2 * Math.atan2(q.x * v.x + q.y * v.y + q.z * v.z, q.w); return t > Math.PI ? t - 2 * Math.PI : t < -Math.PI ? t + 2 * Math.PI : t; };
function pilinLengan(person, sisi) {
  const lengan = person.bones[`${sisi}ForeArm`], tangan = person.bones[`${sisi}Hand`], lama = (person.pilin ??= {})[sisi], sumbu = tangan.position.clone().normalize();
  if (lama && lengan.quaternion.equals(lama.hasil)) { tangan.quaternion.premultiply(lama.putar); lengan.quaternion.copy(lama.asal); }      // tidak ada yang menggerakkan lengannya sejak gambar tadi
  const asal = lengan.quaternion.clone(), putar = new THREE.Quaternion().setFromAxisAngle(sumbu, putaran(tangan.quaternion, sumbu) * PILIN);
  lengan.quaternion.multiply(putar); tangan.quaternion.premultiply(putar.clone().invert()); person.pilin[sisi] = { asal, putar, hasil: lengan.quaternion.clone() }; lengan.updateMatrixWorld(true);
}
/**
 * Putar telapak tangan dan tekuk jarinya, sesudah lengannya ditempatkan oleh `pose`.
 * jari: arah jari; telapak: arah muka telapak, dua-duanya di ruang orangnya; lentur: tekukan tiap ruas dalam radian, ibu jari paling akhir.
 */
export function genggam(person, sisi, jari, telapak, lentur, rapat = 0) {
  const B = person.bones, t = `${sisi}Hand`, b = B[t], s = sisi === 'Right' ? 1 : -1;
  U0.copy(B[`${t}Middle1`].position).normalize(); W0.copy(B[`${t}Index1`].position).sub(B[`${t}Pinky1`].position); N0.crossVectors(W0, U0).multiplyScalar(s).normalize(); GA.makeBasis(U0, N0, W0.crossVectors(U0, N0)); const sumbu = W0.clone();
  U0.set(...jari).normalize(); N0.set(...telapak); N0.addScaledVector(U0, -N0.dot(U0)).normalize(); GB.makeBasis(U0, N0, W0.crossVectors(U0, N0)); Q.setFromRotationMatrix(GB.multiply(GA.transpose()));
  P.identity(); for (let o = b.parent; o && o !== person.object; o = o.parent) P.premultiply(o.quaternion); b.quaternion.copy(P.invert().multiply(Q)); pilinLengan(person, sisi);
  for (const n of ['Index', 'Middle', 'Ring', 'Pinky']) { lentur.slice(0, 3).forEach((a, i) => B[`${t}${n}${i + 1}`]?.quaternion.setFromAxisAngle(sumbu, a)); if (rapat) { const arah = B[`${t}${n}2`].position.clone().normalize(), lurus = B[`${t}Middle2`].position.clone().normalize(); B[`${t}${n}1`].quaternion.multiply(Q.setFromUnitVectors(arah, lurus.lerp(arah, 1 - rapat).normalize())); } }
  if (lentur[3] !== undefined) for (let i = 1; i < 3; i++) B[`${t}Thumb${i}`]?.quaternion.setFromAxisAngle(sumbu, lentur[3]);
  b.updateMatrixWorld(true);
}
/** Bungkukkan badan ke depan sesudah animasinya jalan: k 0 tegak, 1 tangan sampai ke mata kaki. */
export function bungkuk(person, k) {
  // tulang yang tidak digerakkan animasi tidak kembali sendiri, jadi bungkukan sebelumnya dilepas dulu
  for (const [b, asal, hasil] of person.tekuk ?? []) if (Math.abs(b.quaternion.dot(hasil)) > .999999) b.quaternion.copy(asal); person.tekuk = null;
  if (k <= 0) return; siapkan(person); const B = person.bones, rantai = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head'].filter((n) => B[n]); const awal = rantai.map((n) => [B[n], B[n].quaternion.clone()]);
  for (let i = 0; i + 1 < rantai.length; i++) { const a = [.62, .95, 1.15, 1.0][i]; point(person, rantai[i], rantai[i + 1], [0, Math.cos(a), Math.sin(a)], k); }
  person.tekuk = awal.map(([b, q]) => [b, q, b.quaternion.clone()]);
}

/** Condongkan badan ke depan sekian radian dari pinggang, kepalanya tetap agak tegak. Panggil dengan 0 sebelum animasinya jalan supaya tidak menumpuk. */
export function condongkan(person, rad) {
  siapkan(person); for (const [b, q] of person.condongnya ?? []) b.quaternion.copy(q); person.condongnya = null; if (!rad) return; person.condongnya = [];
  for (const [n, a] of [['Spine', rad], ['Head', -rad * .45]]) { const b = person.bones[n]; person.condongnya.push([b, b.quaternion.clone()]); P.identity(); for (let o = b.parent; o && o !== person.object; o = o.parent) P.premultiply(o.quaternion); Q.setFromAxisAngle(D.set(1, 0, 0), a); b.quaternion.premultiply(Q.multiply(P)).premultiply(P.clone().invert()); b.updateMatrixWorld(true); }
}

/** Letakkan benda pipih di telapak, mukanya menghadap pemegangnya: tegak searah jari, atau diputar `miring` radian dari situ. */
export function pegangPipih(person, sisi, benda, tebal = .02, naik = .1, miring = 0) {
  const b = person.bones[`${sisi}Hand`], m = person.bones[`${sisi}HandMiddle1`], i = person.bones[`${sisi}HandIndex1`], k = person.bones[`${sisi}HandPinky1`]; person.object.updateMatrixWorld(true);
  const di = (o, v) => person.object.worldToLocal(o.getWorldPosition(v)); di(b, U0); di(m, N0); const pusat = N0.clone(); N0.sub(U0).normalize(); di(i, W0); di(k, U0); W0.sub(U0); const muka = new THREE.Vector3().crossVectors(W0, N0).multiplyScalar(sisi === 'Right' ? 1 : -1).normalize();
  di(b, U0); benda.position.copy(U0).addScaledVector(N0, naik).addScaledVector(muka, tebal); benda.quaternion.setFromRotationMatrix(GB.makeBasis(W0.crossVectors(N0, muka), N0, muka)); if (miring) benda.rotateZ(miring);
}

// Gerak tambahan di atas klip: [tulang, anak, arah awal, arah di puncak, sisi].
const LAGA = {
  siaga: [['Arm', 'ForeArm', [.3, -1, .35], [.3, -1, .35]], ['ForeArm', 'Hand', [-.3, .75, .8], [-.3, .75, .8]]],
  // tangkis: dari siaga (k 0) ke kedua lengan di depan wajah (k 1); ancang: siku kanan ditarik ke belakang sebelum memukul
  tangkis: [['Arm', 'ForeArm', [.3, -1, .35], [.12, -.45, .8]], ['ForeArm', 'Hand', [-.3, .75, .8], [-.28, 1, .12]]],
  ancang: [['Arm', 'ForeArm', [.3, -1, .35], [.45, -.75, -.55], 'Right'], ['ForeArm', 'Hand', [-.3, .75, .8], [-.15, .7, .75], 'Right'], ['Arm', 'ForeArm', [.3, -1, .35], [.2, -.7, .7], 'Left'], ['ForeArm', 'Hand', [-.3, .75, .8], [-.3, .9, .5], 'Left']],
  kena: [['Arm', 'ForeArm', [.2, -1, .05], [.75, -.5, .6]], ['ForeArm', 'Hand', [.05, -1, .2], [.2, .5, 1]]],      // untuk yang sedang duduk
};
/** k: 0 di awal gerak, 1 di puncaknya. bobot: 0 klipnya saja, 1 sepenuhnya gerak ini. */
export function gerakLaga(person, name, k, bobot = 1) {
  siapkan(person);
  for (const [bone, child, a, b, only] of LAGA[name]) for (const s of only ? [only] : ['Left', 'Right']) { const e = s === 'Left' ? 1 : -1; point(person, s + bone, s + child, [e * lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], bobot); }
}
/** Tulang milik orangnya sendiri. Kalau dia sedang menggendong orang, tulang yang digendong tidak ikut terambil. */
const siapkan = (person) => { if (!person.bones) { person.bones = {}; person.object.traverse((o) => { if (o.isBone) person.bones[o.name] ??= o; }); } };

/** Overlay an arm pose after the animation ran. Call once per frame, after `update`. k: how far the arm has moved into the pose. */
export function pose(person, name, k = 1) {
  if (!name || k <= 0) return;
  siapkan(person);
  for (const [bone, child, dir, only] of POSES[name]) for (const s of only ? [only] : ['Left', 'Right']) {
    point(person, s + bone, s + child, [s === 'Left' ? dir[0] : -dir[0], dir[1], dir[2]], k);
  }
}

export const LOOKS = {
  tini: {
    height: .925, wide: .022, belly: .05, skin: '#ecd2bf', hair: 'none',
    face: { cheek: .14, jaw: .12, width: .05, brow: [548, 572, 556, 6], browColor: '#3b2a22', age: .9, lip: '#d98a86' },
    hijab: { color: '#b3264a' }, shirtMap: 'bunga:#1f5f6b:#f0a63c:#e9e2cf', shirt: '#ffffff', cuff: '#1f5f6b', sleeve: '#1f5f6b',
    skirt: { map: 'bunga:#1f5f6b:#f0a63c:#e9e2cf', flare: .05 }, apron: '#f1c232',
  },
  ida: {
    height: .945, wide: .004, belly: .01, skin: '#f6e2d3', hair: 'none',
    face: { cheek: .02, jaw: -.06, width: .01, chin: -.004, brow: [540, 578, 552, 6], browColor: '#2b1d18', age: .8, lip: '#cf5f66' },
    hijab: { color: '#6b5aa8' }, shirt: '#8c7cc4', cuff: '#8c7cc4', sleeve: '#8c7cc4',
    skirt: { color: '#574a8c', flare: .05 }, glasses: { frame: '#5a1f2b' },
  },
  yanto: {
    height: .985, wide: .012, belly: .03, skin: '#d6b49c', hair: 'cap',
    face: { cheek: .07, jaw: .10, width: .03, brow: [548, 562, 546, 13], age: .5, stubble: .7 },
    helmet: '#f07a13', shirt: '#f07a13', cuff: '#22262b', sleeve: '#22262b', pants: '#30343b',
  },
  kakek: {
    height: .93, wide: -.004, skin: '#ccab95', hair: 'cap', hairColor: [4.5, 4.5, 4.6],
    face: { cheek: -.07, jaw: -.05, width: -.02, brow: [546, 562, 544, 11], browColor: '#d9d6d0', age: 1.5 },
    peci: '#17171b', moustache: '#e8e5df', shirt: '#eeeae0', cuff: '#eeeae0', skirt: { map: 'kotak:#5a2230:#1f3d3a:#e4d9b8', flare: .015, folds: .02 },
  },
  rompal: {
    height: 1.05, wide: .026, belly: .035, skin: '#c9a48c', hair: 'cap',
    face: { cheek: .10, jaw: .22, width: .06, brow: [540, 556, 556, 16], age: .7, stubble: 1 },
    moustache: '#1c1715', shirtMap: 'bunga:#1b1b22:#c9302c:#e8b23a', shirt: '#ffffff', cuff: '#1b1b22', pants: '#4a4034',
  },
  pelamar: {
    height: .97, skin: '#ead0be', hair: 'full', face: { cheek: .04, brow: [546, 566, 552, 9] },
    shirt: '#f4f4f1', cuff: '#f4f4f1', pants: '#1d1f24', mask: '#8fc3da',
  },
  kantoran: {
    height: .99, wide: .006, skin: '#f8e8dc', hair: 'cap', face: { jaw: .05, brow: [548, 562, 550, 10] },
    shirt: '#7fa6c9', cuff: '#7fa6c9', pants: '#3a3630', lanyard: '#1762a8', glasses: { frame: '#222' },
  },
};
/** Warga kota: jadi penumpang ojol, dan juga cetakan untuk orang yang lewat. */
export const LOOKS_KOTA = {
  sinta: {
    height: .93, wide: -.002, skin: '#f3dccb', hair: 'none', face: { cheek: .05, jaw: -.08, brow: [544, 576, 554, 6], browColor: '#2b1d18', lip: '#d0646a' },
    hijab: { color: '#e7b7bd' }, shirt: '#f4ead8', cuff: '#f4ead8', sleeve: '#f4ead8', pants: '#33506b',
  },
  wati: {
    height: .92, wide: .02, belly: .035, skin: '#dcbba4', hair: 'none', face: { cheek: .12, jaw: .08, width: .04, brow: [546, 570, 554, 6], browColor: '#3b2a22', age: .8, lip: '#c9726e' },
    hijab: { color: '#2f7d76' }, shirtMap: 'bunga:#7a2f4d:#ffc914:#f3d9c9', shirt: '#ffffff', cuff: '#7a2f4d', sleeve: '#7a2f4d', skirt: { color: '#4a2238', flare: .05 },
  },
  slamet: {
    height: .96, wide: .02, belly: .05, skin: '#c79f86', hair: 'cap', face: { cheek: .06, jaw: .1, width: .03, brow: [546, 562, 548, 12], age: 1, stubble: .5 },
    peci: '#17171b', moustache: '#1c1715', shirtMap: 'kotak:#c8d7c0:#4f7d5a:#2b4d3a', shirt: '#ffffff', cuff: '#c8d7c0', pants: '#4a4034',
  },
  raka: { height: 1.0, wide: .002, skin: '#d9b59b', hair: 'cap', face: { jaw: .04, brow: [548, 564, 550, 11] }, shirt: '#e0a02a', cuff: '#e0a02a', pants: '#2b2d33' },
  codet: {
    height: 1.04, wide: .03, belly: .03, skin: '#b88d72', hair: 'cap', face: { cheek: .06, jaw: .2, width: .05, brow: [540, 554, 556, 17], age: .4, stubble: 1 },
    moustache: '#16110f', shirt: '#1c1c20', cuff: '#1c1c20', pants: '#3a4356',
  },
  gondrong: { height: 1.0, wide: .01, skin: '#c49a7e', hair: 'full', face: { jaw: .1, brow: [542, 556, 552, 14], stubble: .8 }, shirt: '#6d1f24', cuff: '#6d1f24', pants: '#23252b' },
  pengendara: { height: .98, wide: .008, skin: '#d6b49c', hair: 'cap', face: {}, helmet: '#e9e9e4', shirt: '#33506b', cuff: '#22262b', sleeve: '#33506b', pants: '#2b2d33' },
};
/** Orang di video pembuka, lihat pembuka.js. */
export const LOOKS_PEMBUKA = {
  ibu: { height: .925, wide: .012, belly: .025, skin: '#dcbba4', hair: 'none', face: { cheek: .04, jaw: .02, width: .02, brow: [546, 566, 550, 6], browColor: '#4a3a30', age: 1, lip: '#c9726e' }, hijab: { color: '#7d8fa6' }, shirtMap: 'bunga:#5d4a6b:#e8c7a0:#d9e2ec', shirt: '#ffffff', cuff: '#5d4a6b', sleeve: '#5d4a6b', skirt: { color: '#3d3448', flare: .05 } },
  sari: { height: .85, wide: -.012, skin: '#e6c6ae', hair: 'none', face: { cheek: .05, jaw: -.1, width: -.01, chin: .006, brow: [546, 574, 556, 5], browColor: '#2b1d18', lip: '#d87f7c' }, hijab: { color: '#ffffff' }, shirt: '#e8b13a', cuff: '#e8b13a', sleeve: '#e8b13a', skirt: { color: '#5a6f9c', flare: .06 } },
  bapak: { height: .97, wide: .02, belly: .045, skin: '#c79f86', hair: 'cap', face: { cheek: .06, jaw: .12, width: .03, brow: [546, 562, 548, 12], age: 1 }, moustache: '#5b5654', glasses: { frame: '#2a2420' }, shirtMap: 'kotak:#d8cdb8:#8a6a3f:#4a3a2a', shirt: '#ffffff', cuff: '#d8cdb8', pants: '#3a3630' },
  jek: { height: 1.0, wide: .014, belly: .02, skin: '#b98f74', hair: 'cap', face: { cheek: .06, jaw: .1, brow: [540, 566, 550, 13], age: .4, stubble: .7 }, moustache: '#1c1512', shirt: '#e9e4d8', cuff: '#e9e4d8', pants: '#3a4356' },
};
/** Warga yang punya jadwal sendiri, lihat jadwal.js. */
/** Hansip: menjaga mulut gang kalau pemain dicari, dan muncul di beberapa kejadian acak. */
export const LOOKS_HANSIP = { hansip: { height: .98, wide: .022, belly: .05, skin: '#b0815f', hair: 'cap', face: { cheek: .08, jaw: .16, width: .04, brow: [544, 558, 552, 14], age: .8, stubble: .5 }, moustache: '#1c1715', peci: '#23262d', shirt: '#4a5f35', cuff: '#4a5f35', sleeve: '#4a5f35', pants: '#3a4a2c' } };
/** Orang yang hanya muncul di misi, lihat misi.js. Dodi memakai rupa ini sampai rupanya sendiri selesai dibuat. */
export const LOOKS_MISI = {
  dodi: { height: .98, wide: -.004, skin: '#cfa78c', hair: 'full', face: { cheek: -.02, jaw: .02, brow: [548, 566, 550, 10], stubble: .5 }, shirt: '#2f6fb0', cuff: '#2f6fb0', pants: '#5a5348' },
  copet: { height: .97, wide: -.004, skin: '#b98a6d', hair: 'cap', face: { cheek: -.04, jaw: .04, brow: [546, 564, 552, 11], stubble: .4 }, shirt: '#4d5a41', cuff: '#4d5a41', sleeve: '#4d5a41', pants: '#34435c' },
  gun: { height: 1, wide: .02, belly: .03, skin: '#c0906f', hair: 'full', face: { cheek: .04, jaw: .12, brow: [544, 558, 552, 13], age: .5 }, moustache: '#1c1715', shirt: '#7a2420', cuff: '#7a2420', pants: '#1f2126' },
  polisi: { height: 1.0, wide: .014, skin: '#c79f86', hair: 'cap', face: { jaw: .1, brow: [544, 560, 552, 12] }, peci: '#23262d', shirt: '#a8987a', cuff: '#a8987a', sleeve: '#a8987a', pants: '#4a3d2c' },
};
LOOKS_MISI.pengawas = { height: 1.0, wide: .02, belly: .035, skin: '#d6b096', hair: 'full', face: { cheek: .06, jaw: .1, brow: [544, 558, 552, 12], age: .6 }, shirt: '#f2f2ee', cuff: '#f2f2ee', sleeve: '#f2f2ee', pants: '#23262d', lanyard: '#a8283a', glasses: { frame: '#222' } };
LOOKS_MISI.satpam = { height: 1.02, wide: .03, belly: .04, skin: '#b0815f', hair: 'cap', face: { cheek: .06, jaw: .18, width: .04, brow: [542, 556, 552, 15], age: .5 }, moustache: '#1c1715', peci: '#1c2740', shirt: '#dfe4ea', cuff: '#dfe4ea', pants: '#1c2740' };
LOOKS_MISI.polisi2 = { ...LOOKS_MISI.polisi, height: .97 };
export const LOOKS_JADWAL = {
  rt: { height: .95, wide: .024, belly: .06, skin: '#c79a80', hair: 'cap', hairColor: [2.6, 2.6, 2.7], face: { cheek: .08, jaw: .12, width: .04, brow: [546, 562, 548, 12], age: 1.1 }, peci: '#1b1b22', moustache: '#6b6560', shirtMap: 'bunga:#5a3a1c:#d9a441:#8a5a2a', shirt: '#ffffff', cuff: '#5a3a1c', sleeve: '#5a3a1c', pants: '#24262c' },
  sum: { height: .91, wide: .002, skin: '#c9a086', hair: 'none', face: { cheek: -.02, jaw: -.02, brow: [544, 566, 550, 7], browColor: '#2b1d18', age: .5 }, hijab: { color: '#d98a3a' }, shirt: '#5f8f7a', cuff: '#5f8f7a', sleeve: '#5f8f7a', skirt: { color: '#3d4f6b', flare: .04 }, apron: '#d8dde2' },
  ucup: { height: .68, wide: .0, skin: '#c99c80', hair: 'cap', face: { cheek: .14, jaw: -.04, width: .05, brow: [550, 568, 556, 7] }, shirt: '#f6f6f2', cuff: '#f6f6f2', pants: '#b3262c' },
  gino: { height: 1.02, wide: .032, belly: .045, skin: '#a87a5e', hair: 'cap', face: { cheek: .08, jaw: .18, width: .05, brow: [542, 556, 552, 16], age: .7, stubble: .9 }, moustache: '#1c1715', shirt: '#7a6a3a', cuff: '#7a6a3a', pants: '#3b3a36', lanyard: '#c9302c' },
  udin: { height: .97, wide: -.004, skin: '#b88768', hair: 'full', face: { cheek: -.04, jaw: .06, brow: [548, 562, 548, 12], age: .4, stubble: .7 }, shirtMap: 'kotak:#c9562c:#7a2a18:#f0d08a', shirt: '#ffffff', cuff: '#c9562c', pants: '#4b4438' },
  rini: { height: .92, wide: -.004, skin: '#f0d6c3', hair: 'none', face: { cheek: .05, jaw: -.08, brow: [546, 576, 554, 6], browColor: '#2b1d18', lip: '#d0646a' }, hijab: { color: '#2b2d44' }, shirt: '#f0c14a', cuff: '#f0c14a', sleeve: '#f0c14a', pants: '#3f5f86', glasses: { frame: '#222' } },
  lastri: { height: .94, wide: .012, belly: .015, skin: '#e2c3ab', hair: 'none', face: { cheek: .08, jaw: .02, brow: [544, 572, 554, 6], browColor: '#2b1d18', age: .4, lip: '#c9726e' }, hijab: { color: '#ffffff' }, shirt: '#f3f5f6', cuff: '#f3f5f6', sleeve: '#f3f5f6', pants: '#e6eaec', lanyard: '#2f7d76' },
  heru: { height: .97, wide: .018, belly: .06, skin: '#d2ab90', hair: 'cap', face: { cheek: .1, jaw: .1, width: .03, brow: [546, 560, 546, 11], age: .9 }, shirt: '#a3936a', cuff: '#a3936a', sleeve: '#a3936a', pants: '#8a7b55', lanyard: '#1762a8', glasses: { frame: '#3a2a1a' } },
  cepat: { height: .99, wide: .004, skin: '#c89c82', hair: 'full', face: { jaw: .02, brow: [544, 564, 556, 11], stubble: .4 }, moustache: '#1c1715', shirt: '#2a5a4a', cuff: '#2a5a4a', pants: '#1f2126', glasses: { frame: '#111', lens: '#1a1a1a' } },
  wulan: { height: .94, wide: .004, skin: '#ecd0bc', hair: 'none', face: { cheek: .02, jaw: -.04, brow: [542, 574, 552, 7], browColor: '#2b1d18', lip: '#b8434a' }, hijab: { color: '#8f1d3a' }, shirt: '#22262b', cuff: '#22262b', sleeve: '#22262b', pants: '#22262b', lanyard: '#ffc914' },
  rani: { height: .95, wide: -.002, skin: '#eccfba', hair: 'none', face: { cheek: .02, jaw: -.06, brow: [548, 570, 550, 7], browColor: '#2b1d18', age: .2, lip: '#c9666a' }, hijab: { color: '#7fa6c9' }, shirt: '#e9e9ee', cuff: '#e9e9ee', sleeve: '#e9e9ee', skirt: { color: '#2b2d33', flare: .03 } },
};
for (const l of [...Object.values(LOOKS), ...Object.values(LOOKS_KOTA), ...Object.values(LOOKS_JADWAL), ...Object.values(LOOKS_HANSIP), ...Object.values(LOOKS_PEMBUKA), ...Object.values(LOOKS_MISI)]) {
  const fix = (o, k) => { if (typeof o?.[k] === 'string') { const [n, ...c] = o[k].split(':'); let t; Object.defineProperty(o, k, { get: () => (t ??= PATTERN[n](...c)) }); } };
  fix(l, 'shirtMap'); fix(l.skirt, 'map');
}
