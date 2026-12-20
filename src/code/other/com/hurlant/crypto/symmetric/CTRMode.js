var CTRMode = class extends IVMode {
  static {
    __name(this, "CTRMode");
  }
  constructor(e, t = null) {
    super(e, t);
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
  core(data, iv) {
    let numbers = byteArrayToNumbers(data);
    let counter = iv.slice();
    for (let i = 0; i < numbers.length; i += this.blockSize) {
      let block = toByteArray(counter);
      this.key?.encrypt(block);
      let keystream = byteArrayToNumbers(block);
      for (let c = 0; c < this.blockSize && i + c < numbers.length; c++)
        numbers[i + c] = (numbers[i + c] ?? 0) ^ (keystream[c] ?? 0);
      incrementCounterBlock(counter);
    }
    replaceBytes(data, numbers);
    data.position = 0;
  }
};
