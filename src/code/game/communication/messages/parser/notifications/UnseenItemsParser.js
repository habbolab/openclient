var UnseenItemsParser = class {
  static {
    __name(this, "UnseenItemsParser");
  }
  _items = null;
  flush() {
    this._items = null;
    return true;
  }
  parse(e) {
    this._items = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = [];
      let o = e.readInteger();
      for (let d = 0; d < o; d++) s.push(e.readInteger());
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
