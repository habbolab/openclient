var PromoArticlesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PromoArticlesMessageEvent");
  }
  constructor(e) {
    super(e, PromoArticlesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
