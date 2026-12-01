var WiredUserPermanentVariablesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserPermanentVariablesEvent");
  }
  constructor(e) {
    super(e, WiredUserPermanentVariablesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
