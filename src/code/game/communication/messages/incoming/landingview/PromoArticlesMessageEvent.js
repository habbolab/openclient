var PromoArticlesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PromoArticlesMessageEvent");
  }
  constructor(callback) {
    super(callback, PromoArticlesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
