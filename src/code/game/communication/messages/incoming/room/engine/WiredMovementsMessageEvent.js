var WiredMovementsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredMovementsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredMovementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
