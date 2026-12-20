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
      let category = wrapper.readInteger();
      let itemIds = [];
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) itemIds.push(wrapper.readInteger());
      this._items.add(category, itemIds);
    }
    return true;
  }
  getCategories() {
    return this._items?.getKeys() ?? [];
  }
  getItemsByCategory(category) {
    return this._items?.getValue(category) ?? [];
  }
};
