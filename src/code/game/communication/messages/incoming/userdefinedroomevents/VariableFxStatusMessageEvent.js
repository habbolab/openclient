var VariableFxStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableFxStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
