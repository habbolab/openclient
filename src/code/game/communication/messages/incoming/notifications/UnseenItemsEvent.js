var UnseenItemsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnseenItemsEvent");
  }
  constructor(callback) {
    super(callback, UnseenItemsParser);
  }
  getParser() {
    return this._parser;
  }
};
