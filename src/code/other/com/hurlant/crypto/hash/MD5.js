var MD5 = class MD5 {
  static {
    __name(this, "MD5");
  }
  static HASH_SIZE = 16;
  pad_size = 48;
  getInputSize() {
    return 64;
  }
  getHashSize() {
    return MD5.HASH_SIZE;
  }
  getPadSize() {
    return this.pad_size;
  }
  hash(e) {
    let t = Array.from(e.toUint8Array());
    let r = t.length * 8;
    for (; t.length % 4 !== 0;) t.push(0);
    let a = [];
    for (let i = 0; i < t.length; i += 4)
      a.push(((t[i] ?? 0) | ((t[i + 1] ?? 0) << 8) | ((t[i + 2] ?? 0) << 16) | ((t[i + 3] ?? 0) << 24)) >>> 0);
    let s = this.core_md5(a, r >>> 0);
    let byteArray = new ByteArray();
    for (let i = 0; i < 4; i++) {
      byteArray.writeByte(s[i] ?? 0);
      byteArray.writeByte((s[i] ?? 0) >>> 8);
      byteArray.writeByte((s[i] ?? 0) >>> 16);
      byteArray.writeByte((s[i] ?? 0) >>> 24);
    }
    byteArray.position = 0;
    return byteArray;
  }
  toString() {
    return "md5";
  }
  core_md5(e, t) {
    e[t >> 5] = (e[t >> 5] ?? 0) | (128 << (t % 32));
    e[(((t + 64) >>> 9) << 4) + 14] = t >>> 0;
    let r = 1732584193;
    let a = 4023233417;
    let s = 2562383102;
    let o = 271733878;
    for (let i = 0; i < e.length; i += 16) {
      for (let j = 0; j < 16; j++) e[i + j] = e[i + j] ?? 0;
      let c = r;
      let f = a;
      let l = s;
      let b = o;
      r = this.ff(r, a, s, o, e[i + 0] ?? 0, 7, 3614090360);
      o = this.ff(o, r, a, s, e[i + 1] ?? 0, 12, 3905402710);
      s = this.ff(s, o, r, a, e[i + 2] ?? 0, 17, 606105819);
      a = this.ff(a, s, o, r, e[i + 3] ?? 0, 22, 3250441966);
      r = this.ff(r, a, s, o, e[i + 4] ?? 0, 7, 4118548399);
      o = this.ff(o, r, a, s, e[i + 5] ?? 0, 12, 1200080426);
      s = this.ff(s, o, r, a, e[i + 6] ?? 0, 17, 2821735955);
      a = this.ff(a, s, o, r, e[i + 7] ?? 0, 22, 4249261313);
      r = this.ff(r, a, s, o, e[i + 8] ?? 0, 7, 1770035416);
      o = this.ff(o, r, a, s, e[i + 9] ?? 0, 12, 2336552879);
      s = this.ff(s, o, r, a, e[i + 10] ?? 0, 17, 4294925233);
      a = this.ff(a, s, o, r, e[i + 11] ?? 0, 22, 2304563134);
      r = this.ff(r, a, s, o, e[i + 12] ?? 0, 7, 1804603682);
      o = this.ff(o, r, a, s, e[i + 13] ?? 0, 12, 4254626195);
      s = this.ff(s, o, r, a, e[i + 14] ?? 0, 17, 2792965006);
      a = this.ff(a, s, o, r, e[i + 15] ?? 0, 22, 1236535329);
      r = this.gg(r, a, s, o, e[i + 1] ?? 0, 5, 4129170786);
      o = this.gg(o, r, a, s, e[i + 6] ?? 0, 9, 3225465664);
      s = this.gg(s, o, r, a, e[i + 11] ?? 0, 14, 643717713);
      a = this.gg(a, s, o, r, e[i + 0] ?? 0, 20, 3921069994);
      r = this.gg(r, a, s, o, e[i + 5] ?? 0, 5, 3593408605);
      o = this.gg(o, r, a, s, e[i + 10] ?? 0, 9, 38016083);
      s = this.gg(s, o, r, a, e[i + 15] ?? 0, 14, 3634488961);
      a = this.gg(a, s, o, r, e[i + 4] ?? 0, 20, 3889429448);
      r = this.gg(r, a, s, o, e[i + 9] ?? 0, 5, 568446438);
      o = this.gg(o, r, a, s, e[i + 14] ?? 0, 9, 3275163606);
      s = this.gg(s, o, r, a, e[i + 3] ?? 0, 14, 4107603335);
      a = this.gg(a, s, o, r, e[i + 8] ?? 0, 20, 1163531501);
      r = this.gg(r, a, s, o, e[i + 13] ?? 0, 5, 2850285829);
      o = this.gg(o, r, a, s, e[i + 2] ?? 0, 9, 4243563512);
      s = this.gg(s, o, r, a, e[i + 7] ?? 0, 14, 1735328473);
      a = this.gg(a, s, o, r, e[i + 12] ?? 0, 20, 2368359562);
      r = this.hh(r, a, s, o, e[i + 5] ?? 0, 4, 4294588738);
      o = this.hh(o, r, a, s, e[i + 8] ?? 0, 11, 2272392833);
      s = this.hh(s, o, r, a, e[i + 11] ?? 0, 16, 1839030562);
      a = this.hh(a, s, o, r, e[i + 14] ?? 0, 23, 4259657740);
      r = this.hh(r, a, s, o, e[i + 1] ?? 0, 4, 2763975236);
      o = this.hh(o, r, a, s, e[i + 4] ?? 0, 11, 1272893353);
      s = this.hh(s, o, r, a, e[i + 7] ?? 0, 16, 4139469664);
      a = this.hh(a, s, o, r, e[i + 10] ?? 0, 23, 3200236656);
      r = this.hh(r, a, s, o, e[i + 13] ?? 0, 4, 681279174);
      o = this.hh(o, r, a, s, e[i + 0] ?? 0, 11, 3936430074);
      s = this.hh(s, o, r, a, e[i + 3] ?? 0, 16, 3572445317);
      a = this.hh(a, s, o, r, e[i + 6] ?? 0, 23, 76029189);
      r = this.hh(r, a, s, o, e[i + 9] ?? 0, 4, 3654602809);
      o = this.hh(o, r, a, s, e[i + 12] ?? 0, 11, 3873151461);
      s = this.hh(s, o, r, a, e[i + 15] ?? 0, 16, 530742520);
      a = this.hh(a, s, o, r, e[i + 2] ?? 0, 23, 3299628645);
      r = this.ii(r, a, s, o, e[i + 0] ?? 0, 6, 4096336452);
      o = this.ii(o, r, a, s, e[i + 7] ?? 0, 10, 1126891415);
      s = this.ii(s, o, r, a, e[i + 14] ?? 0, 15, 2878612391);
      a = this.ii(a, s, o, r, e[i + 5] ?? 0, 21, 4237533241);
      r = this.ii(r, a, s, o, e[i + 12] ?? 0, 6, 1700485571);
      o = this.ii(o, r, a, s, e[i + 3] ?? 0, 10, 2399980690);
      s = this.ii(s, o, r, a, e[i + 10] ?? 0, 15, 4293915773);
      a = this.ii(a, s, o, r, e[i + 1] ?? 0, 21, 2240044497);
      r = this.ii(r, a, s, o, e[i + 8] ?? 0, 6, 1873313359);
      o = this.ii(o, r, a, s, e[i + 15] ?? 0, 10, 4264355552);
      s = this.ii(s, o, r, a, e[i + 6] ?? 0, 15, 2734768916);
      a = this.ii(a, s, o, r, e[i + 13] ?? 0, 21, 1309151649);
      r = this.ii(r, a, s, o, e[i + 4] ?? 0, 6, 4149444226);
      o = this.ii(o, r, a, s, e[i + 11] ?? 0, 10, 3174756917);
      s = this.ii(s, o, r, a, e[i + 2] ?? 0, 15, 718787259);
      a = this.ii(a, s, o, r, e[i + 9] ?? 0, 21, 3951481745);
      r = (r + c) >>> 0;
      a = (a + f) >>> 0;
      s = (s + l) >>> 0;
      o = (o + b) >>> 0;
    }
    return [r, a, s, o];
  }
  rol(e, t) {
    return ((e << t) | (e >>> (32 - t))) >>> 0;
  }
  cmn(e, t, r, a, s, o) {
    return (this.rol((t + e + a + o) >>> 0, s) + r) >>> 0;
  }
  ff(e, t, r, a, s, o, d) {
    return this.cmn(((t & r) | (~t & a)) >>> 0, e, t, s, o, d);
  }
  gg(e, t, r, a, s, o, d) {
    return this.cmn(((t & a) | (r & ~a)) >>> 0, e, t, s, o, d);
  }
  hh(e, t, r, a, s, o, d) {
    return this.cmn((t ^ r ^ a) >>> 0, e, t, s, o, d);
  }
  ii(e, t, r, a, s, o, d) {
    return this.cmn((r ^ (t | ~a)) >>> 0, e, t, s, o, d);
  }
};
