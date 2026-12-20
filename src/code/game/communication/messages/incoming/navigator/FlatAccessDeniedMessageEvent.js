var FlatAccessDeniedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatAccessDeniedMessageEvent");
  }
  constructor(callback) {
    super(callback, FlatAccessDeniedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
