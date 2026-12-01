var FaqCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqCategoriesMessageEvent");
  }
  constructor(e) {
    super(e, FaqCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
