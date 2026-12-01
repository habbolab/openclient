var InitDiffieHandshakeParser = class {
  static {
    __name(this, "InitDiffieHandshakeParser");
  }
  _encryptedPrime = "";
  _encryptedGenerator = "";
  flush() {
    return true;
  }
  parse(e) {
    this._encryptedPrime = e.readString();
    this._encryptedGenerator = e.readString();
    return true;
  }
  get encryptedPrime() {
    return this._encryptedPrime;
  }
  get encryptedGenerator() {
    return this._encryptedGenerator;
  }
};
