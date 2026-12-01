var FlatAccessibleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatAccessibleMessageEvent");
  }
  constructor(e) {
    super(e, FlatAccessibleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
