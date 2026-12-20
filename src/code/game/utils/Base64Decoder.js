var Base64Decoder = class Base64Decoder {
  static {
    __name(this, "Base64Decoder");
  }
  static _decodeChars = Base64Decoder._initDecodeChar();
  static decode(e) {
    let t = Base64Decoder.decodeToByteArray(e);
    return t.readUTFBytes(t.length);
  }
  static decodeToByteArray(e) {
    let t = 0;
    let length = e.length;
    let byteArray = new ByteArray();
    for (; t < length;) {
      let s = Base64Decoder._decodeChars[e.charCodeAt(t++) ?? 0] ?? -1;
      if (s === -1) break;
      let o = Base64Decoder._decodeChars[e.charCodeAt(t++) ?? 0] ?? -1;
      if (o === -1) break;
      byteArray.writeByte((s << 2) | ((o & 48) >> 4));
      let d = e.charCodeAt(t++) ?? 0;
      if (d === 61 || ((d = Base64Decoder._decodeChars[d] ?? -1), d === -1)) break;
      byteArray.writeByte(((o & 15) << 4) | ((d & 60) >> 2));
      let c = e.charCodeAt(t++) ?? 0;
      if (c === 61 || ((c = Base64Decoder._decodeChars[c] ?? -1), c === -1)) break;
      byteArray.writeByte(((d & 3) << 6) | c);
    }
    byteArray.position = 0;
    return byteArray;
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
