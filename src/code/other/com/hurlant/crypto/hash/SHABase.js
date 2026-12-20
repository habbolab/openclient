var SHABase = class {
  static {
    __name(this, "SHABase");
  }
  pad_size = 40;
  getInputSize() {
    return 64;
  }
  getHashSize() {
    return 0;
  }
  getPadSize() {
    return this.pad_size;
  }
  hash(input) {
    let bytes = Array.from(input.toUint8Array());
    let bitLength = bytes.length * 8;
    for (; bytes.length % 4 !== 0;) bytes.push(0);
    let words = [];
    for (let i = 0; i < bytes.length; i += 4)
      words.push(
        (((bytes[i] ?? 0) << 24) | ((bytes[i + 1] ?? 0) << 16) | ((bytes[i + 2] ?? 0) << 8) | (bytes[i + 3] ?? 0)) >>>
          0,
      );
    let digest = this.core(words, bitLength >>> 0);
    let byteArray = new ByteArray();
    let wordCount = this.getHashSize() / 4;
    for (let i = 0; i < wordCount; i++) byteArray.writeUnsignedInt(digest[i] ?? 0);
    byteArray.position = 0;
    return byteArray;
  }
  core(words, bitLength) {
    return [];
  }
  toString() {
    return "sha";
  }
};
