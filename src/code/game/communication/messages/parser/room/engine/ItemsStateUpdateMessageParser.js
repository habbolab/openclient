var ItemsStateUpdateMessageParser = class {
  static {
    __name(this, "ItemsStateUpdateMessageParser");
  }
  _items = [];
  get itemCount() {
    return this._items.length;
  }
  getItemData(index) {
    return index < 0 || index >= this.itemCount ? null : (this._items[index] ?? null);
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
