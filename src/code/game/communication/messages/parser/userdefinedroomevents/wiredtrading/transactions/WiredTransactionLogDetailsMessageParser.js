var WiredTransactionLogDetailsMessageParser = class {
  static {
    __name(this, "WiredTransactionLogDetailsMessageParser");
  }
  _details = null;
  flush() {
    this._details = null;
    return true;
  }
  parse(e) {
    this._details = new WiredTransactionDetails(e);
    return true;
  }
  get details() {
    return this._details;
  }
};
