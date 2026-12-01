var ItemsMessageParser = class {
  static {
    __name(this, "ItemsMessageParser");
  }
  _items = [];
  flush() {
    this._items = [];
    return true;
  }
  getItemCount() {
    return this._items.length;
  }
  getItem(e) {
    if (e < 0 || e >= this.getItemCount()) return null;
    let t = this._items[e] ?? null;
    if (t) {
      t.setReadOnly();
    }
    return t;
  }
  parse(e) {
    if (!e) return false;
    this._items = [];
    let t = new HabboMap();
    let r = e.readInteger();
    for (let s = 0; s < r; s++) t.add(e.readInteger(), e.readString());
    let a = e.readInteger();
    for (let s = 0; s < a; s++) {
      let o = ItemDataParser.parseItemData(e);
      o.ownerName = t.getValue(o.ownerId) ?? "";
      this._items.push(o);
    }
    return true;
  }
};
