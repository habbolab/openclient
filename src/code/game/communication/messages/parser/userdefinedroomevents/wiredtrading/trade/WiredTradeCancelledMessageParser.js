var WiredTradeCancelledMessageParser = class {
  static {
    __name(this, "WiredTradeCancelledMessageParser");
  }
  _transactionFailureTypeId = 0;
  flush() {
    this._transactionFailureTypeId = 0;
    return true;
  }
  parse(wrapper) {
    this._transactionFailureTypeId = wrapper.readInteger();
    return true;
  }
  get transactionFailureTypeId() {
    return this._transactionFailureTypeId;
  }
};
