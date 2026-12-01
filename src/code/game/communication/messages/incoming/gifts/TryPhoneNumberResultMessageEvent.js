var TryPhoneNumberResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TryPhoneNumberResultMessageEvent");
  }
  constructor(e) {
    super(e, TryPhoneNumberResultParser);
  }
  getParser() {
    return this._parser;
  }
};
