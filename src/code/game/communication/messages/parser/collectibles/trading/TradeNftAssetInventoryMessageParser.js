var TradeNftAssetInventoryMessageParser = class {
  static {
    __name(this, "TradeNftAssetInventoryMessageParser");
  }
  _items = null;
  get items() {
    return this._items;
  }
  flush() {
    this._items = null;
    return true;
  }
  parse(wrapper) {
    this._items = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._items.push(new TradeNftItem(wrapper));
    return true;
  }
};
