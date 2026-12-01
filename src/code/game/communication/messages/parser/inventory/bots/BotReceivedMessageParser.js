var BotReceivedMessageParser = class {
  static {
    __name(this, "BotReceivedMessageParser");
  }
  _boughtAsGift = false;
  _item = null;
  flush() {
    return true;
  }
  parse(e) {
    this._boughtAsGift = e.readBoolean();
    this._item = new BotData(e);
    return true;
  }
  get boughtAsGift() {
    return this._boughtAsGift;
  }
  get item() {
    return this._item;
  }
};
