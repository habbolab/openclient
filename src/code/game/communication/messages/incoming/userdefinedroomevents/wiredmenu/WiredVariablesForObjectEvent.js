var WiredVariablesForObjectEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredVariablesForObjectEvent");
  }
  constructor(callback) {
    super(callback, WiredVariablesForObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
