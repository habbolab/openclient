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
    let byteArray = new ByteArray();
    for (let i = 0; i < e.length; i++) byteArray.writeByte(e.charCodeAt(i));
    byteArray.position = 0;
    return byteArray;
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
    let byteArray = new ByteArray();
    let r = e.length % 2 === 0 ? e : `0${e}`;
    for (let i = 0; i < r.length - 1; i += 2) {
      let s = Number.parseInt(r.charAt(i), 16);
      let o = Number.parseInt(r.charAt(i + 1), 16);
      byteArray.writeByte((s << 4) | o);
    }
    return byteArray;
  }
  static BigIntegerToRadix(e, t = 16) {
    return "";
  }
  static fletcher100(e, t, r) {
    let a = t;
    let s = r;
    let o = e.toUint8Array();
    for (let i = 0; i < o.length; i++) {
      a = (a + o[i]) % 255;
      s = (a + s) % 255;
    }
    return (a + s) % 100;
  }
};
