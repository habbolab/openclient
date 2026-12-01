var VariableFxStatusRemovedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxStatusRemovedMessageEvent");
  }
  constructor(e) {
    super(e, VariableFxStatusRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
