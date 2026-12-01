var ChecksumUtil = class ChecksumUtil {
  static {
    __name(this, "ChecksumUtil");
  }
  static _crcTable = ChecksumUtil.makeCRCTable();
  static CRC32(e, t = 0, r = 0) {
    let a = e.toUint8Array();
    let [s, o] = ChecksumUtil.resolveChecksumRange(a.length, t, r);
    let d = s + o;
    let c = 4294967295;
    for (let f = s; f < d; f++) c = (ChecksumUtil._crcTable[(c ^ (a[f] ?? 0)) & 255] ?? 0) ^ (c >>> 8);
    return (c ^ 4294967295) >>> 0;
  }
  static Adler32(e, t = 0, r = 0) {
    let a = e.toUint8Array();
    let [s, o] = ChecksumUtil.resolveChecksumRange(a.length, t, r);
    let d = s + o;
    let c = 1;
    let f = 0;
    for (let l = s; l < d; l++) {
      c = (c + (a[l] ?? 0)) % 65521;
      f = (c + f) % 65521;
    }
    return ((f << 16) | c) >>> 0;
  }
  static makeCRCTable() {
    let e = [];
    for (let t = 0; t < 256; t++) {
      let r = t;
      for (let a = 0; a < 8; a++) r = (r & 1) !== 0 ? 3988292384 ^ (r >>> 1) : r >>> 1;
      e.push(r >>> 0);
    }
    return e;
  }
  static resolveChecksumRange(e, t, r) {
    let a = Math.max(0, Math.min(t >>> 0, e));
    let s = e - a;
    let o = r === 0 ? s : Math.max(0, Math.min(r >>> 0, s));
    return [a, o];
  }
};
