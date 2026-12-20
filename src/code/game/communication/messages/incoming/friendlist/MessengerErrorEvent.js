var MessengerErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessengerErrorEvent");
  }
  constructor(callback) {
    super(callback, MessengerErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
