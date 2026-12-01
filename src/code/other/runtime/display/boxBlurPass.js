function boxBlurPass(i, e, t, r, a, s, o) {
  let d = (o - 1) / 2;
  let c = Math.ceil(d);
  let f = Math.floor((d - c + 1) * 255) / 255;
  for (let l = 0; l < r; l++)
    for (let b = 0; b < 4; b++) {
      let _ = l * s + b;
      let u = __name((m) => i[_ + Math.max(0, Math.min(t - 1, m)) * a], "sample");
      let p = 0;
      for (let m = 1 - c; m < c; m++) p += u(m);
      for (let m = 0; m < t; m++) {
        let v = u(m + c);
        let w = p + f * (u(m - c) + v);
        e[_ + m * a] = Math.floor(w / o + 1e-5);
        p += v - u(m - c + 1);
      }
    }
}
__name(boxBlurPass, "boxBlurPass");
