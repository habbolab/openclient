var WiredAllVariablesDiffsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariablesDiffsEvent");
  }
  constructor(e) {
    super(e, WiredAllVariablesDiffsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
