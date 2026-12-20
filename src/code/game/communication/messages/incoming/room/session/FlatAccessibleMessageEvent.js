var FlatAccessibleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatAccessibleMessageEvent");
  }
  constructor(callback) {
    super(callback, FlatAccessibleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
