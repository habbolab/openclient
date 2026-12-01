var SHA256 = class SHA256 extends SHABase {
  static {
    __name(this, "SHA256");
  }
  static K = [
    1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080,
    310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078,
    604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671,
    3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051,
    2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909,
    275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222,
    2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298,
  ];
  _initialState = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  getHashSize() {
    return 32;
  }
  core(e, t) {
    e[t >> 5] = (e[t >> 5] ?? 0) | (128 << (24 - (t % 32)));
    e[(((t + 64) >> 9) << 4) + 15] = t >>> 0;
    let r = new Array(64).fill(0);
    let a = this._initialState[0] ?? 0;
    let s = this._initialState[1] ?? 0;
    let o = this._initialState[2] ?? 0;
    let d = this._initialState[3] ?? 0;
    let c = this._initialState[4] ?? 0;
    let f = this._initialState[5] ?? 0;
    let l = this._initialState[6] ?? 0;
    let b = this._initialState[7] ?? 0;
    for (let _ = 0; _ < e.length; _ += 16) {
      let u = a;
      let p = s;
      let m = o;
      let v = d;
      let w = c;
      let I = f;
      let C = l;
      let E = b;
      for (let R = 0; R < 64; R++) {
        if (R < 16) r[R] = e[_ + R] ?? 0;
        else {
          let G = this.rotateRight(r[R - 15] ?? 0, 7) ^ this.rotateRight(r[R - 15] ?? 0, 18) ^ ((r[R - 15] ?? 0) >>> 3);
          let z = this.rotateRight(r[R - 2] ?? 0, 17) ^ this.rotateRight(r[R - 2] ?? 0, 19) ^ ((r[R - 2] ?? 0) >>> 10);
          r[R] = ((r[R - 16] ?? 0) + G + (r[R - 7] ?? 0) + z) >>> 0;
        }
        let k =
          (b +
            (this.rotateRight(c, 6) ^ this.rotateRight(c, 11) ^ this.rotateRight(c, 25)) +
            ((c & f) ^ (l & ~c)) +
            (SHA256.K[R] ?? 0) +
            (r[R] ?? 0)) >>>
          0;
        let S =
          ((this.rotateRight(a, 2) ^ this.rotateRight(a, 13) ^ this.rotateRight(a, 22)) +
            ((a & s) ^ (a & o) ^ (s & o))) >>>
          0;
        b = l;
        l = f;
        f = c;
        c = (d + k) >>> 0;
        d = o;
        o = s;
        s = a;
        a = (k + S) >>> 0;
      }
      a = (a + u) >>> 0;
      s = (s + p) >>> 0;
      o = (o + m) >>> 0;
      d = (d + v) >>> 0;
      c = (c + w) >>> 0;
      f = (f + I) >>> 0;
      l = (l + C) >>> 0;
      b = (b + E) >>> 0;
    }
    return [a, s, o, d, c, f, l, b];
  }
  toString() {
    return "sha256";
  }
  rotateRight(e, t) {
    return ((e << (32 - t)) | (e >>> t)) >>> 0;
  }
};
