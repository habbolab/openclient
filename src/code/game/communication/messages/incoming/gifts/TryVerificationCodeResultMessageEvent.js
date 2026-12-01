var TryVerificationCodeResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TryVerificationCodeResultMessageEvent");
  }
  constructor(e) {
    super(e, TryVerificationCodeResultParser);
  }
  getParser() {
    return this._parser;
  }
};
