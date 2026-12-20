var CompleteDiffieHandshakeMessageComposer = class extends IPreEncryptionMessage {
  static {
    __name(this, "CompleteDiffieHandshakeMessageComposer");
  }
  _publicKey;
  constructor(publicKey) {
    super();
    this._publicKey = publicKey;
  }
  dispose() {}
  getMessageArray() {
    return [this._publicKey];
  }
};
