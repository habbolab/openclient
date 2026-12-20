var WiredTradeItemsUpdateMessageParser = class {
  static {
    __name(this, "WiredTradeItemsUpdateMessageParser");
  }
  _canAccept = false;
  _extra = 0;
  _tradingItems = new TradingItemListParser();
  get tradingItems() {
    return this._tradingItems;
  }
  get canAccept() {
    return this._canAccept;
  }
  get extra() {
    return this._extra;
  }
  flush() {
    this._tradingItems.flush();
    this._canAccept = false;
    this._extra = 0;
    return true;
  }
  parse(wrapper) {
    this._tradingItems.parse(wrapper);
    this._canAccept = wrapper.readBoolean();
    this._extra = wrapper.readInteger();
    return true;
  }
};
