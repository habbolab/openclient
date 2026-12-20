var VariableFxConfigsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxConfigsMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableFxConfigsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
