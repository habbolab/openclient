var FaqSearchResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqSearchResultsMessageEvent");
  }
  constructor(callback) {
    super(callback, FaqSearchResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
