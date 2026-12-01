var FaqSearchResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqSearchResultsMessageEvent");
  }
  constructor(e) {
    super(e, FaqSearchResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
