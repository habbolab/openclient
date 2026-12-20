var VariableFxConfigsRemovedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxConfigsRemovedMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableFxConfigsRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
