var WiredAllVariableHoldersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredAllVariableHoldersEvent");
  }
  constructor(callback) {
    super(callback, WiredAllVariableHoldersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
