var InitDiffieHandshakeEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InitDiffieHandshakeEvent");
  }
  constructor(callback) {
    super(callback, InitDiffieHandshakeParser);
  }
  get encryptedPrime() {
    return this._parser.encryptedPrime;
  }
  get encryptedGenerator() {
    return this._parser.encryptedGenerator;
  }
};
