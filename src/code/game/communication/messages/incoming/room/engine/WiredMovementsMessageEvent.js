var WiredMovementsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredMovementsMessageEvent");
  }
  constructor(e) {
    super(e, WiredMovementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
