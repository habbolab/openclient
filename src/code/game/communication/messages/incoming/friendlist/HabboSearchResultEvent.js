var HabboSearchResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboSearchResultEvent");
  }
  constructor(e) {
    super(e, HabboSearchResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
