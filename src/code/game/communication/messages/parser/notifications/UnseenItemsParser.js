var UnseenItemsParser = class {
  static {
    __name(this, "UnseenItemsParser");
  }
  _items = null;
  flush() {
    this._items = null;
    return true;
  }
  parse(wrapper) {
    this._items = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = [];
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) s.push(wrapper.readInteger());
      this._items.add(a, s);
    }
    return true;
  }
  getCategories() {
    return this._items?.getKeys() ?? [];
  }
  getItemsByCategory(e) {
    return this._items?.getValue(e) ?? [];
  }
};
