var HabboSearchResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboSearchResultEvent");
  }
  constructor(callback) {
    super(callback, HabboSearchResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
