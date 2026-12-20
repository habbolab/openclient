var Base64 = class Base64 {
  static {
    __name(this, "Base64Decoder");
  }
  static _encodeChars = Base64._initEncoreChar();
  static _decodeChars = Base64._initDecodeChar();
  static encode(e) {
    return Base64.encodeByteArray(ByteArray.fromUTF8String(e));
  }
  static decode(e) {
    let t = Base64.decodeToByteArray(e);
    return t.readUTFBytes(t.length);
  }
  static encodeByteArray(e) {
    let t = e.toUint8Array();
    let r = "";
    let a = 0;
    let s = t.length % 3;
    let o = t.length - s;
    for (; a < o;) {
      let d = ((t[a++] ?? 0) << 16) | ((t[a++] ?? 0) << 8) | (t[a++] ?? 0);
      r += String.fromCharCode(
        Base64._encodeChars[(d >>> 18) & 63] ?? 0,
        Base64._encodeChars[(d >>> 12) & 63] ?? 0,
        Base64._encodeChars[(d >>> 6) & 63] ?? 0,
        Base64._encodeChars[d & 63] ?? 0,
      );
    }
    if (s === 1) {
      let d = t[a] ?? 0;
      r += String.fromCharCode(
        Base64._encodeChars[(d >>> 2) & 63] ?? 0,
        Base64._encodeChars[(d & 3) << 4] ?? 0,
        61,
        61,
      );
    } else if (s === 2) {
      let d = ((t[a++] ?? 0) << 8) | (t[a] ?? 0);
      r += String.fromCharCode(
        Base64._encodeChars[(d >>> 10) & 63] ?? 0,
        Base64._encodeChars[(d >>> 4) & 63] ?? 0,
        Base64._encodeChars[(d & 15) << 2] ?? 0,
        61,
      );
    }
    return r;
  }
  static decodeToByteArray(e) {
    let t = 0;
    let length = e.length;
    let byteArray = new ByteArray();
    for (; t < length;) {
      let s = Base64._decodeChars[e.charCodeAt(t++) ?? 0] ?? -1;
      if (s === -1) break;
      let o = Base64._decodeChars[e.charCodeAt(t++) ?? 0] ?? -1;
      if (o === -1) break;
      byteArray.writeByte((s << 2) | ((o & 48) >> 4));
      let d = e.charCodeAt(t++) ?? 0;
      if (d === 61 || ((d = Base64._decodeChars[d] ?? -1), d === -1)) break;
      byteArray.writeByte(((o & 15) << 4) | ((d & 60) >> 2));
      let c = e.charCodeAt(t++) ?? 0;
      if (c === 61 || ((c = Base64._decodeChars[c] ?? -1), c === -1)) break;
      byteArray.writeByte(((d & 3) << 6) | c);
    }
    byteArray.position = 0;
    return byteArray;
  }
  static decodeByteArray(e) {
    return Base64.decodeToByteArray(e);
  }
  static _initEncoreChar() {
    let e = new Array(64);
    let t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (let i = 0; i < 64; i++) e[i] = t.charCodeAt(i);
    return e;
  }
  static _initDecodeChar() {
    return [
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 62, -1, -1, -1, 63, 52, 53, 54, 55, 56, 57, 58, 59,
      60, 61, -1, -1, -1, -1, -1, -1, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 24, 25, -1, -1, -1, -1, -1, -1, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
      44, 45, 46, 47, 48, 49, 50, 51, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1,
    ];
  }
};
