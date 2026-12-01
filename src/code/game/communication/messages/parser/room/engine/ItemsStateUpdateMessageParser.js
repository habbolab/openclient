var ItemsStateUpdateMessageParser = class {
  static {
    __name(this, "ItemsStateUpdateMessageParser");
  }
  _items = [];
  get itemCount() {
    return this._items.length;
  }
  getItemData(e) {
    return e < 0 || e >= this.itemCount ? null : (this._items[e] ?? null);
  }
  flush() {
    this._items = [];
    return true;
  }
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    this._items = [];
    for (let r = 0; r < t; r++) this._items.push(new ItemData(e.readInteger(), e.readString()));
    return true;
  }
};
