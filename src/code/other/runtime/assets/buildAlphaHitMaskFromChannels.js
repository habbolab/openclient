function buildAlphaHitMaskFromChannels(i, e, t, r) {
  let a = t * r;
  let uint32Array = new Uint32Array(Math.ceil(a / 32));
  let o = i instanceof Uint16Array ? 32768 : 128;
  let d = 0;
  for (let c = 0; c < a; c++) {
    let f = i instanceof Uint16Array ? 65535 : 255;
    if (e === 2 || e >= 4) {
      f = i[d + (e - 1)] ?? f;
    }
    if (Number(f) >= o) {
      let l = c % 32;
      let b = (c / 32) | 0;
      uint32Array[b] |= 1 << l;
    }
    d += e;
  }
  return uint32Array;
}
__name(buildAlphaHitMaskFromChannels, "buildAlphaHitMaskFromChannels");
