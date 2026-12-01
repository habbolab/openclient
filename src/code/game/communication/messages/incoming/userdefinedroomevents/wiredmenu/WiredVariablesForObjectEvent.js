var WiredVariablesForObjectEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredVariablesForObjectEvent");
  }
  constructor(e) {
    super(e, WiredVariablesForObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
