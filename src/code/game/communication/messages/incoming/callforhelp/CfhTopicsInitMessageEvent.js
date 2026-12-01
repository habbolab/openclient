var CfhTopicsInitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhTopicsInitMessageEvent");
  }
  constructor(e) {
    super(e, CfhTopicsInitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
