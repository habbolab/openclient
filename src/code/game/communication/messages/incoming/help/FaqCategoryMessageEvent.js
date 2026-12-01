var FaqCategoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqCategoryMessageEvent");
  }
  constructor(e) {
    super(e, FaqCategoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
