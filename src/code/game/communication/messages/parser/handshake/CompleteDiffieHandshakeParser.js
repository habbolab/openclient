var CompleteDiffieHandshakeParser = class {
  static {
    __name(this, "CompleteDiffieHandshakeParser");
  }
  _encryptedPublicKey = "";
  _serverClientEncryption = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._encryptedPublicKey = wrapper.readString();
    if (wrapper.bytesAvailable) {
      this._serverClientEncryption = wrapper.readBoolean();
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
