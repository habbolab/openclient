var InitDiffieHandshakeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InitDiffieHandshakeEvent");
  }
  constructor(e) {
    super(e, InitDiffieHandshakeParser);
  }
  get encryptedPrime() {
    return this._parser.encryptedPrime;
  }
  get encryptedGenerator() {
    return this._parser.encryptedGenerator;
  }
};
