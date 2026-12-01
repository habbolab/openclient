var NavigatorCollapsedCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorCollapsedCategoriesMessageEvent");
  }
  constructor(e) {
    super(e, CollapsedCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
