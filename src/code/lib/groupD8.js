function init() {
  for (let i = 0; i < 16; i++) {
    let e = [];
    rotationCayley.push(e);
    for (let j = 0; j < 16; j++) {
      let r = signum(groupD8Ux[i] * groupD8Ux[j] + groupD8Vx[i] * groupD8Uy[j]);
      let a = signum(groupD8Uy[i] * groupD8Ux[j] + groupD8Vy[i] * groupD8Uy[j]);
      let s = signum(groupD8Ux[i] * groupD8Vx[j] + groupD8Vx[i] * groupD8Vy[j]);
      let o = signum(groupD8Uy[i] * groupD8Vx[j] + groupD8Vy[i] * groupD8Vy[j]);
      for (let k = 0; k < 16; k++)
        if (groupD8Ux[k] === r && groupD8Uy[k] === a && groupD8Vx[k] === s && groupD8Vy[k] === o) {
          e.push(k);
          break;
        }
    }
  }
  for (let i = 0; i < 16; i++) {
    let matrix = new Matrix();
    matrix.set(groupD8Ux[i], groupD8Uy[i], groupD8Vx[i], groupD8Vy[i], 0, 0);
    rotationMatrices.push(matrix);
  }
}
var groupD8Ux;
var groupD8Uy;
var groupD8Vx;
var groupD8Vy;
var rotationCayley;
var rotationMatrices;
var signum;
var groupD8;
var initGroupD8 = __esm(() => {
  "use strict";

  initMatrix();
  groupD8Ux = [1, 1, 0, -1, -1, -1, 0, 1, 1, 1, 0, -1, -1, -1, 0, 1];
  groupD8Uy = [0, 1, 1, 1, 0, -1, -1, -1, 0, 1, 1, 1, 0, -1, -1, -1];
  groupD8Vx = [0, -1, -1, -1, 0, 1, 1, 1, 0, 1, 1, 1, 0, -1, -1, -1];
  groupD8Vy = [1, 1, 0, -1, -1, -1, 0, 1, -1, -1, 0, 1, 1, 1, 0, -1];
  rotationCayley = [];
  rotationMatrices = [];
  signum = Math.sign;
  __name(init, "init");
  init();
  groupD8 = {
    E: 0,
    SE: 1,
    S: 2,
    SW: 3,
    W: 4,
    NW: 5,
    N: 6,
    NE: 7,
    MIRROR_VERTICAL: 8,
    MAIN_DIAGONAL: 10,
    MIRROR_HORIZONTAL: 12,
    REVERSE_DIAGONAL: 14,
    uX: __name((i) => groupD8Ux[i], "uX"),
    uY: __name((i) => groupD8Uy[i], "uY"),
    vX: __name((i) => groupD8Vx[i], "vX"),
    vY: __name((i) => groupD8Vy[i], "vY"),
    inv: __name((i) => (i & 8 ? i & 15 : -i & 7), "inv"),
    add: __name((i, e) => rotationCayley[i][e], "add"),
    sub: __name((i, e) => rotationCayley[i][groupD8.inv(e)], "sub"),
    rotate180: __name((i) => i ^ 4, "rotate180"),
    isVertical: __name((i) => (i & 3) === 2, "isVertical"),
    byDirection: __name(
      (i, e) =>
        Math.abs(i) * 2 <= Math.abs(e)
          ? e >= 0
            ? groupD8.S
            : groupD8.N
          : Math.abs(e) * 2 <= Math.abs(i)
            ? i > 0
              ? groupD8.E
              : groupD8.W
            : e > 0
              ? i > 0
                ? groupD8.SE
                : groupD8.SW
              : i > 0
                ? groupD8.NE
                : groupD8.NW,
      "byDirection",
    ),
    matrixAppendRotationInv: __name((i, e, t = 0, r = 0, a = 0, s = 0) => {
      let o = rotationMatrices[groupD8.inv(e)];
      let d = o.a;
      let c = o.b;
      let f = o.c;
      let l = o.d;
      let b = t - Math.min(0, d * a, f * s, d * a + f * s);
      let _ = r - Math.min(0, c * a, l * s, c * a + l * s);
      let u = i.a;
      let p = i.b;
      let m = i.c;
      let v = i.d;
      i.a = d * u + c * m;
      i.b = d * p + c * v;
      i.c = f * u + l * m;
      i.d = f * p + l * v;
      i.tx = b * u + _ * m + i.tx;
      i.ty = b * p + _ * v + i.ty;
    }, "matrixAppendRotationInv"),
    transformRectCoords: __name((i, e, t, r) => {
      let { x: a, y: s, width: o, height: d } = i;
      let { x: c, y: f, width: l, height: b } = e;
      return t === groupD8.E
        ? (r.set(a + c, s + f, o, d), r)
        : t === groupD8.S
          ? r.set(l - s - d + c, a + f, d, o)
          : t === groupD8.W
            ? r.set(l - a - o + c, b - s - d + f, o, d)
            : t === groupD8.N
              ? r.set(s + c, b - a - o + f, d, o)
              : r.set(a + c, s + f, o, d);
    }, "transformRectCoords"),
  };
});
