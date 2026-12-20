var BlowFishKey = class {
  static {
    __name(this, "BlowFishKey");
  }
  _rawKeyBytes;
  _encryptCipher;
  _decryptCipher;
  constructor(key) {
    this._rawKeyBytes = key.toUint8Array().slice();
    this._encryptCipher = new Blowfish(this._rawKeyBytes, Blowfish.MODE.ECB, Blowfish.PADDING.NULL);
    this._decryptCipher = new Blowfish(this._rawKeyBytes, Blowfish.MODE.ECB, Blowfish.PADDING.NULL);
  }
  decrypt(data, offset = 0) {
    this.transform(data, offset, "decrypt");
  }
  dispose() {
    if (this._rawKeyBytes != null) {
      this._rawKeyBytes.fill(0);
    }
    this._rawKeyBytes = null;
    this._encryptCipher = null;
    this._decryptCipher = null;
    Memory.gc();
  }
  encrypt(data, offset = 0) {
    this.transform(data, offset, "encrypt");
  }
  getBlockSize() {
    return 8;
  }
  toString() {
    return "blowfish";
  }
  transform(data, offset, mode) {
    let cipher = mode === "encrypt" ? this._encryptCipher : this._decryptCipher;
    if (cipher == null) throw new Error("BlowFishKey has been disposed.");
    let numbers = byteArrayToNumbers(data);
    let block = Uint8Array.from(numbers.slice(offset, offset + this.getBlockSize()));
    let result = mode === "encrypt" ? cipher.encode(block) : cipher.decode(block, Blowfish.TYPE.UINT8_ARRAY);
    numbers.splice(offset, result.length, ...Array.from(result));
    replaceBytes(data, numbers);
  }
};
