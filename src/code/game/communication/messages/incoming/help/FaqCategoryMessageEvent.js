var FaqCategoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqCategoryMessageEvent");
  }
  constructor(callback) {
    super(callback, FaqCategoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
