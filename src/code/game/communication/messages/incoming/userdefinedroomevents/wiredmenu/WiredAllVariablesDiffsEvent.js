var WiredAllVariablesDiffsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariablesDiffsEvent");
  }
  constructor(callback) {
    super(callback, WiredAllVariablesDiffsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
