function expandPackedGrayscale(i, e, t, r) {
  let a = new Uint8Array(e * t);
  let s = (1 << r) - 1;
  let o = Math.floor(8 / r);
  let d = 0;
  let c = 0;
  for (let f = 0; f < t; f++) {
    let l = 0;
    for (; l < e;) {
      let b = i[d++] ?? 0;
      for (let _ = 0; _ < o && l < e; _++) {
        let u = 8 - (_ + 1) * r;
        let p = (b >> u) & s;
        a[c++] = Math.round((p / s) * 255);
        l++;
      }
    }
  }
  return a;
}
__name(expandPackedGrayscale, "expandPackedGrayscale_");
