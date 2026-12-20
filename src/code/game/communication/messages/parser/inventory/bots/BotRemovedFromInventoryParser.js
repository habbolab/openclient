var BotRemovedFromInventoryParser = class {
  static {
    __name(this, "BotRemovedFromInventoryParser");
  }
  _itemId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._itemId = wrapper.readInteger();
    return true;
  }
  get itemId() {
    return this._itemId;
  }
};
