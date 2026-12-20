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
    for (let i = s; i < d; i++) c = (ChecksumUtil._crcTable[(c ^ (a[i] ?? 0)) & 255] ?? 0) ^ (c >>> 8);
    return (c ^ 4294967295) >>> 0;
  }
  static Adler32(e, t = 0, r = 0) {
    let a = e.toUint8Array();
    let [s, o] = ChecksumUtil.resolveChecksumRange(a.length, t, r);
    let d = s + o;
    let c = 1;
    let f = 0;
    for (let i = s; i < d; i++) {
      c = (c + (a[i] ?? 0)) % 65521;
      f = (c + f) % 65521;
    }
    return ((f << 16) | c) >>> 0;
  }
  static makeCRCTable() {
    let e = [];
    for (let i = 0; i < 256; i++) {
      let r = i;
      for (let j = 0; j < 8; j++) r = (r & 1) !== 0 ? 3988292384 ^ (r >>> 1) : r >>> 1;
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
