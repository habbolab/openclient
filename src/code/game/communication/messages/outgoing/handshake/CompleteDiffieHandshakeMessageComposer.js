var CompleteDiffieHandshakeMessageComposer = class extends IPreEncryptionMessage {
  static {
    __name(this, "CompleteDiffieHandshakeMessageComposer");
  }
  _publicKey;
  constructor(e) {
    super();
    this._publicKey = e;
  }
  dispose() {}
  getMessageArray() {
    return [this._publicKey];
  }
};
