var VariableFxConfigsRemovedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxConfigsRemovedMessageEvent");
  }
  constructor(e) {
    super(e, VariableFxConfigsRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
