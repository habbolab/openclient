var CfhTopicsInitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhTopicsInitMessageEvent");
  }
  constructor(callback) {
    super(callback, CfhTopicsInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
