var WiredSetUserPermanentVariableResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredSetUserPermanentVariableResultEvent");
  }
  constructor(callback) {
    super(callback, WiredSetUserPermanentVariableResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
