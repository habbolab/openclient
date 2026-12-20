var InitDiffieHandshakeParser = class {
  static {
    __name(this, "InitDiffieHandshakeParser");
  }
  _encryptedPrime = "";
  _encryptedGenerator = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._encryptedPrime = wrapper.readString();
    this._encryptedGenerator = wrapper.readString();
    return true;
  }
  get encryptedPrime() {
    return this._encryptedPrime;
  }
  get encryptedGenerator() {
    return this._encryptedGenerator;
  }
};
