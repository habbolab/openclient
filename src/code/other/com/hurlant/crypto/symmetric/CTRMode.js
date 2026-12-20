var CTRMode = class extends IVMode {
  static {
    __name(this, "CTRMode");
  }
  constructor(key, padding = null) {
    super(key, padding);
  }
  encrypt(data) {
    this.padding?.pad(data);
    this.core(data, byteArrayToNumbers(this.getIV4e()));
  }
  decrypt(data) {
    this.core(data, byteArrayToNumbers(this.getIV4d()));
    this.padding?.unpad(data);
  }
  toString() {
    return `${this.key?.toString() ?? ""}-ctr`;
  }
  core(data, initialCounter) {
    let numbers = byteArrayToNumbers(data);
    let counter = initialCounter.slice();
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      let block = toByteArray(counter);
      this.key?.encrypt(block);
      let keystream = byteArrayToNumbers(block);
      for (let byteIndex = 0; byteIndex < this.blockSize && i + byteIndex < numbers.length; byteIndex++)
        numbers[i + byteIndex] = (numbers[i + byteIndex] ?? 0) ^ (keystream[byteIndex] ?? 0);
      incrementCounterBlock(counter);
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
};
