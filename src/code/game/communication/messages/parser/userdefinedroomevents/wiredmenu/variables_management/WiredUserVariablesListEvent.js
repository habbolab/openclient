var WiredUserVariablesListEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserVariablesListEvent");
  }
  constructor(callback) {
    super(callback, WiredUserVariablesListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
