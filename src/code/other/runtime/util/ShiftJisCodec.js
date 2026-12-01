var ShiftJisCodec = class {
  static {
    __name(this, "ShiftJisCodec");
  }
  static _encoding = null;
  static _shiftJisDecoder = new TextDecoder("shift_jis");
  static decode(e) {
    return this._shiftJisDecoder.decode(e);
  }
  static encode(e) {
    let t = [];
    for (let r of e) {
      let a = r.codePointAt(0);
      if (a <= 127) {
        t.push(a);
        continue;
      }
      if (a >= 65377 && a <= 65439) {
        t.push(a - 65377 + 161);
        continue;
      }
      if (a === 165) {
        t.push(92);
        continue;
      }
      if (a === 8254) {
        t.push(126);
        continue;
      }
      this._encoding ??= this.buildShiftJisEncodeTable();
      let s = this._encoding.get(r);
      if (s == null) {
        t.push(63);
      } else {
        t.push(s >> 8, s & 255);
      }
    }
    return Uint8Array.from(t);
  }
  static buildShiftJisEncodeTable() {
    let e = new Map();
    let t = new Uint8Array(2);
    for (let r = 129; r <= 252; r++)
      if (!(r > 159 && r < 224)) {
        t[0] = r;
        for (let a = 64; a <= 252; a++) {
          if (a === 127) continue;
          t[1] = a;
          let s = this._shiftJisDecoder.decode(t);
          if (s.length === 1 && s !== "\uFFFD" && !e.has(s)) {
            e.set(s, (r << 8) | a);
          }
        }
      }
    return e;
  }
};
