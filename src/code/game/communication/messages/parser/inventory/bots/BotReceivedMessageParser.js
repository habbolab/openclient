var BotReceivedMessageParser = class {
  static {
    __name(this, "BotReceivedMessageParser");
  }
  _boughtAsGift = false;
  _item = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._boughtAsGift = wrapper.readBoolean();
    this._item = new BotData(wrapper);
    return true;
  }
  get boughtAsGift() {
    return this._boughtAsGift;
  }
  get item() {
    return this._item;
  }
};
