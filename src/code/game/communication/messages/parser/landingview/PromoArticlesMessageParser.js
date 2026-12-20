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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._articles.push(new PromoArticleData(wrapper));
    return true;
  }
};
