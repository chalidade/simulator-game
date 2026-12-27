/** Isi .glb yang penting bagi game: nama bagian dan tulang, nama gerakan, dan jumlah bentuknya. */
export function isiGlb(b) {
  if (b.length < 20 || b.readUInt32LE(0) !== 0x46546c67 || b.readUInt32LE(8) !== b.length) throw new Error('bukan berkas .glb yang utuh');
  const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  return { bagian: new Set((j.nodes ?? []).map((n) => n.name)), gerakan: new Set((j.animations ?? []).map((a) => a.name)), tulang: new Set((j.skins ?? []).flatMap((s) => s.joints.map((i) => j.nodes[i].name))), bentuk: j.meshes?.length ?? 0 };
}

/** Alasan berkas baru tidak bisa menggantikan yang lama, atau null kalau aman. */
export function kurang(lama, baru, terbesar) {
  if (baru.length > terbesar) return `terlalu besar (${(baru.length / 1e6).toFixed(1)} MB)`;
  const a = isiGlb(lama), b = isiGlb(baru); if (!b.bentuk) return 'tidak ada bentuknya';
  // orang dikendalikan lewat tulang dan gerakannya, kendaraan lewat nama bagiannya
  for (const k of a.tulang.size ? ['tulang', 'gerakan'] : ['bagian']) { const hilang = [...a[k]].filter((n) => !b[k].has(n)); if (hilang.length) return `${k} hilang: ${hilang.slice(0, 4).join(', ')}`; }
  return null;
}
