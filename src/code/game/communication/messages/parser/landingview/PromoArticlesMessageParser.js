var PromoArticlesMessageParser = class {
  static {
    __name(this, "PromoArticlesMessageParser");
  }
  _articles = [];
  get articles() {
    return this._articles;
  }
  flush() {
    this._articles = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._articles.push(new PromoArticleData(e));
    return true;
  }
};
