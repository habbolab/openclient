var CFB8Mode = class extends IVMode {
  static {
    __name(this, "CFB8Mode");
  }
  constructor(key, padding = null) {
    super(key, null);
  }
  encrypt(data) {
    let numbers = byteArrayToNumbers(data);
    let iv = byteArrayToNumbers(this.getIV4e());
    for (let i = 0; i < numbers.length; i++) {
      let previousIv = iv.slice();
      let block = toByteArray(iv);
      this.key?.encrypt(block);
      numbers[i] = (numbers[i] ?? 0) ^ (byteArrayToNumbers(block)[0] ?? 0);
      for (let j = 0; j < this.blockSize - 1; j++) iv[j] = previousIv[j + 1] ?? 0;
      iv[this.blockSize - 1] = numbers[i] ?? 0;
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
  decrypt(data) {
    let numbers = byteArrayToNumbers(data);
    let iv = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < numbers.length; i++) {
      let cipherByte = numbers[i] ?? 0;
      let previousIv = iv.slice();
      let block = toByteArray(iv);
      this.key?.encrypt(block);
      numbers[i] = cipherByte ^ (byteArrayToNumbers(block)[0] ?? 0);
      for (let j = 0; j < this.blockSize - 1; j++) iv[j] = previousIv[j + 1] ?? 0;
      iv[this.blockSize - 1] = cipherByte;
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb8`;
  }
};
