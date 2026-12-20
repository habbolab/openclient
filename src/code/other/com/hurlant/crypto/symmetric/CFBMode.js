var CFBMode = class extends IVMode {
  static {
    __name(this, "CFBMode");
  }
  constructor(key, padding = null) {
    super(key, null);
  }
  encrypt(data) {
    let numbers = byteArrayToNumbers(data);
    let length = numbers.length;
    let iv = byteArrayToNumbers(this.getIV4e());
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      let block = toByteArray(iv);
      this.key?.encrypt(block);
      let keystream = byteArrayToNumbers(block);
      let chunkLength = i + this.blockSize < length ? this.blockSize : length - i;
      for (let j = 0; j < chunkLength; j++) numbers[i + j] = (numbers[i + j] ?? 0) ^ (keystream[j] ?? 0);
      iv.splice(0, iv.length, ...numbers.slice(i, i + chunkLength));
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
  decrypt(data) {
    let numbers = byteArrayToNumbers(data);
    let length = numbers.length;
    let iv = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      let block = toByteArray(iv);
      this.key?.encrypt(block);
      let keystream = byteArrayToNumbers(block);
      let chunkLength = i + this.blockSize < length ? this.blockSize : length - i;
      let cipherChunk = numbers.slice(i, i + chunkLength);
      for (let j = 0; j < chunkLength; j++) numbers[i + j] = (numbers[i + j] ?? 0) ^ (keystream[j] ?? 0);
      iv.splice(0, iv.length, ...cipherChunk);
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb`;
  }
};
