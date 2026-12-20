var TradingItemListEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingItemListEvent");
  }
  constructor(callback, parserClass = TradingItemListParser) {
    super(callback, parserClass);
  }
  get firstUserID() {
    return this.getParser().firstUserID;
  }
  get secondUserID() {
    return this.getParser().secondUserID;
  }
  get firstUserNumItems() {
    return this.getParser().firstUserNumItems;
  }
  get secondUserNumItems() {
    return this.getParser().secondUserNumItems;
  }
  get firstUserNumCredits() {
    return this.getParser().firstUserNumCredits;
  }
  get secondUserNumCredits() {
    return this.getParser().secondUserNumCredits;
  }
  get firstUserItemArray() {
    return this.getParser().firstUserItemArray;
  }
  get secondUserItemArray() {
    return this.getParser().secondUserItemArray;
  }
  getParser() {
    return this._parser;
  }
};
