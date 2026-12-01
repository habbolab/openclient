var hexTextEncoder = new TextEncoder();
var hexTextDecoder = new TextDecoder();
var Hex = class Hex {
  static {
    __name(this, "Hex");
  }
  static toArray(e) {
    let t = e.replace(/^0x|\s|:/gm, "");
    let r = new ByteArray();
    let a = (t.length & 1) === 1 ? `0${t}` : t;
    for (let s = 0; s < a.length; s += 2) r.writeByte(Number.parseInt(a.substring(s, s + 2), 16));
    r.position = 0;
    return r;
  }
  static fromArray(e, t = false) {
    let r = e.toUint8Array();
    let a = "";
    for (let s = 0; s < r.length; s++) {
      a += `0${(r[s] ?? 0).toString(16)}`.slice(-2);
      if (t && s < r.length - 1) {
        a += ":";
      }
    }
    return a;
  }
  static toString(e, t = "utf-8") {
    return hexTextDecoder.decode(Hex.toArray(e).toUint8Array());
  }
  static toRawString(e) {
    return Hex.toString(e, "iso-8859-1");
  }
  static fromString(e, t = false, r = "utf-8") {
    return Hex.fromArray(ByteArray.fromBytesCopy(hexTextEncoder.encode(e)), t);
  }
  static fromRawString(e, t = false) {
    return Hex.fromString(e, t, "iso-8859-1");
  }
};
