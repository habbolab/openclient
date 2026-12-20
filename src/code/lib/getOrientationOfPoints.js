function getOrientationOfPoints(i) {
  let length = i.length;
  if (length < 6) return 1;
  let t = 0;
  for (let r = 0, a = i[length - 2], s = i[length - 1]; r < length; r += 2) {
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
