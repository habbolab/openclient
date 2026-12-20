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
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    this._items = [];
    for (let i = 0; i < count; i++) this._items.push(new ItemData(wrapper.readInteger(), wrapper.readString()));
    return true;
  }
};
