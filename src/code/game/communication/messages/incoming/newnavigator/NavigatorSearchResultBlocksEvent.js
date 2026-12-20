var NavigatorSearchResultBlocksEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSearchResultBlocksEvent");
  }
  constructor(callback) {
    super(callback, NavigatorSearchResultBlocksParser);
  }
  getParser() {
    return this._parser;
  }
};
