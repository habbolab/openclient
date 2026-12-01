var VariableFxStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxStatusMessageEvent");
  }
  constructor(e) {
    super(e, VariableFxStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
