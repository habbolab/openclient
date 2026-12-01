var WiredUserVariablesListEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUserVariablesListEvent");
  }
  constructor(e) {
    super(e, WiredUserVariablesListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
