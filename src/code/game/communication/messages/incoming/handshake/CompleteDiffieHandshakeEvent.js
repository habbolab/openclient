var CompleteDiffieHandshakeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompleteDiffieHandshakeEvent");
  }
  constructor(e) {
    super(e, CompleteDiffieHandshakeParser);
  }
  get encryptedPublicKey() {
    return this._parser.encryptedPublicKey;
  }
  get serverClientEncryption() {
    return this._parser.serverClientEncryption;
  }
};
