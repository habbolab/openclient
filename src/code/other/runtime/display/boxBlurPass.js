function boxBlurPass(i, e, t, r, a, s, o) {
  let d = (o - 1) / 2;
  let c = Math.ceil(d);
  let f = Math.floor((d - c + 1) * 255) / 255;
  for (let l = 0; l < r; l++)
    for (let j = 0; j < 4; j++) {
      let _ = l * s + j;
      let u = __name((m) => i[_ + Math.max(0, Math.min(t - 1, m)) * a], "sample");
      let p = 0;
      for (let k = 1 - c; k < c; k++) p += u(k);
      for (let k = 0; k < t; k++) {
        let v = u(k + c);
        let w = p + f * (u(k - c) + v);
        e[_ + k * a] = Math.floor(w / o + 1e-5);
        p += v - u(k - c + 1);
      }
    }
}
__name(boxBlurPass, "boxBlurPass");
