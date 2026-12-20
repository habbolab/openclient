var Base64 = class Base64 {
  static {
    __name(this, "Base64Decoder");
  }
  static _encodeChars = Base64._initEncoreChar();
  static _decodeChars = Base64._initDecodeChar();
  static encode(text) {
    return Base64.encodeByteArray(ByteArray.fromUTF8String(text));
  }
  static decode(encoded) {
    let byteArray = Base64.decodeToByteArray(encoded);
    return byteArray.readUTFBytes(byteArray.length);
  }
  static encodeByteArray(byteArray) {
    let bytes = byteArray.toUint8Array();
    let encoded = "";
    let index = 0;
    let remainder = bytes.length % 3;
    let fullLength = bytes.length - remainder;
    for (; index < fullLength;) {
      let chunk = ((bytes[index++] ?? 0) << 16) | ((bytes[index++] ?? 0) << 8) | (bytes[index++] ?? 0);
      encoded += String.fromCharCode(
        Base64._encodeChars[(chunk >>> 18) & 63] ?? 0,
        Base64._encodeChars[(chunk >>> 12) & 63] ?? 0,
        Base64._encodeChars[(chunk >>> 6) & 63] ?? 0,
        Base64._encodeChars[chunk & 63] ?? 0,
      );
    }
    if (remainder === 1) {
      let chunk = bytes[index] ?? 0;
      encoded += String.fromCharCode(
        Base64._encodeChars[(chunk >>> 2) & 63] ?? 0,
        Base64._encodeChars[(chunk & 3) << 4] ?? 0,
        61,
        61,
      );
    } else if (remainder === 2) {
      let chunk = ((bytes[index++] ?? 0) << 8) | (bytes[index] ?? 0);
      encoded += String.fromCharCode(
        Base64._encodeChars[(chunk >>> 10) & 63] ?? 0,
        Base64._encodeChars[(chunk >>> 4) & 63] ?? 0,
        Base64._encodeChars[(chunk & 15) << 2] ?? 0,
        61,
      );
    }
    return encoded;
  }
  static decodeToByteArray(encoded) {
    let index = 0;
    let length = encoded.length;
    let byteArray = new ByteArray();
    for (; index < length;) {
      let firstValue = Base64._decodeChars[encoded.charCodeAt(index++) ?? 0] ?? -1;
      if (firstValue === -1) break;
      let secondValue = Base64._decodeChars[encoded.charCodeAt(index++) ?? 0] ?? -1;
      if (secondValue === -1) break;
      byteArray.writeByte((firstValue << 2) | ((secondValue & 48) >> 4));
      let thirdValue = encoded.charCodeAt(index++) ?? 0;
      if (thirdValue === 61 || ((thirdValue = Base64._decodeChars[thirdValue] ?? -1), thirdValue === -1)) break;
      byteArray.writeByte(((secondValue & 15) << 4) | ((thirdValue & 60) >> 2));
      let fourthValue = encoded.charCodeAt(index++) ?? 0;
      if (fourthValue === 61 || ((fourthValue = Base64._decodeChars[fourthValue] ?? -1), fourthValue === -1)) break;
      byteArray.writeByte(((thirdValue & 3) << 6) | fourthValue);
    }
    byteArray.position = 0;
    return byteArray;
  }
  static decodeByteArray(encoded) {
    return Base64.decodeToByteArray(encoded);
  }
  static _initEncoreChar() {
    let chars = new Array(64);
    let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (let i = 0; i < 64; i++) chars[i] = alphabet.charCodeAt(i);
    return chars;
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
