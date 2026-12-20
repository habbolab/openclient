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
  parse(wrapper) {
    this._items = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let botData = new BotData(wrapper);
      this._items.add(botData.id, botData);
    }
    return true;
  }
  get items() {
    return this._items;
  }
};
