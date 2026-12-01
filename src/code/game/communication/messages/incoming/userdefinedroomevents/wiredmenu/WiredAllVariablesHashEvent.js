var WiredAllVariablesHashEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariablesHashEvent");
  }
  constructor(e) {
    super(e, WiredAllVariablesHashMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
