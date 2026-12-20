var CollapsedCategoriesMessageParser = class {
  static {
    __name(this, "CollapsedCategoriesMessageParser");
  }
  _collapsedCategories = [];
  flush() {
    this._collapsedCategories = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._collapsedCategories.push(wrapper.readString());
    return true;
  }
  get collapsedCategories() {
    return this._collapsedCategories;
  }
};
