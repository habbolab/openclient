var CryptoTools = class CryptoTools {
  static {
    __name(this, "CryptoTools");
  }
  BigIntegerToRadix(bigInteger, radix = 16) {
    return CryptoTools.BigIntegerToRadix(bigInteger, radix);
  }
  byteArrayToHexString(byteArray, upperCase = false) {
    return CryptoTools.byteArrayToHexString(byteArray, upperCase);
  }
  byteArrayToString(byteArray) {
    return CryptoTools.byteArrayToString(byteArray);
  }
  hexStringToByteArray(hexString) {
    return CryptoTools.hexStringToByteArray(hexString);
  }
  stringToByteArray(text) {
    return CryptoTools.stringToByteArray(text);
  }
  static byteArrayToString(byteArray) {
    byteArray.position = 0;
    let result = "";
    for (; byteArray.bytesAvailable > 0;) result += String.fromCharCode(byteArray.readByte());
    return result;
  }
  static stringToByteArray(text) {
    let byteArray = new ByteArray();
    for (let i = 0; i < text.length; i++) byteArray.writeByte(text.charCodeAt(i));
    byteArray.position = 0;
    return byteArray;
  }
  static byteArrayToHexString(byteArray, upperCase = false) {
    byteArray.position = 0;
    let hex = "";
    for (; byteArray.bytesAvailable > 0;) {
      let byteValue = byteArray.readUnsignedByte();
      let highNibble = byteValue >> 4;
      let lowNibble = byteValue & 15;
      hex += highNibble.toString(16);
      hex += lowNibble.toString(16);
    }
    return upperCase ? hex.toUpperCase() : hex;
  }
  static hexStringToByteArray(hexString) {
    let byteArray = new ByteArray();
    let paddedHexString = hexString.length % 2 === 0 ? hexString : `0${hexString}`;
    for (let i = 0; i < paddedHexString.length - 1; i += 2) {
      let highNibble = Number.parseInt(paddedHexString.charAt(i), 16);
      let lowNibble = Number.parseInt(paddedHexString.charAt(i + 1), 16);
      byteArray.writeByte((highNibble << 4) | lowNibble);
    }
    return byteArray;
  }
  static BigIntegerToRadix(bigInteger, radix = 16) {
    return "";
  }
  static fletcher100(byteArray, sum1Seed, sum2Seed) {
    let sum1 = sum1Seed;
    let sum2 = sum2Seed;
    let bytes = byteArray.toUint8Array();
    for (let i = 0; i < bytes.length; i++) {
      sum1 = (sum1 + bytes[i]) % 255;
      sum2 = (sum1 + sum2) % 255;
    }
    return (sum1 + sum2) % 100;
  }
};
