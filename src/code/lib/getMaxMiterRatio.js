function getMaxMiterRatio(i, e) {
  let t = 1;
  let shapePrimitives = i.shapePath.shapePrimitives;
  for (let i = 0; i < shapePrimitives.length; i++) {
    let shape = shapePrimitives[i].shape;
    if (shape.type !== "polygon") continue;
    let points = shape.points;
    let length = points.length;
    if (length < 6) continue;
    let closePath = shape.closePath;
    for (let j = 0; j < length; j += 2) {
      if (!closePath && (j === 0 || j === length - 2)) continue;
      let l = (j - 2 + length) % length;
      let b = (j + 2) % length;
      let _ = points[l];
      let u = points[l + 1];
      let p = points[j];
      let m = points[j + 1];
      let v = points[b];
      let w = points[b + 1];
      let I = _ - p;
      let C = u - m;
      let W = v - p;
      let T = w - m;
      let k = I * I + C * C;
      let S = W * W + T * T;
      if (k < 1e-12 || S < 1e-12) continue;
      let X = (I * W + C * T) / Math.sqrt(k * S);
      if (X < -1) {
        X = -1;
      } else {
        if (X > 1) {
          X = 1;
        }
      }
      let Y = Math.sqrt((1 - X) * 0.5);
      if (Y < 1e-6) continue;
      let te = Math.min(1 / Y, e);
      if (te > t) {
        t = te;
      }
    }
  }
  return t;
}
var initGetMaxMiterRatio = __esm(() => {
  "use strict";

  __name(getMaxMiterRatio, "getMaxMiterRatio");
});
