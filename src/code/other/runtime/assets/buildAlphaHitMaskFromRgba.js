function buildAlphaHitMaskFromRgba(i) {
  let e = Math.trunc(i.length / 4);
  let uint32Array = new Uint32Array(Math.ceil(e / 32));
  for (let r = 0; r < e; r++)
    if ((i[r * 4 + 3] ?? 255) >= 128) {
      let s = r % 32;
      let o = (r / 32) | 0;
      uint32Array[o] |= 1 << s;
    }
  return uint32Array;
}
__name(buildAlphaHitMaskFromRgba, "buildAlphaHitMaskFromRgba");
