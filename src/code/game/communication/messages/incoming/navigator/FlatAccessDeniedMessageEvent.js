var FlatAccessDeniedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatAccessDeniedMessageEvent");
  }
  constructor(e) {
    super(e, FlatAccessDeniedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
