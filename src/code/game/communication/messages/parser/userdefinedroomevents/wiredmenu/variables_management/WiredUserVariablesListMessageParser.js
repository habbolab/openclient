var WiredUserVariablesListMessageParser = class {
  static {
    __name(this, "WiredUserVariablesListMessageParser");
  }
  _page = null;
  flush() {
    this._page = null;
    return true;
  }
  parse(e) {
    this._page = new WiredUserVariablesPage(e);
    return true;
  }
  get page() {
    return this._page;
  }
};
