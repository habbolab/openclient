var CBCMode = class extends IVMode {
  static {
    __name(this, "CBCMode");
  }
  constructor(key, padding = null) {
    super(key, padding);
  }
  encrypt(data) {
    this.padding?.pad(data);
    let numbers = byteArrayToNumbers(data);
    let chain = byteArrayToNumbers(this.getIV4e());
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      xorBlockInPlace(numbers, i, chain, this.blockSize);
      let block = toByteArray(numbers.slice(i, i + this.blockSize));
      this.key?.encrypt(block);
      let encrypted = byteArrayToNumbers(block);
      numbers.splice(i, encrypted.length, ...encrypted);
      chain.splice(0, chain.length, ...encrypted);
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
  decrypt(data) {
    let numbers = byteArrayToNumbers(data);
    let chain = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      let cipherBlock = sliceByteArray(data, i, this.blockSize);
      let block = toByteArray(numbers.slice(i, i + this.blockSize));
      this.key?.decrypt(block);
      let decrypted = byteArrayToNumbers(block);
      xorBlockInPlace(decrypted, 0, chain, this.blockSize);
      numbers.splice(i, decrypted.length, ...decrypted);
      chain.splice(0, chain.length, ...byteArrayToNumbers(cipherBlock));
    }
    replaceBytes(data, numbers);
    this.padding?.unpad(data);
    data.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cbc`;
  }
};
