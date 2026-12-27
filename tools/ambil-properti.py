"""Copy the chosen props from a checkout of asia-3d-assets and shrink their pictures.

git clone --depth 1 https://github.com/PandhuWibowo/asia-3d-assets
python3 tools/ambil-properti.py asia-3d-assets        # needs Pillow
"""
import io
import json
import struct
import subprocess
import sys
from pathlib import Path
from PIL import Image

# name: (category, level of detail, largest picture side)
PROPS = {
    "angkot": ("vehicles", 1, 512), "pickup_truck": ("vehicles", 2, 512), "underbone_motorcycle": ("vehicles", 1, 512),
    "bakso_cart_printed": ("vehicles", 1, 512), "utility_pole": ("street", 2, 512), "small_mosque": ("buildings", 2, 512),
    "plastic_stool": ("furniture", 1, 256), "plastic_chair": ("furniture", 1, 256),
    "delivery_bag": ("gear", 1, 256), "goods_sack": ("market", 2, 256), "market_umbrella": ("market", 2, 256),
    "gas_cylinder": ("products", 1, 256), "water_gallon": ("products", 1, 256), "coffee_sachets": ("products", 1, 256),
    "instant_noodle_pack": ("products", 2, 256), "instant_noodle_cup": ("products", 2, 256), "tea_bottle": ("products", 2, 256),
    "fuel_station": ("buildings", 1, 512), "market_stall": ("buildings", 2, 256), "traffic_light": ("street", 1, 256),
    "banana_plant": ("nature", 2, 256), "coconut_palm": ("nature", 2, 256), "mango_tree": ("nature", 2, 256),
    "city_bus": ("vehicles", 2, 512), "becak": ("vehicles", 2, 256),
    # simpler copies for traffic further away; they borrow the pictures of the detailed ones
    "angkot_jauh": ("vehicles", 2, 8), "underbone_motorcycle_jauh": ("vehicles", 2, 8),
    "chili_sauce": ("products", 2, 256), "energy_drink": ("products", 2, 256), "condensed_milk": ("products", 2, 256),
}


def shrink(data, side):
    n = struct.unpack("<I", data[12:16])[0]
    g, blob = json.loads(data[20:20 + n]), data[28 + n:]
    pictures = {im["bufferView"]: im for im in g.get("images", []) if "bufferView" in im}
    out = bytearray()
    for i, v in enumerate(g["bufferViews"]):
        part = blob[v.get("byteOffset", 0):][:v["byteLength"]]
        if i in pictures:
            im = Image.open(io.BytesIO(part))
            im.thumbnail((side, side), Image.LANCZOS)
            clear = "A" in im.getbands() and im.getchannel("A").getextrema()[0] < 255
            buf = io.BytesIO()
            im.convert("RGBA" if clear else "RGB").save(buf, "PNG" if clear else "JPEG", **({} if clear else {"quality": 84}))
            if len(buf.getvalue()) < len(part):
                part = buf.getvalue()
                pictures[i]["mimeType"] = "image/png" if clear else "image/jpeg"
        out += b"\0" * (-len(out) % 4)
        v["byteOffset"], v["byteLength"] = len(out), len(part)
        out += part
    out += b"\0" * (-len(out) % 4)
    g["buffers"] = [{"byteLength": len(out)}]
    j = json.dumps(g, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    return struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(out)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(out), 0x004E4942) + bytes(out), g


src, dst = Path(sys.argv[1]), Path(__file__).parent.parent / "vendor/asia-3d-assets"
dst.mkdir(parents=True, exist_ok=True)
total = 0
for name, (cat, lod, side) in PROPS.items():
    base = name.removesuffix("_jauh")
    data, g = shrink((src / f"assets/{cat}/{base}/{base}_lod{lod}.glb").read_bytes(), side)
    (dst / f"{name}.glb").write_bytes(data)
    total += len(data)
    print(f"{name:22s}{len(data) // 1024:5d} KB", g.get("extensionsUsed", ""), len(g["materials"]), "materials")
commit = subprocess.check_output(["git", "-C", str(src), "rev-parse", "HEAD"], text=True).strip()
(dst / "VERSI").write_text(f"https://github.com/PandhuWibowo/asia-3d-assets {commit}\n")
print(total // 1024, "KB")
