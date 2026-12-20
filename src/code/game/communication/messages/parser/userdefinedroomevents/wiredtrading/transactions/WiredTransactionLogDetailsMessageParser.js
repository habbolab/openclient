var WiredTransactionLogDetailsMessageParser = class {
  static {
    __name(this, "WiredTransactionLogDetailsMessageParser");
  }
  _details = null;
  flush() {
    this._details = null;
    return true;
  }
  parse(wrapper) {
    this._details = new WiredTransactionDetails(wrapper);
    return true;
  }
  get details() {
    return this._details;
  }
};
