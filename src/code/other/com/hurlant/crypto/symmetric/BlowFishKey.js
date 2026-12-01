var BlowFishKey = class {
  static {
    __name(this, "BlowFishKey");
  }
  _rawKeyBytes;
  _encryptCipher;
  _decryptCipher;
  constructor(e) {
    this._rawKeyBytes = e.toUint8Array().slice();
    this._encryptCipher = new Blowfish(this._rawKeyBytes, Blowfish.MODE.ECB, Blowfish.PADDING.NULL);
    this._decryptCipher = new Blowfish(this._rawKeyBytes, Blowfish.MODE.ECB, Blowfish.PADDING.NULL);
  }
  decrypt(e, t = 0) {
    this.transform(e, t, "decrypt");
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
  encrypt(e, t = 0) {
    this.transform(e, t, "encrypt");
  }
  getBlockSize() {
    return 8;
  }
  toString() {
    return "blowfish";
  }
  transform(e, t, r) {
    let a = r === "encrypt" ? this._encryptCipher : this._decryptCipher;
    if (a == null) throw new Error("BlowFishKey has been disposed.");
    let s = byteArrayToNumbers(e);
    let o = Uint8Array.from(s.slice(t, t + this.getBlockSize()));
    let d = r === "encrypt" ? a.encode(o) : a.decode(o, Blowfish.TYPE.UINT8_ARRAY);
    s.splice(t, d.length, ...Array.from(d));
    replaceBytes(e, s);
  }
};
