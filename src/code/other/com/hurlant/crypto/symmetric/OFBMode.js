var OFBMode = class extends IVMode {
  static {
    __name(this, "OFBMode");
  }
  constructor(key, padding = null) {
    super(key, null);
  }
  encrypt(bytes) {
    this.core(bytes, byteArrayToNumbers(this.getIV4e()));
  }
  decrypt(bytes) {
    this.core(bytes, byteArrayToNumbers(this.getIV4d()));
  }
  toString() {
    return `${this.key?.toString() ?? ""}-ofb`;
  }
  core(bytes, initialVector) {
    let data = byteArrayToNumbers(bytes);
    let length = data.length;
    let feedback = initialVector.slice();
    for (let i = 0; i < data.length; i += this.blockSize) {
      let block = toByteArray(feedback);
      this.key?.encrypt(block);
      let keystream = byteArrayToNumbers(block);
      let chunkLength = i + this.blockSize < length ? this.blockSize : length - i;
      for (let j = 0; j < chunkLength; j++) data[i + j] = (data[i + j] ?? 0) ^ (keystream[j] ?? 0);
      feedback.splice(0, feedback.length, ...keystream);
    }
    replaceBytes(bytes, data);
    bytes.position = 0;
  }
};
