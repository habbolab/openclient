var VariableFxStatusRemovedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VariableFxStatusRemovedMessageEvent");
  }
  constructor(callback) {
    super(callback, VariableFxStatusRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
