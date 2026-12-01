var GridLineInterpolation = class GridLineInterpolation {
  static {
    __name(this, "GridLineInterpolation");
  }
  static interpolationPointsLow(e, t, r, a) {
    let s = [];
    let o = r - e;
    let d = a - t;
    let c = 1;
    if (d < 0) {
      c = -1;
      d = -d;
    }
    let f = 2 * d - o;
    let l = t;
    for (let b = e; b <= r; b++) {
      s.push({ x: b, y: l });
      if (f > 0) {
        l += c;
        f += 2 * (d - o);
      } else {
        f += 2 * d;
      }
    }
    return s;
  }
  static interpolationPointsHigh(e, t, r, a) {
    let s = [];
    let o = r - e;
    let d = a - t;
    let c = 1;
    if (o < 0) {
      c = -1;
      o = -o;
    }
    let f = 2 * o - d;
    let l = e;
    for (let b = t; b <= a; b++) {
      s.push({ x: l, y: b });
      if (f > 0) {
        l += c;
        f += 2 * (o - d);
      } else {
        f += 2 * o;
      }
    }
    return s;
  }
  static interpolationPoints(e, t, r, a) {
    return Math.abs(a - t) < Math.abs(r - e)
      ? e > r
        ? GridLineInterpolation.interpolationPointsLow(r, a, e, t)
        : GridLineInterpolation.interpolationPointsLow(e, t, r, a)
      : t > a
        ? GridLineInterpolation.interpolationPointsHigh(r, a, e, t)
        : GridLineInterpolation.interpolationPointsHigh(e, t, r, a);
  }
};
