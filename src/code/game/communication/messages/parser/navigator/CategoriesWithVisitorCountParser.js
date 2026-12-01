var CategoriesWithVisitorCountParser = class {
  static {
    __name(this, "CategoriesWithVisitorCountParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new CategoriesWithVisitorCountData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
