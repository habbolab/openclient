var CryptoTools = class CryptoTools {
  static {
    __name(this, "CryptoTools");
  }
  BigIntegerToRadix(e, t = 16) {
    return CryptoTools.BigIntegerToRadix(e, t);
  }
  byteArrayToHexString(e, t = false) {
    return CryptoTools.byteArrayToHexString(e, t);
  }
  byteArrayToString(e) {
    return CryptoTools.byteArrayToString(e);
  }
  hexStringToByteArray(e) {
    return CryptoTools.hexStringToByteArray(e);
  }
  stringToByteArray(e) {
    return CryptoTools.stringToByteArray(e);
  }
  static byteArrayToString(e) {
    e.position = 0;
    let t = "";
    for (; e.bytesAvailable > 0;) t += String.fromCharCode(e.readByte());
    return t;
  }
  static stringToByteArray(e) {
    let t = new ByteArray();
    for (let r = 0; r < e.length; r++) t.writeByte(e.charCodeAt(r));
    t.position = 0;
    return t;
  }
  static byteArrayToHexString(e, t = false) {
    e.position = 0;
    let r = "";
    for (; e.bytesAvailable > 0;) {
      let a = e.readUnsignedByte();
      let s = a >> 4;
      let o = a & 15;
      r += s.toString(16);
      r += o.toString(16);
    }
    return t ? r.toUpperCase() : r;
  }
  static hexStringToByteArray(e) {
    let t = new ByteArray();
    let r = e.length % 2 === 0 ? e : `0${e}`;
    for (let a = 0; a < r.length - 1; a += 2) {
      let s = Number.parseInt(r.charAt(a), 16);
      let o = Number.parseInt(r.charAt(a + 1), 16);
      t.writeByte((s << 4) | o);
    }
    return t;
  }
  static BigIntegerToRadix(e, t = 16) {
    return "";
  }
  static fletcher100(e, t, r) {
    let a = t;
    let s = r;
    let o = e.toUint8Array();
    for (let d = 0; d < o.length; d++) {
      a = (a + o[d]) % 255;
      s = (a + s) % 255;
    }
    return (a + s) % 100;
  }
};
