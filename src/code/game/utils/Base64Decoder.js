var Base64Decoder = class Base64Decoder {
  static {
    __name(this, "Base64Decoder");
  }
  static _decodeChars = Base64Decoder._initDecodeChar();
  static decode(encoded) {
    let byteArray = Base64Decoder.decodeToByteArray(encoded);
    return byteArray.readUTFBytes(byteArray.length);
  }
  static decodeToByteArray(encoded) {
    let index = 0;
    let length = encoded.length;
    let byteArray = new ByteArray();
    for (; index < length;) {
      let firstValue = Base64Decoder._decodeChars[encoded.charCodeAt(index++) ?? 0] ?? -1;
      if (firstValue === -1) break;
      let secondValue = Base64Decoder._decodeChars[encoded.charCodeAt(index++) ?? 0] ?? -1;
      if (secondValue === -1) break;
      byteArray.writeByte((firstValue << 2) | ((secondValue & 48) >> 4));
      let thirdValue = encoded.charCodeAt(index++) ?? 0;
      if (thirdValue === 61 || ((thirdValue = Base64Decoder._decodeChars[thirdValue] ?? -1), thirdValue === -1)) break;
      byteArray.writeByte(((secondValue & 15) << 4) | ((thirdValue & 60) >> 2));
      let fourthValue = encoded.charCodeAt(index++) ?? 0;
      if (fourthValue === 61 || ((fourthValue = Base64Decoder._decodeChars[fourthValue] ?? -1), fourthValue === -1))
        break;
      byteArray.writeByte(((thirdValue & 3) << 6) | fourthValue);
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
