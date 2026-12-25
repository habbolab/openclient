var _id3a2e522182d52 = class _id3a2e522182d52 {
  static {
    __name(this, "_id3a2e522182d52");
  }
  static _r60f5a6d3f1ede1 = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1 ? 0 : 7;
  _r7f45ed4e86929f = new Uint32Array(256);
  _ra6ca230d786567 = new Float64Array(0);
  _bytes = new Uint8Array(0);
  _rf3b432aada654a = new Uint32Array(0);
  _r394a746689b216 = new Uint32Array(0);
  _r8e966bef0d8ff9 = 0;
  sort(e, t = e.length) {
    this._r8e966bef0d8ff9 = 0;
    return t < e.length && this._raa9f1b5aaf274c(e, t)
      ? this._rf3b432aada654a.subarray(0, t)
      : (e.length > 1 && this._re2cc8ac634b43b(e), t < e.length && (e.length = t), null);
  }
  _raa9f1b5aaf274c(e, t) {
    if (this._rf3b432aada654a.length < e.length) {
      this.resize(e.length);
    }
    let r = 1 / 0;
    let a = 0;
    for (let i = 0; i < e.length; i++) {
      let o = e[i].z;
      if (!(o === -SortableSprite.Z_INFINITY && e[i].sprite == null)) {
        if (!(o < r && o > -SortableSprite.Z_INFINITY)) return false;
        r = o;
        this._rf3b432aada654a[a++] = i;
      }
    }
    if (a !== t) return false;
    for (let i = 0; i < t; i++) e[i] = e[this._rf3b432aada654a[i]];
    e.length = t;
    return true;
  }
  _re2cc8ac634b43b(e) {
    let length = e.length;
    if (length < 2048) {
      e.sort((o, d) => o.z - d.z).reverse();
      return;
    }
    let r = 1;
    for (; r < length && e[r - 1].z > e[r].z;) r++;
    if (r === length) return;
    if (this._rf3b432aada654a.length < length) {
      this.resize(length);
    }
    let bytes = this._bytes;
    let s = 7 - _id3a2e522182d52._r60f5a6d3f1ede1;
    for (let i = 0; i < length; i++) {
      let d = e[i].z;
      if (!Number.isFinite(d)) {
        e.sort((f, l) => f.z - l.z).reverse();
        return;
      }
      let c = i * 8;
      this._ra6ca230d786567[i] = d === 0 ? 0 : d;
      if (d < 0) for (let j = c; j < c + 8; j++) bytes[j] ^= 255;
      else bytes[c + s] ^= 128;
      this._rf3b432aada654a[i] = i;
    }
    this._re1331d8e64fd4e(length);
    this._rdb5b5924881ac8(e);
  }
  resize(e) {
    let t = 2 ** Math.ceil(Math.log2(e));
    this._ra6ca230d786567 = new Float64Array(t);
    this._bytes = new Uint8Array(this._ra6ca230d786567.buffer);
    this._rf3b432aada654a = new Uint32Array(t);
    this._r394a746689b216 = new Uint32Array(t);
  }
  _re1331d8e64fd4e(e) {
    let bytes = this._bytes;
    let r = this._r7f45ed4e86929f;
    let a = this._rf3b432aada654a;
    let s = this._r394a746689b216;
    for (let i = 0; i < 8; i++) {
      let d = i ^ _id3a2e522182d52._r60f5a6d3f1ede1;
      r.fill(0);
      for (let j = 0; j < e; j++) r[bytes[j * 8 + d]]++;
      let c = 0;
      for (let j = 0; j < r.length; j++) {
        let b = r[j];
        r[j] = c;
        c += b;
      }
      for (let j = 0; j < e; j++) {
        let b = a[j];
        s[r[bytes[b * 8 + d]]++] = b;
      }
      let f = a;
      a = s;
      s = f;
    }
  }
  _rdb5b5924881ac8(e) {
    let length = e.length;
    let r = this._rf3b432aada654a;
    r.subarray(0, length).reverse();
    let a = 0;
    for (let i = 0; i < length; i++) {
      if (r[i] === i) continue;
      a++;
      let o = e[i];
      let d = i;
      for (; r[d] !== i;) {
        a++;
        let c = r[d];
        e[d] = e[c];
        r[d] = d;
        d = c;
      }
      e[d] = o;
      r[d] = d;
    }
    this._r8e966bef0d8ff9 = a;
  }
};
