import { Quaternion, Vector3 } from 'three';
import { genggam, pegangPipih, raih } from './people.js';

// Tangan yang memegang benda di adegan. Titiknya di ruang orangnya: x kanan negatif, y tinggi, z ke depan.
const T = new Vector3(), Q = new Quaternion();
/** Ponsel tegak di depan dada, kameranya menghadap ke depan. */
export function merekam(p, hp, y = 1.36) { raih(p, 'Right', [-.1, y - .08, .36], [-.7, -1, -.1]); genggam(p, 'Right', [.15, 1, .12], [.25, 0, -1], [.3, .35, .3, .2]); pegangPipih(p, 'Right', hp, .025, .13); }
/** Ponsel menempel di telinga kanan. */
export function menelpon(p, hp) { p.object.updateMatrixWorld(true); p.object.worldToLocal(p.bones.Head.getWorldPosition(T)); raih(p, 'Right', [T.x - .15, T.y - .05, T.z + .05], [-1, -.75, .15]); genggam(p, 'Right', [.12, .95, -.12], [1, 0, .05], [.3, .35, .3, .2]); pegangPipih(p, 'Right', hp, .025, .06); }
/** Kartu di telapak, diperlihatkan ke orang di depannya. */
export function perlihatkan(p, kartu, k = 1) { raih(p, 'Right', [-.12, 1.02 + .24 * k, .2 + .24 * k], [-.7, -1, -.1]); genggam(p, 'Right', [.1, 1, .2], [0, -.1, 1], [.25, .3, .3, .2]); pegangPipih(p, 'Right', kartu, .025, .1); }
/** Koper dijinjing di samping badan. Pangkal koper di lantainya, pegangannya setinggi `pegangan`. */
export function jinjing(p, koper, pegangan = .345) {
  raih(p, 'Right', [-.27, .86, .02], [-.4, -.2, -1]); genggam(p, 'Right', [0, -1, .06], [1, 0, 0], [1.1, 1.25, 1.1, .6], .5);
  const b = p.bones.RightHandMiddle1; b.updateWorldMatrix(true, false); b.getWorldPosition(T); p.object.worldToLocal(T); koper.position.set(T.x + .02, T.y - pegangan - .035, T.z); koper.quaternion.copy(Q.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2));
}
