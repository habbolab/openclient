var CategoriesWithVisitorCountEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CategoriesWithVisitorCountEvent");
  }
  constructor(callback) {
    super(callback, CategoriesWithVisitorCountParser);
  }
  getParser() {
    return this._parser;
  }
};
