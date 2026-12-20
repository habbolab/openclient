var BotAddedToInventoryParser = class {
  static {
    __name(this, "BotAddedToInventoryParser");
  }
  _item = null;
  _openInventory = false;
  flush() {
    this._item = null;
    return true;
  }
  parse(wrapper) {
    this._item = new BotData(wrapper);
    this._openInventory = wrapper.readBoolean();
    return true;
  }
  get item() {
    return this._item;
  }
  openInventory() {
    return this._openInventory;
  }
};
