var hexTextEncoder = new TextEncoder();
var hexTextDecoder = new TextDecoder();
var Hex = class Hex {
  static {
    __name(this, "Hex");
  }
  static toArray(hexString) {
    let strippedHex = hexString.replace(/^0x|\s|:/gm, "");
    let byteArray = new ByteArray();
    let paddedHex = (strippedHex.length & 1) === 1 ? `0${strippedHex}` : strippedHex;
    for (let i = 0; i < paddedHex.length; i += 2)
      byteArray.writeByte(Number.parseInt(paddedHex.substring(i, i + 2), 16));
    byteArray.position = 0;
    return byteArray;
  }
  static fromArray(byteArray, separate = false) {
    let bytes = byteArray.toUint8Array();
    let hexString = "";
    for (let i = 0; i < bytes.length; i++) {
      hexString += `0${(bytes[i] ?? 0).toString(16)}`.slice(-2);
      if (separate && i < bytes.length - 1) {
        hexString += ":";
      }
    }
    return hexString;
  }
  static toString(hexString, encoding = "utf-8") {
    return hexTextDecoder.decode(Hex.toArray(hexString).toUint8Array());
  }
  static toRawString(hexString) {
    return Hex.toString(hexString, "iso-8859-1");
  }
  static fromString(text, separate = false, encoding = "utf-8") {
    return Hex.fromArray(ByteArray.fromBytesCopy(hexTextEncoder.encode(text)), separate);
  }
  static fromRawString(text, separate = false) {
    return Hex.fromString(text, separate, "iso-8859-1");
  }
};
