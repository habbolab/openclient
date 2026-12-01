var SHA1 = class SHA1 extends SHABase {
  static {
    __name(this, "SHA1");
  }
  static HASH_SIZE = 20;
  getHashSize() {
    return SHA1.HASH_SIZE;
  }
  core(e, t) {
    e[t >> 5] = (e[t >> 5] ?? 0) | (128 << (24 - (t % 32)));
    e[(((t + 64) >> 9) << 4) + 15] = t >>> 0;
    let r = new Array(80).fill(0);
    let a = 1732584193;
    let s = 4023233417;
    let o = 2562383102;
    let d = 271733878;
    let c = 3285377520;
    for (let f = 0; f < e.length; f += 16) {
      let l = a;
      let b = s;
      let _ = o;
      let u = d;
      let p = c;
      for (let m = 0; m < 80; m++) {
        if (m < 16) {
          r[m] = e[f + m] ?? 0;
        } else {
          r[m] = this.rol((r[m - 3] ?? 0) ^ (r[m - 8] ?? 0) ^ (r[m - 14] ?? 0) ^ (r[m - 16] ?? 0), 1);
        }
        let v = (this.rol(a, 5) + this.roundFunctionFt(m, s, o, d) + c + (r[m] ?? 0) + this.kt(m)) >>> 0;
        c = d;
        d = o;
        o = this.rol(s, 30);
        s = a;
        a = v;
      }
      a = (a + l) >>> 0;
      s = (s + b) >>> 0;
      o = (o + _) >>> 0;
      d = (d + u) >>> 0;
      c = (c + p) >>> 0;
    }
    return [a, s, o, d, c];
  }
  toString() {
    return "sha1";
  }
  rol(e, t) {
    return ((e << t) | (e >>> (32 - t))) >>> 0;
  }
  roundFunctionFt(e, t, r, a) {
    return e < 20
      ? ((t & r) | (~t & a)) >>> 0
      : e < 40
        ? (t ^ r ^ a) >>> 0
        : e < 60
          ? ((t & r) | (t & a) | (r & a)) >>> 0
          : (t ^ r ^ a) >>> 0;
  }
  kt(e) {
    return e < 20 ? 1518500249 : e < 40 ? 1859775393 : e < 60 ? 2400959708 : 3395469782;
  }
};
