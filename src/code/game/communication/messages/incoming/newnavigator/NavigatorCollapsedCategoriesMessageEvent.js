var NavigatorCollapsedCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorCollapsedCategoriesMessageEvent");
  }
  constructor(callback) {
    super(callback, CollapsedCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
