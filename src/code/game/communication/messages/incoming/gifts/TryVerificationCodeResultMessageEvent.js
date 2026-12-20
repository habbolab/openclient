var TryVerificationCodeResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TryVerificationCodeResultMessageEvent");
  }
  constructor(callback) {
    super(callback, TryVerificationCodeResultParser);
  }
  getParser() {
    return this._parser;
  }
};
