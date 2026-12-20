var WiredAllVariablesHashEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariablesHashEvent");
  }
  constructor(callback) {
    super(callback, WiredAllVariablesHashMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
