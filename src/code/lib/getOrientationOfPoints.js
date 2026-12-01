function getOrientationOfPoints(i) {
  let e = i.length;
  if (e < 6) return 1;
  let t = 0;
  for (let r = 0, a = i[e - 2], s = i[e - 1]; r < e; r += 2) {
    let o = i[r];
    let d = i[r + 1];
    t += (o - a) * (d + s);
    a = o;
    s = d;
  }
  return t < 0 ? -1 : 1;
}
var initGetOrientationOfPoints = __esm(() => {
  "use strict";

  __name(getOrientationOfPoints, "getOrientationOfPoints");
});
