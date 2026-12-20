var WiredUserPermanentVariablesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserPermanentVariablesEvent");
  }
  constructor(callback) {
    super(callback, WiredUserPermanentVariablesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
