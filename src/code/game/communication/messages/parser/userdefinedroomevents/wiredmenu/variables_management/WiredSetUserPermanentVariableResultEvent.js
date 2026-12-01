var WiredSetUserPermanentVariableResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredSetUserPermanentVariableResultEvent");
  }
  constructor(e) {
    super(e, WiredSetUserPermanentVariableResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
