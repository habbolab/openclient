var CompleteDiffieHandshakeParser = class {
  static {
    __name(this, "CompleteDiffieHandshakeParser");
  }
  _encryptedPublicKey = "";
  _serverClientEncryption = false;
  flush() {
    return true;
  }
  parse(e) {
    this._encryptedPublicKey = e.readString();
    if (e.bytesAvailable) {
      this._serverClientEncryption = e.readBoolean();
    }
    return true;
  }
  get encryptedPublicKey() {
    return this._encryptedPublicKey;
  }
  get serverClientEncryption() {
    return this._serverClientEncryption;
  }
};
