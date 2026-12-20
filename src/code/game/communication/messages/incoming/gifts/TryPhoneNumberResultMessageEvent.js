var TryPhoneNumberResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TryPhoneNumberResultMessageEvent");
  }
  constructor(callback) {
    super(callback, TryPhoneNumberResultParser);
  }
  getParser() {
    return this._parser;
  }
};
