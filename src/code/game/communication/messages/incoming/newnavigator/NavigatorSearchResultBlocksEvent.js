var NavigatorSearchResultBlocksEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSearchResultBlocksEvent");
  }
  constructor(e) {
    super(e, NavigatorSearchResultBlocksParser);
  }
  getParser() {
    return this._parser;
  }
};
