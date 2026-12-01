var MessengerErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessengerErrorEvent");
  }
  constructor(e) {
    super(e, MessengerErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
