var CompleteDiffieHandshakeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompleteDiffieHandshakeEvent");
  }
  constructor(callback) {
    super(callback, CompleteDiffieHandshakeParser);
  }
  get encryptedPublicKey() {
    return this._parser.encryptedPublicKey;
  }
  get serverClientEncryption() {
    return this._parser.serverClientEncryption;
  }
};
