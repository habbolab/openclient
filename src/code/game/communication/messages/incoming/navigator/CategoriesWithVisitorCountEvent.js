var CategoriesWithVisitorCountEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CategoriesWithVisitorCountEvent");
  }
  constructor(e) {
    super(e, CategoriesWithVisitorCountParser);
  }
  getParser() {
    return this._parser;
  }
};
