var WiredAllVariableHoldersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariableHoldersEvent");
  }
  constructor(e) {
    super(e, WiredAllVariableHoldersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
