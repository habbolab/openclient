var VariableFxConfigsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxConfigsMessageEvent");
  }
  constructor(e) {
    super(e, VariableFxConfigsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
