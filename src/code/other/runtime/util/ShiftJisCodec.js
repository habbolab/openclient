var ShiftJisCodec = class {
  static {
    __name(this, "ShiftJisCodec");
  }
  static _encoding = null;
  static _shiftJisDecoder = new TextDecoder("shift_jis");
  static decode(bytes) {
    return this._shiftJisDecoder.decode(bytes);
  }
  static encode(text) {
    let encodedBytes = [];
    for (let character of text) {
      let codePoint = character.codePointAt(0);
      if (codePoint <= 127) {
        encodedBytes.push(codePoint);
        continue;
      }
      if (codePoint >= 65377 && codePoint <= 65439) {
        encodedBytes.push(codePoint - 65377 + 161);
        continue;
      }
      if (codePoint === 165) {
        encodedBytes.push(92);
        continue;
      }
      if (codePoint === 8254) {
        encodedBytes.push(126);
        continue;
      }
      this._encoding ??= this.buildShiftJisEncodeTable();
      let shiftJisCode = this._encoding.get(character);
      if (shiftJisCode == null) {
        encodedBytes.push(63);
      } else {
        encodedBytes.push(shiftJisCode >> 8, shiftJisCode & 255);
      }
    }
    return Uint8Array.from(encodedBytes);
  }
  static buildShiftJisEncodeTable() {
    let map = new Map();
    let uint8Array = new Uint8Array(2);
    for (let i = 129; i <= 252; i++)
      if (!(i > 159 && i < 224)) {
        uint8Array[0] = i;
        for (let j = 64; j <= 252; j++) {
          if (j === 127) continue;
          uint8Array[1] = j;
          let decodedCharacter = this._shiftJisDecoder.decode(uint8Array);
          if (decodedCharacter.length === 1 && decodedCharacter !== "\uFFFD" && !map.has(decodedCharacter)) {
            map.set(decodedCharacter, (i << 8) | j);
          }
        }
      }
    return map;
  }
};
