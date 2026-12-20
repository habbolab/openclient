var FaqCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FaqCategoriesMessageEvent");
  }
  constructor(callback) {
    super(callback, FaqCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
