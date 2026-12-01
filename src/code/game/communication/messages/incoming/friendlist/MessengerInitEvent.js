var MessengerInitEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MessengerInitEvent");
  }
  constructor(e) {
    super(e, MessengerInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
