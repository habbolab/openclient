var SpiralUtils = class SpiralUtils {
  static {
    __name(this, "SpiralUtils");
  }
  static parseSpiralVector(e, t) {
    let r = SpiralUtils.intParamsToBoolMask(e);
    let a = t * 2 + 1;
    let s = [];
    for (let i = 0; i < a; i++) {
      s[i] = [];
      for (let j = 0; j < a; j++) s[i][j] = false;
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
    for (let i = 1; i <= t; i++)
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < i; k++)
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
    let uint8Array = new Uint8Array(e.length * 4);
    let dataView = new DataView(uint8Array.buffer);
    for (let i = 0; i < e.length; i++) dataView.setInt32(i * 4, e[i], true);
    let a = [];
    for (let s of uint8Array) for (let i = 0; i < 8; i++) a.push((s & (1 << i)) > 0);
    return a;
  }
  static boolMaskToIntParams(e) {
    let t = Math.ceil(e.length / 8);
    let r = Math.ceil(t / 4) * 4;
    let uint8Array = new Uint8Array(r);
    let s = 0;
    let o = 0;
    for (; s < e.length;) {
      let f = 0;
      for (let j = 0; j < 8; j++) {
        if (s < e.length && e[s]) {
          f |= 1 << j;
        }
        s += 1;
      }
      uint8Array[o] = f;
      o += 1;
    }
    let dataView = new DataView(uint8Array.buffer);
    let c = [];
    for (let f = 0; f + 4 <= uint8Array.byteLength; f += 4) c.push(dataView.getInt32(f, true));
    return c;
  }
};
