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
  getItem(index) {
    if (index < 0 || index >= this.getItemCount()) return null;
    let item = this._items[index] ?? null;
    if (item) {
      item.setReadOnly();
    }
    return item;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._items = [];
    let habboMap = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) habboMap.add(wrapper.readInteger(), wrapper.readString());
    let itemCount = wrapper.readInteger();
    for (let i = 0; i < itemCount; i++) {
      let item = ItemDataParser.parseItemData(wrapper);
      item.ownerName = habboMap.getValue(item.ownerId) ?? "";
      this._items.push(item);
    }
    return true;
  }
};
