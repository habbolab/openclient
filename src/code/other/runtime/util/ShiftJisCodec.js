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
    let map = new Map();
    let uint8Array = new Uint8Array(2);
    for (let i = 129; i <= 252; i++)
      if (!(i > 159 && i < 224)) {
        uint8Array[0] = i;
        for (let j = 64; j <= 252; j++) {
          if (j === 127) continue;
          uint8Array[1] = j;
          let s = this._shiftJisDecoder.decode(uint8Array);
          if (s.length === 1 && s !== "\uFFFD" && !map.has(s)) {
            map.set(s, (i << 8) | j);
          }
        }
      }
    return map;
  }
};
