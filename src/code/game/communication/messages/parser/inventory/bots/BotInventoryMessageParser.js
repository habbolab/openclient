var BotInventoryMessageParser = class {
  static {
    __name(this, "BotInventoryMessageParser");
  }
  _items = null;
  flush() {
    if (this._items) {
      this._items.dispose();
      this._items = null;
    }
    return true;
  }
  parse(e) {
    this._items = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new BotData(e);
      this._items.add(a.id, a);
    }
    return true;
  }
  get items() {
    return this._items;
  }
};
