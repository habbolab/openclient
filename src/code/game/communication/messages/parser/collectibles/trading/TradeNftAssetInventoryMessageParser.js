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
  parse(e) {
    this._items = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._items.push(new TradeNftItem(e));
    return true;
  }
};
