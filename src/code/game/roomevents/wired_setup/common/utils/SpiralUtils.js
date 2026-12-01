var SpiralUtils = class SpiralUtils {
  static {
    __name(this, "SpiralUtils");
  }
  static parseSpiralVector(e, t) {
    let r = SpiralUtils.intParamsToBoolMask(e);
    let a = t * 2 + 1;
    let s = [];
    for (let d = 0; d < a; d++) {
      s[d] = [];
      for (let c = 0; c < a; c++) s[d][c] = false;
    }
    let o = SpiralUtils.walkSpiral(t);
    for (let d of o)
      if (d.rank < r.length && r[d.rank]) {
        s[d.x + t][d.y + t] = true;
      }
    return s;
  }
  static createSpiralVector(e, t) {
    let r = t * 2 + 1;
    let a = r * r;
    let s = new Array(a).fill(false);
    let o = SpiralUtils.walkSpiral(t);
    for (let d of o)
      if (e[d.x + t]?.[d.y + t]) {
        s[d.rank] = true;
      }
    return SpiralUtils.boolMaskToIntParams(s);
  }
  static walkSpiral(e) {
    let t = e * 2 + 1;
    let r = t * t;
    let a = [];
    let s = 0;
    let o = 0;
    let d = 0;
    let c = [1, 0];
    for (let f = 1; f <= t; f++)
      for (let l = 0; l < 2; l++) {
        for (let b = 0; b < f; b++)
          if ((a.push({ rank: s, x: o, y: d }), (o += c[0]), (d += c[1]), (s += 1), s === r)) return a;
        c = SpiralUtils.nextDirection(c);
      }
    return a;
  }
  static nextDirection(e) {
    return e[0] === 0 && e[1] === -1
      ? [-1, 0]
      : e[0] === 1 && e[1] === 0
        ? [0, -1]
        : e[0] === 0 && e[1] === 1
          ? [1, 0]
          : [0, 1];
  }
  static intParamsToBoolMask(e) {
    let t = new Uint8Array(e.length * 4);
    let r = new DataView(t.buffer);
    for (let s = 0; s < e.length; s++) r.setInt32(s * 4, e[s], true);
    let a = [];
    for (let s of t) for (let o = 0; o < 8; o++) a.push((s & (1 << o)) > 0);
    return a;
  }
  static boolMaskToIntParams(e) {
    let t = Math.ceil(e.length / 8);
    let r = Math.ceil(t / 4) * 4;
    let a = new Uint8Array(r);
    let s = 0;
    let o = 0;
    for (; s < e.length;) {
      let f = 0;
      for (let l = 0; l < 8; l++) {
        if (s < e.length && e[s]) {
          f |= 1 << l;
        }
        s += 1;
      }
      a[o] = f;
      o += 1;
    }
    let d = new DataView(a.buffer);
    let c = [];
    for (let f = 0; f + 4 <= a.byteLength; f += 4) c.push(d.getInt32(f, true));
    return c;
  }
};
