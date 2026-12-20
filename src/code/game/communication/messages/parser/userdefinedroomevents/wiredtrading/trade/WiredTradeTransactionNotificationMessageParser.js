var WiredTradeTransactionNotificationMessageParser = class {
  static {
    __name(this, "WiredTradeTransactionNotificationMessageParser");
  }
  _tradeTransactionNotificationId = 0;
  flush() {
    this._tradeTransactionNotificationId = 0;
    return true;
  }
  parse(wrapper) {
    this._tradeTransactionNotificationId = wrapper.readInteger();
    return true;
  }
  get tradeTransactionNotificationId() {
    return this._tradeTransactionNotificationId;
  }
};
