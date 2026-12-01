var UnseenItemsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnseenItemsEvent");
  }
  constructor(e) {
    super(e, UnseenItemsParser);
  }
  getParser() {
    return this._parser;
  }
};
