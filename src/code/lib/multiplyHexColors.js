function multiplyHexColors(i, e) {
  if (i === 16777215 || !e) return e;
  if (e === 16777215 || !i) return i;
  let t = (i >> 16) & 255;
  let r = (i >> 8) & 255;
  let a = i & 255;
  let s = (e >> 16) & 255;
  let o = (e >> 8) & 255;
  let d = e & 255;
  let c = ((t * s) / 255) | 0;
  let f = ((r * o) / 255) | 0;
  let l = ((a * d) / 255) | 0;
  return (c << 16) + (f << 8) + l;
}
var initMultiplyHexColors = __esm(() => {
  "use strict";

  __name(multiplyHexColors, "multiplyHexColors");
});
