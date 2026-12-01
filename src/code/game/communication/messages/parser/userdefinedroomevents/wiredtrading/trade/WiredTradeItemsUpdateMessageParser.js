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
  parse(e) {
    this._tradingItems.parse(e);
    this._canAccept = e.readBoolean();
    this._extra = e.readInteger();
    return true;
  }
};
