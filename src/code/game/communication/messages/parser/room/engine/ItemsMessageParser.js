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
  parse(wrapper) {
    if (!wrapper) return false;
    this._items = [];
    let habboMap = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) habboMap.add(wrapper.readInteger(), wrapper.readString());
    let count2 = wrapper.readInteger();
    for (let i = 0; i < count2; i++) {
      let o = ItemDataParser.parseItemData(wrapper);
      o.ownerName = habboMap.getValue(o.ownerId) ?? "";
      this._items.push(o);
    }
    return true;
  }
};
