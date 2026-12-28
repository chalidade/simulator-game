"""Menyiapkan foto permukaan ambientCG (CC0) untuk game: warna dinetralkan, relief, dan satu gambar gabungan celah + kasar.

Pakai: python3 tools/siapkan-permukaan.py <folder berisi Nama_Color.jpg dan kawan-kawannya>
Warnanya dibuat hampir abu-abu karena tiap tembok dan jalan di kota punya catnya sendiri.
"""
import os
import sys
import numpy as np
from PIL import Image

ASAL, TUJUAN = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'permukaan')
# kunci bahan: (foto, sisi piksel, terang rata-rata, sisa warna foto, putar 90 derajat, garis sambungan per ubin)
PILIH = {
    'aspal': ('Asphalt031', 1024, 178, .3, False, 0), 'ground': ('Concrete023', 1024, 200, .5, False, 2), 'paving': ('PavingStones036', 1024, 196, .45, False, 0),
    'plaster': ('Plaster001', 1024, 226, .5, False, 0), 'brick': ('Bricks059', 1024, 200, .35, False, 0), 'zinc': ('CorrugatedSteel005', 512, 176, .5, False, 0),
    'genteng': ('RoofingTiles006', 512, 170, .4, False, 0), 'wood': ('Planks012', 512, 190, .4, True, 0), 'rumput': ('Ground003', 512, 170, .55, False, 0), 'tile': ('Tiles107', 512, 238, .5, False, 0),
}
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055)


def buka(nama, peta, n, putar, mode='RGB'):
    p = os.path.join(ASAL, f'{nama}_{peta}.jpg')
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert(mode).resize((n, n), Image.LANCZOS)
    return np.asarray(im.rotate(90) if putar else im, np.float32) / 255


for kunci, (foto, n, terang, sisa, putar, garis) in PILIH.items():
    c = lin(buka(foto, 'Color', n, putar))
    abu = c @ [.2126, .7152, .0722]
    r = abu / abu.mean()
    rona = c / np.maximum(abu, 1e-4)[..., None]
    rona = 1 + (rona / rona.mean((0, 1)) - 1) * sisa
    c = r[..., None] * rona * lin(np.float32(terang / 255))
    normal = buka(foto, 'NormalGL', n, putar) * 2 - 1
    if putar:       # gambarnya diputar, arah reliefnya ikut
        normal = np.stack([-normal[..., 1], normal[..., 0], normal[..., 2]], -1)
    if kunci == 'plaster':      # sedikit bekas roskam
        normal[..., :2] += (buka('Plaster003', 'NormalGL', n, False) * 2 - 1)[..., :2] * .3
    kasar = buka(foto, 'Roughness', n, putar, 'L')
    if kunci == 'tile':      # keramik di luar rumah tidak sekinclong di foto
        kasar = .42 + .5 * kasar
    celah = buka(foto, 'AmbientOcclusion', n, putar, 'L')
    celah = np.ones((n, n), np.float32) if celah is None else celah
    if garis:       # sambungan cor semen
        d = (np.arange(n) + .5) / n * garis
        d = np.abs(d - np.round(d)) / garis * n
        g = np.exp(-(d / 3.2) ** 2)
        lekuk = np.sign((np.arange(n) + .5) / n * garis - np.round((np.arange(n) + .5) / n * garis)) * np.exp(-((d - 3) / 2.5) ** 2) * .6
        G = np.maximum(g[None], g[:, None])
        c *= (1 - .62 * G)[..., None]
        celah = celah * (1 - .5 * G)
        normal[..., 0] -= lekuk[None]
        normal[..., 1] += lekuk[:, None]
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    simpan = lambda a, nama, q: Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255 + .5)).save(f'{TUJUAN}/{kunci}-{nama}.webp', quality=q, method=6)
    simpan(srgb(np.clip(c, 0, 1)), 'warna', 78)
    simpan(normal * .5 + .5, 'relief', 78)
    simpan(np.stack([celah, kasar, kasar * 0], -1), 'kasar', 72)
    print(kunci, foto, 'kasar rata-rata %.2f' % kasar.mean(), [os.path.getsize(f'{TUJUAN}/{kunci}-{x}.webp') // 1024 for x in ('warna', 'relief', 'kasar')])
