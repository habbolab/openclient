var WiredWebApiKeyResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredWebApiKeyResultEvent");
  }
  constructor(callback) {
    super(callback, WiredWebApiKeyResultParser);
  }
  getParser() {
    return this._parser;
  }
};
