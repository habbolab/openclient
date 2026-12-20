var MessengerInitEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessengerInitEvent");
  }
  constructor(callback) {
    super(callback, MessengerInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
