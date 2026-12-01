var CollapsedCategoriesMessageParser = class {
  static {
    __name(this, "CollapsedCategoriesMessageParser");
  }
  _collapsedCategories = [];
  flush() {
    this._collapsedCategories = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._collapsedCategories.push(e.readString());
    return true;
  }
  get collapsedCategories() {
    return this._collapsedCategories;
  }
};
