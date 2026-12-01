var WiredWebApiKeyResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredWebApiKeyResultEvent");
  }
  constructor(e) {
    super(e, WiredWebApiKeyResultParser);
  }
  getParser() {
    return this._parser;
  }
};
