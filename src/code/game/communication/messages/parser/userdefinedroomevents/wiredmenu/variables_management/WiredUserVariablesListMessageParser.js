var WiredUserVariablesListMessageParser = class {
  static {
    __name(this, "WiredUserVariablesListMessageParser");
  }
  _page = null;
  flush() {
    this._page = null;
    return true;
  }
  parse(wrapper) {
    this._page = new WiredUserVariablesPage(wrapper);
    return true;
  }
  get page() {
    return this._page;
  }
};
