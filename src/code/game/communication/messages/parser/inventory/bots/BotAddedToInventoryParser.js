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
  parse(e) {
    this._item = new BotData(e);
    this._openInventory = e.readBoolean();
    return true;
  }
  get item() {
    return this._item;
  }
  openInventory() {
    return this._openInventory;
  }
};
