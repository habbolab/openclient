var CategoriesWithVisitorCountParser = class {
  static {
    __name(this, "CategoriesWithVisitorCountParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new CategoriesWithVisitorCountData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
